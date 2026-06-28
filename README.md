# Greatbridge Team Ledger

A simple internal tool for tracking your team (application agents, referral reps, influencer partners), their tasks, attendance and pay, plus a Revenue tab that tracks client payments against your July–August 2026 target of **KSh 289,413**.

## Run it locally

```bash
npm install
npm run dev
```

Open the local URL it prints (usually `http://localhost:5173`).

## Build for deployment

```bash
npm run build
```

This produces a `dist/` folder of static files. Deploy it the same way you'd deploy your other frontend projects — Vercel, Netlify, or Render as a Static Site all work with zero extra config (build command `npm run build`, publish directory `dist`).

## How data is stored

Everything (team members, tasks, attendance, revenue) is saved in your **browser's local storage** — there's no backend, no database, nothing to deploy beyond the static site itself.

**Important limitation:** local storage is per-browser, per-device. If you open this on your phone and your laptop, you'll see two separate, unsynced copies of the data. It's great for one person tracking everything from one device, but if you want your VA or agents to log their own tasks from their own phones and have it all show up in one place, you'll need a small shared backend instead (a Node/Express + SQLite or Postgres setup, like your other projects) — happy to build that next if you want it.

## Stack

- React 18 + Vite
- Tailwind CSS (utility classes only)
- lucide-react (icons)

## Project structure

```
greatbridge-ledger/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
└── src/
    ├── main.jsx     # mounts the app
    ├── App.jsx       # the entire ledger (tabs, forms, logic)
    └── index.css     # Tailwind entry point
```
