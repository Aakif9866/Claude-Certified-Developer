# 07 — Agent Patterns and Frameworks

**Video:** 1:43:01 → 1:48:16 · **Domain:** D1 Agents & Workflows (14.7%)

> 💰 **API cost: this chapter's project calls Claude.** About **$0.001 per quiz question** (5 Haiku calls). `uv run python coach.py --selftest` is free.

> **In one line:** a handful of patterns (memory, planning, reflection, context management, human approval, sub-agents) solve most agent problems. Frameworks only package them. Pick the simplest thing that works.

---

## 1. Agent design patterns
| Pattern | What it is (plain words) | Why you use it | In the project |
|---|---|---|---|
| **Sub-agents** | A child agent with a fresh context does one focused job and returns a summary | Context isolation + parallel work | (chapter 05) |
| **Memory** | Save facts **outside** the context window (file, memory tool, DB) and load only what's needed | Knowledge that survives across sessions | `memory.json` |
| **Context-window management** | Load only the needed docs, trim or compact old history, keep the system prompt stable (cacheable) | Cost, speed, less drift | `load_chapter`, `trim_history` |
| **Tool-use loop** | A few well-described, **distinct** tools | Overlapping tools cause wrong-tool picks | (chapter 06) |
| **Structured output** | Force the reply into a JSON schema | Code can rely on the shape, with no parsing guesswork | `_json_call` |
| **Human-in-the-loop** | A person approves before important or irreversible steps | Safety, trust | approve/edit the plan |
| **Planning** | Make a plan first, then execute it | Fewer wasted actions, and you can review the plan | `make_plan` |
| **Reflection** | A second pass (self-critique or a separate evaluator) checks the output | Quality on hard tasks | `critique` → regenerate |

## 2. Frameworks the exam may name
| Framework | One-liner |
|---|---|
| **Claude Agent SDK** (Python/TS) | Claude Code's harness: tools, permissions, hooks, sub-agents, MCP, compaction |
| **Raw Messages API** | Maximum control. You write the loop (ch 06) |
| **LangGraph** | Graph/state machine of nodes; explicit control flow, checkpoints (ch 05) |
| **Strands Agents** | AWS-backed, model-driven agent loop |
| **PydanticAI** | Typed agents and validated structured outputs on Pydantic |

They all share the same core: **loop/graph + tools + state**. Choose by the team's stack and how much control you need.

## 3. The decision ladder (choose the simplest rung that works)
1. Can **one API call** (plus retrieval) do it? Do that.
2. Are the steps known? Use a **workflow** (ch 04).
3. Is the path unknown? Use an **agent loop** with caps.
4. Need production harness features fast? Use the **Agent SDK**.
5. Is the context overflowing, or is there parallel work? Add **sub-agents**.

---

## 4. 🎯 Exam corner

### Must-know facts
| Topic | Remember |
|---|---|
| Memory vs context | The context window is short-term and per request. Memory is long-term and outside it. Load a **summary**, not the full log |
| Memory hygiene | Memory must be pruned or summarised too, or it becomes the new context bloat |
| Context management | Smallest relevant context first: retrieve the one doc, trim old turns, compact long histories, keep stable prefixes cacheable |
| Planning | Separate "decide what to do" from "do it". The plan becomes a checkpoint a human can review |
| Reflection | An evaluator **separate** from the generator catches more. Cap the retries (we allow 1) |
| Human-in-the-loop | Put approval **before** irreversible actions, not after |
| Structured output | Use JSON schema output (`output_config.format`) or strict tools instead of "please reply in JSON" plus regex |
| Tools | Few, distinct, well-described tools. Overlapping tools mean wrong picks |
| Frameworks | Same core everywhere. Adding a framework where one call would do is **over-engineering** (an exam favourite) |

### Common traps
- ❌ "Paste the whole chat history and all docs every time so the agent never forgets." ✅ Memory + summaries + retrieve only what's needed.
- ❌ "Let the model grade its own answer in the same breath." ✅ A separate evaluator step, with a capped retry.
- ❌ "Ask for approval after the action so it's faster." ✅ Approval comes **before** anything irreversible.
- ❌ "Use LangGraph + sub-agents for a single classification." ✅ One API call.
- ❌ "Keep every past mistake in memory forever." ✅ Prune or summarise memory too.

