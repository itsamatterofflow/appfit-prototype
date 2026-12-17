# AppFit V2 design system page

A Storybook-style reference for the AppFit V2 tokens and components: foundations, 11 components with live controls and every state, patterns, and accessibility notes. It's one self-contained HTML file with no dependencies.

**Live:** https://itsamatterofflow.github.io/appfit-prototype/design-system/

## Files

- `template.html` is the source. Tokens, component markup and docs copy all live here.
- `icons.json` holds the Font Awesome Free icon paths the page uses.
- `dm-sans-latin-wght-normal.woff2` is DM Sans, built into the page so it needs no network.
- `build.mjs` fills in the font, icons and the logos from `src/assets/brand/`, then writes `public/design-system/index.html`.

## Update it

1. Edit `template.html`.
2. Run `npm run ds:build`.
3. Commit both the template and `public/design-system/index.html`. Vite copies `public/` into the build, so the next deploy picks it up.

The component styles mirror the CSS in `src/components/`. When a component changes there, update its block in the template too.
