"use client";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import { ChartTip, Legend, makeFmt, nearestIndex, niceTicks, useMeasure, type Fmt, type TipRow } from "./core";

type Series = { name: string; color: string; values: number[] };

type Band = { hiName: string; loName: string; color: string; lo: number[]; hi: number[] };

type Props = {
  xs: number[];
  series: Series[];
  band?: Band;
  tipLabels: string[];
  xTicks: { i: number; label: string }[];
  height?: number;
  yMin?: number;
  yMax?: number;
  yFmt?: Fmt;
  tipFmt?: Fmt;
  yTickCount?: number;
  endLabels?: boolean;
  legend?: boolean;
  refYs?: { y: number; label: string }[];
  marks?: { i: number; y: number; label: string; color?: string; anchor?: "start" | "middle" | "end"; dy?: number }[];
  ariaLabel: string;
};

export default function LineChart({
  xs,
  series,
  band,
  tipLabels,
  xTicks,
  height = 260,
  yMin,
  yMax,
  yFmt = "compact",
  tipFmt,
  yTickCount = 5,
  endLabels = false,
  legend = false,
  refYs = [],
  marks = [],
  ariaLabel,
}: Props) {
  const [wrapRef, width] = useMeasure<HTMLDivElement>();
  const [idx, setIdx] = useState<number | null>(null);
  const fY = makeFmt(yFmt);
  const vFmt = makeFmt(tipFmt ?? yFmt);

  const M = {
    top: 14,
    right: endLabels ? 92 : 16,
    bottom: 28,
    left: 46,
  };

  // cheap geometry: recomputed per render, no manual memo needed
  const geom = (() => {
    if (width <= 0) return null;
    const w = width;
    const h = height;
    const plotW = w - M.left - M.right;
    const plotH = h - M.top - M.bottom;

    let dMin = Infinity;
    let dMax = -Infinity;
    for (const s of series) {
      for (const v of s.values) {
        if (v < dMin) dMin = v;
        if (v > dMax) dMax = v;
      }
    }
    if (band) {
      for (const v of band.lo) if (v < dMin) dMin = v;
      for (const v of band.hi) if (v > dMax) dMax = v;
    }
    for (const r of refYs) {
      if (r.y < dMin) dMin = r.y;
      if (r.y > dMax) dMax = r.y;
    }
    const pad = (dMax - dMin || 1) * 0.09;
    let lo = yMin ?? dMin - pad;
    let hi = yMax ?? dMax + pad;
    const ticks = niceTicks(lo, hi, yTickCount);
    lo = Math.min(lo, ticks[0]);
    hi = Math.max(hi, ticks[ticks.length - 1]);

    const x0 = xs[0];
    const x1 = xs[xs.length - 1];
    const px = (x: number) => M.left + ((x - x0) / (x1 - x0 || 1)) * plotW;
    const py = (y: number) => M.top + (1 - (y - lo) / (hi - lo || 1)) * plotH;
    const xPix = xs.map(px);

    return { w, h, plotW, plotH, ticks, px, py, xPix };
  })();

  const move = (e: PointerEvent<SVGRectElement>) => {
    if (!geom) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const localX = ((e.clientX - rect.left) / rect.width) * geom.plotW + M.left;
    setIdx(nearestIndex(geom.xPix, localX));
  };

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      setIdx((cur) => Math.max(0, Math.min(xs.length - 1, (cur ?? (d > 0 ? -1 : xs.length)) + d)));
    } else if (e.key === "Home") {
      e.preventDefault();
      setIdx(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setIdx(xs.length - 1);
    } else if (e.key === "Escape") {
      setIdx(null);
    }
  };

  const tipRows: TipRow[] = [];
  if (idx !== null) {
    if (band) tipRows.push({ name: band.hiName, color: band.color, value: vFmt(band.hi[idx]) });
    for (const s of series) tipRows.push({ name: s.name, color: s.color, value: vFmt(s.values[idx]) });
    if (band) tipRows.push({ name: band.loName, color: band.color, value: vFmt(band.lo[idx]) });
  }

  return (
    <div>
      {legend && <Legend items={series.map(({ name, color }) => ({ name, color }))} kind="line" />}
      <div
        ref={wrapRef}
        className="viz-wrap"
        style={{ minHeight: height }}
        tabIndex={0}
        role="group"
        aria-label={`${ariaLabel} Interactive chart: use left and right arrow keys to step through values.`}
        onKeyDown={onKey}
        onBlur={() => setIdx(null)}
      >
        {geom && (
          <svg viewBox={`0 0 ${geom.w} ${geom.h}`} width={geom.w} height={geom.h} aria-hidden="true">
            {/* gridlines + y ticks */}
            {geom.ticks.map((t) => (
              <g key={t}>
                <line className="gridline" x1={M.left} x2={geom.w - M.right} y1={geom.py(t)} y2={geom.py(t)} />
                <text className="ax" x={M.left - 8} y={geom.py(t) + 3.5} textAnchor="end">
                  {fY(t)}
                </text>
              </g>
            ))}

            {/* x axis (ticks thinned to the available width so labels never collide) */}
            <line
              className="axisline"
              x1={M.left}
              x2={geom.w - M.right}
              y1={M.top + geom.plotH}
              y2={M.top + geom.plotH}
            />
            {xTicks
              .filter((_, k) => {
                const maxTicks = Math.max(2, Math.floor(geom.plotW / 68));
                const keepEvery = Math.ceil(xTicks.length / maxTicks);
                return k % keepEvery === 0;
              })
              .map((t) => (
                <text
                  key={t.i}
                  className="ax"
                  x={geom.xPix[t.i]}
                  y={M.top + geom.plotH + 18}
                  textAnchor="middle"
                >
                  {t.label}
                </text>
              ))}

            {/* reference lines */}
            {refYs.map((r) => (
              <g key={r.label}>
                <line
                  x1={M.left}
                  x2={geom.w - M.right}
                  y1={geom.py(r.y)}
                  y2={geom.py(r.y)}
                  stroke="rgba(242,237,228,0.4)"
                  strokeWidth={1}
                  strokeDasharray="5 4"
                />
                <text className="ax" x={geom.w - M.right} y={geom.py(r.y) - 6} textAnchor="end">
                  {r.label}
                </text>
              </g>
            ))}

            {/* percentile band */}
            {band && (
              <>
                <path
                  d={
                    band.hi.map((v, i) => `${i === 0 ? "M" : "L"}${geom.xPix[i]},${geom.py(v)}`).join("") +
                    band.lo
                      .map((v, i) => {
                        const j = band.lo.length - 1 - i;
                        return `L${geom.xPix[j]},${geom.py(band.lo[j])}`;
                      })
                      .join("") +
                    "Z"
                  }
                  fill={band.color}
                  fillOpacity={0.13}
                />
                {[band.hi, band.lo].map((arr, k) => (
                  <path
                    key={k}
                    d={arr.map((v, i) => `${i === 0 ? "M" : "L"}${geom.xPix[i]},${geom.py(v)}`).join("")}
                    fill="none"
                    stroke={band.color}
                    strokeOpacity={0.4}
                    strokeWidth={1}
                  />
                ))}
              </>
            )}

            {/* series lines */}
            {series.map((s) => (
              <path
                key={s.name}
                d={s.values.map((v, i) => `${i === 0 ? "M" : "L"}${geom.xPix[i]},${geom.py(v)}`).join("")}
                fill="none"
                stroke={s.color}
                strokeWidth={2}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            ))}

            {/* end labels */}
            {endLabels &&
              series.map((s) => {
                const last = s.values.length - 1;
                const x = geom.xPix[last];
                const y = geom.py(s.values[last]);
                return (
                  <g key={s.name}>
                    <circle cx={x} cy={y} r={4.5} fill={s.color} stroke="var(--bg-raised)" strokeWidth={2} />
                    <text className="ax-strong" x={x + 10} y={y + 4}>
                      {fY(s.values[last])}
                      <tspan className="ax-name"> {s.name}</tspan>
                    </text>
                  </g>
                );
              })}

            {/* annotation marks (i may be fractional: interpolate between samples) */}
            {marks.map((m) => {
              const a = Math.floor(m.i);
              const b = Math.min(xs.length - 1, Math.ceil(m.i));
              const t = m.i - a;
              const mx = geom.xPix[a] * (1 - t) + geom.xPix[b] * t;
              return (
                <g key={m.label}>
                  <circle
                    cx={mx}
                    cy={geom.py(m.y)}
                    r={4.5}
                    fill={m.color ?? "var(--accent)"}
                    stroke="var(--bg-raised)"
                    strokeWidth={2}
                  />
                  <text
                    className="ax-strong"
                    x={mx}
                    y={geom.py(m.y) + (m.dy ?? -12)}
                    textAnchor={m.anchor ?? "middle"}
                  >
                    {m.label}
                  </text>
                </g>
              );
            })}

            {/* crosshair + hover dots */}
            {idx !== null && (
              <g>
                <line
                  className="crosshair"
                  x1={geom.xPix[idx]}
                  x2={geom.xPix[idx]}
                  y1={M.top}
                  y2={M.top + geom.plotH}
                />
                {series.map((s) => (
                  <circle
                    key={s.name}
                    cx={geom.xPix[idx]}
                    cy={geom.py(s.values[idx])}
                    r={4}
                    fill={s.color}
                    stroke="var(--bg-raised)"
                    strokeWidth={2}
                  />
                ))}
              </g>
            )}

            {/* hover capture */}
            <rect
              x={M.left}
              y={M.top}
              width={geom.plotW}
              height={geom.plotH}
              fill="transparent"
              onPointerMove={move}
              onPointerLeave={() => setIdx(null)}
            />
          </svg>
        )}

        {geom && idx !== null && (
          <ChartTip px={geom.xPix[idx]} plotW={geom.w} title={tipLabels[idx]} rows={tipRows} />
        )}

        <div className="sr-only" aria-live="polite">
          {idx !== null ? `${tipLabels[idx]}: ${tipRows.map((r) => `${r.name} ${r.value}`).join(", ")}` : ""}
        </div>
      </div>
    </div>
  );
}
