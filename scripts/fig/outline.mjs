import { byId } from './tree.mjs';
import { expand, outline } from './expand.mjs';
const [, , nid, max = '99', mode = 'all'] = process.argv;
const lines = outline(expand(byId.get(nid)), 0, +max);
console.log((mode === 'text' ? lines.filter((l) => l.includes('"')) : lines).join('\n'));