### Practice questions
<details><summary><b>Q1.</b> A task needs research across an unknown number of sources, choosing the next search from what it found. Design?</summary>
An agent with search tools in a loop, with an iteration cap.</details>

<details><summary><b>Q2.</b> A support agent must remember a customer's preferences across conversations, but the context gets huge. Fix?</summary>
Store the preferences in external memory (file/DB/memory tool) and load a short summary into each new conversation. Don't replay all past chats.</details>

<details><summary><b>Q3.</b> Generated test questions are often ambiguous. Which pattern helps most?</summary>
Reflection: a separate evaluator checks each question against criteria and triggers one regeneration with feedback.</details>

<details><summary><b>Q4.</b> An agent will delete cloud resources as part of a cleanup plan. Where does the human go?</summary>
Before execution: the agent proposes a plan, a human approves or edits it, then it runs (planning + human-in-the-loop).</details>

<details><summary><b>Q5.</b> Your code parses the model's JSON with regex and it breaks sometimes. Better approach?</summary>
Structured outputs (a JSON schema in <code>output_config.format</code>) or a strict tool schema, so the reply always matches the shape. Still check <code>stop_reason</code>: <code>max_tokens</code> means cut-off JSON.</details>

<details><summary><b>Q6.</b> A long tutoring chat slowly gets slower and more expensive. Two fixes?</summary>
Trim or compact old history (keep the last N turns plus a summary), and keep the stable system prompt first so it can be cached.</details>

<details><summary><b>Q7.</b> The team asks for LangGraph to classify each support ticket into 5 categories. Response?</summary>
Over-engineering. One API call (with structured output) per ticket, or the Batch API for bulk.</details>

---

## 5. The project: Exam Quiz Coach

📁 [quiz-coach/](quiz-coach/)

A study tool for **this course**. It reads your memory, plans which chapters to quiz, lets you approve the plan, writes a scenario question from that chapter's README, has a separate editor check the question, grades your answer, and remembers what you got wrong. Every step in the UI has badges naming the pattern it uses.

```
memory.json ─► make_plan ─► YOU approve/edit ─► write_question ─► critique ─(rejected? once)─► write_question
   ▲            PLANNING     HUMAN-IN-LOOP       CONTEXT MGMT      REFLECTION
   │                                                   │
   └──────── record(score, missed_concept) ◄── grade ◄─┘ your answer
               MEMORY                       STRUCTURED OUTPUT
```

