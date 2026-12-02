# CCDV Zero to Hero (personal study site)

A local website for the Claude Certified Developer course. It has all 24 topics in learning order, each starting with the architecture decision behind it. It also has a 148-question MCQ quiz, a progress tracker and a small API playground. Light and dark themes are both available.

## Run it

```bash
cd web
npm install        # first time only
npm run dev        # http://127.0.0.1:3000
```

The site has to run as a Next.js server, not as a static export, because the Playground needs the `/api/claude` route. The dev and start scripts bind to `127.0.0.1`, so only your machine can reach it.

## What's where

| Path | What |
|---|---|
| `content/topics-a.ts`, `topics-b.ts`, `topics-c.ts` | Topic text: architect's view, easy points, example, diagram, code, apps, alternatives, traps, sources |
| `content/index.ts` | The 0 → hero order (9 layers), domain weights, the 5 principles |
| `content/quiz.ts` | All 148 questions. `options[0]` is the correct answer; the quiz shuffles them |
| `content/sources.ts` | Doc links (all checked to resolve on 2 Dec 2026) |
| `app/api/claude/route.ts` | The only server code: guarded proxy to the Claude API for the Playground |
| `lib/store.ts` | localStorage/sessionStorage via `useSyncExternalStore` |
| `app/globals.css` | Theme tokens (light + dark), animations, reduced-motion rules |

To edit a topic, change its object in `content/topics-*.ts`. Pages and the sidebar tree update automatically.

## API key safety (Playground)

- The key is kept in **sessionStorage** for the current tab and is erased when the tab closes.
- It is sent only to `/api/claude` on 127.0.0.1, which forwards it to `api.anthropic.com` and never stores or logs it.
- The route enforces the following, whatever the browser sends:
  - same-origin requests only
  - model `claude-haiku-5-5`
  - `max_tokens` ≤ 300
  - request body ≤ 12 KB
  - client tools only (no paid server tools)
  - 20 calls per minute
  - the upstream call is aborted if the tab closes
- The CSP rule `connect-src 'self'` means the page can't send data to any other address.
- Use a separate key with a low spend limit.

## Checks (all free)

```bash
npm run lint
npm run build
```
