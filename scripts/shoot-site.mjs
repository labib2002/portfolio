// Screenshot this site (desktop + mobile) and capture browser console output.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = process.env.OUT_DIR ?? "C:/Labib/portfolio_workspace/site-review";
mkdirSync(OUT, { recursive: true });

const SHOTS = [
  { path: "/", name: "home-top", scrollTo: null },
  { path: "/", name: "home-work", scrollTo: "#work" },
  { path: "/", name: "home-projects", scrollTo: "#projects" },
  { path: "/lakehouse", name: "lakehouse-top", scrollTo: null },
  { path: "/lakehouse", name: "lakehouse-charts", scrollTo: "#viz-06" },
];

const VIEWPORTS = [
  { w: 1440, h: 900, tag: "1440" },
  { w: 390, h: 844, tag: "390" },
];

const consoleErrors = [];
const pageErrors = [];

const browser = await chromium.launch();
for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({
    viewport: { width: vp.w, height: vp.h },
    deviceScaleFactor: 1,
  });
  const page = await ctx.newPage();
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(`[${vp.tag}] ${msg.text()}`);
  });
  page.on("pageerror", (err) => pageErrors.push(`[${vp.tag}] ${String(err)}`));

  for (const s of SHOTS) {
    await page.goto(BASE + s.path, { waitUntil: "networkidle", timeout: 60000 });
    if (s.scrollTo) {
      await page.evaluate((sel) => {
        document.querySelector(sel)?.scrollIntoView({ behavior: "instant", block: "start" });
      }, s.scrollTo);
    }
    await page.waitForTimeout(1700); // let reveals, count-ups, and chart hydration settle
    await page.screenshot({ path: path.join(OUT, `${s.name}-${vp.tag}.png`), fullPage: false });
    console.log("captured", `${s.name}-${vp.tag}.png`);
  }
  await ctx.close();
}
await browser.close();

console.log(`\nconsole errors: ${consoleErrors.length}`);
for (const e of consoleErrors) console.log("  " + e);
console.log(`page errors: ${pageErrors.length}`);
for (const e of pageErrors) console.log("  " + e);
if (consoleErrors.length || pageErrors.length) process.exitCode = 2;
