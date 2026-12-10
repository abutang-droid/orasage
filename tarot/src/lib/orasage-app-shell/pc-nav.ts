/**
 * Force PC chrome on tablet *browsers* when CSS width alone would keep the phone UI.
 *
 * Many Android tablets report ~600–767 (or even ~360–980) CSS px with a mobile UA.
 * Native APK shell stays immersive and must not get this attribute / viewport rewrite.
 */

export const PC_NAV_ATTR = 'data-orasage-pc-nav';

function isNativeShell(): boolean {
  if (typeof document === 'undefined') return false;
  const html = document.documentElement;
  return (
    html.hasAttribute('data-orasage-tablet-shell') ||
    html.classList.contains('orasage-native-shell')
  );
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
 * Mark html + optionally widen viewport so Tailwind/md and shell CSS all see a desktop width.
 * Safe to call repeatedly (resize / late shell inject).
 */
export function applyPcNavMode(): boolean {
  if (typeof document === 'undefined') return false;
  const html = document.documentElement;
  if (isNativeShell()) {
    html.removeAttribute(PC_NAV_ATTR);
    return false;
  }
  const on = shouldUsePcNav();
  if (on) {
    html.setAttribute(PC_NAV_ATTR, '1');
    /* Narrow CSS viewport on a tablet-class screen → force desktop layout width. */
    if (Math.round(window.innerWidth || 0) < 768) {
      let meta = document.querySelector('meta[name="viewport"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'viewport');
        document.head.insertBefore(meta, document.head.firstChild);
      }
      if (!meta.getAttribute('data-orasage-pc-viewport')) {
        meta.setAttribute('data-orasage-pc-viewport', '1');
        meta.setAttribute('content', 'width=1024, initial-scale=1');
      }
    }
  } else {
    html.removeAttribute(PC_NAV_ATTR);
  }
  return on;
}

/** Inline boot snippet for <head> (FOUC + early viewport widen). Keep in sync with applyPcNavMode. */
export const PC_NAV_BOOT_SCRIPT = `(function(){try{var h=document.documentElement;if(h.hasAttribute("data-orasage-tablet-shell")||h.classList.contains("orasage-native-shell"))return;var sw=Math.min(screen.width||0,screen.height||0),lw=Math.max(screen.width||0,screen.height||0),iw=window.innerWidth||0,ih=window.innerHeight||0,short=Math.min(iw,ih),long=Math.max(iw,ih);var tablet=(sw>=600&&lw>=900)||(short>=600&&long>=900)||iw>=768;try{tablet=tablet||window.matchMedia("(min-width:600px) and (min-height:600px)").matches||window.matchMedia("(min-width:768px)").matches}catch(e){}if(!tablet)return;h.setAttribute("data-orasage-pc-nav","1");if(iw<768){var m=document.querySelector('meta[name="viewport"]');if(!m){m=document.createElement("meta");m.setAttribute("name","viewport");document.head.insertBefore(m,document.head.firstChild)}if(m&&!m.getAttribute("data-orasage-pc-viewport")){m.setAttribute("data-orasage-pc-viewport","1");m.setAttribute("content","width=1024, initial-scale=1")}}}catch(e){}})();`;
