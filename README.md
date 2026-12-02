# Claude Certified Developer – Foundations (CCDV-F) — Study Workspace

Follows the **freeCodeCamp CCDV-F Certification Course** video (≈ 6h 58m), chapter by chapter.
Each folder = one video chapter, with a `README.md` holding detailed notes, code, exam traps,
practice questions and a "My Notes" section for you to fill in while watching.

- **[COMPLETE-GUIDE.md](COMPLETE-GUIDE.md)**: the whole syllabus explained in one file, organised by exam domain. Read it before and after the video.
- **CCDV-F Exam Prep — Complete Study Guide.pdf**: your existing guide. The notes here match its domains and labs.

## 💰 API budget rules (read this first)

Claude API credit is limited (about $4 at the moment), so **the API is used only where a project really needs Claude**. Everything else in this workspace is free. Every chapter README starts with a 💰 line saying what it costs.

**Which chapters cost money**
| Chapter | Project | Cost |
|---|---|---|
| 03 | Agent SDK / Managed Agents samples | uses Sonnet; switch `model=` to `claude-haiku-5-5` first. Managed Agents also bills session runtime |
| 05 | [research-crew](05-multi-agent-architecture/research-crew/) | ~$0.13 per "Both" run (web-search fees), ~$0.02 for version A alone |
| 06 | [expense-agent](06-agent-construction-with-claude/expense-agent/) | ~$0.001 per question |
| 07 | [quiz-coach](07-agent-patterns-and-frameworks/quiz-coach/) | ~$0.001 per quiz question |
| 08 | [api-lab](08-claude-api-mechanics/api-lab/) | < $0.001 per click; caching tab ~$0.01 |
| 12 | [claude-code-kit](12-claude-code-operations/claude-code-kit/) | **$0** (config + hook) |
| 16 | [cost-calculator](16-cost-and-token-management/cost-calculator/) | **$0** (pure maths) |
| 21 | [secret-scanner](21-identity-secrets-key-management/secret-scanner/) | **$0** (standard library) |
| 23 | [notes-mcp](23-mcp-server-deployment/notes-mcp/) | **$0** (Claude calls it, not the other way round) |
| all others | notes only | **$0** |

**Rules**
1. **Set a spend limit** in the Console (Settings → Limits, per workspace) equal to your remaining credit. A bug then can't overspend.
2. **Run the free selftest first** (`--selftest`, `tools.py`). It catches setup problems without spending anything.
3. **One live run per topic is enough.** Read the code and README walkthrough instead of re-running.
4. **Haiku 5.5 everywhere** ($0.10 / $0.50 per million tokens). Every project already uses it.
5. **Estimate before you run** with the [ch 16 calculator](16-cost-and-token-management/cost-calculator/).
6. **Keep the key only in each project's `.env`.** If `ANTHROPIC_API_KEY` is exported in your shell profile, **Claude Code bills that API key** instead of your Claude subscription.
7. `count_tokens` is free. Errors like 404/401 are rejected before generation (no token cost).

## Exam at a glance

| Item | Detail |
|---|---|
| Questions | 53 scenario-based (multiple-choice + multiple-response) |
| Time | 120 min (~2 min / question) |
| Pass mark | 720 / 1000 (scaled) |
| Cost / validity | $125 per attempt, valid 12 months |
| Delivery | Pearson VUE, online-proctored or test centre, closed book |

> ⚠️ A comment on the video says the syllabus changes after **7 Dec 2026**. Check the official exam guide before booking.

## Exam domains → where they're covered

| # | Domain | Weight | Chapters |
|---|---|---|---|
| D2 | Applications & Integration | **33.1%** | 08, 09, 10, 11 |
| D5 | Model Selection & Optimization | **16.8%** | 14, 15, 16 |
| D1 | Agents & Workflows | 14.7% | 03, 04, 05, 06, 07 |
| D6 | Prompt & Context Engineering | 11.0% | 17, 18 |
| D8 | Tools & MCP | 10.6% | 22, 23 |
| D7 | Security & Safety | 8.1% | 19, 20, 21 |
| D3 | Claude Code | 3.1% | 12, 24 |
| D4 | Evaluation, Testing & Debugging | 2.6% | 13 |

D2 + D5 ≈ 50% of the marks, so study them the deepest.

