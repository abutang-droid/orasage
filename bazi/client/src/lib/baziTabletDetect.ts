/**
 * BaZi tablet / web-tablet homepage layout detection (Chrome 83–safe).
 *
 * Covers:
 * - Touch tablets (pointer:coarse) with short side ≥600
 * - Narrow tablets / resized windows ≤1023px wide
 * - Common web tablet viewports (768–1366 × ≥700) e.g. 1024×1280
 *
 * Excludes large desktops (long side >1600) unless coarse pointer.
 */
export const BAZI_TABLET_MQ = [
  '(min-width:600px) and (min-height:600px) and (pointer:coarse)',
  '(min-width:600px) and (min-height:600px) and (any-pointer:coarse)',
  '(min-width:600px) and (max-width:1023.98px) and (min-height:600px)',
  '(min-width:768px) and (max-width:1366px) and (min-height:700px)',
].join(', ');

/** Runtime size heuristic aligned with BAZI_TABLET_MQ (for engine.js / SSR-less checks). */
export function isBaziTabletLayoutSize(
  width = typeof window !== 'undefined' ? window.innerWidth : 0,
  height = typeof window !== 'undefined' ? window.innerHeight : 0,
): boolean {
  const w = Math.round(width || 0);
  const h = Math.round(height || 0);
  if (w < 600 || h < 600) return false;
  const shortSide = Math.min(w, h);
  const longSide = Math.max(w, h);
  if (shortSide < 600) return false;
  try {
    if (window.matchMedia('(pointer:coarse)').matches && shortSide >= 600) return true;
    if (window.matchMedia('(any-pointer:coarse)').matches && shortSide >= 600) return true;
  } catch {
    /* ignore */
  }
  if (w <= 1023 && h >= 600) return true;
  if (w >= 768 && w <= 1366 && h >= 700) return true;
  if (h >= 768 && h <= 1366 && w >= 700 && longSide <= 1600) return true;
  return false;
}

export function matchBaziTabletMq(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    if (window.matchMedia(BAZI_TABLET_MQ).matches) return true;
    return isBaziTabletLayoutSize();
  } catch {
    return isBaziTabletLayoutSize();
  }
}
