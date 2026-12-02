# 06 — Agent Construction with Claude

**Video:** posted as 0:10:35 ⚠️ (comes after ch 05, so probably ~0:20). Runs until 1:43:01, the **longest D1 chapter (~1h20m)**

> 💰 **API cost: this chapter's project calls Claude.** About **$0.001 per question** on Haiku. `uv run python tools.py` (free) checks the tools without calling Claude.
**Domain:** D1 Agents & Workflows (14.7%)

> **In one line:** an agent is a loop. Call Claude, run the tools it asks for, send the results back, and repeat until it stops asking. You can write that loop yourself (raw Messages API) or let the Claude Agent SDK run it for you.

---

## 1. Two ways to build an agent
| | Raw Messages API loop | Claude Agent SDK |
|---|---|---|
| What you get | Full control. You write everything | The same harness that powers Claude Code |
| Built in | Nothing | Agent loop, file read/write/edit, bash, grep, web search/fetch, compaction, permissions, hooks, sub-agents, MCP |
| Your tools | JSON schema + your own dispatch code | `@tool` functions in an in-process MCP server |
| Human approval | You pause the loop yourself | `can_use_tool` callback / permission modes / hooks |
| Pick when | Custom state, unusual flows, minimal dependencies | You want a production agent fast |

## 2. The agent loop on the raw API (memorise this)
```python
import anthropic
client = anthropic.Anthropic()

tools = [{
  "name": "get_weather",
  "description": "Get current weather for a city. Use when the user asks about "
                 "weather. Returns temperature in C and conditions.",
  "input_schema": {"type": "object",
                   "properties": {"city": {"type": "string", "description": "City name"}},
                   "required": ["city"]},
}]

def run_tool(name, args):
    if name == "get_weather":
        return f"{args['city']}: 31C, humid"
    raise ValueError(f"unknown tool {name}")

messages = [{"role": "user", "content": "Weather in Chennai and Delhi?"}]
for _ in range(10):                                   # guardrail: iteration cap
    resp = client.messages.create(model="claude-haiku-5-5", max_tokens=1000,
                                  tools=tools, messages=messages)
    messages.append({"role": "assistant", "content": resp.content})
    if resp.stop_reason != "tool_use":
        break
    results = []
    for b in resp.content:                            # may be several (parallel)
        if b.type == "tool_use":
            try:
                out, err = run_tool(b.name, b.input), False
            except Exception as e:
                out, err = str(e), True               # let the model recover
            results.append({"type": "tool_result", "tool_use_id": b.id,
                            "content": out, "is_error": err})
    messages.append({"role": "user", "content": results})  # ALL results, ONE message
print(resp.content[-1].text)
```

### The 6 rules the exam tests
1. Loop **while `stop_reason == "tool_use"`**. `end_turn` (or any other stop reason) exits.
2. Append the **whole assistant message** (including `tool_use` and thinking blocks) before the results.
3. Return **all** `tool_result`s in **one user message**, each with the matching `tool_use_id`.
4. Tool errors go back as `is_error: true` with a helpful message. Never crash the loop.
5. Thinking blocks go back **unchanged** (rule 2 covers it if you append `resp.content` as is).
6. Guardrails: max turns, token/cost budget, timeout, **human approval for risky actions**.

## 3. Claude Agent SDK (Python)
```python
# uv add claude-agent-sdk
import asyncio
from claude_agent_sdk import query, ClaudeAgentOptions

async def main():
    opts = ClaudeAgentOptions(
        system_prompt="You are a careful repo assistant.",
        allowed_tools=["Read", "Grep", "Glob"],     # auto-approved (least privilege)
        permission_mode="default",
        max_turns=10,
        cwd=".",
    )
    async for msg in query(prompt="Summarise this repo's structure", options=opts):
        print(msg)

asyncio.run(main())
```
Key options: `system_prompt`, `tools` (which built-ins exist), `allowed_tools` (which run without asking), `disallowed_tools`, `permission_mode`, `can_use_tool` (approval callback), `mcp_servers` (your tools), `hooks`, `agents` (sub-agents), `max_turns`, `max_budget_usd`, `cwd`, `setting_sources`.

