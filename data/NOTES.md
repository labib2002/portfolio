# Provenance — how these extracts were produced

**All data is 100% synthetic** (numpy + Faker, seeded). No real user data anywhere.
These files are aggregate extracts from the
[gulf-health-lakehouse](https://github.com/labib2002/gulf-health-lakehouse) project,
built for the portfolio dashboard. Repo commit: `098a3ed93c879826d4b6a417f5a7c24b0597247f`.

## Path taken: B (direct generator run, no Docker)

Docker Desktop's client was installed but the daemon was not running on the build
machine, so the compose/Postgres/dbt quickstart (Path A) was not used. Instead:

1. **Environment** — Python 3.11.9 venv with the repo's exact pinned dependency
   versions (from `pyproject.toml`): numpy 1.26.4, pandas 2.2.2, pyarrow 16.1.0,
   Faker 25.8.0, PyYAML 6.0.1, scipy 1.13.1.
2. **Generation (FULL scale, unmodified config)** — ran the repo's own generator CLI:
   `python -m data_generator.generate --output-dir <workspace>/lakehouse_run/data/raw --no-sample`
   with the committed `data_generator/config.yaml`: **seed 42, 500 users, 18 months**,
   history 2024-07-10 → 2025-12-31. Output: **7,256,051 rows** across 8 tables
   (dim_device 4, dim_user 500, user_attr_history 1,503, daily_activity 270,000,
   intraday_hr 6,480,000, body_scan 22,521, nutrition_log 481,023,
   experiment_assignment 500). **Generator runtime: 53.6 s.**
3. **Aggregation** — mirrored the dbt model SQL and the PySpark health-score job in
   pandas/numpy (`lakehouse_run/build_aggregates.py`) and wrote the JSON files here.
   **Aggregation runtime: 3.6 s.** Each file's `mirrors` entry in `manifest.json`
   names the exact model whose logic it reproduces.

## Why mirroring the marts in pandas is faithful here

- The Postgres loader (`ingestion/load_to_postgres.py`) is a verbatim replace-load of
  the generator's parquet files, so raw parquet == the dbt `raw` sources.
- All `stg_*` models are pure casts/renames; mart-grain logic applies directly.
- Mirrored logic, 1:1 with the model files:
  - `int_activity_enriched` → `restorative_sleep_ratio = round((deep+rem)/nullif(sleep,0), 3)`,
    `hit_step_goal = steps >= 10000`
  - `fct_daily_activity` → full-refresh equivalent of the incremental model (no filter)
  - `fct_body_scan` → staging passthrough
  - `fct_nutrition` → per user/day meal rollup + left join of activity calories
  - `dim_user_scd2` → spans with `valid_to = next effective_from − 1 day` (open span
    current), used point-in-time for the tier segmentation
  - health score → `batch/spark/rolling_health_score.py` formulas reproduced exactly
    (steps/10k capped, sleep centred on 450 min, RHR (90−x)/35 clipped, weights
    0.4/0.3/0.3, ×100; trailing 30-row window per user)

## Known deviations / honest footnotes

- Aggregates were computed with pandas/numpy over raw parquet instead of SQL over the
  built Postgres marts (that is the whole of Path B).
- SQL/Spark `ROUND` (half away from zero) was replicated explicitly; numpy's default
  banker's rounding would deviate on exact ties.
- `intraday_hr` has **no dbt mart** (declared source only); the intraday series in
  `hr_distribution.json` aggregates the raw source at staging-equivalent typing.
- The composite health score is **not a dbt mart** either — it comes from the PySpark
  batch job; noted in `weekly_engagement.json`'s manifest entry.
- **Cohort grid skipped**: every synthetic user shares one `signup_date` (history
  start), so a signup-cohort retention grid is degenerate. Fallback per spec:
  monthly active users segmented by membership tier as of month end (SCD2 spans).
- SCD2 open-span sentinel capped at 2262-04-11 (pandas ns-timestamp max) instead of
  9999-12-31; comparison semantics unchanged.
- `nutrition_balance.json` was added beyond the requested list so the `fct_nutrition`
  mart is also represented.
- Flat-by-design series: `active_users` is constant at 500 (every synthetic user has
  a wearable row every day) and average sleep shows no day-of-week signal (the
  generator draws sleep independent of weekday). Real signal lives in the diurnal HR
  curve, the tier mix drift, step-goal weekend bumps, and the A/B experiment.

## Verification

- The A/B block in `ab_test.json` was recomputed from the regenerated (seed 42)
  `experiment_assignment` table using the repo's own `analysis/ab_test/stats.py` and
  **matches the committed `analysis/ab_test/results.md` exactly**: A 46/249 (18.47%),
  B 50/251 (19.92%), z p=0.6814, Welch p=0.6821, required n/group 2,787, achieved
  power ≈ 13%. The power-curve and CI-bar series reproduce the two committed plots.
- dbt counts in `pipeline_stats.json` come from file inspection at the pinned commit:
  15 models (7 staging / 2 intermediate / 6 marts), 67 data tests
  (29 staging + 31 marts + 4 seed schema tests + 3 singular), 8 sources, 1 snapshot,
  1 seed, 2 Airflow DAGs, 27 Makefile targets. The README's "14 models, 59 tests"
  predates the current tree.
