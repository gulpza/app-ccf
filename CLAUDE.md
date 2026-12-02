# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — production build into `dist/`
- `npm run preview` — serve the built `dist/`
- `npm run deploy` — builds (via `predeploy`) and publishes `dist/` to the `gh-pages` branch (https://gulpza.github.io/app-ccf). This releases to production.

There is no test framework. `npm run lint` currently fails because the repo has no ESLint config file (and the script would also scan `dist/`), so verify changes with `npm run build` and the dev server.

## Environment

The backends are Google Sheets-backed web endpoints. Each `VITE_SHEET_*_API_KEY` variable in `.env` (gitignored) holds a **base URL**, not a key:

- `VITE_SHEET_PICK_API_KEY` — picking, farm and veg master data, QC tests, scores (most pages)
- `VITE_SHEET_FARM_LINEOA_API_KEY` — farm LINE OA data (veg daily plan, farm weight report)
- `VITE_SHEET_PRODUCTION_VOLUME_API_KEY` — finished goods (`fg`) and order plan
- `VITE_SHEET_SORTING_API_KEY` — sorting records
- `VITE_SHEET_FOREIGN_MATTER_API_KEY` — foreign matter records (`action=foreign-matter`; the app sends `farmCode`, `vegTypeName`, `startDate`, `endDate`)

`.env` keeps production and demo values side by side, switched by commenting lines in and out. Vite inlines them at build time, so check which set is active before `npm run deploy`.

## Architecture

A read-only React 18 + Vite reporting app for a fresh-produce business (CCF). UI text is Thai. There is no backend code, state library or API layer here.

**Routing** — `HashRouter` in `src/App.jsx` and `base: "./"` in `vite.config.js` keep the app working under the GitHub Pages sub-path. A new page needs a route in `App.jsx` and a card in `src/Pages/Home.jsx`.

**Data access** — each page calls `axios.get` itself as `${baseUrl}?action=<name>&startDate=YYYY-MM-DD&...`. An axios interceptor in `src/main.jsx` rejects any response that is not a JSON array. Responses are JSON arrays whose field names are mostly Thai spreadsheet column headers (e.g. `item['วันที่ส่ง']`, `item['สถานะการส่ง']`), mixed with some English ones (`Code`, `FarmName`, `Price`). These strings must match the sheet exactly. Joins against master data (`action=farm`, `vegType`, `vegStatus`) happen client-side, and the join key differs between pages (code vs. display name).

**Report pages** (`src/Pages/` + `src/Components/Dynamic*.jsx`) — the page owns the filter form and fetching. Some pass the raw rows to a `Dynamic*` component that pivots and totals them; others aggregate and render inline.

**Dashboards** (`src/Pages/Dashboard*.jsx` + `src/Components/Tables/TableDashboard*.jsx`) — unattended, full-screen displays. The four tables share only their presentation (`DashboardLayout.jsx` and `Dashboard.css`). The behavior is still copied in each pair with no shared hook, so a fix to it usually has to be repeated in each:

- The page loads on mount, retries on a timer while data is empty, and has a second timer that updates the date range when the day changes.
- The table auto-advances through pages and, when wrapping from the last page to the first, calls `onRefreshData`, which the page throttles before refetching.
- Page interval, rows per page, throttle and date range differ per dashboard, and some inline comments no longer match the numbers. Trust the code.

Some dashboards show Burmese names alongside Thai (from the `Name`, `TypeVegName` and `StatusName` fields of the master data).

## Conventions

- Styling is Bootstrap 5 / react-bootstrap plus inline styles and Font Awesome classes.
- The helper directory is spelled `src/Helpper/`; the logo is referenced through `Enum.URL_LOGO`.
- `formatDate` (local-time `YYYY-MM-DD`) is redefined in each page. Displayed Thai years are Buddhist Era (+543) where the dashboards format them manually.
- Commit messages are short, often in Thai.