## 4. Deployment: self-hosted vs Anthropic-hosted
| | Self-hosted (your container + SDK or raw loop) | Anthropic-hosted (Managed Agents, server tools) |
|---|---|---|
| Control | Full: network, data, secrets, file system | Less |
| Ops | You own scaling and sandboxing | Less ops, faster start |
| Pick for | Data residency, private-network tools, custom sandbox | Speed, low ops burden |

**Always sandbox agents that run code:** container, restricted network egress, least-privilege credentials.

---

## 5. 🎯 Exam corner

### Must-know facts
| Topic | Remember |
|---|---|
| Loop exit | Only `stop_reason != "tool_use"` ends it (`end_turn`, `max_tokens`, `stop_sequence`, `refusal`…) |
| Parallel tool calls | One assistant turn can hold **several** `tool_use` blocks. Run them all and reply in **one** user message |
| Matching | Every `tool_result` needs the `tool_use_id` of its call. A missing or mismatched id gives a 400 |
| Errors | `is_error: true` + a clear message ("Unknown month. Valid: …") lets Claude fix its own input |
| Tool descriptions | The model picks tools from the **description**: say what it does, when to use it, what it returns |
| Stateless API | The full `messages` list **is** the agent's state. Save it to pause or resume an agent |
| SDK permissions | `allowed_tools` auto-runs. Anything else goes to `can_use_tool` / the permission mode. `tools=[]` removes built-ins |
| SDK custom tools | `@tool` + `create_sdk_mcp_server` gives tools named `mcp__<server>__<tool>` |
| Caps | `max_turns` in both. The SDK also has `max_budget_usd` |

### Common traps
- ❌ Send each `tool_result` in its own user message. ✅ All in **one** message.
- ❌ Append only the assistant's text. ✅ Append the **whole** `content` (the `tool_use` blocks are needed for matching).
- ❌ Raise the tool exception and stop. ✅ Return it as `is_error: true` and let Claude recover.
- ❌ Loop `while True` with no cap. ✅ A turn cap, budget and timeout.
- ❌ Ask the model nicely not to delete things. ✅ Enforce it with permissions (`allowed_tools`, approval gate).

### Practice questions
<details><summary><b>Q1.</b> Claude returns 3 <code>tool_use</code> blocks. How do you reply?</summary>
One user message with 3 <code>tool_result</code> blocks, each with its matching <code>tool_use_id</code>.</details>

<details><summary><b>Q2.</b> A tool throws "city not found". What do you send back?</summary>
A <code>tool_result</code> with <code>is_error: true</code> and a helpful message, so Claude can retry with a better input.</details>

<details><summary><b>Q3.</b> Your loop exits after the first call even though Claude wanted a tool. What's the likely bug?</summary>
The exit check is wrong, e.g. it checks <code>end_turn</code> before running tools, or ignores <code>stop_reason == "tool_use"</code>.</details>

<details><summary><b>Q4.</b> You get a 400 saying a tool_result has no matching tool_use. Cause?</summary>
The assistant message with the <code>tool_use</code> blocks wasn't appended before the results (or the ids don't match).</details>

<details><summary><b>Q5.</b> An agent must ask a human before sending emails, but run read-only lookups freely. Agent SDK setup?</summary>
Put the lookup tools in <code>allowed_tools</code>, leave <code>send_email</code> out, and approve or deny it in a <code>can_use_tool</code> callback (or a PreToolUse hook).</details>

<details><summary><b>Q6.</b> The user approves an action an hour later. How does a raw-API agent continue?</summary>
Save <code>messages</code> (the full history) when pausing, then later append the tool_result and call the API again. The API is stateless, so the history is the whole state.</details>

<details><summary><b>Q7.</b> Your team needs file editing, bash, permissions and sub-agents next week. Raw loop or Agent SDK?</summary>
Agent SDK. Those come built in. Use the raw loop when you need unusual control flow or minimal dependencies.</details>

---

## 6. The project: Expense Analyst (built twice)

📁 [expense-agent/](expense-agent/)

You ask questions about a sample bank statement (Oct–Nov 2026, INR, with messy rows on purpose: `"₹-2,150"`, a missing category, padded lowercase names). The agent answers using 4 tools. It's built **twice** with the same tools and the same model (Haiku 5.5):

| Tool | Risky? | Notes |
|---|---|---|
| `overview` | no | which months/categories exist |
| `sum_by(group, month)` | no | **raises** on an unknown month, which shows `is_error` recovery |
| `find_transactions(query, month)` | no | drill-down |
| `save_report(title, markdown)` | **yes** | writes a file, so a human must approve |

