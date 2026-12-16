// Expand a Figma node into a "virtual" tree with component instances resolved:
// symbol children cloned, overrides + component props + derived layout applied.
import { byId, id, msg } from './tree.mjs';

const keyOf = (n) => (n.overrideKey ? id(n.overrideKey) : n.id);
const pathKey = (guids) => guids.map(id).join('/');

// Index each instance's overrides / derived data by relative guid path.
function scopeFor(inst, effective) {
  const overrides = new Map();
  for (const o of effective.symbolData?.symbolOverrides || []) {
    const k = pathKey(o.guidPath?.guids || []);
    if (!overrides.has(k)) overrides.set(k, []);
    overrides.get(k).push(o);
  }
  const derived = new Map();
  for (const d of inst.derivedSymbolData || []) derived.set(pathKey(d.guidPath?.guids || []), d);
  const props = new Map();
  for (const a of effective.componentPropAssignments || []) props.set(id(a.defID), a.value);
  return { overrides, derived, props, rel: [] };
}

const OMIT = new Set(['guidPath', 'children', 'parent']);
function merge(base, extra) {
  if (!extra) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(extra)) if (!OMIT.has(k)) out[k] = v;
  return out;
}

/** Build the effective node for `src` given the active instance scopes (outermost first). */
function effectiveNode(src, scopes, isRoot) {
  let eff = { ...src };
  if (!isRoot) {
    // Overrides: apply innermost first so outer instances win.
    for (let i = scopes.length - 1; i >= 0; i--) {
      const s = scopes[i];
      for (const o of s.overrides.get(s.rel.join('/')) || []) eff = merge(eff, o);
    }
    // Derived layout: outermost scope that knows this path is the final computed result.
    for (const s of scopes) {
      const d = s.derived.get(s.rel.join('/'));
      if (d) {
        eff = merge(eff, d);
        eff.derivedFromScope = true;
        break;
      }
    }
  }
  // Component property references (text, visibility, instance swap).
  for (const ref of eff.componentPropRefs || []) {
    if (ref.isDeleted) continue;
    let val;
    for (let i = scopes.length - 1; i >= 0 && val === undefined; i--)
      val = scopes[i].props.get(id(ref.defID));
    if (val === undefined) continue;
    if (ref.componentPropNodeField === 'TEXT_DATA' && val.textValue) {
      eff.textData = val.textValue;
      eff.textOverriddenByProp = true;
    }
    if (ref.componentPropNodeField === 'VISIBLE' && val.boolValue !== undefined)
      eff.visible = val.boolValue;
    if (ref.componentPropNodeField === 'OVERRIDDEN_SYMBOL_ID' && val.guidValue)
      eff.overriddenSymbolID = val.guidValue;
  }
  return eff;
}

export function expand(src, scopes = [], isRoot = true, depth = 0) {
  const eff = effectiveNode(src, scopes, isRoot);
  const v = { src, eff, children: [] };
  if (depth > 40) return v;
  if (src.type === 'INSTANCE') {
    const symId = eff.overriddenSymbolID
      ? id(eff.overriddenSymbolID)
      : id(eff.symbolData?.symbolID);
    const sym = byId.get(symId);
    if (!sym) {
      v.missingSymbol = symId;
      return v;
    }
    v.symbol = sym;
    // A swapped symbol's own overrides/assignments don't apply; the instance's still do.
    const scope = scopeFor(src, eff);
    for (const c of sym.children) {
      // Override paths list only the *instances* between the owning instance and the target,
      // then the target's own key. Outer scopes: keep this instance's key, append the child.
      const next = scopes.map((s) => ({ ...s, rel: [...s.rel, keyOf(c)] }));
      next.push({ ...scope, rel: [keyOf(c)] });
      v.children.push(expand(c, next, false, depth + 1));
    }
  } else {
    for (const c of src.children) {
      // Plain frames don't appear in override paths: replace the last key with the child's.
      const next = scopes.map((s) => ({ ...s, rel: [...s.rel.slice(0, -1), keyOf(c)] }));
      v.children.push(expand(c, next, false, depth + 1));
    }
  }
  return v;
}

/** Text outline of an expanded tree: one line per visible node, text content inline. */
export function outline(v, depth = 0, maxDepth = 99, out = []) {
  const e = v.eff;
  if (e.visible === false) return out;
  const sz = e.size ? `${Math.round(e.size.x)}x${Math.round(e.size.y)}` : '';
  const txt = e.type === 'TEXT' ? ` "${(e.textData?.characters || '').replace(/\n/g, '⏎')}"` : '';
  const sym = v.symbol ? ` ⟶ ${v.symbol.name}` : '';
  out.push(`${'  '.repeat(depth)}${e.type[0]} ${e.name}${sym} ${sz}${txt}`);
  if (depth < maxDepth) for (const c of v.children) outline(c, depth + 1, maxDepth, out);
  return out;
}

export { msg };
