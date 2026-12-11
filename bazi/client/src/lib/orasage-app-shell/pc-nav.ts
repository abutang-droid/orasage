/**
 * Force PC chrome on tablet *browsers* when CSS width alone would keep the phone UI.
 *
 * Many Android tablets report ~600–767 CSS px with a mobile UA.
 * Native APK shell stays immersive and must not get this attribute.
 *
 * Do NOT rewrite meta viewport to width=1024: that lays out at 1024 while the
 * visual viewport stays ~device-width (~700), clipping the right edge of SPA
 * pages (bazi). Rely on `data-orasage-pc-nav` + CSS MQ instead.
 */

import { LEGACY_BUILTINS_SCRIPT } from './legacy-builtins';
import { LEGACY_FLEX_GAP_SCRIPT } from './legacy-flex-gap';

export const PC_NAV_ATTR = 'data-orasage-pc-nav';

function isNativeShell(): boolean {
  if (typeof document === 'undefined') return false;
  const html = document.documentElement;
  return (
    html.hasAttribute('data-orasage-tablet-shell') ||
    html.classList.contains('orasage-native-shell')
  );
}

/** Clear legacy width=1024 rewrite from older boot scripts. */
function clearLegacyViewportRewrite(): void {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector('meta[name="viewport"]');
  if (!meta || !meta.getAttribute('data-orasage-pc-viewport')) return;
  meta.removeAttribute('data-orasage-pc-viewport');
  const current = meta.getAttribute('content') || '';
  if (/width\s*=\s*1024/i.test(current)) {
    meta.setAttribute(
      'content',
      'width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover',
    );
  }
}

/** Tablet-class screen even if the layout viewport is phone-narrow. */
export function isTabletLikeScreen(): boolean {
  if (typeof window === 'undefined') return false;
  const sw = Math.round(window.screen?.width || 0);
  const sh = Math.round(window.screen?.height || 0);
  const short = Math.min(sw, sh);
  const long = Math.max(sw, sh);
  if (short >= 600 && long >= 900) return true;
  try {
    if (window.matchMedia('(min-width: 600px) and (min-height: 600px)').matches) return true;
    if (window.matchMedia('(min-width: 768px)').matches) return true;
  } catch {
    /* ignore */
  }
  const iw = Math.round(window.innerWidth || 0);
  const ih = Math.round(window.innerHeight || 0);
  return Math.min(iw, ih) >= 600 && Math.max(iw, ih) >= 900;
}

export function shouldUsePcNav(): boolean {
  if (typeof window === 'undefined') return false;
  if (isNativeShell()) return false;
  return isTabletLikeScreen() || Math.round(window.innerWidth || 0) >= 768;
}

/**
 * Mark html for PC chrome + content unlock. Safe to call repeatedly.
 * Never rewrites viewport width (see clearLegacyViewportRewrite).
 */
export function applyPcNavMode(): boolean {
  if (typeof document === 'undefined') return false;
  const html = document.documentElement;
  clearLegacyViewportRewrite();
  if (isNativeShell()) {
    html.removeAttribute(PC_NAV_ATTR);
    return false;
  }
  const on = shouldUsePcNav();
  if (on) {
    html.setAttribute(PC_NAV_ATTR, '1');
  } else {
    html.removeAttribute(PC_NAV_ATTR);
  }
  return on;
}

/**
 * Inline boot snippet for <head> (FOUC). Keep in sync with applyPcNavMode.
 * Also carries the Chrome 83 built-in and flex-gap polyfills, which must run in the APK shell too.
 */
export const PC_NAV_BOOT_SCRIPT = LEGACY_BUILTINS_SCRIPT + LEGACY_FLEX_GAP_SCRIPT + `(function(){try{var h=document.documentElement;if(h.hasAttribute("data-orasage-tablet-shell")||h.classList.contains("orasage-native-shell"))return;var m=document.querySelector('meta[name="viewport"]');if(m&&m.getAttribute("data-orasage-pc-viewport")){m.removeAttribute("data-orasage-pc-viewport");var c=m.getAttribute("content")||"";if(/width\\s*=\\s*1024/i.test(c))m.setAttribute("content","width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover")}var sw=Math.min(screen.width||0,screen.height||0),lw=Math.max(screen.width||0,screen.height||0),iw=window.innerWidth||0,ih=window.innerHeight||0,short=Math.min(iw,ih),long=Math.max(iw,ih);var tablet=(sw>=600&&lw>=900)||(short>=600&&long>=900)||iw>=768;try{tablet=tablet||window.matchMedia("(min-width:600px) and (min-height:600px)").matches||window.matchMedia("(min-width:768px)").matches}catch(e){}if(!tablet)return;h.setAttribute("data-orasage-pc-nav","1")}catch(e){}})();`;
