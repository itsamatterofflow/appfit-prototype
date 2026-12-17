// Generate src/styles/tokens.css from the Figma variables in AppFitV2.fig.
//
//   npm run fig:decode && node scripts/fig/vars.mjs && node scripts/tokens/build-tokens.mjs
//
// Colors and spacing come straight from Figma variables (collection "theme appearance" for
// light/dark theme colors, "reference colors" for palettes and spacing units). Typography,
// radius, elevation and motion come from Figma text/effect styles, which aren't variables,
// so they're kept in the STATIC block below with their Figma style names noted.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = (p) => fileURLToPath(new URL(`../../${p}`, import.meta.url));
const vars = JSON.parse(fs.readFileSync(root('.fig-cache/variables.json'), 'utf8'));

const kebab = (s) =>
  s
    .toLowerCase()
    .replace(/[_\s]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-');

// Theme colors: CSS name = "color-" + leaf of the Figma name (group prefixes dropped).
const theme = new Map();
for (const r of vars) {
  if (r.set !== 'theme appearance' || r.type !== 'COLOR') continue;
  const leaf = r.name.split('/').pop();
  if (leaf === 'Color' || leaf === 'outline variant' || leaf === 'secondary selected') continue; // unused stubs
  theme.set(`--color-${kebab(leaf)}`, {
    figma: r.name,
    light: r.values.light?.v,
    dark: r.values.dark?.v,
  });
}

// Accessibility overrides (WCAG 2.1 AA), until the Figma variables are updated to match.
// Each keeps its Figma hue and only shifts lightness to the nearest passing value.
const A11Y = {
  // Field focus border on white: 2.14:1 -> 3.0:1 (non-text needs 3:1)
  '--color-secondary': { light: '#00ab5a' },
  // Error banner text on #fbe5e5: 4.38:1 -> 4.52:1
  '--color-on-error-container': { light: '#d60000' },
  // Primary button hover label #1b246c: 3.89:1 -> 4.52:1
  '--color-primary-030': { dark: '#5896e0' },
  // Error text on dark surface #1c1c2c: 3.41:1 -> 4.54:1
  '--color-error': { dark: '#ee4a40' },
  // No red passes as dark-mode error text AND under white text, so the label goes dark (as in M3): 5.0:1
  '--color-on-error': { dark: '#2c0028' },
};
for (const [k, v] of Object.entries(A11Y)) {
  const t = theme.get(k);
  if (!t) throw new Error(`A11Y override for unknown token ${k}`);
  Object.assign(t, v, { over: Object.keys(v) });
}
// Danger button hover: white on #c40005 is 6.27:1; dark label #2c0028 on #f06057 is 5.73:1.
theme.set('--color-error-hover', {
  figma: 'derived: danger button hover',
  light: '#c40005',
  dark: '#f06057',
});

// Reference palette: "indigo/indigo-100" -> --indigo-100
const palette = new Map();
const units = new Map();
for (const r of vars) {
  if (r.set !== 'reference colors') continue;
  const v = r.values.value?.v;
  if (r.type === 'COLOR' && /\d/.test(r.name) && !r.name.includes('Number'))
    palette.set(`--${kebab(r.name.split('/').pop()).replace('sky-blue', 'sky-blue')}`, {
      figma: r.name,
      v,
    });
  if (r.type === 'FLOAT' && r.name.startsWith('units/'))
    units.set(`--space-${r.name.split('/')[1]}`, { figma: r.name, v });
}

const line = (name, val, figma) => `  ${name}: ${val}; /* ${figma} */`;
const sortUnits = ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl'];

const STATIC = `
  /* ---- Typography (Figma text styles: M3 scale in DM Sans) ---- */
  --font-sans: 'DM Sans', system-ui, -apple-system, 'Segoe UI', sans-serif;
  --font-legacy: 'Poppins', var(--font-sans); /* older Sign Up frames */
  --weight-light: 300;
  --weight-regular: 400;
  --weight-medium: 500;
  --weight-semibold: 600;
  --weight-extrabold: 800;

  --text-display-large: 3.5625rem; /* M3/display/large 57 */
  --text-display-medium: 2.8125rem; /* M3/display/medium 45 */
  --text-display-small: 1.875rem; /* M3/display/small 30 */
  --text-headline-large: clamp(1.75rem, 1.5rem + 1vw, 2rem); /* M3/headline/large 32 */
  --text-headline-medium: clamp(1.5rem, 1.3rem + 0.8vw, 1.75rem); /* M3/headline/medium 28 */
  --text-headline-small: 1.5rem; /* M3/headline/small 24 */
  --text-title-large: 1.25rem; /* M3/title/large 20 */
  --text-title-medium: 1rem; /* M3/title/medium 16 */
  --text-title-small: 0.875rem; /* M3/title/small 14 */
  --text-body-large: 1rem; /* M3/body/large 16 */
  --text-body-medium: 0.875rem; /* M3/body/medium 14 */
  --text-body-small: 0.75rem; /* M3/body/small 12 */
  --text-label-large: 0.875rem; /* M3/label/large 14 */
  --text-label-medium: 0.75rem; /* M3/label/medium 12 */
  --text-label-small: 0.6875rem; /* M3/label/small 11 */
  --leading-tight: 1.2;
  --leading-normal: 1.4;
  --leading-relaxed: 1.6;

  /* ---- Radius (most-used corner radii in the file) ---- */
  --radius-xs: 4px; /* text fields */
  --radius-s: 8px; /* buttons, cards */
  --radius-m: 12px; /* panels, chart widget */
  --radius-l: 16px; /* sheets */
  --radius-full: 999px; /* avatar, chips */

  /* ---- Layout (page templates: lg 1512 with 1200 container, sm 390) ---- */
  --nav-width: 350px; /* desktop side navigation */
  --content-max: 1200px;
  --column-max: 800px; /* "wrapper" in desktop - main */
  --form-max: 600px; /* sign-in card */
  --tap-target: 44px;

  /* ---- Motion (no Smart Animate values in the file: prompt defaults) ---- */
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --duration-fast: 150ms;
  --duration-base: 250ms;
  --duration-page: 400ms;
`;

const out = `/*
 * AppFit V2 design tokens. GENERATED by scripts/tokens/build-tokens.mjs from AppFitV2.fig.
 * Edit the Figma variables (or the STATIC block in the script) and regenerate; don't hand-edit.
 *
 * Naming: Figma "theme appearance/<group>/<name>" -> --color-<name>; light on :root,
 * dark on [data-theme='dark']. Palette "indigo/indigo-100" -> --indigo-100.
 */

:root {
  color-scheme: light;

  /* ---- Theme colors (Figma: theme appearance / light) ---- */
${[...theme].map(([k, t]) => line(k, t.light, t.figma + (t.over?.includes('light') ? ' (a11y override)' : ''))).join('\n')}

  /* ---- Elevation (Figma effect styles) ---- */
  --shadow-1: 0 0 10px rgb(66 66 79 / 0.15); /* light/1 */
  --shadow-2: 0 2px 6px 2px rgb(0 0 0 / 0.15), 0 1px 2px rgb(0 0 0 / 0.3); /* M3/Elevation Light/2 */
  --scrim: rgb(3 3 21 / 0.48);

  /* ---- Spacing units (Figma: reference colors / units) ---- */
${sortUnits
  .map((u) => `--space-${u}`)
  .filter((k) => units.has(k))
  .map((k) => line(k, units.get(k).v + 'px', units.get(k).figma))
  .join('\n')}
  --space-3xl: 48px; /* page gutters (derived: 1.5 x xxl) */
  --space-4xl: 64px;
${STATIC}
  /* ---- Reference palette (Figma: reference colors) ---- */
${[...palette]
  .sort()
  .map(([k, p]) => line(k, p.v, p.figma))
  .join('\n')}
}

[data-theme='dark'] {
  color-scheme: dark;

  /* ---- Theme colors (Figma: theme appearance / dark) ---- */
${[...theme].map(([k, t]) => line(k, t.dark, t.figma + (t.over?.includes('dark') ? ' (a11y override)' : ''))).join('\n')}

  --shadow-1: 0 0 10px rgb(0 0 0 / 0.15); /* dark/1 */
  --shadow-2: 0 2px 6px 2px rgb(0 0 0 / 0.35), 0 1px 2px rgb(0 0 0 / 0.5);
  --scrim: rgb(0 0 0 / 0.6);
}
`;

fs.mkdirSync(root('src/styles'), { recursive: true });
fs.writeFileSync(root('src/styles/tokens.css'), out);
console.log(
  `tokens.css: ${theme.size} theme colors, ${palette.size} palette colors, ${units.size} spacing units`,
);
