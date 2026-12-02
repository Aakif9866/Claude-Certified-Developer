# 08 — Claude API Mechanics

**Video:** 1:48:16 → 2:16:28 (~28 min) · **Domain:** D2 Applications & Integration (**33.1%**, the biggest)

> 💰 **API cost: this chapter's project calls Claude.** Most tabs cost **< $0.001 per click**; the caching tab is about **$0.01** (three 40K-token calls). The Errors tab is effectively free. Run each tab once, not repeatedly.

> **In one line:** know the Messages API cold: the request fields, the content blocks, what `stop_reason` tells you, how streaming events arrive, how caching and batches save money, and which errors to retry. Every fact below was checked against the live API in the [API Lab](api-lab/).

> ⚠️ **Updated for the current API.** The SDK now sends `anthropic-version: 2026-10-21`. On that version, `temperature`/`top_p`/`top_k` are **rejected (400)**. Current models (Haiku 5.5, Sonnet 5.5, Opus 5.5…) use **adaptive thinking + `effort`**, and `budget_tokens` is rejected. We proved it in the lab. Older exam material may still show the old style, so know both.

---

## 1. Messages API basics
- `POST /v1/messages`. Headers: `x-api-key`, `anthropic-version` (the SDK sets it for you), `content-type: application/json`.
- **Required:** `model`, `max_tokens`, `messages`.
- **Common optional:** `system`, `stop_sequences`, `tools`, `tool_choice`, `stream`, `thinking`, `output_config` (`effort`, `format` for structured output), `metadata`.
- **Stateless:** you resend the full conversation on every call.
- `system` is a **top-level parameter**, not a message role. Message roles are `user` and `assistant`, and they alternate.
- `content` is a string or an array of blocks: `text`, `image`, `document`, `tool_use`, `tool_result`, `thinking`.
- **Response:** `id`, `content[]`, `stop_reason`, `stop_sequence`, `usage` (`input_tokens`, `output_tokens`, `cache_creation_input_tokens`, `cache_read_input_tokens`).

## 2. stop_reason: your code branches on it every time
| stop_reason | Meaning | What to do |
|---|---|---|
| `end_turn` | Finished naturally | Show the answer |
| `max_tokens` | Hit **your** cap, so the output is **cut off** | Raise the cap or continue. Never parse it as complete JSON |
| `stop_sequence` | Hit one of your stop sequences | Read `resp.stop_sequence` to see which |
| `tool_use` | Wants a tool run | Run it, send a `tool_result`, call again |
| `pause_turn` | A long server-tool turn paused | Send the response back as is to continue |
| `refusal` | Declined for safety | Handle it gracefully, don't retry blindly. `stop_details` explains why |

## 3. Streaming (SSE)
`stream: true` gives you Server-Sent Events. Use it for chat UIs (the reply feels faster) and long outputs (avoids HTTP timeouts).

Real event order captured in the lab (text first, then a tool call):
```
message_start
content_block_start (text)      → text_delta ×4       → content_block_stop
content_block_start (tool_use)  → input_json_delta ×4 → content_block_stop
message_delta   (stop_reason=tool_use, final output_tokens)
message_stop
```
- Delta types: `text_delta`, `input_json_delta` (tool args as **partial JSON**: `''` → `'{"city"'` → `'{"city": "Delh'` → `'{"city": "Delhi"}'`; buffer, then parse at `content_block_stop`), `thinking_delta`.
- An `error` event (e.g. `overloaded_error`) can arrive **mid-stream after a 200**. Handle it.
- The SDK helper `stream.get_final_message()` gives you the assembled message.

## 4. Vision & documents
- `image` block: source `base64` (+ `media_type`) or `url`. JPEG, PNG, GIF, WebP. Put images **before** the question.
- PDFs: a `document` block (base64, URL or Files API `file_id`). Claude reads both the text and the page images.
- **Files API:** upload once, reference by `file_id` in many calls.
- Image tokens ≈ width × height / 750. Resize large images. (Lab: a 1400×900 screenshot cost ~1,500 input tokens.)

