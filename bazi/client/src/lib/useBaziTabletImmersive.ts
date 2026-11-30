import { useEffect, useState } from 'react';

/** Tablet layout used by BaZi immersive chrome (Chrome 83–safe; no :has()). */
export const BAZI_TABLET_MQ =
  '(min-width:600px) and (min-height:600px) and (pointer:coarse), (min-width:600px) and (max-width:1023.98px) and (min-height:600px)';

/**
 * Marks `html[data-orasage-bazi-immersive]` while a BaZi page is on a tablet viewport.
 * Luopan skips AppShell, so this must also run from LuopanPage itself.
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

  return on;
}
