# AGENTS.md — study workflow for this repo

## Current goal
Finish **Domain D2 (Applications & Integration, 33.1%, topics 08–11)** first, chunk by chunk with questions. Don't move to other domains until D2 is done.

Full path for all 8 domains (order, weights, time): `000-Learning Notes/STUDY_PATH.txt`. Each domain has its own `000-Learning Notes/<D#>/learning_plan.txt`.

## "continue from D2" (or any domain: "continue from D5"...)
When the user says **"continue from D<n>"** (or "D2 loop: next chunk"):
1. Read `000-Learning Notes/D<n>/learning_plan.txt`.
2. Look at the progress log and find the first unfinished item: open re-check or paused review questions first, then due REVISION items, then the first unchecked `[ ]` chunk.
3. Run the loop from there.

## The loop (one chunk at a time)
1. **Read (~5 min, keep this size):** taken from that topic's `README.md` (e.g. `08-claude-api-mechanics/README.md`). Explain the background before the rule: what the thing is, why it exists, and what happens step by step. Assume no prior knowledge.
2. **Doubts pause:** end the reading with "Any doubts?" and **do not ask questions yet**. Answer the user's doubts with more examples until they say go.
3. **Questions:** 3–4+ on that chunk only. **Mostly exam-style MCQs** (scenario + A–D with plausible distractors, like the real exam), plus a recall question where it helps.
4. **Clarify:** mark each answer OK / PARTIAL / WRONG and give a one-line rule. For any WRONG or "not sure", re-explain from scratch with a new walkthrough, not just the answer.
5. Score below 3/4 → one re-check question on the miss.
6. Every 3 chunks → 5 mixed review questions on earlier chunks.
7. After each chunk: tick it in `learning_plan.txt`, add a line to the progress log, and write `000-Learning Notes/D2/<chunk>_<topic>.txt` (rules, examples, questions).

## How to teach (user's explicit preference)
- **Context first:** before code, explain in plain words what the concept is and why it exists (e.g. "Claude can't run code, so tool use means..."). Show multi-step flows as a numbered timeline with the JSON at every step.
- **Clear, from-scratch examples for every idea:** wrong code → right code → the actual JSON that comes back.
- **Real applications:** tie each concept to a real app scenario (chatbot, support bot, document pipeline...).
- No vague one-liners. Stay inside the current chunk, and only ask what the examples prepared the user for.
- **Reading format:** a proper technical explanation (~5 min read: what it is, how it works, the JSON/code, wrong vs right) with ONE concrete app example running through it. **No separate analogy "Part 2" story** (user: feels inconsistent). Then "Any doubts?". If the user asks for a diagram or runnable demo, give one.
- **SHORT text, always.** One running app story per chunk + short examples + the correct answer. No long walls of text, no long re-teach essays. Clarify = short table (mark + correct answer) + at most a few lines per miss.
- **Always score every chunk** (e.g. `2.5/5`) and log it. If the score is low, don't block on a re-check: log the misses as REVISION items and go to the next chunk unless the user asks for a re-check.

## Constraints
- **API budget is about $4.** Never make live Claude calls without asking. Verify with free runs instead (fake models, `--selftest`).
- Python: always `uv` (`uv run`, `uv add`), never pip.

## Folders
- `000-Own Notes/`: the user's own notes (`YYYY-MM-DD_notes.txt`). Don't write here unless asked.
- `000-Learning Notes/<domain>/`: notes we make together, one folder per domain.
- `01-…` to `24-…`: topic READMEs and labs (the source material).
- `web/`: the Next.js study site (has its own `web/AGENTS.md`).
