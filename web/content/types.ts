export type Source = { label: string; url: string };

export type Topic = {
  slug: string;
  n: number; // chapter number in the course
  title: string;
  domain: string; // e.g. "D2 · Applications & Integration"
  oneLine: string;
  points: string[]; // the easy version
  architect: { decision: string; tradeoff: string; rule: string }; // the part to focus on
  example: { title: string; story: string };
  diagram?: { caption: string; code: string }; // mermaid
  code?: { lang: string; caption: string; src: string };
  extra?: { heading: string; body: string[] }[]; // topic-specific sections
  learned?: { slug: string; title: string; note: string }[]; // Architect topics: links back to Developer topics
  apps: string[];
  alternatives: { name: string; note: string }[];
  traps: string[];
  sources: Source[];
};

export type Layer = { id: string; name: string; why: string; hue: string; slugs: string[] };
