# AppFit V2 Prototype: Implementation Plan

This is the working plan for building the AppFit V2 clickable prototype described in
`# AppFit V2 Prototype Prompt.md`. It covers:

- the order I'll work in
- where each development best practice fits
- the choices I made and why

I'll keep it updated as answers come in and as the build moves along.

---

## 0. Status (2026-12-16)

| Item | State |
| --- | --- |
| Figma MCP connected | Yes |
| File inventory | **Partial.** Cover, Sign In, Sign Up and Set Up are mapped. Metric List, Metric Details, Editing & Creating Metrics, Connectors, Summary, Misc., Components, Icons and Styles are not read yet. |
| Blocker | **Figma MCP rate limit hit after 7 calls.** The account has a *View* seat on a *Starter* plan, and that plan allows only a few MCP calls. See [Blocker](#blocker-figma-mcp-rate-limit). |
| Version control | Git repo set up on `main`. It will be pushed to a **private** GitHub repo once `gh` is signed in. |
| Code written | None. Per the prompt's work order, no code is written until you've answered the Step 1 questions. |

### Blocker: Figma MCP rate limit

To build this prototype accurately I need roughly 60–120 more Figma calls:

- metadata for 9 more pages
- `get_design_context` for every screen and component
- `get_variable_defs` for the tokens
- screenshots to compare against
- asset exports

Any one of these gets past the limit:

1. **Upgrade the seat.** A *Dev* or *Full* seat on a Professional (or higher) plan gives per-minute limits instead of a tiny fixed allowance. This is the most reliable option.
2. **Move or duplicate the file** into a team where you already have a paid Dev or Full seat. Then send me the new file URL.
3. **Wait for the allowance to reset.** It's too small to finish the inventory, so this alone won't be enough.
4. **Manual fallback (slowest, least exact).** Export the following into a `figma-export/` folder in this project:
   - every frame as PNG at 2x
   - icons and the logo as SVG
   - the Styles page as PNG
   - variables as JSON, using a variables-export plugin

   I'd build from those exports, but spacing and type values would be measured by eye instead of read from the file.
5. **Read the local `AppFitV2.fig` (new option).** A copy of the file is now in this folder. A `.fig` file is a zip archive; inside it, the binary document holds every node, variable and style. I can decode it with a small Node script that runs offline and doesn't use any MCP calls. That gives exact layout, token and text values. It can't give rendered screenshots or clean SVG exports, so it works best combined with option 3 or 4 for images.

---

## 1. What I've found so far (Step 1 inventory, partial)

### Pages in the file

| Page | Node | Read? | Notes |
| --- | --- | --- | --- |
| Cover | 107:23285 | ✅ | Logo instance `appfit-logo` (232×56) + "UI/UX" + "App V2" |
| Onboarding (divider) | 63:13945 | ✅ | Empty section header page |
| ↳ Sign In | 59:13941 | ✅ | See below |
| ↳ Sign Up | 59:13942 | ✅ | See below |
| ↳ Set Up | 63:13944 | ✅ | See below |
| Dashboard (divider) | 107:18930 | ✅ | Empty section header page |
| ↳ Metric List | 107:18931 | ❌ | Rate-limited |
| ↳ Metric Details | 63:13941 | ❌ | |
| ↳ Editing & Creating Metrics | 846:61474 | ❌ | |
| ↳ Connectors | 63:13942 | ❌ | |
| ↳ Summary | 417:126530 | ❌ | |
| ↳ Misc. | 593:28586 | ❌ | Probably holds loading, 404 and empty states |
| playground | 787:142164 | ❌ | I'll treat this as scratch and won't build from it unless you tell me to |
| ❖ Components | 0:1 | ❌ | Source of truth for component variants |
| Icons | 112:15248 | ❌ | SVG export source |
| Styles | 112:14817 | ❌ | Color and text styles |
| Presentation | 21:8924 | ❌ | May hold the intended flow order |
| App Icon | 112:14816 | ❌ | Favicon source |

### Screens grouped by flow (from the pages read so far)

**Sign In** (light mode section 107:16983, plus a matching dark mode section 413:28779)
- `desktop/sign in/01` (106:14423) and `/02` (107:15680), 1512×932
- `mobile - sign in - static` (106:14653), 390×844
- Forgot password, desktop `/01` to `/06`:
  - 107:15778, 107:15876, 107:15985, 107:16094, 413:18149, 413:28598
- Forgot password, mobile:
  - "Forgot your password?" email step (107:16620)
  - "Check your email" 6-digit code step (107:41352)
- Error variants:
  - "Something went wrong" banner (337:15703)
  - code error with "Error message underneath." (107:44764)
- Component specs on the page:
  - text field states: static, hover, focused, inputted, error, disabled
  - primary button states: static, hover, selected, disabled
  - link hover/tap
  - navigation (desktop 72px, mobile 126px)
  - error message and success message ("Verification code sent!")
  - page templates: lg 1512 with a 1200 container; sm 390

**Sign Up**
- `1.0 - Create Account` (107:14874), 1200×937. Two columns:
  - left: illustration "Stay on Top of Your Metrics"
  - right: 4 fields + checkbox list item + button + "Already have an account?"
- `2.0 Verify Email` (107:14897): code entry, resend and start-over links

**Set Up / Onboarding**
- `goals` × 2 (107:15005, 107:15042). These are chip questions: company type, platforms, quarterly focus, metrics tracked.
- `desktop - onboarding` (417:125181), "Tell Us About Your Product". This one has a product name field plus chip questions: company age, industry, platforms, primary focus, and a focus metric.
- `4.0 connect amplitude - initial` (107:15118). Choose Amplitude or Segment.
- `4.0 connect amplitude - open` (107:15080). API key field and 4 "How to Connect" steps.
- `desktop - main` (302:30092). A left-side "set up guide" list (4 items) next to a content panel. This looks like the first-time dashboard.
- `desktop/sign in/01` copy (803:55174)

**Dashboard flows** (Metric List, Metric Details, Editing/Creating, Connectors, Summary): not read yet. I expect the timeline states (first time, 1 day, 1 week, 1 year) to be in these pages.

### Tokens pulled
None yet. `get_variable_defs` and the Styles page are next on the list once the rate limit is resolved. I won't guess them.

---

## 2. Step-by-step process

Steps 1–6 follow the work order in the prompt. Each step lists what I do and the best practices that apply to it.

### Step 1: Figma inventory and questions *(in progress, blocked)*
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

| Choice | Why |
| --- | --- |
| **JavaScript, not TypeScript** | The prompt names `.js` files (`storage.js`, `seed/*.js`). JSDoc on props gives editor hints without a build step. |
| **Hand-built SVG charts** instead of a chart library | The prompt rules out UI libraries so the look matches Figma exactly. SVG paths also let `motion` draw lines in with `pathLength`. |
| **Seeded random generator for the 1-year data** | Charts look the same after every refresh and in screenshots, which makes QA and demos reliable. |
| **Dates relative to today** | "1 week in" always shows the last 7 days, so the demo never looks stale. |
| **Async storage API with fake delays** | The screens are written as if a backend exists, so swapping one in later only touches `storage.js`. |
| **Timeline state stored with the user in localStorage** | Survives refresh, as required. Reset demo clears both. |
| **Routes lazy-loaded per flow** (Auth, Setup, Dashboard…) and not per screen | Fewer, larger chunks avoid flashing a skeleton between closely linked screens. The skeleton still shows on the first entry to each flow. |
| **The demo panel lives outside `<main>` and is labelled "Demo"** | It must be clearly separate from the real app, and it shouldn't be read out as part of the page content. |
| **Back-navigation slide direction taken from the history action** | The browser's own back button animates correctly too, not just the in-app back links. |
| **Playwright + axe for QA** | Repeatable checks at the three required widths, instead of one-off manual resizing. These are dev dependencies only and aren't shipped. |
| **Dark mode tokens structured but not built until confirmed** | The file has a full dark-mode section, but the prompt doesn't mention it (see Q2). |
| **Commits per step and per flow** | Small, clear history, as the prompt asks. |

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

## 5. Open questions (so far; the full list comes after the inventory is finished)

1. **Figma access:** which of the rate-limit options above do you want to use?
2. **Dark mode:** the Sign In page has a complete dark-mode section. Should the prototype include a light/dark switch, or light only?
3. **Mobile vs desktop source of truth:** the prompt says to use the mobile frames as the source of truth. However, apart from sign-in and forgot-password, every frame I've seen is desktop (1512 or 1200 wide). Should desktop be the reference for those screens, with a mobile layout I adapt from it?
4. **Sign Up looks like an older design:** it uses the 1200-wide "Tablet header" layout, while Sign In uses the newer 1512 navigation template. Should I restyle Sign Up to match the Sign In template, or build it exactly as drawn?
5. **Onboarding duplicates:** there are two `goals` frames (the second has an extra 5th chip) and a separate `desktop - onboarding` frame, "Tell Us About Your Product", with different questions. Which one is the current V2 onboarding? Or are they consecutive steps?
6. **Verification codes:** any 6 digits should work, and `000000` triggers the designed error state. Is that OK?
7. **Connectors:** Amplitude and Segment are shown. Should "connecting" just accept any non-empty API key after a fake delay?
