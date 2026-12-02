# 14 — LLM Fundamentals

**Video:** 4:42:14 → 5:07:17 (~25 min) · **Domain:** D5 Model Selection & Optimization (**16.8%**)

> 💰 **API cost: none.** Notes only. Want to count tokens yourself? The `count_tokens` endpoint is **free** (see the [ch 08 API Lab](../08-claude-api-mechanics/api-lab/) Count tokens tab). To estimate costs, use the [ch 16 calculator](../16-cost-and-token-management/cost-calculator/) ($0).

> **In one line:** models read and write **tokens**, everything must fit in the **context window**, output costs more than input, the model remembers nothing between calls, and it can be confidently wrong, so ground and verify.

---

## 1. Tokens
- A token ≈ **¾ of an English word** (~4 characters). 1,000 tokens ≈ 750 words.
- You pay for **input + output** tokens. **Output costs about 5× input** (e.g. Haiku 5.5: $0.10 in / $0.50 out per million).
- Count before sending: `client.messages.count_tokens(...)` (free).
- Images cost tokens too (≈ width × height / 750). Thinking is billed as output.

## 2. Context window
- **Input + output must fit** in the window (current models: up to 1M tokens).
- **More context ≠ better.** Irrelevant content lowers quality, raises cost and adds latency.
- `max_tokens` caps **output only**. Too low and you get `stop_reason: max_tokens` with a truncated answer.

## 3. How generation works (just enough)
- The model predicts the next token, one at a time (autoregressive).
- **No memory between calls.** The API is stateless, so you resend the history.
- It has a **training cutoff**. For fresh facts, use retrieval or web search tools.

## 4. Controlling output
| Control | What it does | Status on the current API |
|---|---|---|
| `max_tokens` | hard cap on output length | ✅ required |
| `stop_sequences` | stop when a string appears | ✅ |
| `output_config.effort` | how much the model thinks/works (`low` → `max`) | ✅ the main quality/cost dial |
| `thinking: {type: "adaptive"}` | lets the model reason before answering | ✅ on by default on current models |
| `output_config.format` | force a JSON schema (structured outputs) | ✅ |
| `temperature` / `top_p` / `top_k` | randomness of sampling | ⚠️ **rejected (400)** on API version 2026-10-21 |

**Exam background on sampling** (still asked in older-style questions):
- `temperature` 0–1: low means focused and consistent, high means varied. Typical advice: 0–0.3 for extraction, higher for brainstorming.
- Change **temperature OR top_p**, not both.
- ⚠️ **Temperature 0 is NOT fully deterministic.** Never build logic that assumes identical outputs. Validate instead.

## 5. Hallucination
The model can produce fluent, confident, wrong output.
| Mitigation | How |
|---|---|
| Ground it | RAG: give it the source text |
| Make it show sources | ask for quotes / citations |
| Give it an exit | "If it's not in the documents, say you don't know" |
| Verify | numbers with code, code with tests, facts with citations |

## 6. Prompting ladder
zero-shot → few-shot (examples) → chain-of-thought / thinking.
Climb only when evals show you need to.

## 7. Real-world use cases
| Situation | Fundamental at play |
|---|---|
| Summary cut off mid-sentence | `max_tokens` too low |
| Chatbot "forgot" what the user said | stateless API: history not resent or trimmed too hard |
| Wrong answer about last week's news | training cutoff → add web search / retrieval |
| Bill higher than expected | long outputs (5× price) or a huge context |
| Same prompt, different answers | sampling isn't deterministic: validate, don't compare strings |

## 8. Exam corner
**Traps**
- ❌ "temperature=0 guarantees identical outputs." ✅ It doesn't.
- ❌ "`max_tokens` limits the input." ✅ It caps output only.
- ❌ "A bigger context window fixes quality." ✅ Usually less, more relevant context does.
- ❌ "The model remembers earlier calls." ✅ Stateless.

<details><summary><b>Q1.</b> Does <code>temperature=0</code> guarantee identical outputs?</summary>
No. Outputs can still vary, so validate.</details>

<details><summary><b>Q2.</b> Does <code>max_tokens</code> limit the input size?</summary>
No. It caps output only. Input + output must fit the context window.</details>

<details><summary><b>Q3.</b> Roughly how many tokens are 3,000 English words?</summary>
About 4,000 (a token is ~¾ of a word).</details>

<details><summary><b>Q4.</b> The model confidently cites a policy that doesn't exist. Best mitigation?</summary>
Ground it in the real policy text (RAG), require quotes or citations, and allow "I don't know".</details>

<details><summary><b>Q5.</b> Which costs more per token, input or output?</summary>
Output (about 5× input on current models).</details>

<details><summary><b>Q6.</b> How do you check a prompt's size without paying?</summary>
<code>POST /v1/messages/count_tokens</code>. It's free.</details>

## My Notes
-
