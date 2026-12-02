"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { addSpend, useApiKey, useSpend } from "@/lib/store";

const PRICE_IN = 0.1 / 1e6; // Haiku 5.5, $ per token
const PRICE_OUT = 0.5 / 1e6;
const KEY_RE = /^sk-ant-[A-Za-z0-9_-]{20,200}$/;

type Usage = { input_tokens?: number; output_tokens?: number };
type Block = { type: string; text?: string; id?: string; name?: string; input?: Record<string, unknown> };
type Msg = { content?: Block[]; stop_reason?: string; usage?: Usage; error?: { message: string }; input_tokens?: number };

const cost = (u?: Usage) => (u?.input_tokens ?? 0) * PRICE_IN + (u?.output_tokens ?? 0) * PRICE_OUT;
const fmt$ = (n: number) => (n === 0 ? "$0" : n < 0.0001 ? "<$0.0001" : `$${n.toFixed(4)}`);

function useClaude() {
  const [key] = useApiKey();

  async function call(endpoint: "messages" | "count_tokens", payload: Record<string, unknown>, signal?: AbortSignal) {
    const res = await fetch("/api/claude", {
      method: "POST",
      signal,
      headers: { "content-type": "application/json", "x-user-api-key": key },
      body: JSON.stringify({ endpoint, payload }),
    });
    const json = (await res.json()) as Msg;
    if (!res.ok) throw new Error(`${res.status}: ${json.error?.message ?? "request failed"}`);
    if (endpoint === "messages") addSpend(cost(json.usage));
    return json;
  }

  // Reads the raw Server-Sent Events, calling onEvent for each one.
  async function stream(payload: Record<string, unknown>, onEvent: (type: string, data: Record<string, unknown>) => void, signal?: AbortSignal) {
    const res = await fetch("/api/claude", {
      method: "POST",
      signal,
      headers: { "content-type": "application/json", "x-user-api-key": key },
      body: JSON.stringify({ endpoint: "messages", payload: { ...payload, stream: true } }),
    });
    if (!res.ok || !res.body) {
      const j = (await res.json().catch(() => ({}))) as Msg;
      throw new Error(`${res.status}: ${j.error?.message ?? "request failed"}`);
    }
    const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
    let buf = "";
    let usage: Usage = {};
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += value;
      let cut;
      while ((cut = buf.indexOf("\n\n")) >= 0) {
        const block = buf.slice(0, cut);
        buf = buf.slice(cut + 2);
        const type = /^event: (.*)$/m.exec(block)?.[1];
        const data = /^data: (.*)$/m.exec(block)?.[1];
        if (!type || !data) continue;
        const parsed = JSON.parse(data);
        if (type === "message_start") usage = { ...parsed.message?.usage };
        if (type === "message_delta") usage.output_tokens = parsed.usage?.output_tokens;
        onEvent(type, parsed);
      }
    }
    addSpend(cost(usage));
  }

  return { ready: KEY_RE.test(key), call, stream };
}

// ── Key panel ────────────────────────────────────────────────────────────
function KeyPanel() {
  const [key, setKey] = useApiKey();
  const [spend, setSpend] = useSpend();
  const [draft, setDraft] = useState("");
  const [err, setErr] = useState("");
  const saved = KEY_RE.test(key);

  return (
    <section className="card p-6 space-y-4" aria-labelledby="key-h">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 id="key-h" className="font-medium">
          Your Anthropic API key
        </h2>
        <span className="label">Session spend: {fmt$(spend)}</span>
      </div>

      {saved ? (
        <div className="flex items-center justify-between gap-4 flex-wrap rounded-md bg-ok-soft px-4 py-3">
          <span className="font-mono text-sm">
            ✓ {key.slice(0, 10)}…{key.slice(-4)} <span className="text-muted">(this tab only)</span>
          </span>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setKey(null);
              setSpend(null);
            }}
          >
            Forget key
          </button>
        </div>
      ) : (
        <form
          className="flex flex-col sm:flex-row gap-3"
          onSubmit={(e) => {
            e.preventDefault();
            const k = draft.trim();
            if (!KEY_RE.test(k)) return setErr("That doesn't look like an Anthropic key. It should start with sk-ant-.");
            setKey(k);
            setDraft("");
            setErr("");
          }}
        >
          <label className="flex-1">
            <span className="sr-only">API key</span>
            <input
              type="password"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="sk-ant-…"
              autoComplete="off"
              spellCheck={false}
              className="w-full min-h-11 rounded-md border border-line bg-bg px-3 font-mono text-sm focus:border-accent outline-none transition-colors"
              aria-describedby="key-help"
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={!draft}>
            Use for this tab
          </button>
        </form>
      )}
      {err && (
        <p className="text-sm text-bad" role="alert">
          {err}
        </p>
      )}
      <ul id="key-help" className="text-sm text-muted space-y-1">
        <li>• Kept in this tab&apos;s sessionStorage. Closing the tab erases it. Never saved to localStorage, cookies or disk.</li>
        <li>• Sent only to this app&apos;s own /api/claude route on your machine, which forwards it to api.anthropic.com and forgets it.</li>
        <li>• The route forces Haiku 5.5, caps output at 300 tokens, blocks paid server tools and allows 20 calls a minute.</li>
        <li>
          • Tip: create a separate key with a small spend limit in the Anthropic Console just for this.{" "}
          <Link className="prose-link" href="/privacy">
            Privacy details
          </Link>
        </li>
      </ul>
    </section>
  );
}

