# 04 — Workflow Architecture

**Video:** 0:15:15 → 0:17:26 · **Domain:** D1 Agents & Workflows (14.7%)

> 💰 **API cost: none.** Notes only. The small code sample is optional (~$0.001 on Haiku). Chapter 07's [quiz coach](../07-agent-patterns-and-frameworks/quiz-coach/) already shows evaluator-optimiser running for real.

> **In one line:** in a workflow **your code** sets the path. Learn the five patterns and when to pick each one; these questions are easy marks.

---

## The 5 patterns at a glance
| Pattern | Shape | Pick it when |
|---|---|---|
| **Prompt chaining** | A → check → B → check → C | the task splits into fixed steps |
| **Routing** | classify → one of N handlers | categories need different handling |
| **Parallelisation** | many calls at once → combine | independent sub-tasks, or you want a vote |
| **Orchestrator–workers** | lead model invents sub-tasks → workers | sub-tasks unknown until runtime |
| **Evaluator–optimiser** | generate → critique → refine (capped) | clear quality criteria, iterating helps |

(From Anthropic's *Building Effective Agents*.)

## 1. Prompt chaining
Step 1's output feeds step 2. Put **code gates** (checks) between steps.
```
draft outline ─▶ [code: has 5 sections?] ─▶ write article ─▶ [code: length ok?] ─▶ done
```
Use when the task splits cleanly into fixed sequential steps.

## 2. Routing
Classify the input, then send it to a specialised prompt or model.
```
ticket ─▶ Haiku classifier ─┬─▶ billing prompt
                            ├─▶ tech-support prompt (Sonnet)
                            └─▶ refund prompt
```
A cheap model routes, a strong model solves.

## 3. Parallelisation
- **Sectioning:** split into independent subtasks and run them at the same time (e.g. one call answers while another screens for policy).
- **Voting:** run the same task N times and aggregate (e.g. 3 reviewers flag a vulnerability, majority wins).

## 4. Orchestrator–workers
A lead model **decides the subtasks at runtime**, delegates them to workers, then combines the results.
*Difference from parallelisation:* there the subtasks are fixed in code. Here the model picks them. (See [ch 05](../05-multi-agent-architecture/README.md).)

## 5. Evaluator–optimiser
One call generates, another critiques it against criteria, and you loop until it passes (**with a cap**).
Use for translation, code review, or writing to a rubric.

## Minimal chaining code (optional, ~$0.001)
```python
import anthropic
c = anthropic.Anthropic()

def ask(prompt, model="claude-haiku-5-5"):
    r = c.messages.create(model=model, max_tokens=800,
                          messages=[{"role": "user", "content": prompt}])
    return next(b.text for b in r.content if b.type == "text")   # skip thinking blocks

outline = ask("Outline a blog post on prompt caching, 5 bullet points.")
assert outline.count("\n") >= 4, "gate failed: outline too short"   # code gate
post = ask(f"Write the post from this outline:\n{outline}")
```

## Real-world use cases
| Business task | Pattern |
|---|---|
| Invoice: extract → validate in code → email summary | Chaining |
| Support inbox: billing / tech / refund handlers | Routing |
| Moderation check running alongside the answer | Parallel (sectioning) |
| 3 independent security reviews, majority wins | Parallel (voting) |
| Change a feature across files you haven't found yet | Orchestrator–workers |
| Marketing copy written to a brand rubric | Evaluator–optimiser |

## Exam corner
**Traps**
- ❌ Orchestrator–workers when the sub-tasks are fixed. ✅ Use parallelisation; it's simpler.
- ❌ Evaluator loop with no cap. ✅ Always cap the retries.
- ❌ Agent for a fixed pipeline. ✅ Use chaining with code gates.

<details><summary><b>Q1.</b> A pipeline always extracts invoice fields, validates them in code, then writes a summary email. Design?</summary>
Prompt chaining with a code check between steps. Not an agent.</details>

<details><summary><b>Q2.</b> Tickets in 5 fixed categories need different prompts, and cost matters. Design?</summary>
Routing: a cheap classifier (Haiku) picks the handler.</details>

<details><summary><b>Q3.</b> You need high confidence that a code change has no vulnerabilities. Pattern?</summary>
Parallelisation by voting: several independent reviews, aggregated.</details>

<details><summary><b>Q4.</b> What's the key difference between parallelisation and orchestrator–workers?</summary>
In parallelisation the code defines the sub-tasks. In orchestrator–workers the model decides them at runtime.</details>

<details><summary><b>Q5.</b> A translation must meet a style guide. Pattern?</summary>
Evaluator–optimiser: translate, critique against the guide, refine, with capped iterations.</details>

## My Notes
-
