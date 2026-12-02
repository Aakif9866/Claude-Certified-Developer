# CCDV-F — The Complete Guide

One file that explains the whole Claude Certified Developer – Foundations syllabus, organised by
exam domain (biggest first). Each section links to the chapter folder with the detailed notes.

---

## Part 0 — The big picture

### What the exam is
53 scenario questions, 120 minutes, pass at 720/1000. Each question describes a team building something and asks what they should do. It tests **judgement**: the same few principles apply across many situations.

### The 5 principles behind almost every answer
1. **Simplest thing that works.** One call > workflow > agent > multi-agent. Built-in feature > custom code.
2. **Deterministic control for anything dangerous.** Hooks, permissions, code validation, human approval. A prompt instruction is only a suggestion.
3. **Smallest model that passes evals.** Haiku → Sonnet → Sonnet + thinking → Opus.
4. **Keep context lean.** Cache the stable prefix, prune or compact the rest, isolate noisy work in sub-agents.
5. **Decide with evals, pin versions.** Measure on your own data and upgrade deliberately.

### Read every question for its constraint word
*cheapest · fastest · most reliable · most secure · least effort*. Two answers will look correct, and the constraint word picks between them.

### How the pieces fit
```
                 ┌──────────────────── Your application ────────────────────┐
 user ─▶ frontend│ backend (holds key) ─▶ prompt assembly ─▶ Claude API ◀──┐│
  (no key)       │   ▲    auth/limits     (cache, tools)     (Messages)     ││
                 │   │                                         │ tool_use   ││
                 │   └── validate output ◀── tool_result ◀── your tools /  ─┘│
                 │                                            MCP servers    │
                 └───────────────────────────────────────────────────────────┘
    Guardrails everywhere: input screening · hooks/permissions · output validation · logging
```

---

## Part 1 — Applications & Integration (D2 · 33.1%)
Chapters: [08](08-claude-api-mechanics/README.md) · [09](09-software-engineering-foundations/README.md) · [10](10-claude-application-design/README.md) · [11](11-configuration-management/README.md)

### 1.1 The Messages API in plain words
You send a list of messages and get back one assistant message. The API is **stateless**: it remembers nothing, so you resend the whole conversation every time.

- **Must send:** `model`, `max_tokens`, `messages`.
- **`system`** is a separate top-level field, not a message. Messages alternate `user` / `assistant`.
- **Content** is text or a list of blocks: `text`, `image`, `document` (PDF), `tool_use`, `tool_result`, `thinking`.
- **You get back:** `content[]`, `stop_reason`, `usage` (input, output, cache-write and cache-read tokens).

### 1.2 stop_reason drives your code
| stop_reason | Do this |
|---|---|
| `end_turn` | Done. Show the answer |
| `max_tokens` | Output was **cut off**. Raise the cap or continue. Never treat it as complete JSON |
| `tool_use` | Run the tool(s), send the results, call again |
| `stop_sequence` | One of your stop strings was hit |
| `pause_turn` | Long server-tool turn paused. Send it back to continue |
| `refusal` | Safety refusal. Handle gracefully |

### 1.3 Streaming
`stream: true` sends tokens as they're generated (Server-Sent Events). Use it whenever a user is watching or the output is long (avoids timeouts).
Events: `message_start` → per block (`content_block_start` → `content_block_delta`… → `content_block_stop`) → `message_delta` (stop_reason, usage) → `message_stop`.
**Two traps:** tool arguments stream as *partial JSON* (`input_json_delta`), so buffer them and parse at `content_block_stop`. And an `error` event can arrive mid-stream even after HTTP 200.

### 1.4 Vision, PDFs, Files API
Images as `image` blocks (base64 or URL), placed before the question. PDFs as `document` blocks. Claude sees both the text and the page images. Upload once with the **Files API** and reuse the `file_id`. Image cost ≈ w×h/750 tokens.

### 1.5 Extended thinking
Gives the model a scratchpad before answering. `budget_tokens` ≥ 1024 **and** < `max_tokens`. Newer models have **adaptive** thinking driven by an effort level. Pass thinking blocks back unchanged in tool loops. It can't be combined with forced tool_choice, temperature changes or prefill. Use it for hard reasoning, not for simple classification.

### 1.6 Prompt caching (high-yield)
If the start of your prompt (tools → system → docs) is the same on every call, mark the end of that part with `cache_control: {type: "ephemeral"}`. Later calls read it at **~10% of the price**, and time-to-first-token improves.
- Max 4 breakpoints. TTL 5 min (refreshed on each hit), or 1 h.
- Write costs 1.25× (5 min) / 2× (1 h). Read costs 0.1×.
- **Anything that changes before the breakpoint breaks the cache:** timestamps, user names, reordered tools.
- Prefixes under ~1024 tokens are silently not cached.
- Check `cache_read_input_tokens > 0`.

