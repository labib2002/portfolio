import Image from "next/image";
import Link from "next/link";
import { existsSync } from "node:fs";
import path from "node:path";
import type { ReactNode } from "react";
import ContourField from "@/components/ContourField";
import Sparkline from "@/components/Sparkline";
import StatTiles from "@/components/StatTiles";
import { getMonthlyStepsSpark } from "@/lib/data";

const GH = "https://github.com/labib2002";

function hasShot(name: string) {
  return existsSync(path.join(process.cwd(), "public", "shots", name));
}

/* ------------------------------------------------------------------ */
/* content                                                             */
/* ------------------------------------------------------------------ */

const WORK: { title: string; desc: ReactNode; chips: string[] }[] = [
  {
    title: "Engineering Lead",
    desc: (
      <>
        Leading four engineers since August 2026. 94% of the first-quarter roadmap shipped: card payments, meal and
        exercise planners, and a new biological age model two months early. Servers cut from three to two, with
        zero-downtime deploys. The next backend release passed load tests at 46,000+ active members with no failed
        requests.
      </>
    ),
    chips: ["Roadmap", "Architecture", "AWS"],
  },
  {
    title: "Wearables Data Engine",
    desc: (
      <>
        13,000+ lines of Python normalizing Rook and Spike payloads from Apple Health, Health Connect, Samsung
        Health, and WHOOP into daily metrics and activity points. 30,000+ wearable record updates a day from
        400+ members who sync daily.
      </>
    ),
    chips: ["Python", "PostgreSQL", "FCM"],
  },
  {
    title: "Operations API",
    desc: (
      <>
        63 REST endpoints and 17 tables covering the full B2B client lifecycle, tested by 200+ checks against
        in-process Postgres plus 60+ live staging end-to-end checks.
      </>
    ),
    chips: ["Node.js", "Express", "PostgreSQL"],
  },
  {
    title: "Operations Dashboard",
    desc: (
      <>
        React 19 control center for onboarding, contracts, and seasons. Re-hosted on S3 + CloudFront after
        diagnosing local ISPs black-holing Netlify{"’"}s edge IPs; 110 KB lighter first paint. Live at{" "}
        <span className="live">ops.bytepluslife.com</span> (internal login).
      </>
    ),
    chips: ["React 19", "TypeScript", "AWS"],
  },
  {
    title: "Notification Brain",
    desc: (
      <>
        Persona-based engagement engine: 23 contextual detectors, bilingual Arabic and English template banks,
        corporate frequency guardrails, Ramadan-aware scheduling.
      </>
    ),
    chips: ["Python", "FCM"],
  },
  {
    title: "Health Scoring Service",
    desc: (
      <>
        FastAPI microservice computing weighted health scores and biological-age deltas from blood, InBody, and
        physiotherapy assessments.
      </>
    ),
    chips: ["FastAPI", "Pydantic"],
  },
  {
    title: "Onboarding Automation",
    desc: (
      <>
        11-step pipeline with a Streamlit control plane; onboarded 10+ corporate clients, then ported into the
        backend as production endpoints.
      </>
    ),
    chips: ["Python", "Streamlit"],
  },
];

const SKILLS: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["Python", "SQL", "TypeScript", "JavaScript"] },
  {
    group: "Data Engineering",
    items: ["ETL", "dbt", "Airflow", "Kafka", "PySpark", "star schemas", "SCD2", "idempotent ingestion", "data quality"],
  },
  { group: "Databases", items: ["PostgreSQL (Aurora)", "BigQuery", "SQLite", "Supabase", "Neon"] },
  {
    group: "Cloud & DevOps",
    items: ["AWS (S3, CloudFront, EC2, RDS)", "Docker", "Linux", "GitHub Actions", "Vercel"],
  },
  { group: "Backend", items: ["Node.js", "Express", "FastAPI", "REST", "JWT", "webhooks"] },
  { group: "BI & Frontend", items: ["Power BI", "React 19", "Next.js", "Streamlit"] },
  { group: "Analytics", items: ["A/B testing", "power analysis", "KPI design", "model backtesting"] },
  { group: "Leadership", items: ["roadmap planning", "delivery", "code review", "vendor management"] },
  { group: "AI Integration", items: ["Gemini", "OpenAI", "Anthropic APIs"] },
  { group: "Spoken", items: ["Arabic (native)", "English (IELTS 8.0)"] },
];

