# 11 — Configuration Management

**Video:** 2:34:19 → 3:05:58 (~31 min) · **Domain:** D2 Applications & Integration (33.1%) + D3

> 💰 **API cost: none.** Hands-on files live in the [ch 12 Claude Code kit](../12-claude-code-operations/claude-code-kit/) (a ready `CLAUDE.md` + `.claude/settings.json`). Copying it costs nothing.

> **In one line:** keep model IDs, limits and prompts in config (not code), separate them per environment, and know the Claude Code config files and their precedence. **Deny always wins.**

---

## 1. App configuration
- **Pin the model:** set an exact model ID (e.g. `claude-sonnet-5-5`) in config. Upgrade on purpose, **after evals pass**, never because a "latest" alias moved.
  > Current model IDs have no date suffix (`claude-haiku-5-5`, not `claude-haiku-5-5-2026…`). Older models used dated snapshot IDs, and exam questions may still say "pin a dated snapshot". Same idea: a fixed ID.
- Keep **model ID, max_tokens, effort, prompts** in config/env, not hard-coded.
- Separate config per environment (dev / staging / prod), with **separate API keys and workspaces** and spend limits.

```python
# config via env, one place to change
import os
MODEL = os.environ.get("CLAUDE_MODEL", "claude-haiku-5-5")
MAX_TOKENS = int(os.environ.get("CLAUDE_MAX_TOKENS", "1024"))
EFFORT = os.environ.get("CLAUDE_EFFORT", "low")   # output_config={"effort": EFFORT}
```
> ⚠️ Older material puts `temperature` in this list. On the current API version (2026-10-21) `temperature`, `top_p` and `top_k` are **rejected**. Tune `effort` and the prompt instead.

## 2. Claude Code configuration

### CLAUDE.md: instructions that **stack** (all levels are loaded)
| Level | Location | Shared? |
|---|---|---|
| Managed / enterprise policy | system-level | org-wide |
| User | `~/.claude/CLAUDE.md` | just you, all projects |
| Project | `./CLAUDE.md` | committed, team |
| Subfolder | `./sub/CLAUDE.md` | loaded when working in that folder |
| Personal project notes | gitignored local file | just you |

- `/init` generates a starter. `/memory` edits it. `@path/to/file` imports other files.
- Keep it short and specific, because it costs context every session.

### settings.json: settings that **override** (higher level wins)
| File | Scope | Commit? |
|---|---|---|
| Managed settings | org, can't be overridden | set by IT |
| `~/.claude/settings.json` | you, all projects | no |
| `.claude/settings.json` | project, team | **yes** |
| `.claude/settings.local.json` | you, this project | no (gitignored) |

**Precedence (high → low):** managed → CLI flags → local project → shared project → user.
**Deny beats allow**, at every level.

```json
{
  "permissions": {
    "allow": ["Bash(npm test:*)", "Read(./src/**)"],
    "ask":   ["Bash(git push:*)"],
    "deny":  ["Read(./.env)", "Bash(rm -rf:*)"]
  },
  "env": { "NODE_ENV": "development" }
}
```
A complete, working version (with a hook) is in the [ch 12 kit](../12-claude-code-operations/claude-code-kit/.claude/settings.json).

### MCP config
- `.mcp.json` at the project root holds project-shared MCP servers (commit it).
- `claude mcp add <name> -- <command>` adds one from the CLI. Try it with the [ch 23 notes server](../23-mcp-server-deployment/notes-mcp/).

### Plugins
Plugins bundle commands, skills, agents, hooks and MCP servers. Version and review them like code.

## 3. Which file for which job?
| I want to… | Put it in |
|---|---|
| Tell Claude our coding conventions | project `CLAUDE.md` |
| My personal preference in every project | `~/.claude/CLAUDE.md` |
| Stop anyone reading `.env` | `deny` in `.claude/settings.json` (committed) |
| Allow `npm test` without prompts, just for me | `.claude/settings.local.json` |
| A company-wide rule nobody can override | managed settings |
| Share an MCP server with the team | `.mcp.json` |

## 4. Real-world use cases
- **Staging vs prod:** a different model, key and spend limit per environment via env vars.
- **Model upgrade:** change `CLAUDE_MODEL` in staging, run evals, then promote to prod.
- **Team onboarding:** clone the repo and get `CLAUDE.md`, permissions, hooks and MCP servers automatically.

## 5. Exam corner
**Traps**
- ❌ "Use the latest alias so you always get improvements." ✅ Pin, then upgrade after evals.
- ❌ "Put the rule in CLAUDE.md so it's enforced." ✅ CLAUDE.md is guidance. Enforce with a deny rule or hook.
- ❌ "User settings override project settings." ✅ Project (and local) settings take precedence over user settings, and managed beats all.

<details><summary><b>Q1.</b> Prod behaviour changed overnight with no code change, and the app uses a model alias. Fix?</summary>
Pin an exact model ID in config and upgrade only after evals pass.</details>

<details><summary><b>Q2.</b> A rule every teammate must follow in Claude Code. Where does it go?</summary>
The project <code>CLAUDE.md</code>, committed. If it <b>must</b> be enforced, add a deny rule or hook in <code>.claude/settings.json</code>.</details>

<details><summary><b>Q3.</b> One file allows <code>Bash(rm:*)</code> and another denies <code>Bash(rm -rf:*)</code>. What happens with <code>rm -rf build</code>?</summary>
Denied. Deny beats allow.</details>

<details><summary><b>Q4.</b> You want to auto-approve a command only on your machine without affecting teammates. Where?</summary>
<code>.claude/settings.local.json</code> (gitignored).</details>

<details><summary><b>Q5.</b> Your security team needs a policy no developer can override. Where?</summary>
Managed (enterprise) settings.</details>

## My Notes
-
