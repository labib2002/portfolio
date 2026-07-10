/**
 * Deterministic topographic-contour decoration (no randomness: stable SSR output).
 */
export default function ContourField({ className = "hero-contours" }: { className?: string }) {
  const size = 900;
  const cx = size / 2;
  const cy = size / 2;
  const rings = 9;
  const paths: string[] = [];

  for (let r = 0; r < rings; r++) {
    const base = 78 + r * 46;
    const pts: string[] = [];
    const n = 96;
    for (let k = 0; k <= n; k++) {
      const a = (k / n) * Math.PI * 2;
      const wobble =
        Math.sin(a * 3 + r * 1.7) * (9 + r * 1.4) +
        Math.sin(a * 7 + r * 2.9) * 5 +
        Math.cos(a * 5 - r * 1.1) * 4;
      const rad = base + wobble;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad * 0.86;
      pts.push(`${k === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    paths.push(pts.join(""));
  }

  return (
    <svg className={className} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" focusable="false">
      {paths.map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={i === 5 ? "rgba(232,161,60,0.16)" : "rgba(79,176,165,0.11)"}
          strokeWidth={1}
        />
      ))}
      <circle cx={cx} cy={cy} r={2.5} fill="rgba(232,161,60,0.5)" />
    </svg>
  );
}
