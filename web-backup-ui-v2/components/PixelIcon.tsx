// Our own pixel glyphs: a mirrored 8×8 pattern derived from the topic slug (an identicon),
// dark pixels on a terracotta square, in the spirit of the reference design.

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export default function PixelIcon({ seed, className = "w-14 h-14" }: { seed: string; className?: string }) {
  let h = hash(seed);
  const cells: [number, number][] = [];
  for (let y = 1; y < 7; y++) {
    for (let x = 1; x < 4; x++) {
      if (h & 1) cells.push([x, y], [7 - x, y]); // mirror left half to the right
      h = (h >>> 1) | ((h & 1) << 31);
      if (x === 3 && y % 2) h = hash(seed + y); // re-mix so long seeds don't repeat
    }
  }
  return (
    <svg viewBox="0 0 8 8" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect width="8" height="8" fill="var(--hue, var(--accent))" />
      {cells.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="1" height="1" fill="var(--pixel)" />
      ))}
    </svg>
  );
}
