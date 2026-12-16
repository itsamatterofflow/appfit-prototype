// Load decoded canvas JSON and build a node tree keyed by "session:local" ids.
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
const S = fileURLToPath(new URL('../../.fig-cache', import.meta.url));
export const msg = JSON.parse(fs.readFileSync(`${S}/canvas.json`, 'utf8'));
export const id = (g) => g && `${g.sessionID}:${g.localID}`;
export const byId = new Map();
for (const n of msg.nodeChanges) {
  n.id = id(n.guid);
  n.children = [];
  byId.set(n.id, n);
}
for (const n of msg.nodeChanges) {
  const p = n.parentIndex && byId.get(id(n.parentIndex.guid));
  if (p) {
    p.children.push(n);
    n.parent = p;
  }
}
for (const n of byId.values())
  n.children.sort((a, b) => (a.parentIndex.position < b.parentIndex.position ? -1 : 1));
export const root = [...byId.values()].find((n) => n.type === 'DOCUMENT');
export const size = (n) => (n.size ? `${Math.round(n.size.x)}x${Math.round(n.size.y)}` : '');
export function print(n, depth, max, out = [], pad = '') {
  if (n.visible === false) return out;
  out.push(
    `${pad}${n.type} ${n.id} "${n.name}" ${size(n)}${n.type === 'TEXT' ? ' :: ' + (n.textData?.characters || '').slice(0, 80).replace(/\n/g, ' ') : ''}`,
  );
  if (depth < max) for (const c of n.children) print(c, depth + 1, max, out, pad + '  ');
  return out;
}
