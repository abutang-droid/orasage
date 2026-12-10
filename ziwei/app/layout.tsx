import type { Metadata } from 'next';
import { Suspense } from 'react';
import { cookies, headers } from 'next/headers';
import Script from 'next/script';
import './globals.css';
import { LocaleProvider, type Locale } from '@/lib/i18n';
import { CityProviderShell } from '@/components/CityProviderShell';
import { OraSageAppShell } from '@/components/OraSageAppShell';
import { ChannelAttribution } from '@/components/ChannelAttribution';
import { ORASAGE_URLS } from '@/lib/orasage-seo';
import { PC_NAV_BOOT_SCRIPT } from '@/lib/orasage-app-shell/pc-nav';
import { CORE_LOCALES, detectLocale, localeFromReferrerUrl, LOCALE_COOKIE, LOCALE_OVERRIDE_COOKIE } from '@orasage/i18n';

const PAGE_TITLE = '紫微斗数排盘';
const PAGE_DESCRIPTION = '基于倪海夏正宗紫微斗数体系，AI 深度解读命盘格局、大限流年、感情事业财富健康全方位解析。';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || ORASAGE_URLS.ziwei),
  title: {
    default: PAGE_TITLE,
    template: '%s | OraSage',
  },
  description: PAGE_DESCRIPTION,
  keywords: '紫微斗数, 倪海夏, 命盘, 命理, AI解读, 紫微排盘, 合盘, OraSage',
  openGraph: {
    siteName: 'OraSage',
    title: PAGE_TITLE,
    description: '东方命理 × 现代心理学 · AI 深度解读您的紫微命盘',
    url: ORASAGE_URLS.ziwei,
    locale: 'zh_CN',
    images: [{ url: `${ORASAGE_URLS.ziwei}/og.png`, width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    images: [`${ORASAGE_URLS.ziwei}/og.png`],
  },
  applicationName: 'OraSage 紫微',
  appleWebApp: { capable: true, title: '紫微', statusBarStyle: 'default' },
};

async function resolveInitialLocale(): Promise<Locale> {
  const jar = await cookies();
  const hdrs = await headers();
  const url = hdrs.get('x-url') || hdrs.get('x-forwarded-url') || '';
  let queryLang: string | null = null;
  try {
    if (url) queryLang = new URL(url).searchParams.get('lang');
  } catch {
    /* ignore */
  }
  // Next may not forward full URL; also check referer query as weak fallback.
  if (!queryLang) {
    const referer = hdrs.get('referer') || '';
    try {
      if (referer) queryLang = new URL(referer).searchParams.get('lang');
    } catch {
      /* ignore */
    }
  }
  const locale = detectLocale({
    queryLocale: queryLang,
    referrerLocale: localeFromReferrerUrl(hdrs.get('referer')),
    cookieLocale:
      jar.get(LOCALE_OVERRIDE_COOKIE)?.value ?? jar.get(LOCALE_COOKIE)?.value,
  });
  return ((CORE_LOCALES as readonly string[]).includes(locale) ? locale : 'zh-CN') as Locale;
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await resolveInitialLocale();

  return (
    <html lang={locale} data-theme="light" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover" />
        <meta name="color-scheme" content="light" />
        <Script id="orasage-pc-nav-boot" strategy="beforeInteractive">
          {PC_NAV_BOOT_SCRIPT}
        </Script>
      </head>
      <body className="min-h-screen" style={{ background: 'var(--bg-0)', color: 'var(--tx-1)' }}>
        <LocaleProvider initialLocale={locale}>
          <Suspense fallback={null}>
            <ChannelAttribution />
          </Suspense>
          <CityProviderShell>
            <OraSageAppShell>{children}</OraSageAppShell>
          </CityProviderShell>
        </LocaleProvider>
      </body>
    </html>
  );
}
