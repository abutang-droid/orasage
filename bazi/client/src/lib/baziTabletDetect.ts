/**
 * BaZi layout detection (Chrome 83–safe).
 *
 * Immersive 48/52 luopan + chrome strip is **native tablet shell only**.
 * Tablet *browsers* (incl. 1024×1280) must match PC: topnav + centered column.
 */

/** True inside the Android APK WebView shell. */
export function isNativeTabletShell(): boolean {
  if (typeof document === 'undefined') return false;
  const html = document.documentElement;
  return (
    html.hasAttribute('data-orasage-tablet-shell') ||
    html.classList.contains('orasage-native-shell')
  );
}

/**
 * Legacy MQ kept for tests / diagnostics — does **not** drive immersive on web.
 * Prefer `isNativeTabletShell()` for layout.
 */
export const BAZI_TABLET_MQ = [
  '(min-width:600px) and (min-height:600px) and (pointer:coarse)',
  '(min-width:600px) and (min-height:600px) and (any-pointer:coarse)',
  '(min-width:600px) and (max-width:1023.98px) and (min-height:600px)',
].join(', ');

/** @deprecated Web size heuristics no longer force immersive; shell-only. */
export function isBaziTabletLayoutSize(
  width = typeof window !== 'undefined' ? window.innerWidth : 0,
  height = typeof window !== 'undefined' ? window.innerHeight : 0,
): boolean {
  if (isNativeTabletShell()) return true;
  const w = Math.round(width || 0);
  const h = Math.round(height || 0);
  if (w < 600 || h < 600) return false;
  try {
    if (window.matchMedia(BAZI_TABLET_MQ).matches) return true;
  } catch {
    /* ignore */
  }
  return false;
}

/** Immersive / chrome-strip: APK shell only. Web tablet → false (PC layout). */
export function matchBaziTabletMq(): boolean {
  return isNativeTabletShell();
}

/** Explicit immersive gate used by hooks. */
export function shouldUseBaziTabletImmersive(): boolean {
  return isNativeTabletShell();
}