### 1.7 Batches API
Send up to 100k requests as one async job: **50% off**, done within 24 h (usually under 1 h). Results are unordered, so match them by `custom_id`. Kept for 29 days. Use it for overnight or bulk work, **never when a user is waiting.**

### 1.8 Errors
Retry **429, 500, 529** with exponential backoff + jitter (honour `retry-after`, add a fallback model for 529).
**Don't retry** 400, 401, 403, 404 (often a wrong model ID) or 413. Fix the request instead.
SDKs retry automatically (2 retries by default). Rate limits are per workspace: RPM, ITPM, OTPM. `count_tokens` is free.

### 1.9 Where Claude runs
Direct API (newest features first) or **Bedrock / Vertex AI / Foundry** (existing cloud billing, IAM, VPC, data residency). Same models, different auth and model-ID formats.

### 1.10 Engineering basics
- **Async + semaphore** for parallel real-time calls. **Batches** for cheap offline work.
- **Prompts and tool schemas are code:** commit, review and test them.
- Functional requirements say *what* it does. Non-functional requirements (latency, cost, privacy) pick the features: streaming, caching, batches, region.

### 1.11 Application design
- **Never put the API key in the browser or a mobile app.** A backend proxies.
- The Claude API is REST + SSE. If the UI needs WebSockets, the backend relays the stream, and **cancels upstream when the client disconnects**.
- You own conversation state, so store and trim it.

### 1.12 Configuration
- **Pin dated model snapshots** in production and upgrade after evals. Aliases can change under you.
- Model, max_tokens, temperature and prompts live in config/env, separated per environment.

---

## Part 2 — Model Selection & Optimization (D5 · 16.8%)
Chapters: [14](14-llm-fundamentals/README.md) · [15](15-model-selection-and-tradeoffs/README.md) · [16](16-cost-and-token-management/README.md)

### 2.1 LLM basics you must know
- **Token** ≈ ¾ word. Output tokens cost several times more than input.
- **Context window** = input + output. More context is not better: junk lowers quality.
- `max_tokens` limits **output only**.
- `temperature` low = consistent, high = creative. Change temperature **or** top_p, not both. **Temperature 0 is still not deterministic.**
- The model can hallucinate confidently, so ground it and verify.

### 2.2 Choosing a model
| | Haiku | Sonnet | Opus |
|---|---|---|---|
| When | Simple, high volume, fast | Default for most work | Hardest reasoning, long agents |
| Jobs | Routing, classification, extraction, sub-agent workers | Apps, coding, RAG, support | Orchestrator, deep analysis |

Patterns: **cheap model routes, strong model solves**. **Strong orchestrator, cheap workers.** Try **thinking before upgrading** a tier. Decide with **evals on your data**.

### 2.3 The 8 levers
caching (−90% repeat input) · batches (−50%) · smaller model · trim context · cap output · streaming (perceived latency only) · parallel calls (latency) · token counting.

### 2.4 Caching layout
`tools → system → reference docs → [breakpoint] → conversation (moving breakpoint on the last turn)`. No volatile data at the top.

---

## Part 3 — Agents & Workflows (D1 · 14.7%)
Chapters: [03](03-agent-architecture/README.md) · [04](04-workflow-architecture/README.md) · [05](05-multi-agent-architecture/README.md) · [06](06-agent-construction-with-claude/README.md) · [07](07-agent-patterns-and-frameworks/README.md)

### 3.1 Workflow or agent?
A **workflow** is a path your code decides: predictable, cheap, testable. An **agent** is a model deciding its own next step in a loop: flexible, but costly and riskier.
**Known steps → workflow. Unknown steps that depend on results → agent.** Even simpler: a single call with retrieval.

### 3.2 Five workflow patterns
1. **Chaining:** A → [code gate] → B → C.
2. **Routing:** classify, then send to a specialised handler (Haiku routes).
3. **Parallelisation:** *sectioning* (independent parts at once) or *voting* (same task N times).
4. **Orchestrator–workers:** a lead model decides the subtasks at runtime and synthesises.
5. **Evaluator–optimiser:** generate → critique → refine, with a cap.

### 3.3 The agent loop (the most tested code)
```
call model ─▶ stop_reason == "tool_use"?
   ▲            ├─ no  → done
   │            └─ yes → run EVERY tool_use block
   │                     append assistant msg + ONE user msg with ALL tool_results (matching ids)
   └──────────────────── repeat (with max_turns, budget, timeout, approvals)
```
Tool failures go back as `is_error: true` so the model can recover. Pass thinking blocks back unchanged.

