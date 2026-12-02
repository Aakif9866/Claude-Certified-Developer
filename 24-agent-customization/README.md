# 24 — Agent Customization

**Video:** 7:39:34 ⚠️ (use the player's markers) · **Domain:** D3 Claude Code + D1 Agents

> 💰 **API cost: none.** Every lever below has a working example in the [ch 12 Claude Code kit](../12-claude-code-operations/claude-code-kit/) (CLAUDE.md, command, skill, sub-agent, hook) and the [ch 23 MCP server](../23-mcp-server-deployment/notes-mcp/). Both are free to set up.

> **In one line:** shape an agent's behaviour **without writing a new agent**: CLAUDE.md for always-on rules, commands for prompts you trigger, skills for know-how that loads itself, sub-agents for specialists, hooks to enforce, MCP to connect, plugins to share it all.

---

## 1. Customization levers, from lightest to heaviest
| Lever | Use for | Loaded | Kit example |
|---|---|---|---|
| **CLAUDE.md / system prompt** | always-on conventions, project facts | every session | [CLAUDE.md](../12-claude-code-operations/claude-code-kit/CLAUDE.md) |
| **Slash commands** | reusable prompts you trigger | when invoked | [commands/review.md](../12-claude-code-operations/claude-code-kit/.claude/commands/review.md) |
| **Skills** | procedures + scripts + reference files | on demand (only name + description sit in context until needed) | [skills/release-notes](../12-claude-code-operations/claude-code-kit/.claude/skills/release-notes/SKILL.md) |
| **Sub-agents** | specialists with their own context, tools, model | when delegated | [agents/test-runner.md](../12-claude-code-operations/claude-code-kit/.claude/agents/test-runner.md) |
| **Hooks** | deterministic enforcement / automation | at lifecycle events | [hooks/block_danger.py](../12-claude-code-operations/claude-code-kit/.claude/hooks/block_danger.py) |
| **MCP servers** | connections to external systems | tools listed at start | [notes-mcp](../23-mcp-server-deployment/notes-mcp/server.py) |
| **Output styles / model choice** | tone, format, cost/quality | session setting | `/model` |
| **Plugins** | package all of the above to share | installed | — |

## 2. Skills in depth
```
.claude/skills/pdf-report/
├── SKILL.md          ← frontmatter: name + description (decides WHEN it loads)
├── template.md       ← loaded only if SKILL.md references it
└── build.py          ← script Claude can run
```
- **Progressive disclosure:** metadata → SKILL.md body → extra files, each loaded only when needed. Context stays cheap.
- Skills = **know-how**. MCP = **connectivity**. They combine: a skill can explain how to use an MCP server's tools.
- The **description** is the trigger: write "Use when…" phrases, just like a tool description.

## 3. Sub-agents in depth
```markdown
---
name: test-runner
description: Runs the test suite and reports failures concisely. Use after code edits.
tools: Bash, Read
model: haiku
---
Run `uv run pytest -q`. Report only failing tests with file:line and a one-line cause.
```
- Own context window → isolation. Restricted tools → least privilege. Cheaper model → cost.
- Sub-agents can't spawn their own sub-agents (one level deep).

## 4. Agent SDK equivalents
```python
from claude_agent_sdk import ClaudeAgentOptions, AgentDefinition
opts = ClaudeAgentOptions(
    system_prompt="...",
    allowed_tools=["Read", "Grep", "Agent"],          # "Agent" (older name: "Task") lets it delegate
    agents={"reviewer": AgentDefinition(
        description="Reviews diffs for bugs", prompt="You are a reviewer...",
        tools=["Read", "Grep"], model="haiku")},
    mcp_servers={"notes": {"command": "uv", "args": ["run", "python", "server.py"]}},
    max_turns=15,
)
```
Working example: [ch 05 crew_sdk.py](../05-multi-agent-architecture/research-crew/crew_sdk.py) (sub-agents) and [ch 06 agent_sdk.py](../06-agent-construction-with-claude/expense-agent/agent_sdk.py) (custom MCP tools + approval callback).

## 5. Which lever? Scenario table
| Scenario | Lever |
|---|---|
| "Always use pnpm, not npm" | CLAUDE.md |
| Must never edit `prod.yaml` | hook / deny rule |
| Team's 10-line PR review prompt, shared | slash command in `.claude/commands/`, committed |
| Brand guidelines + a script to build reports, only when relevant | skill |
| Security review with read-only tools | sub-agent |
| Talk to Jira from many hosts | MCP server |
| Share all of the above across repos | plugin |
| Cheaper answers for simple tasks | model choice (`/model`, `model: haiku` on sub-agents) |

## 6. Real-world use cases
| Team | Setup |
|---|---|
| Startup with 3 repos | one plugin bundling CLAUDE.md template, `/review`, test-runner sub-agent, safety hook |
| Data team | skill for "how we write SQL here" + read-only DB MCP server |
| Platform team | managed settings + hooks enforcing no prod edits, org-wide |
| Docs team | skill with style guide + template; `/publish` command |

## 7. Exam corner
**Traps**
- ❌ "Put a 2,000-line style guide in CLAUDE.md." ✅ A skill (loads only when relevant). CLAUDE.md costs context every session.
- ❌ "Use a skill to block dangerous commands." ✅ Skills guide; hooks enforce.
- ❌ "Write a new custom agent for every task." ✅ Customise the existing one with these levers first.

<details><summary><b>Q1.</b> A procedure with scripts should load only when someone asks for a report. Lever?</summary>
A skill. Its description triggers loading on demand.</details>

<details><summary><b>Q2.</b> A reviewer must not be able to edit files. Lever?</summary>
A sub-agent with <code>tools: Read, Grep</code> (least privilege).</details>

<details><summary><b>Q3.</b> Package your commands, skills, agents and hooks for 20 repos. Lever?</summary>
A plugin.</details>

<details><summary><b>Q4.</b> Skill vs MCP server: what's the difference?</summary>
A skill is know-how (instructions/scripts loaded on demand). An MCP server is connectivity (tools/resources from an external system).</details>

<details><summary><b>Q5.</b> What decides when a skill or sub-agent gets used?</summary>
Its <code>description</code>. Write clear "Use when…" phrases.</details>

## My Notes
-
