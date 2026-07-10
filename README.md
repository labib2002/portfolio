# labib-abderrahman.vercel.app

My portfolio: work, projects, and a live analytics dashboard.

**Live: https://labib-abderrahman.vercel.app**

## What's inside

- Next.js 16 (App Router, TypeScript), no UI framework: a single hand-rolled design system in `app/globals.css` (CSS variables, keyframes, grid).
- Typography via next/font: Fraunces (display), IBM Plex Sans (body), IBM Plex Mono (labels and numbers).
- `/lakehouse`: an analytics dashboard rendered with custom SVG chart components (no chart library), with crosshair tooltips, keyboard navigation, and a data table under every chart. It visualizes precomputed aggregates from my [gulf-health-lakehouse](https://github.com/labib2002/gulf-health-lakehouse) project: a seed-42 synthetic generator run (500 users, 18 months, 7.26M rows) whose aggregates mirror the project's dbt marts. All data is synthetic.
- Project screenshots are real captures of the live apps.

## Run locally

```bash
npm install
npm run dev
```

`NEXT_PUBLIC_SITE_URL` sets the absolute base for Open Graph URLs in production.
