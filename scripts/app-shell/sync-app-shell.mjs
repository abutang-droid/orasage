#!/usr/bin/env node
/**
 * Sync shared App Shell into vendored copies across all apps.
 *
 * Authority: shared/app-shell/
 *
 * Usage:
 *   node scripts/app-shell/sync-app-shell.mjs        # write copies
 *   node scripts/app-shell/sync-app-shell.mjs check  # exit 1 if drift
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const SOURCE_DIR = path.join(ROOT, 'shared/app-shell');

const TS_FILES = [
  'AppShell.tsx',
  'AppBrandMark.tsx',
  'OrasageAuthChip.tsx',
  'SiteTopNav.tsx',
  'LocaleSwitcher.tsx',
  'PortalFooter.tsx',
  'Disclaimer.tsx',
  'disclaimer-copy.ts',
  'locale-cookie.ts',
  'BottomNav.tsx',
  'ResultExitLinks.tsx',
  'config.ts',
  'labels.ts',
  'primary-nav.ts',
  'top-nav-html.ts',
  'tablet-rail-html.ts',
  'legacy-builtins.ts',
  'legacy-flex-gap.ts',
  'pc-nav.ts',
  'PcNavBoot.tsx',
  'index.ts',
];

const TARGETS = [
  { dir: 'main/src/lib/orasage-app-shell', files: TS_FILES },
  { dir: 'shop/src/lib/orasage-app-shell', files: TS_FILES },
  { dir: 'admin/src/lib/orasage-app-shell', files: TS_FILES },
  { dir: 'cms/src/lib/orasage-app-shell', files: TS_FILES },
  { dir: 'bazi/client/src/lib/orasage-app-shell', files: TS_FILES },
  { dir: 'ziwei/lib/orasage-app-shell', files: TS_FILES },
  { dir: 'tarot/src/lib/orasage-app-shell', files: TS_FILES },
  {
    dir: 'auth-service/public/assets',
    files: [],
    cssOnly: 'app-shell.css',
  },
];

function read(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath, 'utf8');
}

function syncOne(sourceRel, destPath) {
  const sourcePath = path.join(SOURCE_DIR, sourceRel);
  const source = read(sourcePath);
  if (source === null) {
    console.error(`[app-shell] missing source: ${sourceRel}`);
    process.exit(1);
  }
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, source.endsWith('\n') ? source : `${source}\n`, 'utf8');
}

export function syncAppShell({ quiet = false } = {}) {
  for (const target of TARGETS) {
    if (target.cssOnly) {
      const dest = path.join(ROOT, target.dir, target.cssOnly);
      syncOne('app-shell.css', dest);
      if (!quiet) console.log(`[app-shell] synced app-shell.css → ${path.relative(ROOT, dest)}`);
      continue;
    }
    for (const file of [...target.files, 'app-shell.css']) {
      const dest = path.join(ROOT, target.dir, file);
      syncOne(file, dest);
      if (!quiet) console.log(`[app-shell] synced ${file} → ${path.relative(ROOT, dest)}`);
    }
  }
  assertMobileNavPanelOpaque();
}

function assertMobileNavPanelOpaque() {
  const css = read(path.join(SOURCE_DIR, 'app-shell.css')) || '';
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const block = stripped.match(/\.orasage-site-mobile-nav-panel\s*\{[^}]*\}/);
  if (!block) {
    console.error('[app-shell] missing .orasage-site-mobile-nav-panel');
    process.exit(1);
  }
  if (!/background:\s*#ffffff/.test(block[0]) || !/var\(--shell-menu-bg/.test(block[0])) {
    console.error(
      '[app-shell] mobile nav panel must declare opaque #ffffff then var(--shell-menu-bg) — otherwise the portal Header menu is transparent text',
    );
    process.exit(1);
  }

  if (!css.includes('.orasage-tablet-rail') || !/display:\s*none\s*!important/.test(css)) {
    console.error('[app-shell] left tablet rail must stay permanently display:none !important');
    process.exit(1);
  }
  if (/@media[^{]*\{[^}]*\.orasage-tablet-rail[^}]*display:\s*flex/s.test(stripped)) {
    console.error('[app-shell] left tablet rail must not be re-enabled with display:flex in any media query');
    process.exit(1);
  }
  if (!css.includes('min-width: 768px') || !css.includes('min-height: 600px')) {
    console.error('[app-shell] desktop/tablet top nav breakpoint (≥768 or short-side ≥600) missing');
    process.exit(1);
  }
  if (!css.includes('data-orasage-pc-nav')) {
    console.error('[app-shell] data-orasage-pc-nav PC topnav override missing');
    process.exit(1);
  }
  const pcNav = read(path.join(SOURCE_DIR, 'pc-nav.ts')) || '';
  if (!pcNav.includes('applyPcNavMode') || !pcNav.includes('LEGACY_FLEX_GAP_SCRIPT') || !pcNav.includes('LEGACY_BUILTINS_SCRIPT')) {
    console.error('[app-shell] pc-nav.ts must export applyPcNavMode and prepend the Chrome 83 flex-gap polyfill');
    process.exit(1);
  }

  const nav = read(path.join(SOURCE_DIR, 'SiteTopNav.tsx')) || '';
  const html = read(path.join(SOURCE_DIR, 'top-nav-html.ts')) || '';
  const authHtml = read(path.join(ROOT, 'auth-service/src/lib/top-nav-html.ts')) || '';
  if (nav.includes('orasage-tablet-rail') || nav.includes('TabletRail')) {
    console.error('[app-shell] SiteTopNav must not mount the retired left tablet rail');
    process.exit(1);
  }
  for (const [name, source] of [
    ['top-nav-html.ts', html],
    ['auth-service/src/lib/top-nav-html.ts', authHtml],
  ]) {
    if (source.includes('tabletRailHtml') || source.includes('orasage-tablet-rail')) {
      console.error(`[app-shell] ${name} must not inject the retired left tablet rail`);
      process.exit(1);
    }
  }
}

export function checkAppShell() {
  const drift = [];
  for (const target of TARGETS) {
    if (target.cssOnly) {
      const source = read(path.join(SOURCE_DIR, 'app-shell.css'));
      const dest = read(path.join(ROOT, target.dir, target.cssOnly));
      if (source !== dest) drift.push(path.join(target.dir, target.cssOnly));
      continue;
    }
    for (const file of [...target.files, 'app-shell.css']) {
      const source = read(path.join(SOURCE_DIR, file));
      const dest = read(path.join(ROOT, target.dir, file));
      if (source !== dest) drift.push(path.join(target.dir, file));
    }
  }
  if (drift.length === 0) {
    console.log('[app-shell] check ok — all copies match shared/app-shell');
    assertMobileNavPanelOpaque();
    return;
  }
  console.error('[app-shell] drift detected:');
  for (const file of drift) console.error(`  - ${file}`);
  console.error('[app-shell] run: npm run app-shell:sync');
  process.exit(1);
}

const mode = process.argv[2];
if (mode === 'check') {
  checkAppShell();
} else if (mode === 'sync' || !mode) {
  syncAppShell();
} else {
  console.error(`[app-shell] unknown mode: ${mode} (use sync | check)`);
  process.exit(1);
}
