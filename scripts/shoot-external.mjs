// Capture real screenshots of the live project sites into public/shots/.
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "shots");
mkdirSync(OUT, { recursive: true });

const TARGETS = [
  { url: "https://freebie-finder.vercel.app", file: "freebie-finder.png" },
  { url: "https://investment-calculator-three-khaki.vercel.app", file: "investment-calculator.png" },
  { url: "https://accountability-blueprint.vercel.app", file: "accountability-tracker.png" },
];

const browser = await chromium.launch();
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
  colorScheme: "dark",
});

let failures = 0;
for (const t of TARGETS) {
  const page = await ctx.newPage();
  try {
    await page.goto(t.url, { waitUntil: "load", timeout: 60000 });
    await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(OUT, t.file), fullPage: false });
    console.log("captured", t.file);
  } catch (err) {
    failures += 1;
    console.error("FAILED", t.url, String(err));
  } finally {
    await page.close();
  }
}

await browser.close();
if (failures > 0) process.exitCode = 1;
