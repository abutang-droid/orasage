/**
 * Runs after postcss-preset-env (rules are flat by then).
 * Tailwind v4 positions with the individual `translate` / `scale` / `rotate`
 * properties (Chrome 104); Chrome 83 ignores them, so `-translate-x-1/2`
 * centring and similar break. Emit a `transform` equivalent guarded by
 * `@supports not (translate: 0)` so modern engines never apply it twice.
 */

const TRANSFORM_PROPS = new Set(['translate', 'scale', 'rotate']);

function splitTopLevel(value) {
  const out = [];
  let depth = 0;
  let buf = '';
  for (const ch of value.trim()) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (/\s/.test(ch) && depth === 0) {
      if (buf) out.push(buf);
      buf = '';
    } else {
      buf += ch;
    }
  }
  if (buf) out.push(buf);
  return out;
}

function toTransform(prop, value) {
  if (value === 'none') return 'none';
  const parts = splitTopLevel(value);
  if (prop === 'translate') return `translate(${parts[0]}, ${parts[1] || 0})`;
  if (prop === 'scale') return `scale(${parts[0]}, ${parts[1] || parts[0]})`;
  if (parts.length === 1) return `rotate(${parts[0]})`;
  return null;
}

/** @type {import('postcss').PluginCreator<void>} */
function postcssChrome83Post() {
  return {
    postcssPlugin: 'orasage-postcss-chrome83-post',
    OnceExit(root, { AtRule }) {
      root.walkRules((rule) => {
        if (rule.parent && rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
        const transforms = [];
        rule.each((node) => {
          if (node.type !== 'decl' || !TRANSFORM_PROPS.has(node.prop)) return;
          const t = toTransform(node.prop, node.value);
          if (t) transforms.push({ value: t, important: node.important });
        });
        if (transforms.length === 0) return;
        const guard = new AtRule({ name: 'supports', params: 'not (translate: 0)' });
        const clone = rule.clone({ nodes: [] });
        clone.append({
          prop: 'transform',
          value: transforms.map((t) => t.value).join(' '),
          important: transforms.some((t) => t.important),
        });
        guard.append(clone);
        rule.after(guard);
      });
    },
  };
}
postcssChrome83Post.postcss = true;

module.exports = postcssChrome83Post;
