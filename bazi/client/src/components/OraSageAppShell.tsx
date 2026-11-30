'use client';

import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { useI18n } from '@orasage/i18n/react';
import { AppShell } from '@/lib/orasage-app-shell';
import { PortalFooter } from '@/components/PortalFooter';

const TABLET_MQ =
  '(min-width:600px) and (min-height:600px) and (pointer:coarse), (min-width:600px) and (max-width:1023.98px) and (min-height:600px)';

export function OraSageAppShell({ children }: { children: React.ReactNode }) {
  const { locale, setLocale } = useI18n();
  const [pathname] = useLocation();
  const [tabletImmersive, setTabletImmersive] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(TABLET_MQ);
    const apply = () => {
      const on = mq.matches;
      setTabletImmersive(on);
      if (on) document.documentElement.setAttribute('data-orasage-bazi-immersive', '1');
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

  return (
    <AppShell
      appId="bazi"
      locale={locale}
      onLocaleChange={setLocale}
      theme="light"
      pathname={pathname}
      showSiteTopNav={!tabletImmersive}
      footer={tabletImmersive ? null : <PortalFooter />}
    >
      {children}
    </AppShell>
  );
}
