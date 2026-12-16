# AppFit V2 Prototype Prompt

## ROLE
You are Claude Code, working as a senior front-end engineer and UX designer. Build a working, clickable prototype from a Figma file in this project folder. Match the design closely, follow UI/UX and development best practices, and write clean, well-commented code that a designer-developer can read and maintain. Run commands yourself (install, build, lint) and fix any errors before telling me a step is done.

## SOURCE
Use the Figma MCP server to read the file (get_metadata, get_design_context, get_variable_defs, get_screenshot). If it isn't connected, stop and tell me how to connect it before going further.

Figma file: https://www.figma.com/design/YlzcictnTp29wXGUpCfzCy/AppFitV2?node-id=107-23285
- fileKey: YlzcictnTp29wXGUpCfzCy
- Starting node: 107:23285

Before writing any code, look at the whole file, not just this node. List every page and frame. Then pull these from Figma instead of guessing them:
- Color variables and styles
- Text styles (font family, size, weight, line height, letter spacing)
- Spacing, radius, shadow and grid values
- The logo and all icons and illustrations (export as SVG when you can)
- Prototype connections, Smart Animate transitions and any notes that describe the flows or motion

## TECH STACK
- React with Vite
- React Router for screens
- Plain CSS with CSS custom properties (design tokens) in one tokens.css file. No UI library, so the look matches Figma exactly.
- Motion (npm package "motion", imported from "motion/react") for animations and page transitions. This is the open-source React animation library, not the Framer website builder.
- No real database and no backend. Keep it quick and simple: fake the auth and data with localStorage and local seed data files. No Firebase, Supabase, APIs or environment variables.
- It must deploy to Netlify as a static site.

## WHAT THE PROTOTYPE MUST DO
1. Sign up: a working form with validation, error states and a success state, as designed.
2. Sign in: a working form. Any valid email and password works. Show the designed error state for empty or badly formatted fields.
3. Sign out, which returns to the sign-in or welcome screen.
4. Timeline states. The flow was designed around how the app changes over time, so each state must look the way the Figma frames show it:
   - First-time user (empty state, onboarding, first actions)
   - 1 day in
   - 1 week in
   - 1 year in (full history, streaks, charts, etc.)
5. A "Demo timeline" control that lets me jump between First time, 1 day, 1 week and 1 year at any point. Make it a small floating panel that I can collapse, kept clearly apart from the real app UI. Switching states loads the matching seed data and keeps me on the current screen if that screen exists in that state.
6. Every user flow in the Figma file should be clickable from start to finish. If a screen is designed but its link to another screen is unclear, ask me.

## THEME AND COPY
- Include dark mode, using the file's light and dark variable modes. Add a light/dark switch that respects the system setting by default and remembers the choice in localStorage.
- Replace placeholder copy ("{Team Name}", "Metric Name", repeated "500" values and so on) with realistic content. It should read as if a real product manager is using AppFit with a real product's analytics.
- Where the file has two versions of the same screen, use the newer V2 style (DM Sans, the 1512 page template). The exception is Sign Up, which is built exactly as drawn for now.

## DATA (NO DATABASE)
- Store the signed-in user and app state in localStorage so it survives a page refresh.
- Make a seed data file for each timeline state (seed/firstTime.js, seed/oneDay.js, seed/oneWeek.js, seed/oneYear.js).
- Base the numbers, names and content on what's in the Figma frames. Where the frames show only part of the data, fill in realistic values that fit.
- Generate the 1 year data with a small function (365 days of entries) so charts and history look real.
- Put all data reads and writes in one small file (utils/storage.js) so a real backend could replace it later without touching the screens.
- Add a "Reset demo" button in the timeline panel that clears localStorage.

## LOADING SCREENS AND STATES
- Add a branded splash or loading screen on app start that uses the logo and animates in (fade and scale, or a logo draw-in if the SVG allows it).
- Fake short network delays (about 600 to 1200ms) on sign in, sign up and timeline switching so loading states are visible.
- Use skeleton screens that match the layout of the content they replace, with a soft shimmer, instead of plain spinners. Content should fade or slide in once it "loads."
- Buttons show a loading state while submitting and can't be clicked twice.
- If the Figma file has loading screens, use those designs first.

## ANIMATION AND MOTION
Use motion wherever it helps people understand what's happening:
- Page transitions between screens (slide for forward and back navigation, fade for tabs)
- Staggered entrance for lists and cards
- Numbers that count up and charts that draw in on the 1 week and 1 year dashboards
- Micro-interactions: button press, toggle, checkbox, input focus, error shake, success checkmark
- Onboarding steps that animate between each other
- Modals and sheets that slide up on mobile and fade in on desktop

