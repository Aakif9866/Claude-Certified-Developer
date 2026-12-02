// Generated once from ../Claude Certified Architect/*/practice.md and 13-mock-exam (85 + 30 questions).
// Tuple: [topic, question, options (first is correct), why, level]
type Level = "e" | "m" | "h";
export const archBank: [string, string, string[], string, Level][] = [
 [
  "setup",
  "A platform team wants Claude Code's file tools, permission system and hooks inside their own Python service, without building those themselves. What should they use?",
  [
   "The Claude Agent SDK",
   "The Message Batches API",
   "The anthropic client SDK with a hand-written loop",
   "Claude Code launched via subprocess with --dangerously-skip-permissions"
  ],
  "The Agent SDK is the Claude Code harness as a library. A hand-written loop means rebuilding everything, skip-permissions throws away the safety layer, and Batches are for offline volume.",
  "e"
 ],
 [
  "setup",
  "A response comes back with stop_reason: \"max_tokens\" partway through a JSON object. What's the best handling?",
  [
   "Raise max_tokens or continue the generation, and don't treat it as finished",
   "Treat the response as complete",
   "Retry the identical request until it succeeds",
   "Parse whatever arrived"
  ],
  "The output was cut off. Parsing it or treating it as complete is wrong, and an unchanged retry just gets cut off at the same limit again.",
  "m"
 ],
 [
  "setup",
  "Your code prints the first text block and exits. Sometimes the reply also contains a tool_use block, and users get half-answers. What's the root cause?",
  [
   "The code ignores stop_reason. tool_use means run the tool and call again",
   "The model is too small",
   "The temperature is too high",
   "Streaming isn't enabled"
  ],
  "Claude often writes text and requests a tool in the same turn.",
  "m"
 ],
 [
  "setup",
  "You need high-volume, latency-sensitive intent classification with 5 labels. Which model choice is right?",
  [
   "The smallest fast tier, validated against a labelled eval set",
   "Whichever model the team used last time",
   "The largest model, because accuracy matters most",
   "Extended thinking with a large budget"
  ],
  "Use the smallest model that passes your eval. A bigger model or a big thinking budget adds cost and latency without evidence it's needed.",
  "m"
 ],
 [
  "setup",
  "Using the client SDK with a custom get_weather tool, where does the tool actually run?",
  [
   "In your code. Claude returns a tool_use request and you send back a tool_result",
   "On Anthropic's servers",
   "Inside the model",
   "Always inside an MCP server"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "setup",
  "A user says \"Claude forgot what I said two messages ago\" in your chat app. What's the most likely cause?",
  [
   "The app isn't resending the full message history. The API is stateless",
   "The API deletes old messages",
   "The temperature is set to 0",
   "The model's context window is too small for 3 messages"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "agentic-loop",
  "An agent sometimes stops after saying \"Let me look that up\" without ever calling the tool. The loop exits when the response contains any text. What's the fix?",
  [
   "Exit only when stop_reason == \"end_turn\"",
   "Use a bigger model",
   "Lower the iteration cap",
   "Add \"Never say you will look something up unless you do\" to the prompt"
  ],
  "The turn had text plus tool_use, and the loop exited too early.",
  "m"
 ],
 [
  "agentic-loop",
  "Claude requests 3 independent tool calls in one turn. How should you return the results?",
  [
   "One user message containing all three tool_result blocks, each with its tool_use_id",
   "Merge them into a single text string",
   "Three separate user messages, one per result",
   "Only the first result, then let Claude ask again"
  ],
  "Run them concurrently if you can.",
  "e"
 ],
 [
  "agentic-loop",
  "A lookup tool returns an empty string when an ID doesn't exist, and Claude then tells users their order \"is on its way\". What's the best fix?",
  [
   "Return a structured error with is_error: true and a hint",
   "Tell Claude in the prompt to be careful with empty results",
   "Retry the tool 3 times",
   "Remove the tool"
  ],
  "Make \"not found\" explicit data that Claude can act on.",
  "m"
 ],
 [
  "agentic-loop",
  "A team caps loops at 5 iterations \"to make the agent finish\". Complex tasks now end half-done. What's the right design?",
  [
   "Let the agent end naturally on end_turn, keep a generous cap as a backstop, and log when it's hit",
   "Parse the output for \"task complete\"",
   "Remove the cap entirely",
   "Raise the cap to 50 and keep it as the exit"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "agentic-loop",
  "A support flow is built as an if/else tree (\"if the message mentions refund, call refund_tool\"). It misroutes \"I don't want a refund, I want a replacement\". What's the better approach?",
  [
   "Let the model pick tools from clear descriptions, and put the hard rules (refund limits) in code gates",
   "Fine-tune a classifier first",
   "Add more keyword rules",
   "Use regex"
  ],
  "Model-driven routing, code-enforced rules.",
  "m"
 ],
 [
  "agentic-loop",
  "Your loop crashes with an API error saying a tool_result has no matching tool_use. What's the likely bug?",
  [
   "You didn't append the assistant turn (with its tool_use blocks) before your tool_result message",
   "The tool name is too long",
   "The model is out of date",
   "max_tokens is too small"
  ],
  "See the topic notes.",
  "h"
 ],
 [
  "multi-agent-orchestration",
  "A research system's reports keep missing the \"regulation\" angle entirely, although each subagent does excellent work on its assigned topic. What's the root cause?",
  [
   "The coordinator's decomposition is too narrow. Fix the plan",
   "Raise max_turns",
   "Add more subagents of the same kind",
   "The subagents need a bigger model"
  ],
  "See the topic notes.",
  "h"
 ],
 [
  "multi-agent-orchestration",
  "Two researcher subagents keep returning the same articles. What's the best fix?",
  [
   "Partition the scope explicitly in each task prompt (e.g. by source or time range)",
   "Have the subagents message each other to coordinate",
   "Run them one after another",
   "Deduplicate the results afterwards"
  ],
  "Subagents shouldn't talk to each other, and deduplicating afterwards still wastes the duplicated work.",
  "m"
 ],
 [
  "multi-agent-orchestration",
  "A subagent asks \"which customer segment?\", although the user told the coordinator earlier. Why?",
  [
   "Subagents don't inherit the coordinator's conversation. Pass the facts in the task prompt",
   "The subagent's context window overflowed",
   "The subagent needs memory tools",
   "A bug in the SDK"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "multi-agent-orchestration",
  "One of 4 data sources times out. What should the system do?",
  [
   "Have the subagent return a structured error plus partial data, and have the coordinator retry or continue while stating the gap in the report",
   "Fail the whole run",
   "Silently leave that source out",
   "Have the subagent make up plausible data"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "multi-agent-orchestration",
  "The coordinator's context fills up after a few rounds because subagents return whole web pages. What's the fix?",
  [
   "Have the subagents return compact, sourced findings instead of raw dumps",
   "Use a bigger context window",
   "Compact the coordinator every turn",
   "Run fewer subagents"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "multi-agent-orchestration",
  "A team runs a 6-agent pipeline even for \"What's our refund window?\". What's the right change?",
  [
   "Let the coordinator choose dynamically which subagents (if any) a query needs",
   "Cache all the answers",
   "Keep it, because consistency matters",
   "Remove the coordinator"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "multi-agent-orchestration",
  "A refinement loop always runs exactly 3 critique rounds. What should decide when to stop?",
  [
   "Whether the output meets the stated criteria, with a round cap as a backstop",
   "A token budget alone",
   "Exactly 3 rounds, always",
   "When the critic says \"looks good\" in any wording"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "In 3% of conversations the support agent issues a refund before verifying identity, despite the prompt saying \"ALWAYS verify first\". What's the best fix?",
  [
   "A PreToolUse hook that denies issue_refund until verification state is true",
   "Add few-shot examples showing verification",
   "Switch to a larger model",
   "Repeat the instruction 3 times in the system prompt"
  ],
  "A rule that must hold goes in code.",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "Refunds over 500 must go to a human. What's the most robust design?",
  [
   "The hook denies amounts over 500 with a reason, and the agent produces a structured handoff summary",
   "A prompt instruction to escalate large refunds",
   "Remove the refund tool entirely",
   "Ask the customer to confirm twice"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "Which handoff payload helps a human agent most?",
  [
   "A structured summary: verified facts, actions taken, why it's escalating, sentiment, recommended next step",
   "\"Customer needs help\"",
   "The full raw transcript",
   "Only the order ID"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "advanced-agent-patterns",
  "Tool outputs sometimes contain customer phone numbers that end up in your logs. Where should you fix this?",
  [
   "A PostToolUse hook that redacts PII before logging and storage",
   "Use a smaller model",
   "Ask the model not to repeat phone numbers",
   "Disable logging"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "A pipeline always does: pull the fields from a contract → check them against the policy → write a summary. Which pattern fits?",
  [
   "Prompt chaining",
   "Hub-and-spoke with 5 subagents",
   "Adaptive decomposition",
   "A single giant prompt"
  ],
  "The steps are known in advance.",
  "e"
 ],
 [
  "advanced-agent-patterns",
  "Production incident triage, where what to check next depends on what the logs show. Which pattern fits?",
  [
   "Adaptive decomposition (plan, act, re-plan)",
   "A batch job",
   "Prompt chaining",
   "Few-shot only"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "The output format varies run to run (sometimes bullets, sometimes paragraphs). What's the cheapest effective fix?",
  [
   "2–4 few-shot examples of the exact target format (or a forced tool schema, if it has to be machine-readable)",
   "Lower max_tokens",
   "A PreToolUse hook",
   "A bigger model"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "sessions-context",
  "You resume yesterday's session. Teammates have since merged changes to 6 files, and Claude now proposes edits that conflict with them. What's the fix?",
  [
   "Tell the session which files changed (or start fresh with a summary) so it re-reads them",
   "Keep going. Claude will figure it out",
   "Use --dangerously-skip-permissions",
   "/compact"
  ],
  "Stale context is a bug.",
  "h"
 ],
 [
  "sessions-context",
  "You finished a bug fix and now want to write unrelated docs in the same repo. What should you do?",
  [
   "/clear",
   "/compact",
   "Fork the session",
   "Nothing"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "sessions-context",
  "You want to try a risky alternative design but keep the current session intact. What should you do?",
  [
   "--resume with --fork-session",
   "/compact",
   "Copy the repo",
   "/clear"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "sessions-context",
  "In a long support chat, after compaction the agent forgets that the customer was already verified and asks again. What's the best fix?",
  [
   "Keep a structured case-facts block that's preserved across compaction",
   "A larger context window",
   "Never compact",
   "Re-verify every time, as policy"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "sessions-context",
  "Claude made a series of bad edits across 4 files. What's the fastest clean recovery?",
  [
   "/rewind to the checkpoint before the edits",
   "Delete the files",
   "/clear",
   "Ask Claude to undo them"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "sessions-context",
  "Context fills up quickly because Claude reads dozens of files while exploring. What's the structural fix?",
  [
   "Delegate the exploration to a subagent that returns a short summary",
   "A bigger model",
   "/compact every 5 minutes",
   "Shorten CLAUDE.md"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "claude-code-config",
  "Project settings allow Read(./**). Your user settings deny Read(./.env). Can Claude read .env?",
  [
   "No, deny beats allow",
   "It depends on CLAUDE.md",
   "Yes, because project overrides user",
   "Only in plan mode"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "claude-code-config",
  "The team wants everyone's Claude Code to run tests without prompting but always ask before git push. Where should that go?",
  [
   ".claude/settings.json, committed",
   "CLAUDE.md text",
   "~/.claude/settings.json on each laptop",
   ".claude/settings.local.json"
  ],
  "A shared team rule belongs in committed project settings.",
  "e"
 ],
 [
  "claude-code-config",
  "The company must guarantee that no developer can disable the deny on production credentials. What should it use?",
  [
   "Managed policy settings",
   "CLAUDE.md",
   "Project settings",
   "A pre-commit hook"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "claude-code-config",
  "Before a large cross-cutting refactor, what's the best first step?",
  [
   "Plan mode: explore and propose, then approve and execute",
   "Write all the code by hand",
   "bypassPermissions to save time",
   "/clear"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "claude-code-config",
  "The CLAUDE.md is 600 lines and Claude ignores half of it. What's the fix?",
  [
   "Trim it to essential commands and rules, move details into imported files or skills that load when needed",
   "Write the rules in capitals",
   "Split it into 10 CLAUDE.md files at the root",
   "A bigger model"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "claude-code-config",
  "When is --dangerously-skip-permissions acceptable?",
  [
   "Inside an isolated container with no secrets and limited network",
   "On a developer laptop with cloud credentials",
   "Never under any circumstances",
   "In CI with production deploy keys, for speed"
  ],
  "Raise autonomy only as far as you raise isolation.",
  "m"
 ],
 [
  "skills-subagents-hooks",
  "The team wants code formatted after every edit, but Claude forgets about 20% of the time despite a CLAUDE.md line. What's the fix?",
  [
   "A PostToolUse hook on Edit|Write that runs the formatter",
   "Write the CLAUDE.md line in capitals",
   "A /format command",
   "A skill about formatting"
  ],
  "Hooks guarantee it; the others still depend on Claude remembering.",
  "m"
 ],
 [
  "skills-subagents-hooks",
  "You have a 400-line guide on \"how we write DB migrations\" that's relevant to only a few tasks. Where should it go?",
  [
   "A skill with a clear description, so it loads only when relevant",
   "Paste it into CLAUDE.md",
   "A PreToolUse hook",
   "An MCP resource attached to every session"
  ],
  "Progressive disclosure.",
  "m"
 ],
 [
  "skills-subagents-hooks",
  "Exploring a huge codebase floods the main session's context with file contents. What's the fix?",
  [
   "A subagent does the exploration and returns a summary",
   "A skill",
   "A slash command",
   "bypassPermissions"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "skills-subagents-hooks",
  "A \"reviewer\" subagent occasionally edits files itself. What's the fix?",
  [
   "Set tools: Read, Grep, Glob in its frontmatter",
   "Remove the subagent",
   "Use plan mode for the whole session",
   "Tell it in its prompt not to edit"
  ],
  "Role-scoped tools.",
  "e"
 ],
 [
  "skills-subagents-hooks",
  "A PreToolUse command hook needs to block a call and tell Claude why. How?",
  [
   "Exit with code 2 and write the reason to stderr",
   "Delete the file",
   "Throw an exception",
   "Exit 0 and print to stdout"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "skills-subagents-hooks",
  "Developers want to trigger a standard \"write a test plan for this ticket\" prompt on demand. What should you build?",
  [
   "A slash command in .claude/commands/, committed",
   "A subagent",
   "A hook",
   "A skill"
  ],
  "It's user-triggered and repeatable. (A skill is model-triggered.)",
  "e"
 ],
 [
  "skills-subagents-hooks",
  "Claude should query the company's internal ticketing system. What should you build?",
  [
   "An MCP server exposing ticket tools, added via .mcp.json, with secrets in env vars",
   "A skill describing the ticketing API",
   "Paste the tickets into CLAUDE.md",
   "A slash command"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "tools-structured-output",
  "An agent has search_customers and find_customer, with near-identical descriptions, and it picks the wrong one about 30% of the time. What's the best fix?",
  [
   "Merge them into one tool, or make the descriptions clearly distinct (what each does, when to use it, when not to)",
   "A bigger model",
   "tool_choice: any",
   "Add \"think carefully about which tool\" to the prompt"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "tools-structured-output",
  "A downstream system needs guaranteed machine-parseable output every time. What's the best approach?",
  [
   "Force a specific tool whose input_schema is the target shape, then validate",
   "\"Reply only in JSON\" in the system prompt",
   "Lower the temperature",
   "Regex over prose"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "tools-structured-output",
  "Some invoices have no due date, and the extractor invents dates. What's the fix?",
  [
   "Make due_date nullable and say \"use null when absent; never guess\" in the tool description",
   "Drop invoices without dates",
   "Retry until a date appears",
   "Default it to today's date"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "tools-structured-output",
  "When does validate-and-retry actually help?",
  [
   "When the information is in the input but the output's format was wrong",
   "When the information isn't in the input at all",
   "Always. Retry 10 times",
   "Never"
  ],
  "Retrying absent data makes the model hallucinate.",
  "h"
 ],
 [
  "tools-structured-output",
  "A tool hits a rate limit. What should it return?",
  [
   "{\"error\":\"RATE_LIMITED\",\"retryable\":true,\"retry_after_s\":30} with is_error: true",
   "An empty list",
   "Raise an exception that crashes the agent",
   "Cached stale data without saying so"
  ],
  "See the topic notes.",
  "h"
 ],
 [
  "tools-structured-output",
  "On the final turn of a pipeline you want a plain-text summary and no further tool calls. Which tool_choice?",
  [
   "none",
   "tool",
   "any",
   "auto"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "tools-structured-output",
  "In Claude Code, an agent uses Bash(grep -r ...) to search code. What's the better practice?",
  [
   "Use the built-in Grep/Glob tools (structured, permission-friendly)",
   "Use WebSearch",
   "Write a Python script",
   "Keep it"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "reliability-eval",
  "A code-review agent's instruction is \"flag any issues\", and devs ignore it because 70% of its flags are nits. What's the best fix?",
  [
   "Explicit criteria: report only bugs, security issues and missing error handling, with severity definitions and examples of what NOT to flag",
   "Ask it to \"be more careful\"",
   "A bigger model",
   "Have it review its own output again"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "reliability-eval",
  "An extraction agent checks its own output in the same conversation and rarely catches its mistakes. What's the better design?",
  [
   "A separate reviewer instance with fresh context, the criteria, and the source plus output",
   "A higher temperature",
   "Remove the review step",
   "Ask it to check twice"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "reliability-eval",
  "You want to auto-approve outputs where the model says it's ≥90% confident. What must you do first?",
  [
   "Calibrate: check on a labelled set whether \"≥90%\" actually means about 90% correct",
   "Raise the threshold to 99%",
   "Ask the model to be honest",
   "Nothing. The model's confidence is reliable"
  ],
  "See the topic notes.",
  "h"
 ],
 [
  "reliability-eval",
  "Two sources give different revenue figures for a company. What should the report do?",
  [
   "Present both figures with their sources and flag the conflict",
   "Omit the revenue",
   "Pick the more authoritative source silently",
   "Average them"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "reliability-eval",
  "A team keeps tweaking prompts based on whichever example looked bad in yesterday's demo. What's missing?",
  [
   "A labelled eval set, with one change scored at a time",
   "More examples in the prompt",
   "A bigger model",
   "Fine-tuning"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "reliability-eval",
  "Auto-approved outputs have been fine for months, but quality slowly drifts. How do you catch this?",
  [
   "Randomly sample a slice of auto-approved items for human audit, continuously",
   "Re-run the original eval once",
   "Trust the confidence scores",
   "Lower the temperature"
  ],
  "See the topic notes.",
  "h"
 ],
 [
  "scaling-context",
  "For questions about the middle of a 150-page document, accuracy drops. What's the best fix?",
  [
   "Documents in tagged blocks first, the question at the end, and extract the relevant quotes before answering",
   "A bigger context window",
   "Split it into 150 calls with no synthesis",
   "Put the question at the top in capitals"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "scaling-context",
  "You need to classify 80,000 archived emails by next week. What's the best approach?",
  [
   "The Message Batches API",
   "Paste them all into one prompt",
   "A real-time loop with 80k calls",
   "Fine-tune first"
  ],
  "Non-urgent volume: about half the cost.",
  "e"
 ],
 [
  "scaling-context",
  "A customer-facing chatbot wants to \"save money with Batches\". Is that right?",
  [
   "No. Users need real-time answers. Use caching and smaller models instead",
   "Yes, always batch",
   "Yes, for multi-turn tool use",
   "Only on weekends"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "scaling-context",
  "Every request sends the same 20k-token system prompt and docs. What should you do?",
  [
   "Prompt caching on the stable prefix",
   "Batches",
   "Shorten it at random",
   "Send it every other call"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "scaling-context",
  "A tool returns 8,000 rows and the agent's answers get worse. What's the fix?",
  [
   "Filter or aggregate in code (top N, needed fields only) before returning",
   "Ask the model to ignore irrelevant rows",
   "Raise max_tokens",
   "A larger model"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "scaling-context",
  "You're getting intermittent 429 errors under load. What's the right handling?",
  [
   "Exponential backoff with jitter, plus queueing",
   "Ignore the errors",
   "Retry immediately in a tight loop",
   "Switch API keys"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "scaling-context",
  "Your cache hit rate is near zero although the system prompt \"barely changes\". What's the likely cause?",
  [
   "Something dynamic (a timestamp, user name) sits in or before the cached prefix",
   "The cache lasts a week",
   "Caching only works on Opus",
   "Too few tools"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "mcp-integration",
  "You want Claude to have your database schema as context, but never to modify anything through it. Which MCP primitive?",
  [
   "A resource",
   "A hook",
   "A tool",
   "A prompt"
  ],
  "Read-only context is a resource.",
  "m"
 ],
 [
  "mcp-integration",
  "The team wants everyone to share the same MCP server config in a repo. Where should it go?",
  [
   ".mcp.json at the repo root (project scope), committed, with secrets via env vars",
   "Each developer's user scope",
   "settings.local.json",
   "CLAUDE.md"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "mcp-integration",
  "A developer committed .mcp.json with an API token inside. What's the right fix?",
  [
   "Rotate the token, then reference it through env var expansion (${TOKEN}) and keep it out of the repo",
   "Make the repo private",
   "Move it into CLAUDE.md",
   "Base64-encode it"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "mcp-integration",
  "Claude should always ask before creating tickets through the MCP server but read freely. What's the config?",
  [
   "ask: [\"mcp__jira__create_ticket\"], allow: [\"mcp__jira__search_tickets\"]",
   "Remove the create tool",
   "bypassPermissions",
   "Tell Claude in a prompt to ask first"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "mcp-integration",
  "An MCP tool add_contact receives a duplicate. What should it return?",
  [
   "A structured error, e.g. {\"error\":\"DUPLICATE\",\"retryable\":false}",
   "Silently create a second record",
   "An empty response",
   "Crash the server"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "mcp-integration",
  "Several teams' agents (Claude Code, a support bot, a data agent) all need the same internal inventory API. What's the best approach?",
  [
   "One MCP server for the inventory API that every client connects to",
   "Paste the inventory data into each prompt",
   "A skill",
   "Copy a custom tool definition into each app"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "ci-cd",
  "A CI job runs Claude Code with --dangerously-skip-permissions \"because prompts hang the job\". The runner has deploy keys. What's the best fix?",
  [
   "Run headless with -p and an explicit --allowedTools allowlist of exactly what the job needs",
   "Use a bigger model",
   "Run it on a developer laptop instead",
   "Keep it, but add a prompt saying \"don't deploy\""
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "ci-cd",
  "The pipeline needs to parse Claude's review to decide pass/fail. What should you do?",
  [
   "Request JSON output (--output-format json plus a schema in the prompt) and parse it",
   "Regex the prose",
   "Have a human read it",
   "Count the word \"bug\""
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "ci-cd",
  "The same Claude session writes the code and then reviews it in CI, and finds almost nothing. Why?",
  [
   "Self-review isn't independent. Use a fresh session with explicit review criteria",
   "It needs more tools",
   "The context is too small",
   "The code is perfect"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "ci-cd",
  "The AI review sometimes flags false positives and blocks merges, so the team wants to disable it. What's the better approach?",
  [
   "Post findings as comments, gate only on clear high-severity issues, and tighten the criteria",
   "Retry until it passes",
   "Disable it",
   "Auto-merge everything"
  ],
  "See the topic notes.",
  "h"
 ],
 [
  "ci-cd",
  "How do you make CI reviews follow the same conventions developers use locally?",
  [
   "Commit CLAUDE.md. Claude Code reads it in CI too",
   "Copy the rules into every CI prompt by hand",
   "Use user-level settings on the runner",
   "Fine-tune a model"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "ci-cd",
  "Which GitHub token permissions should a PR-review workflow have?",
  [
   "contents: read, pull-requests: write",
   "None at all, which means it can't comment",
   "write-all",
   "admin"
  ],
  "See the topic notes.",
  "h"
 ],
 [
  "scenarios-exam-traps",
  "\"Our agent occasionally deletes files outside the project. We plan to add 'NEVER delete files outside the project' to CLAUDE.md.\" Is that the best fix?",
  [
   "No. Use a permission deny / sandboxing (enforcement layer)",
   "No. Use a bigger model",
   "No. Use more few-shot examples",
   "Yes"
  ],
  "Trap: \"caps in the prompt\".",
  "e"
 ],
 [
  "scenarios-exam-traps",
  "\"Quality is inconsistent, so let's move from the Haiku tier to the Opus tier for all 6 subagents.\" What should you check first?",
  [
   "Decomposition, tool descriptions and context. Measure with evals before you upsize",
   "Add more subagents",
   "Do it. Bigger is better",
   "Batch everything"
  ],
  "Trap: \"bigger model\".",
  "h"
 ],
 [
  "scenarios-exam-traps",
  "\"To improve accuracy, the extractor retries until every field is filled.\" What's the problem?",
  [
   "Retrying absent data forces hallucination. Allow null; retry only on format errors",
   "Nothing",
   "Too few retries",
   "Use regex instead"
  ],
  "See the topic notes.",
  "h"
 ],
 [
  "scenarios-exam-traps",
  "\"We'll give every subagent every tool so they're flexible.\" What's the problem?",
  [
   "Role-scoped tools reduce misuse and misrouting",
   "Nothing",
   "It's too slow",
   "MCP doesn't allow it"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "scenarios-exam-traps",
  "\"Sources conflict on a date, so the agent should choose the most reliable source.\" What should it do instead?",
  [
   "Report the conflict with both sources and their provenance",
   "Omit the date",
   "Average the dates",
   "Correct as stated"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "scenarios-exam-traps",
  "\"The agent's tool returns whole API responses so the model has full information.\" What's the problem?",
  [
   "Filter and trim in code. Large outputs waste context and hurt accuracy",
   "Good practice",
   "Use batches",
   "Cache it"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "scenarios-exam-traps",
  "\"Run our live chat through the Batches API to halve costs.\" What's the problem?",
  [
   "Batches are for non-urgent work. Real-time chat needs the normal API; cut costs with caching or smaller models",
   "Batches don't support chat at all, so use the free tier",
   "Great idea",
   "Only if the users agree"
  ],
  "See the topic notes.",
  "e"
 ],
 [
  "scenarios-exam-traps",
  "\"The agent double-checks its own answer before replying, so we don't need a reviewer.\" What's the problem?",
  [
   "Self-review in the same context tends to agree with itself. Use an independent reviewer with criteria",
   "Use plan mode",
   "Correct",
   "Double-check three times"
  ],
  "See the topic notes.",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "Audits show 2% of refunds were issued before identity verification. The system prompt already says \"ALWAYS verify identity before refunds\". What should the architect do?",
  [
   "Add a PreToolUse hook that denies issue_refund unless verification succeeded in this session",
   "Repeat the instruction at the end of the system prompt as well",
   "Add few-shot examples of verification before refunds",
   "Switch to a larger model"
  ],
  "A must-hold rule goes in a hook, not caps in the prompt",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "A customer threatens a chargeback and asks for an exception to the 30-day policy. What should the agent do?",
  [
   "Escalate with a structured handoff: verified facts, actions taken, reason (policy exception), sentiment, suggested next step",
   "Grant the exception to keep the customer happy",
   "Refuse and end the conversation",
   "Transfer the raw transcript to a human with no summary"
  ],
  "Policy exception → structured handoff",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "After roughly 40 turns and an automatic compaction, the agent asks the customer for their order number again. What's the best fix?",
  [
   "Keep key case facts (customer id, order, verification status, decisions) in a structured block that survives compaction",
   "Disable compaction",
   "Use a model with a bigger context window",
   "Tell the agent in the prompt to remember order numbers"
  ],
  "Persistent case facts survive compaction",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "The agent told a customer \"your refund has been processed\", but the refund API had returned an error. The tool wrapper returns \"\" on failure. What's the root-cause fix?",
  [
   "Return a structured error with is_error: true (e.g. REFUND_FAILED, retryable flag) so the model sees the failure",
   "Add \"double-check refunds\" to the prompt",
   "Retry the refund automatically 5 times without telling the model",
   "Have a human review all conversations"
  ],
  "Errors are data: is_error + structured error",
  "m"
 ],
 [
  "advanced-agent-patterns",
  "Compliance needs an audit log of every refund tool call, with card numbers masked. Where should this go?",
  [
   "A PostToolUse hook that redacts and appends each call to the audit log",
   "A system prompt instruction to mask card numbers",
   "A nightly batch job that reads the transcripts",
   "A skill describing PCI rules"
  ],
  "Guaranteed audit/redaction = PostToolUse hook",
  "m"
 ],
 [
  "claude-code-config",
  "A developer needs a migration touching about 40 files across 6 packages. What's the best first step?",
  [
   "Use plan mode to explore and produce a plan, review it, then execute",
   "Run with bypassPermissions so it finishes faster",
   "Ask Claude to do it all in one prompt",
   "Split it into 40 separate sessions, one per file"
  ],
  "Plan mode before big changes",
  "e"
 ],
 [
  "claude-code-config",
  "One developer's local settings allow Bash(rm -rf:*) and an incident follows. The team wants that command blocked for everyone working in the repo. What should they do?",
  [
   "Add Bash(rm -rf:*) to deny in the committed .claude/settings.json (or managed policy, for an org-wide guarantee)",
   "Add \"never run rm -rf\" to each developer's personal CLAUDE.md",
   "Ask developers to review their settings",
   "Use plan mode permanently"
  ],
  "Shared enforcement = committed deny (managed for org-wide)",
  "h"
 ],
 [
  "claude-code-config",
  "While answering \"where is auth handled?\", Claude reads 60 files and the session context is nearly full before any work begins. What should change?",
  [
   "Delegate the exploration to a subagent that returns a concise summary",
   "Run /clear after every question",
   "Use a larger model",
   "Delete unused files from the repo"
  ],
  "Subagent isolates exploration context",
  "e"
 ],
 [
  "claude-code-config",
  "A developer finishes a bug fix and starts an unrelated feature in the same terminal. What's best for context?",
  [
   "/clear",
   "/compact",
   "Fork the session",
   "Keep going as is"
  ],
  "Unrelated work → /clear",
  "e"
 ],
 [
  "claude-code-config",
  "Claude keeps running npm install in a repo that uses pnpm. What's the most appropriate first fix?",
  [
   "State it in the committed project CLAUDE.md (\"Package manager: pnpm. Use pnpm install, pnpm test\")",
   "A PreToolUse hook that blocks every Bash command",
   "Switch to a larger model",
   "Retype the instruction at the start of every session"
  ],
  "Conventions belong in CLAUDE.md; add a deny rule only if it must never happen",
  "e"
 ],
 [
  "multi-agent-orchestration",
  "Reports on \"EV adoption in India\" are detailed but never mention charging infrastructure. Each subagent's output is high quality. What's the root cause?",
  [
   "The coordinator's decomposition omitted that subtopic",
   "The researchers need better search tools",
   "The critic is too lenient",
   "The researchers need a bigger model"
  ],
  "Missing topics = decomposition problem",
  "h"
 ],
 [
  "multi-agent-orchestration",
  "Two researchers return heavily overlapping sources and findings. What's the best fix?",
  [
   "Partition explicitly in each task prompt (by subtopic, source type or time range)",
   "Let the subagents message each other",
   "Deduplicate in the final report only",
   "Use one researcher instead"
  ],
  "Explicit partitions",
  "m"
 ],
 [
  "multi-agent-orchestration",
  "A subagent's source API times out after 3 attempts. What should happen next?",
  [
   "The subagent returns a structured error plus partial results, and the coordinator continues and states the gap in the report",
   "The whole run fails, to avoid incomplete reports",
   "The subagent writes plausible findings from its own knowledge",
   "The coordinator silently drops that subtopic"
  ],
  "Structured failure + partial results + stated gap",
  "m"
 ],
 [
  "multi-agent-orchestration",
  "Two credible sources report different market sizes (₹12k cr vs ₹18k cr). What should the report do?",
  [
   "Present both figures with their sources and note the discrepancy",
   "Use the average, ₹15k cr",
   "Use the more recent source only",
   "Leave out the market size"
  ],
  "Keep conflicts with provenance",
  "m"
 ],
 [
  "multi-agent-orchestration",
  "Costs are high. The coordinator plans and synthesizes; the researchers do simple search-and-summarize, but all agents run on the largest model. What's the best first change?",
  [
   "Run the researcher subagents on a smaller, cheaper model, check quality with an eval, and keep the coordinator on the stronger model",
   "Remove the critic",
   "Switch the coordinator to the smallest model",
   "Use the Batches API for the interactive research tool"
  ],
  "Right-size models per role, verified by eval",
  "m"
 ],
 [
  "skills-subagents-hooks",
  "Everyone's Claude Code should be able to query the internal Jira. What's the best setup?",
  [
   "An MCP server for Jira in a committed .mcp.json, with credentials from env vars",
   "Each engineer pastes their Jira API token into CLAUDE.md",
   "A skill describing the Jira REST API",
   "Paste the tickets into prompts as needed"
  ],
  "Shared external system = MCP via .mcp.json, secrets in env",
  "m"
 ],
 [
  "skills-subagents-hooks",
  "A 400-line deployment runbook is relevant only when someone is deploying. Where should it live?",
  [
   "A skill whose description says it covers deployments, so it loads only when relevant",
   "The root CLAUDE.md",
   "A PreToolUse hook",
   "A slash command everyone has to remember"
  ],
  "Rarely-needed long know-how = skill (progressive disclosure)",
  "m"
 ],
 [
  "skills-subagents-hooks",
  "Engineers want to type /standup to get a summary of their commits since yesterday. What should be built?",
  [
   "A slash command in .claude/commands/standup.md",
   "A subagent",
   "An MCP resource",
   "A Stop hook"
  ],
  "User-triggered repeatable prompt = command",
  "e"
 ],
 [
  "skills-subagents-hooks",
  "A security-review helper must never modify code. What's the best implementation?",
  [
   "A subagent whose frontmatter limits tools to Read, Grep, Glob",
   "A subagent prompt saying \"do not edit files\"",
   "Run the whole session in acceptEdits mode",
   "A skill about security"
  ],
  "Role-scoped tools enforce read-only",
  "e"
 ],
 [
  "skills-subagents-hooks",
  "An engineer wants to try a risky alternative architecture without losing the current session's progress. What should they do?",
  [
   "Resume the session with --fork-session and try the alternative there",
   "/clear and start again",
   "/compact, then try it",
   "Clone the repo and start a new session with no context"
  ],
  "Fork to explore without losing the original",
  "m"
 ],
 [
  "ci-cd",
  "The workflow uses --dangerously-skip-permissions because permission prompts hung the job. The runner has a deploy token. What's the correct fix?",
  [
   "Run headless (-p) with an explicit --allowedTools allowlist limited to what the review needs",
   "Keep the flag and add \"do not deploy\" to the prompt",
   "Remove the deploy token and keep the flag, with no other changes",
   "Increase the job timeout"
  ],
  "Least-privilege allowlist, never skip-permissions with secrets",
  "h"
 ],
 [
  "ci-cd",
  "The pipeline must fail the check when a high-severity issue is found. How should it read Claude's review?",
  [
   "Request structured JSON output (--output-format json plus a findings schema in the prompt) and parse the severity",
   "Search the text for the word \"critical\"",
   "Ask a human to read every review",
   "Fail if the review is longer than 200 words"
  ],
  "Machine-readable output",
  "m"
 ],
 [
  "ci-cd",
  "Developers complain the bot flags style preferences and blocks merges. What's the best change?",
  [
   "Narrow the criteria (only bugs, security, missing error handling, with severity definitions), post findings as comments, and gate only on high severity",
   "Disable the bot",
   "Use a larger model",
   "Let it auto-fix every flagged issue"
  ],
  "Explicit criteria; don't hard-gate on noise",
  "h"
 ],
 [
  "ci-cd",
  "CI reviews ignore conventions that developers' local sessions follow. What's the likely fix?",
  [
   "Commit the project CLAUDE.md so CI sessions read the same conventions",
   "Configure user-level settings on the runner",
   "Use a different model in CI",
   "Add every rule to the workflow YAML"
  ],
  "Committed CLAUDE.md is read in CI",
  "m"
 ],
 [
  "ci-cd",
  "The team wants an \"issue → draft PR\" bot. What's the safest design?",
  [
   "A separate job with write access only to a new branch, tests run, a PR opened for human review, and never a push to main",
   "Give it admin rights so it can merge its own PRs",
   "Run it on a developer laptop with skip-permissions",
   "Let the review bot also write the code, so it can approve its own changes"
  ],
  "Isolated write access + human review; author ≠ reviewer",
  "h"
 ],
 [
  "tools-structured-output",
  "The downstream database needs valid JSON every time. What's the most reliable approach?",
  [
   "Force a tool call whose input schema defines the fields (or use native structured outputs), then validate with a schema library",
   "\"Return only JSON\" in the system prompt",
   "Parse prose with regex",
   "Set temperature to 0"
  ],
  "Forced tool / schema + validation",
  "e"
 ],
 [
  "tools-structured-output",
  "Many documents lack a \"consignee phone\" field, and the model fills in realistic-looking numbers. What's the fix?",
  [
   "Make the field nullable and say in the schema/tool description \"use null if absent; never guess\"",
   "Retry until the field is present",
   "Reject every document missing the field",
   "Use a larger model"
  ],
  "Nullable, never guess; retrying absent data = hallucination",
  "m"
 ],
 [
  "tools-structured-output",
  "Each month 200,000 archived documents need processing, with no urgency. What should they use?",
  [
   "The Message Batches API, matching results by custom_id",
   "A real-time loop with parallel workers",
   "One giant prompt with all the documents",
   "Streaming responses"
  ],
  "Non-urgent volume = Batches",
  "e"
 ],
 [
  "tools-structured-output",
  "About 8% of extractions are wrong, and errors are costly. What's the best routing design?",
  [
   "Calibrate the confidence scores on a labelled set, send low-confidence and high-value items to human review, and sample-audit some auto-accepted items",
   "Auto-accept everything and fix errors when customers complain",
   "Ask the model to state its confidence and trust anything over 90%",
   "Send every document to human review indefinitely"
  ],
  "Calibrated confidence + human routing + sampling",
  "h"
 ],
 [
  "tools-structured-output",
  "Engineers change prompts based on whichever failure they noticed that day, and quality swings up and down. What's missing?",
  [
   "A labelled evaluation set, with changes scored one at a time (per-field accuracy)",
   "A larger model",
   "More few-shot examples",
   "Fine-tuning"
  ],
  "Measure before tuning",
  "e"
 ]
];
