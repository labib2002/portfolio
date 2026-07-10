/** Tiny decorative sparkline drawn from real data (server-rendered, static). */
export default function Sparkline({
  values,
  width = 340,
  height = 72,
}: {
  values: number[];
  width?: number;
  height?: number;
}) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = 6;
  const px = (i: number) => pad + (i / (values.length - 1)) * (width - pad * 2);
  const py = (v: number) => pad + (1 - (v - min) / (max - min || 1)) * (height - pad * 2);
  const line = values.map((v, i) => `${i === 0 ? "M" : "L"}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join("");
  const area = `${line}L${px(values.length - 1).toFixed(1)},${height - pad}L${px(0).toFixed(1)},${height - pad}Z`;
  const lastX = px(values.length - 1);
  const lastY = py(values[values.length - 1]);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false">
      <path d={area} fill="rgba(47,168,147,0.12)" />
      <path d={line} fill="none" stroke="var(--s1)" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lastX} cy={lastY} r={3.5} fill="var(--accent)" stroke="var(--bg-deep)" strokeWidth={2} />
    </svg>
  );
}