## 5. Thinking (current API)
- **Adaptive thinking:** `thinking: {type: "adaptive"}` + `output_config: {effort: "low" | "medium" | "high" | "xhigh" | "max"}`. The model decides **whether** and **how much** to think. In the lab an easy puzzle at `medium` produced **no** thinking block, while a harder one at `high` did.
- `display: "summarized"` returns a readable summary. The default on current models is `"omitted"` (empty thinking text, but still billed).
- **Old style** `thinking: {type: "enabled", budget_tokens: N}` (with N ≥ 1024 and N < max_tokens) only works on older models. On Haiku 5.5 it returns **400**: *"thinking.type.enabled is not supported for this model. Use thinking.type.adaptive and output_config.effort"*.
- In tool loops, **pass thinking blocks back unchanged**.
- Thinking is billed as output tokens. Use it for multi-step reasoning, maths, complex code and planning. Use low effort for simple classification and extraction.

## 6. Prompt caching
- Mark the end of a stable prefix with `cache_control: {type: "ephemeral"}`.
- Cache order: **tools → system → messages**. Any change *before* the breakpoint breaks the cache.
- Up to **4 breakpoints**. TTL **5 min** (refreshed on hit), optional **1 h**.
- Pricing: write ≈ **1.25×** (5 min) / **2×** (1 h). Read ≈ **0.1×** (a 90% saving).
- There is a **minimum prefix size** (model-dependent, roughly 1K–4K tokens). Below it nothing is cached and **no error** is raised.
- Verify with `usage.cache_read_input_tokens > 0`.

**Measured in the lab** (prefix = all 24 course READMEs):
| Call | cache write | cache read |
|---|---|---|
| 1 · first time | **40,272** | 0 |
| 2 · same prefix | 0 | **40,272** |
| 3 · `Current time: …` added at the start | **40,293** | 0 ← broken |

## 7. Message Batches API
- Async bulk work: **50% cheaper**, ≤ **100,000 requests / 256 MB** per batch, most finish in < 1 h, max **24 h**.
- Each request has a `custom_id`. Results come back **unordered**, so match them by `custom_id`.
- Results stay downloadable for **29 days**. Each one is `succeeded` / `errored` / `canceled` / `expired`.
- Use it for nightly evals, bulk classification and backfills. **Never for anything a user is waiting on.** Caching discounts stack with it.
- (Lab: 5 reviews took ~1–2 min. One came back "Neutral" even though we asked for positive/negative/mixed. In production, use structured output with an `enum`.)

## 8. Errors & retries
| Code | Type | Retry? |
|---|---|---|
| 400 | invalid_request_error | No, fix the request |
| 401 / 403 | authentication / permission | No |
| 404 | not_found (often a wrong model ID) | No |
| 413 | request_too_large | No, shrink the input |
| 429 | rate_limit_error | **Yes**, honour `retry-after` |
| 500 | api_error | **Yes**, backoff |
| 529 | overloaded_error | **Yes**, backoff + fallback model |
| (no response) | connection error / timeout | **Yes**, backoff |

- Exponential backoff + jitter, with capped attempts. The SDKs retry 429/5xx/connection errors **automatically (default 2)**. Configure with `max_retries`.
- Catch errors **most specific first** (`NotFoundError` → `AuthenticationError` → `BadRequestError` → `RateLimitError` → `APIStatusError` → `APIConnectionError`).
- Rate limits per org/workspace: **RPM, ITPM, OTPM**. Cached reads usually don't count toward ITPM.
- `POST /v1/messages/count_tokens`: count before sending (free).

## 9. Where Claude runs
Claude API (direct), **Amazon Bedrock**, **Google Vertex AI**, **Microsoft Foundry**. Same models, but auth, model-ID format, regions and feature timing differ.
- Use a cloud platform for existing billing/IAM/VPC/data residency.
- Use the direct API to get the newest features first.

---

## 10. 🎯 Exam corner

### Common traps
- ❌ Parse JSON from a `max_tokens` response. ✅ It's truncated. Check `stop_reason` first.
- ❌ Put `Current time: {now}` at the top of the system prompt. ✅ It breaks the cache every call. Put volatile content **after** the breakpoint.
- ❌ Use Batches for a chat feature. ✅ Batches are asynchronous (minutes to 24 h). Use them only for offline work.
- ❌ Assume batch results come back in order. ✅ Match by `custom_id`.
- ❌ Retry a 400. ✅ Fix the request. Retry only 429/5xx/529/connection errors.
- ❌ Parse a streamed tool's `input_json_delta` chunk by chunk. ✅ Buffer until `content_block_stop`.
- ❌ `budget_tokens` on a current model. ✅ Adaptive thinking + `effort`.

