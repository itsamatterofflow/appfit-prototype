# scripts/fig: offline reader for `AppFitV2.fig`

These scripts read the design file directly, with no Figma API calls, so inventory and token questions don't use up the MCP rate limit.

```bash
mkdir -p .fig-cache && unzip -o -q AppFitV2.fig -d .fig-cache
node scripts/fig/decode.mjs .fig-cache/canvas.fig .fig-cache/canvas.json   # kiwi binary -> JSON
node scripts/fig/vars.mjs                       # every variable, aliases resolved, per mode
node scripts/fig/outline.mjs 106:14653          # a frame's layer tree with instances, overrides and props resolved
```

- `decode.mjs`: unpacks the `fig-kiwi` container (deflate or zstd chunks) using the schema embedded in the file.
- `tree.mjs`: builds the parent/child tree, keyed by Figma node id (`session:local`).
- `expand.mjs`: resolves component instances: clones symbol children, applies overrides (matched by instance path + override key), component properties, and the derived layout Figma pre-computed.

Dev-only. Needs `kiwi-schema` and `fzstd` (dev dependencies). Output goes to `.fig-cache/`, which is gitignored.
