// Claude Certified Architect – Foundations (CCA-F): 13 topics condensed from ../Claude Certified Architect/*/notes.md.
// Each topic links back to the Developer topics it builds on ("Learned before").
import { S } from "./sources";
import type { Layer, Topic } from "./types";

const learned = (slug: string, title: string, note: string) => ({ slug, title, note });

export const ARCH_TOPICS_RAW: Topic[] = [
  {
    slug: "setup",
    n: 1,
    title: "Setup & Platform Basics",
    domain: "Foundations",
    oneLine: "One stateless API underneath; either you write the loop (Client SDK) or a harness gives it to you (Agent SDK, Claude Code).",
    points: [
      "Request: model, max_tokens, messages. Response: content blocks, stop_reason, usage.",
      "Never assume content[0] is text. It can be text, tool_use or thinking.",
      "Client SDK: you write the loop and tools. Agent SDK: Claude Code's harness (tools, permissions, hooks, sub-agents, sessions) inside your program.",
      "Claude Code is that same harness with a terminal UI; claude -p runs it headless.",
      "Smallest model that passes your eval; a bigger coordinator with smaller sub-agents is a common cost pattern.",
    ],
    architect: {
      decision: "Single call, your own loop, the Agent SDK, Claude Code, or Batches?",
      tradeoff: "More harness = less code and more built-in safety, but less control over the loop and its dependencies.",
      rule: "No tools → one call. Custom backend → Client SDK loop. Want Claude Code's tools/permissions in your service → Agent SDK. Non-urgent volume → Batches.",
    },
    example: {
      title: "Four jobs, four entry points",
      story:
        "Summarising a ticket inside a Django app is one Client SDK call. A server-side 'fix failing tests' bot uses the Agent SDK for file tools and permissions. A developer refactoring uses Claude Code. Classifying 200k archived emails overnight goes through Batches.",
    },
    learned: [
      learned("claude-api-mechanics", "Claude API Mechanics", "The API is stateless and stop_reason drives your code: end_turn = done, tool_use = run tools, max_tokens = cut off."),
      learned("agent-architecture", "Agent Architecture", "Raw loop vs Agent SDK vs Managed Agents: how much of the loop you build yourself."),
      learned("model-selection-and-tradeoffs", "Model Selection", "Haiku for volume, Sonnet as default, Opus for the hardest reasoning; decide with evals."),
    ],
    diagram: {
      caption: "Your code and the API",
      code: `sequenceDiagram
  participant C as Your code
  participant A as Messages API
  C->>A: model, max_tokens, messages, tools
  A-->>C: content blocks, stop_reason, usage
  Note over C: branch on stop_reason, append, repeat`,
    },
    apps: ["A Django app summarising tickets with one call", "An internal test-fixing bot on the Agent SDK", "Overnight email classification with Batches"],
    alternatives: [
      { name: "LangGraph", note: "Plays the 'you own the loop' role, with graph structure and checkpoints on top." },
      { name: "DeepSeek", note: "Can be the model behind a raw loop; there's no Agent SDK equivalent with built-in coding tools." },
    ],
    traps: ["Branching on 'is there text?' instead of stop_reason.", "Assuming Claude executes client tools itself.", "Choosing the biggest model by default."],
    sources: [S.messages, S.agentSdk, S.chooseModel],
  },
  {
    slug: "agentic-loop",
    n: 2,
    title: "The Agentic Loop",
    domain: "Agentic Architecture · 27%",
    oneLine: "Call, inspect stop_reason, run every requested tool, append all results in one message, repeat until end_turn.",
    points: [
      "Append the assistant turn (with tool_use blocks) before the tool_result turn. The message history is the state.",
      "All results in one user message, each matched by tool_use_id.",
      "Let the model choose the next step from good tool descriptions; hard rules go in code, not in if/else routing.",
      "Errors are data: is_error: true with a useful message and hint.",
      "Caps, budgets and timeouts are backstops; the exit is end_turn.",
    ],
    architect: {
      decision: "Model-driven next step, or a hard-coded decision tree?",
      tradeoff: "Decision trees are predictable until an input they didn't foresee. Model-driven loops adapt, but need gates for the rules that must hold.",
      rule: "Let the model navigate; let code enforce. Never swallow tool errors.",
    },
    example: {
      title: "The SQL analytics assistant",
      story:
        "With list_tables, describe_table and a read-only run_query, the loop discovers the schema before writing SQL. When a query fails, the error goes back as is_error and Claude fixes the query. A hard-coded flow would have needed a branch for every table.",
    },
    learned: [
      learned("agent-construction-with-claude", "Agent Construction", "The exact loop: run every tool_use block, one message with all results, exit on end_turn, cap as backstop."),
      learned("tool-implementation", "Tool Implementation", "The description decides which tool gets picked; return is_error with a hint on failure."),
    ],
    diagram: {
      caption: "The loop",
      code: `flowchart TD
  S["messages = [user]"] --> C["create(tools, messages)"]
  C --> A["append assistant turn"]
  A --> R{"stop_reason"}
  R -->|end_turn| D["return answer"]
  R -->|tool_use| T["run every tool (parallel if independent)"]
  T --> U["ONE user turn with all tool_results"]
  U --> K{"under cap?"}
  K -->|yes| C
  K -->|no| X["stop + log"]`,
    },
    apps: ["Order-status bot with parallel lookups", "DevOps triage reading logs, metrics, deploys adaptively", "Travel booking where book() sits behind a gate"],
    alternatives: [
      { name: "LangGraph", note: "ToolNode + tools_condition is this loop as a graph; recursion_limit is the cap." },
      { name: "DeepSeek", note: "Same loop with OpenAI field names: finish_reason 'tool_calls', role 'tool' replies." },
    ],
    traps: ["Exiting when text appears.", "Parsing 'DONE' from the text.", "The cap as the main exit.", "One message per tool result."],
    sources: [S.tools, S.defineTools, S.effectiveAgents],
  },
  {
    slug: "multi-agent-orchestration",
    n: 3,
    title: "Multi-agent Orchestration",
    domain: "Agentic Architecture · 27%",
    oneLine: "Hub and spoke: a coordinator decomposes, delegates self-contained tasks, merges, critiques and handles failures.",
    points: [
      "Sub-agents give context isolation, parallelism and specialisation, at the cost of more tokens and lossy handoffs.",
      "Sub-agents don't inherit the coordinator's conversation: goal, scope, constraints, output format and failure reporting go in the task prompt.",
      "Too narrow → missing topics. Overlapping → duplicate work. Missing context → guessing. Fix the decomposition.",
      "Dynamic selection: a simple question needs one agent, not the whole pipeline.",
      "Refinement stops when criteria are met (with a cap), not after N rounds. Failures return as structured errors plus partial results.",
    ],
    architect: {
      decision: "How do you split the work so nothing is missed and nothing overlaps?",
      tradeoff: "More agents = more coverage and parallelism, and more coordination cost and information loss at each handoff.",
      rule: "Partition explicitly (subtopic, source, time range, module). Pass full context in each brief. State gaps in the final output.",
    },
    example: {
      title: "EV adoption report missing charging infrastructure",
      story:
        "Every researcher did excellent work, but the report never mentioned charging infrastructure. No sub-agent was asked about it. The fix was in the coordinator's plan, not in the researchers or the model.",
    },
    learned: [
      learned("multi-agent-architecture", "Multi-Agent Architecture", "Self-contained briefs, descriptions drive delegation, least-privilege tools, caps at every level, verify before merging."),
      learned("workflow-architecture", "Workflow Architecture", "Orchestrator–workers vs parallelisation: who decides the sub-tasks, the model or your code."),
    ],
    diagram: {
      caption: "Coordinator with a critic",
      code: `sequenceDiagram
  participant C as Coordinator
  participant A as Sub-agent A
  participant B as Sub-agent B
  participant R as Critic
  C->>A: task A + context + format
  C->>B: task B + context + format
  A-->>C: findings + sources
  B-->>C: structured error + partial results
  C->>R: merged draft + criteria (fresh context)
  R-->>C: gaps
  C->>A: targeted follow-up`,
    },
    apps: ["Market research partitioned by pricing / competitors / regulation", "Codebase migration partitioned by module", "Incident postmortem partitioned by logs / metrics / deploys"],
    alternatives: [
      { name: "LangGraph", note: "Send() fan-out with reducers is the code-driven version (like your TripMate supervisor)." },
      { name: "Claude Agent SDK", note: "AgentDefinition descriptions let the model decide who to call: the model-driven version." },
    ],
    traps: ["Blaming sub-agents for a decomposition gap.", "Running the full pipeline for a one-line question.", "A fixed number of refinement rounds.", "Silently dropping a failed sub-agent's part."],
    sources: [S.ccSubagents, S.multiAgentResearch, S.multiAgentWhen],
  },
  {
    slug: "advanced-agent-patterns",
    n: 4,
    title: "Advanced Agent Patterns",
    domain: "Agentic Architecture · 27%",
    oneLine: "Prompts are suggestions, hooks are guarantees. Gates, handoffs, chaining vs adaptive plans, few-shot and success criteria.",
    points: [
      "PreToolUse hook: allow, deny with a reason, or modify input. PostToolUse: log, redact, trim.",
      "Prerequisite gate: a state check like verified == true inside a hook.",
      "Handoff: a structured summary (facts verified, actions taken, reason, sentiment, next step) a human can act on without the transcript.",
      "Chaining when you can write the steps in advance; adaptive (plan → act → re-plan) when step 2 depends on step 1.",
      "Few-shot for inconsistent format; explicit success criteria for shallow or noisy work.",
    ],
    architect: {
      decision: "Which rules need a guarantee, and which need judgment?",
      tradeoff: "Hooks are rigid and reliable; prompts are flexible and fallible.",
      rule: "Must / must never → hook or gate. Tone, explanations, when to offer a coupon → prompt.",
    },
    example: {
      title: "Refunds before verification",
      story:
        "In 3% of chats a support agent refunded before verifying identity, despite 'ALWAYS verify first' in the prompt. A PreToolUse hook now denies issue_refund until the session's verified flag is true, and amounts over the limit are denied with a reason, which triggers a structured handoff.",
    },
    learned: [
      learned("guardrails-and-safe-deployment", "Guardrails", "Only action gates enforce; PreToolUse exit code 2 blocks and stderr explains why."),
      learned("agent-patterns-and-frameworks", "Agent Patterns", "Planning, memory, reflection and human approval, each added for an observed failure."),
      learned("prompt-engineering", "Prompt Engineering", "Few-shot examples should be varied; explain why rules exist."),
    ],
    diagram: {
      caption: "A gated tool call",
      code: `sequenceDiagram
  participant M as Model
  participant G as PreToolUse hook
  participant T as issue_refund
  participant P as PostToolUse hook
  M->>G: issue_refund(amount=800)
  alt not verified or over limit
    G-->>M: denied + reason
    M->>M: structured handoff
  else allowed
    G->>T: execute
    T->>P: result
    P-->>M: logged + redacted result
  end`,
    },
    apps: ["Banking: no transfers before 2FA, daily limits in a hook", "Healthcare intake: never write to the EHR without sign-off; redact PHI", "Coding agent: block rm -rf and edits to migrations/"],
    alternatives: [
      { name: "LangGraph", note: "A check node before the tool node and interrupt() for approval play the hook/handoff roles." },
      { name: "DeepSeek", note: "Any model can be talked past a prompt rule; the gate lives in your harness, not the model." },
    ],
    traps: ["Repeating a must-rule in capitals.", "Handoff = dumping the raw transcript.", "Adaptive planning for a fixed pipeline."],
    sources: [S.ccHooks, S.agentSdk, S.effectiveAgents],
  },
  {
    slug: "sessions-context",
    n: 5,
    title: "Sessions & Context State",
    domain: "Context & Reliability · 15%",
    oneLine: "Compact for the same task, clear for unrelated work, fork to try an alternative, rewind when it went wrong.",
    points: [
      "Context is working memory: system prompt, CLAUDE.md, tools, history and tool output all compete for it.",
      "/compact [focus] keeps going on the same task; /clear for unrelated work; --resume --fork-session to branch; /rewind to roll back chat and code.",
      "Resumed sessions remember files as they were read. If teammates changed files, say so or start fresh.",
      "Compaction is lossy: pin critical case facts in a short structured block.",
      "Keep context lean: sub-agents for exploration, trimmed tool output, short CLAUDE.md, /context to check.",
    ],
    architect: {
      decision: "Keep, summarise, branch or discard this context?",
      tradeoff: "Summaries save room but drop details; fresh sessions are clean but lose decisions.",
      rule: "Pin what must survive; summarise the rest; never trust stale file contents.",
    },
    example: {
      title: "The customer verified twice",
      story:
        "After a long support chat compacted, the agent asked an already-verified customer to verify again. A <case_facts> block with customer id, order, verified: yes and decisions now survives every compaction.",
    },
    learned: [
      learned("context-engineering", "Context Engineering", "Bloat and drift; prune, compact, isolate in sub-agents, keep notes in external memory."),
      learned("claude-code-operations", "Claude Code Operations", "/compact summarises, /clear starts fresh, --continue / --resume pick up sessions."),
    ],
    diagram: {
      caption: "Session moves",
      code: `flowchart LR
  A["Session A"] -->|"--resume"| A2["A continued"]
  A -->|"--resume --fork-session"| B["Session B (A untouched)"]
  A2 -->|"/compact focus"| A3["summary + recent turns"]
  A2 -->|"/clear"| N["empty context"]
  A2 -->|"/rewind"| CK["earlier checkpoint"]
  F["Pinned case facts"] -.->|survives| A3`,
    },
    apps: ["A multi-day refactor resumed by name", "Comparing two designs in forked sessions", "A 4-hour support chat with pinned facts"],
    alternatives: [
      { name: "LangGraph", note: "Checkpointers + thread_id give resume and time travel; you design what state survives." },
      { name: "Raw API", note: "You store and trim the message list yourself; the same pin-the-facts idea applies." },
    ],
    traps: ["/compact when switching to unrelated work.", "Asking Claude to 'undo' by hand instead of /rewind.", "Trusting a resumed session's view of changed files."],
    sources: [S.ccMemory, S.contextEng, S.contextEditing],
  },
  {
    slug: "claude-code-config",
    n: 6,
    title: "Claude Code Config, Permissions & Safety",
    domain: "Claude Code Config · 20%",
    oneLine: "Settings stack (managed > CLI > local > project > user), deny beats allow, and autonomy only rises as far as isolation does.",
    points: [
      "Precedence: managed policy > CLI flags > .claude/settings.local.json > .claude/settings.json > ~/.claude/settings.json.",
      "CLAUDE.md hierarchy: user, project (committed), local, subfolder; @imports pull in other files. Keep it short.",
      "Rules: Bash(prefix:*), gitignore-style paths for Read/Edit, mcp__server__tool for MCP.",
      "Modes: default, acceptEdits, plan (read-only), bypassPermissions (sandbox only).",
      "Sandboxing isolates Bash at the OS level: raise autonomy only as far as you raise isolation.",
    ],
    architect: {
      decision: "Which scope should hold this rule, and is it a convention or a guarantee?",
      tradeoff: "Committed project files share behaviour with the team; local files keep personal shortcuts out; managed policy can't be overridden.",
      rule: "Conventions → CLAUDE.md. Guarantees → deny rules/hooks. Org-wide must-nots → managed policy.",
    },
    example: {
      title: "A 600-line CLAUDE.md",
      story:
        "A team's CLAUDE.md grew to 600 lines and Claude followed half of it. They cut it to commands, conventions and a never-do list, moved runbooks into skills, and turned the two true must-nots into deny rules.",
    },
    learned: [
      learned("configuration-management", "Configuration Management", "Settings precedence and 'deny beats allow'; personal tweaks go in settings.local.json."),
      learned("claude-code-operations", "Claude Code Operations", "CLAUDE.md for conventions, settings.json for permissions and hooks."),
      learned("identity-secrets-key-management", "Secrets", "Deny Read(./.env) so Claude Code can't read secrets."),
    ],
    code: {
      lang: "json",
      caption: ".claude/settings.json",
      src: `{ "permissions": {
    "allow": ["Bash(npm run test:*)", "Read(./src/**)"],
    "ask":   ["Bash(git push:*)"],
    "deny":  ["Read(./.env)", "Bash(rm -rf:*)", "mcp__github__delete_repo"] } }`,
    },
    apps: ["Team repo: deny .env and secrets/**, committed CLAUDE.md", "Junior onboarding: plan mode first, ask on git push", "Throwaway container: bypassPermissions inside the sandbox only"],
    alternatives: [
      { name: "Other coding agents", note: "Permission and hook systems differ; the principle (enforce in config, not in prompts) carries over." },
      { name: "LangGraph", note: "No equivalent config layer; you'd code permission checks yourself." },
    ],
    traps: ["Thinking a user allow beats a project deny.", "bypassPermissions on a machine with secrets.", "A huge CLAUDE.md."],
    sources: [S.ccSettings, S.ccMemory, S.ccOverview],
  },
  {
    slug: "skills-subagents-hooks",
    n: 7,
    title: "Skills, Sub-agents, Commands & Hooks",
    domain: "Claude Code Config · 20%",
    oneLine: "Command = you trigger it. Skill = loads when relevant. Sub-agent = own context and tools. MCP = external systems. Hook = always runs.",
    points: [
      "Slash command (.claude/commands/x.md): a repeatable prompt you run on purpose.",
      "Skill (.claude/skills/x/SKILL.md): progressive disclosure, only name + description load until it's relevant.",
      "Sub-agent (.claude/agents/x.md): isolated context, returns a summary; scope its tools (omitting tools inherits all).",
      "Hooks: PreToolUse (block, exit 2), PostToolUse (format/test/log), UserPromptSubmit, Stop, SessionStart, PreCompact, Notification.",
      "Hook input is JSON on stdin; hooks run with your permissions, so review them like code.",
    ],
    architect: {
      decision: "Which extension point fits this need?",
      tradeoff: "Each is cheap for one job and awkward for others: skills can't guarantee, hooks can't judge, commands need a human.",
      rule: "Guarantee → hook. On-demand know-how → skill. Noise isolation / scoped tools → sub-agent. Human-triggered → command. External system → MCP.",
    },
    example: {
      title: "Formatting forgotten 20% of the time",
      story:
        "A CLAUDE.md line said 'run prettier after edits' and Claude forgot about one time in five. A PostToolUse hook on Edit|Write now runs the formatter every time.",
    },
    learned: [
      learned("agent-customization", "Agent Customization", "Command vs skill vs sub-agent vs hook vs plugin: pick by need; descriptions decide triggering."),
      learned("mcp-server-deployment", "MCP Server Deployment", "Tools, resources and prompts; stdio vs Streamable HTTP; share via .mcp.json."),
    ],
    diagram: {
      caption: "Where each extension plugs in",
      code: `flowchart TB
  U["User prompt"] --> UPS["UserPromptSubmit hook"] --> MAIN["Main session"]
  MAIN -.->|description matches| SK["Skill loaded"]
  MAIN -->|"/review typed"| CMD["Command expanded"]
  MAIN -->|Agent tool| SUB["Sub-agent (own context)"]
  SUB -->|summary| MAIN
  MAIN --> PRE["PreToolUse"] -->|ok| TOOL["Tool / MCP tool"] --> POST["PostToolUse"] --> MAIN
  PRE -->|exit 2| BLK["Blocked + reason"]`,
    },
    apps: ["/review command for a PR checklist", "A DB-migration skill that loads only when relevant", "A read-only security-reviewer sub-agent"],
    alternatives: [
      { name: "Dynamic workflows", note: "A skill can carry a .workflow.js, packaging a whole multi-agent procedure." },
      { name: "LangGraph", note: "Subgraphs ≈ sub-agents, middleware ≈ hooks; skills have no direct equivalent." },
    ],
    traps: ["A CLAUDE.md line where a hook is needed.", "A sub-agent with no tools list (inherits everything).", "Pasting a 400-line runbook into CLAUDE.md."],
    sources: [S.ccSkills, S.ccSubagents, S.ccHooks, S.ccMcp],
  },
  {
    slug: "tools-structured-output",
    n: 8,
    title: "Tools, tool_choice & Structured Output",
    domain: "Tool Design & MCP · 18% · Prompt Eng · 20%",
    oneLine: "Few distinct tools, honest schemas with nullable fields, forced tool calls for JSON, and retries only for format errors.",
    points: [
      "Tool design: clear verb-noun name; description with when to use, when not, inputs, returns, errors.",
      "Schema: enums for fixed values, nullable for things that may be absent, so the model never invents.",
      "tool_choice: auto (agents), any (must act), tool (guaranteed structure), none (final summary turn).",
      "Reliable JSON: forced tool / strict structured outputs + validation (Pydantic), not 'respond in JSON'.",
      "Validate-and-retry on format errors only. Retrying absent data forces hallucination: use null.",
    ],
    architect: {
      decision: "How do you get the same shape every time without making the model invent data?",
      tradeoff: "Strict schemas guarantee shape but can pressure the model to fill fields; nullable fields keep it honest.",
      rule: "Force the tool, allow null, validate in code, retry with the exact error only when the data exists.",
    },
    example: {
      title: "Invented due dates",
      story:
        "An invoice extractor kept producing realistic due dates for invoices that had none. Making due_date nullable and saying 'use null when absent' fixed it. Retrying until every field was filled had made it worse.",
    },
    learned: [
      learned("tool-implementation", "Tool Implementation", "Descriptions decide tool choice; tool_choice options; return compact results."),
      learned("prompt-engineering", "Prompt Engineering", "Structured outputs or a strict tool schema beat louder prompts; validate anyway."),
    ],
    diagram: {
      caption: "Extraction with validate-and-retry",
      code: `flowchart LR
  IN["Unstructured text"] --> CALL["forced tool call"]
  CALL --> V{"Validate"}
  V -->|ok| OUT["Typed object"]
  V -->|format error| FB["is_error + exact message"] --> CALL
  V -->|retries exhausted| HR["Human review"]`,
    },
    apps: ["Invoice extraction with a currency enum", "Ticket triage: category, priority, needs_human", "Contract clauses with an 'other' enum value and page numbers"],
    alternatives: [
      { name: "DeepSeek", note: "JSON mode + function calling; validate the same way." },
      { name: "LangGraph", note: "with_structured_output returns Pydantic objects from a node." },
    ],
    traps: ["Retrying until every field is filled.", "Two near-identical tools.", "Bash(grep) instead of the built-in Grep/Glob tools."],
    sources: [S.tools, S.structured, S.writingTools],
  },
  {
    slug: "reliability-eval",
    n: 9,
    title: "Reliability, Evaluation & Output Quality",
    domain: "Prompt Eng · 20% · Context & Reliability · 15%",
    oneLine: "Measure with a labelled eval set, use independent reviewers, calibrate confidence before auto-approving, and keep provenance.",
    points: [
      "Start with 15–50 labelled cases: normal, edge, missing-data, adversarial. Change one thing at a time.",
      "False positives → explicit criteria with examples, not 'be careful'.",
      "Self-review misses errors → a fresh, independent reviewer instance.",
      "Self-reported confidence must be calibrated on labelled data before routing on it; sample auto-approved items to catch drift.",
      "Carry source (URL, doc, page, span) with every claim; keep conflicting claims with provenance.",
    ],
    architect: {
      decision: "How do you know quality is good, and stays good?",
      tradeoff: "Human review is accurate and slow; automation is fast and drifts silently.",
      rule: "Route by calibrated confidence and stakes, audit a random sample, feed reviewed items back into the eval set.",
    },
    example: {
      title: "The reviewer everyone ignored",
      story:
        "A code-review bot told to 'flag any issues' produced 70% nits, so developers stopped reading it. Explicit criteria (bugs, security, missing tests; skip style) plus examples cut the noise, and the false-positive rate was measured on known PRs.",
    },
    learned: [
      learned("debugging-and-error-handling", "Debugging & Evaluation", "Find the broken layer; evals with code checks, LLM-judge rubrics and sampled human review."),
      learned("multi-agent-architecture", "Multi-Agent Architecture", "A verification step stops made-up facts reaching the report."),
    ],
    diagram: {
      caption: "Human-in-the-loop routing",
      code: `flowchart LR
  O["Output + calibrated confidence"] --> R{"High stakes or low confidence?"}
  R -->|yes| H["Human review"] --> L["Label → eval set"]
  R -->|no| A["Auto-accept"] --> S["Random 5% audit"]`,
    },
    apps: ["Medical coding suggestions always reviewed by a human", "News summaries with per-sentence provenance", "Support auto-replies for routine questions, humans for refunds"],
    alternatives: [
      { name: "LangSmith / other eval tools", note: "Tooling for datasets and graders; the principles (labelled set, one change at a time) are the same." },
      { name: "DeepSeek", note: "Any model's self-confidence needs calibration before you trust it." },
    ],
    traps: ["Trusting '95% sure' without calibration.", "Same-context self-review.", "Silently picking one of two conflicting sources."],
    sources: [S.evals, S.hallucinations],
  },
  {
    slug: "scaling-context",
    n: 10,
    title: "Scaling Context & Real-world Constraints",
    domain: "Context & Reliability · 15%",
    oneLine: "Documents first and question last, filter tool output in code, cache stable prefixes, batch the non-urgent, back off on 429/529.",
    points: [
      "Lost in the middle: tagged documents first, question at the end, quotes first then answer.",
      "Huge tool responses: filter in code (fields, top N, pagination) or trim in a PostToolUse hook.",
      "Batches: ~50% cheaper, up to 24 h, results unordered, match by custom_id. Never for a waiting user.",
      "Caching: tools → system → docs as a byte-identical prefix; anything dynamic before the breakpoint kills it.",
      "429/529: exponential backoff with jitter plus a queue.",
    ],
    architect: {
      decision: "Real-time path or offline path, and what reaches the model?",
      tradeoff: "Batching saves money and costs latency; filtering saves context and risks dropping a needed field.",
      rule: "User waiting → real-time + caching. Volume without urgency → Batches. Large data → filter before the model sees it.",
    },
    example: {
      title: "Cache hit rate near zero",
      story:
        "A team's system prompt 'barely changed', but its first line was the current timestamp. Moving the timestamp after the cached prefix took the hit rate from about 0% to most requests.",
    },
    learned: [
      learned("cost-and-token-management", "Cost & Tokens", "Caching and Batches are the big levers and they stack; streaming saves nothing."),
      learned("claude-api-mechanics", "Claude API Mechanics", "Cache pricing, TTLs, breakpoints, Batches rules, which errors to retry."),
      learned("context-engineering", "Context Engineering", "Long docs first, question last; keep only what the next step needs."),
    ],
    diagram: {
      caption: "Two paths",
      code: `flowchart TB
  subgraph RT["Real-time"]
    U["User"] --> P["Cached prefix"] --> M["Messages API"]
    M -->|429/529| B["Backoff + retry"] --> M
    M --> T["Tool"] --> F["Filter in code"] --> M
  end
  subgraph OFF["Offline"]
    Q["10k docs"] --> BA["Batches, custom_id"] --> J["Join results"]
  end`,
    },
    apps: ["Chat over a 200-page manual with a cached prefix", "Nightly classification of 50k tickets", "A CRM tool wrapper returning 6 fields instead of huge JSON"],
    alternatives: [
      { name: "DeepSeek", note: "Automatic context caching; the 'stable prefix first' layout still helps." },
      { name: "LangGraph", note: "Keep large artefacts out of message state; store references instead." },
    ],
    traps: ["Batches for live chat.", "A timestamp before the breakpoint.", "Passing whole API responses to the model."],
    sources: [S.caching, S.batches, S.rateLimits, S.context],
  },
  {
    slug: "mcp-integration",
    n: 11,
    title: "MCP Integration",
    domain: "Tool Design & MCP · 18%",
    oneLine: "One server, many clients: tools for actions, resources for read-only context, prompts for user templates, secrets in env vars.",
    points: [
      "Tools: the model calls them. Resources: the app attaches read-only data. Prompts: the user picks templates.",
      "stdio for local subprocesses; Streamable HTTP with auth (often OAuth) for remote. SSE is deprecated.",
      "Scopes: local (you, this project), project (.mcp.json, committed), user (you, everywhere).",
      "Never put secrets in .mcp.json; use ${ENV_VAR} expansion.",
      "MCP tools are permissionable as mcp__server__tool; write tools usually go in 'ask'.",
    ],
    architect: {
      decision: "Inline tool in one app, or an MCP server shared across clients?",
      tradeoff: "MCP costs setup but gives one integration, one permission model, many clients.",
      rule: "One app, tightly coupled → inline tool. Reused across Claude Code, agents and teams → MCP server.",
    },
    example: {
      title: "The token in .mcp.json",
      story:
        "A developer committed .mcp.json with an API token inside. The fix: rotate the token first, then reference it as ${JIRA_TOKEN} so the committed file holds no secret.",
    },
    learned: [
      learned("mcp-server-deployment", "MCP Server Deployment", "Using vs creating servers; the three primitives; stdio logs to stderr; Inspector for testing."),
      learned("tool-implementation", "Tool Implementation", "Few distinct tools with rich descriptions and structured errors."),
    ],
    code: {
      lang: "json",
      caption: ".mcp.json (committed, no secrets)",
      src: `{ "mcpServers": {
    "jira": { "command": "uv", "args": ["run", "jira_server.py"],
              "env": { "JIRA_TOKEN": "\${JIRA_TOKEN}" } } } }`,
    },
    apps: ["Internal ticketing with search_tickets / create_ticket", "Read-only analytics: run_readonly_query + db://schema resource", "Observability: query_logs + runbook resources"],
    alternatives: [
      { name: "LangGraph", note: "langchain-mcp-adapters loads the same MCP tools into a graph." },
      { name: "Custom tools", note: "Fine for a single app; you lose cross-client reuse." },
    ],
    traps: ["Secrets in .mcp.json.", "Mutations exposed as resources.", "Allowing write tools without 'ask'."],
    sources: [S.mcp, S.ccMcp, S.mcpTransports],
  },
  {
    slug: "ci-cd",
    n: 12,
    title: "Claude Code in CI/CD",
    domain: "Claude Code Config · 20%",
    oneLine: "Headless, least privilege, JSON output, independent reviewer, comment on noise and gate only on clear high severity.",
    points: [
      "claude -p with --allowedTools 'Read,Grep,Glob,Bash(git diff:*)', only what the job needs.",
      "--output-format json plus a schema in the prompt, so the pipeline can parse results.",
      "Never --dangerously-skip-permissions on a runner with secrets or write tokens.",
      "Committed CLAUDE.md is read in CI too; the reviewer is a fresh session, not the author.",
      "GitHub token: contents: read, pull-requests: write.",
    ],
    architect: {
      decision: "What can the CI agent touch, and what does it block?",
      tradeoff: "Hard gates catch real problems and annoy everyone on false positives; comments are gentle and easy to ignore.",
      rule: "Comment on everything, fail only on clear high-severity findings. Write access lives in a separate, isolated job that opens a PR for human review.",
    },
    example: {
      title: "The hanging job",
      story:
        "A CI job used --dangerously-skip-permissions 'because prompts hung it', on a runner holding deploy keys. The fix: headless -p with an explicit --allowedTools list. Nothing hangs, and nothing can push.",
    },
    learned: [
      learned("claude-code-operations", "Claude Code Operations", "claude -p with --output-format json and limited --allowedTools for CI."),
      learned("guardrails-and-safe-deployment", "Guardrails", "Evals and staged rollouts before shipping changes."),
    ],
    diagram: {
      caption: "PR review in CI",
      code: `sequenceDiagram
  participant GH as GitHub
  participant R as Runner
  participant C as claude -p
  GH->>R: pull_request (contents:read, pr:write)
  R->>C: prompt + CLAUDE.md + allowedTools + json
  C-->>R: findings JSON
  R->>GH: comments
  alt high severity
    R->>GH: fail check
  end`,
    },
    apps: ["PR review gating on high severity", "Failing-test triage comments", "A nightly dependency bot that opens PRs, never pushes to main"],
    alternatives: [
      { name: "Plain API in CI", note: "Works for simple reviews; Claude Code brings file tools, permissions and CLAUDE.md for free." },
      { name: "LangGraph", note: "You'd build the review agent and its permission checks yourself." },
    ],
    traps: ["Skip-permissions with secrets on the runner.", "The author session reviewing its own code.", "Hard-failing on style nits."],
    sources: [S.ccHeadless, S.ccActions, S.ccSettings],
  },
  {
    slug: "scenarios-exam-traps",
    n: 13,
    title: "Scenario Patterns & Exam Strategy",
    domain: "All domains",
    oneLine: "Find the symptom, find the layer, drop 'more words' and 'more power' answers, pick the structural least-privilege fix.",
    points: [
      "60 questions, 120 minutes, 4 of 6 scenarios drawn. Prepare all 6.",
      "Read the last sentence (the actual question) first.",
      "Eliminate 'add capitals / be careful' when the requirement is a must.",
      "Eliminate 'bigger model / more agents' when the problem is design.",
      "Prefer the answer that enforces over the one that asks.",
    ],
    architect: {
      decision: "Which layer does this symptom point to?",
      tradeoff: "Several answers usually 'help'; only one fixes the root cause at the right layer.",
      rule: "Skips a must → enforcement. Wrong tool → tool design. Missing topics → decomposition. Forgets facts → context. Flags too much → criteria. Can't catch own errors → independent reviewer.",
    },
    example: {
      title: "'Let's move all 6 sub-agents to Opus'",
      story:
        "Quality was inconsistent, so a team proposed upgrading every sub-agent. The real issues were vague tool descriptions and overlapping partitions. Measuring per sub-agent first showed only the synthesizer needed a stronger model.",
    },
    learned: [
      learned("exam-guide-breakdown", "Exam Guide Breakdown", "Constraint words (cheapest, fastest, safest) pick between plausible answers."),
      learned("introduction", "Introduction", "Built-in features beat custom code; match the surface to the user."),
    ],
    diagram: {
      caption: "Symptom → layer",
      code: `flowchart LR
  A["skips a must"] --> E["Enforcement: hook / deny"]
  B["wrong tool"] --> T["Tool design"]
  C["missing topics"] --> O["Decomposition"]
  D["forgets facts"] --> X["Context: pinned facts"]
  F["flags too much"] --> P["Explicit criteria"]
  G["misses own errors"] --> R["Independent reviewer"]`,
    },
    apps: ["The 6 scenarios: support agent, code generation, multi-agent research, developer productivity, CI/CD, structured extraction"],
    alternatives: [{ name: "Developer exam", note: "Same judgement style, more API-mechanics weight; see the Developer topics." }],
    traps: ["More words for a must-rule.", "More power for a design flaw.", "Giving every sub-agent every tool."],
    sources: [S.skilljar, S.effectiveAgents],
  },
];

