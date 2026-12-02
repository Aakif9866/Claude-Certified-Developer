# 02 — Exam Guide Breakdown

**Video:** 0:06:49 → 0:11:29 · **Domain:** all (exam structure)

> 💰 **API cost: none.** Reading only.

> **In one line:** 53 scenario questions in 120 minutes. Half the marks are API + model choice (D2 + D5). Read every question for its **constraint word**.

---

## 1. Exam facts
| Item | Detail |
|---|---|
| Questions | 53, multiple-choice + multiple-response (each says how many to pick) |
| Time | 120 minutes (~2 min per question) |
| Pass | 720 on a 100–1000 scale; pass/fail on the total only |
| Style | Scenarios: "a team is building X, what should they do?" Tests judgement, not trivia |
| Delivery | Pearson VUE, online-proctored or test centre, closed book |
| Cost | $125 per attempt, valid 12 months |
| Retakes | Wait 14 / 30 / 90 days after the 1st / 2nd / 3rd fail; max 4 attempts per 12 months |

> ⚠️ The syllabus may change after **7 Dec 2026**. Check the official exam guide before booking.

## 2. The 8 domains (by weight) and where to study them
| Domain | Weight | What it really tests | Chapters |
|---|---|---|---|
| D2 Applications & Integration | **33.1%** | Messages API, streaming, caching, batches, errors, SDKs, config | 08, 09, 10, 11 |
| D5 Model Selection & Optimization | **16.8%** | Haiku vs Sonnet vs Opus, cost/latency levers, tokens | 14, 15, 16 |
| D1 Agents & Workflows | 14.7% | Workflow vs agent, 5 patterns, agent loop, Agent SDK | 03–07 |
| D6 Prompt & Context Engineering | 11.0% | Prompt structure, structured output, context bloat/drift | 17, 18 |
| D8 Tools & MCP | 10.6% | Tool use, tool descriptions, MCP primitives & transports | 22, 23 |
| D7 Security & Safety | 8.1% | Prompt injection, PII, guardrails, hooks, secrets | 19, 20, 21 |
| D3 Claude Code | 3.1% | CLAUDE.md, settings.json, commands, skills, sub-agents, hooks | 12, 24 |
| D4 Evaluation, Testing & Debugging | 2.6% | Integration vs model failure, evals, retries | 13 |

**Priority:** D2 + D5 ≈ 50%. D3 + D4 together are under 6%, so don't over-study them.

## 3. How to read every question
1. **Find the constraint word.** It decides between two answers that both look right:
   | Word in the question | Usually points to |
   |---|---|
   | *cheapest* | Haiku, caching, Batches, smaller context |
   | *lowest latency* / *user is waiting* | streaming, Haiku, parallel calls (**not** Batches) |
   | *most reliable* / *must always* | structured outputs, validation, hooks, retries with backoff |
   | *most secure* | least privilege, backend holds the key, action gates, sandbox |
   | *least effort* / *fastest to build* | a built-in feature, Agent SDK, a server tool |
2. **Prefer the simplest thing that works.**
3. **Distrust "just add more instructions to the prompt"** as the answer for security or destructive actions.
4. **Multiple-response:** judge each option on its own, true or false.

## 4. Classic distractors (wrong answers that sound right)
| Distractor | Why it's usually wrong |
|---|---|
| "Use a bigger model" | Try better prompts, tools, context or thinking first; evals decide |
| "Use a bigger context window" | Usually the fix is pruning, compaction or retrieval |
| "Add CAPITAL LETTERS / stronger wording" | Use schemas, hooks or validation instead |
| "Batch it" when a user is waiting | Batches can take up to 24 h |
| "Temperature 0 makes it deterministic" | It doesn't. Validate outputs |
| "Fine-tune the model" | Rarely the intended answer for this exam |

## 5. Study plan (simple)
| Week | Focus |
|---|---|
| 1 | 03–08 (agents + API): build or run the 05–08 projects once |
| 2 | 14–18 (models, cost, context, prompts): use the ch 16 calculator |
| 3 | 19–24 (security, tools, MCP, Claude Code): set up the ch 12 kit and ch 23 MCP server |
| 4 | Practice questions from every chapter. Redo the ones you missed |

## 6. Exam-day routine
1. First pass, about 70 min: answer what you know and flag the rest.
2. Second pass: on each flagged question, underline the constraint word and eliminate two options.
3. Never leave a blank (no stated penalty for guessing).
4. Proctoring: clear desk, photo ID that matches your registration name, no phone or watch.

## While watching
- [ ] Write down any domain weights or topics that differ from the table above
- [ ] Note the instructor's study-time advice

## My Notes
-
