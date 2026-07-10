"use client";

import { useState, type KeyboardEvent } from "react";
import { ChartTip, barPath, fmtInt, niceTicks, useMeasure, type TipRow } from "./core";

type Variant = { name: string; rate: number; ci: number; n: number; engaged: number };

type Props = {
  variants: Variant[];
  color: string;
  height?: number;
  ariaLabel: string;
};

/** Conversion-rate bars with 95% Wald CI whiskers. One measure, so one hue. */
export default function ABChart({ variants, color, height = 300, ariaLabel }: Props) {
  const [wrapRef, width] = useMeasure<HTMLDivElement>();
  const [idx, setIdx] = useState<number | null>(null);

  const M = { top: 26, right: 12, bottom: 34, left: 46 };

  const geom = (() => {
    if (width <= 0) return null;
    const w = width;
    const h = height;
    const plotW = w - M.left - M.right;
    const plotH = h - M.top - M.bottom;
    const maxV = Math.max(...variants.map((v) => v.rate + v.ci)) * 1.18;
    const ticks = niceTicks(0, maxV, 5);
    const top = Math.max(ticks[ticks.length - 1], maxV);
    const py = (v: number) => M.top + (1 - v / top) * plotH;
    const step = plotW / variants.length;
    const barW = Math.min(64, step * 0.42);
    return { w, h, plotW, plotH, ticks, py, step, barW };
  })();

  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
  const pctTick = (v: number) => `${Math.round(v * 100)}%`;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      setIdx((cur) => Math.max(0, Math.min(variants.length - 1, (cur ?? (d > 0 ? -1 : variants.length)) + d)));
    } else if (e.key === "Escape") {
      setIdx(null);
    }
  };

  const rows: TipRow[] =
    idx !== null
      ? [
          { name: "engagement rate", color, value: pct(variants[idx].rate) },
          {
            name: "95% CI",
            color: "rgba(242,237,228,0.55)",
            value: `${pct(variants[idx].rate - variants[idx].ci)} to ${pct(variants[idx].rate + variants[idx].ci)}`,
          },
          {
            name: `engaged of ${fmtInt(variants[idx].n)}`,
            color: "rgba(242,237,228,0.3)",
            value: fmtInt(variants[idx].engaged),
          },
        ]
      : [];

  return (
    <div
      ref={wrapRef}
      className="viz-wrap"
      style={{ minHeight: height }}
      tabIndex={0}
      role="group"
      aria-label={`${ariaLabel} Interactive chart: use left and right arrow keys to inspect each variant.`}
      onKeyDown={onKey}
      onBlur={() => setIdx(null)}
    >
      {geom && (
        <svg viewBox={`0 0 ${geom.w} ${geom.h}`} width={geom.w} height={geom.h} aria-hidden="true">
          {geom.ticks.map(
            (t) =>
              t > 0 && (
                <g key={t}>
                  <line className="gridline" x1={M.left} x2={geom.w - M.right} y1={geom.py(t)} y2={geom.py(t)} />
                  <text className="ax" x={M.left - 8} y={geom.py(t) + 3.5} textAnchor="end">
                    {pctTick(t)}
                  </text>
                </g>
              ),
          )}

          <line
            className="axisline"
            x1={M.left}
            x2={geom.w - M.right}
            y1={M.top + geom.plotH}
            y2={M.top + geom.plotH}
          />

          {variants.map((v, i) => {
            const cx = M.left + i * geom.step + geom.step / 2;
            const x = cx - geom.barW / 2;
            const yTop = geom.py(v.rate);
            const hBar = M.top + geom.plotH - yTop;
            const yHi = geom.py(v.rate + v.ci);
            const yLo = geom.py(v.rate - v.ci);
            const whisker = "rgba(242,237,228,0.7)";
            return (
              <g key={v.name}>
                <path className={`bar${idx === i ? " hot" : ""}`} d={barPath(x, yTop, geom.barW, hBar, 4)} fill={color} />
                {/* 95% CI whisker */}
                <line x1={cx} x2={cx} y1={yHi} y2={yLo} stroke={whisker} strokeWidth={1.5} />
                <line x1={cx - 7} x2={cx + 7} y1={yHi} y2={yHi} stroke={whisker} strokeWidth={1.5} />
                <line x1={cx - 7} x2={cx + 7} y1={yLo} y2={yLo} stroke={whisker} strokeWidth={1.5} />
                {/* direct value label above the whisker cap */}
                <text className="ax-strong" x={cx} y={yHi - 9} textAnchor="middle">
                  {pct(v.rate)}
                </text>
                <text className="ax" x={cx} y={M.top + geom.plotH + 20} textAnchor="middle">
                  {v.name}
                </text>
                <rect
                  x={M.left + i * geom.step}
                  y={M.top}
                  width={geom.step}
                  height={geom.plotH}
                  fill="transparent"
                  onPointerEnter={() => setIdx(i)}
                  onPointerLeave={() => setIdx(null)}
                />
              </g>
            );
          })}
        </svg>
      )}

      {geom && idx !== null && (
        <ChartTip
          px={M.left + idx * geom.step + geom.step / 2}
          plotW={geom.w}
          title={variants[idx].name}
          rows={rows}
        />
      )}

      <div className="sr-only" aria-live="polite">
        {idx !== null ? `${variants[idx].name}: ${rows.map((r) => `${r.name} ${r.value}`).join(", ")}` : ""}
      </div>
    </div>
  );
}