const MINI = [
  {
    name: "investor-egx",
    href: `${GH}/investor-egx`,
    desc: "Egyptian Exchange data pipeline: TradingView scanner + Yahoo Finance into SQLite, with LLM-ready decision feeds.",
  },
  {
    name: "news-summarizer-bot",
    href: `${GH}/news-summarizer-bot`,
    desc: "Daily AI news briefing: async RSS, SQLite dedup, Gemini summary, Telegram delivery, on a GitHub Actions cron.",
  },
  {
    name: "gmail-action-extractor",
    href: `${GH}/gmail-action-extractor`,
    desc: "Chrome extension: Gmail OAuth, Gemini extracts action items, saves them as a draft.",
  },
];

/* ------------------------------------------------------------------ */

function Shot({ file, alt }: { file: string; alt: string }) {
  if (!hasShot(file)) {
    return (
      <div className="motif" aria-hidden="true">
        <div className="ln">
          <span className="k">$</span> capture <span className="t">{file}</span>
        </div>
        <div className="ln">screenshot pending · follow the live link below</div>
      </div>
    );
  }
  return (
    <div className="proj-shot">
      <Image src={`/shots/${file}`} alt={alt} width={1440} height={900} sizes="(max-width: 860px) 100vw, 640px" />
    </div>
  );
}

