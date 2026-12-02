# 13 — Debugging and Error Handling

**Video:** 4:38:23 → 4:42:14 · **Domain:** D4 Evaluation, Testing & Debugging (2.6%)

> 💰 **API cost: none.** Notes only. Real 404/400/401/connection errors are already demonstrated in the [ch 08 API Lab](../08-claude-api-mechanics/api-lab/) Errors tab (those calls are rejected before generating anything, so they're effectively free).

> **In one line:** first decide **which layer broke**. Errors, crashes and broken JSON mean your integration code. Well-formed but wrong answers mean the prompt, tools, context or model.

---

## 1. First question: where did it break?
```
Something's wrong
 ├─ Errors, crashes, broken JSON, HTTP codes ─▶ INTEGRATION layer → fix your code
 └─ Well-formed but wrong / off-topic answer ─▶ MODEL OUTPUT     → fix prompt, tools, context, model
```

## 2. Integration-layer failures (fix your code)
| Symptom | Real cause |
|---|---|
| 404 | wrong model ID |
| 400 | malformed `messages`: two `user` turns in a row, a `tool_result` without its `tool_use`, `system` sent as a role, empty messages |
| JSON parse fails, `stop_reason: max_tokens` | **truncation**, not a prompt problem |
| `content[0].text` crashes | `content[0]` is a thinking or tool_use block: loop over blocks by `type` |
| Streaming breaks on tool calls | code doesn't buffer `input_json_delta` or handle mid-stream `error` events |
| Timeouts on long calls | not streaming |
| Agent loop explodes | a tool returned a huge output, or the tool crashed without `is_error` |

## 3. Model-output failures (fix prompt / tools / context / model)
| Symptom | Fix |
|---|---|
| Wrong tool chosen | better, distinct tool descriptions; reduce overlap |
| Ignores format | structured outputs / strict tool schema + examples |
| Hallucinated facts | give sources, ask for quotes/citations, allow "I don't know" |
| Forgets rules late in a long run | context drift: prune / compact, restate the goals |
| Inconsistent results | add examples, tighten the prompt, validate + retry |
| Quality too low on hard tasks | more thinking / effort first, **then** a bigger model |

## 4. Recovery strategies
| Error | Strategy |
|---|---|
| 429 / 529 / 5xx / connection | exponential backoff + jitter; fallback model for 529 |
| 400 / 401 / 403 / 404 / 413 | **don't retry**: fix the request, key, ID or size |
| Truncated output | raise `max_tokens` or continue the turn |
| Invalid JSON / schema fail | retry with the validation error in the prompt; switch to a strict schema |
| Tool exception | return `is_error: true`; let the model adapt |
| Agent loop stuck | iteration cap; detect repeated identical calls; escalate to a human |

```python
import random, time, anthropic
client = anthropic.Anthropic(max_retries=0)   # doing it by hand to show the pattern (the SDK does this for you)
def call_with_backoff(**kw):
    for attempt in range(5):
        try:
            return client.messages.create(**kw)
        except (anthropic.RateLimitError, anthropic.InternalServerError, anthropic.APIConnectionError):
            time.sleep(min(2 ** attempt, 30) + random.random())   # backoff + jitter
        # other errors (400/401/403/404/413) propagate → don't retry
    raise RuntimeError("gave up after retries")
```

## 5. Evals & testing
- Build a **test set** of real inputs + expected outputs/criteria **before** tuning prompts.
- **Grading:** code-based checks (exact match, valid JSON, regex) are fastest, then **LLM-as-judge** with a rubric for open-ended quality, then **human review** on samples (the gold standard).
- Run evals on every prompt change and **before every model upgrade** (that's why you pin versions).
- **Log** full requests/responses, `stop_reason`, `usage`, latency and tool calls. Tracing shows which layer failed.

## 6. Debugging checklist (print it)
1. What was the `stop_reason`?
2. Is the HTTP status 4xx (my fault) or 5xx/429 (retry)?
3. Was the input what I *think* I sent? (log the exact request)
4. Is the output well-formed but wrong? Then it's the model layer.
5. Does it reproduce on my eval set? Fix, then rerun the evals.

## 7. Real-world use cases
| Incident | Diagnosis | Fix |
|---|---|---|
| Nightly extraction: 3% of rows fail to parse | all show `max_tokens` | raise the cap, shorter output schema |
| Chatbot gives outdated refund policy | context missing the new policy | update retrieval / cached prompt |
| Error spikes at 9am | 429s from a burst | concurrency cap + backoff |
| New model version answers differently | no evals before the upgrade | pin + eval gate |

## 8. Exam corner
**Traps**
- ❌ Rewrite the prompt when JSON is cut off. ✅ It's truncation: raise `max_tokens`.
- ❌ Retry 400s. ✅ Fix the request.
- ❌ Jump to Opus when quality is low. ✅ Better prompt/context/tools or more thinking first, measured with evals.

<details><summary><b>Q1.</b> An extraction pipeline sometimes fails <code>JSON.parse</code>, and every failed call shows <code>stop_reason: max_tokens</code>. Fix?</summary>
It's an integration issue: raise <code>max_tokens</code> and handle truncation. Prompt wording won't fix it.</details>

<details><summary><b>Q2.</b> After switching models you get a 404 on every call. First check?</summary>
The model ID string (typo, or not available on that platform).</details>

<details><summary><b>Q3.</b> An agent keeps choosing <code>search_users</code> instead of <code>search_orders</code>. Layer and fix?</summary>
Model-output layer: rewrite the tool descriptions so they're distinct (what, when, when not).</details>

<details><summary><b>Q4.</b> How do you know a prompt change didn't break other cases?</summary>
Rerun a fixed eval set (code checks + LLM-judge rubric) and compare scores before and after.</details>

<details><summary><b>Q5.</b> Intermittent 529 <code>overloaded_error</code> at peak. Strategy?</summary>
Exponential backoff with jitter, and a fallback model if it persists.</details>

## My Notes
-
