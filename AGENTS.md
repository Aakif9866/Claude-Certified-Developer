# AGENTS.md — study workflow for this repo

## Current goal
Finish **Domain D2 (Applications & Integration, 33.1%, topics 08–11)** first, chunk by chunk with questions. Don't move to other domains until D2 is done.

## "continue from D2"
When the user says **"continue from D2"** (or "D2 loop: next chunk"):
1. Read `000-Learning Notes/D2/learning_plan.txt`.
2. Look at the progress log and find the first unfinished item: open re-check questions first, then the first unchecked `[ ]` chunk.
3. Run the loop from there.

## The loop (one chunk at a time)
1. **Read (~5 min):** taken from that topic's `README.md` (e.g. `08-claude-api-mechanics/README.md`).
2. **Questions:** 3–4+ on that chunk only: recall, scenario and trap questions.
3. **User answers**, then mark each OK / PARTIAL / WRONG, correct it, and give a one-line rule to remember.
4. Score below 3/4 → one re-check question on the miss.
5. Every 3 chunks → 5 mixed review questions on earlier chunks.
6. After each chunk: tick it in `learning_plan.txt`, add a line to the progress log, and write `000-Learning Notes/D2/<chunk>_<topic>.txt` (rules, examples, questions).

## How to teach (user's explicit preference)
- **Clear, from-scratch examples for every idea:** wrong code → right code → the actual JSON that comes back.
- **Real applications:** tie each concept to a real app scenario (chatbot, support bot, document pipeline...).
- No vague one-liners. Stay inside the current chunk, and only ask what the examples prepared the user for.

## Constraints
- **API budget is about $4.** Never make live Claude calls without asking. Verify with free runs instead (fake models, `--selftest`).
- Python: always `uv` (`uv run`, `uv add`), never pip.

## Folders
- `000-Own Notes/`: the user's own notes (`YYYY-MM-DD_notes.txt`). Don't write here unless asked.
- `000-Learning Notes/<domain>/`: notes we make together, one folder per domain.
- `01-…` to `24-…`: topic READMEs and labs (the source material).
- `web/`: the Next.js study site (has its own `web/AGENTS.md`).
