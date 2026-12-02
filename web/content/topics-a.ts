import { S } from "./sources";
import type { Topic } from "./types";

export const topicsA: Topic[] = [
  {
    slug: "introduction",
    n: 1,
    title: "Introduction",
    domain: "Orientation",
    oneLine: "The certificate checks one thing: can you pick the right Claude building block for a real situation?",
    points: [
      "Claude is reachable in four ways: claude.ai (chat), Claude Code (terminal), the API (your code), and cloud platforms (Bedrock, Vertex AI, Foundry).",
      "This exam is about the API side: building apps and agents, not chatting.",
      "Questions describe a team and a problem. You choose what they should do.",
      "When two answers both work, the built-in feature beats custom code.",
    ],
    architect: {
      decision: "Which surface does this team need: a chat app, a coding assistant, or an API inside their product?",
      tradeoff: "claude.ai needs zero code but can't sit inside your product. The API fits anywhere but you own the code, the key and the bill.",
      rule: "Match the surface to who the user is. Non-coders → claude.ai. Developers in a repo → Claude Code. Your product's users → API from your backend.",
    },
    example: {
      title: "Three teams, one company",
      story:
        "At a 200-person insurance firm, the marketing team drafts emails in claude.ai. The engineers fix bugs with Claude Code. The claims app calls the API from its backend to summarise accident reports. Same model family, three surfaces, three different answers on the exam.",
    },
    diagram: {
      caption: "Who uses which surface",
      code: `flowchart LR
  A["Non-coder"] --> B["claude.ai / Desktop"]
  C["Developer in a repo"] --> D["Claude Code"]
  E["Your product's users"] --> F["Your backend"] --> G["Claude API"]
  H["Company on AWS / GCP"] --> I["Bedrock / Vertex AI"]`,
    },
    apps: [
      "A law firm's paralegals summarising contracts in claude.ai Projects",
      "A SaaS company adding 'explain this invoice' to its billing page via the API",
      "A bank calling Claude through Bedrock so traffic stays inside its AWS account",
    ],
    alternatives: [
      { name: "DeepSeek", note: "Also has a chat app and an OpenAI-compatible API. There's no equivalent of Claude Code built in." },
      { name: "LangGraph", note: "Not a surface. It's a library you run on top of any model API." },
    ],
    traps: ["Picking custom code when a built-in API feature does the same job.", "Sending a regulated company to the direct API when they said 'must stay in our AWS account'."],
    sources: [S.intro, S.models, S.skilljar],
  },
  {
    slug: "exam-guide-breakdown",
    n: 2,
    title: "Exam Guide Breakdown",
    domain: "Orientation",
    oneLine: "53 scenario questions, 120 minutes, pass at 720/1000. Half the marks come from two domains.",
    points: [
      "8 domains. Applications & Integration (33%) and Model Selection (17%) together are about half.",
      "Claude Code (3%) and Debugging (3%) are tiny. Don't over-study them.",
      "Every question has a constraint word: cheapest, fastest, safest, least effort. It picks the answer.",
      "About 2 minutes per question. Flag and move on.",
    ],
    architect: {
      decision: "Where do you spend your study hours?",
      tradeoff: "Deep API knowledge pays across many questions. Memorising Claude Code shortcuts pays on two or three.",
      rule: "Study by weight: API mechanics and model/cost choices first, then agents, prompts, tools, security.",
    },
    example: {
      title: "Reading the constraint word",
      story:
        "'A support bot resends a 6,000-token policy on every turn. Users are waiting. What cuts cost the most?' Both caching and the Batches API save money, but 'users are waiting' kills Batches (up to 24 hours). The answer is prompt caching.",
    },
    apps: ["Plan: week 1 API + models, week 2 agents + prompts + tools, week 3 security + review + mock exams."],
    alternatives: [{ name: "Other AI certs", note: "Most test vocabulary. This one tests design judgement in scenarios." }],
    traps: ["Ignoring the constraint word and choosing the 'most powerful' option.", "Spending a week on Claude Code (3.1%)."],
    sources: [S.skilljar, S.intro],
  },
  {
    slug: "llm-fundamentals",
    n: 14,
    title: "LLM Fundamentals",
    domain: "D5 · Model Selection & Optimization",
    oneLine: "A model reads tokens, predicts the next token, and has no memory beyond what you send it.",
    points: [
      "A token is about ¾ of a word. 3,000 words ≈ 4,000 tokens.",
      "The context window holds input + output together. max_tokens caps only the output.",
      "Output tokens cost about 5× input tokens. Long answers are the expensive part.",
      "temperature 0 makes answers more consistent, not identical.",
      "The model can be confidently wrong. Ground it in real text and let it say 'I don't know'.",
    ],
    architect: {
      decision: "How much context do you send, and how do you keep answers trustworthy?",
      tradeoff: "More context gives the model more to work with, but irrelevant text lowers quality and raises cost on every call.",
      rule: "Send the smallest relevant context. For facts, retrieve real sources and require citations.",
    },
    example: {
      title: "The policy that didn't exist",
      story:
        "An HR bot told an employee they had 30 days of paid paternity leave. The real policy says 14. The bot was answering from general knowledge. The fix: paste the actual policy section into the prompt, ask for a quote, and allow 'not in the policy'.",
    },
    diagram: {
      caption: "What fits in the context window",
      code: `flowchart LR
  A["system prompt"] --> W["Context window"]
  B["conversation history"] --> W
  C["documents / tool results"] --> W
  W --> O["output (capped by max_tokens)"]`,
    },
    code: {
      lang: "python",
      caption: "Count tokens for free before you send anything",
      src: `r = client.messages.count_tokens(
    model="claude-haiku-5-5",
    messages=[{"role": "user", "content": long_text}],
)
print(r.input_tokens)  # costs nothing`,
    },
    apps: ["Estimating monthly cost of a support bot before launch", "Deciding how many retrieved chunks fit in a RAG prompt"],
    alternatives: [
      { name: "DeepSeek", note: "Same concepts. Uses temperature and max_tokens too; tokenizer differs, so counts differ for the same text." },
      { name: "LangGraph", note: "Doesn't change any of this. It just passes messages to whichever model you plug in." },
    ],
    traps: ["'temperature 0 = deterministic'.", "'max_tokens limits the input'.", "'A bigger context window fixes hallucinations'."],
    sources: [S.context, S.tokens, S.hallucinations],
  },
  {
    slug: "claude-api-mechanics",
    n: 8,
    title: "Claude API Mechanics",
    domain: "D2 · Applications & Integration",
    oneLine: "You send a list of messages, you get one reply plus a stop_reason that tells your code what to do next.",
    points: [
      "The API is stateless. Every call carries the full conversation you want it to see.",
      "Required: model, max_tokens, messages. system is a separate field, not a message.",
      "stop_reason drives your code: end_turn = done, tool_use = run the tool, max_tokens = cut off.",
      "Streaming shows text as it's written. Caching makes a repeated prefix ~90% cheaper. Batches are 50% cheaper but slow.",
      "Retry 429, 500, 529 with backoff. Don't retry 400, 401, 404: fix the request.",
    ],
    architect: {
      decision: "For each feature request, which API mechanic fits: plain call, stream, cache, batch, or thinking?",
      tradeoff: "Each lever buys one thing and costs another. Batches save 50% but take hours. Thinking improves hard reasoning but adds tokens and latency.",
      rule: "User waiting → stream. Same long prefix → cache. Bulk and not urgent → batch. Hard reasoning → thinking. Unsure of size → count_tokens (free).",
    },
    example: {
      title: "A recipe app, three features",
      story:
        "A recipe site adds 'chat with a chef'. Users watch the reply, so it streams. Every request starts with the same 5,000-token cooking guide, so that prefix is cached. Every night it tags 40,000 new recipes with cuisine labels, which goes through the Batches API at half price.",
    },
    diagram: {
      caption: "What your code does after each call",
      code: `flowchart TD
  C["messages.create()"] --> R{"stop_reason"}
  R -->|end_turn| D["Show the answer"]
  R -->|tool_use| T["Run the tool, send tool_result, call again"]
  R -->|max_tokens| M["Cut off: raise the cap or continue"]
  R -->|refusal| F["Handle gracefully"]`,
    },
    code: {
      lang: "python",
      caption: "The smallest real call",
      src: `resp = client.messages.create(
    model="claude-haiku-5-5",
    max_tokens=300,
    system="You are a concise cooking assistant.",
    messages=[{"role": "user", "content": "Substitute for buttermilk?"}],
)
if resp.stop_reason == "max_tokens":
    ...  # the answer is incomplete. Never parse it as finished JSON.`,
    },
    extra: [
      {
        heading: "Streaming in one picture",
        body: [
          "Events arrive in this order: message_start → content_block_start → content_block_delta (many) → content_block_stop → message_delta (carries stop_reason) → message_stop.",
          "Tool arguments stream as broken JSON fragments (input_json_delta). Join them and parse once at content_block_stop.",
          "An error event can still arrive after HTTP 200. Handle errors inside the stream loop.",
          "Try it in the Playground: the live SSE viewer shows every event from a real call.",
        ],
      },
      {
        heading: "Caching numbers to remember",
        body: [
          "Mark the end of the stable part with cache_control. Up to 4 breakpoints.",
          "Writes cost 1.25× (5-minute TTL) or 2× (1-hour TTL). Reads cost 0.1×.",
          "Anything that changes before the breakpoint (a timestamp, a user name) breaks the cache.",
          "Prefixes below the model's minimum size are silently not cached. Check cache_read_input_tokens.",
        ],
      },
    ],
    apps: [
      "A legal assistant answering 30 questions about the same 200-page PDF (cache the PDF)",
      "Overnight sentiment tagging of 80,000 product reviews (Batches + Haiku)",
      "A live coding tutor that types answers as they're generated (streaming)",
    ],
    alternatives: [
      { name: "DeepSeek", note: "OpenAI-style API: system is a message role, finish_reason ('stop', 'length', 'tool_calls') plays the role of stop_reason. Context caching there is automatic rather than marked with cache_control." },
      { name: "LangGraph", note: "Wraps the same call in a node. stream_mode='messages' gives tokens; the underlying API rules (stateless, stop reasons) still apply." },
    ],
    traps: [
      "Putting a timestamp at the top of a cached prompt.",
      "Using Batches when a user is waiting.",
      "Retrying a 404. It's almost always a wrong model ID.",
      "Treating max_tokens output as complete JSON.",
      "Expecting batch results in request order. Match by custom_id.",
    ],
    sources: [S.messages, S.streaming, S.caching, S.batches, S.thinking, S.errors, S.tokens],
  },
  {
    slug: "software-engineering-foundations",
    n: 9,
    title: "Software Engineering Foundations",
    domain: "D2 · Applications & Integration",
    oneLine: "An LLM feature is still software: concurrency limits, retries, idempotency, and prompts kept in git.",
    points: [
      "Many calls at once with a user waiting → async with a concurrency cap (a semaphore).",
      "Many calls, nobody waiting → Batches API.",
      "Retries can repeat side effects. Use an idempotency key on anything that sends, pays or writes.",
      "Prompts and tool schemas are code: version them, review them, test them with evals in CI.",
      "Non-functional requirements (latency, cost, privacy) decide which API features you use.",
    ],
    architect: {
      decision: "How do you run many model calls safely and predictably?",
      tradeoff: "Unlimited parallelism is fastest until you hit 429s. A semaphore is slightly slower but stable.",
      rule: "Cap concurrency, let the SDK retry with backoff, and make side effects idempotent.",
    },
    example: {
      title: "The double refund",
      story:
        "A retailer's refund agent timed out after calling the payment API. The retry logic ran the whole step again and the customer got two refunds of $89. The fix was an idempotency key per refund request, so the second call became a no-op.",
    },
    code: {
      lang: "python",
      caption: "Parallel calls with a cap of 5",
      src: `sem = asyncio.Semaphore(5)

async def summarise(doc):
    async with sem:  # at most 5 in flight
        r = await aclient.messages.create(model="claude-haiku-5-5", max_tokens=200,
            messages=[{"role": "user", "content": f"Summarise:\\n{doc}"}])
        return r.content[0].text

summaries = await asyncio.gather(*(summarise(d) for d in docs))`,
    },
    apps: ["Summarising 500 support tickets while a manager watches a dashboard", "A prompt change reviewed in a pull request with eval scores attached"],
    alternatives: [
      { name: "LangGraph", note: "Has max_concurrency in its run config for the same purpose, and checkpointers that help resume instead of re-running side effects." },
      { name: "DeepSeek", note: "Same engineering rules: rate limits, retries, idempotency are your job whichever model you call." },
    ],
    traps: ["Batches for a user who is waiting.", "Retrying side effects without idempotency.", "Prompts hard-coded and untested."],
    sources: [S.rateLimits, S.errors, S.batches, S.evals],
  },
  {
    slug: "claude-application-design",
    n: 10,
    title: "Claude Application Design",
    domain: "D2 · Applications & Integration",
    oneLine: "The browser never holds the key. Your backend calls Claude, owns the conversation, and stops paying when the user leaves.",
    points: [
      "Frontend → your backend → Claude. The API key lives only on the backend.",
      "The API is REST + Server-Sent Events. If your UI uses WebSockets, the backend relays the stream.",
      "You store the chat history (database or session) and resend a trimmed version each call.",
      "When the user closes the tab, cancel the upstream stream so generation (and billing) stops.",
      "For answers from your documents, use RAG: retrieve chunks, tag them, require citations.",
    ],
    architect: {
      decision: "Where does each responsibility live: key, history, streaming, retrieval?",
      tradeoff: "Calling Claude straight from the browser is less code, but anyone can open DevTools and take your key.",
      rule: "Backend holds the key and the history. Frontend only renders.",
    },
    example: {
      title: "This website does it",
      story:
        "The Playground on this site follows the rule. Your key sits in this tab's sessionStorage, goes to this app's own /api/claude route, and only that server route talks to Anthropic. The route also forces Haiku and caps max_tokens so a typo can't cost you $5.",
    },
    diagram: {
      caption: "Backend-for-frontend",
      code: `sequenceDiagram
  participant B as Browser
  participant S as Your backend
  participant C as Claude API
  B->>S: POST /chat (no key)
  S->>C: messages.create(stream) + API key
  C-->>S: SSE deltas
  S-->>B: forward deltas (SSE or WebSocket)
  B--xS: tab closed
  S--xC: abort upstream`,
    },
    code: {
      lang: "ts",
      caption: "Next.js route: forward the stream, abort when the client leaves",
      src: `export async function POST(req: Request) {
  const upstream = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal: req.signal, // client disconnects -> upstream aborts
    headers: { "x-api-key": process.env.ANTHROPIC_API_KEY!,
               "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 300, stream: true,
                           messages: (await req.json()).messages }),
  });
  return new Response(upstream.body, { headers: { "content-type": "text/event-stream" } });
}`,
    },
    apps: ["An HR policy assistant that cites the exact handbook section", "A mobile banking app whose chat goes through the bank's own API gateway"],
    alternatives: [
      { name: "DeepSeek", note: "Identical architecture. Same rule: key on the server, never in the app bundle." },
      { name: "LangGraph", note: "LangGraph Platform/Server can be the backend here; the browser still talks only to your server." },
    ],
    traps: ["API key in a React/mobile bundle.", "Expecting the API to remember the chat.", "Letting abandoned streams keep generating."],
    sources: [S.streaming, S.messages, S.sdks],
  },
  {
    slug: "configuration-management",
    n: 11,
    title: "Configuration Management",
    domain: "D2 · Applications & Integration",
    oneLine: "Pin exact model versions, keep settings in config per environment, and know which settings file wins.",
    points: [
      "A model alias can point to a new version tomorrow. Pin the exact ID in production.",
      "Upgrade on purpose: run evals on the new version, then switch the config.",
      "Model, max_tokens, temperature and prompts belong in config/env, separated for dev and prod.",
      "Claude Code settings stack: managed > CLI flags > local > project > user. Deny beats allow.",
    ],
    architect: {
      decision: "How do you stop behaviour changing without anyone deploying code?",
      tradeoff: "Aliases give you improvements automatically, and surprises automatically.",
      rule: "Prod pins versions. Upgrades go through evals like any other change.",
    },
    example: {
      title: "The Monday surprise",
      story:
        "A travel startup's itinerary JSON started including a new 'notes' field on Monday morning. No one had deployed. Their config used a model alias that had moved to a newer snapshot. They pinned the exact ID and now upgrade after a 200-case eval run.",
    },
    code: {
      lang: "bash",
      caption: "Per-environment config",
      src: `# .env.production
CLAUDE_MODEL=claude-haiku-5-5   # exact ID, upgraded only after evals
CLAUDE_MAX_TOKENS=800

# .env.development
CLAUDE_MODEL=claude-haiku-5-5
CLAUDE_MAX_TOKENS=300`,
    },
    apps: ["Feature flags switching a prompt version for 5% of users", "A security team pushing managed settings no developer can override"],
    alternatives: [
      { name: "DeepSeek", note: "Model names like deepseek-chat can also be upgraded server-side; the same pin-and-eval discipline applies." },
      { name: "LangGraph", note: "Graph config (configurable) can carry model name and prompt version per run." },
    ],
    traps: ["Using an alias in production.", "Thinking 'allow' in one file beats 'deny' in another.", "Personal settings committed to the shared project file."],
    sources: [S.models, S.ccSettings],
  },
  {
    slug: "model-selection-and-tradeoffs",
    n: 15,
    title: "Model Selection and Tradeoffs",
    domain: "D5 · Model Selection & Optimization",
    oneLine: "Use the smallest model that passes your evals. Cheap model routes, strong model solves.",
    points: [
      "Haiku: fast and cheap. Classification, extraction, routing, sub-agent workers.",
      "Sonnet: the default for most apps, coding and RAG.",
      "Opus: the hardest reasoning and long-running orchestration.",
      "Before moving up a tier, try more effort / thinking on the current one.",
      "Decide with an eval set of your real data, not with a benchmark chart.",
    ],
    architect: {
      decision: "Which model for which job, and can different jobs use different models?",
      tradeoff: "One big model everywhere is simple but expensive. A mix is cheaper but needs evals per role.",
      rule: "Strong orchestrator, cheap workers. Upgrade only when evals say the cheaper option fails.",
    },
    example: {
      title: "A ticket desk at 20,000 tickets a day",
      story:
        "A telecom routes tickets into 8 labels with Haiku and a strict schema. Under a second, fractions of a cent each. Only the 'escalation' label goes to Sonnet, which drafts a careful reply. Opus isn't used at all because evals showed Sonnet already met the bar.",
    },
    diagram: {
      caption: "Cheap routes, strong solves",
      code: `flowchart LR
  T["Ticket"] --> H["Haiku: classify (8 labels)"]
  H -->|billing / password / outage| A["Template reply"]
  H -->|escalation| S["Sonnet: draft careful reply"]
  S --> R["Human review"]`,
    },
    apps: ["Haiku workers summarising pages for an Opus research lead", "A coding agent on Sonnet with Haiku handling log triage"],
    alternatives: [
      { name: "DeepSeek", note: "Splits into deepseek-chat (fast, general) and deepseek-reasoner (shows reasoning). Same idea: pay for reasoning only where needed." },
      { name: "LangGraph", note: "Each node can use a different model, so 'Haiku router node → Sonnet solver node' is a two-line change." },
    ],
    traps: ["'Use the biggest model to be safe'.", "Upgrading tiers before trying thinking/effort.", "Choosing from benchmarks instead of your own evals."],
    sources: [S.models, S.chooseModel, S.pricing, S.thinking],
  },
];