➡️ Setup and every way to run it: **[§9 Setup from scratch](#9-setup-from-scratch)** and **[§10 Ways to run](#10-ways-to-run-the-project)**.

**Try these in the UI:**
1. *"What did I spend in December 2026? Also show October top 3 merchants."* In turn 1 you'll see **two tools called in parallel**, one returning a red `is_error` ("Valid months: 2026-10, 2026-11"). In turn 2 Claude explains it has no December data and answers the October part.
2. *"Make a short savings report for November and save it."* The raw loop **pauses** with an Approve/Reject card. Nothing is written until you click. The SDK lane follows the "Agent SDK may save reports" switch.

---

## 7. Code walkthrough

### [tools.py](expense-agent/tools.py): the tools, shared by both versions
- [tools.py:27](expense-agent/tools.py#L27) `_amount()` cleans messy bank values *before* the model sees them. Do data cleaning in code, not in the prompt.
- [tools.py:57](expense-agent/tools.py#L57) the tool **raises** with a helpful message that lists the valid months. That message is what lets the model fix itself.
- [tools.py:88](expense-agent/tools.py#L88) `RISKY = {"save_report"}` is one set both versions use for approval.
- [tools.py:91](expense-agent/tools.py#L91) `SCHEMAS` holds the Messages API tool definitions. Each description says **what, when, returns** (e.g. [line 96](expense-agent/tools.py#L96)).

### [loop_raw.py](expense-agent/loop_raw.py): you write the loop
The rules are tagged `R1`–`R5` in the code:
- [loop_raw.py:41](expense-agent/loop_raw.py#L41) the turn cap (R5): `while stats["turns"] < MAX_TURNS`.
- [loop_raw.py:46](expense-agent/loop_raw.py#L46) `output_config={"effort": "low"}`. Haiku 5.5 thinks by default, and low effort keeps token use down for simple tool work.
- [loop_raw.py:51](expense-agent/loop_raw.py#L51) appends the **whole** `resp.content` (R2), so tool_use and thinking blocks go back unchanged.
- [loop_raw.py:57](expense-agent/loop_raw.py#L57) exits on any stop reason other than `tool_use` (R1).
- [loop_raw.py:64-67](expense-agent/loop_raw.py#L64-L67) **human approval = pause**. If a risky tool is requested, yield `needs_approval` together with `messages` and stop. Nothing has run yet. Resuming is `run(messages=..., decision=True/False)`. Because the API is stateless, a saved `messages` list is a frozen agent.
- [loop_raw.py:71-83](expense-agent/loop_raw.py#L71-L83) runs every `tool_use` in the turn (parallel calls). An exception becomes `is_error: True` (R4). A rejection also goes back as an error result, so Claude knows not to retry.
- [loop_raw.py:85](expense-agent/loop_raw.py#L85) **all** results in **one** user message (R3).

### [agent_sdk.py](expense-agent/agent_sdk.py): the SDK runs the loop
- [agent_sdk.py:53](expense-agent/agent_sdk.py#L53) `@tool(name, description, schema)` wraps the same functions. [Line 60](expense-agent/agent_sdk.py#L60) `create_sdk_mcp_server` turns them into an in-process MCP server (tool names become `mcp__expenses__sum_by`).
- [agent_sdk.py:41](expense-agent/agent_sdk.py#L41) `_wrap()` applies the same error rule: return `is_error: True`, don't raise.
- [agent_sdk.py:82](expense-agent/agent_sdk.py#L82) `tools=[]` removes **all** built-in tools (no Bash, no file writes). The agent can only use our 4.
- [agent_sdk.py:83-84](expense-agent/agent_sdk.py#L83-L84) **least privilege + approval in two lines**: `allowed_tools=SAFE` auto-runs the read-only tools, and anything else goes to `can_use_tool`, our gate ([line 64](expense-agent/agent_sdk.py#L64)). In the terminal it really asks you (y/N).
- [agent_sdk.py:89](expense-agent/agent_sdk.py#L89) **gotcha:** `can_use_tool` only works in streaming input mode, so the prompt is an async generator, not a plain string.

### [app.py](expense-agent/app.py) + [klyro.py](expense-agent/klyro.py): the UI
- The timeline groups tool calls by turn and flags parallel calls. Errors show red and risky tools amber.
- The Approve/Reject card shows how many messages are frozen in session state, then resumes the raw loop from them.
- The table at the bottom counts the lines of agent code each version needed.

## 8. Cost (measured, Haiku 5.5)
| Question | Raw loop | Agent SDK |
|---|---|---|
| December + October top 3 (error recovery) | $0.0004 | $0.0006 |
| Savings report (approval) | $0.0010 | $0.0010 |

Fractions of a cent: no web search, small tool outputs, and `effort: low`. The SDK's slightly higher cost comes from its larger built-in system prompt.

---

## 9. Setup from scratch
You need three things: **uv** (it installs Python for you), an **Anthropic API key**, and this folder.

**Step 1 · Install uv** (one time per computer)
```bash
# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
# Windows (PowerShell)
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```
Close and reopen the terminal, then check it works with `uv --version`.

**Step 2 · Get an API key**
1. Sign in at **console.anthropic.com**, go to **API Keys**, and click **Create key**.
2. Add a little credit (**Billing**). This project costs fractions of a cent per question.

**Step 3 · Install the project**
```bash
cd "06-agent-construction-with-claude/expense-agent"
uv sync                     # creates .venv and installs exactly what uv.lock lists
cp .env.example .env        # Windows: copy .env.example .env
```
Open `.env` and paste your key: `ANTHROPIC_API_KEY=sk-ant-...`
(Never commit `.env`. It's already in `.gitignore`.)

**Step 4 · Check it without spending anything**
```bash
uv run python tools.py      # prints "tools selftest ok". No API call
```

**About the Agent SDK version:** `claude-agent-sdk` drives the Claude Code engine under the hood. If `agent_sdk.py` reports that the Claude Code CLI isn't found, install Claude Code (`npm install -g @anthropic-ai/claude-code`, which needs Node.js 18+) and try again. The raw loop needs only the `anthropic` package.

**What's in the folder**
| File | Purpose |
|---|---|
| `data/transactions.csv` | the sample bank statement (edit it or swap in your own) |
| `tools.py` | the 4 tools + JSON schemas + data cleaning (shared) |
| `loop_raw.py` | version 1: hand-written agent loop |
| `agent_sdk.py` | version 2: Agent SDK |
| `app.py`, `klyro.py` | Streamlit UI and its styling |
| `reports/` | created when you approve a saved report |

## 10. Ways to run the project
| Goal | Command | Costs money? |
|---|---|---|
| Full UI, both versions side by side | `uv run streamlit run app.py`, then open http://localhost:8501 | yes, ~$0.001/question |
| UI on another port | `uv run streamlit run app.py --server.port 8600` | yes |
| Raw loop in the terminal | `uv run python loop_raw.py "Where did my money go in November 2026?"` | yes |
| Agent SDK in the terminal (asks y/N before saving) | `uv run python agent_sdk.py "Make a savings report for November and save it."` | yes |
| No question given | `uv run python loop_raw.py` uses the first example question | yes |
| Selftest only | `uv run python tools.py` | **no** |
| Use a tool directly (no AI) | `uv run python -c "import tools; print(tools.sum_by('category','2026-11'))"` | **no** |

**Use your own bank data:** export a CSV with the columns `date,merchant,category,amount` (date as `YYYY-MM-DD`, spending negative) and replace `data/transactions.csv`. The cleaner already handles `₹`, commas, padding and blank categories.

**Knobs to play with**
| Change | Where | What you'll learn |
|---|---|---|
| `MAX_TURNS = 2` | `loop_raw.py`, `agent_sdk.py` | what happens when the cap is hit |
| Remove `"is_error": err` from the results | `loop_raw.py` | the model loses its error signal |
| Make a tool description vague | `tools.py` `SCHEMAS` | watch wrong-tool picks appear |
| Add `"save_report"` to `SAFE` | `agent_sdk.py` | approval disappears, the reason least privilege matters |
| `MODEL = "claude-sonnet-5-5"` | `tools.py` | better reasoning, ~20× the price |

## 11. Troubleshooting
| Symptom | Fix |
|---|---|
| `AuthenticationError` / 401 | Key missing or wrong in `.env`. No quotes, no spaces |
| `APITimeoutError` / `ConnectTimeout` | Network blip. Run again (the SDK already retried twice) |
| `warning: VIRTUAL_ENV=... does not match` | Harmless. Another Python env is active. Run `deactivate` or ignore it |
| Browser: `WebSocket connection ... failed` | Stale tab: hard-refresh (`Cmd/Ctrl+Shift+R`) or try an Incognito window (extensions can block `ws://`) |
| Agent SDK: "CLI not found" | Install Claude Code, see §9 |
| Agent SDK lane never saves a report | Expected: turn on "Agent SDK may save reports" in the UI |

## 12. More use cases for this agent pattern
Same shape everywhere: **read-only lookup tools run freely, risky tools need approval, a loop with caps.**
| Use case | Read-only tools | Risky tool (needs approval) |
|---|---|---|
| Personal finance (this project) | sum, search transactions | save report |
| Customer support | look up order, check shipping | issue refund |
| DevOps assistant | read logs, get metrics | restart service, scale cluster |
| HR helpdesk | search policy docs, check leave balance | submit leave request |
| Sales CRM | find account, read deal history | update deal stage, send email |
| Data analyst | run SELECT queries, describe tables | write to a table |
| Code assistant (Agent SDK) | Read, Grep, Glob | Edit, Bash (approve or sandbox) |

**When to pick which version:** a **raw loop** when your app already has its own state store, request flow or UI (e.g. a web backend that pauses for approval for hours). The **Agent SDK** when you want files, bash, sub-agents, hooks or MCP out of the box (e.g. internal coding or ops agents).

## 13. Exam corner, part 2 (deeper)
**`tool_choice` options**
| Value | Meaning |
|---|---|
| `auto` (default) | Claude decides whether to call a tool |
| `any` | must call *some* tool |
| `tool` + `name` | must call *that* tool |
| `none` | no tool calls |
- Forced choice (`any`/`tool`) isn't compatible with extended thinking, and newer models (e.g. Opus 5.5, Sonnet 5.5) reject it. Use `auto` + clear instructions, or structured outputs.
- `disable_parallel_tool_use: true` gives at most one tool call per turn.
- `strict: true` on a tool definition guarantees the arguments match the schema.

**Client tools vs server tools**
- **Client tools** (yours): Claude returns `tool_use`, *you* run the tool and send a `tool_result`.
- **Server tools** (web search, web fetch, code execution): Anthropic runs them inside the same request. Results arrive as blocks, so there's no loop for you to write. A long one can end with `pause_turn`: send the response back to continue.

**Agent SDK controls**
- **Permission modes:** `default` (ask), `acceptEdits` (auto-approve file edits), `plan` (no actions, plan only), `bypassPermissions` (approve everything; only in a sandbox).
- **Hooks:** `PreToolUse` can **block** or modify a call before it runs (policy checks, logging). `PostToolUse` sees results. Hooks run your code, so they're deterministic, unlike prompt instructions.
- **Sessions:** a conversation can be resumed later by session id.
- **Built-in tool names:** Read, Write, Edit, Bash, Glob, Grep, WebSearch, WebFetch, Agent (sub-agents).

**Extra scenario questions**
<details><summary><b>Q8.</b> A tool returns 5 MB of logs and the agent's context explodes. Fix?</summary>
Make the tool return a short, filtered result (top N lines, a summary, an error count). Tools should return what the model needs, not everything.</details>

<details><summary><b>Q9.</b> You must block <code>rm -rf</code> in an Agent SDK agent no matter what the prompt says. Best mechanism?</summary>
A <code>PreToolUse</code> hook (or permission rules) that inspects Bash commands and denies them. It's enforced in code, so the model can't talk its way past it.</details>

<details><summary><b>Q10.</b> Claude keeps calling <code>search_docs</code> when it should call <code>search_tickets</code>. First thing to fix?</summary>
The tool descriptions: make them distinct, and say when to use each (and when not to).</details>

<details><summary><b>Q11.</b> The model returns <code>stop_reason: "pause_turn"</code> while using web search. What do you do?</summary>
Send the assistant response back unchanged in a new request so it continues the server-tool turn.</details>

<details><summary><b>Q12.</b> You want an agent to always return JSON matching a schema, with no tool needed. Best option?</summary>
Structured outputs (<code>output_config.format</code> with a JSON schema). Forcing a fake tool via <code>tool_choice</code> is the old workaround.</details>

## My Notes
-
