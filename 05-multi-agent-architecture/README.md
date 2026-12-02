# 05 — Multi-Agent Architecture

**Video:** 0:17:26 → (next chapter) · **Domain:** D1 Agents & Workflows (14.7%)

> 💰 **API cost: this chapter's project calls Claude.** One "Both side by side" run costs about **$0.13** (mostly web-search fees); version A alone about $0.02. Read the code and run `uv run python crew_graph.py --selftest` (free) first. One live run per version is enough to learn it.

> **In one line:** use more than one agent only when one agent's context gets too messy, the work can run in parallel, or different jobs need different tools or models. Every extra agent costs tokens and makes debugging harder.

---

## 1. Why more than one agent?

| Benefit | What it means in plain words |
|---|---|
| **Context isolation** | Each sub-agent starts with a **fresh, empty** context window. Its messy work (searches, logs, dead ends) never fills up the main agent's context. **This is the #1 reason.** |
| **Parallelism** | Independent jobs run at the same time, so the work finishes faster |
| **Specialisation** | Each agent gets its own prompt, tools and model, so it's good at one thing |
| **Least privilege** | A reviewer or checker can be read-only. Fewer tools means less that can go wrong |

**What it costs you:** more total tokens, coordination work, and harder debugging (you have to follow several transcripts instead of one).

### The common shape: orchestrator + sub-agents
```
            ┌──────────── Orchestrator ────────────┐
            │ holds the goal, plans, delegates,     │
            │ checks results, writes the answer     │
            └─────┬─────────────┬─────────────┬────┘
                  ▼             ▼             ▼
             Worker         Worker        Checker (read-only)
          returns SUMMARY returns SUMMARY  returns verdict
```

### Design rules (memorise these)
1. **Self-contained brief.** The sub-agent has *none* of the parent's context. Put everything it needs in the task you send it.
2. **Say what to return.** Give the format and the length ("≤120 words + source URLs").
3. **Return a summary, not the transcript.** Otherwise you lose the isolation benefit.
4. **Restrict tools per agent.** Give each agent only what its job needs.
5. **Cap every level.** Turns, tokens, time, money.
6. **Verify worker output.** The orchestrator (or a checker agent) checks it. Never trust it blindly.

### In Claude Code / Agent SDK
- Sub-agents live in `.claude/agents/<name>.md` (frontmatter: `name`, `description`, `tools`, `model`) or are passed as `agents=` in the Agent SDK.
- The main agent delegates through the **Agent tool** (older name: Task tool). The **`description`** decides *when* it gets used.

```markdown
---
name: code-reviewer
description: Reviews diffs for bugs and security issues. Use after code changes.
tools: Read, Grep, Glob
model: sonnet
---
You are a senior reviewer. Report findings as a numbered list with file:line.
```

---

## 2. 🎯 Exam corner

### Must-know facts
| Topic | What the exam expects you to know |
|---|---|
| Context isolation | A sub-agent gets a **fresh context**. It does **not** see the parent's conversation, files read, or earlier tool results |
| What comes back | Only the sub-agent's **final message** goes back to the parent, as the Agent tool's result. Keep it short |
| Delegation trigger | The orchestrator picks a sub-agent from its **`description`**. Vague description means it's never or wrongly used. Add "Use when…" / "Use after…" phrases |
| Tools | `tools:` is an allow-list per sub-agent. Leaving it out means it inherits everything (usually too much) |
| Model mix | Strong model orchestrates, cheap fast model (Haiku) does the many parallel jobs. Biggest cost lever |
| Nesting | In Claude Code, **sub-agents cannot spawn their own sub-agents**. Only one level deep |
| Parallel | Several Agent tool calls in **one** assistant turn run in parallel |
| Caps | `max_turns`, `maxTurns` per agent, `max_budget_usd`. Runaway loops are a classic exam scenario |
| Verification | A worker can hallucinate. The fix is a checker agent or orchestrator verification, not "trust the worker" |
| When NOT to | Small, sequential, tightly coupled tasks. One agent is cheaper, faster and easier to debug |
| Workflow vs agent | If the steps are known in advance, a **code-driven workflow** (ch. 04) beats a model-driven orchestrator |

