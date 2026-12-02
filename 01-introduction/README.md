# 01 — Introduction

**Video:** 0:00:00 → 0:06:49 · **Domain:** none (course overview)

> 💰 **API cost: none.** This chapter needs no API calls. The optional "hello" check below costs about $0.0001.

> **In one line:** this certification checks whether you can build, ship and run real Claude apps and agents: the API, tools, Claude Code, prompting, security and cost.

---

## 1. What the certification is
- **Name:** Claude Certified Developer – Foundations. **Exam code:** `CCDV-F`.
- **For:** engineers who build, integrate and ship production Claude apps.
- **The course covers:**
  1. Building **production-ready Claude apps and agents**
  2. **Claude's API, the SDKs, Claude Code and tool use**
  3. **Prompting, context management, testing, security and optimisation**
  4. Building **custom tools and MCP servers**

## 2. The Claude product map (keep it in your head)
| Surface | Who uses it | Code needed? | Typical exam answer when… |
|---|---|---|---|
| claude.ai / Desktop / Mobile | End users | No | "non-technical staff need to chat with Claude" |
| Claude Code (CLI, IDE, desktop, web) | Developers doing agentic coding | No (it *is* the agent) | "automate coding tasks / run in CI" |
| Claude API + SDKs (Python, TS, Java, Go, Ruby, C#, PHP) | Developers building apps | Yes | "add a Claude feature to our product" |
| Claude Agent SDK | Developers building custom agents | Yes | "build our own autonomous agent with file/bash tools" |
| Amazon Bedrock / Google Vertex AI / Microsoft Foundry | Teams on a cloud provider | Yes | "must use existing AWS/GCP/Azure billing, IAM or data residency" |

## 3. The mindset the exam rewards
| Principle | What it means | Example |
|---|---|---|
| **Simplest thing that works** | one call < workflow < agent < multi-agent | Don't build an agent to classify emails |
| **Built-in beats custom** | use caching, batches, server tools, structured outputs | Don't hand-roll a JSON parser with regex |
| **Code beats prompt for safety** | enforce dangerous-action rules with hooks/permissions | "Never delete files" in a prompt isn't a guardrail |
| **Decide with evals** | measure on your own test set | Pick Haiku only if it passes your evals |
| **Least privilege** | fewest tools, narrowest scopes | A read-only reviewer agent |

## 4. Setup for the labs (optional)
```bash
uv init ccdv-labs && cd ccdv-labs
uv add anthropic python-dotenv
echo "ANTHROPIC_API_KEY=sk-ant-..." > .env      # keep the key in .env, never commit it
echo ".env" >> .gitignore
```
> ⚠️ Prefer a `.env` file over `export ANTHROPIC_API_KEY=...` in your shell profile. If the key is exported globally, **Claude Code will bill that API key** instead of your Claude subscription.

```python
# hello.py, run: uv run python hello.py   (~$0.0001)
import anthropic
from dotenv import load_dotenv
load_dotenv()
client = anthropic.Anthropic()                     # reads ANTHROPIC_API_KEY
r = client.messages.create(
    model="claude-haiku-5-5", max_tokens=200,      # cheapest model for a smoke test
    messages=[{"role": "user", "content": "Say hi in 5 words."}],
)
text = next(b.text for b in r.content if b.type == "text")   # not content[0]: it may be a thinking block
print(text, r.stop_reason, r.usage)
```

## 5. How to use this workspace
| Chapter type | What you'll find | API cost |
|---|---|---|
| Notes-only chapters | clear notes + exam corner + practice questions | **$0** |
| 05–08 projects | real Claude apps (multi-agent, agent loop, patterns, API lab) | cents per run |
| 12, 16, 21, 23 projects | Claude Code kit, cost calculator, secret scanner, MCP server | **$0** |

See the **API budget rules** in the [root README](../README.md).

## 6. Exam corner
<details><summary><b>Q1.</b> Marketing staff with no coding skills want to draft copy with Claude. Which surface?</summary>
claude.ai (or the Desktop app). No code is needed.</details>

<details><summary><b>Q2.</b> A company must keep all traffic inside its AWS account and use IAM. Where should they call Claude?</summary>
Amazon Bedrock.</details>

<details><summary><b>Q3.</b> A team wants a Claude feature inside their existing web app. Which surface?</summary>
The Claude API via an official SDK, called from their backend.</details>

<details><summary><b>Q4.</b> Two answers both work; one uses a built-in API feature, the other custom code. Which does the exam usually prefer?</summary>
The built-in feature (simplest thing that works).</details>

## While watching
- [ ] Note the resources the instructor recommends (cheat sheets, practice exams, flashcards)
- [ ] Note anything said about exam format or eligibility

## My Notes
-
