# AppFit V2 Prototype: Implementation Plan

This is the working plan for building the AppFit V2 clickable prototype described in
`# AppFit V2 Prototype Prompt.md`. It covers:

- the order I'll work in
- where each development best practice fits
- the choices I made and why

I'll keep it updated as answers come in and as the build moves along.

---

## 0. Status (2026-12-16)

| Item                | State                                                                                                                                                                                                                                                                                      |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Figma access        | **Resolved.** Upgraded to a Full seat on the Pro plan (200 MCP calls a day, 10 a minute).                                                                                                                                                                                                  |
| Design data sources | **Two sources.** (1) The local `AppFitV2.fig` is decoded offline by `scripts/fig/`. It gives the full inventory, every variable, text styles and copy, and uses no MCP calls. (2) Figma MCP gives screenshots (saved in `design-reference/`), per-screen design context and asset exports. |
| Inventory           | **Complete.** All 23 pages, 16,370 nodes. See section 1.                                                                                                                                                                                                                                   |
| Version control     | Git repo on `main`. It will be pushed to a **private** GitHub repo once `gh auth login` is done.                                                                                                                                                                                           |
| Decisions           | Recorded in section 5.                                                                                                                                                                                                                                                                     |
| Code written        | Starting with Step 2.                                                                                                                                                                                                                                                                      |

### How the Figma budget gets spent

- The .fig decoder answers "what's in the file" questions for free: structure, tokens, copy, component variants.
- MCP calls go to what only Figma can do: `get_screenshot` for visual references and QA, `get_design_context` for each screen as it's built, and SVG asset exports.
- Estimate: about 120 calls over the project, kept under 200 a day.

---

## 1. Inventory

### Pages

| Page                                   | What's on it                                                                                                                                                                                   |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Cover                                  | Logo + "App V2"                                                                                                                                                                                |
| ↳ Sign In                              | Desktop and mobile sign-in, 6-step forgot password, error banners, light **and dark** sections, component specs (text field states, buttons, nav, success/error messages)                      |
| ↳ Sign Up                              | `1.0 - Create Account`, `2.0 Verify Email`. Older style (Poppins, 1200 wide). **Built as drawn.**                                                                                              |
| ↳ Set Up                               | Two old `goals` frames, **`desktop - onboarding` "Tell Us About Your Product" (chosen)**, connect Amplitude (initial/open), `desktop - main` set-up guide                                      |
| ↳ Metric List                          | "This week" metric list in each timeline state: **start/empty, day 1, week 1, last week, last month**; expanded, loading section, page loading; mobile versions; dark mode copies; date picker |
| ↳ Metric Details                       | Week 12, 13 and 14 detail pages (bar chart + table), "start" empty states with and without a connector, chart building blocks, dropdowns, mini buttons, table                                  |
| ↳ Editing & Creating Metrics           | New metric (connector or computed; start, incomplete, complete), standard and team metric settings, mobile sheets, overlay                                                                     |
| ↳ Connectors                           | New data source (mobile), project settings, team members, profile (desktop and mobile), settings                                                                                               |
| ↳ Summary                              | Summary in start, day 1 and week 1 states (desktop and mobile): team focus, focused metrics chart, recommended metrics, activity feed                                                          |
| ↳ Misc.                                | 404 (desktop and mobile), pull-to-refresh                                                                                                                                                      |
| playground                             | Scratch explorations. **Not built.**                                                                                                                                                           |
| Components / Icons / Styles / App Icon | Source for components, icons, tokens and the favicon                                                                                                                                           |

### Timeline states mapped to frames

| Demo state     | Figma frames used                                                                                                                                                                                                                          |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **First time** | `this week - empty`, `summary - * - start`, `metric details - start - without/with connector`, `desktop - main` set-up guide, `state=new user`                                                                                             |
| **1 day**      | `day 1 - desktop/mobile`, `summary - * - day 1`                                                                                                                                                                                            |
| **1 week**     | `week 1 - desktop/mobile`, `summary - * - week 1`                                                                                                                                                                                          |
| **1 year**     | `last week - desktop`, `last month`, `metric details - week 12/13/14`. The file has no screen designed at the 1-year mark, so this state reuses those layouts with 365 days of data and a date range picker that reaches back a full year. |

