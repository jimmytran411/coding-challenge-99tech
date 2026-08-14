# Problem 2 - Currency Exchange App

This project is a small React + Vite application for exchanging balances between different currencies. It lets users:

- view wallet balances
- select a source and destination currency
- enter an amount to exchange
- confirm the exchange
- see the updated balances instantly
- keep the wallet state saved in local storage

The app is designed to simulate a lightweight currency conversion flow with live exchange rates sourced from Frankfurter and a simple success confirmation experience.

## Getting started

From the project folder:

```bash
npm install
npm run dev
```

You can also use pnpm if preferred:

```bash
pnpm install
pnpm dev
```

Once the dev server starts, open the local URL shown in the terminal (typically http://localhost:3000/).

## Available scripts

```bash
npm run dev
npm run build
npm run preview
npm run lint
npm run deploy:preview
npm run deploy:prod
```

## Deploy to Netlify

This project includes Netlify deployment scripts and a committed Netlify config.

One-time setup:

```bash
pnpm exec netlify login
pnpm exec netlify link
```

Deploy commands:

```bash
pnpm deploy:preview
pnpm deploy:prod
```

Notes:

- `deploy:preview` creates a draft/preview deploy.
- `deploy:prod` publishes the latest build to production.
- Netlify uses `netlify.toml` with `dist` as the publish directory.

## Notes

- The project uses Vite for fast local development.
- The app stores wallet data in browser local storage so it persists across refreshes.
- Build validation is included via the lint and Vite production build scripts.