export default function Home() {
  const spark = getMonthlyStepsSpark();

  return (
    <main id="main">
      {/* ================= hero ================= */}
      <section className="hero" aria-label="Introduction">
        <ContourField />
        <div className="container hero-grid">
          <div>
            <p className="hero-kicker rev" style={{ ["--d" as string]: 0 }}>
              Lead Engineer, health-tech
            </p>
            <h1 className="hero-name rev" style={{ ["--d" as string]: 1 }}>
              Abderrahman
              <br />
              Labib<span className="dot">.</span>
              <span className="caret" aria-hidden="true" />
            </h1>
            <p className="hero-tag rev" style={{ ["--d" as string]: 2 }}>
              I lead engineering at a Cairo health-tech startup, and I still build: the{" "}
              <em className="em">data engine</em>, the <em className="em">backend</em>, and the{" "}
              <em className="em">dashboards</em> behind wellness programs for 15+ companies and 1,000+ members,
              with 30,000+ wearable record updates a day.
            </p>
            <p className="hero-links rev" style={{ ["--d" as string]: 3 }}>
              <a href={GH} target="_blank" rel="noreferrer">
                GitHub
              </a>
              <span className="sep">·</span>
              <a href="https://linkedin.com/in/abdulrahmanahmedlabib" target="_blank" rel="noreferrer">
                LinkedIn
              </a>
              <span className="sep">·</span>
              <a href="mailto:arlabib1192002@gmail.com">arlabib1192002@gmail.com</a>
              <span className="sep">·</span>
              <a href="tel:+201555464744">+20 155 546 4744</a>
              <span className="sep">·</span>
              <a className="dl" href="/Abderrahman_Labib_Resume.pdf" download="Abderrahman_Labib_Resume.pdf">
                Resume ↓
              </a>
            </p>
          </div>

          <figure className="hero-media rev" style={{ ["--d" as string]: 2 }}>
            <div className="photo-frame">
              <Image
                src="/labib-photo.jpg"
                alt="Portrait of Abderrahman Labib"
                width={800}
                height={800}
                priority
                sizes="(max-width: 900px) 78vw, 400px"
              />
            </div>
            <figcaption className="photo-caption">
              <span>Cairo, EG</span>
              <span className="lat">30.0444° N, 31.2357° E</span>
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ================= about ================= */}
      <section className="section" id="about" aria-labelledby="about-h">
        <div className="container">
          <div className="section-head">
            <span className="idx">01 / About</span>
            <h2 id="about-h">Three years of shipped systems</h2>
            <span className="rule" aria-hidden="true" />
          </div>
          <div className="about-grid">
            <p className="about-lead">
              Three years into building <em className="em">production systems</em> at BytePlus Life, a Cairo
              health-tech startup. I built its wearables data engine, a 63-endpoint operations API, a persona-based
              notification engine in Arabic and English, and the live operations dashboard the company runs on.
              Since August 2026 I lead the engineering team and own architecture, infrastructure, security, and
              delivery. Alongside it: a B.Sc. in Artificial Intelligence from Cairo
              University, ECPC 2023, and a stream of shipped side projects.
            </p>
            <div className="about-side">
              <div>
                <b>Lead Engineer, BytePlus Life</b>
                Aug 2026 to Present
              </div>
              <div>
                <b>Data &amp; Automation Engineer</b>
                BytePlus Life, Jan 2024 to Jul 2026
              </div>
              <div>
                <b>B.Sc. Artificial Intelligence</b>
                Cairo University
              </div>
              <div>
                <b>ECPC 2023</b>
                Cairo, Egypt
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= work ================= */}
      <section className="section" id="work" aria-labelledby="work-h">
        <div className="container">
          <div className="section-head">
            <span className="idx">02 / Work</span>
            <h2 id="work-h">Work</h2>
            <span className="rule" aria-hidden="true" />
          </div>

          <p className="work-label">
            <b>BytePlus Life (Byte+)</b> · Jan 2024 to Present · code private, systems live
          </p>

          <StatTiles
            items={[
              { value: 30000, unit: "+", label: "wearable record updates a day" },
              { value: 1800000, unit: "+", label: "records stored" },
              { value: 63, label: "REST endpoints, operations API" },
              { value: 200, unit: "+", label: "automated API checks" },
            ]}
          />

          <div className="work-list">
            {WORK.map((w, i) => (
              <article className="work-row" key={w.title}>
                <span className="wi" aria-hidden="true">
                  0{i + 1}
                </span>
                <div>
                  <h3>{w.title}</h3>
                  <p>{w.desc}</p>
                </div>
                <div className="chips" aria-label="Technologies">
                  {w.chips.map((c) => (
                    <span className="chip" key={c}>
                      {c}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= projects ================= */}
      <section className="section" id="projects" aria-labelledby="projects-h">
        <div className="container">
          <div className="section-head">
            <span className="idx">03 / Projects</span>
            <h2 id="projects-h">Projects</h2>
            <span className="rule" aria-hidden="true" />
          </div>

          <div className="proj-grid">
            {/* featured: gulf health lakehouse */}
            <article className="card span-12">
              <div className="feature">
                <div className="feature-body">
                  <span className="feature-tag">Featured / live analytics inside</span>
                  <h3>Gulf Health Lakehouse</h3>
                  <p>
                    A health-tech data domain rebuilt on an open stack: dbt (15 models, SCD2 snapshots), Airflow
                    DAGs, Kafka streaming, PySpark batch scoring, and an A/B analysis with power calculations.
                    7.2M rows of seeded synthetic data, 8 architecture decision records, CI green.
                  </p>
                  <div className="feature-cta">
                    <Link className="btn" href="/lakehouse">
                      Explore the live analytics →
                    </Link>
                    <a
                      className="proj-links link-u mono"
                      style={{ fontSize: 12.5 }}
                      href={`${GH}/gulf-health-lakehouse`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Code ↗
                    </a>
                  </div>
                  <div className="chips">
                    {["dbt", "Airflow", "Kafka", "PySpark", "Docker"].map((c) => (
                      <span className="chip" key={c}>
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="feature-aside">
                  <Sparkline values={spark} />
                  <span className="spark-label">
                    avg daily steps by month · 18 months of seed-42 synthetic data · charted in full on the
                    dashboard
                  </span>
                </div>
              </div>
            </article>

            {/* freebie finder */}
            <article className="card span-7">
              <Shot file="freebie-finder.png" alt="Screenshot of Freebie Finder, a free-game deal aggregator" />
              <div className="proj-body">
                <div className="proj-top">
                  <h3>Freebie Finder</h3>
                  <div className="proj-links">
                    <a href="https://freebie-finder.vercel.app" target="_blank" rel="noreferrer">
                      Live ↗
                    </a>
                    <a href={`${GH}/freebie-finder-bot`} target="_blank" rel="noreferrer">
                      Code ↗
                    </a>
                  </div>
                </div>
                <p>
                  Free-game deal aggregator that ran unattended for 11 months as a Python bot, then was rebuilt on
                  Next.js 16 + Postgres: canonical-key dedup, four delivery channels, deterministic AI digests. In
                  production on GitHub Actions and Vercel.
                </p>
                <div className="chips">
                  {["Next.js", "Drizzle", "Neon", "GitHub Actions"].map((c) => (
                    <span className="chip" key={c}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            {/* investment calculator */}
            <article className="card span-5">
              <Shot
                file="investment-calculator.png"
                alt="Screenshot of the EGP investment calculator with Monte Carlo results"
              />
              <div className="proj-body">
                <div className="proj-top">
                  <h3>Investment Calculator</h3>
                  <div className="proj-links">
                    <a href="https://investment-calculator-three-khaki.vercel.app" target="_blank" rel="noreferrer">
                      Live ↗
                    </a>
                    <a href={`${GH}/investment-calculator`} target="_blank" rel="noreferrer">
                      Code ↗
                    </a>
                  </div>
                </div>
                <p>
                  EGP investment decision studio: decimal-precise engine, Monte Carlo goal probability,
                  goal-seeking, inflation-adjusted real values, shareable URL state.
                </p>
                <div className="chips">
                  {["Next.js", "decimal.js"].map((c) => (
                    <span className="chip" key={c}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            {/* briefly: typographic motif, no fake UI */}
            <article className="card span-5">
              <div className="motif" aria-hidden="true">
                <div className="ln">
                  <span className="k">chrome://side-panel</span> <span className="a">▸</span>{" "}
                  <span className="t">briefly</span>
                </div>
                <div className="ln">
                  ├─ transcripts <span className="a">·</span> multi-strategy pipeline
                </div>
                <div className="ln">
                  ├─ ai routing <span className="a">·</span> gemini | openai | anthropic | ollama
                </div>
                <div className="ln">
                  └─ workspaces <span className="a">·</span> local-first indexeddb
                </div>
              </div>
              <div className="proj-body">
                <div className="proj-top">
                  <h3>Briefly</h3>
                  <div className="proj-links">
                    <a href={`${GH}/Briefly`} target="_blank" rel="noreferrer">
                      Code ↗
                    </a>
                  </div>
                </div>
                <p>
                  Chrome side-panel YouTube research copilot: a multi-strategy transcript pipeline built to survive
                  YouTube{"’"}s proof-of-origin defenses, provider-agnostic AI routing (Gemini, OpenAI,
                  Anthropic, Ollama), local-first IndexedDB workspaces.
                </p>
                <div className="chips">
                  {["React", "TypeScript", "WXT"].map((c) => (
                    <span className="chip" key={c}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            {/* whatsapp agent inbox */}
            <article className="card span-7">
              <div className="proj-body" style={{ paddingTop: 26 }}>
                <div className="proj-top">
                  <h3>WhatsApp Agent Inbox</h3>
                  <div className="proj-links">
                    <a href={`${GH}/wa-webhook`} target="_blank" rel="noreferrer">
                      Code ↗
                    </a>
                  </div>
                </div>
                <p>
                  WhatsApp Business Cloud webhook and agent inbox: raw-byte signature verification, idempotent
                  ingestion, signed media URLs, and a machine-to-machine send API. Runs a production WhatsApp
                  line.
                </p>
                <div className="motif" style={{ borderBottom: 0, borderTop: "1px solid var(--line-soft)" }} aria-hidden="true">
                  <div className="ln">
                    <span className="k">POST /webhook</span> <span className="a">▸</span> verify raw-byte
                    signature <span className="a">▸</span> ingest once
                  </div>
                  <div className="ln">
                    <span className="k">POST /send</span> <span className="a">▸</span> machine-to-machine API{" "}
                    <span className="a">▸</span> production line
                  </div>
                </div>
                <div className="chips">
                  {["Express 5", "Node.js", "AWS"].map((c) => (
                    <span className="chip" key={c}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            {/* accountability tracker */}
            <article className="card span-7">
              <Shot
                file="accountability-tracker.png"
                alt="Screenshot of the Accountability Tracker study-plan app"
              />
              <div className="proj-body">
                <div className="proj-top">
                  <h3>Accountability Tracker</h3>
                  <div className="proj-links">
                    <a href="https://accountability-blueprint.vercel.app" target="_blank" rel="noreferrer">
                      Live ↗
                    </a>
                    <a href={`${GH}/accountability-tracker`} target="_blank" rel="noreferrer">
                      Code ↗
                    </a>
                  </div>
                </div>
                <p>
                  A study-plan app I built: phases, daily check-ins, streaks, metrics, viewer mode.
                  Vanilla JavaScript and Supabase, no framework.
                </p>
                <div className="chips">
                  {["JavaScript", "Supabase"].map((c) => (
                    <span className="chip" key={c}>
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </article>

            {/* compact rows */}
            <aside className="mini-stack span-5" aria-label="Smaller projects">
              <div className="mini-head">Smaller things, also shipped</div>
              {MINI.map((m) => (
                <a className="mini-row" key={m.name} href={m.href} target="_blank" rel="noreferrer">
                  <span className="t">
                    {m.name}
                    <span className="arrow" aria-hidden="true">
                      ↗
                    </span>
                  </span>
                  <p>{m.desc}</p>
                </a>
              ))}
            </aside>
          </div>
        </div>
      </section>

      {/* ================= skills ================= */}
      <section className="section" id="skills" aria-labelledby="skills-h">
        <div className="container">
          <div className="section-head">
            <span className="idx">04 / Skills</span>
            <h2 id="skills-h">Skills</h2>
            <span className="rule" aria-hidden="true" />
          </div>
          <dl className="skills-grid">
            {SKILLS.map((g) => (
              <div className="skill-group" key={g.group}>
                <dt>{g.group}</dt>
                <dd>
                  <div className="chips">
                    {g.items.map((s) => (
                      <span className="chip" key={s}>
                        {s}
                      </span>
                    ))}
                  </div>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ================= contact ================= */}
      <section className="section" id="contact" aria-labelledby="contact-h">
        <div className="container">
          <div className="section-head">
            <span className="idx">05 / Contact</span>
            <h2 id="contact-h">Contact</h2>
            <span className="rule" aria-hidden="true" />
          </div>
          <p className="contact-lead">
            Open to interesting data, backend, and engineering leadership work in{" "}
            <em className="em">Cairo or the Gulf</em>. Building with wearables or health data? Even better, write to
            me.
          </p>
          <div className="contact-rows">
            <a href="mailto:arlabib1192002@gmail.com">
              <span className="k">email</span>
              arlabib1192002@gmail.com
            </a>
            <a href="tel:+201555464744">
              <span className="k">phone</span>
              +20 155 546 4744
            </a>
            <a href="https://linkedin.com/in/abdulrahmanahmedlabib" target="_blank" rel="noreferrer">
              <span className="k">linkedin</span>
              in/abdulrahmanahmedlabib
            </a>
            <a href={GH} target="_blank" rel="noreferrer">
              <span className="k">github</span>
              github.com/labib2002
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