export const ARCH_LAYERS: Layer[] = [
  { id: "a-found", hue: "terra", name: "Foundations", why: "The platform and the loop everything else uses.", slugs: ["setup", "agentic-loop"] },
  { id: "a-orch", hue: "plum", name: "Orchestration", why: "Splitting work, enforcing rules, managing sessions.", slugs: ["multi-agent-orchestration", "advanced-agent-patterns", "sessions-context"] },
  { id: "a-cc", hue: "amber", name: "Claude Code", why: "Configuration, extensions and CI.", slugs: ["claude-code-config", "skills-subagents-hooks", "ci-cd"] },
  { id: "a-tools", hue: "teal", name: "Tools & MCP", why: "Designing tools, structured output and integrations.", slugs: ["tools-structured-output", "mcp-integration"] },
  { id: "a-rel", hue: "indigo", name: "Reliability & scale", why: "Measuring quality and handling real-world limits.", slugs: ["reliability-eval", "scaling-context"] },
  { id: "a-exam", hue: "rose", name: "Exam strategy", why: "Turning symptoms into the right answer.", slugs: ["scenarios-exam-traps"] },
];

const bySlug = new Map(ARCH_TOPICS_RAW.map((t) => [t.slug, t]));
export const ARCH_TOPICS: Topic[] = ARCH_LAYERS.flatMap((l) => l.slugs.map((s) => bySlug.get(s)!));
export const getArchTopic = (slug: string) => bySlug.get(slug);
export const archLayerOf = (slug: string) => ARCH_LAYERS.find((l) => l.slugs.includes(slug))!;

