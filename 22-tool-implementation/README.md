# 22 — Tool Implementation

**Video:** 7:08:02 ⚠️ (use the player's markers) · **Domain:** D8 Tools & MCP (10.6%)

> 💰 **API cost: none.** Notes only. Tools are built and run for real in the [ch 06 Expense Analyst](../06-agent-construction-with-claude/expense-agent/tools.py). Read `tools.py` (schemas, error handling) for free, and `uv run python tools.py` runs its selftest without calling Claude.

> **In one line:** Claude never runs code. It asks (`tool_use`), your code runs the tool, and you answer (`tool_result`). **Good descriptions are the #1 lever.** Fewer, distinct tools beat many overlapping ones.

---

## 1. How tool use works
1. You define tools: `{name, description, input_schema}` (JSON Schema).
2. Claude **never runs code itself**. It returns a `tool_use` block (`id`, `name`, `input`).
3. Your code executes it and returns a `tool_result` with the matching `tool_use_id`.
4. Loop until `stop_reason != "tool_use"` (full loop in [ch 06](../06-agent-construction-with-claude/README.md)).

## 2. tool_choice
| Value | Behaviour |
|---|---|
| `{"type": "auto"}` (default) | the model decides |
| `{"type": "any"}` | must use *some* tool |
| `{"type": "tool", "name": "x"}` | must use tool `x` (classic way to force structured extraction) |
| `{"type": "none"}` | no tools |

- Forced `any`/`tool` is **not compatible with extended thinking**.
- ⚠️ Current flagship models (e.g. Opus 5.5, Sonnet 5.5) **reject** forced `any`/`tool`. Use `auto` + clear instructions, `strict: true`, or structured outputs. Older exam questions still expect "force the tool".
- `strict: true` on a tool guarantees the arguments match the schema.

## 3. Parallel tool use
Claude may return several `tool_use` blocks at once. Return **all results in one user message**.
Disable with `disable_parallel_tool_use: true` (inside `tool_choice`) if order matters.

## 4. Tool errors
```python
{"type": "tool_result", "tool_use_id": b.id, "is_error": True,
 "content": "City 'Bombay' not found. Try the official name, e.g. 'Mumbai'."}
```
A helpful message lets Claude retry with a better input. (Seen live in ch 06: unknown month → error lists the valid months → Claude recovers.)

## 5. Writing good tool descriptions (the #1 lever)
- Say **what it does, when to use it, when NOT to, what each parameter means, what it returns**. 3–4+ sentences is normal.
- Clear names (`search_orders`, not `tool1`). **Enums** for fixed choices. Mark required fields.
- **Fewer, distinct tools > many overlapping ones**, because overlap causes wrong-tool picks.
- Return **concise, relevant output**, not 10K-line dumps. It all lands in context.
- If Claude picks the wrong tool → **fix the descriptions first**, not the model.

```python
{
  "name": "search_orders",
  "description": (
    "Search a customer's past orders by order ID, date range or status. "
    "Use when the user asks about an existing order (tracking, delivery, refunds). "
    "Do NOT use for customer profile details; use get_customer for that. "
    "Returns up to 10 orders with id, date, status and total."
  ),
  "input_schema": {
    "type": "object",
    "properties": {
      "customer_id": {"type": "string", "description": "Customer ID like C-1234"},
      "status": {"type": "string", "enum": ["pending", "shipped", "delivered", "refunded"]},
      "since": {"type": "string", "description": "ISO date, e.g. 2026-01-31"}
    },
    "required": ["customer_id"]
  }
}
```

## 6. Client vs server tools
| | Client tools | Server tools |
|---|---|---|
| Who runs it | your application | Anthropic's platform |
| Examples | DB lookup, internal API, send email | web search, web fetch, code execution |
| You handle the loop? | yes (`tool_use` → `tool_result`) | no, results arrive in the same response (long ones may return `pause_turn`) |
| Use when | private data / systems, custom logic | generic capabilities, less code |

## 7. Which mechanism?
| Need | Choose |
|---|---|
| Generic web search / run code | built-in server tool: nothing to build |
| One app needs one private action | custom tool (function calling) |
| Same integration reused across many apps/hosts/teams | **MCP server** ([ch 23](../23-mcp-server-deployment/README.md)) |
| Teach a procedure / domain know-how (+ scripts) | **Skill** (`SKILL.md`, loaded on demand) |
| Fixed deterministic rule that must always run | **Hook**: not a tool at all |

## 8. Real-world use cases
| App | Tools |
|---|---|
| E-commerce support | `search_orders`, `get_customer`, `create_refund` (approval) |
| Personal finance (ch 06) | `overview`, `sum_by`, `find_transactions`, `save_report` (approval) |
| DevOps bot | `get_metrics`, `read_logs` (concise!), `restart_service` (approval) |
| Research assistant | server-side web search + your `save_note` tool |

## 9. Exam corner
**Traps**
- ❌ Two tools both described as "Searches the database." ✅ Distinct descriptions with when / when not.
- ❌ A tool returning the whole log file. ✅ A filtered, summarised output.
- ❌ Each `tool_result` in its own message. ✅ One user message with all of them.

<details><summary><b>Q1.</b> Claude keeps calling <code>search_customers</code> when it should call <code>search_orders</code>. Both say "Searches the database." First fix?</summary>
Rewrite both descriptions: what each returns, and when to use and not use it.</details>

<details><summary><b>Q2.</b> Tool calls must happen strictly one at a time. Setting?</summary>
<code>disable_parallel_tool_use: true</code>.</details>

<details><summary><b>Q3.</b> Who executes a client tool, and who executes web search?</summary>
Your code executes client tools. Anthropic executes server tools like web search.</details>

<details><summary><b>Q4.</b> The same Jira integration is needed in Claude Desktop, Claude Code and an internal agent. Mechanism?</summary>
An MCP server.</details>

<details><summary><b>Q5.</b> A tool call fails because of a bad argument. What do you return?</summary>
A <code>tool_result</code> with <code>is_error: true</code> and a message explaining how to fix the input.</details>

## My Notes
-