### 3.4 Agent patterns
**Sub-agents** (fresh context, return a summary) · **memory** (files/DB, load on demand) · **context management** (prune, compact) · **few distinct tools** · **human-in-the-loop** for irreversible actions.

### 3.5 Multi-agent
Use it for context isolation, parallelism, specialisation and least privilege. It costs more tokens and coordination. Give sub-agents self-contained briefs, a defined return format, restricted tools and caps. The orchestrator verifies what comes back.

### 3.6 Agent SDK vs raw loop
The **Claude Agent SDK** is Claude Code's harness as a library: built-in file/bash/search tools, permissions, hooks, sub-agents, MCP, compaction. Use it to ship fast. Write a **raw loop** for full control. Other frameworks (LangGraph, Strands, PydanticAI) share the same ideas.

### 3.7 Hosting
**Self-hosted** gives control, data residency and private networks, but you run the ops. **Anthropic-hosted** means less ops and less control. **Always sandbox code-running agents.**

---

## Part 4 — Prompt & Context Engineering (D6 · 11.0%)
Chapters: [17](17-context-engineering/README.md) · [18](18-prompt-engineering/README.md)

### 4.1 Prompting
- Be explicit (task, audience, format, length, don'ts) and **explain why**.
- System = role + rules. User = task + data.
- **XML tags** separate instructions from data, and untrusted input is clearly marked as data.
- Long docs at the top, the question at the end.
- 3–5 **diverse** few-shot examples.
- Change one thing at a time, measured by evals.

### 4.2 Structured output, by reliability
prompt-only JSON < example + tags < **forced tool with input_schema** < **strict structured outputs**. **Validate anyway** (Pydantic/Zod). Handle truncation and retry with the validation error.

### 4.3 Context
- **Bloat:** old tool results get re-sent every turn, raising cost and latency and lowering quality.
- **Drift:** the model forgets early rules.
- **Fixes:** prune tool outputs, compact, sub-agents, external memory, RAG, restate goals near the end.
- **Trap:** "keep full history" or "use a bigger window" are usually wrong.

---

## Part 5 — Tools & MCP (D8 · 10.6%)
Chapters: [22](22-tool-implementation/README.md) · [23](23-mcp-server-deployment/README.md)

### 5.1 Tool use
Define `{name, description, input_schema}`. Claude returns `tool_use`, **your code runs it**, and you return `tool_result` with the same id.
`tool_choice`: auto · any · specific tool (forced, good for extraction) · none.
Parallel calls: all results in one message.

### 5.2 Tool descriptions matter most
What it does, when to use it, **when not to**, parameter meanings, what it returns. Use enums, clear names, few non-overlapping tools and concise outputs. **Wrong tool picked → fix the descriptions first.**

### 5.3 Client vs server tools
Client tools run in your app (private data, you run the loop). Server tools (web search/fetch, code execution) run at Anthropic and return in the same response.

### 5.4 MCP
- **Host** (Desktop, Claude Code, your app) → one **client** per server → **server**. JSON-RPC 2.0.
- Primitives: **Tools = model-controlled**, **Resources = app-controlled** read-only data by URI, **Prompts = user-controlled** templates.
- Client features: sampling, roots, elicitation.
- Transports: **stdio** for local single-user (log to **stderr**, never stdout). **Streamable HTTP + OAuth + TLS** for remote/shared. HTTP+SSE is deprecated.
- Build with **FastMCP** (Python) or the TS SDK. Test with **MCP Inspector**. Add with `claude mcp add`, share via a committed `.mcp.json`. The API's **MCP connector** calls remote servers directly.

### 5.5 Pick the mechanism
built-in/server tool (generic) · custom tool (one app, one private action) · **MCP** (reuse across hosts) · **Skill** (know-how, loaded on demand) · **Hook** (rule that must always run).

---

## Part 6 — Security & Safety (D7 · 8.1%)
Chapters: [19](19-ai-application-security/README.md) · [20](20-guardrails-and-safe-deployment/README.md) · [21](21-identity-secrets-key-management/README.md)

### 6.1 Prompt injection
**Direct** comes from the user. **Indirect** is hidden in web pages, emails, PDFs or tool results, and is the bigger risk for agents.
Layer the defences: tag untrusted content as data · least-privilege tools · human approval for irreversible actions · hooks/permissions · cheap classifier screening · validate tool args in code · don't give a content-reading agent powerful credentials.

### 6.2 PII & leakage
Redact before sending, keep secrets out of prompts, filter outputs, control log access and retention, and use ZDR or a regional cloud for residency.

### 6.3 Defence in depth
Input screening → prompt rules → **action gates** → output validation → monitoring, all on a base of least-privilege identity, sandboxing and secrets management. **A prompt-only answer to a dangerous-action question is almost always wrong.**

### 6.4 Hooks
`PreToolUse` exits with **code 2** to block (`rm -rf`, force push, `.env` edits). `PostToolUse` handles format, lint, test and audit. Hooks always run. Prompts are suggestions.

### 6.5 Secrets
Keys go in env vars or a secret manager, never in code, prompts, clients or git. Separate keys and workspaces per environment and app, with spend limits. Rotate regularly, and **immediately** on a leak. Put a backend in front of clients. Gitignore `.env` and add a deny rule for reading it.

---

## Part 7 — Claude Code (D3 · 3.1%)
Chapters: [11](11-configuration-management/README.md) · [12](12-claude-code-operations/README.md) · [24](24-agent-customization/README.md)

| Need | Use |
|---|---|
| Always-on conventions | `CLAUDE.md` (managed → user `~/.claude` → project → subfolder; they stack) |
| Permissions / hooks / env | `settings.json` (managed > CLI > local > project > user; **deny beats allow**) |
| Reusable manual prompt | `.claude/commands/*.md` with `$ARGUMENTS` |
| Auto-loaded know-how | `.claude/skills/<name>/SKILL.md` |
| Specialist with its own context and tools | `.claude/agents/*.md` |
| Must-always-run rule | Hook |
| Share everything | Plugin |
| CI | `claude -p "..." --output-format json --allowedTools ...` |

Sessions: `--continue`, `--resume`, `/clear`, `/compact`. Modes: default, acceptEdits, **plan** (read-only), auto, bypass (sandbox only).

---

## Part 8 — Evaluation, Testing & Debugging (D4 · 2.6%)
Chapter: [13](13-debugging-and-error-handling/README.md)

**First decide which layer broke.** Errors, crashes, broken JSON or `max_tokens` truncation mean your **integration code**. Well-formed but wrong answers mean the **prompt, tools, context or model**.
Evals: build the test set first. Grade with code checks, then LLM-as-judge with a rubric, then sampled human review. Run them on every prompt change and before every model upgrade. Log requests, stop_reason, usage, latency and tool calls.

---

## Part 9 — Last-day cheat sheet

### Numbers
| Thing | Value |
|---|---|
| Exam | 53 Qs · 120 min · pass 720/1000 |
| Thinking budget | ≥ 1024 and < max_tokens |
| Cache | TTL 5 min (refreshed) / 1 h · max 4 breakpoints · write 1.25× / 2× · read 0.1× · min ~1024 tokens |
| Batches | 50% off · ≤ 100k req / 256 MB · ≤ 24 h · results kept 29 days |
| Retry | 429, 500, 529 |
| Don't retry | 400, 401, 403, 404, 413 |
| Hook block | `PreToolUse` exit code 2 |
| Settings precedence | managed > CLI > local > project > user |

### "If you see X → pick Y"
| Scenario | Answer |
|---|---|
| Same long prefix every call | Prompt caching |
| Non-urgent bulk / overnight | Batches API |
| User waiting, long output | Streaming |
| Simple, high volume, fast | Haiku |
| Balanced default | Sonnet |
| Hardest reasoning / orchestrator | Opus (try thinking first) |
| Fixed steps | Workflow |
| Unknown steps that adapt | Agent loop + caps |
| Must never happen | Hook / deny rule |
| Reuse across hosts | MCP server |
| Local single-user server | stdio |
| Remote multi-user server | Streamable HTTP + OAuth |
| Teach a procedure | Skill |
| Guaranteed JSON shape | Forced tool / structured outputs + validate |
| Long run forgetting / costly | Prune, compact, sub-agents |
| Untrusted content | Tag as data + least privilege + human approval |
| Prod behaviour changed | Pin snapshot + evals |
| Wrong tool picked | Fix tool descriptions |
| JSON cut off | max_tokens truncation (integration) |
| Key in frontend | Backend proxy + rotate |

### Classic traps (usually wrong)
- "Add a stronger prompt rule" as the security fix.
- Batches for anything a user is waiting on.
- "Bigger model" as the first fix for wrong tool choice or bad format.
- "Keep full history for accuracy" in long agent runs.
- Building an agent when the steps are known.
- `system` as a message role.
- "Temperature 0 = deterministic".
- Editing or dropping thinking blocks during tool use.
- Over-studying Claude Code (3.1%) instead of the API (33.1%).

---

*Sources: the course video, your "CCDV-F Exam Prep — Complete Study Guide" PDF, and the Claude API docs. Check exact limits and parameter names in the docs, because they change between model releases.*
