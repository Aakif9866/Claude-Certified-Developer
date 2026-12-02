# Claude Certified Developer – Foundations (CCDV-F) — Study Workspace

One folder per topic of the Claude Certified Developer – Foundations syllabus. Each `README.md` holds
detailed notes, code, exam traps, practice questions and a "My Notes" section.

Reference course: [freeCodeCamp: Claude Certified Developer – Foundations](https://www.freecodecamp.org/news/unlock-the-power-of-ai-agents-with-the-new-claude-certified-developer-foundations-course/)

- **[COMPLETE-GUIDE.md](COMPLETE-GUIDE.md)**: the whole syllabus explained in one file, organised by exam domain. Read it first, then again before the exam.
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

> ⚠️ The syllabus is reported to change after **7 Dec 2026**. Check the official exam guide before booking.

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

| ✅ | # | Chapter | Domain |
|---|---|---|---|
| ☐ | 01 | [Introduction](01-introduction/README.md) | – |
| ☐ | 02 | [Exam Guide Breakdown](02-exam-guide-breakdown/README.md) | – |
| ☐ | 03 | [Agent Architecture](03-agent-architecture/README.md) | D1 |
| ☐ | 04 | [Workflow Architecture](04-workflow-architecture/README.md) | D1 |
| ☐ | 05 | [Multi-Agent Architecture](05-multi-agent-architecture/README.md) | D1 |
| ☐ | 06 | [Agent Construction with Claude](06-agent-construction-with-claude/README.md) | D1 |
| ☐ | 07 | [Agent Patterns and Frameworks](07-agent-patterns-and-frameworks/README.md) | D1 |
| ☐ | 08 | [Claude API Mechanics](08-claude-api-mechanics/README.md) | D2 |
| ☐ | 09 | [Software Engineering Foundations](09-software-engineering-foundations/README.md) | D2 |
| ☐ | 10 | [Claude Application Design](10-claude-application-design/README.md) | D2 |
| ☐ | 11 | [Configuration Management](11-configuration-management/README.md) | D2 |
| ☐ | 12 | [Claude Code Operations](12-claude-code-operations/README.md) | D3 |
| ☐ | 13 | [Debugging and Error Handling](13-debugging-and-error-handling/README.md) | D4 |
| ☐ | 14 | [LLM Fundamentals](14-llm-fundamentals/README.md) | D5 |
| ☐ | 15 | [Model Selection and Tradeoffs](15-model-selection-and-tradeoffs/README.md) | D5 |
| ☐ | 16 | [Cost and Token Management](16-cost-and-token-management/README.md) | D5 |
| ☐ | 17 | [Context Engineering](17-context-engineering/README.md) | D6 |
| ☐ | 18 | [Prompt Engineering](18-prompt-engineering/README.md) | D6 |
| ☐ | 19 | [AI Application Security](19-ai-application-security/README.md) | D7 |
| ☐ | 20 | [Guardrails and Safe Deployment](20-guardrails-and-safe-deployment/README.md) | D7 |
| ☐ | 21 | [Identity, Secrets, and Key Management](21-identity-secrets-key-management/README.md) | D7 |
| ☐ | 22 | [Tool Implementation](22-tool-implementation/README.md) | D8 |
| ☐ | 23 | [MCP Server Deployment](23-mcp-server-deployment/README.md) | D8 |
| ☐ | 24 | [Agent Customization](24-agent-customization/README.md) | D3/D1 |

## How to use each chapter

1. Read the chapter `README.md` and write in **My Notes**.
2. Answer the practice questions without scrolling to the answers.
3. Run the code snippet if there is one (`uv run python file.py`, with `ANTHROPIC_API_KEY` set).
4. Tick the chapter in the tracker above.

## Suggested 3-week plan

- **Week 1:** Ch 08–11 (D2) + Ch 14–16 (D5)
- **Week 2:** Ch 03–07 (D1), Ch 17–18 (D6), Ch 22–23 (D8). Build one small MCP server.
- **Week 3:** Ch 19–21 (D7), Ch 12/24 (D3), Ch 13 (D4) + scenario drills in the PDF until 90%+.
