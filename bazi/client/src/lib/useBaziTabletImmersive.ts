import { useEffect, useState } from 'react';

/** Tablet layout used by BaZi immersive chrome (Chrome 83–safe; no :has()). */
export const BAZI_TABLET_MQ =
  '(min-width:600px) and (min-height:600px) and (pointer:coarse), (min-width:600px) and (max-width:1023.98px) and (min-height:600px)';

const SCROLL_ALLOW =
  '.dial, input, textarea, select, button, a, .luopan-city-dropdown, [data-allow-scroll]';

function useTabletMq(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(BAZI_TABLET_MQ);
    const apply = () => setOn(mq.matches);
    apply();
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', apply);
    else mq.addListener(apply);
    return () => {
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', apply);
      else mq.removeListener(apply);
    };
  }, []);
  return on;
}

/**
 * Tablet viewport detect only — no scroll lock.
 * Use on SPA sub-pages (/classic, /history) so chrome can adapt without freezing scroll.
 */
export function useIsBaziTablet(): boolean {
  const on = useTabletMq();
  useEffect(() => {
    if (!on) {
      document.documentElement.removeAttribute('data-orasage-bazi-tablet');
      return;
    }
    document.documentElement.setAttribute('data-orasage-bazi-tablet', '1');
    return () => {
      document.documentElement.removeAttribute('data-orasage-bazi-tablet');
    };
  }, [on]);
  return on;
}

/**
 * Luopan-only immersive mode: marks `html[data-orasage-bazi-immersive]` and locks
 * rubber-band / edge panning. Must NOT run on report / classic / history pages.
 */
export function useBaziTabletImmersive(): boolean {
  const on = useTabletMq();

  useEffect(() => {
    if (!on) {
      document.documentElement.removeAttribute('data-orasage-bazi-immersive');
      return;
    }
    document.documentElement.setAttribute('data-orasage-bazi-immersive', '1');
    return () => {
      document.documentElement.removeAttribute('data-orasage-bazi-immersive');
    };
  }, [on]);

  useEffect(() => {
    if (!on) return;

    const blockTouchMove = (e: TouchEvent) => {
      const t = e.target as Element | null;
      if (t && typeof t.closest === 'function' && t.closest(SCROLL_ALLOW)) return;
      e.preventDefault();
    };
    const blockWheel = (e: WheelEvent) => {
      const t = e.target as Element | null;
      if (t && typeof t.closest === 'function' && t.closest(SCROLL_ALLOW)) return;
      e.preventDefault();
    };

    document.addEventListener('touchmove', blockTouchMove, { passive: false });
    document.addEventListener('wheel', blockWheel, { passive: false });
    const prevX = document.documentElement.style.overflow;
    const prevY = document.body.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('touchmove', blockTouchMove);
      document.removeEventListener('wheel', blockWheel);
      document.documentElement.style.overflow = prevX;
      document.body.style.overflow = prevY;
    };
  }, [on]);

  return on;
}
