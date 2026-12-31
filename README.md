# AppFit V2 prototype

A clickable React prototype of AppFit, a weekly metrics tool for product teams. It's built from the AppFit V2 Figma file. There's no backend: sign-in and data are faked in `localStorage`, so every action works but nothing leaves the browser.

**Live demo:** https://itsamatterofflow.github.io/appfit-prototype/

**Design system:** https://itsamatterofflow.github.io/appfit-prototype/design-system/ (Storybook-style tokens and components, source in `design-system/`)

## Try it

- **Website** is the front page (`/`), with Features, Solutions, Integrations, Pricing, Changelog and Contact pages. **Start free trial** and **Log in** lead into the app, and **try the live demo** opens it with a year of sample data. The people, quotes, ratings and prices there are examples, and its forms don’t send anything.
- **Sign in** with any email and password. `error@appfit.io` shows the server-error state.
- **Sign up** goes to a 6-digit code screen. Any code works; `000000` shows the error state.
- **Demo timeline** (bottom-left panel) jumps between states: _First time_, _1 day_, _1 week_ and _1 year_ of data. **Reset demo** clears everything.
- **Demo links**: add `?demo=oneYear` to the address (or `firstTime`, `oneDay`, `oneWeek`) to open Summary already signed in, with that much data.

The sample data tells one story: the Growth team at Tally, a receipt-scanning budgeting app, tracking installs, accounts, engagement and revenue from Amplitude.

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run lint       # ESLint (jsx-a11y included)
```

Requires Node 20.19 or newer.

## Stack

React 19, Vite, React Router, Motion, plain CSS with design tokens (`src/styles/tokens.css`, generated from the Figma variables, light and dark). All storage goes through `src/utils/storage.js`; seed data for each timeline is in `src/seed/`.

## Deploys

Every push to `main` builds and publishes to GitHub Pages (`.github/workflows/pages.yml`).

## Notes

- Icons are Font Awesome Free stand-ins for the Font Awesome 6 Pro icons in the design.
- Vendor logos (Amplitude, Segment) are shown as letter badges.
- Goals has no Figma design; it is built from the existing patterns (cards, side sheet, chips) and may change once designed.
- See `IMPLEMENTATION_PLAN.md` for the build plan and design decisions.
