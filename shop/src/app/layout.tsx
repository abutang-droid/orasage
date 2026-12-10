import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages } from 'next-intl/server';
import Script from 'next/script';
import './globals.css';
import { ShopShell } from '@/components/ShopShell';
import { ChannelAttribution } from '@/components/ChannelAttribution';
import { buildOrasageMetadata, ORASAGE_URLS } from '@/lib/orasage-seo';
import { PC_NAV_BOOT_SCRIPT } from '@/lib/orasage-app-shell/pc-nav';

const PAGE_TITLE = 'OraSage Crystal Shop';
const PAGE_DESCRIPTION = 'Crystal bracelets, digital divination reports, and energy consultations — curated by OraSage.';

export const metadata: Metadata = {
  ...buildOrasageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    keywords: ['OraSage', 'crystal shop', 'crystal bracelet', 'divination report', '水晶商城', '水晶手串'],
    metadataBase: new URL(ORASAGE_URLS.shop),
    openGraph: {
      title: PAGE_TITLE,
      description: PAGE_DESCRIPTION,
      url: ORASAGE_URLS.shop,
      locale: 'zh_CN',
    },
    ogImage: `${ORASAGE_URLS.shop}/og.png`,
  }),
  applicationName: 'OraSage 商城',
  appleWebApp: { capable: true, title: '商城', statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  themeColor: '#faf9f5',
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();
  const messages = await getMessages();

  return (
    <html lang={locale}>
      <head>
        <Script id="orasage-pc-nav-boot" strategy="beforeInteractive">
          {PC_NAV_BOOT_SCRIPT}
        </Script>
      </head>
      <body className="min-h-dvh bg-sage-bg text-sage-primary antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <Suspense fallback={null}>
            <ChannelAttribution />
          </Suspense>
          <ShopShell>{children}</ShopShell>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
