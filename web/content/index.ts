import { topicsA } from "./topics-a";
import { topicsB } from "./topics-b";
import { topicsC } from "./topics-c";
import type { Layer, Topic } from "./types";

// The "0 → hero" path: each layer builds on the one before it.
export const LAYERS: Layer[] = [
  { id: "start", hue: "terra", name: "Start here", why: "What the exam is and how it's scored.", slugs: ["introduction", "exam-guide-breakdown"] },
  { id: "talk", hue: "amber", name: "Talk to Claude", why: "Tokens, context, and the API call everything else is built on.", slugs: ["llm-fundamentals", "claude-api-mechanics"] },
  { id: "build", hue: "teal", name: "Build an app", why: "Turn API calls into reliable software.", slugs: ["software-engineering-foundations", "claude-application-design", "configuration-management"] },
  { id: "choose", hue: "sage", name: "Choose wisely", why: "The right model at the right cost.", slugs: ["model-selection-and-tradeoffs", "cost-and-token-management"] },
  { id: "instruct", hue: "indigo", name: "Give it a job", why: "Prompts and context that work every time.", slugs: ["prompt-engineering", "context-engineering"] },
  { id: "act", hue: "plum", name: "Let it act", why: "Tools, MCP, workflows and agents.", slugs: ["tool-implementation", "mcp-server-deployment", "workflow-architecture", "agent-architecture", "agent-construction-with-claude", "agent-patterns-and-frameworks", "multi-agent-architecture"] },
  { id: "secure", hue: "rose", name: "Keep it safe", why: "Assume the model can be tricked, and design for it.", slugs: ["ai-application-security", "guardrails-and-safe-deployment", "identity-secrets-key-management"] },
  { id: "code", hue: "amber", name: "Claude Code", why: "Configure the coding agent you'll use daily.", slugs: ["claude-code-operations", "agent-customization"] },
  { id: "debug", hue: "teal", name: "Debug & evaluate", why: "Find the broken layer and prove the fix.", slugs: ["debugging-and-error-handling"] },
];

const all = [...topicsA, ...topicsB, ...topicsC];
const bySlug = new Map(all.map((t) => [t.slug, t]));

export const TOPICS: Topic[] = LAYERS.flatMap((l) => l.slugs.map((s) => bySlug.get(s)!));
export const getTopic = (slug: string) => bySlug.get(slug);
export const layerOf = (slug: string) => LAYERS.find((l) => l.slugs.includes(slug))!;
/** CSS value for a layer's colour, used as style={{ "--hue": ... }} */
export const hueVar = (hue: string) => `var(--c-${hue})`;
export const hueOf = (slug: string) => hueVar(layerOf(slug)?.hue ?? "terra");

export function minutesToRead(t: Topic) {
  const text = JSON.stringify(t);
  return Math.max(3, Math.round(text.split(/\s+/).length / 200));
}

export const DOMAINS = [
  { id: "D2", hue: "terra", name: "Applications & Integration", weight: 33.1 },
  { id: "D5", hue: "amber", name: "Model Selection & Optimization", weight: 16.8 },
  { id: "D1", hue: "plum", name: "Agents & Workflows", weight: 14.7 },
  { id: "D6", hue: "indigo", name: "Prompt & Context Engineering", weight: 11.0 },
  { id: "D8", hue: "teal", name: "Tools & MCP", weight: 10.6 },
  { id: "D7", hue: "rose", name: "Security & Safety", weight: 8.1 },
  { id: "D3", hue: "sage", name: "Claude Code", weight: 3.1 },
  { id: "D4", hue: "teal", name: "Evaluation, Testing & Debugging", weight: 2.6 },
];

export const PRINCIPLES = [
  { title: "Simplest thing that works", body: "One call beats a workflow, a workflow beats an agent, one agent beats many. Built-in features beat custom code." },
  { title: "Code enforces, prompts suggest", body: "Anything dangerous gets a hook, a permission rule, validation or a human approval." },
  { title: "Smallest model that passes evals", body: "Haiku, then Sonnet, then more effort, then Opus. Decide with your own data." },
  { title: "Keep context lean", body: "Cache the stable prefix, prune the rest, isolate noisy work in sub-agents." },
  { title: "Measure, then change", body: "Pin versions, keep an eval set, change one thing at a time." },
];
