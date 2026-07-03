# AquaFlow — React

A React + React Router port of the AquaFlow management system design, built with Vite.

## What's inside

- **Vite + React 18 + React Router 6** — no other UI framework dependencies.
- **`src/index.css`** — all design tokens (light/dark CSS variables) and component styles, ported 1:1 from the original HTML/CSS.
- **`src/context/ThemeContext.jsx`** — dark mode toggle, persisted to `localStorage` (same behavior as the original `<script>`).
- **`src/components/`** — `Sidebar`, `Topbar`, and small shared UI pieces (`StatCard`, `Badge`, `Alert`, `ProgressRow`, `Card`) used across pages.
- **`src/layouts/AppLayout.jsx`** — the shell (sidebar + topbar + routed content), with the page title auto-derived from the current route.
- **`src/pages/`** — one component per screen, each mapped to a real route:

  | Route | Page |
  |---|---|
  | `/` | Dashboard |
  | `/invoice` | New invoice |
  | `/ledger` | Customer ledger |
  | `/payment` | Record payment |
  | `/stock` | Stock overview |
  | `/production` | Production entry |
  | `/raw-materials` | Raw materials |
  | `/returns` | Customer returns |
  | `/reports` | Reports |

Icons use the same Tabler Icons **webfont** as the original (loaded via CDN `<link>` in `index.html`), so every `<i className="ti ti-...">` works without extra setup. If you'd rather bundle icons instead of loading them from a CDN, swap to the `@tabler/icons-react` package and replace the `<i>` tags with `<Icon />` components.

## Running it

```bash
npm install
npm run dev
```

Then open the printed local URL. For a production build:

```bash
npm run build
npm run preview
```

## Notes on fidelity vs. the original HTML

- All colors, spacing, radii, shadows, and fonts (Inter) match the source design exactly — same CSS variables, same values.
- Screen switching now uses real routes (`react-router-dom`) instead of `show()`/`nav()` JS functions, so URLs are shareable/bookmarkable and the browser back/forward buttons work.
- A few screens (Invoice line items, Payment amount, Reports tabs) were wired up with real React state so they're interactive out of the box — e.g. adding/removing invoice lines recalculates the total, and typing a payment amount updates the "balance after" preview live. Everything else uses the same static sample data as the original mockup.
- The dark mode toggle still persists to `localStorage`, matching the original script.

## Wiring it to real data

Every page currently uses inline sample arrays (e.g. `recentInvoices` in `Dashboard.jsx`). Swap these for `fetch`/API calls or your state management of choice — the JSX and styling won't need to change.
