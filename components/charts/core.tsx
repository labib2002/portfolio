"use client";

import { useEffect, useRef, useState } from "react";

/** Observe the rendered width of a container. */
export function useMeasure<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setWidth(e.contentRect.width);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

export const fmtInt = (v: number) => (Math.round(v) + 0).toLocaleString("en-US"); // +0 normalizes -0

export const fmtCompact = (v: number) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(v);

/**
 * Serializable format specs: server components pass these strings,
 * client charts resolve them to functions (functions cannot cross the RSC boundary).
 */
export type Fmt = "compact" | "int" | "f1" | "f2" | "pct0" | "pct1";

export function makeFmt(f: Fmt): (v: number) => string {
  switch (f) {
    case "int":
      return fmtInt;
    case "f1":
      return (v) => v.toFixed(1);
    case "f2":
      return (v) => v.toFixed(2);
    case "pct0":
      return (v) => `${Math.round(v * 100)}%`;
    case "pct1":
      return (v) => `${(v * 100).toFixed(1)}%`;
    default:
      return fmtCompact;
  }
}

/** Clean tick values across a range. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) {
    max = min + 1;
  }
  const span = max - min;
  const step0 = Math.pow(10, Math.floor(Math.log10(span / count)));
  const err = span / count / step0;
  const step = step0 * (err >= 7.5 ? 10 : err >= 3.5 ? 5 : err >= 1.5 ? 2 : 1);
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 1e-9; v += step) {
    ticks.push(Math.round(v * 1e9) / 1e9 + 0); // +0 normalizes -0
  }
  return ticks;
}

/** Nearest index in a sorted positions array. */
export function nearestIndex(positions: number[], x: number): number {
  let lo = 0;
  let hi = positions.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (positions[mid] < x) lo = mid;
    else hi = mid;
  }
  return x - positions[lo] <= positions[hi] - x ? lo : hi;
}

export type TipRow = { name: string; color: string; value: string };

/** Shared tooltip. Positioned inside the relative .viz-wrap container. */
export function ChartTip({
  px,
  plotW,
  title,
  rows,
}: {
  px: number;
  plotW: number;
  title: string;
  rows: TipRow[];
}) {
  const flip = px > plotW * 0.58;
  return (
    <div
      className="viz-tip"
      style={{
        left: px,
        top: 8,
        transform: flip ? "translateX(calc(-100% - 14px))" : "translateX(14px)",
      }}
      aria-hidden="true"
    >
      <div className="tt">{title}</div>
      {rows.map((r) => (
        <div className="tr" key={r.name}>
          <span className="key" style={{ background: r.color }} />
          <span>
            <b>{r.value}</b> {r.name}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Legend row (HTML, above the plot). */
export function Legend({
  items,
  kind = "line",
}: {
  items: { name: string; color: string }[];
  kind?: "line" | "rect";
}) {
  return (
    <div className="legend">
      {items.map((it) => (
        <span className="it" key={it.name}>
          <span className={kind === "line" ? "key-line" : "key-rect"} style={{ background: it.color }} />
          {it.name}
        </span>
      ))}
    </div>
  );
}

/** Rounded-top bar path: 4px-radius data end, square baseline. */
export function barPath(x: number, y: number, w: number, h: number, r: number): string {
  if (h <= 0 || w <= 0) return "";
  const rr = Math.min(r, w / 2, h);
  return [
    `M${x},${y + h}`,
    `L${x},${y + rr}`,
    `Q${x},${y} ${x + rr},${y}`,
    `L${x + w - rr},${y}`,
    `Q${x + w},${y} ${x + w},${y + rr}`,
    `L${x + w},${y + h}`,
    "Z",
  ].join("");
}
