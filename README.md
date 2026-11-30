# Analytics Portfolio — Farshal Rauzani Yuzka

**Live:** https://portfolio.farshal.vercel.app

An interactive web app containing five end-to-end analytical case studies. Every
number is recomputed in the browser from cleaned source data — nothing is typed
in by hand, so the narrative and the charts can never drift apart.

## Case studies

| Case study | Question | Source data | Rows |
|---|---|---|---|
| E-Commerce Revenue Loss | Where is revenue leaking, and which part of it is actually controllable? | Gayanara fashion dataset | 3,000 orders |
| Global Tech Layoffs | Which sectors were hit hardest, and where does media stand? | World Layoffs | 2,361 records |
| Employee Attrition | Which factors are most controllable when trying to retain staff? | IBM HR Attrition | 1,470 employees |
| Customer Segmentation | Who actually buys, and what distinguishes them? | Bike Buyers survey | 1,000 respondents |
| Retail Profitability | Why do large sales not always mean large profit? | Sample Superstore | 9,994 transactions |

## Running locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # output to dist/
npm run preview  # check the build output
```

## Structure

```
src/
  Landing.tsx          landing page: hero, about, skills, background, projects, contact
  App.tsx              shell, navigation, case view
  cases/               one file per case study
  components/ui.tsx    shared KPI, callout, segmented control, loading state
  lib/format.ts        number, currency, percentage and date formatting (en-US)
  lib/useData.ts       data loading hook
public/
  data/                cleaned datasets (JSON)
  cv-*.pdf             downloadable CV
scripts/               Python scripts that clean the raw datasets
```

## Notes on the data

The datasets in `public/data/` are cleaned extracts of public sources, committed
so the app is fully static and reproducible. Category labels that come from the
source data (province names, product categories, order status) are left in their
original form on purpose — translating them would break the trail back to the
raw data.

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · Recharts

## Deploy

Deployed on Vercel. Production is aliased to
`portfolio.farshal.vercel.app`.
