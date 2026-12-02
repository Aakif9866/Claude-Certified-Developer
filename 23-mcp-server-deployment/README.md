# 23 — MCP Server Deployment

**Video:** 7:25:44 ⚠️ (use the player's markers) · **Domain:** D8 Tools & MCP (10.6%)

> 💰 **API cost: none.** The project ([notes-mcp/](notes-mcp/)) is an MCP server: it **never calls Claude**, Claude calls *it*. Its selftest and the MCP Inspector are free. Connecting it to Claude Code uses your subscription (keep `ANTHROPIC_API_KEY` out of your shell profile so Claude Code doesn't bill the API key).

> **In one line:** MCP (Model Context Protocol) is the **standard plug**: build one tool server and it works in every MCP-capable app. Tools = model-controlled, resources = app-controlled, prompts = user-controlled. Local → stdio, shared/remote → Streamable HTTP + OAuth.

---

## 1. Architecture
```
 Host (Claude Desktop / Claude Code / your app)
   ├─ MCP client ──stdio──────────────▶ local server (subprocess)
   └─ MCP client ──Streamable HTTP────▶ remote server (OAuth + TLS)
                     JSON-RPC 2.0 messages
```
One MCP client per server, inside the host.

## 2. Server primitives: who controls each
| Primitive | Controlled by | What | Example |
|---|---|---|---|
| **Tools** | **Model** | actions | `create_ticket`, `query_db` |
| **Resources** | **Application** | read-only data by URI | `file://...`, `notes://all` |
| **Prompts** | **User** | reusable templates (often slash commands) | `/summarise-pr` |

Client-side features: **sampling** (the server asks the host's LLM to generate), **roots** (which folders the server may touch), **elicitation** (the server asks the user for input).

## 3. Transports
| | stdio | Streamable HTTP |
|---|---|---|
| Runs as | local subprocess (stdin/stdout) | network service |
| Users | single user, local | many clients, shared / remote |
| Auth | none needed | **OAuth**, TLS |
| Gotcha | **never print logs to stdout** (breaks the protocol). Log to stderr | deploy, scale, secure it |

The older HTTP+SSE transport is **deprecated**.
**Rule:** local + single user → **stdio**. Shared or remote → **Streamable HTTP + auth**.

---

## 4. The project: a Notes MCP server

📁 [notes-mcp/server.py](notes-mcp/server.py): one file with all three primitives.

| Primitive | Name | Does |
|---|---|---|
| Tool | `add_note(text)` | saves a note (validates: not empty, ≤ 500 chars) |
| Tool | `search_notes(query)` | finds notes containing the text |
| Resource | `notes://all` | every note, read-only |
| Prompt | `summarise_notes` | "summarise my notes in 3 bullets" |

> **SDK version note:** this uses **mcp 2.x**, where the class is `MCPServer` (`from mcp.server.mcpserver import MCPServer`). Course videos and older docs use **mcp 1.x** `FastMCP` (`from mcp.server.fastmcp import FastMCP`). The decorators (`@mcp.tool()`, `@mcp.resource()`, `@mcp.prompt()`) work the same in both.

```python
from mcp.server.mcpserver import MCPServer      # mcp 1.x: from mcp.server.fastmcp import FastMCP
mcp = MCPServer("notes")

@mcp.tool()
def add_note(text: str) -> str:
    """Save a short note for later. Use when the user asks you to remember something."""
    ...

@mcp.resource("notes://all")
def all_notes() -> str:
    """Every saved note, one per line."""
    ...

@mcp.prompt()
def summarise_notes() -> str:
    return "Read the notes://all resource and summarise my notes in 3 short bullets."

mcp.run()                              # stdio (default)
# mcp.run(transport="streamable-http") # remote
```
Docstrings become the descriptions the model reads, so write them like tool descriptions ([ch 22](../22-tool-implementation/README.md)).

### Setup
```bash
# once per computer: install uv (Windows command in ch 06 README §9)
curl -LsSf https://astral.sh/uv/install.sh | sh

cd 23-mcp-server-deployment/notes-mcp
uv sync                                   # installs the mcp package
uv run python server.py --selftest        # free: tests tools + lists all primitives
```

### Ways to run
| Goal | Command | Needs |
|---|---|---|
| Free selftest | `uv run python server.py --selftest` | nothing |
| **Inspect it visually** (click tools, read the resource) | `npx @modelcontextprotocol/inspector uv run python server.py` | Node.js 18+ |
| Add to **Claude Code** (this project only) | `claude mcp add notes -- uv run --directory "$(pwd)" python server.py` | Claude Code |
| Share with the team | commit a `.mcp.json` (example below) | Claude Code |
| Run as a **remote** server | `uv run python server.py --http` → `http://127.0.0.1:8000/mcp` | (add OAuth + TLS before exposing it) |

`.mcp.json` at a project root (commit it):
```json
{
  "mcpServers": {
    "notes": {
      "command": "uv",
      "args": ["run", "--directory", "/absolute/path/to/notes-mcp", "python", "server.py"]
    }
  }
}
```

**Try in Claude Code** after adding it: run `/mcp` to see it connected; ask *"remember that my exam is on Friday"* (it calls `add_note`); ask *"what did I ask you to remember?"* (`search_notes`); use the `summarise_notes` prompt from the `/` menu.

**Extend it:** add a `delete_note(number)` tool, then add a check to `_selftest()`.

---

## 5. From the Messages API
The **MCP connector** lets the Messages API call **remote** MCP servers directly: `mcp_servers=[{type: "url", url, name}]` plus a matching `mcp_toolset` tool entry (beta). Local stdio servers need a host like Claude Code/Desktop.

## 6. Deployment checklist (remote)
- [ ] Streamable HTTP behind TLS
- [ ] OAuth (per-user auth), least-privilege scopes
- [ ] Input validation on every tool argument (like `add_note`'s length check)
- [ ] Rate limiting, logging (to stderr / a log system), monitoring
- [ ] Concise tool outputs
- [ ] Versioned and reviewed like any dependency

## 7. Real-world use cases
| Integration | Primitive mix |
|---|---|
| Jira / Linear | tools: `create_issue`, `search_issues`; prompts: `/triage` |
| Company wiki | resources: pages by URI; tool: `search_wiki` |
| Database (read-only) | tool: `run_select`; resource: schema description |
| Local files on one laptop | stdio server with roots limited to one folder |
| Team-wide CRM access | remote Streamable HTTP server with OAuth |

## 8. Exam corner
**Traps**
- ❌ `print()` debug output in a stdio server. ✅ Log to stderr (stdout carries the protocol).
- ❌ HTTP+SSE for new remote servers. ✅ Streamable HTTP (SSE transport is deprecated).
- ❌ A separate custom tool per app for the same integration. ✅ One MCP server.

<details><summary><b>Q1.</b> One Jira integration must work from Claude Desktop, Claude Code and the team's own agent app. What do you build?</summary>
One MCP server.</details>

<details><summary><b>Q2.</b> A server reads files on one developer's laptop. Which transport?</summary>
stdio.</details>

<details><summary><b>Q3.</b> Which primitive is user-controlled and often appears as a slash command?</summary>
Prompts.</details>

<details><summary><b>Q4.</b> A stdio server works in the Inspector but breaks when debug output is added. Why?</summary>
It prints to stdout, which corrupts the JSON-RPC stream. Log to stderr.</details>

<details><summary><b>Q5.</b> A remote MCP server will serve the whole company. Two must-haves?</summary>
Streamable HTTP over TLS, and OAuth with least-privilege scopes (plus input validation).</details>

<details><summary><b>Q6.</b> Read-only data the app attaches as context, addressed by URI. Which primitive?</summary>
A resource.</details>

## My Notes
-
