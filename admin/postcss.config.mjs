import chrome83 from '../shared/build/postcss-chrome83.cjs';

export default {
  plugins: {
    '@tailwindcss/postcss': {},
    '../shared/build/postcss-chrome83.cjs': {},
    'postcss-preset-env': chrome83.presetEnvOptions,
    '../shared/build/postcss-chrome83-post.cjs': {},
  },
};
