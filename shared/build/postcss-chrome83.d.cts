declare const postcssChrome83: {
  (): { postcssPlugin: string };
  postcss: true;
  // Shape of postcss-preset-env's pluginOptions; kept loose so each app's own postcss copy type-checks.
  presetEnvOptions: any;
};
export = postcssChrome83;
