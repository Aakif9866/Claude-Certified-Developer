# 09 — Software Engineering Foundations

**Video:** 2:16:28 → 2:24:36 · **Domain:** D2 Applications & Integration (33.1%)

> 💰 **API cost: none.** Notes only. The async sample is optional (~$0.0005 on Haiku).

> **In one line:** Claude apps are normal software: REST + JSON, async for speed, the official SDK, prompts in version control, and requirements turned into API choices.

---

## 1. REST + JSON basics
| Concept | Plain meaning | Claude example |
|---|---|---|
| HTTP status codes | 2xx ok, 4xx **your** fault, 5xx **their** fault | 400 bad request, 429 rate limit, 529 overloaded |
| Headers | metadata on each request | `x-api-key`, `anthropic-version` |
| **Idempotency** | retrying must not apply a change twice | use idempotency keys for writes (payments, emails) |
| **Pagination** | list endpoints return pages | `limit`, `after_id` / cursors (Models API, Batches list) |
| **Schema validation** | check data at the boundaries | Pydantic / Zod / JSON Schema on model outputs |

## 2. Async & concurrency
Run independent calls in parallel, and respect rate limits with a semaphore:
```python
import asyncio, anthropic
client = anthropic.AsyncAnthropic()
sem = asyncio.Semaphore(5)                       # cap concurrency → avoids 429s

async def classify(text):
    async with sem:
        r = await client.messages.create(model="claude-haiku-5-5", max_tokens=50,
            messages=[{"role": "user", "content": f"Sentiment (pos/neg/neu), one word: {text}"}])
        return next(b.text for b in r.content if b.type == "text")

async def main(texts):
    return await asyncio.gather(*(classify(t) for t in texts))

print(asyncio.run(main(["Loved it", "Terrible", "Meh"])))
```
TypeScript equivalent: `Promise.all` + a concurrency limiter.

| | Async (parallel calls) | Batches API |
|---|---|---|
| Speed | real-time, seconds | minutes to 24 h |
| Price | full price | **50% off** |
| Use when | a user is waiting | offline bulk work |

## 3. SDKs
Official SDKs: **Python, TypeScript, Java, Go, Ruby, C#, PHP**. They give you:
- auth from environment variables
- typed request/response models
- **automatic retries** (429/5xx/connection errors, 2 by default)
- streaming helpers, pagination, typed errors

Prefer the official SDK over raw HTTP unless you have a reason not to (e.g. a language with no SDK).

## 4. Version control & code review for AI apps
- **Prompts and tool schemas are code**: commit, review and test them.
- Keep prompts in files or config, not scattered string literals.
- Run **evals in CI** whenever a prompt or model changes.
- Pin the model ID in config and upgrade on purpose (see [ch 11](../11-configuration-management/README.md)).

## 5. Requirements → design
| Requirement type | Example | API feature it maps to |
|---|---|---|
| Functional | "summarise tickets", "extract invoice fields" | prompt + structured outputs |
| Latency | "reply in under 2 s" | streaming, Haiku, parallel calls |
| Cost | "under $500/month" | caching, Batches, smaller model ([ch 16 calculator](../16-cost-and-token-management/cost-calculator/)) |
| Privacy | "no PII leaves the EU" | PII redaction, cloud region (Bedrock/Vertex) |
| Scale | "10K requests/hour" | rate limits, concurrency caps, queues |

## 6. Real-world use cases
| Scenario | Engineering choice |
|---|---|
| Classify 500 docs while a user watches | async + semaphore |
| Nightly classification of 80K reviews | Batches API |
| Charge a card after Claude approves a refund | idempotency key on the payment call |
| Prompt changed and accuracy dropped | prompts in git + evals in CI catch it |

## 7. Exam corner
**Traps**
- ❌ Batches for an on-screen request. ✅ Async with a concurrency cap.
- ❌ Unlimited `asyncio.gather` over 10K items. ✅ A semaphore, to avoid 429s.
- ❌ Raw HTTP with your own retry code. ✅ The SDK already retries.

<details><summary><b>Q1.</b> You must summarise 500 docs for a user who is waiting on screen. Async or Batches?</summary>
Async with a concurrency cap. The user is waiting, so Batches (up to 24 h) is wrong.</details>

<details><summary><b>Q2.</b> Your parallel calls start failing with 429. Simplest fix?</summary>
Limit concurrency (a semaphore) and rely on the SDK's backoff retries.</details>

<details><summary><b>Q3.</b> A retry sent a customer two refund emails. What was missing?</summary>
Idempotency: an idempotency key (or a dedupe check) on the side-effecting action.</details>

<details><summary><b>Q4.</b> Where should prompts live in a production codebase?</summary>
In version-controlled files/config, reviewed like code, with evals run in CI.</details>

<details><summary><b>Q5.</b> A requirement says "results within 1 second". Which API features?</summary>
Streaming, a fast model (Haiku), short outputs, and parallel calls where possible.</details>

## My Notes
-
