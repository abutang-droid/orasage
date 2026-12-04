'use client';

import { useLocation } from 'wouter';
import { useI18n } from '@orasage/i18n/react';
import { AppShell } from '@/lib/orasage-app-shell';
import { PortalFooter } from '@/components/PortalFooter';
import { useIsBaziTablet } from '@/lib/useBaziTabletImmersive';

export function OraSageAppShell({ children }: { children: React.ReactNode }) {
  const { locale, setLocale } = useI18n();
  const [pathname] = useLocation();
  /* Sub-pages: tablet chrome only — never immersive scroll-lock (that is luopan-only). */
  const isTablet = useIsBaziTablet();

  return (
    <AppShell
      appId="bazi"
      locale={locale}
      onLocaleChange={setLocale}
      theme="light"
      pathname={pathname}
      showSiteTopNav={!isTablet}
      footer={isTablet ? null : <PortalFooter />}
    >
      {children}
    </AppShell>
  );
}
