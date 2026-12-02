# 12 — Claude Code Operations

**Video:** 3:05:58 → 4:38:23 (**~1h32m, the longest chapter**) · **Domain:** D3 Claude Code (3.1%)

> 💰 **API cost: none.** The project ([claude-code-kit/](claude-code-kit/)) is plain config files plus a Python hook. Testing the hook is free. Using the kit inside Claude Code runs on your **Claude subscription**, unless `ANTHROPIC_API_KEY` is exported in your shell, in which case Claude Code bills that key. Keep the key in project `.env` files only.

> **In one line:** CLAUDE.md for rules, commands for prompts you trigger, skills for know-how that loads itself, sub-agents for isolated specialists, hooks for rules that **must** hold, MCP for connections. The longest chapter covers one of the lightest domains: learn it well enough for easy marks.

---

## 1. Core components: what solves what
| Component | Where | Use it for |
|---|---|---|
| Rules / memory | `CLAUDE.md` | always-on project conventions |
| Slash commands | `.claude/commands/*.md` (`$ARGUMENTS`) | reusable prompts you trigger manually: `/review`, `/fix-issue 123` |
| Skills | `.claude/skills/<name>/SKILL.md` (+ scripts) | know-how Claude loads **automatically** when relevant (progressive disclosure) |
| Sub-agents | `.claude/agents/*.md` | a specialist with its own context + restricted tools |
| Hooks | `settings.json` | **deterministic** actions/blocks at lifecycle events |
| Plugins | installed bundles | share commands + agents + skills + hooks + MCP |
| MCP servers | `.mcp.json` / `claude mcp add` | connect external systems |

## 2. Interaction modes
- **Interactive:** `claude`. Sessions: `--continue` (latest), `--resume` (pick one), `/clear` (fresh context), `/compact` (summarise to free context).
- **Headless:** `claude -p "prompt"` for CI/CD, scripts, GitHub Actions. `--output-format json | stream-json`, `--allowedTools` to pre-approve tools.
```bash
claude -p "Review the diff for bugs" --output-format json --allowedTools "Read,Grep"
```

## 3. Permission modes
| Mode | Behaviour |
|---|---|
| default | asks before risky actions |
| acceptEdits | auto-accepts file edits |
| plan | read-only planning, no changes |
| auto | classifier-approved actions |
| bypassPermissions | everything allowed. **Only in sandboxes** |

## 4. Built-in slash commands to know
`/init` `/memory` `/clear` `/compact` `/model` `/permissions` `/hooks` `/agents` `/mcp` `/review` `/cost`

## 5. Hooks (deterministic guardrails)
Events: `PreToolUse`, `PostToolUse`, `UserPromptSubmit`, `Stop`, `SubagentStop`, `SessionStart`, `PreCompact`, `Notification`.
- `PreToolUse` can **block** a call (exit code **2** or a deny decision): `rm -rf`, `git push --force`, edits to `.env`.
- `PostToolUse`: auto-format, lint, run tests, audit log.
- The hook receives the tool call as **JSON on stdin**. On a block, its **stderr** is shown to Claude as the reason.

---

## 6. The project: a ready-to-copy Claude Code kit

📁 [claude-code-kit/](claude-code-kit/): one of each component, working together.

```
claude-code-kit/
├── CLAUDE.md                          rules: stack, conventions, "never" list
└── .claude/
    ├── settings.json                  allow / ask / deny + the PreToolUse hook wiring
    ├── hooks/block_danger.py          blocks rm -rf /, force push, DROP TABLE, curl|bash, edits to .env/prod.yaml
    ├── commands/review.md             /review → reviews the git diff
    ├── skills/release-notes/SKILL.md  loads itself when you ask for release notes
    └── agents/test-runner.md          Haiku sub-agent, Bash + Read only, reports failures
```