Rules for motion:
- Match any Smart Animate or easing values in the Figma file. Otherwise use 150 to 300ms for small interactions and 300 to 500ms for page transitions, with ease-out curves.
- Animate only transform and opacity so it stays smooth.
- Respect prefers-reduced-motion: turn off or simplify all non-essential motion when it's set.
- Motion should never block the user or delay input.

## UI/UX BEST PRACTICES
- Follow Nielsen's 10 usability heuristics, especially visibility of system status, error prevention, and recognition over recall.
- Every interactive element has default, hover, focus, active, disabled and loading states.
- Forms: visible labels (not placeholder-only), inline validation on blur, clear error messages that say how to fix the problem, correct input types and autocomplete attributes, and show/hide password.
- Empty states explain what the area is for and give one clear next action.
- Clear visual hierarchy, consistent spacing from the token scale, and one primary action per screen.
- Confirm destructive actions and give feedback after every action (toast, inline message or state change).

## ACCESSIBILITY (WCAG 2.1 AA)
- Semantic HTML (header, nav, main, button, form) and correct heading order
- Full keyboard support with visible focus rings and logical tab order
- Color contrast of at least 4.5:1 for text and 3:1 for UI parts
- Touch targets of at least 44x44px
- ARIA only where native HTML can't do the job; aria-live for loading and error messages
- Alt text for meaningful images, empty alt for decorative ones
- Move focus to the page heading after each route change

## RESPONSIVE
- The prototype must be fully responsive. Most frames in the file are desktop (1512 wide), so the desktop frames are the main source of truth.
- Where a mobile frame exists (390 wide), use it at mobile sizes. Where one doesn't, adapt the desktop layout down sensibly (single column, the side nav becomes a mobile nav, sheets instead of side panels) and tell me what you decided.
- Write the CSS mobile first (base styles for small screens, min-width media queries going up), even though the designs are desktop first.
- Use fluid type and spacing with clamp() where it fits.
- Test at 375px, 768px and 1280px, and in portrait and landscape on mobile.

## DEVELOPMENT BEST PRACTICES
- Small, single-purpose functional components with hooks
- Folder structure: /components, /screens, /hooks, /styles, /seed, /assets, /utils
- Reusable components (buttons, inputs, cards, nav, charts, skeletons) that match the Figma components and their variants
- Use the exact token names from Figma where possible. No hard-coded colors or spacing in components.
- Auth and timeline state in React Context, with a protected route wrapper for signed-in screens
- Lazy-load screens with React.lazy and Suspense, and use the skeletons as fallbacks
- Optimized SVGs, compressed images and a correct favicon and page titles
- An error boundary with a friendly fallback screen and a designed 404 page
- ESLint and Prettier set up, with no console errors or warnings
- Clear, consistent names for files, components and CSS classes

## COMMENTS
- Comment every component with a short header that says what it is, which Figma frame it comes from (frame name and node ID), and its props.
- Add inline comments wherever logic isn't obvious (auth, storage, timeline switching, seed data, animations, routing).

## NETLIFY
- Include netlify.toml with build command "npm run build", publish folder "dist", Node version 20, and a redirect from /* to /index.html (status 200) so routes work on refresh.
- Run "npm run build" and "npm run preview" to confirm the production build works before deploying.
- Deploy with the Netlify CLI (netlify deploy for a preview, then netlify deploy --prod once I approve). If the Netlify MCP server is connected, you can use it instead. Ask me before creating a new Netlify site or doing a production deploy.
- Set up Git with a .gitignore (node_modules, dist, .netlify) and make small, clear commits as you finish each step.
- Add a README with: how to run it locally, how to deploy (CLI and Git-connected), the folder structure, how to switch timeline states, and how to reset the demo.

## QUESTIONS AND MISSING ASSETS
Stop and ask me before guessing on any of these:
- A font that isn't free on Google Fonts, or that you can't load
- A logo, icon, illustration or photo you can't export or that looks low quality
- A screen that's referenced but not designed
- A flow where it's unclear where a button goes
- Anything that differs between frames that are meant to be the same component

Put all your questions in one numbered list instead of asking them one at a time. Until I answer, use a gray placeholder box with a label that says what goes there (for example "Placeholder: onboarding illustration, 240x240"). Never leave a broken image.

## WORK ORDER
1. Look through the file and send me: the list of screens grouped by flow and timeline state, the tokens you pulled, and your questions.
2. After I answer, build the tokens, shared components and skeletons, then the screens flow by flow.
3. Add the auth logic, storage, seed data, timeline control and loading states.
4. Add the animations and page transitions, then check them with reduced motion turned on.
5. Check every screen against its Figma frame at mobile size, run an accessibility pass, and list anything that doesn't match.
6. Deploy a Netlify preview, send me the preview link, and deploy to production after I approve.