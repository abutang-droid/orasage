import { useEffect, useState } from 'react';

/** Tablet layout used by BaZi immersive chrome (Chrome 83–safe; no :has()). */
export const BAZI_TABLET_MQ =
  '(min-width:600px) and (min-height:600px) and (pointer:coarse), (min-width:600px) and (max-width:1023.98px) and (min-height:600px)';

const SCROLL_ALLOW =
  '.dial, input, textarea, select, button, a, .luopan-city-dropdown, [data-allow-scroll]';

/**
 * Marks `html[data-orasage-bazi-immersive]` while a BaZi page is on a tablet viewport.
 * Luopan skips AppShell, so this must also run from LuopanPage itself.
 * Also locks page rubber-band / edge panning (dial + form inputs still work).
 */
export function useBaziTabletImmersive(): boolean {
  const [on, setOn] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(BAZI_TABLET_MQ);
    const apply = () => {
      const match = mq.matches;
      setOn(match);
      if (match) document.documentElement.setAttribute('data-orasage-bazi-immersive', '1');
      else document.documentElement.removeAttribute('data-orasage-bazi-immersive');
    };
    apply();
    if (typeof mq.addEventListener === 'function') mq.addEventListener('change', apply);
    else mq.addListener(apply);
    return () => {
      document.documentElement.removeAttribute('data-orasage-bazi-immersive');
      if (typeof mq.removeEventListener === 'function') mq.removeEventListener('change', apply);
      else mq.removeListener(apply);
    };
  }, []);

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
