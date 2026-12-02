# 20 — Guardrails and Safe Deployment

**Video:** 5:54:00 → next chapter (⚠️ big gap in the posted timestamps; use the player's markers) · **Domain:** D7 Security & Safety (8.1%)

> 💰 **API cost: none.** The hands-on part is the **PreToolUse hook** in the [ch 12 Claude Code kit](../12-claude-code-operations/claude-code-kit/). Test it for free: `python3 .claude/hooks/block_danger.py --selftest`.

> **In one line:** a prompt rule is a suggestion. An **action gate** (permissions, hooks, approvals, argument validation) is enforcement. Deploy like any risky software: pinned versions, evals, canaries, spend limits and a kill switch.

---

## 1. Defence in depth: 5 layers
```
 1. Input screening      (classifier for injection / policy, length caps, sanitising)
 2. System prompt rules  (role, scope, refusals: a *suggestion*, not enforcement)
 3. Action gates         (permissions, hooks, human approval, tool-arg validation)  ← the enforcing layer
 4. Output validation    (schema, PII filter, moderation)
 5. Monitoring & review  (logs, alerts, human review of high-risk cases)
 ── foundation: least-privilege identity, sandboxing, secrets management ──
```
If a question offers only a prompt change for a dangerous action, look for the option that adds the **action gate**.

## 2. Claude hooks as deterministic guardrails
- Hooks are shell commands that run automatically at lifecycle events in Claude Code and the Agent SDK.
- `PreToolUse` can **block** (exit code 2 / deny decision): `rm -rf`, `git push --force`, edits to `.env` or prod config.
- `PostToolUse`: auto-format, lint, tests, audit logging.
- **Why the exam loves this:** a prompt rule ("never delete files") is a suggestion the model may ignore. A hook always runs.

**See it work for free** (from the ch 12 kit folder):
```bash
cd ../12-claude-code-operations/claude-code-kit
echo '{"tool_name":"Bash","tool_input":{"command":"rm -rf /"}}' | python3 .claude/hooks/block_danger.py; echo "exit=$?"
# → Blocked by hook: recursive delete of / ~ or * is not allowed ...   exit=2
```

## 3. Sandboxing
- Agents that run code go in **containers** with a restricted filesystem and **network egress allow-lists**.
- Short-lived, least-privilege credentials.
- `bypassPermissions` mode only inside a sandbox.

## 4. Safe deployment practices
| Practice | Why |
|---|---|
| Pin the model ID | no surprise behaviour change |
| Evals in CI before prompt/model changes | catch regressions |
| Staged rollout / canary / feature flags | limit the blast radius |
| Fallback model + backoff | availability under 529s |
| **Spend limits per workspace** | cost blow-up protection |
| Human review for high-risk outputs | accountability |
| Logging + tracing (with PII controls) | debugging, audit |
| **Kill switch** | turn the AI feature off fast |

## 5. Real-world use cases
| Situation | Guardrail |
|---|---|
| Agent must never run `DROP TABLE` | PreToolUse hook + DB user without DROP privilege |
| Refund bot | approval above a threshold; amount validated in code |
| Public chatbot | input screening + output moderation + rate limits |
| New prompt version | eval gate in CI → canary 5% → full rollout |
| Runaway cost from a bug | workspace spend limit + max turns/tokens |

## 6. Exam corner
**Traps**
- ❌ "Use plan mode to block force pushes." ✅ Plan mode blocks *all* edits. Use a targeted hook or deny rule.
- ❌ "A strongly-worded system prompt guarantees safety." ✅ Only action gates enforce.
- ❌ "bypassPermissions in CI is fine." ✅ Only in a sandbox.

<details><summary><b>Q1.</b> You must guarantee an agent never runs <code>DROP TABLE</code>. Which layer?</summary>
Action gate: a <code>PreToolUse</code> hook / deny rule, plus a DB user without DROP privileges.</details>

<details><summary><b>Q2.</b> Is plan mode the right fix for "block force pushes"?</summary>
No. Plan mode blocks <i>all</i> edits, which is overkill. Use a targeted hook or deny rule.</details>

<details><summary><b>Q3.</b> A prompt change might reduce accuracy. Safest way to ship it?</summary>
Run evals in CI first, then a canary/staged rollout behind a feature flag.</details>

<details><summary><b>Q4.</b> The AI feature starts producing harmful output in production. First action?</summary>
Use the kill switch / feature flag to disable it, then investigate with the logs.</details>

<details><summary><b>Q5.</b> Which layer actually enforces, rather than suggests?</summary>
Action gates (permissions, hooks, approvals, argument validation).</details>

## My Notes
-
