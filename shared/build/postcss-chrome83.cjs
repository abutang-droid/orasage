/**
 * Lower Tailwind v4 output for Chrome 83 (Android 11 ZC-356 tablet browser / WebView).
 *
 * Chrome 83 drops whole rule blocks it cannot parse, so without this the tablet
 * renders an unstyled page: every utility lives in `@layer` (Chrome 99+).
 * Layered rules and `:is()`/`:where()` (Chrome 88) are not rewritten in place,
 * since flattening layers into specificity changes the cascade against other
 * stylesheets. Instead a lowered copy is added behind `@supports not
 * selector(:where(a))`, which only Chrome 83–87 match. Also handled:
 *   - `inset` shorthand (Chrome 87) → top/right/bottom/left
 *   - the `@supports` guard around Tailwind's `--tw-*` initial values, which
 *     only matches Safari/Firefox; Chrome 83 has no `@property` either
 *   - selector lists mixing in pseudos Chrome 83 rejects (e.g. preflight's
 *     `::file-selector-button`), which would void the whole list
 *   - `dvh`/`svh`/`lvh` units (Chrome 108) → preceding `vh` fallback
 *   - `calc(infinity * 1px)` (Tailwind's `rounded-full`, Chrome 106) → 9999px
 *   - Tailwind's `color-mix()` fallback, which drops the alpha and paints the
 *     solid colour; replaced by an rgba() when the colour is a static hex
 * Run it after `@tailwindcss/postcss` and before `postcss-preset-env`;
 * `postcss-chrome83-post.cjs` runs last.
 * `aspect-ratio` (Chrome 88) needs per-component `@supports not (aspect-ratio: 1/1)` fallbacks.
 * Flex `gap` (Chrome 84) cannot be lowered in CSS; see shared/app-shell/legacy-flex-gap.ts.
 */