export const ARCH_DOMAINS = [
  { id: "A1", hue: "plum", name: "Agentic Architecture & Orchestration", weight: 27 },
  { id: "A2", hue: "amber", name: "Claude Code Configuration & Workflows", weight: 20 },
  { id: "A3", hue: "indigo", name: "Prompt Engineering & Structured Output", weight: 20 },
  { id: "A4", hue: "teal", name: "Tool Design & MCP Integration", weight: 18 },
  { id: "A5", hue: "rose", name: "Context Management & Reliability", weight: 15 },
];

// Primary exam domain per topic, used to weight the mock exam. setup / scenarios-exam-traps are cross-domain filler.
export const ARCH_DOMAIN_OF: Record<string, string> = {
  "agentic-loop": "A1",
  "multi-agent-orchestration": "A1",
  "advanced-agent-patterns": "A1",
  "claude-code-config": "A2",
  "skills-subagents-hooks": "A2",
  "ci-cd": "A2",
  "tools-structured-output": "A3",
  "reliability-eval": "A3",
  "mcp-integration": "A4",
  "sessions-context": "A5",
  "scaling-context": "A5",
};

export const ARCH_SCENARIOS = [
  "Customer support resolution agent",
  "Code generation with Claude Code",
  "Multi-agent research system",
  "Developer productivity tooling",
  "Claude Code in CI/CD",
  "Structured data extraction",
];
