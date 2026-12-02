# 17 — Context Engineering

**Video:** 5:17:46 → 5:27:19 · **Domain:** D6 Prompt & Context Engineering (11.0%)

> 💰 **API cost: none.** Notes only. Working examples already exist: `trim_history()` and "load only one chapter" in the [ch 07 quiz coach](../07-agent-patterns-and-frameworks/quiz-coach/coach.py), and sub-agent isolation in [ch 05](../05-multi-agent-architecture/README.md). Read the code for free.

> **In one line:** context engineering = deciding **what goes into the context window, in what order, and what gets removed**. Less, more relevant context beats more context.

---

## 1. Two failure modes
| Problem | Cause | Effect |
|---|---|---|
| **Context bloat** | every tool result stays in history and is re-sent every turn | cost ↑, latency ↑, quality ↓ |
| **Context drift** | long sessions push early goals/rules far back | the model forgets constraints and wanders off-goal |

## 2. Fixes
| # | Fix | How | Claude feature |
|---|---|---|---|
| 1 | **Prune tool outputs** | keep a short summary, drop raw dumps | context editing (clear old tool results) |
| 2 | **Compaction** | summarise older turns and continue from the summary | API compaction, `/compact`, automatic in the Agent SDK |
| 3 | **Sub-agents** | do noisy exploration in a separate context, return only the result | Agent tool / `.claude/agents` |
| 4 | **External memory** | write notes/state to files or a store, read back on demand | memory tool, files, DB |
| 5 | **Retrieval (RAG)** | fetch only the relevant chunks | your vector DB / search |
| 6 | **Restate goals** | repeat key constraints near the end of long prompts | prompt design |
| 7 | **Concise tools** | tools return summaries, not 10K-line dumps | tool design ([ch 22](../22-tool-implementation/README.md)) |

⚠️ **Exam trap:** "Keep the full history for accuracy" is usually **wrong** for long agent runs. Pruning or compaction is the intended answer.
⚠️ "Move to a bigger context window" is usually not the best fix either.

## 3. Ordering for quality + caching
```
[tools] → [system: role + rules] → [long reference docs] → [history] → [question last]
   └──────────── stable, cacheable prefix ───────────┘
```
- Long documents **at the top**, the question **at the bottom** (better quality on long inputs).
- Keep the stable part stable so caching works ([ch 16](../16-cost-and-token-management/README.md)).

## 4. RAG basics
1. Chunk documents → embed → store in a vector DB.
2. At query time: embed the question → retrieve top-k → (optionally rerank).
3. Put the chunks in `<document>` tags with source IDs → ask for an answer **with citations**.
4. Allow "not found in the documents".

```text
<documents>
  <document id="hr-12">Employees get 24 days of paid leave…</document>
  <document id="hr-31">Unused leave expires on 31 March…</document>
</documents>
Answer using only the documents above. Cite ids like [hr-12]. If the answer isn't there, say so.
```

## 5. Context editing vs compaction vs memory
| | Context editing | Compaction | Memory |
|---|---|---|---|
| What it does | **deletes** old tool results/thinking | **summarises** older turns | stores facts **outside** the window |
| Keeps meaning? | no (gone) | yes (as a summary) | yes (load on demand) |
| Best for | agents with many stale tool outputs | very long conversations | facts across sessions |

## 6. Real-world use cases
| Situation | Context fix |
|---|---|
| Coding agent full of test logs after 3 hours | prune tool outputs + compaction; tests run in a sub-agent |
| Chat over a 500-page manual | RAG top-k chunks, not the whole manual |
| Support bot that should remember the customer next week | memory with a short profile summary |
| Long prompt where the rules get ignored | restate key rules at the end; put docs first, question last |

## 7. Exam corner
<details><summary><b>Q1.</b> After 3 hours, a coding agent forgets early constraints and cost per turn keeps rising. History is full of test logs. Best fix?</summary>
Prune old tool outputs or compact the history, and push log-heavy work to sub-agents.</details>

<details><summary><b>Q2.</b> Where should a long document go relative to the question?</summary>
The document near the top, the question at the end.</details>

<details><summary><b>Q3.</b> A Q&A bot pastes a whole 2,000-page wiki into each prompt. Better design?</summary>
RAG: retrieve the few relevant chunks, tag them with ids, and require citations.</details>

<details><summary><b>Q4.</b> You need the agent to keep the gist of 200 earlier turns without resending them. Feature?</summary>
Compaction (summarise earlier context).</details>

<details><summary><b>Q5.</b> An exploration task floods the main agent's context with file reads. Pattern?</summary>
A sub-agent that explores in its own context and returns only a summary.</details>

## My Notes
-
