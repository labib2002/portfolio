import type { Metadata } from "next";
import Link from "next/link";
import ABChart from "@/components/charts/ABChart";
import Histogram from "@/components/charts/Histogram";
import LineChart from "@/components/charts/LineChart";
import StackedBars from "@/components/charts/StackedBars";
import ContourField from "@/components/ContourField";
import DataTable from "@/components/DataTable";
import StatTiles from "@/components/StatTiles";
import {
  fmtDay,
  fmtMonthShort,
  getBodyMonthly,
  getDailySteps,
  getExperiment,
  getIntradayHr,
  getMacros,
  getPipelineStats,
  getRestingHrHist,
  getSleepDowFlatNote,
  getSleepHist,
  getTierMix,
  getWeeklyScore,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Gulf Health Lakehouse: the analytics | Abderrahman Labib",
  description:
    "Analytics from the Gulf Health Lakehouse project: dbt marts, PySpark scoring, and an honest A/B null result, recomputed from a seed-42 synthetic run of 7,256,051 rows.",
};

const REPO = "https://github.com/labib2002/gulf-health-lakehouse";

const int = (v: number) => Math.round(v).toLocaleString("en-US");
const pct2 = (v: number) => `${(v * 100).toFixed(2)}%`;
const monthLong = new Intl.DateTimeFormat("en", { month: "short", year: "numeric", timeZone: "UTC" });

function VizCard({
  half,
  index,
  title,
  cap,
  children,
}: {
  half?: boolean;
  index: string;
  title: string;
  cap: string;
  children: React.ReactNode;
}) {
  const id = `viz-${index}`;
  return (
    <section className={`viz-card${half ? " half" : ""}`} id={id} aria-labelledby={`${id}-h`}>
      <div className="viz-head">
        <div className="title-row">
          <h2 id={`${id}-h`}>{title}</h2>
          <span className="idx">{index} /</span>
        </div>
        <p className="cap">{cap}</p>
      </div>
      {children}
    </section>
  );
}