### Common traps
- ❌ "Give the sub-agent all tools so it never gets stuck." ✅ Least privilege.
- ❌ "Pass the whole parent conversation to the sub-agent." ✅ A short self-contained brief. The isolation is the point.
- ❌ "Return the full transcript so the parent has all details." ✅ A summary. Otherwise the parent's context fills up again.
- ❌ "Use Opus for every worker for quality." ✅ Opus/Sonnet orchestrator, Haiku workers. Upgrade only where you measure a quality gap.
- ❌ "Multi-agent is always better." ✅ It costs more tokens. Use it only when one agent clearly isn't enough.

### Practice questions
<details><summary><b>Q1.</b> A coding agent's context fills up with logs while it explores a big codebase. Best fix?</summary>
Send the exploration to a sub-agent that returns only a summary (context isolation).</details>

<details><summary><b>Q2.</b> You defined a <code>test-runner</code> sub-agent, but the main agent never uses it. Most likely cause?</summary>
Its <code>description</code> is vague. The orchestrator chooses agents from their description, so say exactly when to use it ("Use after code changes to run the test suite").</details>

<details><summary><b>Q3.</b> A sub-agent gives wrong answers because it "doesn't know" the user's requirements, which were discussed earlier in the main chat. Fix?</summary>
Put the requirements in the task brief. Sub-agents start with an empty context and never see the parent conversation.</details>

<details><summary><b>Q4.</b> A security-review sub-agent should never change files. How?</summary>
Give it read-only tools only (<code>tools: Read, Grep, Glob</code>). Least privilege, enforced by config rather than by asking nicely in the prompt.</details>

<details><summary><b>Q5.</b> You need 20 documents summarised as cheaply as possible. Architecture?</summary>
An orchestrator fans out to parallel Haiku workers, each returning a short summary, and the orchestrator merges them. (If the steps never change, a plain code loop or the Batch API is cheaper still.)</details>

<details><summary><b>Q6.</b> Your multi-agent run sometimes loops forever and burns money. Two fixes?</summary>
Caps at every level (<code>max_turns</code> on the orchestrator, <code>maxTurns</code> per sub-agent, a budget such as <code>max_budget_usd</code>), and a clear stop condition / output format in the brief.</details>

<details><summary><b>Q7.</b> A worker's research contains a made-up statistic that ends up in the final report. What was missing?</summary>
A verification step: a fact-checker agent (or the orchestrator) that checks claims against sources before the writer uses them.</details>

<details><summary><b>Q8.</b> The process is always "extract → validate → store" and must be auditable. Model-driven orchestrator or code-driven workflow?</summary>
A code-driven workflow. The steps are known in advance, so let code own the flow and let LLMs fill in the steps (predictable, testable, cheaper).</details>

---

## 3. Model decides vs code decides (Claude sub-agents vs LangGraph)

The real question is **who decides what happens next?**

| | **A. Claude orchestrator + sub-agents** | **B. LangGraph** |
|---|---|---|
| Control flow | **The model decides.** It reads sub-agent descriptions and chooses who to call, how often, in what order | **Your code decides.** You draw nodes and edges. An LLM can pick an edge only if you let it |
| Context | **Isolated by default.** Each sub-agent starts fresh | **Shared by default.** All nodes read/write one `State` dict. You scope it yourself (e.g. `Send` payloads) |
| What comes back | A text summary | State updates, merged by **reducers** |
| Shapes | Hub and spokes. Workers always report back. One level deep | Anything: supervisor, swarm/peer hand-offs, loops, sub-graphs |
| Persistence | Conversation history | Built-in **checkpointer**: resume, time travel, crash recovery |
| Human-in-the-loop | Permission prompts / hooks | `interrupt()` at any node, then resume later |
| Predictability | Lower. The path can change between runs | High. Same graph every time, easy to unit-test the routing |
| Setup | Tiny (one definition per agent) | More code (state, nodes, edges) |
| Models | Claude only | Any provider |

**Rule of thumb:** open-ended task with unknown steps → **A**. Known process that must be reliable, auditable, resumable → **B**. They combine well: a Claude agent can be one node inside a LangGraph graph.

---

## 4. The project: Research Brief Crew

📁 [research-crew/](research-crew/)

