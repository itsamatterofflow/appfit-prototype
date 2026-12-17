// Builds the AppFit V2 design system page into public/design-system/index.html.
// Vite copies public/ into dist, so GitHub Pages serves it at /appfit-prototype/design-system/.
// Run: npm run ds:build (after editing template.html or icons.json).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// Logos come from the prototype's own brand assets, so they never drift from the app.
const cleanSvg = (s) =>
  s
    .replace(/\s(id|width|height|style|preserveAspectRatio|overflow)="[^"]*"/g, '')
    .replace(/\s+/g, ' ')
    .trim();

const icons = JSON.parse(read('design-system/icons.json'));
const svg = (name) => {
  const [w, h, d] = icons[name];
  return `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false"><path d="${d}"/></svg>`;
};
const toolbarIcons = {
  SEARCHICON: 'magnifying-glass',
  EXTICON: 'arrow-up-right-from-square',
  MENUICON: 'bars',
  BGICON: 'fill-drip',
  THEMEICON: 'moon',
  LINKICON: 'link',
};

let html = read('design-system/template.html');
for (const [key, name] of Object.entries(toolbarIcons))
  html = html.replaceAll(`__${key}__`, svg(name));
html = html
  .replaceAll(
    '__FONT__',
    fs.readFileSync(path.join(here, 'dm-sans-latin-wght-normal.woff2')).toString('base64'),
  )
  .replaceAll('__ICONS__', JSON.stringify(icons))
  .replaceAll('__LOGOMARK__', cleanSvg(read('src/assets/brand/logomark.svg')))
  .replaceAll('__WORDMARK__', cleanSvg(read('src/assets/brand/wordmark.svg')));

const left = (html.match(/__[A-Z]+__/g) || []).filter((m) => m !== '__TWO__');
if (left.length) throw new Error(`Unfilled placeholders: ${left.join(', ')}`);
if (html.includes('\u2014')) throw new Error('Em dash found. Use a period, comma or colon.');

const out = path.join(root, 'public/design-system/index.html');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
console.log(`Built ${path.relative(root, out)} (${Math.round(html.length / 1024)} KB)`);
