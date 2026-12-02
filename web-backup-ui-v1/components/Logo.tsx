// A pixel ">_" prompt: our own mark, not anyone's brand.
const PIXELS = [
  [1, 2], [2, 3], [3, 4], [2, 5], [1, 6], // >
  [4, 6], [5, 6], [6, 6], // _
];

export default function Logo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 8 9" className={className} shapeRendering="crispEdges" aria-hidden="true">
      <rect width="8" height="9" rx="0.6" fill="var(--accent)" />
      {PIXELS.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="var(--pixel)" />
      ))}
    </svg>
  );
}
