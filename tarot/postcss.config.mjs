import chrome83 from '../shared/build/postcss-chrome83.cjs';

// Tarot does not run Tailwind; globals.css only pulls Tailwind's preflight via the raw
// `@import "tailwindcss"`. postcss-import inlines it (keeping its `layer()`) so the
// Chrome 83 pass can lower those layers instead of leaving them to css-loader.
export default {
  plugins: {
    'postcss-import': {},
    '../shared/build/postcss-chrome83.cjs': {},
    'postcss-preset-env': chrome83.presetEnvOptions,
    '../shared/build/postcss-chrome83-post.cjs': {},
  },
};