You type a question. A team of agents splits it into sub-questions, **researches them on the web in parallel**, **fact-checks** the claims against the sources, and **writes a short brief with citations**. It's built twice, with the **same prompts and the same model** (Claude Haiku 5.5, the cheapest), so the only difference is the architecture.

| Role | Tools (least privilege) | Returns |
|---|---|---|
| Orchestrator / planner | delegation only | sub-questions, then the final answer |
| Researcher (×2–3, parallel) | web search (max 2) + fetch | ≤120-word summary + URLs |
| Fact-checker | fetch only, **no search** (can open the cited URLs, can't find new ones) | `SUPPORTED` / `UNSUPPORTED` per claim |
| Writer | **none** | markdown brief with [n] citations |

### The two flows
```
A · MODEL DECIDES (crew_sdk.py)               B · CODE DECIDES (crew_graph.py)

          Orchestrator (Haiku)                 START → plan
       "here is my team + the goal"                     │ Send × N  (parallel)
        │      │       │        │                       ▼
        ▼      ▼       ▼        ▼                    research ×N
   researcher  …  fact-checker  writer                  │ (fan-in: waits for all)
   (it picks how many, which, what order)               ▼
                                                    fact_check
                                                        │ route_after_check()  ← Python
                                              >50% bad &│& no retry yet?
                                                 yes ▼          ▼ no
                                                   replan ─Send→ research   write → END
```

### Run it
```bash
cd research-crew
cp .env.example .env            # paste your ANTHROPIC_API_KEY
uv sync

uv run streamlit run app.py                         # the playground UI (recommended)
uv run python crew_sdk.py   "Is uv faster than pip?"  # A in the terminal
uv run python crew_graph.py "Is uv faster than pip?"  # B in the terminal
uv run python crew_graph.py --selftest                # tests the routing logic, no API call, free
```

In the UI, choose **Both side by side**. The two lanes run at the same time, each with a live timeline (one colour per agent role), the final brief, cost/token/time metrics, and a comparison table at the end. **Run the same question twice**: A's path usually changes, B's never does.

---

## 5. Code walkthrough

### [prompts.py](research-crew/prompts.py): one copy of every role brief
- [prompts.py:11](research-crew/prompts.py#L11) `MODEL = "claude-haiku-5-5"` is used by every agent in both versions.
- [prompts.py:19](research-crew/prompts.py#L19) `RESEARCHER` is a **self-contained brief**: what it gets, the tool limit, and the **exact return format** (summary + `SOURCES:`). That's design rules 1–3 in practice.
- [prompts.py:25](research-crew/prompts.py#L25) `FACT_CHECKER` uses a fixed `SUPPORTED | claim` line format, so code (B's router) can parse it.

### [crew_sdk.py](research-crew/crew_sdk.py): A, model decides
- [crew_sdk.py:35](research-crew/crew_sdk.py#L35) `TEAM` holds one `AgentDefinition` per role. Look at three fields:
  - `description` ([line 37](research-crew/crew_sdk.py#L37)): **this is all the orchestrator sees** when it decides whom to call. It reads like an instruction: "Call it once per sub-question…".
  - `tools` ([40](research-crew/crew_sdk.py#L40), [49](research-crew/crew_sdk.py#L49), [57](research-crew/crew_sdk.py#L57)): least privilege. The researcher can search, the fact-checker can only fetch, the writer gets nothing.
  - `maxTurns` + `background=False` ([43](research-crew/crew_sdk.py#L43)): a cap per agent, and wait for the result. Without `background=False` the sub-agent ran asynchronously and the orchestrator answered before research finished.
- [crew_sdk.py:64](research-crew/crew_sdk.py#L64) `ORCHESTRATOR` gives the goal and the team rules only. **There is no step list.** The model plans.
- [crew_sdk.py:82](research-crew/crew_sdk.py#L82) `tools=[...]` is the pool of tools that exist in the session. **Gotcha we hit:** `disallowed_tools` is session-wide, so blocking web tools for the orchestrator also blocked them for the sub-agents. The orchestrator is kept off the web by its prompt instead.
- [crew_sdk.py:84](research-crew/crew_sdk.py#L84) `setting_sources=[]` stops it loading your `~/.claude` settings, hooks and CLAUDE.md, so the run is clean and repeatable. [Line 86](research-crew/crew_sdk.py#L86) `max_budget_usd` is a hard money cap.
- [crew_sdk.py:92](research-crew/crew_sdk.py#L92) `parent_tool_use_id` labels the stream. Messages from inside a sub-agent carry the id of the Agent call that spawned it, which is how the UI knows "this web search belongs to researcher #2".
- [crew_sdk.py:118](research-crew/crew_sdk.py#L118) `model_usage` gives cost and tokens for the orchestrator **plus all sub-agents** (`usage` alone is the orchestrator only).

### [crew_graph.py](research-crew/crew_graph.py): B, code decides
- [crew_graph.py:37](research-crew/crew_graph.py#L37) `State` is the shared memory every node reads. `Annotated[list, operator.add]` ([line 40](research-crew/crew_graph.py#L40)) is a **reducer**: when 3 researchers finish in parallel, their findings are **appended**, not overwritten.
- [crew_graph.py:48](research-crew/crew_graph.py#L48) `route_after_check()` is **the decision, in plain Python**: retry research once if more than half the claims failed. Because it's a pure function, it's unit-tested in `_selftest()` ([line 178](research-crew/crew_graph.py#L178)) with no API call. You can't unit-test A's routing like this.
- [crew_graph.py:61](research-crew/crew_graph.py#L61) `Send("research", {"sub_question": q})` is the **map/fan-out**. Each researcher receives only its own payload, not the whole state: context isolation, graph-style.
- [crew_graph.py:82](research-crew/crew_graph.py#L82) `WEB_SEARCH` is Anthropic's **server-side** search tool with `max_uses` as the cost cap. It runs on Anthropic's side, so there's no tool loop to write. (Haiku 5.5 uses the basic `_20250305` variant.)
- [crew_graph.py:104](research-crew/crew_graph.py#L104) `replan` uses **no LLM at all**. It turns failed claims into new sub-questions. Not every step needs a model.
- [crew_graph.py:118-133](research-crew/crew_graph.py#L118-L133) `build_graph()` is the whole architecture in about 10 lines: fan-out, fan-in ([127](research-crew/crew_graph.py#L127)), conditional edge ([128](research-crew/crew_graph.py#L128)), cycle ([129](research-crew/crew_graph.py#L129)), and a `MemorySaver` checkpointer ([133](research-crew/crew_graph.py#L133)) that saves state after every step (the basis for resume and `interrupt()` human approval).
- [crew_graph.py:157](research-crew/crew_graph.py#L157) `astream(stream_mode="updates")` yields one event per finished node, which feeds the UI timeline.

### [app.py](research-crew/app.py): Streamlit playground
- [app.py:18](research-crew/app.py#L18) one `<style>` block with Klyro tokens on `:root`: pitch-black surfaces, one colour per agent role, opposite-corner cards, borders instead of shadows, and a gradient only on the title and the Run button.
- [app.py:124](research-crew/app.py#L124) `run_lane()` consumes either version's event stream, so the UI doesn't care which architecture produced it. Both `run()` functions yield the same `{agent, kind, text}` shape.
- [app.py:153](research-crew/app.py#L153) `asyncio.gather` runs both lanes at the same time.

---

## 6. Cost notes (measured, question: *"Is uv really faster than pip?"*)

| | A · Model decides | B · Code decides |
|---|---|---|
| Cost | **~$0.02** | **~$0.11** |
| Web searches | 1–3 | 9 |
| Agent calls | 2 | 9 (incl. one retry loop) |
| Time | ~55 s | ~50 s |

**Why is B 5× more expensive with the same model?** Because of the architecture. The graph *always* runs 3 researchers × 2 searches, and its rule triggered a retry round. A's orchestrator decided 1–2 researchers were enough. Web searches (~$0.01 each) plus the search-result tokens they pull in are most of the bill. Haiku 5.5's own tokens are cheap ($0.10 / $0.50 per 1M).

**The lesson:** A is cheaper here, but it also skipped steps you might want (sometimes it doesn't fact-check). B is pricier but **guarantees** every claim is checked. Choose based on what must always happen.

**Cheaper still:** lower `SEARCHES_PER_RESEARCHER`, ask the planner for 2 sub-questions, or set `MAX_RETRIES = 0`. **Better quality:** move only the orchestrator (A) or the writer (B) to Sonnet. Workers can stay on Haiku.

## My Notes
-