### Tokens (from the file's variables)

- **Theme colors:** the `theme appearance` collection, with light and dark modes. It's Material-3 style:
  - `primary` (indigo-100 #4152D8 / sky-blue-100 #63B6FF)
  - `secondary` (green-110 #11CB77 / green-100)
  - `surface`, `surface container`, `surface variant`, `inverse surface` (dark-blue-100 #1B246C, used for the side nav)
  - `outline`
  - `error` (red-100 #DA0000)
  - `text/on surface`, `text/on surface variant`
- **Reference palettes:** indigo, green, sky blue, dark blue, tinted gray, black, red.
- **Spacing units:** xxs 4, xs 8, s 12, m 16, l 20, xl 24, xxl 32.
- **State layers:** `04 state layers` (static, hover/tap, focus/selected, disabled) for primary and secondary buttons.
- **Type:**
  - **DM Sans** throughout V2, following the M3 scale (display 57/45/30, headline 32/28/24, title 20/16/14, body 16/14/12, label 14/12/11). Weights: Light for headings, Regular for body, SemiBold for labels.
  - **Poppins** in the older Sign Up frames.
  - Both are on Google Fonts.
- **Effects:** `light/1` (0 0 10px rgba(66,66,79,.15)), `dark/1`, and M3 elevations 1 and 2.
- **Icons:** **Font Awesome 6 Pro** (Regular/Solid/Light/Duotone). This is a paid font; see Q1.

---

## 2. Step-by-step process

Steps 1–6 follow the work order in the prompt. Each step lists what I do and the best practices that apply to it.

### Step 1: Figma inventory and questions _(done)_

1. Read every page's frame list. Grab screenshots of key frames for side-by-side comparison later.
2. Pull the tokens:
   - `get_variable_defs` on a component frame and a screen frame
   - read the Styles page for colors, text styles, effects (shadows) and grids
3. Read the Components page to get each component's variants: button, text field, chip button, nav, list item, panel, set-up guide item, charts.
4. Export the logo, icons, illustrations and the app icon as SVG. Use PNG only where the source is raster.
5. Read prototype connections and Smart Animate settings. Read the Presentation page for flow order.
6. Send you: screens grouped by flow and timeline state, the tokens table, and one numbered list of questions.

> **Best practice here:** pull from the source before writing code. This is the "no hard-coded values" rule applied at the start.

### Step 2: Scaffold, tokens, shared components, skeletons

1. `git init`. Add a `.gitignore` covering `node_modules`, `dist` and `.netlify`. First commit: the plan and the prompt.
2. Set up Vite + React + React Router + `motion`. Add ESLint (flat config with the react-hooks and jsx-a11y plugins) and Prettier. Add `npm run lint` and `npm run format` scripts.
3. `src/styles/tokens.css` holds every Figma variable as a CSS custom property, using the Figma name converted to kebab-case. For example, `color/primary/500` becomes `--color-primary-500`.
   - Light values go on `:root`.
   - Dark values go on `[data-theme="dark"]`, if dark mode is in scope (Q2).
   - Fluid type and spacing use `clamp()`.
4. Build the base styles: reset, `:focus-visible` ring, `.visually-hidden`, and a `prefers-reduced-motion` media query.
5. Build the shared components, one per Figma component, with matching variant props:
   - `Button`: primary, secondary, chip/toggle; with a loading state
   - `TextField`: label, error, hint, password show/hide
   - `CodeInput`: 6 digits; supports paste, auto-advance and backspace
   - `Checkbox`
   - `Banner`: error and success
   - `Navigation`
   - `PageTemplate`: sm and lg
   - `Card` and `Panel`
   - `SetupGuideItem`
   - `Modal`/`Sheet`
   - `Toast`
   - `Skeleton`: block, text and card variants with shimmer
   - `Chart`: line and bar, as hand-built SVG
6. Build the screens flow by flow: Auth → Set Up → Dashboard → Metric List → Details → Edit/Create → Connectors → Summary → Misc. Make one commit per flow.

> **Best practices:**
>
> - Small single-purpose components.
> - Exact token names, and no raw hex or px values in component CSS. A lint check will grep for `#` and `px` outside `tokens.css`.
> - A comment header on every component with its Figma frame name, node ID and props.
> - Every interactive element gets default, hover, focus, active, disabled and loading states.

### Step 3: Auth, storage, seed data, timeline, loading

1. `src/utils/storage.js` is the **only** module that touches `localStorage`. It exposes an async API (`getUser`, `signIn`, `signUp`, `signOut`, `getAppState`, `setTimeline`, `resetDemo`). Every call goes through `fakeDelay(600–1200ms)`.
   - Because the API is already async, screens won't need to change when a real backend replaces it.
2. `AuthContext` and `TimelineContext`, plus a `<ProtectedRoute>` wrapper that redirects to sign-in and keeps the requested URL so you return there after signing in.
3. Seed files:
   - `seed/firstTime.js`, `seed/oneDay.js` and `seed/oneWeek.js` hold static data based on the Figma frames.
   - `seed/oneYear.js` builds 365 days of entries with `generateYear()`. It uses a seeded random number generator so the charts are the same on every load.
   - Dates are calculated back from today, so "1 week in" always means the last 7 days.
4. The Demo timeline panel:
   - floats bottom-right, collapses, and is visually distinct (dashed outline, "DEMO" label)
   - sits outside `<main>` in its own `<aside aria-label="Demo controls">`
   - switching state reloads the seed, then stays on the current route if that route exists in the new state, otherwise goes to the dashboard
   - includes a Reset demo button that asks for confirmation before clearing
5. Loading:
   - a splash screen on first load (logo fade + scale, or an SVG draw-in if the logo is built from paths)
   - skeletons used as `Suspense` fallbacks and during fake fetches
   - buttons set `aria-busy` and disable themselves while submitting
   - an `aria-live="polite"` region announces status changes

> **Best practices:** separation of concerns (the UI never touches storage directly), and Nielsen's "visibility of system status" (fake delays make loading visible).

### Step 4: Animation and motion

- Page transitions use `AnimatePresence` keyed on the route:
  - forward navigation slides left; back navigation (detected from history `POP`) slides right
  - switching tabs cross-fades
- Durations and easing:
  - copied from the Smart Animate settings where Figma has them
  - otherwise 150–300ms for small interactions and 300–500ms for pages, using an ease-out curve
- Lists stagger in. Numbers count up with `animate()`. Chart lines draw in with `pathLength`.
- Micro-interactions: error shake (`x` keyframes), checkmark draw-in on success, button press scale.
- Modals slide up as a sheet below 768px and fade + scale above it.
- **Reduced motion:** a `MotionConfig reducedMotion="user"` wrapper and a `useReducedMotion()` hook. When it's on, slides become fades, count-ups jump straight to the final value, and nothing loops.
- I'll check every step a second time with reduced motion turned on in the browser.

> **Best practices:** animate only `transform` and `opacity`. Motion never blocks input: route content renders right away and transitions don't gate clicks.

### Step 5: Visual QA and accessibility pass

1. Use Playwright to take screenshots at **375, 768 and 1280** wide, plus mobile landscape (844×390). I'll compare each against its Figma screenshot and list every mismatch.
2. Run axe-core on every route (via `@axe-core/playwright`), then check by hand:
   - keyboard-only walkthrough of every flow
   - focus moves to the `<h1>` after each route change
   - contrast checked against token pairs
   - touch targets at least 44×44px
3. Add small unit tests with Vitest for:
   - form validation rules
   - `storage.js`
   - `generateYear()`: 365 entries, deterministic, no gaps
4. Make `npm run lint` and `npm run build` both run clean, with no console warnings.

### Step 6: Netlify

1. `netlify.toml` with:
   - build command `npm run build`
   - publish folder `dist`
   - `NODE_VERSION = "20"`
   - a redirect from `/*` to `/index.html` with status 200
2. Run `npm run build && npm run preview` and click through the production build.
3. Write the README: run locally, deploy (CLI and Git-connected), folder structure, how to use the timeline, how to reset the demo.
4. **I'll ask you before creating a Netlify site.** Then I'll run a `netlify deploy` preview and send you the link.
5. **I'll ask you before running `netlify deploy --prod`.**

---

## 3. Choices I made (and why)

| Choice                                                                       | Why                                                                                                                                      |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| **JavaScript, not TypeScript**                                               | The prompt names `.js` files (`storage.js`, `seed/*.js`). JSDoc on props gives editor hints without a build step.                        |
| **Hand-built SVG charts** instead of a chart library                         | The prompt rules out UI libraries so the look matches Figma exactly. SVG paths also let `motion` draw lines in with `pathLength`.        |
| **Seeded random generator for the 1-year data**                              | Charts look the same after every refresh and in screenshots, which makes QA and demos reliable.                                          |
| **Dates relative to today**                                                  | "1 week in" always shows the last 7 days, so the demo never looks stale.                                                                 |
| **Async storage API with fake delays**                                       | The screens are written as if a backend exists, so swapping one in later only touches `storage.js`.                                      |
| **Timeline state stored with the user in localStorage**                      | Survives refresh, as required. Reset demo clears both.                                                                                   |
| **Routes lazy-loaded per flow** (Auth, Setup, Dashboard…) and not per screen | Fewer, larger chunks avoid flashing a skeleton between closely linked screens. The skeleton still shows on the first entry to each flow. |
| **The demo panel lives outside `<main>` and is labelled "Demo"**             | It must be clearly separate from the real app, and it shouldn't be read out as part of the page content.                                 |
| **Back-navigation slide direction taken from the history action**            | The browser's own back button animates correctly too, not just the in-app back links.                                                    |
| **Playwright + axe for QA**                                                  | Repeatable checks at the three required widths, instead of one-off manual resizing. These are dev dependencies only and aren't shipped.  |
| **Dark mode tokens structured but not built until confirmed**                | The file has a full dark-mode section, but the prompt doesn't mention it (see Q2).                                                       |
| **Commits per step and per flow**                                            | Small, clear history, as the prompt asks.                                                                                                |

---

## 4. Folder structure (planned)

```
src/
  assets/        logo, icons (SVG), illustrations
  components/    Button/, TextField/, CodeInput/, Chart/, Skeleton/, DemoTimeline/ …
  screens/       auth/, setup/, dashboard/, metrics/, connectors/, summary/, NotFound.jsx
  hooks/         useAuth, useTimeline, useFocusOnRouteChange, useCountUp, useFakeFetch
  context/       AuthContext.jsx, TimelineContext.jsx
  seed/          firstTime.js, oneDay.js, oneWeek.js, oneYear.js
  styles/        tokens.css, base.css, utilities.css
  utils/         storage.js, validation.js, delay.js, random.js
  App.jsx, main.jsx, routes.jsx
```

(`context/` is an addition to the prompt's folder list. It keeps the providers separate from the hooks that read them.)

---

## 5. Decisions and open questions

### Decided (2026-12-16)

| Topic              | Decision                                                                                                                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Figma access       | Upgraded seat, plus the local `.fig` decoded offline                                                                                                                                            |
| Dark mode          | **Yes.** Uses the file's light/dark variable modes. Follows the system setting by default; the switch remembers the choice.                                                                     |
| Responsive         | Desktop frames are the main reference. Mobile frames are used where they exist; elsewhere the desktop layout is adapted down. CSS is still written mobile first.                                |
| Sign Up            | Built **as drawn** (older Poppins style). Can be updated later.                                                                                                                                 |
| Onboarding         | **`desktop - onboarding` "Tell Us About Your Product"** (417:125181). It's the newest frame and the only one in the V2 style (DM Sans, 1512 template). The two `goals` frames are older drafts. |
| Copy               | Placeholder copy gets replaced with realistic analytics for a fictional product (see the seed data).                                                                                            |
| Verification codes | Any 6 digits work; `000000` shows the designed error state.                                                                                                                                     |
| Connectors         | Any non-empty API key connects after a fake delay.                                                                                                                                              |

### Still open

1. **Font Awesome 6 Pro icons.** Do you (or your team) have a Font Awesome Pro license?
   - If yes: I'll export the exact icons from Figma as SVG.
   - If no: I'll use the closest free icons (Font Awesome Free, or Lucide), and the look will differ slightly.
   - Until you answer, I'm using exported SVGs so nothing looks broken. I won't deploy publicly before you confirm.
