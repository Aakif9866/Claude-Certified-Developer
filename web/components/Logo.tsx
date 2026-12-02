// A pixel ">_" prompt: our own mark, not anyone's brand.
const PIXELS = [
  [1, 2], [2, 3], [3, 4], [2, 5], [1, 6], // >
  [4, 6], [5, 6], [6, 6], // _
];

export default function Logo({ className = "w-9 h-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 8 9" className={`brand-mark ${className}`} shapeRendering="crispEdges" aria-hidden="true" style={{ borderRadius: "0.7rem 0.15rem 0.7rem 0.15rem" }}>
      <defs>
        <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4f46e5" />
          <stop offset="0.5" stopColor="#7e22ce" />
          <stop offset="1" stopColor="#be185d" />
        </linearGradient>
      </defs>
      <rect width="8" height="9" fill="url(#logo-g)" />
      {PIXELS.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#ffffff" />
      ))}
    </svg>
  );
}
