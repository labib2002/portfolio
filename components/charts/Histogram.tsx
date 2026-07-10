"use client";

import { useState, type KeyboardEvent } from "react";
import { ChartTip, barPath, fmtInt, makeFmt, niceTicks, useMeasure, type Fmt, type TipRow } from "./core";

type Bin = { label: string; value: number; share?: number };

type Props = {
  bins: Bin[];
  color: string;
  seriesName: string;
  height?: number;
  xEvery?: number;
  yFmt?: Fmt;
  ariaLabel: string;
};

export default function Histogram({
  bins,
  color,
  seriesName,
  height = 240,
  xEvery = 4,
  yFmt = "compact",
  ariaLabel,
}: Props) {
  const fY = makeFmt(yFmt);
  const [wrapRef, width] = useMeasure<HTMLDivElement>();
  const [idx, setIdx] = useState<number | null>(null);

  const M = { top: 12, right: 10, bottom: 30, left: 46 };

  const geom = (() => {
    if (width <= 0) return null;
    const w = width;
    const h = height;
    const plotW = w - M.left - M.right;
    const plotH = h - M.top - M.bottom;
    const maxV = Math.max(...bins.map((b) => b.value));
    const ticks = niceTicks(0, maxV * 1.06, 4);
    const top = Math.max(ticks[ticks.length - 1], maxV);
    const py = (v: number) => M.top + (1 - v / top) * plotH;
    const step = plotW / bins.length;
    const barW = Math.min(24, Math.max(3, step - 2));
    const labEvery = Math.max(xEvery, Math.ceil(bins.length / Math.max(2, Math.floor(plotW / 58))));
    return { w, h, plotW, plotH, ticks, py, step, barW, labEvery };
  })();

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      setIdx((cur) => Math.max(0, Math.min(bins.length - 1, (cur ?? (d > 0 ? -1 : bins.length)) + d)));
    } else if (e.key === "Escape") {
      setIdx(null);
    }
  };

  const rows: TipRow[] =
    idx !== null
      ? [
          { name: seriesName, color, value: fmtInt(bins[idx].value) },
          ...(bins[idx].share !== undefined
            ? [{ name: "share", color, value: `${(bins[idx].share! * 100).toFixed(1)}%` }]
            : []),
        ]
      : [];

  return (
    <div
      ref={wrapRef}
      className="viz-wrap"
      style={{ minHeight: height }}
      tabIndex={0}
      role="group"
      aria-label={`${ariaLabel} Interactive chart: use left and right arrow keys to step through buckets.`}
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
                    {fY(t)}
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

          {bins.map((b, i) => {
            const cx = M.left + i * geom.step + geom.step / 2;
            const x = cx - geom.barW / 2;
            const y = geom.py(b.value);
            const h = M.top + geom.plotH - y;
            return (
              <g key={b.label}>
                {b.value > 0 && (
                  <path
                    className={`bar${idx === i ? " hot" : ""}`}
                    d={barPath(x, y, geom.barW, h, 3)}
                    fill={color}
                  />
                )}
                {i % geom.labEvery === 0 && (
                  <text className="ax" x={cx} y={M.top + geom.plotH + 18} textAnchor="middle">
                    {b.label}
                  </text>
                )}
                {/* full-height hit target */}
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
          title={bins[idx].label}
          rows={rows}
        />
      )}

      <div className="sr-only" aria-live="polite">
        {idx !== null ? `${bins[idx].label}: ${rows.map((r) => `${r.name} ${r.value}`).join(", ")}` : ""}
      </div>
    </div>
  );
}
