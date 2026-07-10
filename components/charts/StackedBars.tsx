"use client";

import { useState, type KeyboardEvent } from "react";
import { ChartTip, Legend, makeFmt, niceTicks, useMeasure, type Fmt, type TipRow } from "./core";

type Props = {
  cats: string[];
  series: { name: string; color: string; values: number[] }[];
  height?: number;
  xEvery?: number;
  yFmt?: Fmt;
  unit?: string;
  ariaLabel: string;
};

/** Stacked bars: 2px surface gaps between segments, rounded top on the stack cap. */
export default function StackedBars({
  cats,
  series,
  height = 260,
  xEvery = 3,
  yFmt = "int",
  unit = "",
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
    const totals = cats.map((_, i) => series.reduce((acc, s) => acc + s.values[i], 0));
    const maxV = Math.max(...totals);
    const ticks = niceTicks(0, maxV * 1.08, 4);
    const top = Math.max(ticks[ticks.length - 1], maxV);
    const py = (v: number) => M.top + (1 - v / top) * plotH;
    const step = plotW / cats.length;
    const barW = Math.min(24, Math.max(4, step - 6));
    const labEvery = Math.max(xEvery, Math.ceil(cats.length / Math.max(2, Math.floor(plotW / 58))));
    return { w, h, plotW, plotH, ticks, py, step, barW, totals, labEvery };
  })();

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const d = e.key === "ArrowRight" ? 1 : -1;
      setIdx((cur) => Math.max(0, Math.min(cats.length - 1, (cur ?? (d > 0 ? -1 : cats.length)) + d)));
    } else if (e.key === "Escape") {
      setIdx(null);
    }
  };

  const rows: TipRow[] =
    idx !== null
      ? [
          ...[...series].reverse().map((s) => ({
            name: s.name,
            color: s.color,
            value: `${fY(s.values[idx])}${unit}`,
          })),
          {
            name: "total",
            color: "rgba(242,237,228,0.4)",
            value: `${fY(geom ? geom.totals[idx] : 0)}${unit}`,
          },
        ]
      : [];

  return (
    <div>
      <Legend items={series.map(({ name, color }) => ({ name, color }))} kind="rect" />
      <div
        ref={wrapRef}
        className="viz-wrap"
        style={{ minHeight: height }}
        tabIndex={0}
        role="group"
        aria-label={`${ariaLabel} Interactive chart: use left and right arrow keys to step through months.`}
        onKeyDown={onKey}
        onBlur={() => setIdx(null)}
      >
        {geom && (
          <svg viewBox={`0 0 ${geom.w} ${geom.h}`} width={geom.w} height={geom.h} aria-hidden="true">
            {geom.ticks.map(
              (t) =>
                t > 0 && (
                  <g key={t}>
                    <line
                      className="gridline"
                      x1={M.left}
                      x2={geom.w - M.right}
                      y1={geom.py(t)}
                      y2={geom.py(t)}
                    />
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

            {cats.map((cat, i) => {
              const cx = M.left + i * geom.step + geom.step / 2;
              const x = cx - geom.barW / 2;
              let cum = 0;
              const segs = series.map((s, si) => {
                const y1 = geom.py(cum);
                cum += s.values[i];
                const y0 = geom.py(cum);
                const isTop = si === series.length - 1;
                // 2px surface gap between stacked segments (1px shaved off each neighbor)
                const yTop = y0 + (isTop ? 0 : 1);
                const yBot = y1 - (si === 0 ? 0 : 1);
                return { s, yTop, yBot, isTop };
              });
              return (
                <g key={cat}>
                  {segs.map(({ s, yTop, yBot, isTop }) =>
                    yBot - yTop > 0.5 ? (
                      isTop ? (
                        <path
                          key={s.name}
                          className={`bar${idx === i ? " hot" : ""}`}
                          d={`M${x},${yBot} L${x},${yTop + 3} Q${x},${yTop} ${x + 3},${yTop} L${x + geom.barW - 3},${yTop} Q${x + geom.barW},${yTop} ${x + geom.barW},${yTop + 3} L${x + geom.barW},${yBot} Z`}
                          fill={s.color}
                        />
                      ) : (
                        <rect
                          key={s.name}
                          className={`bar${idx === i ? " hot" : ""}`}
                          x={x}
                          y={yTop}
                          width={geom.barW}
                          height={yBot - yTop}
                          fill={s.color}
                        />
                      )
                    ) : null,
                  )}
                  {i % geom.labEvery === 0 && (
                    <text className="ax" x={cx} y={M.top + geom.plotH + 18} textAnchor="middle">
                      {cat}
                    </text>
                  )}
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
            title={cats[idx]}
            rows={rows}
          />
        )}

        <div className="sr-only" aria-live="polite">
          {idx !== null ? `${cats[idx]}: ${rows.map((r) => `${r.name} ${r.value}`).join(", ")}` : ""}
        </div>
      </div>
    </div>
  );
}