// ── Shared simulation frame ──────────────────────────────────────────────
function Sim({ n, title, teaches, est, children }: { n: string; title: string; teaches: string; est: string; children: React.ReactNode }) {
  return (
    <section className="card p-6 space-y-5" data-reveal>
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="label !text-accent">Simulation {n}</p>
          <h2 className="mt-1 text-xl font-medium">{title}</h2>
          <p className="mt-1 text-sm text-muted max-w-xl">{teaches}</p>
        </div>
        <span className="label rounded border border-line px-2 py-1">≈ {est}</span>
      </div>
      {children}
    </section>
  );
}

function ErrorLine({ msg }: { msg: string }) {
  if (!msg) return null;
  return (
    <p className="rounded-md bg-bad-soft px-4 py-3 text-sm font-mono" role="alert">
      {msg}
    </p>
  );
}

// 1 ── stop_reason ─────────────────────────────────────────────────────────
function StopReasons({ api }: { api: ReturnType<typeof useClaude> }) {
  const [rows, setRows] = useState<{ cap: number; stop: string; text: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const run = async () => {
    setBusy(true);
    setErr("");
    setRows([]);
    try {
      for (const cap of [200, 12]) {
        const r = await api.call("messages", {
          max_tokens: cap,
          messages: [{ role: "user", content: "In two sentences, why do chat apps stream their answers?" }],
        });
        setRows((x) => [...x, { cap, stop: r.stop_reason ?? "?", text: r.content?.find((b) => b.type === "text")?.text ?? "" }]);
      }
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <Sim n="01" title="stop_reason: finished or cut off?" teaches="Same question twice: once with room to answer, once with max_tokens = 12. Watch stop_reason change from end_turn to max_tokens." est="$0.0001">
      <button type="button" className="btn btn-primary" disabled={!api.ready || busy} onClick={run}>
        {busy ? "Running…" : "Run 2 calls"}
      </button>
      <ErrorLine msg={err} />
      <div className="grid sm:grid-cols-2 gap-3">
        {rows.map((r) => (
          <div key={r.cap} className="rounded-md border border-line p-4 slide-in">
            <p className="label">max_tokens = {r.cap}</p>
            <p className={`mt-1 font-mono ${r.stop === "end_turn" ? "text-ok" : "text-bad"}`}>stop_reason: {r.stop}</p>
            <p className="mt-2 text-sm text-muted">{r.text}</p>
          </div>
        ))}
      </div>
    </Sim>
  );
}

// 2 ── Streaming events ────────────────────────────────────────────────────
function StreamViewer({ api }: { api: ReturnType<typeof useClaude> }) {
  const [events, setEvents] = useState<{ type: string; detail: string }[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const ctrl = useRef<AbortController | null>(null);
  const run = async () => {
    setBusy(true);
    setErr("");
    setEvents([]);
    setText("");
    ctrl.current = new AbortController();
    try {
      await api.stream(
        { max_tokens: 120, messages: [{ role: "user", content: "Explain prompt caching to a new developer in 3 short sentences." }] },
        (type, data) => {
          let detail = "";
          const delta = data.delta as { type?: string; text?: string; stop_reason?: string } | undefined;
          if (type === "content_block_delta" && delta?.type === "text_delta") {
            detail = JSON.stringify(delta.text);
            setText((t) => t + (delta.text ?? ""));
          } else if (type === "message_delta") detail = `stop_reason=${delta?.stop_reason}`;
          else if (type === "message_start") detail = "usage so far: input tokens";
          setEvents((e) => [...e, { type, detail }]);
        },
        ctrl.current.signal,
      );
    } catch (e) {
      if ((e as Error).name !== "AbortError") setErr((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <Sim n="02" title="Live Server-Sent Events" teaches="Every raw event from a real streamed reply, in order. Hit stop mid-way: the route aborts the upstream request, so generation and billing stop too." est="$0.0001">
      <div className="flex gap-3">
        <button type="button" className="btn btn-primary" disabled={!api.ready || busy} onClick={run}>
          {busy ? "Streaming…" : "Stream a reply"}
        </button>
        {busy && (
          <button type="button" className="btn btn-ghost" onClick={() => ctrl.current?.abort()}>
            Stop
          </button>
        )}
      </div>
      <ErrorLine msg={err} />
      {(text || events.length > 0) && (
        <div className="grid lg:grid-cols-2 gap-4">
          <div className="rounded-md border border-line p-4">
            <p className="label mb-2">What the user sees</p>
            <p className={busy ? "caret" : ""}>{text}</p>
          </div>
          <ol className="rounded-md border border-line p-4 max-h-72 overflow-y-auto font-mono text-xs space-y-1" aria-label="Events">
            {events.map((e, i) => (
              <li key={i} className="slide-in flex gap-3">
                <span className="text-muted tabular-nums w-6">{i + 1}</span>
                <span className={e.type === "content_block_delta" ? "" : "text-accent"}>{e.type}</span>
                <span className="text-muted truncate">{e.detail}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Sim>
  );
}

// 3 ── Tool loop ───────────────────────────────────────────────────────────
const ORDERS: Record<string, string> = {
  "4412": "Shipped on 28 Nov via BlueDart, arriving 3 Dec.",
  "4413": "Payment pending. Not shipped yet.",
};
const ORDER_TOOL = {
  name: "get_order_status",
  description: "Look up an order by its 4-digit order number. Use for any 'where is my order' question. Returns status and ETA, or an error if the number doesn't exist.",
  input_schema: { type: "object", properties: { order_id: { type: "string" } }, required: ["order_id"] },
};

function ToolLoop({ api }: { api: ReturnType<typeof useClaude> }) {
  const [q, setQ] = useState("Where are my orders 4412 and 9999?");
  const [steps, setSteps] = useState<{ who: string; text: string; tone?: string }[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const run = async () => {
    setBusy(true);
    setErr("");
    const log = (who: string, text: string, tone?: string) => setSteps((s) => [...s, { who, text, tone }]);
    setSteps([]);
    log("user", q);
    try {
      const messages: unknown[] = [{ role: "user", content: q }];
      for (let turn = 0; turn < 3; turn++) {
        const r = await api.call("messages", { max_tokens: 300, tools: [ORDER_TOOL], messages });
        log("claude", `stop_reason: ${r.stop_reason}`, "accent");
        messages.push({ role: "assistant", content: r.content });
        if (r.stop_reason !== "tool_use") {
          log("claude", r.content?.find((b) => b.type === "text")?.text ?? "");
          break;
        }
        const results = (r.content ?? [])
          .filter((b) => b.type === "tool_use")
          .map((b) => {
            const id = String(b.input?.order_id ?? "");
            const hit = ORDERS[id];
            log("your code", `${b.name}(${JSON.stringify(b.input)}) → ${hit ?? "ORDER_NOT_FOUND"}`, hit ? undefined : "bad");
            return { type: "tool_result", tool_use_id: b.id, content: hit ?? `ORDER_NOT_FOUND: no order ${id}. Valid numbers are 4 digits.`, is_error: !hit };
          });
        messages.push({ role: "user", content: results }); // ONE message with ALL results
        log("your code", `sent ${results.length} tool_result block(s) in one message`);
      }
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <Sim n="03" title="A real tool loop" teaches="Claude asks for get_order_status. Your browser runs it on a fake order table and sends all results back in one message. Order 9999 returns is_error, and Claude handles it gracefully." est="$0.0003">
      <label className="block">
        <span className="label">Customer message</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={200} className="mt-2 w-full min-h-11 rounded-md border border-line bg-bg px-3 focus:border-accent outline-none" />
      </label>
      <button type="button" className="btn btn-primary" disabled={!api.ready || busy || !q.trim()} onClick={run}>
        {busy ? "Looping…" : "Run the loop"}
      </button>
      <ErrorLine msg={err} />
      <ol className="space-y-2">
        {steps.map((s, i) => (
          <li key={i} className="slide-in grid grid-cols-[96px_1fr] gap-3 text-sm">
            <span className="label pt-0.5">{s.who}</span>
            <span className={`font-mono text-[13px] ${s.tone === "accent" ? "text-accent" : s.tone === "bad" ? "text-bad" : ""}`}>{s.text}</span>
          </li>
        ))}
      </ol>
    </Sim>
  );
}

// 4 ── Structured extraction ───────────────────────────────────────────────
const CONTACT_TOOL = {
  name: "save_contact",
  description: "Save a sales lead extracted from the text. Use null for anything not stated; never guess.",
  input_schema: {
    type: "object",
    properties: {
      name: { type: ["string", "null"] },
      company: { type: ["string", "null"] },
      email: { type: ["string", "null"] },
      budget_usd: { type: ["number", "null"] },
      urgency: { type: "string", enum: ["low", "medium", "high"] },
    },
    required: ["name", "company", "email", "budget_usd", "urgency"],
  },
};

function Extraction({ api }: { api: ReturnType<typeof useClaude> }) {
  const [text, setText] = useState("hey, Priya from Tandem Logistics here. we need the fleet dashboard live before our Jan audit, budget is around 12k. reach me at priya.n@tandem.example");
  const [out, setOut] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const run = async () => {
    setBusy(true);
    setErr("");
    setOut("");
    try {
      const r = await api.call("messages", {
        max_tokens: 200,
        tools: [CONTACT_TOOL],
        tool_choice: { type: "tool", name: "save_contact" }, // forced: the reply MUST be this tool call
        messages: [{ role: "user", content: `<email>\n${text}\n</email>` }],
      });
      const call = r.content?.find((b) => b.type === "tool_use");
      setOut(JSON.stringify(call?.input ?? {}, null, 2));
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <Sim n="04" title="Guaranteed JSON with a forced tool" teaches="tool_choice forces Claude to answer with save_contact, so the output always matches the schema. Nullable fields stop it inventing values. Try deleting the email from the text." est="$0.0002">
      <label className="block">
        <span className="label">Messy input</span>
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={600} rows={3} className="mt-2 w-full rounded-md border border-line bg-bg p-3 focus:border-accent outline-none" />
      </label>
      <button type="button" className="btn btn-primary" disabled={!api.ready || busy || !text.trim()} onClick={run}>
        {busy ? "Extracting…" : "Extract"}
      </button>
      <ErrorLine msg={err} />
      {out && <pre className="rounded-md border border-line p-4 font-mono text-[13px] overflow-x-auto slide-in">{out}</pre>}
    </Sim>
  );
}

// 5 ── Token counting (free) ───────────────────────────────────────────────
function TokenCounter({ api }: { api: ReturnType<typeof useClaude> }) {
  const [text, setText] = useState("Paste anything here, like a system prompt or a page of docs, and see how many input tokens it is before you pay for a single one.");
  const [n, setN] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const run = async () => {
    setBusy(true);
    setErr("");
    try {
      const r = await api.call("count_tokens", { messages: [{ role: "user", content: text }] });
      setN(r.input_tokens ?? null);
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(false);
  };
  return (
    <Sim n="05" title="Count tokens before you pay" teaches="count_tokens is free. Compare the real count with the '¾ of a word' rule of thumb, and see what this prompt would cost on Haiku." est="free">
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={8000} rows={4} className="w-full rounded-md border border-line bg-bg p-3 focus:border-accent outline-none" aria-label="Text to count" />
      <div className="flex items-center gap-4 flex-wrap">
        <button type="button" className="btn btn-primary" disabled={!api.ready || busy || !text.trim()} onClick={run}>
          {busy ? "Counting…" : "Count tokens"}
        </button>
        <span className="label">
          {words} words · rule-of-thumb ≈ {Math.round(words / 0.75)} tokens
        </span>
      </div>
      <ErrorLine msg={err} />
      {n !== null && (
        <p className="pop">
          <span className="text-3xl font-medium tabular-nums">{n}</span> <span className="text-muted">input tokens · as input on Haiku ≈ {fmt$(n * PRICE_IN)}</span>
        </p>
      )}
    </Sim>
  );
}

export default function Playground() {
  const api = useClaude();
  return (
    <div className="space-y-8">
      <KeyPanel />
      {!api.ready && <p className="label text-center">Add a key above to enable the simulations. Simulation 05 is free.</p>}
      <StopReasons api={api} />
      <StreamViewer api={api} />
      <ToolLoop api={api} />
      <Extraction api={api} />
      <TokenCounter api={api} />
    </div>
  );
}
