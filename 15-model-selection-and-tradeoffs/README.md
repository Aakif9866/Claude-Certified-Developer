# 15 — Model Selection and Tradeoffs

**Video:** 5:07:17 → 5:13:56 · **Domain:** D5 Model Selection & Optimization (16.8%)

> 💰 **API cost: none.** Notes only. Compare model costs for your own workload with the [ch 16 cost calculator](../16-cost-and-token-management/cost-calculator/) ($0, pure maths).

> **In one line:** pick the **smallest model that passes your evals**, add effort/thinking before jumping a tier, then cut cost with caching, batches and tight token budgets.

---

## 1. The three tiers
| Tier | Price (in / out per 1M tokens) | Pick it when | Typical jobs |
|---|---|---|---|
| **Haiku 5.5** | $0.10 / $0.50 | lowest latency + cost, high volume | classification, routing, extraction, moderation, sub-agent grunt work, real-time chat |
| **Sonnet 5.5** | $2 / $10 | best balance, **the usual starting point** | most apps, coding, agents, RAG answers, support |
| **Opus 5.5** | $4 / $20 | hardest reasoning, long agentic tasks, quality over cost | complex multi-step agents, deep analysis, difficult code, orchestrator |

IDs: `claude-haiku-5-5`, `claude-sonnet-5-5`, `claude-opus-5-5` (Dec 2026, prices as listed then). IDs change between releases, so check the docs.

## 2. Decision flow
```
Simple + high volume + needs speed? ── yes ─▶ Haiku
        │ no
Sonnet passes evals? ── yes ─▶ Sonnet
        │ no
Sonnet + higher effort / thinking passes? ── yes ─▶ Sonnet + thinking
        │ no
Opus
```

## 3. Patterns
- **Cheap model routes, strong model solves:** a Haiku classifier sends hard cases to Sonnet/Opus.
- **Multi-agent:** Opus/Sonnet orchestrates, Haiku workers run in parallel ([ch 05](../05-multi-agent-architecture/README.md) runs everything on Haiku for cost).
- **Raise effort before jumping a tier.** It's often cheaper than upgrading the model.
- **Decide with evals on your own data**, not vibes or public benchmarks.
- **Fallback model** for availability: if one model returns 529, retry on another.

## 4. Trade-off axes
| Axis | Haiku | Sonnet | Opus |
|---|---|---|---|
| Cost | $ | $$ | $$$ |
| Latency | fastest | medium | slowest |
| Reasoning depth | basic | strong | strongest |

## 5. Real-world use cases
| Workload | Model choice |
|---|---|
| Tag 1M product reviews overnight | Haiku + Batches |
| Customer support chat | Sonnet (Haiku if evals pass), cached policy prompt |
| Live autocomplete / typeahead | Haiku (latency) |
| Migrate a large legacy codebase | Opus orchestrator + Sonnet/Haiku workers |
| Moderation screen before every reply | Haiku |
| Legal contract risk analysis | Sonnet with thinking → Opus if evals demand |

## 6. Exam corner
**Traps**
- ❌ "Always use the most capable model to be safe." ✅ The smallest model that passes evals.
- ❌ "Quality is low, so switch to Opus." ✅ Better prompt/context or more effort first, then measure.
- ❌ "Choose by public benchmark scores." ✅ Evaluate on your own data.

<details><summary><b>Q1.</b> High-volume ticket triage into 8 fixed labels, under 1 second, cost matters. Design?</summary>
Haiku with structured output whose schema has an <code>enum</code> of the 8 labels (classic answer: a forced tool with an enum).</details>

<details><summary><b>Q2.</b> Sonnet is slightly below the quality bar on a reasoning task. Cheapest next step?</summary>
Raise effort / enable thinking on Sonnet and re-run the evals before moving to Opus.</details>

<details><summary><b>Q3.</b> An agent system must be cheap but handle complex planning. Model mix?</summary>
A strong orchestrator (Sonnet/Opus) with Haiku workers for the parallel sub-tasks.</details>

<details><summary><b>Q4.</b> How should a team decide between Haiku and Sonnet for their support bot?</summary>
Run both on an eval set of real tickets and pick the cheapest that passes the quality bar.</details>

<details><summary><b>Q5.</b> Users need the first words in under 300 ms. Two levers?</summary>
A fast model (Haiku) and streaming (plus prompt caching for a faster time to first token).</details>

## My Notes
-
