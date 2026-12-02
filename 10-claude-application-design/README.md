# 10 — Claude Application Design

**Video:** 2:24:36 → 2:34:19 · **Domain:** D2 Applications & Integration (33.1%)

> 💰 **API cost: none.** Notes only. Streaming is demonstrated in the [ch 08 API Lab](../08-claude-api-mechanics/api-lab/) (Streaming tab, < $0.001).

> **In one line:** the browser never holds the API key. Your backend holds it, streams Claude's answer to the user, owns the conversation state, and stops the stream when the user leaves.

---

## 1. Reference architecture
```
Browser / mobile ──WebSocket or SSE──▶ Your backend ──HTTPS + SSE──▶ Claude API
   (no API key!)                        - holds the key (env / secret manager)
                                        - auth, rate limiting per user
                                        - prompt assembly, caching, tools
                                        - logging, PII redaction
                                        - DB / vector store / internal APIs
```

## 2. Key design rules
| # | Rule | Why |
|---|---|---|
| 1 | **Never call the API from the browser with your key.** Proxy through your server | anyone can read a key shipped to a browser |
| 2 | The Claude API is **REST + SSE** (one-way stream). For a WebSocket frontend, the backend relays Claude's deltas over the socket | the API itself doesn't speak WebSocket |
| 3 | **Handle disconnects:** cancel the upstream stream when the client leaves | you stop paying for tokens nobody reads |
| 4 | **Stream** anything a user waits on | perceived speed, and no HTTP timeouts |
| 5 | **Stateless API → you own the conversation state** (DB/session store). Trim or summarise long histories | the API remembers nothing between calls |

## 3. Picking the interface
| Need | Choose |
|---|---|
| End users chat, no code | claude.ai / Desktop |
| Agentic coding in terminal / IDE / CI | Claude Code |
| Your own product feature | API + SDK |
| A custom autonomous agent | Agent SDK (or Managed Agents for hosted) |
| Existing AWS / GCP / Azure billing, IAM, data residency | Bedrock / Vertex / Foundry |

## 4. Common app shapes
| App | Key features |
|---|---|
| Chatbot / support | streaming, cached system prompt + policies, history trimming, escalation to a human |
| RAG Q&A | retrieve top-k chunks, put them in XML tags, ask for citations, allow "not found" |
| Extraction pipeline | structured outputs + validation, Haiku, Batches if offline |
| Coding assistant | agent loop, file tools, sandbox, hooks |
| Content generation | evaluator–optimiser, Batches for bulk |

## 5. WebSocket relay sketch (FastAPI)
```python
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
import anthropic
app, client = FastAPI(), anthropic.AsyncAnthropic()

@app.websocket("/chat")
async def chat(ws: WebSocket):
    await ws.accept()
    prompt = await ws.receive_text()
    try:
        async with client.messages.stream(model="claude-haiku-5-5", max_tokens=1000,
                messages=[{"role": "user", "content": prompt}]) as s:
            async for t in s.text_stream:
                await ws.send_text(t)
    except WebSocketDisconnect:
        pass   # leaving the `async with` closes the upstream stream → stops token spend
```

## 6. Real-world use cases
| Product | Design decision |
|---|---|
| Customer support widget on a website | backend proxy + SSE streaming + cached policy prompt |
| Internal "ask the handbook" tool | RAG with citations + "not found" option |
| Mobile app summarising notes | backend holds the key; per-user rate limits |
| Bank on AWS with strict residency | Claude via Bedrock in the right region |

## 7. Exam corner
**Traps**
- ❌ "Put the key in the React env vars, it's hidden." ✅ Bundled env vars are public. Use a backend.
- ❌ "Claude API supports WebSockets directly." ✅ It's SSE; your backend relays.
- ❌ "Keep streaming even after the user disconnects so the answer is ready." ✅ Cancel it; you pay for every token.

<details><summary><b>Q1.</b> A React app ships with the API key in its bundled env vars. Fix?</summary>
Move the calls to a backend that holds the key, and rotate the exposed key.</details>

<details><summary><b>Q2.</b> The frontend uses WebSockets. How do you stream Claude's reply?</summary>
The backend calls Claude with streaming (SSE) and forwards each text delta over the WebSocket.</details>

<details><summary><b>Q3.</b> Users close the tab mid-answer, and costs are higher than expected. Fix?</summary>
Detect the disconnect and close the upstream stream so generation stops.</details>

<details><summary><b>Q4.</b> Where does a multi-turn chat's history live?</summary>
In your own store (DB/session). The API is stateless, so you resend (trimmed) history each call.</details>

<details><summary><b>Q5.</b> An HR team wants answers grounded in the policy PDF, with sources. App shape?</summary>
RAG: retrieve relevant chunks, put them in XML tags, require citations, and allow "not found".</details>

## My Notes
-
