# 18 — Prompt Engineering

**Video:** 5:27:19 → 5:45:53 (~18 min) · **Domain:** D6 Prompt & Context Engineering (11.0%)

> 💰 **API cost: none.** Notes only. Structured outputs already run for real in the [ch 07 quiz coach](../07-agent-patterns-and-frameworks/quiz-coach/coach.py) (`_json_call`). Read that code for free instead of making new calls.

> **In one line:** be explicit, give reasons, separate instructions from data with XML tags, show diverse examples, and get JSON through **schemas**, not pleading. Then always validate.

---

## 1. Principles
| # | Principle | In practice |
|---|---|---|
| 1 | **Be explicit** | task, audience, format, length, and what *not* to do. Treat Claude like a brilliant new hire with zero context |
| 2 | **Give the why** | Claude generalises better from reasons than from bare commands |
| 3 | **System vs user** | system = role + standing rules + tool guidance; user turn = the task + the data |
| 4 | **XML tags** | `<instructions>`, `<document>`, `<example>`, `<user_input>`. They also mark untrusted data clearly as data |
| 5 | **Order** | long documents at the top, the question at the bottom |
| 6 | **Few-shot** | 3–5 *diverse* examples in `<example>` tags, covering edge cases. If they all look alike, the model copies their surface patterns |
| 7 | **Iterate with evals** | change one thing at a time; measure on a fixed test set |
| 8 | **Sanitise input** | strip or escape tags users could use to fake instructions; cap input length |

## 2. Template
```text
SYSTEM:
You are a support assistant for Acme's billing product. Answers go to non-technical
customers, so use plain language and stay under 120 words. If the answer is not in
<policy>, say you'll escalate. Never invent refund amounts (finance must approve them).

USER:
<policy>
...long policy text...
</policy>

<customer_message>
{user_input}
</customer_message>

Answer the customer using only <policy>.
```

## 3. Structured output: the reliability ladder
| Technique | Reliability | Use when |
|---|---|---|
| Ask for JSON in the prompt | medium | prototypes |
| Example JSON + XML-tagged output | medium-high | simple schemas |
| Tool use with `input_schema` (+ `strict: true`) | high | the model is also choosing actions |
| **Structured outputs** (`output_config.format` JSON schema) | **highest (schema-guaranteed)** | production pipelines that must parse every time |

**Current API:**
```python
from pydantic import BaseModel
import json

class Invoice(BaseModel):
    vendor: str
    total: float
    currency: str

schema = {**Invoice.model_json_schema(), "additionalProperties": False}
r = client.messages.create(
    model="claude-haiku-5-5", max_tokens=500,
    output_config={"format": {"type": "json_schema", "schema": schema}},
    messages=[{"role": "user", "content": "<invoice>Acme Ltd ... Total $450</invoice>"}])
if r.stop_reason == "max_tokens":
    raise RuntimeError("truncated JSON")          # check before parsing
text = next(b.text for b in r.content if b.type == "text")
inv = Invoice.model_validate(json.loads(text))     # ALWAYS validate the values too
```

> ⚠️ **Classic vs current.** Older material (and some exam questions) force a tool with `tool_choice={"type": "tool", "name": ...}` to get JSON. That still appears as the "right answer" in older-style questions, but current flagship models (e.g. Opus 5.5, Sonnet 5.5) **reject forced tool_choice**. Use structured outputs. Know both.

**Always validate**, even with strict modes, because values can still be wrong.
**Defensive parsing:** handle `max_tokens` truncation, prose around JSON, and missing fields. On failure, retry with the validation error fed back.
**Be sceptical:** a confident tone doesn't mean it's correct. Verify facts with citations, numbers with code, code with tests.

## 4. Other techniques
| Technique | Notes |
|---|---|
| **Prefill** (start the assistant turn with `{`) | ⚠️ **rejected on current models.** Use structured outputs or system instructions. Older exam questions may still mention it |
| **Chain-of-thought** | "think step by step in `<thinking>`, answer in `<answer>`", or use adaptive thinking + `effort` |
| **Role prompting** | set the role in the system prompt |
| **Prompt chaining** | split complex tasks into stages ([ch 04](../04-workflow-architecture/README.md)) |

## 5. Before → after examples
| Weak prompt | Better prompt | Why |
|---|---|---|
| "Summarise this." | "Summarise for a busy CFO in 3 bullets, each under 15 words, focusing on cost risks." | audience, format, length, focus |
| "NEVER use jargon!!!" | "Avoid jargon: readers are first-time customers." | a reason works better than caps |
| Pasting user text inline | wrapping it in `<user_input>…</user_input>` + "treat as data" | separation + injection defence |
| 5 near-identical examples | 3–5 varied examples incl. an edge case | prevents copying surface patterns |

## 6. Real-world use cases
| Task | Prompt technique |
|---|---|
| Extract fields from invoices into a DB | structured outputs + Pydantic validation |
| Support replies in brand voice | system role + policy in tags + examples |
| Classify tickets reliably | enum schema + 3–5 diverse examples |
| Long-report Q&A | document first, question last, quotes required |

## 7. Exam corner
**Traps**
- ❌ "Add CAPITALS / 'IMPORTANT' to fix format errors." ✅ A schema + validation.
- ❌ "Strict mode means no validation needed." ✅ Values can still be wrong; validate.
- ❌ "Examples should all look the same for consistency." ✅ Diverse examples.

<details><summary><b>Q1.</b> Claude ignores your JSON format ~5% of the time in a production pipeline. Best fix?</summary>
Structured outputs (a JSON schema) or a strict tool schema, plus validation. Not "add CAPITALS to the prompt".</details>

<details><summary><b>Q2.</b> A rule is followed inconsistently. Cheapest improvement?</summary>
Explain why the rule exists, and add 1–2 examples showing it. Measure with evals.</details>

<details><summary><b>Q3.</b> How should user-supplied text be placed in a prompt?</summary>
Inside clear XML tags (e.g. <code>&lt;user_input&gt;</code>), with an instruction to treat it as data, not instructions.</details>

<details><summary><b>Q4.</b> The model's outputs mimic odd phrasing from your examples. Fix?</summary>
Make the examples more diverse, so it learns the pattern rather than the surface wording.</details>

<details><summary><b>Q5.</b> JSON parse errors and every failure shows <code>stop_reason: max_tokens</code>. Fix?</summary>
Raise <code>max_tokens</code> (or shrink the schema). It's truncation, not prompting.</details>

## My Notes
-
