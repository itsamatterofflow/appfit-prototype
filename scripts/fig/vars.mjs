// Resolve every Figma variable (following aliases) into per-mode values.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { msg, id } from './tree.mjs';
const sets = new Map(),
  setByKey = new Map(),
  vars = new Map(),
  varByKey = new Map(),
  modeName = new Map();
for (const n of msg.nodeChanges) {
  if (n.type === 'VARIABLE_SET') {
    sets.set(n.id, n);
    if (n.key) setByKey.set(n.key, n);
    for (const m of n.variableSetModes || []) modeName.set(id(m.id), m.name);
  }
  if (n.type === 'VARIABLE') {
    vars.set(n.id, n);
    if (n.key) varByKey.set(n.key, n);
  }
}
const ref = (r, byG, byK) =>
  r?.guid ? byG.get(id(r.guid)) : r?.assetRef ? byK.get(r.assetRef.key) : undefined;
const hex = (c) =>
  '#' +
  ['r', 'g', 'b']
    .map((k) =>
      Math.round(c[k] * 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('') +
  (c.a < 1
    ? Math.round(c.a * 255)
        .toString(16)
        .padStart(2, '0')
    : '');
function valueOf(v, modeHint, depth = 0) {
  const entries = v.variableDataValues?.entries || [];
  const e = entries.find((x) => modeName.get(id(x.modeID)) === modeHint) || entries[0];
  if (!e) return null;
  const d = e.variableData;
  if (d.dataType === 'ALIAS') {
    const t = ref(d.value.alias, vars, varByKey);
    return t && depth < 10 ? { alias: t.name, ...valueOf(t, modeHint, depth + 1) } : { alias: '?' };
  }
  const val = d.value;
  return {
    v: val.colorValue ? hex(val.colorValue) : (val.floatValue ?? val.textValue ?? val.boolValue),
  };
}
const out = [];
for (const v of vars.values()) {
  const set = ref(v.variableSetID, sets, setByKey);
  const modes = (set?.variableSetModes || []).map((m) => m.name);
  const row = {
    set: set?.name,
    setId: set?.id,
    name: v.name,
    id: v.id,
    type: v.variableResolvedType,
    values: {},
  };
  for (const m of modes.length ? modes : ['?']) row.values[m] = valueOf(v, m);
  out.push(row);
}
fs.writeFileSync(
  fileURLToPath(new URL('../../.fig-cache/variables.json', import.meta.url)),
  JSON.stringify(out, null, 1),
);
for (const r of out)
  console.log(
    `[${r.set}] ${r.name} ${r.type} :: ` +
      Object.entries(r.values)
        .map(([m, x]) => `${m}=${x?.v}${x?.alias ? '(' + x.alias + ')' : ''}`)
        .join('  '),
  );
