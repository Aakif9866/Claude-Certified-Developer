# 16 — Cost and Token Management

**Video:** 5:13:56 → 5:17:46 · **Domain:** D5 Model Selection & Optimization (16.8%)

> 💰 **API cost: none.** The project ([cost-calculator/](cost-calculator/)) is pure maths and never calls Claude. Use it to plan *before* you spend real credit.

> **In one line:** caching cuts repeated input by ~90%, Batches cut everything by 50%, smaller models and shorter context/output cut the rest. Streaming changes the speed you **feel**, not the cost.

---

## 1. The 8 cost & latency levers (memorise)
| # | Lever | Saves | Note |
|---|---|---|---|
| 1 | **Prompt caching** | up to 90% of repeated input + faster first token | stable prefix first |
| 2 | **Batches API** | 50% on everything | offline only (up to 24 h) |
| 3 | **Smaller model** | 20–40× (Haiku vs Sonnet/Opus) | if evals pass |
| 4 | **Trim context** | input tokens | prune tool results, summarise history, RAG |
| 5 | **Cap output** | output tokens (the expensive ones) | sensible `max_tokens`, concise formats, stop sequences |
| 6 | **Streaming** | **$0**; perceived latency only | |
| 7 | **Parallel calls** | latency | independent steps at once |
| 8 | **Token counting** | avoids surprises | `count_tokens` is free |

## 2. Cache checkpointing in practice
- Static content first: **tool definitions → system prompt → reference docs → conversation**.
- Breakpoint after the static part. In long chats, add a **moving breakpoint** on the latest turn so each new turn re-reads the previous prefix.
- **Don't** put timestamps, request IDs or user names at the top of the system prompt. They kill cache hits.
- Changing tool definitions or `tool_choice` invalidates the downstream cache.
- Below the model's minimum prefix size, nothing is cached and no error is raised.
- Measured proof: [ch 08 lab](../08-claude-api-mechanics/README.md#6-prompt-caching): write 40,272 → read 40,272 → broken by a timestamp.

## 3. Cost maths example
A 10,000-token cached system prompt is reused for 1,000 calls (prices relative to base input `x`):
- No cache: 1,000 × 10,000 × x = **10M·x**
- With cache: 1 write (10,000 × 1.25x) + 999 reads (10,000 × 0.1x) ≈ 12,500x + 999,000x ≈ **1.01M·x**, about **90% cheaper**

The calculator below reproduces this exact example in its selftest.

## 4. Watch usage
```python
u = resp.usage
print(u.input_tokens, u.output_tokens,
      u.cache_creation_input_tokens, u.cache_read_input_tokens)
```
Log this on every call and track cost per feature and per user.

## 5. Rate limits & spend controls
- Per org/workspace: **RPM** (requests/min), **ITPM** (input tokens/min), **OTPM** (output tokens/min). Cached reads usually don't count toward ITPM, which is another reason to cache.
- **Set spend limits per workspace** in the Console. With a small budget (like $4), set the limit to that amount so a bug can't overspend.

---

## 6. The project: Cost Calculator

📁 [cost-calculator/calc.py](cost-calculator/calc.py): one file (~100 lines), no API.

**What it does:** you enter model, number of calls, shared prefix tokens, new input and output per call, and web searches. It shows the total cost, cost per call, **share of your budget**, and a table comparing all three models with/without caching and batches.

### Setup
```bash
# once per computer: install uv (see ch 06 README §9 for Windows)
curl -LsSf https://astral.sh/uv/install.sh | sh

cd 16-cost-and-token-management/cost-calculator
uv sync                                  # installs streamlit only
```
No API key is needed.

### Ways to run
| Goal | Command |
|---|---|
| Calculator page | `uv run streamlit run calc.py`, then open http://localhost:8501 |
| Check the maths (free) | `uv run python calc.py --selftest` |
| Use the formula in Python | `uv run python -c "import calc; print(calc.cost('Haiku 5.5', 1000, 6000, 200, 300, cache=True))"` |

### Presets to try
| Preset | Lesson |
|---|---|
| Support bot, 6K-token policy, 1,000 chats | toggle caching on/off: the prefix cost collapses |
| Ch 05 research crew run | most of the cost is **web search fees**, not tokens |
| Ch 07 quiz question | a whole question costs a fraction of a cent on Haiku |
| Classify 80,000 reviews overnight | Batches halves it; compare Haiku vs Opus |

---

## 7. Real-world use cases
| Situation | Lever |
|---|---|
| Chat over the same long handbook | caching |
| Monthly re-labelling of the whole catalogue | Batches + Haiku |
| Agent's context full of old tool outputs | trim / context editing |
| Verbose answers nobody reads | lower `max_tokens`, ask for brevity |
| Unknown cost of a new feature | calculator + `count_tokens` before launch |

## 8. Exam corner
**Traps**
- ❌ Streaming to reduce cost. ✅ Streaming only improves perceived latency.
- ❌ Batches for a waiting user. ✅ Caching (and a smaller model).
- ❌ A timestamp at the top of the system prompt. ✅ Volatile content goes after the cache breakpoint.

<details><summary><b>Q1.</b> A support bot resends a 6,000-token policy doc on every turn, costs are high, and users are waiting. First step?</summary>
Add <code>cache_control</code> right after the policy doc. Not Batches, because users are waiting.</details>

<details><summary><b>Q2.</b> Should you use streaming to reduce cost?</summary>
No. Streaming improves perceived latency, not cost.</details>

<details><summary><b>Q3.</b> Do caching and Batches discounts stack?</summary>
Yes. Cached reads inside a batch get both discounts.</details>

<details><summary><b>Q4.</b> Cache reads stay at 0 although the prompt is identical, and it's 600 tokens long. Why?</summary>
It's below the minimum cacheable prefix size, so nothing is cached and no error is raised.</details>

<details><summary><b>Q5.</b> Which is usually the most expensive part of a response: input or output tokens?</summary>
Output (about 5× the input price), so cap and shorten outputs.</details>

<details><summary><b>Q6.</b> How do you stop a runaway bug from draining the account?</summary>
Workspace spend limits, plus caps (<code>max_tokens</code>, max turns, budgets) in code.</details>

## My Notes
-
