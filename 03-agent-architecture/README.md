# 03 — Agent Architecture

**Video:** 0:11:29 → 0:15:15 · **Domain:** D1 Agents & Workflows (14.7%)

> 💰 **API cost:** the notes are free. The two sample projects call Claude: [1-agent-sdk/my-agent](1-agent-sdk/my-agent/) and [2-managed-agents](2-managed-agents/) use **Sonnet** (about 20× Haiku's price). To save credit, change `model=` to `"claude-haiku-5-5"` before running. Managed Agents also bills **session runtime** on top of tokens, so run it once to see it, then stop.

> **In one line:** an agent is a model that **chooses its own next step in a loop**. A workflow is a path **your code** fixes in advance. Pick the workflow whenever the steps are known.

---

## 1. What is an agent?
An **agent** is an LLM that **decides its own next step in a loop**: it calls tools, looks at the results and continues until the goal is met.
A **workflow** is a fixed path that *your code* defines.

```
         ┌──────────── loop ─────────────┐
 user ──▶│ model ──tool_use──▶ your code │──▶ end_turn ──▶ answer
         │   ▲                    │      │
         │   └──── tool_result ◀──┘      │
         └───────────────────────────────┘
```

## 2. Building blocks of an agent
| Block | What it is |
|---|---|
| **Model** | The reasoning engine (Sonnet is the usual default; Opus for the hardest tasks; Haiku for cheap workers) |
| **Tools** | Functions the model can request (`tool_use`) and your code runs |
| **Loop** | Keep calling the model while `stop_reason == "tool_use"` |
| **Memory / state** | Conversation history plus external memory (files, DB, memory tool) |
| **Guardrails** | Iteration cap, token/cost budget, timeout, human approval, hooks |
| **Environment** | Where tools act: file system, sandbox, APIs |

## 3. Workflow vs agent (the most tested distinction in D1)
| | Workflow | Agent |
|---|---|---|
| Who decides steps | Your code | The model |
| Predictability | High: easy to test, debug, cost | Lower: variable steps, tokens, time |
| Best for | Known steps: extract → validate → summarise | Open-ended: research, coding, troubleshooting |
| Risk | Low | Compounding errors, runaway loops, higher cost |

**Exam rule:** fixed, known steps → **workflow**. Unknown number of steps, or the next step depends on results → **agent**.
Simpler still: **one well-prompted call with retrieval** often beats both.

## 4. Four ways to build an agent with Claude
| # | Approach | Who writes the loop | Who hosts it | Detail |
|---|---|---|---|---|
| 1 | Messages API, manual loop | you | you | [ch 06 raw loop](../06-agent-construction-with-claude/README.md) |
| 2 | Tool Runner (SDK helper) | the SDK | you | loops over *your* tools only |
| 3 | **Claude Agent SDK** | the SDK (Claude Code engine) | you | [1-agent-sdk](1-agent-sdk/README.md) |
| 4 | **Managed Agents** | Anthropic | Anthropic (sandbox per session) | [2-managed-agents](2-managed-agents/README.md) |

## 5. Why agents fail (and the fixes)
| Failure | Fix |
|---|---|
| **Compounding errors**: a small mistake in step 2 spoils step 10 | checkpoints and validation between steps |
| **Runaway loops** | iteration cap; detect repeated identical tool calls |
| **Context bloat**: tool outputs pile up | prune, compact, sub-agents |
| **Over-permissioned tools** | least privilege; human approval for irreversible actions |

## 6. Real-world use cases
| Task | Agent or workflow? | Why |
|---|---|---|
| Summarise each new support ticket | Workflow (one call) | same step every time |
| Invoice: extract → validate → email | Workflow (chaining) | fixed steps |
| Fix a failing CI build in an unknown repo | Agent | path depends on what it finds |
| Research a market question on the web | Agent | unknown number of searches |
| Route emails to 3 teams | Workflow (routing) | fixed categories |

## 7. Exam corner
**Traps**
- ❌ "Use an agent so it can handle anything." ✅ If the steps are known, a workflow is cheaper, faster and testable.
- ❌ "An agent without a turn cap is fine if the prompt says 'stop when done'." ✅ Always add a hard cap.

<details><summary><b>Q1.</b> "Classify the email, then route it to one of 3 fixed handlers." Agent or workflow?</summary>
Workflow (routing). The steps are known.</details>

<details><summary><b>Q2.</b> "Debug a failing CI pipeline in an unfamiliar repo." Agent or workflow?</summary>
Agent. The path depends on what it finds. Give it an iteration cap.</details>

<details><summary><b>Q3.</b> An agent keeps calling the same search tool with the same query. Two guardrails?</summary>
An iteration cap, and detection of repeated identical tool calls (stop or escalate).</details>

<details><summary><b>Q4.</b> You want Anthropic to host both the loop and a sandbox for each run. Which option?</summary>
Managed Agents.</details>

<details><summary><b>Q5.</b> You want Claude Code's built-in tools (Read, Edit, Bash) inside your own Python service. Which option?</summary>
The Claude Agent SDK.</details>

## While watching
- [ ] Write the instructor's definition of an agent in your own words
- [ ] Note any diagram of the agent loop

## My Notes
-
