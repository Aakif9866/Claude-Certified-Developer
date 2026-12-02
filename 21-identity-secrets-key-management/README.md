# 21 — Identity, Secrets, and Key Management

**Video:** 6:58:51 ⚠️ (past the video's 6:57:40 length; use the player's markers) · **Domain:** D7 Security & Safety (8.1%)

> 💰 **API cost: none.** The project ([secret-scanner/](secret-scanner/)) is one Python file using only the standard library: no install, no API.

> **In one line:** keys live in env vars or a secret manager, never in code, prompts, browsers or git. Separate keys per environment with spend limits, least privilege everywhere, and **rotate immediately on a leak**.

---

## 1. API key rules
1. Keys live in **environment variables or a secret manager** (AWS Secrets Manager, GCP Secret Manager, Vault). **Never** in code, prompts, client apps or git.
2. **Separate keys and workspaces** per environment (dev / staging / prod) and per app. Set **spend limits per workspace**.
3. **Rotate** keys regularly, and **immediately on a leak**. Revoke unused keys.
4. Browser and mobile apps call **your backend**, which holds the key.
5. Add `.env` and `.claude/settings.local.json` to `.gitignore`. Deny Claude Code read access to secret files:
```json
{ "permissions": { "deny": ["Read(./.env)", "Read(./.env.*)", "Read(./secrets/**)"] } }
```

## 2. Identity & access (least privilege)
- **A separate service identity per app / agent.**
- **Scoped DB users** (e.g. a read-only user for a reporting agent).
- **Short-lived tokens** (OAuth, STS) instead of long-lived secrets.
- On cloud platforms (Bedrock / Vertex / Foundry), use **IAM roles**, not static keys.
- **Remote MCP servers:** OAuth for user auth, TLS in transit.

## 3. Organisation structure (Claude Console)
- **Organisation → Workspaces → API keys.** Use workspaces to separate teams and environments, set limits and scope keys.
- Role-based access for members (admin, developer, billing, …).

## 4. Leak response playbook
1. **Revoke / rotate** the key now.
2. Remove it from code and git history (and assume it was already scraped).
3. Check usage logs for abuse.
4. Move the calls behind a backend if the key was in a client.
5. **Add secret scanning** (pre-commit / CI) to stop it happening again. That's the project below.

---

## 5. The project: Secret Scanner

📁 [secret-scanner/scan_secrets.py](secret-scanner/scan_secrets.py): finds API keys, tokens and private keys **before** they reach git. It exits with code 1 when it finds something, so git or CI can stop the commit.

It detects: Anthropic keys (`sk-ant-…`), OpenAI-style keys, AWS access key IDs, GitHub and Slack tokens, private key blocks, and `password = "…"` style assignments. It flags any real `.env` file, and allows `.env.example` templates with empty values.

### Setup
Nothing to install: it needs only Python 3.10+ (macOS/Linux usually have `python3`; on Windows use `py`).

### Ways to run
| Goal | Command |
|---|---|
| Check the patterns work | `python3 scan_secrets.py --selftest` |
| Scan a folder | `python3 scan_secrets.py /path/to/project` (skips `.git`, `.venv`, `node_modules`) |
| Scan only what you're about to commit | `python3 scan_secrets.py --staged` (inside a git repo) |
| Use as a **pre-commit hook** | see below |

```bash
# Install as a git pre-commit hook in any repo (blocks commits that contain secrets)
cd /path/to/your/repo
printf '#!/bin/sh\npython3 "%s" --staged\n' "$(realpath /path/to/secret-scanner/scan_secrets.py)" > .git/hooks/pre-commit
chmod +x .git/hooks/pre-commit
```

**What you'll see** on this course folder: it flags the projects' `.env` files. That's expected: they're in `.gitignore`, so `--staged` mode never sees them. That mode is the one to rely on.

**Extend it:** add a regex to `PATTERNS`, then a matching case to `_selftest()`.

---

## 6. Real-world use cases
| Situation | Control |
|---|---|
| Developer about to commit a key | pre-commit secret scan |
| Key pasted into a public repo | rotate first, then clean the history |
| Mobile app needs Claude | backend proxy; no key in the app |
| Prod vs staging spend | separate workspaces + spend limits |
| Agent that only reads reports | read-only DB credentials, short-lived |

## 7. Exam corner
**Traps**
- ❌ "Delete the commit containing the key, problem solved." ✅ Rotate first; assume it was already scraped.
- ❌ "Obfuscate the key in the mobile app." ✅ Any key shipped to a client is public. Use a backend.
- ❌ "One key for all environments is simpler." ✅ Separate keys/workspaces with limits.

<details><summary><b>Q1.</b> A key is found in a public GitHub repo. First action?</summary>
Rotate (revoke) the key immediately, then clean the history and audit usage.</details>

<details><summary><b>Q2.</b> On AWS, how should the app authenticate to Claude on Bedrock?</summary>
An IAM role, not a static key.</details>

<details><summary><b>Q3.</b> How do you stop secrets being committed in future?</summary>
Secret scanning in a pre-commit hook and in CI, plus <code>.gitignore</code> for <code>.env</code>.</details>

<details><summary><b>Q4.</b> Dev experiments keep spending the production budget. Fix?</summary>
Separate workspaces and API keys per environment, with spend limits on each.</details>

<details><summary><b>Q5.</b> How do you stop Claude Code from reading <code>.env</code>?</summary>
A <code>deny</code> rule such as <code>Read(./.env)</code> in <code>.claude/settings.json</code>.</details>

## My Notes
-