### Practice questions
<details><summary><b>Q1.</b> Thinking with <code>budget_tokens: 2000</code> and <code>max_tokens: 1500</code> returns 400 on an older model. Why? And on Haiku 5.5?</summary>
On older models <code>budget_tokens</code> must be lower than <code>max_tokens</code>. On Haiku 5.5 (and other current models) <code>type: "enabled"</code> is rejected entirely: use <code>type: "adaptive"</code> + <code>effort</code>.</details>

<details><summary><b>Q2.</b> <code>cache_read_input_tokens</code> is always 0 and the system prompt starts with <code>Current time: {now}</code>. Why?</summary>
The timestamp changes the prefix on every request, so the cache never matches. Move it after the cached block.</details>

<details><summary><b>Q3.</b> 80,000 reviews to classify overnight, as cheaply as possible?</summary>
Batches API + Haiku (+ structured output with an enum), with results matched by <code>custom_id</code>.</details>

<details><summary><b>Q4.</b> Your caching code runs, no errors, but cache reads are always 0 and the prefix is ~600 tokens. Why?</summary>
The prefix is below the model's minimum cacheable size. Nothing is cached and no error is raised.</details>

<details><summary><b>Q5.</b> A chat UI feels slow even though total generation time is fine. Fix?</summary>
Stream the response (<code>stream: true</code>) so text appears as it's generated.</details>

<details><summary><b>Q6.</b> You get a 404 right after switching models. Most likely cause?</summary>
A wrong or misspelled model ID (or one not available on that platform/region). Don't retry; fix the ID.</details>

<details><summary><b>Q7.</b> Your app gets intermittent 529 errors at peak times. What do you do?</summary>
Retry with exponential backoff + jitter (the SDK does 2 by default), and consider a fallback model.</details>

<details><summary><b>Q8.</b> How do you estimate the cost of a long prompt before sending it?</summary>
<code>POST /v1/messages/count_tokens</code>. It's free and returns <code>input_tokens</code> (it matched real usage exactly in the lab).</details>

---

## 11. The project: API Lab

📁 [api-lab/](api-lab/)

One tab per mechanic. Every button makes a **real** call so you see the true request and response.

