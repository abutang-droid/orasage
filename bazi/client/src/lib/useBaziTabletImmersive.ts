import { useEffect, useState } from 'react';
import {
  BAZI_TABLET_MQ,
  isNativeTabletShell,
  shouldUseBaziTabletImmersive,
} from '@/lib/baziTabletDetect';

export { BAZI_TABLET_MQ } from '@/lib/baziTabletDetect';

const SCROLL_ALLOW =
  '.dial, input, textarea, select, button, a, .luopan-city-dropdown, [data-allow-scroll]';

function useNativeShellFlag(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const apply = () => setOn(isNativeTabletShell());
    apply();
    /* Shell attrs are set by APK inject; also watch resize in case of late inject. */
    window.addEventListener('resize', apply);
    const mo = typeof MutationObserver !== 'undefined'
      ? new MutationObserver(apply)
      : null;
    if (mo) {
      mo.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-orasage-tablet-shell', 'class'],
      });
    }
    return () => {
      window.removeEventListener('resize', apply);
      mo?.disconnect();
    };
  }, []);
  return on;
}

/**
 * Tablet viewport detect only — no scroll lock.
 * Web tablet browsers return false so classic/history keep PC topnav.
 * APK shell returns true (chrome may still be stripped by shell CSS).
 */
export function useIsBaziTablet(): boolean {
  const on = useNativeShellFlag();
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
 * Luopan immersive mode: **native shell only**.
 * Web / 1024×1280 browsers stay on PC layout (no data-orasage-bazi-immersive).
 */
export function useBaziTabletImmersive(): boolean {
  const on = useNativeShellFlag() && shouldUseBaziTabletImmersive();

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
