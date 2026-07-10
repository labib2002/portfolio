import CountUp from "./CountUp";

export type Stat = {
  value: number;
  decimals?: number;
  unit?: string;
  label: string;
};

export default function StatTiles({ items, six = false }: { items: Stat[]; six?: boolean }) {
  return (
    <div className={`tiles${six ? " six" : ""}`}>
      {items.map((s) => (
        <div className="tile" key={s.label}>
          <div className="val">
            <CountUp to={s.value} decimals={s.decimals ?? 0} />
            {s.unit && <span className="unit">{s.unit}</span>}
          </div>
          <div className="lbl">{s.label}</div>
        </div>
      ))}
    </div>
  );
}
