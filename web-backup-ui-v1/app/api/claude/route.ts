// The only place your API key touches a server: this route, running on your own machine.
//
// What it guarantees, whatever the browser sends:
//   • the key comes from a request header, is used for one upstream call, and is never stored or logged
//   • same-origin requests only (another website can't use this route)
//   • model is forced to Haiku 5.5, max_tokens is capped, payload size is capped
//   • only client tools you define are allowed: no paid server tools (web search, code execution)
//   • a small per-minute rate limit, so a runaway loop can't burn credit
//   • if your tab closes mid-stream, the upstream request is aborted

const MODEL = "claude-haiku-5-5";
const MAX_OUT = 300;
const MAX_BODY_CHARS = 12_000;
const LIMIT_PER_MIN = 20;
const KEY_RE = /^sk-ant-[A-Za-z0-9_-]{20,200}$/;

let windowStart = 0;
let windowCount = 0; // ponytail: in-memory counter, fine for a single local dev server

function fail(status: number, message: string) {
  return Response.json({ type: "error", error: { type: "local_guard", message } }, { status });
}

type ToolDef = { name: string; description: string; input_schema: Record<string, unknown> };

function cleanTools(tools: unknown): ToolDef[] | undefined {
  if (tools === undefined) return undefined;
  if (!Array.isArray(tools) || tools.length > 3) throw new Error("At most 3 tools.");
  return tools.map((t) => {
    // A "type" field means a server tool (web_search_..., code_execution_...), which costs extra. Refuse.
    if (!t || typeof t !== "object" || "type" in t) throw new Error("Only client tools are allowed.");
    const { name, description, input_schema } = t as ToolDef;
    if (typeof name !== "string" || typeof description !== "string" || typeof input_schema !== "object")
      throw new Error("Each tool needs name, description, input_schema.");
    return { name, description, input_schema };
  });
}

export async function POST(req: Request) {
  // 1. Same-origin only
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) return fail(403, "Cross-origin requests are blocked.");

  // 2. Key shape
  const key = req.headers.get("x-user-api-key") ?? "";
  if (!KEY_RE.test(key)) return fail(401, "That doesn't look like an Anthropic API key (sk-ant-…).");

  // 3. Rate limit
  const now = Date.now();
  if (now - windowStart > 60_000) {
    windowStart = now;
    windowCount = 0;
  }
  if (++windowCount > LIMIT_PER_MIN) return fail(429, `Local limit: ${LIMIT_PER_MIN} calls per minute.`);

  // 4. Body: size cap and whitelist
  const raw = await req.text();
  if (raw.length > MAX_BODY_CHARS) return fail(413, "Request too large for the playground.");
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "Body must be JSON.");
  }

  const endpoint = body.endpoint === "count_tokens" ? "count_tokens" : "messages";
  const p = (body.payload ?? {}) as Record<string, unknown>;
  if (!Array.isArray(p.messages) || p.messages.length === 0 || p.messages.length > 6) return fail(400, "1–6 messages required.");

  let tools: ToolDef[] | undefined;
  try {
    tools = cleanTools(p.tools);
  } catch (e) {
    return fail(400, (e as Error).message);
  }

  const upstreamBody: Record<string, unknown> = { model: MODEL, messages: p.messages };
  if (typeof p.system === "string") upstreamBody.system = p.system.slice(0, 2000);
  if (tools) upstreamBody.tools = tools;
  if (p.tool_choice && typeof p.tool_choice === "object") upstreamBody.tool_choice = p.tool_choice;
  if (endpoint === "messages") {
    upstreamBody.max_tokens = Math.min(Math.max(1, Number(p.max_tokens) || 200), MAX_OUT);
    if (p.stream === true) upstreamBody.stream = true;
  }

  // 5. Forward. The key goes only to api.anthropic.com, only in this header.
  let upstream: Response;
  try {
    upstream = await fetch(`https://api.anthropic.com/v1/${endpoint === "count_tokens" ? "messages/count_tokens" : "messages"}`, {
      method: "POST",
      signal: req.signal, // tab closed -> upstream aborted -> billing stops
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify(upstreamBody),
    });
  } catch {
    return fail(502, "Couldn't reach api.anthropic.com. Check your connection.");
  }

  // Pass Anthropic's real status and body through: seeing a genuine 401 or 529 is part of learning.
  return new Response(upstream.body, {
    status: upstream.status,
    headers: {
      "content-type": upstream.headers.get("content-type") ?? "application/json",
      "cache-control": "no-store",
    },
  });
}
