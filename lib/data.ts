// Server-side data transforms over the lakehouse JSON extracts.
// Source files are verbatim copies of lakehouse-dashboard-data/ (seed-42 synthetic run).

import dailyActivity from "@/data/daily_activity.json";
import weeklyEngagement from "@/data/weekly_engagement.json";
import hrDistribution from "@/data/hr_distribution.json";
import sleepQuality from "@/data/sleep_quality.json";
import userCohorts from "@/data/user_cohorts.json";
import bodyScans from "@/data/body_scans.json";
import nutritionBalance from "@/data/nutrition_balance.json";
import abTest from "@/data/ab_test.json";
import pipelineStats from "@/data/pipeline_stats.json";

const dayMs = (iso: string) => Date.parse(`${iso}T00:00:00Z`);
const monthMs = (ym: string) => Date.parse(`${ym}-01T00:00:00Z`);

/* ---------- daily activity: avg steps ---------- */

export function getDailySteps() {
  const xs = dailyActivity.map((d) => dayMs(d.date));
  const steps = dailyActivity.map((d) => d.avg_steps);
  return { xs, steps, days: dailyActivity.length };
}

/* ---------- weekly engagement: composite health score ---------- */

export function getWeeklyScore() {
  const xs = weeklyEngagement.map((w) => dayMs(w.week_start));
  const score = weeklyEngagement.map((w) => w.avg_daily_health_score);
  const first = weeklyEngagement[0];
  const last = weeklyEngagement[weeklyEngagement.length - 1];
  return {
    xs,
    score,
    isoWeeks: weeklyEngagement.map((w) => w.iso_week),
    partial: { firstDays: first.days_in_data, lastDays: last.days_in_data },
    weeks: weeklyEngagement.length,
  };
}

/* ---------- heart rate ---------- */

export function getRestingHrHist() {
  return hrDistribution.resting_hr_histogram.map((b) => ({
    label: b.label,
    value: b.count,
    share: b.share,
  }));
}

export function getIntradayHr() {
  const rows = hrDistribution.intraday_hr_by_hour;
  return {
    hours: rows.map((r) => r.hour),
    p10: rows.map((r) => r.p10),
    p50: rows.map((r) => r.p50),
    p90: rows.map((r) => r.p90),
  };
}

/* ---------- sleep ---------- */

export function getSleepHist() {
  return sleepQuality.duration_histogram.map((b) => ({
    label: b.label,
    value: b.count,
    share: b.share,
  }));
}

export function getSleepDowFlatNote() {
  const hours = sleepQuality.avg_sleep_by_day_of_week.map((d) => d.avg_sleep_hours);
  return { min: Math.min(...hours), max: Math.max(...hours) };
}

/* ---------- users by tier (SCD2 point-in-time) ---------- */

export type TierKey = "free" | "plus" | "pro";

export function getTierMix() {
  const rows = userCohorts.monthly_active_users_by_tier;
  const months = [...new Set(rows.map((r) => r.month))].sort();
  const byTier: Record<TierKey, number[]> = { free: [], plus: [], pro: [] };
  for (const m of months) {
    for (const tier of ["free", "plus", "pro"] as const) {
      const row = rows.find((r) => r.month === m && r.tier === tier);
      byTier[tier].push(row ? row.active_users : 0);
    }
  }
  return { months, xs: months.map(monthMs), ...byTier };
}

/* ---------- body scans ---------- */

export function getBodyMonthly() {
  return {
    months: bodyScans.map((b) => b.month),
    xs: bodyScans.map((b) => monthMs(b.month)),
    weight: bodyScans.map((b) => b.avg_weight_kg),
    fat: bodyScans.map((b) => b.avg_body_fat_pct),
  };
}

/* ---------- nutrition macros ---------- */

export function getMacros() {
  return {
    months: nutritionBalance.map((n) => n.month),
    protein: nutritionBalance.map((n) => n.avg_protein_g),
    carbs: nutritionBalance.map((n) => n.avg_carbs_g),
    fat: nutritionBalance.map((n) => n.avg_fat_g),
  };
}

/* ---------- A/B experiment ---------- */

export function getExperiment() {
  return {
    variants: abTest.plot_series.engagement_by_variant.map((v) => ({
      name: v.variant,
      rate: v.rate,
      ci: v.ci95_halfwidth,
    })),
    observed: abTest.observed,
    pZ: abTest.tests.two_proportion_z.p_value,
    ciZ: abTest.tests.two_proportion_z.ci95,
    requiredN: abTest.power.required_n_per_group,
    achievedPower: abTest.power.achieved_power_at_actual_n,
    targetPower: abTest.plot_series.power_curve_refs.target_power,
    actualN: abTest.plot_series.power_curve_refs.actual_n_per_group,
    mdeAbs: abTest.experiment.designed_mde_abs,
    trueLift: abTest.experiment.ground_truth.true_absolute_lift_B,
    baseRate: abTest.experiment.ground_truth.base_engagement,
    curve: {
      n: abTest.plot_series.power_curve.map((p) => p.n_per_group),
      power: abTest.plot_series.power_curve.map((p) => p.power),
    },
  };
}

/* ---------- pipeline stat tiles ---------- */

export function getPipelineStats() {
  return {
    totalRows: pipelineStats.generator.total_rows,
    users: pipelineStats.generator.users,
    months: pipelineStats.generator.history_months,
    seed: pipelineStats.generator.seed,
    models: pipelineStats.dbt.models_total,
    tests: pipelineStats.dbt.data_tests_total,
    sources: pipelineStats.dbt.sources,
    dags: pipelineStats.orchestration.airflow_dags,
    adrs: pipelineStats.platform.adrs,
    repo: pipelineStats.repo,
  };
}

/* ---------- home page sparkline: monthly mean of avg steps ---------- */

export function getMonthlyStepsSpark() {
  const byMonth = new Map<string, { sum: number; n: number }>();
  for (const d of dailyActivity) {
    const key = d.date.slice(0, 7);
    const cur = byMonth.get(key) ?? { sum: 0, n: 0 };
    cur.sum += d.avg_steps;
    cur.n += 1;
    byMonth.set(key, cur);
  }
  return [...byMonth.entries()]
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([, v]) => v.sum / v.n);
}

/* ---------- shared formatters (server-safe) ---------- */

export const fmtMonthShort = (ms: number) =>
  new Intl.DateTimeFormat("en", { month: "short", year: "2-digit", timeZone: "UTC" }).format(ms);

export const fmtDay = (ms: number) =>
  new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(ms);