➡️ Setup and every way to run it: **[§14 Setup from scratch](#14-setup-from-scratch)** and **[§15 Ways to run](#15-ways-to-run-the-project)**.

| Tab | What you'll see |
|---|---|
| Stop reasons | 4 calls built to end in `end_turn`, `max_tokens`, `stop_sequence` (`"1 2 3 4 5 6 "`, stopped at "7"), `tool_use` |
| Streaming | the raw SSE events live, colour-coded, with the tool JSON building up |
| Prompt caching | write 40K → read 40K → broken by a timestamp |
| Batches | submit 5 reviews, check status, results matched by `custom_id` |
| Count tokens | `count_tokens` vs real `usage.input_tokens` (identical) |
| Thinking | adaptive thinking at low/medium/high, the summary, and the `budget_tokens` 400 |
| Errors & retries | real 404, 400, 401 and a connection error, caught most-specific-first |
| Vision / PDF | upload any image or PDF and ask about it |

## 12. Code walkthrough: [lab.py](api-lab/lab.py)
- [lab.py:42](api-lab/lab.py#L42) `stop_reasons()`: each case is just different params. `max_tokens=30` forces a cut-off, and `stop_sequences=["7"]` stops the counting.
- [lab.py:67](api-lab/lab.py#L67) `streaming()`: `for ev in stream` gives the raw events. `input_json_delta` chunks are concatenated, and [line 90](api-lab/lab.py#L90) reports each event live to the UI.
- [lab.py:109](api-lab/lab.py#L109) the **one line** that turns caching on: `cache_control` on the last stable system block. Call 3 changes text *before* it, which breaks the cache.
- [lab.py:132](api-lab/lab.py#L132) `batch_submit()`: each request has a `custom_id` + normal `params`. [Line 147](api-lab/lab.py#L147) collects results into a dict keyed by `custom_id`, because the order isn't guaranteed.
- [lab.py:157](api-lab/lab.py#L157) `count_tokens` is a separate free endpoint.
- [lab.py:170](api-lab/lab.py#L170) the current thinking style. [Line 173](api-lab/lab.py#L173) tries the old `budget_tokens` style on purpose and catches the 400.
- [lab.py:204-214](api-lab/lab.py#L204-L214) the typed exception chain, most specific first, each with its retry decision.
- [lab.py:221](api-lab/lab.py#L221) `vision()`: `image` vs `document` block, placed **before** the text question.

## 13. Cost (measured, Haiku 5.5)
A full `lab.py` run (all demos except batches) costs about **$0.01**, almost all of it the two 40K-token cache writes. Every other tab costs well under $0.001 per click.

---

## 14. Setup from scratch
**Step 1 · Install uv** (one time per computer)
```bash
# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
# Windows (PowerShell)
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```
Reopen the terminal and check with `uv --version`.

**Step 2 · Get an API key** at **console.anthropic.com**: API Keys, Create key, and add a little credit under Billing. (The Batches tab also needs your key to have Batches access, which standard keys do.)

**Step 3 · Install the project**
```bash
cd "08-claude-api-mechanics/api-lab"
uv sync                     # installs anthropic, streamlit, python-dotenv into .venv
cp .env.example .env        # Windows: copy .env.example .env
```
Put your key in `.env`: `ANTHROPIC_API_KEY=sk-ant-...`

**Notes**
- The caching tab reads every chapter README from the course root, so keep the folder layout (`api-lab/../../NN-*/README.md`).
- The Errors tab intentionally uses a fake key and a dead address. Those calls never reach Anthropic and cost nothing.

**What's in the folder**
| File | Purpose |
|---|---|
| `lab.py` | one function per mechanic. Each returns plain dicts (request, response, lesson) |
| `app.py`, `klyro.py` | Streamlit UI (8 tabs) and styling |

## 15. Ways to run the project
| Goal | Command | Cost |
|---|---|---|
| Full lab UI | `uv run streamlit run app.py`, then open http://localhost:8501 | per click, see below |
| Every demo in the terminal (except batches) | `uv run python lab.py` | ~$0.01 |
| Batch demo, polling until done (~1–2 min) | `uv run python lab.py batch` | < $0.001 |
| One demo only | `uv run python -c "import lab, json; print(json.dumps(lab.stop_reasons(), indent=2))"` | < $0.001 |
| Streaming events only | `uv run python -c "import lab; lab.streaming()"` | < $0.001 |
| Thinking at a chosen effort | `uv run python -c "import lab; print(lab.thinking('low'))"` | < $0.001 |
| Token count of any text | `uv run python -c "import lab; print(lab.count_tokens('hello world'))"` | < $0.001 |

**Cost per click in the UI:** caching ~$0.01 (three 40K-token calls), everything else well under $0.001.

**Suggested study order (about 15 minutes):** Stop reasons → Streaming → Count tokens → Errors → Thinking (try low vs high) → Caching → Vision → Batches (submit first, check at the end).

**Experiments worth trying**
| Try | Where | What you'll learn |
|---|---|---|
| Move the timestamp to the **user message** in call 3 | `lab.caching()` | the cache survives: volatile content goes after the breakpoint |
| Cut `course_notes()` to 500 characters | `lab.caching()` | below the minimum, nothing is cached and no error is raised |
| `max_tokens=30` on a JSON request | any demo | the JSON is truncated, so you must check `stop_reason` |
| Upload a huge photo vs a resized one | Vision tab | image token cost grows with pixels |
| `effort` low vs high on the same puzzle | Thinking tab | thinking appears or disappears; output tokens change |

## 16. Troubleshooting
| Symptom | Fix |
|---|---|
| `AuthenticationError` on every tab | Key missing or wrong in `.env` |
| Batch stuck in `in_progress` | Normal for a few minutes (up to 24 h worst case). Click "Check status" later |
| `cache_read_input_tokens` is 0 on call 2 | More than 5 minutes between calls (TTL expired), or the README files changed in between |
| Vision says the file type isn't supported | Use PNG/JPG/GIF/WebP or PDF |
| Browser WebSocket error | Hard-refresh the tab or try Incognito |

## 17. More use cases for each mechanic
| Mechanic | Real-world use |
|---|---|
| **stop_reason handling** | every production integration: detect truncation, tool calls, refusals |
| **Streaming** | chat UIs, live code generation, voice assistants (start speaking sooner) |
| **Prompt caching** | chat over a long document or codebase, agents with big stable system prompts and tool lists, many questions about the same PDF, few-shot prompts with many examples |
| **Batches** | nightly evals, classifying a backlog of tickets/reviews, generating product descriptions for a whole catalogue, embedding/labeling datasets |
| **count_tokens** | refuse or trim oversized uploads, show a cost estimate before running, route long inputs to another flow |
| **Thinking** | maths, planning, tricky debugging, multi-step policy decisions. Keep it low for extraction or classification |
| **Errors & retries** | resilient backends: backoff on 429/529, fallback model, alerting on 4xx |
| **Vision / PDF** | invoice and receipt extraction, chart reading, screenshot QA, contract review |

## 18. Exam corner, part 2 (deeper)
**More facts that get tested**
| Topic | Remember |
|---|---|
| Cache TTL | default 5 min (refreshed on each hit). Use `"ttl": "1h"` for longer gaps; the write costs ~2× |
| Breakpoints | max **4** `cache_control` markers per request. Order is always tools → system → messages |
| Caching + batches | discounts **stack** (cache read ~0.1× on top of the 50% batch price) |
| `count_tokens` | counts everything: system, tools, images, documents |
| Rate-limit headers | responses carry `anthropic-ratelimit-*` headers and `retry-after` on 429 |
| `max_tokens` | a hard cap the model isn't aware of. It can cut mid-sentence or mid-JSON |
| Prefill | assistant-message prefill is **rejected** on current models. Use structured outputs or system instructions |
| Structured outputs | `output_config.format` (JSON schema) or `strict: true` tools, so the reply always matches the schema |
| Refusal | `stop_reason: "refusal"` + `stop_details` (category, explanation). Don't blindly retry |
| Files API | upload once, reuse a `file_id` across many requests (PDFs, images) |
| Citations | `citations: {enabled: true}` on document blocks returns exact quoted spans |
| Platforms | Bedrock model IDs get an `anthropic.` prefix. Vertex uses GCP auth (no Anthropic key). Feature timing can differ |

**Extra scenario questions**
<details><summary><b>Q9.</b> Users ask many questions about the same 200-page PDF within minutes. Cheapest setup?</summary>
Put the PDF in the system/first message with <code>cache_control</code>, and ask each question after the breakpoint. Use the Files API to avoid re-uploading.</details>

<details><summary><b>Q10.</b> You stream a tool call and parse each <code>input_json_delta</code> immediately. It crashes. Why?</summary>
Each delta is a partial JSON fragment. Concatenate until <code>content_block_stop</code>, then parse.</details>

<details><summary><b>Q11.</b> A batch result list is in a different order from your requests. Bug?</summary>
No. Results are unordered by design. Match them by <code>custom_id</code>.</details>

<details><summary><b>Q12.</b> Users come back every 30 minutes to the same long system prompt, and cache reads are 0. Fix?</summary>
The 5-minute TTL expires between visits. Use the 1-hour TTL (<code>"ttl": "1h"</code>) if the reuse justifies the higher write cost.</details>

<details><summary><b>Q13.</b> You must guarantee the reply is valid JSON with fields <code>label</code> and <code>confidence</code>. Best approach on a current model?</summary>
Structured outputs with a JSON schema (<code>output_config.format</code>). Still check <code>stop_reason</code> isn't <code>max_tokens</code>.</details>

<details><summary><b>Q14.</b> Your company already runs everything on AWS with strict IAM and data residency rules. Where should you call Claude?</summary>
Amazon Bedrock: same models, AWS auth/billing/regions. The direct API gets new features first, though.</details>

## My Notes
-