## Chapter tracker

Timestamps are copied from a viewer's comment on the video. Two of them look wrong (marked ⚠️), so check them against the video's own chapter markers.

| ✅ | # | Chapter | Timestamp | Domain |
|---|---|---|---|---|
| ☐ | 01 | [Introduction](01-introduction/README.md) | 0:00:00 | – |
| ☐ | 02 | [Exam Guide Breakdown](02-exam-guide-breakdown/README.md) | 0:06:49 | – |
| ☐ | 03 | [Agent Architecture](03-agent-architecture/README.md) | 0:11:29 | D1 |
| ☐ | 04 | [Workflow Architecture](04-workflow-architecture/README.md) | 0:15:15 | D1 |
| ☐ | 05 | [Multi-Agent Architecture](05-multi-agent-architecture/README.md) | 0:17:26 | D1 |
| ☐ | 06 | [Agent Construction with Claude](06-agent-construction-with-claude/README.md) | 0:10:35 ⚠️ (likely ~0:20) | D1 |
| ☐ | 07 | [Agent Patterns and Frameworks](07-agent-patterns-and-frameworks/README.md) | 1:43:01 | D1 |
| ☐ | 08 | [Claude API Mechanics](08-claude-api-mechanics/README.md) | 1:48:16 | D2 |
| ☐ | 09 | [Software Engineering Foundations](09-software-engineering-foundations/README.md) | 2:16:28 | D2 |
| ☐ | 10 | [Claude Application Design](10-claude-application-design/README.md) | 2:24:36 | D2 |
| ☐ | 11 | [Configuration Management](11-configuration-management/README.md) | 2:34:19 | D2 |
| ☐ | 12 | [Claude Code Operations](12-claude-code-operations/README.md) | 3:05:58 | D3 |
| ☐ | 13 | [Debugging and Error Handling](13-debugging-and-error-handling/README.md) | 4:38:23 | D4 |
| ☐ | 14 | [LLM Fundamentals](14-llm-fundamentals/README.md) | 4:42:14 | D5 |
| ☐ | 15 | [Model Selection and Tradeoffs](15-model-selection-and-tradeoffs/README.md) | 5:07:17 | D5 |
| ☐ | 16 | [Cost and Token Management](16-cost-and-token-management/README.md) | 5:13:56 | D5 |
| ☐ | 17 | [Context Engineering](17-context-engineering/README.md) | 5:17:46 | D6 |
| ☐ | 18 | [Prompt Engineering](18-prompt-engineering/README.md) | 5:27:19 | D6 |
| ☐ | 19 | [AI Application Security](19-ai-application-security/README.md) | 5:45:53 | D7 |
| ☐ | 20 | [Guardrails and Safe Deployment](20-guardrails-and-safe-deployment/README.md) | 5:54:00 | D7 |
| ☐ | 21 | [Identity, Secrets, and Key Management](21-identity-secrets-key-management/README.md) | 6:58:51 ⚠️ | D7 |
| ☐ | 22 | [Tool Implementation](22-tool-implementation/README.md) | 7:08:02 ⚠️ | D8 |
| ☐ | 23 | [MCP Server Deployment](23-mcp-server-deployment/README.md) | 7:25:44 ⚠️ | D8 |
| ☐ | 24 | [Agent Customization](24-agent-customization/README.md) | 7:39:34 ⚠️ | D3/D1 |

⚠️ The video is 6:57:40 long, so any timestamp after that came from a different cut of the video. Use the chapter markers in the player.

## How to use each chapter

1. Skim the chapter `README.md` (5 min) before watching.
2. Watch the chapter. Tick the "While watching" checklist and write in **My Notes**.
3. Answer the practice questions without scrolling to the answers.
4. Run the code snippet if there is one (`uv run python file.py`, with `ANTHROPIC_API_KEY` set).
5. Tick the chapter in the tracker above.

## Suggested 3-week plan

- **Week 1:** Ch 08–11 (D2) + Ch 14–16 (D5)
- **Week 2:** Ch 03–07 (D1), Ch 17–18 (D6), Ch 22–23 (D8). Build one small MCP server.
- **Week 3:** Ch 19–21 (D7), Ch 12/24 (D3), Ch 13 (D4) + scenario drills in the PDF until 90%+.