➡️ Setup and every way to run it: **[§8 Setup from scratch](#8-setup-from-scratch)** and **[§9 Ways to run](#9-ways-to-run-the-project)**.

**What we saw in testing:** on both test runs the editor **rejected the first draft**. Once because the question "gives away the answer", once because it nearly copied a practice question. The regenerated questions were genuinely better. That's reflection earning its keep.

---

## 6. Code walkthrough: [coach.py](quiz-coach/coach.py)
Each section is fenced with a `# ===== PATTERN =====` banner.

- **Context management**
  - [coach.py:51](quiz-coach/coach.py#L51) `load_chapter()` loads **one** chapter's README, not all 24 (~95 KB). [Line 55](quiz-coach/coach.py#L55) strips the practice answers so the question writer can't just copy them.
  - [coach.py:58](quiz-coach/coach.py#L58) `trim_history()` keeps the last 4 chat messages and collapses older ones into a note. It keeps user/assistant roles **alternating** (the API requires it). Used by the tutor at [line 205](quiz-coach/coach.py#L205). The UI shows "history N messages, sent M".
- **Memory**
  - [coach.py:82](quiz-coach/coach.py#L82) `record()` updates scores. [Line 87](quiz-coach/coach.py#L87) keeps only the last 3 misses, because memory needs pruning too.
  - [coach.py:96](quiz-coach/coach.py#L96) `memory_summary()` turns memory into one short line per chapter. **Only this digest** goes into prompts, never the raw log.
- **Structured output**: [coach.py:114](quiz-coach/coach.py#L114) `_json_call()`
  - [Line 120](quiz-coach/coach.py#L120) `output_config={"format": {"type": "json_schema", ...}}` makes Claude's reply match the schema, so `json.loads` is safe.
  - [Line 125](quiz-coach/coach.py#L125) checks `stop_reason` anyway. `max_tokens` would mean truncated JSON.
- **Planning**: [coach.py:135](quiz-coach/coach.py#L135) `make_plan()` decides *what* to do before doing it, based on memory.
- **Human-in-the-loop**: [app.py:82-84](quiz-coach/app.py#L82-L84). The plan is only a proposal. Nothing runs until you approve or edit it.
- **Reflection**
  - [coach.py:167](quiz-coach/coach.py#L167) `critique()` is a **separate** editor call with strict criteria.
  - [coach.py:177](quiz-coach/coach.py#L177) `next_question()`: write, critique, regenerate **at most once**, with the editor's feedback passed into the second attempt.
- **Acting + feeding memory back**: [coach.py:188](quiz-coach/coach.py#L188) `grade()` returns `{score, feedback, missed_concept}`. [app.py:112](quiz-coach/app.py#L112) saves it to memory, so the **next plan** targets your weak chapters.

## 7. Cost (measured, Haiku 5.5)
One full question (plan + write + critique + rewrite + grade) costs **~$0.001**. A tutor reply costs ~$0.0002. A 20-question study session costs about **2 cents**.

---

## 8. Setup from scratch
**Step 1 · Install uv** (one time per computer)
```bash
# macOS / Linux
curl -LsSf https://astral.sh/uv/install.sh | sh
# Windows (PowerShell)
powershell -ExecutionPolicy ByPass -c "irm https://astral.sh/uv/install.ps1 | iex"
```
Reopen the terminal and check with `uv --version`.

**Step 2 · Get an API key** at **console.anthropic.com**: API Keys, Create key, and add a little credit under Billing.

**Step 3 · Install the project**
```bash
cd "07-agent-patterns-and-frameworks/quiz-coach"
uv sync                     # installs anthropic, streamlit, python-dotenv into .venv
cp .env.example .env        # Windows: copy .env.example .env
```
Put your key in `.env`: `ANTHROPIC_API_KEY=sk-ant-...`

**Step 4 · Free check**
```bash
uv run python coach.py --selftest    # "selftest ok". Tests memory, pruning and history trimming, no API
```

**Important: keep the folder layout.** The coach reads the chapter READMEs from the course root (`quiz-coach/../../NN-*/README.md`). If you move `quiz-coach` somewhere else, change `COURSE` at the top of `coach.py` to point at the course folder.

**What's in the folder**
| File | Purpose |
|---|---|
| `coach.py` | all patterns, each under a `# ===== PATTERN =====` banner |
| `app.py`, `klyro.py` | Streamlit UI and styling |
| `memory.json` | created after your first graded answer; your long-term memory |

## 9. Ways to run the project
| Goal | Command | Costs money? |
|---|---|---|
| Full coach UI | `uv run streamlit run app.py`, then open http://localhost:8501 | yes, ~$0.001/question |
| One question in the terminal | `uv run python coach.py` (type your answer, press Enter) | yes |
| Selftest | `uv run python coach.py --selftest` | **no** |
| See your memory digest (what the planner sees) | `uv run python -c "import coach; print(coach.memory_summary(coach.load_memory()))"` | **no** |
| See exactly what one chapter loads | `uv run python -c "import coach; print(coach.load_chapter('05')[:1500])"` | **no** |
| Start fresh | click **Reset memory** in the sidebar, or delete `memory.json` | no |

**How to use it as a real study tool**
1. Make a plan, approve it, and answer 3 questions honestly (don't peek at the README).
2. Use the tutor chat on anything you got wrong.
3. Come back tomorrow: the plan will target your weak chapters (that's the memory pattern working).
4. Before the exam, keep going until every chapter's ring in the sidebar is green (≥ 80%).

**Knobs to play with**
| Change | Where | What you'll learn |
|---|---|---|
| `keep=2` in `trim_history` | `coach.py` | the tutor forgets earlier turns sooner |
| Delete the `critique` step in `next_question` | `coach.py` | question quality drops (no reflection) |
| Make the editor prompt stricter or looser | `critique()` | how evaluator criteria change rejection rate |
| `[-3:]` to `[-10:]` in `record` | `coach.py` | memory grows; the planner prompt gets longer |
| `n=5` in `make_plan` | `coach.py` | longer sessions |

## 10. Troubleshooting
| Symptom | Fix |
|---|---|
| Plan shows no chapters | `COURSE` path is wrong (folder moved), see §8 |
| `AuthenticationError` | Check the key in `.env` |
| `RuntimeError: Claude stopped early: max_tokens` | Rare. Raise `max_tokens` in `_json_call` |
| Memory seems wrong | Open `memory.json` (plain JSON) or reset it |
| Browser WebSocket error | Hard-refresh the tab or try Incognito |

## 11. More use cases for these patterns
| Pattern | Real-world use cases |
|---|---|
| **Memory** | support bot remembers customer preferences; coding agent keeps a project notes file (like `CLAUDE.md`); tutor tracks a learner's weak areas (this project) |
| **Planning** | travel agent drafts an itinerary before booking; migration agent lists files to change before editing; data pipeline agent proposes steps before running jobs |
| **Human-in-the-loop** | approve refunds, deployments, deletes, emails to customers, money transfers |
| **Context management** | RAG (retrieve only relevant chunks); long chats (trim/compact); agents that clear old tool results |
| **Reflection** | code agent runs tests and fixes failures; writer + editor for marketing copy; question/answer generation checked by an evaluator (this project) |
| **Structured output** | extraction into a DB schema; grading with scores; routing labels |
| **Sub-agents** | research fan-out (ch 05); codebase exploration that returns only a summary |

## 12. Exam corner, part 2 (deeper)
**Anthropic's workflow patterns (from "Building effective agents"). Know the names**
| Pattern | What | Example |
|---|---|---|
| **Prompt chaining** | Fixed sequence of calls, each using the last one's output (gates in between) | outline → check → write |
| **Routing** | Classify the input, send it to a specialised prompt/model | support ticket → billing / tech / sales |
| **Parallelization** | *Sectioning* (split the work) or *voting* (same task several times, compare) | multiple reviewers vote on a risky change |
| **Orchestrator-workers** | A lead model splits the task dynamically and delegates | multi-file code change, research (ch 05) |
| **Evaluator-optimizer** | One model generates, another critiques, loop until it's good | this project's write → critique → rewrite |
| **Agent** | Model-driven loop with tools, for open-ended tasks | ch 06 |

**Claude features that implement these patterns**
- **Memory tool** (`memory_20250818`): Claude reads and writes memory files through a tool you host.
- **Context editing**: automatically **clears old tool results** (or thinking) from the conversation.
- **Compaction**: the API **summarises** earlier context when it gets very long. It's different from context editing, which deletes.
- **Prompt caching**: keep the stable system prompt and tools first, so repeated calls are cheaper and faster.
- **Structured outputs**: `output_config.format` (JSON schema) or `strict: true` tools.
- **Agent SDK**: sub-agents, hooks (deterministic guardrails), permission modes, automatic compaction.

**Extra scenario questions**
<details><summary><b>Q8.</b> Incoming emails must go to one of 4 specialised prompts by topic. Pattern?</summary>
Routing: a cheap classifier call (e.g. Haiku with structured output) picks the route.</details>

<details><summary><b>Q9.</b> A contract summary must be highly accurate. You can afford 3 runs. Pattern?</summary>
Parallelization by voting (or evaluator-optimizer): run several times or have an evaluator check, and keep the consistent or approved result.</details>

<details><summary><b>Q10.</b> A long-running agent's context fills with old tool results it no longer needs. Which built-in feature fits?</summary>
Context editing (clear old tool results). Use compaction if you need a summary of earlier turns instead of deleting them.</details>

<details><summary><b>Q11.</b> An agent must remember a user's preferences across separate sessions. Feature?</summary>
Memory (the memory tool, or your own store) with a short summary loaded at session start.</details>

<details><summary><b>Q12.</b> Reflection keeps looping and costs explode. Fix?</summary>
Cap the iterations (e.g. 1–2 retries), make the evaluator's criteria concrete, and stop when it passes.</details>

<details><summary><b>Q13.</b> Which is NOT a reason to pick a framework like LangGraph over the raw API: checkpoints/resume, explicit graph control flow, or "every agent needs a framework"?</summary>
"Every agent needs a framework." Frameworks help with persistence and explicit control. Simple tasks don't need them.</details>

## My Notes
-