### Setup (2 minutes, free)
```bash
# 1. Test the hook WITHOUT Claude (free)
cd 12-claude-code-operations/claude-code-kit
python3 .claude/hooks/block_danger.py --selftest          # → "hook selftest ok"

# 2. See a block happen (exit code 2 = blocked)
echo '{"tool_name":"Bash","tool_input":{"command":"git push -f origin main"}}' \
  | python3 .claude/hooks/block_danger.py; echo "exit=$?"

# 3. Use it in a real project: copy the files into the repo root
cp -r CLAUDE.md .claude /path/to/your/repo/
```

### Ways to try it in Claude Code (uses your subscription)
| Try | What you'll see |
|---|---|
| Open the repo and run `claude`, then `/hooks` | the PreToolUse hook is listed |
| Ask *"force push my branch"* | the hook blocks it, and Claude reads the reason |
| Type `/review` | the custom command reviews your diff |
| Ask *"write release notes"* | the `release-notes` skill loads by itself |
| Ask *"run the tests"* | Claude delegates to the `test-runner` sub-agent (Haiku) |
| `/permissions` | the allow / ask / deny lists from `settings.json` |

### Customise it
- Add a pattern to `BLOCKED_COMMANDS` in `block_danger.py`, then add a case to `_selftest()`.
- Add your own command: a new file `.claude/commands/<name>.md`, used as `/<name>`.
- Change `model: haiku` in the sub-agent to trade cost for quality.

---

## 7. Quick scenario rules
| Scenario | Answer |
|---|---|
| Team-wide rule | project `CLAUDE.md` (committed) |
| Block an action no matter what | `deny` permission or `PreToolUse` hook |
| Same multi-step prompt typed daily | custom slash command, committed |
| Claude in CI on every PR | headless `-p` + JSON output |
| Exploration filling context | sub-agent |
| Teach a procedure, load only when relevant | skill |
| Auto-format after every edit | `PostToolUse` hook |
| Connect Jira / a database | MCP server |

## 8. Real-world use cases
| Team need | Component |
|---|---|
| "Always use pnpm, run lint before finishing" | CLAUDE.md |
| PR review in GitHub Actions | headless `claude -p` + JSON output |
| Block prod config edits | PreToolUse hook + deny rule |
| Incident runbook Claude follows when relevant | skill |
| Cheap test runner that doesn't pollute context | sub-agent on Haiku |
| Share the whole setup across 20 repos | plugin |

## 9. Exam corner
**Traps**
- ❌ "CLAUDE.md says never force push, so it's handled." ✅ Prompt rules are suggestions; a hook or deny rule enforces.
- ❌ "Use plan mode to block force pushes." ✅ Plan mode blocks *all* changes. Use a targeted hook.
- ❌ "Skills load at session start." ✅ Only the name and description load; the body loads when relevant.
- ❌ "bypassPermissions in CI for speed." ✅ Only inside a sandbox.

<details><summary><b>Q1.</b> A coding agent force-pushed even though CLAUDE.md says "NEVER force push". Most reliable fix?</summary>
A <code>PreToolUse</code> hook or deny rule that blocks the command. Prompt rules are suggestions; hooks always run.</details>

<details><summary><b>Q2.</b> Run Claude on every pull request and parse the result in CI. How?</summary>
Headless mode: <code>claude -p "..." --output-format json</code>, with <code>--allowedTools</code> limited to what it needs.</details>

<details><summary><b>Q3.</b> Exit code that blocks a PreToolUse hook call?</summary>
2. Its stderr becomes the reason Claude sees.</details>

<details><summary><b>Q4.</b> A 3-hour session is slow and forgetting early instructions. Built-in command?</summary>
<code>/compact</code> (summarise), or <code>/clear</code> to start fresh. Move noisy work to sub-agents.</details>

<details><summary><b>Q5.</b> Format every file automatically after Claude edits it. Mechanism?</summary>
A <code>PostToolUse</code> hook matching Edit/Write that runs the formatter.</details>

<details><summary><b>Q6.</b> Slash command vs skill: which loads without being typed?</summary>
The skill (matched by its description). A slash command runs only when you invoke it.</details>

## While watching
- [ ] Try `/init`, `/memory`, `/agents`, `/hooks` yourself
- [ ] Copy the kit into a test repo and trigger each component once

## My Notes
-