export default function LakehousePage() {
  const stats = getPipelineStats();
  const daily = getDailySteps();
  const weekly = getWeeklyScore();
  const hrHist = getRestingHrHist();
  const intra = getIntradayHr();
  const sleepHist = getSleepHist();
  const sleepDow = getSleepDowFlatNote();
  const tiers = getTierMix();
  const body = getBodyMonthly();
  const macros = getMacros();
  const exp = getExperiment();

  /* ---- x ticks + tooltip labels (computed server-side, serializable) ---- */

  const dailyTicks = daily.xs
    .map((ms, i) => ({ ms, i }))
    .filter(({ ms }) => {
      const d = new Date(ms);
      return d.getUTCDate() === 1 && d.getUTCMonth() % 3 === 0;
    })
    .map(({ ms, i }) => ({ i, label: fmtMonthShort(ms) }));
  const dailyTips = daily.xs.map(fmtDay);

  const weeklyTicks = weekly.xs
    .map((_, i) => i)
    .filter((i) => i % 13 === 0)
    .map((i) => ({ i, label: fmtMonthShort(weekly.xs[i]) }));

  const hourTicks = [0, 6, 12, 18, 23].map((h) => ({
    i: h,
    label: `${String(h).padStart(2, "0")}:00`,
  }));
  const hourTips = intra.hours.map((h) => `${String(h).padStart(2, "0")}:00`);

  const monthTicks = (xs: number[], every = 3) =>
    xs.map((_, i) => i).filter((i) => i % every === 0).map((i) => ({ i, label: fmtMonthShort(xs[i]) }));
  const tierTips = tiers.xs.map((ms) => monthLong.format(ms));
  const bodyTips = body.xs.map((ms) => monthLong.format(ms));

  const powerTicks = exp.curve.n
    .map((n, i) => ({ n, i }))
    .filter(({ n }) => n % 1000 === 0)
    .map(({ n, i }) => ({ i, label: int(n) }));
  const powerTips = exp.curve.n.map((n) => `${int(n)} users per group`);

  // interpolated marker positions on the power curve
  const stepN = exp.curve.n[1] - exp.curve.n[0];
  const reqI = (exp.requiredN - exp.curve.n[0]) / stepN;
  const reqLo = Math.floor(reqI);
  const reqT = reqI - reqLo;
  const reqY = exp.curve.power[reqLo] * (1 - reqT) + exp.curve.power[Math.ceil(reqI)] * reqT;
  const actI = (exp.actualN - exp.curve.n[0]) / stepN;

  const abVariants = [
    {
      name: exp.variants[0].name,
      rate: exp.variants[0].rate,
      ci: exp.variants[0].ci,
      n: exp.observed.A.n,
      engaged: exp.observed.A.engaged,
    },
    {
      name: exp.variants[1].name,
      rate: exp.variants[1].rate,
      ci: exp.variants[1].ci,
      n: exp.observed.B.n,
      engaged: exp.observed.B.engaged,
    },
  ];

  const macroCats = macros.months.map((m) => fmtMonthShort(Date.parse(`${m}-01T00:00:00Z`)));

  return (
    <main id="main">
      {/* ---------- head ---------- */}
      <header className="dash-hero">
        <ContourField />
        <div className="container" style={{ position: "relative", zIndex: 1 }}>
          <Link className="dash-back mono" href="/">
            ← abderrahman labib / portfolio
          </Link>
          <h1>Gulf Health Lakehouse</h1>
          <p className="sub">
            A health-tech data domain rebuilt on an open stack: dbt, Airflow, Kafka, PySpark. Every chart below
            mirrors the project{"’"}s dbt marts and its PySpark scoring job, recomputed at full scale from the
            repo{"’"}s seed-42 data generator: 500 simulated users, 18 months, 7,256,051 rows across 8 tables.
          </p>
          <div className="dash-meta">
            <span className="chip">100% synthetic · no real user data</span>
            <span className="chip">seed 42 · deterministic</span>
            <span className="chip">commit 098a3ed</span>
            <a className="chip" href={REPO} target="_blank" rel="noreferrer" style={{ color: "var(--accent)" }}>
              github.com/labib2002/gulf-health-lakehouse ↗
            </a>
          </div>
        </div>
      </header>

      <div className="container">
        {/* ---------- stat tiles ---------- */}
        <StatTiles
          six
          items={[
            { value: 7.26, decimals: 2, unit: "M", label: "rows generated" },
            { value: stats.models, label: "dbt models" },
            { value: stats.tests, label: "data tests" },
            { value: stats.dags, label: "Airflow DAGs" },
            { value: stats.sources, label: "declared sources" },
            { value: stats.seed, label: "generator seed" },
          ]}
        />
        <p className="cap mono" style={{ color: "var(--muted)", fontSize: 12, margin: "12px 2px 34px" }}>
          {stats.users} users · {stats.months} months · {stats.adrs} architecture decision records · generator
          runtime 53.6 s
        </p>

        {/* ---------- charts ---------- */}
        <div className="viz-grid">
          <VizCard
            index="01"
            title="Daily activity: average steps"
            cap="Average daily steps across 540 days, July 2024 to December 2025. Active users hold flat at 500 by construction (every synthetic user reports every day), so only steps are charted. The sawtooth is the generator's weekend step bump."
          >
            <LineChart
              xs={daily.xs}
              series={[{ name: "avg steps", color: "var(--s1)", values: daily.steps }]}
              tipLabels={dailyTips}
              xTicks={dailyTicks}
              height={300}
              tipFmt="int"
              ariaLabel="Average daily steps over 18 months."
            />
            <DataTable
              head={["date", "avg steps"]}
              rows={daily.xs.map((ms, i) => [fmtDay(ms), int(daily.steps[i])])}
            />
          </VizCard>

          <VizCard
            half
            index="02"
            title="Weekly engagement: health score"
            cap={`Composite 0 to 100 health score (weights: 0.4 steps, 0.3 sleep, 0.3 resting HR), averaged by ISO week; mirrors the repo's PySpark rolling-score job. Boundary weeks are partial (${weekly.partial.firstDays} and ${weekly.partial.lastDays} days).`}
          >
            <LineChart
              xs={weekly.xs}
              series={[{ name: "avg daily health score", color: "var(--s1)", values: weekly.score }]}
              tipLabels={weekly.isoWeeks}
              xTicks={weeklyTicks}
              height={240}
              yFmt="f1"
              ariaLabel="Average health score by ISO week."
            />
            <DataTable
              head={["ISO week", "avg health score"]}
              rows={weekly.isoWeeks.map((w, i) => [w, weekly.score[i].toFixed(2)])}
            />
          </VizCard>

          <VizCard
            half
            index="03"
            title="Resting heart rate, distributed"
            cap="Per user-day resting heart rate over the full history in 2 bpm buckets: centred on 62 to 64 bpm, tails from 38 to 94."
          >
            <Histogram
              bins={hrHist}
              color="var(--s1)"
              seriesName="user-days"
              height={240}
              xEvery={4}
              ariaLabel="Histogram of resting heart rate in 2 bpm buckets."
            />
            <DataTable
              head={["bpm", "user-days", "share"]}
              rows={hrHist.map((b) => [b.label, int(b.value), `${((b.share ?? 0) * 100).toFixed(2)}%`])}
            />
          </VizCard>

          <VizCard
            half
            index="04"
            title="Heart rate through the day"
            cap="Hourly percentiles across 6.48M intraday samples: the band spans p10 to p90, the line is the median. Peaks at 08:00 and 18:00, overnight trough near 64 bpm."
          >
            <LineChart
              xs={intra.hours}
              series={[{ name: "median bpm", color: "var(--s1)", values: intra.p50 }]}
              band={{ hiName: "p90", loName: "p10", color: "var(--s1)", lo: intra.p10, hi: intra.p90 }}
              tipLabels={hourTips}
              xTicks={hourTicks}
              height={260}
              yFmt="int"
              ariaLabel="Intraday heart rate percentiles by hour of day."
            />
            <DataTable
              head={["hour", "p10", "median", "p90"]}
              rows={intra.hours.map((h, i) => [hourTips[i], intra.p10[i], intra.p50[i], intra.p90[i]])}
            />
          </VizCard>

          <VizCard
            half
            index="05"
            title="Sleep duration, distributed"
            cap={`Nightly sleep in 30-minute buckets, centred on 6.5 to 7.5 hours. A day-of-week cut is omitted on purpose: the generator draws sleep independent of weekday, so that series is flat (${sleepDow.min.toFixed(2)} to ${sleepDow.max.toFixed(2)} h).`}
          >
            <Histogram
              bins={sleepHist}
              color="var(--s1)"
              seriesName="user-nights"
              height={240}
              xEvery={3}
              ariaLabel="Histogram of nightly sleep duration in 30 minute buckets."
            />
            <DataTable
              head={["duration", "user-nights", "share"]}
              rows={sleepHist.map((b) => [b.label, int(b.value), `${((b.share ?? 0) * 100).toFixed(2)}%`])}
            />
          </VizCard>

          <VizCard
            index="06"
            title="Monthly actives by tier"
            cap="Distinct monthly active users by membership tier, resolved point-in-time through SCD2 spans. The mix inverts across 18 months: Free starts at 460 and ends at 2, Pro climbs from 1 to 331. Tiers only upgrade in this synthetic world."
          >
            <LineChart
              xs={tiers.xs}
              series={[
                { name: "Free", color: "var(--tier-free)", values: tiers.free },
                { name: "Plus", color: "var(--tier-plus)", values: tiers.plus },
                { name: "Pro", color: "var(--tier-pro)", values: tiers.pro },
              ]}
              tipLabels={tierTips}
              xTicks={monthTicks(tiers.xs, 2)}
              height={320}
              yMin={0}
              yFmt="int"
              legend
              endLabels
              marks={[{ i: 0, y: 460, label: "460", color: "var(--tier-free)", anchor: "start", dy: -10 }]}
              ariaLabel="Monthly active users by membership tier."
            />
            <DataTable
              head={["month", "free", "plus", "pro"]}
              rows={tiers.months.map((m, i) => [m, tiers.free[i], tiers.plus[i], tiers.pro[i]])}
            />
          </VizCard>

          <VizCard
            half
            index="07"
            title="Body scans: average weight"
            cap="Monthly average weight from 22,521 InBody-style scans. It holds a 0.12 kg band all window (71.75 to 71.87 kg): the synthetic population is stationary. Axis zoomed to the band; body fat gets its own chart, never a second axis."
          >
            <LineChart
              xs={body.xs}
              series={[{ name: "avg weight (kg)", color: "var(--s1)", values: body.weight }]}
              tipLabels={bodyTips}
              xTicks={monthTicks(body.xs)}
              height={200}
              yMin={71.6}
              yMax={72.0}
              yFmt="f1"
              tipFmt="f2"
              ariaLabel="Average body weight by month."
            />
            <DataTable head={["month", "avg weight (kg)"]} rows={body.months.map((m, i) => [m, body.weight[i].toFixed(2)])} />
          </VizCard>

          <VizCard
            half
            index="08"
            title="Body scans: average body fat"
            cap="The paired small multiple: monthly average body-fat percentage from the same scans, steady between 28.79% and 28.95%. Axis zoomed to the band."
          >
            <LineChart
              xs={body.xs}
              series={[{ name: "avg body fat (%)", color: "var(--s1)", values: body.fat }]}
              tipLabels={bodyTips}
              xTicks={monthTicks(body.xs)}
              height={200}
              yMin={28.6}
              yMax={29.1}
              yFmt="f1"
              tipFmt="f2"
              ariaLabel="Average body fat percentage by month."
            />
            <DataTable head={["month", "avg body fat (%)"]} rows={body.months.map((m, i) => [m, body.fat[i].toFixed(2)])} />
          </VizCard>

          <VizCard
            index="09"
            title="Nutrition: monthly macro balance"
            cap="Average daily macro grams on logged days, stacked per month. The split is steady: roughly 242 g carbs, 148 g protein, 66 g fat, about 456 g in total."
          >
            <StackedBars
              cats={macroCats}
              series={[
                { name: "protein (g)", color: "var(--s1)", values: macros.protein },
                { name: "carbs (g)", color: "var(--s2)", values: macros.carbs },
                { name: "fat (g)", color: "var(--s3)", values: macros.fat },
              ]}
              height={280}
              unit=" g"
              ariaLabel="Stacked monthly macro grams: protein, carbs, fat."
            />
            <DataTable
              head={["month", "protein (g)", "carbs (g)", "fat (g)"]}
              rows={macros.months.map((m, i) => [m, macros.protein[i], macros.carbs[i], macros.fat[i]])}
            />
          </VizCard>

          <VizCard
            index="10"
            title="The experiment: a null result, read correctly"
            cap="The repo's real A/B test, notification template A vs B, outcome: engaged next day. Recomputed bit-for-bit from the seeded assignment table with the repo's own stats module."
          >
            <div className="verdict">
              B reads higher: <b>19.92% vs 18.47%</b>, a +1.45 pp difference. The z-test says{" "}
              <b>p = 0.68</b>: not significant. At 249 and 251 users per arm, achieved power is <b>13%</b>{" "}
              against the designed 3 pp lift, so the correct read is <b>underpowered and inconclusive</b>, not{" "}
              {"“"}no effect{"”"}. Detecting that lift takes <b>2,787 users per group</b>. The synthetic ground
              truth even planted a true +3 pp lift for B: this sample simply cannot see it.
            </div>
            <div className="exp-grid">
              <div>
                <h3>Engagement by variant · 95% Wald CI</h3>
                <ABChart
                  variants={abVariants}
                  color="var(--s1)"
                  height={300}
                  ariaLabel="Engagement rate by experiment variant with 95 percent confidence intervals."
                />
                <p className="cap" style={{ marginTop: 8 }}>
                  The whiskers overlap almost entirely: A spans 13.65% to 23.29%, B spans 14.98% to 24.86%.
                </p>
                <DataTable
                  head={["variant", "users", "engaged", "rate", "95% CI ±"]}
                  rows={abVariants.map((v) => [v.name, v.n, v.engaged, pct2(v.rate), pct2(v.ci)])}
                />
              </div>
              <div>
                <h3>Power vs users per group</h3>
                <LineChart
                  xs={exp.curve.n}
                  series={[{ name: "power", color: "var(--s1)", values: exp.curve.power }]}
                  tipLabels={powerTips}
                  xTicks={powerTicks}
                  height={300}
                  yMin={0}
                  yMax={1}
                  yFmt="f1"
                  tipFmt="f2"
                  refYs={[{ y: exp.targetPower, label: `target power ${exp.targetPower}` }]}
                  marks={[
                    { i: reqI, y: reqY, label: `n = ${int(exp.requiredN)}`, dy: -14 },
                    {
                      i: actI,
                      y: exp.achievedPower,
                      label: `actual n = ${int(exp.actualN)}`,
                      color: "rgba(242,237,228,0.55)",
                      anchor: "start",
                      dy: -12,
                    },
                  ]}
                  ariaLabel="Statistical power as a function of users per group."
                />
                <p className="cap" style={{ marginTop: 8 }}>
                  Power to detect a 3 pp lift at alpha 0.05. The dashed line is the 0.8 target; the amber marker
                  sits at the required 2,787 per group. The experiment ran at 249.
                </p>
                <DataTable
                  head={["users per group", "power"]}
                  rows={exp.curve.n.map((n, i) => [int(n), exp.curve.power[i].toFixed(3)])}
                />
              </div>
            </div>
          </VizCard>
        </div>

        {/* ---------- provenance ---------- */}
        <footer className="provenance">
          <p>
            All data is synthetic: seed-42 generator, 500 simulated users over 18 months, 7,256,051 rows.
            Aggregates mirror the project{"’"}s dbt marts (details in the repo).
          </p>
          <div className="links">
            <a href={REPO} target="_blank" rel="noreferrer">
              github.com/labib2002/gulf-health-lakehouse ↗
            </a>
            <Link href="/" style={{ color: "var(--muted)" }}>
              ← back to the portfolio
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}