const TW_PROPERTY_FALLBACK = /margin-trim/;
const UNSUPPORTED_PSEUDO =
  /::file-selector-button|::marker|:focus-visible|:has\(|::-moz-|:-moz-|:user-(?:valid|invalid)|:popover-open|::details-content|:open\b/;
const STATIC_COLOR_MIX =
  /color-mix\(\s*in srgb\s*,\s*(?:var\(\s*--[\w-]+\s*,\s*(#[0-9a-f]{3,8})\s*\)|(#[0-9a-f]{3,8}))\s+(\d+(?:\.\d+)?)%\s*,\s*transparent\s*\)/gi;

function splitBox(value) {
  const parts = value.trim().split(/\s+/);
  const [t, r = t, b = t, l = r] = parts;
  return { top: t, right: r, bottom: b, left: l };
}

function splitSelectorList(selector) {
  const out = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (ch === '\\') i++;
    else if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (ch === ',' && depth === 0) {
      out.push(selector.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(selector.slice(start).trim());
  return out.filter(Boolean);
}

/** `A :is(x, y z) B` → [`A x B`, `A y z B`] for a top-level :is (Chrome 88); null when none / too many. */
function expandIs(selector, budget = 64) {
  let depth = 0;
  for (let i = 0; i < selector.length; i++) {
    const ch = selector[i];
    if (ch === '\\') { i++; continue; }
    if (depth === 0 && selector.startsWith(':is(', i)) {
      let d = 0;
      let end = -1;
      for (let j = i + 3; j < selector.length; j++) {
        if (selector[j] === '\\') { j++; continue; }
        if (selector[j] === '(') d++;
        else if (selector[j] === ')' && --d === 0) { end = j; break; }
      }
      if (end < 0) return null;
      const head = selector.slice(0, i);
      const tail = selector.slice(end + 1);
      const parts = splitSelectorList(selector.slice(i + 4, end));
      // `.a:is(.b .c)` would glue `.a.b .c`; only expand where :is starts a compound.
      if (head && !/[\s>+~]$/.test(head) && parts.some((p) => /[\s>+~]/.test(p))) return null;
      const out = [];
      for (const p of parts) {
        const next = expandIs(head + p + tail, budget);
        if (next === null) out.push(head + p + tail);
        else out.push(...next);
        if (out.length > budget) return null;
      }
      return out;
    }
    if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
  }
  return null;
}

function hexToRgb(hex) {
  let h = hex.slice(1);
  if (h.length === 3 || h.length === 4) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h.slice(0, 6), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** color-mix(in srgb, <hex> N%, transparent) → rgba(); null if any color-mix stays dynamic. */
function staticColorMixFallback(value) {
  const replaced = value.replace(STATIC_COLOR_MIX, (_, varHex, hex, pct) => {
    const [r, g, b] = hexToRgb(varHex || hex);
    return `rgba(${r}, ${g}, ${b}, ${Number(pct) / 100})`;
  });
  return /color-mix\(/i.test(replaced) ? null : replaced;
}

const LEGACY_GUARD = 'not selector(:where(a))';

function hasAncestor(node, test) {
  for (let p = node.parent; p; p = p.parent) if (test(p)) return true;
  return false;
}
const isLegacyGuard = (n) => n.type === 'atrule' && n.name === 'supports' && n.params === LEGACY_GUARD;
const isLayer = (n) => n.type === 'atrule' && n.name === 'layer';
const isKeyframes = (n) => n.type === 'atrule' && /keyframes$/.test(n.name);

function lowerSelector(selector) {
  const s = selector.replace(/:where\(/g, ':is(');
  if (!s.includes(':is(')) return s;
  const out = [];
  for (const part of splitSelectorList(s)) out.push(...(expandIs(part) || [part]));
  return [...new Set(out)].join(', ');
}

/**
 * Copy every layered rule, in layer order and without layers, into one
 * `@supports not selector(:where(a))` block at the first layer's position.
 * Only Chrome 83–87 match that guard (selector() shipped in 83, :where in 88),
 * so modern engines keep the untouched `@layer` cascade. Unlayered rules after
 * the copy still win ties, matching layers' "unlayered beats layered" order.
 */
function flattenLayersForLegacy(root, AtRule) {
  const order = [];
  const groups = new Map();
  let firstTop = null;
  root.walkAtRules('layer', (at) => {
    if (hasAncestor(at, isLayer)) return;
    let top = at;
    while (top.parent && top.parent.type !== 'root') top = top.parent;
    if (!firstTop) firstTop = top;
    const names = at.nodes
      ? [at.params.trim() || `__anonymous_${order.length}`]
      : at.params.split(',').map((n) => n.trim()).filter(Boolean);
    for (const n of names) if (!order.includes(n)) order.push(n);
    if (!at.nodes || at.nodes.length === 0) return;
    const copy = at.clone();
    copy.walkAtRules('layer', (inner) => {
      if (inner.nodes) inner.replaceWith(inner.nodes);
      else inner.remove();
    });
    let wrapped = copy.nodes.slice();
    for (let p = at.parent; p && p.type !== 'root'; p = p.parent) {
      const w = p.clone({ nodes: [] });
      w.append(wrapped);
      wrapped = [w];
    }
    if (!groups.has(names[0])) groups.set(names[0], []);
    groups.get(names[0]).push(...wrapped);
  });
  if (!firstTop || groups.size === 0) return;
  const guard = new AtRule({ name: 'supports', params: LEGACY_GUARD });
  for (const n of order) if (groups.has(n)) guard.append(groups.get(n));
  let anchor = firstTop;
  root.each((n) => {
    if (n.type === 'atrule' && (n.name === 'import' || n.name === 'charset') && n.parent.index(n) > n.parent.index(anchor)) {
      anchor = n;
    }
  });
  if (anchor === firstTop) firstTop.before(guard);
  else anchor.after(guard);
}

/** @type {import('postcss').PluginCreator<void>} */
function postcssChrome83() {
  return {
    postcssPlugin: 'orasage-postcss-chrome83',
    Once(root, { AtRule }) {
      root.walkAtRules('supports', (rule) => {
        if (TW_PROPERTY_FALLBACK.test(rule.params)) {
          rule.params = `(${rule.params}) or (${LEGACY_GUARD})`;
        }
      });

      flattenLayersForLegacy(root, AtRule);

      root.walkRules((rule) => {
        if (hasAncestor(rule, isKeyframes)) return;
        if (/:(?:where|is)\(/.test(rule.selector)) {
          const lowered = lowerSelector(rule.selector);
          if (hasAncestor(rule, isLegacyGuard)) {
            rule.selector = lowered;
          } else if (!hasAncestor(rule, isLayer) && lowered !== rule.selector) {
            const guard = new AtRule({ name: 'supports', params: LEGACY_GUARD });
            guard.append(rule.clone({ selector: lowered }));
            rule.after(guard);
          }
        }
        const selectors = splitSelectorList(rule.selector);
        if (selectors.length < 2) return;
        const risky = selectors.filter((s) => UNSUPPORTED_PSEUDO.test(s));
        if (risky.length === 0 || risky.length === selectors.length) return;
        rule.cloneAfter({ selector: risky.join(', ') });
        rule.selector = selectors.filter((s) => !UNSUPPORTED_PSEUDO.test(s)).join(', ');
      });

      root.walkDecls('inset', (decl) => {
        const box = splitBox(decl.value);
        for (const side of ['top', 'right', 'bottom', 'left']) {
          decl.cloneBefore({ prop: side, value: box[side] });
        }
      });

      root.walkDecls((decl) => {
        if (/\d[dsl]v[hw]\b/.test(decl.value) && !decl.prop.startsWith('--')) {
          const prev = decl.prev();
          if (!(prev && prev.type === 'decl' && prev.prop === decl.prop)) {
            decl.cloneBefore({ value: decl.value.replace(/(\d)[dsl](v[hw])\b/g, '$1$2') });
          }
        }
        if (decl.value.includes('infinity')) {
          decl.value = decl.value.replace(/calc\(\s*infinity\s*\*\s*1px\s*\)/g, '9999px');
        }
        if (!/color-mix\(/i.test(decl.value)) return;
        const fallback = staticColorMixFallback(decl.value);
        if (!fallback) return;
        const isGuard = (n) => n && n.type === 'atrule' && n.name === 'supports' && /color-mix/.test(n.params);
        const parent = decl.parent;

        // Flattened: `.x{background:var(--c)} @supports(color-mix){ .x{background:color-mix(…)} }`
        if (parent.type === 'rule' && isGuard(parent.parent)) {
          for (let sib = parent.parent.prev(); sib; sib = sib.prev()) {
            if (sib.type !== 'rule' || sib.selector !== parent.selector) continue;
            let target = null;
            sib.each((n) => { if (n.type === 'decl' && n.prop === decl.prop) target = n; });
            if (target) { target.value = fallback; return; }
          }
          return;
        }

        // Nested: `.x{ background:var(--c); @supports(color-mix){ background:color-mix(…) } }`
        const anchor = isGuard(parent) ? parent : decl;
        let prev = anchor.prev();
        while (prev && prev.type === 'comment') prev = prev.prev();
        if (prev && prev.type === 'decl' && prev.prop === decl.prop) {
          prev.value = fallback;
        } else if (anchor.parent && anchor.parent.type === 'rule') {
          anchor.before(decl.clone({ value: fallback }));
        }
      });
    },
  };
}
postcssChrome83.postcss = true;

/** Options shared by every app's postcss.config.mjs. */
postcssChrome83.presetEnvOptions = {
  browsers: 'chrome >= 83',
  stage: false,
  preserve: true,
  autoprefixer: false,
  features: {
    // Layers and :is/:where are lowered by this plugin behind LEGACY_GUARD only.
    'cascade-layers': false,
    'is-pseudo-class': false,
    'nesting-rules': true,
    'media-query-ranges': true,
    'color-mix': true,
    'logical-properties-and-values': { inlineDirection: 'left-to-right', blockDirection: 'top-to-bottom' },
  },
};

module.exports = postcssChrome83;
