'use client';

import { useEffect } from 'react';
import { applyPcNavMode } from './pc-nav';

/** Mount once near the document root so portal / AppShell pages keep PC nav on tablets. */
export function PcNavBoot() {
  useEffect(() => {
    applyPcNavMode();
    const onResize = () => applyPcNavMode();
    window.addEventListener('resize', onResize);
    const mo =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => applyPcNavMode())
        : null;
    mo?.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-orasage-tablet-shell', 'class'],
    });
    return () => {
      window.removeEventListener('resize', onResize);
      mo?.disconnect();
    };
  }, []);
  return null;
}
