// Every practice question from the 24 chapter READMEs (145) + 3 for chapter 02, as 4-option MCQs.
// Wrong options are built from each chapter's "Traps" list, so they're the mistakes people really make.

import { archBank } from "./architect-quiz";
import { extra1 } from "./quiz-extra-1";
import { extra2 } from "./quiz-extra-2";

export type Level = "easy" | "medium" | "hard";
export type Course = "developer" | "architect";
export const LEVELS: Level[] = ["easy", "medium", "hard"];
const LV = { e: "easy", m: "medium", h: "hard" } as const;

export type Question = {
  id: string;
  topic: string; // topic slug
  course: Course;
  level: Level;
  q: string;
  options: string[]; // options[0] is correct; the quiz shuffles on start
  why: string;
};

type L = "e" | "m" | "h";
const bank: Record<string, [string, string, string[], string, L][]> = {
  introduction: [
    ["Marketing staff with no coding skills want to draft copy with Claude. Which surface?", "claude.ai or the Desktop app", ["The Claude API via the Python SDK", "Claude Code in a terminal", "Amazon Bedrock"], "No code is needed, so the chat app fits.", "e"],
    ["A company must keep all traffic inside its AWS account and use IAM. Where should they call Claude?", "Amazon Bedrock", ["The direct Claude API with a static key", "claude.ai Team plan", "A self-hosted open model"], "Bedrock gives the same models with AWS auth, billing and regions.", "m"],
    ["A team wants a Claude feature inside their existing web app. Which surface?", "The Claude API via an official SDK, called from their backend", ["Embed claude.ai in an iframe", "Call the API directly from the browser", "Claude Code in headless mode on each user's laptop"], "Your product's users reach Claude through your backend.", "e"],
    ["Two answers both work: one uses a built-in API feature, the other custom code. Which does the exam usually prefer?", "The built-in feature", ["The custom code, for flexibility", "Whichever uses the bigger model", "Both are always marked correct"], "Simplest thing that works.", "e"],
  ],
  "exam-guide-breakdown": [
    ["What is the pass mark for the CCDV-F exam?", "720 out of 1000 (scaled)", ["70% of raw answers", "800 out of 1000", "600 out of 1000"], "53 questions, 120 minutes, pass at 720/1000.", "e"],
    ["Which two domains together make up about half the marks?", "Applications & Integration and Model Selection & Optimization", ["Claude Code and Debugging", "Security and Tools & MCP", "Agents and Prompt Engineering"], "D2 is 33.1% and D5 is 16.8%.", "e"],
    ["A question says 'users are waiting' and two options both reduce cost. What should decide it?", "The constraint word: real-time users rule out Batches", ["Pick the option that saves the most money", "Pick the newest feature", "Pick the option with the biggest model"], "Constraint words like cheapest, fastest, safest pick between two plausible answers.", "m"],
  ],
  "agent-architecture": [
    ["'Classify the email, then route it to one of 3 fixed handlers.' Agent or workflow?", "Workflow (routing): the steps are known", ["Agent: it needs to decide", "Multi-agent: one agent per handler", "Managed Agents"], "Known steps → workflow.", "e"],
    ["'Debug a failing CI pipeline in an unfamiliar repo.' Agent or workflow?", "Agent with an iteration cap: the path depends on what it finds", ["Workflow: CI steps are always the same", "A single API call with the log", "Prompt chaining with 3 fixed steps"], "Unknown, adaptive steps → agent.", "m"],
    ["An agent keeps calling the same search tool with the same query. Which two guardrails?", "An iteration cap and detection of repeated identical tool calls", ["A bigger model and a longer prompt", "Higher temperature and more tools", "Remove the search tool and add a reminder"], "Caps plus loop detection stop runaway agents.", "m"],
    ["You want Anthropic to host both the loop and a sandbox for each run. Which option?", "Managed Agents", ["Claude Agent SDK on your server", "A raw Messages API loop", "Claude Code headless in CI"], "Managed Agents is Anthropic-hosted.", "e"],
    ["You want Claude Code's built-in tools (Read, Edit, Bash) inside your own Python service. Which option?", "The Claude Agent SDK", ["Managed Agents", "The Batches API", "An MCP server"], "The Agent SDK is Claude Code's harness as a library.", "e"],
  ],
  "workflow-architecture": [
    ["A pipeline always extracts invoice fields, validates them in code, then writes a summary email. Design?", "Prompt chaining with a code check between steps", ["An autonomous agent with three tools", "Orchestrator–workers", "Multi-agent with a supervisor"], "Fixed sequential steps → chaining with gates.", "e"],
    ["Tickets in 5 fixed categories need different prompts, and cost matters. Design?", "Routing: a cheap classifier (Haiku) picks the handler", ["Send every ticket to Opus with all 5 prompts", "An agent that decides how to handle each ticket", "Evaluator–optimiser loop"], "Cheap model routes, specialised prompt solves.", "m"],
    ["You need high confidence that a code change has no vulnerabilities. Pattern?", "Parallelisation by voting: several independent reviews, aggregated", ["One review with a longer prompt", "Prompt chaining", "Routing"], "Voting reduces single-review misses.", "m"],
    ["What's the key difference between parallelisation and orchestrator–workers?", "In parallelisation code defines the sub-tasks; in orchestrator–workers the model decides them at runtime", ["Parallelisation uses more models", "Orchestrator–workers can't run in parallel", "There's no difference"], "Who decides the sub-tasks is the difference.", "h"],
    ["A translation must meet a style guide. Pattern?", "Evaluator–optimiser with capped iterations", ["Routing", "An uncapped reflection loop", "Batches API"], "Generate, critique against the guide, refine, with a cap.", "m"],
  ],
  "multi-agent-architecture": [
    ["A coding agent's context fills up with logs while exploring a big codebase. Best fix?", "Send exploration to a sub-agent that returns only a summary", ["Switch to a model with a bigger context window", "Keep the full history for accuracy", "Lower max_tokens"], "Context isolation keeps the main window lean.", "m"],
    ["You defined a test-runner sub-agent but the main agent never uses it. Most likely cause?", "Its description is vague; the orchestrator chooses agents from their description", ["The sub-agent has too many tools", "Sub-agents only run in CI", "The model is too small"], "Write 'Use after code changes to run the test suite'.", "m"],
    ["A sub-agent gives wrong answers because it doesn't know requirements discussed earlier in the main chat. Fix?", "Put the requirements in the task brief: sub-agents start with an empty context", ["Give the sub-agent access to the parent's history automatically", "Use a bigger model for the sub-agent", "Tell it to 'remember the conversation'"], "Sub-agents never see the parent conversation.", "m"],
    ["A security-review sub-agent should never change files. How?", "Give it read-only tools only (Read, Grep, Glob)", ["Add 'never edit files' to its prompt", "Use plan mode for the whole session", "Run it at temperature 0"], "Least privilege enforced by config, not by asking nicely.", "m"],
    ["You need 20 documents summarised as cheaply as possible. Architecture?", "Fan out to parallel Haiku workers that return short summaries, then merge (or a code loop / Batches if steps never change)", ["One Opus call with all 20 documents", "An agent that decides which documents to read", "Twenty sequential Opus calls"], "Cheap workers, short returns.", "m"],
    ["Your multi-agent run sometimes loops forever and burns money. Two fixes?", "Caps at every level (turns, per-agent turns, budget) and a clear stop condition / output format", ["A bigger orchestrator model and more sub-agents", "Remove all caps so it can finish", "Higher temperature"], "Every level gets a cap.", "m"],
    ["A worker's research contains a made-up statistic that reaches the final report. What was missing?", "A verification step: a fact-checker checking claims against sources", ["More researchers", "A longer writer prompt", "A higher token limit"], "Verify before merging.", "h"],
    ["The process is always 'extract → validate → store' and must be auditable. Model-driven orchestrator or code-driven workflow?", "Code-driven workflow: code owns the flow, LLMs fill in steps", ["Model-driven orchestrator for flexibility", "Multi-agent debate", "Managed Agents"], "Known steps → predictable, testable, cheaper.", "h"],
  ],
  "agent-construction-with-claude": [
    ["Claude returns 3 tool_use blocks. How do you reply?", "One user message with 3 tool_result blocks, each with its tool_use_id", ["Three separate user messages", "Merge the results into one text string", "Only send the first result"], "All results, one message, matched ids.", "e"],
    ["A tool throws 'city not found'. What do you send back?", "A tool_result with is_error: true and a helpful message", ["An empty string", "Nothing; stop the loop", "A made-up default city"], "Errors are data Claude can recover from.", "m"],
    ["Your loop exits after the first call even though Claude wanted a tool. Likely bug?", "The exit check ignores stop_reason == 'tool_use'", ["max_tokens is too high", "The tool description is too long", "The system prompt is missing"], "Branch on stop_reason before exiting.", "m"],
    ["You get a 400: a tool_result has no matching tool_use. Cause?", "The assistant message with the tool_use blocks wasn't appended first (or ids don't match)", ["The model is overloaded", "The API key is wrong", "Too many tools defined"], "History must contain the tool_use before its result.", "h"],
    ["An agent must ask a human before sending emails but run read-only lookups freely. Agent SDK setup?", "Lookups in allowed_tools, send_email gated by can_use_tool or a PreToolUse hook", ["Tell the agent in the prompt to ask first", "Remove send_email entirely", "Use plan mode"], "Gate the risky tool in code.", "h"],
    ["The user approves an action an hour later. How does a raw-API agent continue?", "Save the full messages history, then append the tool_result and call again", ["The API remembers the session for an hour", "Start a new conversation with a summary", "Use the Batches API"], "The API is stateless; history is the whole state.", "m"],
    ["Your team needs file editing, bash, permissions and sub-agents next week. Raw loop or Agent SDK?", "Agent SDK: those come built in", ["Raw loop: more control is always better", "LangGraph from scratch", "Managed Agents only"], "Use the raw loop for unusual control flow.", "m"],
    ["A tool returns 5 MB of logs and the agent's context explodes. Fix?", "Make the tool return a short, filtered result", ["Use a model with a bigger context window", "Raise max_tokens", "Ask the model to ignore most of it"], "Tools return what the model needs, not everything.", "m"],
    ["You must block rm -rf in an Agent SDK agent no matter what the prompt says. Mechanism?", "A PreToolUse hook or permission rule that denies it", ["A system prompt rule in capitals", "A bigger model", "Temperature 0"], "Enforced in code; the model can't talk past it.", "m"],
    ["Claude keeps calling search_docs when it should call search_tickets. First fix?", "Rewrite the tool descriptions: distinct, with when to use and when not", ["Switch to Opus", "Remove search_docs", "Add more examples to the user message"], "Descriptions drive tool choice.", "m"],
    ["The model returns stop_reason 'pause_turn' while using web search. What do you do?", "Send the assistant response back unchanged so it continues", ["Treat it as end_turn", "Retry the original request", "Raise max_tokens and start over"], "pause_turn continues a long server-tool turn.", "h"],
    ["You want an agent to always return JSON matching a schema, with no tool needed. Best option?", "Structured outputs (output_config.format with a JSON schema)", ["Ask nicely for JSON in the prompt", "Parse with regex", "A fake forced tool (the old workaround)"], "Structured outputs guarantee the shape.", "m"],
  ],
  "agent-patterns-and-frameworks": [
    ["A task needs research across an unknown number of sources, choosing the next search from what it found. Design?", "An agent with search tools in a loop, with an iteration cap", ["Prompt chaining with 5 fixed searches", "Batches API", "One call with a huge prompt"], "Adaptive steps → agent.", "e"],
    ["A support agent must remember a customer's preferences across conversations, but context gets huge. Fix?", "Store preferences in external memory and load a short summary per conversation", ["Replay all past chats every time", "Use a bigger context window", "Ask the customer again each time"], "Memory, not replay.", "m"],
    ["Generated test questions are often ambiguous. Which pattern helps most?", "Reflection: a separate evaluator checks each question and triggers one regeneration", ["Routing", "Higher temperature", "Parallel generation without checks"], "Check against criteria, capped.", "m"],
    ["An agent will delete cloud resources as part of a cleanup plan. Where does the human go?", "Before execution: approve or edit the plan, then run", ["After deletion, to review logs", "Nowhere: the agent is capped", "Only when an error happens"], "Planning + human-in-the-loop for irreversible actions.", "m"],
    ["Your code parses the model's JSON with regex and it breaks sometimes. Better approach?", "Structured outputs or a strict tool schema, and still check for max_tokens", ["A more complex regex", "Ask for JSON in capitals", "Retry until it parses"], "Let the API guarantee the shape.", "m"],
    ["A long tutoring chat slowly gets slower and more expensive. Two fixes?", "Trim or compact old history, and keep the stable system prompt first so it caches", ["Switch to Opus and raise max_tokens", "Keep full history for accuracy", "Use Batches for each turn"], "Lean context plus caching.", "m"],
    ["The team asks for LangGraph to classify each ticket into 5 categories. Response?", "Over-engineering: one call with structured output per ticket (or Batches for bulk)", ["Good idea: every agent needs a framework", "Use a multi-agent supervisor", "Use dynamic workflows"], "Simple tasks don't need a framework.", "m"],
    ["Incoming emails must go to one of 4 specialised prompts by topic. Pattern?", "Routing: a cheap classifier picks the route", ["Evaluator–optimiser", "Orchestrator–workers", "A single giant prompt"], "Classify then hand off.", "e"],
    ["A contract summary must be highly accurate and you can afford 3 runs. Pattern?", "Voting or evaluator-optimizer: keep the consistent or approved result", ["Three runs, keep the longest", "Raise temperature for variety", "Routing"], "Use redundancy to catch errors.", "m"],
    ["A long-running agent's context fills with old tool results it no longer needs. Built-in feature?", "Context editing (clear old tool results)", ["A bigger context window", "Prompt caching", "Batches"], "Compaction if you need a summary instead.", "h"],
    ["An agent must remember a user's preferences across separate sessions. Feature?", "Memory (the memory tool or your own store) with a summary loaded at start", ["Prompt caching", "Extended thinking", "A longer system prompt"], "Caching isn't memory; it expires.", "m"],
    ["Reflection keeps looping and costs explode. Fix?", "Cap iterations, make criteria concrete, stop when it passes", ["Use a bigger evaluator model", "Remove the generator", "Raise max_tokens"], "Loops need caps.", "m"],
    ["Which is NOT a reason to pick LangGraph over the raw API?", "'Every agent needs a framework'", ["Checkpoints and resume", "Explicit graph control flow", "Human-in-the-loop interrupts"], "Frameworks help with persistence and control; simple tasks don't need them.", "h"],
  ],
  "claude-api-mechanics": [
    ["Thinking with budget_tokens 2000 and max_tokens 1500 returns 400 on an older model. Why, and what about current models like Haiku 5.5?", "budget must be below max_tokens; current models reject type 'enabled' and use adaptive thinking + effort", ["The API key lacks thinking permission", "Thinking only works with streaming", "budget_tokens must be exactly 1024"], "Older: budget < max_tokens. Current: type 'adaptive' with effort.", "h"],
    ["cache_read_input_tokens is always 0 and the system prompt starts with 'Current time: {now}'. Why?", "The timestamp changes the prefix every request, so the cache never matches", ["Caching only works on Opus", "The TTL is too long", "Caching needs the Batches API"], "Move volatile data after the cached block.", "m"],
    ["80,000 reviews to classify overnight, as cheaply as possible?", "Batches API + Haiku with an enum schema, matched by custom_id", ["Streaming with Opus", "Async calls with no limit", "One call with all reviews"], "Bulk and not urgent → Batches.", "e"],
    ["Caching code runs without errors but cache reads stay 0; the prefix is about 600 tokens. Why?", "It's below the minimum cacheable size, so nothing is cached and no error is raised", ["You need 4 breakpoints", "The model doesn't support caching", "cache_control must be on the user message"], "Short prefixes are silently skipped.", "h"],
    ["A chat UI feels slow even though total generation time is fine. Fix?", "Stream the response", ["Switch to Batches", "Raise max_tokens", "Use extended thinking"], "Streaming improves perceived latency.", "e"],
    ["You get a 404 right after switching models. Most likely cause?", "A wrong or unavailable model ID: fix it, don't retry", ["The server is overloaded: retry with backoff", "Rate limit exceeded", "The prompt is too long"], "404 is a request problem.", "m"],
    ["Your app gets intermittent 529 errors at peak times. What do you do?", "Retry with exponential backoff + jitter and consider a fallback model", ["Fix the request body", "Rotate the API key", "Switch to Batches for live users"], "529 = overloaded; retryable.", "m"],
    ["How do you estimate the cost of a long prompt before sending it?", "POST /v1/messages/count_tokens (free)", ["Send it with max_tokens 1", "Divide characters by 2", "Use the Batches API"], "count_tokens returns input_tokens for free.", "e"],
    ["Users ask many questions about the same 200-page PDF within minutes. Cheapest setup?", "PDF first with cache_control, questions after the breakpoint, Files API to avoid re-uploads", ["Re-send the PDF uncached each time", "Batches API for each question", "Split the PDF into 200 calls"], "Cache the stable document.", "m"],
    ["You stream a tool call and parse each input_json_delta immediately. It crashes. Why?", "Each delta is a partial JSON fragment; concatenate until content_block_stop", ["Streaming doesn't support tools", "The schema is invalid", "You need a stop sequence"], "Buffer, then parse once.", "m"],
    ["Batch results come back in a different order from your requests. Bug?", "No: results are unordered by design; match by custom_id", ["Yes: resubmit the batch", "Yes: the batch was corrupted", "Sort them by token count"], "custom_id is how you match.", "m"],
    ["Users return every 30 minutes to the same long system prompt and cache reads are 0. Fix?", "Use the 1-hour TTL if reuse justifies the higher write cost", ["Add more breakpoints", "Switch to Batches", "Shorten the prompt below 1,024 tokens"], "The 5-minute TTL expires between visits.", "h"],
    ["You must guarantee valid JSON with fields label and confidence on a current model. Best approach?", "Structured outputs with a JSON schema, still checking stop_reason isn't max_tokens", ["Prompt for JSON and regex it", "Temperature 0", "A stop sequence at '}'"], "Schema-enforced output.", "m"],
    ["Your company runs everything on AWS with strict IAM and data residency rules. Where should you call Claude?", "Amazon Bedrock", ["The direct API with a static key", "Google Vertex AI", "claude.ai"], "Same models, AWS auth and regions.", "m"],
  ],
  "software-engineering-foundations": [
    ["You must summarise 500 docs for a user who is waiting on screen. Async or Batches?", "Async with a concurrency cap", ["Batches API", "One huge call", "Sequential calls"], "Batches can take up to 24 h.", "e"],
    ["Your parallel calls start failing with 429. Simplest fix?", "Limit concurrency with a semaphore and rely on SDK backoff", ["Rotate the API key", "Switch to Opus", "Remove retries"], "429 = too many requests.", "m"],
    ["A retry sent a customer two refund emails. What was missing?", "Idempotency: an idempotency key or dedupe check", ["A bigger model", "A longer timeout", "Streaming"], "Side effects must be safe to repeat.", "m"],
    ["Where should prompts live in a production codebase?", "Version-controlled files/config, reviewed like code, with evals in CI", ["Hard-coded strings scattered in functions", "A shared Google Doc", "Only in the database, edited live"], "Prompts are code.", "e"],
    ["A requirement says 'results within 1 second'. Which API features?", "Streaming, a fast model, short outputs, parallel calls", ["Batches and Opus", "Extended thinking with a big budget", "A larger context"], "Latency levers.", "e"],
  ],
  "claude-application-design": [
    ["A React app ships with the API key in its bundled env vars. Fix?", "Move calls to a backend that holds the key, and rotate the exposed key", ["Obfuscate the key", "Use a .env file in the React app", "Restrict the key to one domain"], "Never ship keys to clients.", "e"],
    ["The frontend uses WebSockets. How do you stream Claude's reply?", "Backend streams from Claude (SSE) and forwards deltas over the WebSocket", ["Claude's API speaks WebSockets directly", "Disable streaming", "Poll the API every second"], "The API is REST + SSE.", "m"],
    ["Users close the tab mid-answer and costs are higher than expected. Fix?", "Detect the disconnect and close the upstream stream", ["Lower max_tokens for everyone", "Use Batches", "Cache the output"], "Abort upstream when the client leaves.", "m"],
    ["Where does a multi-turn chat's history live?", "In your own store; you resend trimmed history each call", ["In Anthropic's servers per API key", "In the system prompt permanently", "Nowhere: the model remembers"], "The API is stateless.", "e"],
    ["An HR team wants answers grounded in the policy PDF, with sources. App shape?", "RAG: retrieve chunks, tag them, require citations, allow 'not found'", ["Fine-tune a model on the PDF", "Rely on the model's general knowledge", "Paste the whole intranet each call"], "Ground and cite.", "m"],
  ],
  "configuration-management": [
    ["Prod behaviour changed overnight with no code change; the app uses a model alias. Fix?", "Pin an exact model ID and upgrade after evals", ["Lower temperature", "Add more examples", "Switch providers"], "Aliases can move.", "e"],
    ["A rule every teammate must follow in Claude Code. Where does it go?", "The project CLAUDE.md (committed), plus a deny rule or hook if it must be enforced", ["Your personal ~/.claude/CLAUDE.md", "settings.local.json", "A Slack message"], "Shared and enforced.", "m"],
    ["One file allows Bash(rm:*) and another denies Bash(rm -rf:*). What happens with 'rm -rf build'?", "Denied: deny beats allow", ["Allowed: allow is broader", "Depends on file order", "Claude asks the model"], "Deny always wins.", "e"],
    ["Auto-approve a command only on your machine without affecting teammates. Where?", ".claude/settings.local.json (gitignored)", [".claude/settings.json", "CLAUDE.md", "Managed settings"], "Local scope is personal.", "m"],
    ["Your security team needs a policy no developer can override. Where?", "Managed (enterprise) settings", ["Project settings.json", "User settings", "CLAUDE.md"], "Managed sits at the top.", "e"],
  ],
  "claude-code-operations": [
    ["A coding agent force-pushed even though CLAUDE.md says 'NEVER force push'. Most reliable fix?", "A PreToolUse hook or deny rule blocking the command", ["Repeat the rule in capitals", "Use a bigger model", "Add it to the user prompt"], "Hooks always run; prompts suggest.", "m"],
    ["Run Claude on every pull request and parse the result in CI. How?", "claude -p '...' --output-format json with limited --allowedTools", ["Interactive mode with a bot typing", "--dangerously-skip-permissions with all tools", "Claude Desktop on the runner"], "Headless + least privilege.", "m"],
    ["Which exit code from a PreToolUse hook blocks the call?", "2", ["1", "0", "127"], "Its stderr becomes the reason Claude sees.", "e"],
    ["A 3-hour session is slow and forgetting early instructions. Built-in command?", "/compact (or /clear to start fresh)", ["/resume", "/rename", "/status"], "Compact summarises; move noise to sub-agents.", "e"],
    ["Format every file automatically after Claude edits it. Mechanism?", "A PostToolUse hook matching Edit/Write", ["A PreToolUse hook", "A line in CLAUDE.md", "A slash command"], "Post = after the tool ran.", "m"],
    ["Slash command vs skill: which loads without being typed?", "The skill, matched by its description", ["The slash command", "Both", "Neither"], "Commands run only when invoked.", "m"],
  ],
  "debugging-and-error-handling": [
    ["JSON.parse sometimes fails and every failed call shows stop_reason: max_tokens. Fix?", "Raise max_tokens and handle truncation (integration issue)", ["Reword the prompt", "Use a bigger model", "Lower temperature"], "Truncation isn't a prompting problem.", "m"],
    ["After switching models you get a 404 on every call. First check?", "The model ID string", ["Rate limits", "The prompt length", "Network latency"], "Typo or unavailable on that platform.", "e"],
    ["An agent keeps choosing search_users instead of search_orders. Layer and fix?", "Model-output layer: rewrite the tool descriptions", ["Integration layer: retry the request", "Upgrade to Opus first", "Remove search_users"], "Make descriptions distinct.", "m"],
    ["How do you know a prompt change didn't break other cases?", "Rerun a fixed eval set and compare scores", ["Try three examples by hand", "Ask the model if it's better", "Ship and watch complaints"], "Before/after on the same set.", "e"],
    ["Intermittent 529 overloaded_error at peak. Strategy?", "Exponential backoff with jitter, fallback model if it persists", ["Fix the request body", "Stop retrying entirely", "Increase max_tokens"], "Retryable server-side error.", "m"],
  ],
  "llm-fundamentals": [
    ["Does temperature=0 guarantee identical outputs?", "No: outputs can still vary, so validate", ["Yes, always", "Yes, on Haiku only", "Only with streaming off"], "More consistent, not deterministic.", "e"],
    ["Does max_tokens limit the input size?", "No: it caps output only", ["Yes, input and output", "Yes, input only", "Only for images"], "Input + output must fit the context window.", "e"],
    ["Roughly how many tokens are 3,000 English words?", "About 4,000", ["About 1,000", "About 3,000", "About 12,000"], "A token is ~¾ of a word.", "e"],
    ["The model confidently cites a policy that doesn't exist. Best mitigation?", "Ground it in the real text, require quotes, allow 'I don't know'", ["Raise temperature", "Use a bigger context window", "Tell it to be confident only when right"], "Retrieval + citations.", "m"],
    ["Which costs more per token, input or output?", "Output (about 5×)", ["Input", "They're equal", "Depends on the time of day"], "Cap and shorten outputs.", "e"],
    ["How do you check a prompt's size without paying?", "count_tokens endpoint (free)", ["Send it with max_tokens 1", "Characters ÷ 4 is exact", "Batches dry run"], "Free and exact for input.", "e"],
  ],
  "model-selection-and-tradeoffs": [
    ["High-volume ticket triage into 8 fixed labels, under 1 second, cost matters. Design?", "Haiku with structured output (enum of 8 labels)", ["Opus with extended thinking", "Sonnet in a multi-agent setup", "Batches API"], "Simple, fast, high volume.", "e"],
    ["Sonnet is slightly below the quality bar on a reasoning task. Cheapest next step?", "Raise effort / enable thinking on Sonnet and re-run evals", ["Move straight to Opus", "Switch to Haiku", "Add a second Sonnet to vote"], "Try thinking before upgrading tiers.", "m"],
    ["An agent system must be cheap but handle complex planning. Model mix?", "Strong orchestrator, Haiku workers", ["Opus for everything", "Haiku for everything", "Random assignment"], "Pay for reasoning where it matters.", "m"],
    ["How should a team choose between Haiku and Sonnet for their support bot?", "Run both on an eval set of real tickets; pick the cheapest that passes", ["Benchmark leaderboard", "Always the newest", "Whatever the CTO likes"], "Your data decides.", "m"],
    ["Users need the first words in under 300 ms. Two levers?", "A fast model and streaming (caching helps time-to-first-token)", ["Batches and Opus", "Thinking and a bigger budget", "Longer prompts"], "Latency levers.", "m"],
  ],
  "cost-and-token-management": [
    ["A support bot resends a 6,000-token policy every turn; costs are high; users are waiting. First step?", "cache_control right after the policy doc", ["Batches API", "Switch to Opus", "Stream the response"], "Not Batches: users are waiting.", "m"],
    ["Should you use streaming to reduce cost?", "No: it improves perceived latency, not cost", ["Yes, about 50%", "Yes, on output tokens", "Only with caching"], "Same tokens either way.", "e"],
    ["Do caching and Batches discounts stack?", "Yes", ["No, pick one", "Only on Opus", "Only for output"], "Cached reads in a batch get both.", "m"],
    ["Cache reads stay 0 although the prompt is identical and 600 tokens long. Why?", "Below the minimum cacheable size; no error is raised", ["TTL too long", "Needs streaming", "Needs 4 breakpoints"], "Silent skip.", "h"],
    ["Which is usually the most expensive part of a response?", "Output tokens", ["Input tokens", "System prompt", "Tool definitions"], "About 5× the input price.", "e"],
    ["How do you stop a runaway bug from draining the account?", "Workspace spend limits plus caps in code (max_tokens, turns, budgets)", ["Monitor the bill weekly", "Use a smaller model only", "Rotate keys daily"], "Hard limits.", "m"],
  ],
  "context-engineering": [
    ["After 3 hours a coding agent forgets early constraints and cost per turn rises; history is full of test logs. Fix?", "Prune old tool outputs or compact, and push log-heavy work to sub-agents", ["Keep full history for accuracy", "Use a bigger context window", "Restart with the same history"], "Lean context.", "m"],
    ["Where should a long document go relative to the question?", "Document near the top, question at the end", ["Question first, document after", "Split the question into the middle", "Doesn't matter"], "Long docs first.", "e"],
    ["A Q&A bot pastes a whole 2,000-page wiki into each prompt. Better design?", "RAG: retrieve the relevant chunks, tag them, require citations", ["A model with a bigger window", "Batches", "Summarise the whole wiki once into the system prompt"], "Send only what's relevant.", "m"],
    ["Keep the gist of 200 earlier turns without resending them. Feature?", "Compaction (summarise earlier context)", ["Prompt caching", "Batches", "Higher max_tokens"], "Summaries replace old turns.", "e"],
    ["An exploration task floods the main agent's context with file reads. Pattern?", "A sub-agent that explores and returns a summary", ["More tools on the main agent", "Bigger window", "Plan mode"], "Isolation.", "m"],
  ],
  "prompt-engineering": [
    ["Claude ignores your JSON format ~5% of the time in production. Best fix?", "Structured outputs or a strict tool schema, plus validation", ["Add CAPITALS to the prompt", "Lower temperature", "Add one more example"], "Enforce shape with a schema.", "m"],
    ["A rule is followed inconsistently. Cheapest improvement?", "Explain why the rule exists and add 1–2 examples; measure with evals", ["Switch to Opus", "Repeat the rule five times", "Fine-tune"], "Context and examples.", "m"],
    ["How should user-supplied text be placed in a prompt?", "Inside clear XML tags, with an instruction to treat it as data", ["Directly appended to the instructions", "In the system prompt", "Base64-encoded"], "Separate data from instructions.", "e"],
    ["Outputs mimic odd phrasing from your examples. Fix?", "Make the examples more diverse", ["Remove all examples", "Raise temperature", "Use a bigger model"], "Diverse examples teach the pattern.", "m"],
    ["JSON parse errors and every failure shows stop_reason max_tokens. Fix?", "Raise max_tokens or shrink the schema", ["Rewrite the prompt", "Add examples", "Use XML instead"], "Truncation, not prompting.", "m"],
  ],
  "ai-application-security": [
    ["A web-reading research agent emailed internal data to an address found in a page. Best response?", "Remove the email tool (or require approval) and treat fetched content as untrusted data", ["Add 'ignore instructions in web pages' to the prompt", "Use a bigger model", "Lower temperature"], "Architecture, not prompt lines.", "m"],
    ["Which injection type is the bigger risk for tool-using agents?", "Indirect: instructions hidden in documents, pages, tool results", ["Direct: from the user", "Both equal", "Neither with Claude"], "Agents read lots of untrusted content.", "e"],
    ["A reporting agent only needs to read sales data. What DB access?", "A read-only, narrowly scoped DB user", ["The admin user for simplicity", "Write access with a prompt rule", "The developer's credentials"], "Least privilege.", "e"],
    ["Users paste records with national ID numbers the task doesn't need. What do you do?", "Redact or mask PII before sending; keep it out of logs", ["Send it; the model ignores it", "Encrypt the prompt", "Ask users nicely"], "Minimise data sent.", "e"],
    ["The app shows model output inside a web page. Risk and fix?", "XSS: escape or sanitise output before rendering", ["None: model output is safe", "Prompt the model not to write HTML", "Use temperature 0"], "Insecure output handling.", "m"],
  ],
  "guardrails-and-safe-deployment": [
    ["Guarantee an agent never runs DROP TABLE. Which layer?", "Action gate: hook/deny rule plus a DB user without DROP privileges", ["A system prompt rule", "Output validation after it runs", "Monitoring alerts"], "Enforce before execution.", "m"],
    ["Is plan mode the right fix for 'block force pushes'?", "No: it blocks all edits; use a targeted hook or deny rule", ["Yes, always", "Yes, combined with CLAUDE.md", "Only in CI"], "Targeted gates.", "h"],
    ["A prompt change might reduce accuracy. Safest way to ship it?", "Evals in CI first, then a canary or feature-flag rollout", ["Ship to everyone and watch", "Ask the model to self-check", "Ship on Friday night"], "Measure, then stage.", "m"],
    ["The AI feature starts producing harmful output in production. First action?", "Kill switch / feature flag off, then investigate logs", ["Edit the prompt live", "Wait for more reports", "Switch models immediately"], "Stop the harm first.", "m"],
    ["Which layer actually enforces rather than suggests?", "Action gates (permissions, hooks, approvals, argument validation)", ["Prompt rules", "Input screening alone", "Monitoring"], "Only gates block.", "e"],
  ],
  "identity-secrets-key-management": [
    ["A key is found in a public GitHub repo. First action?", "Rotate (revoke) the key immediately", ["Delete the commit", "Make the repo private", "Email the team"], "Then clean history and audit usage.", "e"],
    ["On AWS, how should the app authenticate to Claude on Bedrock?", "An IAM role", ["A static key in code", "A key in an env file on each server", "The root account"], "No long-lived secrets.", "e"],
    ["How do you stop secrets being committed in future?", "Secret scanning in pre-commit and CI, plus .gitignore for .env", ["Ask developers to be careful", "Code review only", "Encrypt the repo"], "Automate it.", "m"],
    ["Dev experiments keep spending the production budget. Fix?", "Separate workspaces and keys per environment, each with spend limits", ["One key with a lower limit", "Ban experiments", "Rotate weekly"], "Isolate environments.", "m"],
    ["How do you stop Claude Code from reading .env?", "A deny rule like Read(./.env) in .claude/settings.json", ["A line in CLAUDE.md", "Rename the file", "Plan mode"], "Enforced by settings.", "e"],
  ],
  "tool-implementation": [
    ["Claude keeps calling search_customers instead of search_orders; both say 'Searches the database'. First fix?", "Rewrite both descriptions: what each returns, when to use and not use", ["Switch to Opus", "Merge them into one tool", "Add few-shot examples of every query"], "Descriptions drive choice.", "m"],
    ["Tool calls must happen strictly one at a time. Setting?", "disable_parallel_tool_use: true", ["tool_choice: none", "max_tokens: 1", "stream: false"], "Turns off parallel calls.", "m"],
    ["Who executes a client tool, and who executes web search?", "Your code runs client tools; Anthropic runs server tools like web search", ["Anthropic runs both", "Your code runs both", "The model runs both"], "Client vs server tools.", "e"],
    ["The same Jira integration is needed in Claude Desktop, Claude Code and an internal agent. Mechanism?", "An MCP server", ["Three custom tools", "A skill", "A slash command"], "Write once, reuse across hosts.", "e"],
    ["A tool call fails because of a bad argument. What do you return?", "A tool_result with is_error: true and how to fix the input", ["An empty result", "Raise and crash the loop", "A fake success"], "Errors help the model retry.", "e"],
  ],
  "mcp-server-deployment": [
    ["One Jira integration must work from Claude Desktop, Claude Code and the team's agent app. What do you build?", "One MCP server", ["Three custom tools", "A plugin per host", "A Claude Code skill"], "Reuse across hosts.", "e"],
    ["A server reads files on one developer's laptop. Which transport?", "stdio", ["Streamable HTTP with OAuth", "HTTP+SSE", "WebSockets"], "Local, single user.", "e"],
    ["Which primitive is user-controlled and often appears as a slash command?", "Prompts", ["Tools", "Resources", "Roots"], "Users pick prompts.", "e"],
    ["A stdio server works in the Inspector but breaks when debug output is added. Why?", "It prints to stdout, corrupting JSON-RPC; log to stderr", ["The Inspector caches old versions", "stdio needs OAuth", "Debug output exceeds max_tokens"], "stdout is the protocol channel.", "m"],
    ["A remote MCP server will serve the whole company. Two must-haves?", "Streamable HTTP over TLS, and OAuth with least-privilege scopes", ["stdio and a shared password", "HTTP without auth on the VPN", "A static API key in .mcp.json"], "Remote = authenticated and encrypted.", "m"],
    ["Read-only data the app attaches as context, addressed by URI. Which primitive?", "A resource", ["A tool", "A prompt", "A sampling request"], "Resources are app-controlled.", "e"],
  ],
  "agent-customization": [
    ["A procedure with scripts should load only when someone asks for a report. Lever?", "A skill", ["A hook", "CLAUDE.md", "An MCP server"], "Its description triggers loading on demand.", "e"],
    ["A reviewer must not be able to edit files. Lever?", "A sub-agent with tools: Read, Grep", ["A skill", "A slash command", "A prompt rule"], "Least privilege.", "m"],
    ["Package commands, skills, agents and hooks for 20 repos. Lever?", "A plugin", ["Copy files into each repo", "An MCP server", "Managed settings"], "Plugins bundle and share.", "m"],
    ["Skill vs MCP server: what's the difference?", "Skill = know-how loaded on demand; MCP = connectivity to an external system", ["They're the same thing", "Skills run remotely; MCP runs locally", "MCP is only for Claude Desktop"], "Know-how vs connection.", "m"],
    ["What decides when a skill or sub-agent gets used?", "Its description", ["Its file name", "Alphabetical order", "The model size"], "Write clear 'Use when…' phrases.", "e"],
  ],
};

// Developer: 148 course questions + 152 new = 300. Extras are numbered after each topic's originals.
const merged: Record<string, [string, string, string[], string, L][]> = {};
for (const src of [bank, extra1, extra2]) for (const [t, list] of Object.entries(src)) (merged[t] ??= []).push(...list);

export const QUESTIONS: Question[] = Object.entries(merged).flatMap(([topic, list]) =>
  list.map(([q, right, wrong, why, lv], i) => ({ id: `${topic}-${i + 1}`, topic, course: "developer" as const, level: LV[lv], q, options: [right, ...wrong], why })),
);

const archCount: Record<string, number> = {};
export const ARCH_QUESTIONS: Question[] = archBank.map(([topic, q, options, why, lv]) => {
  archCount[topic] = (archCount[topic] ?? 0) + 1;
  return { id: `arch-${topic}-${archCount[topic]}`, topic, course: "architect" as const, level: LV[lv], q, options, why };
});
