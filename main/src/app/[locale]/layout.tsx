import { Suspense } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { routing } from '@/i18n/navigation';
import { Header } from '@/components/Header';
import { ConditionalFooter } from '@/components/ConditionalFooter';
import { PortalChrome } from '@/components/PortalChrome';
import { AnalyticsPageView } from '@/components/AnalyticsPageView';
import { ChannelAttribution } from '@/components/ChannelAttribution';
import { PlausibleScript } from '@orasage/analytics/react';
import { LiveChatWidget } from '@/components/LiveChatWidget';
import { ORASAGE_URLS, orasageOpenGraph, orasageTwitter } from '@/lib/orasage-seo';
import { buildHreflangAlternates } from '@/lib/seo';
import { PcNavBoot } from '@/lib/orasage-app-shell/PcNavBoot';
import { PC_NAV_BOOT_SCRIPT } from '@/lib/orasage-app-shell/pc-nav';
import type { Metadata, Viewport } from 'next';
import './globals.css';

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover',
  themeColor: '#faf9f5',
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const messages = (await import(`../../../messages/${locale}.json`)).default;
  const title = messages.meta.title as string;
  const description = messages.meta.description as string;
  const keywords = (messages.meta.keywords as string | undefined)
    ?? 'OraSage, divination, BaZi, Zi Wei, tarot, crystal energy';

  return {
    metadataBase: new URL(ORASAGE_URLS.main),
    title: {
      default: title,
      template: '%s | OraSage',
    },
    description,
    keywords: keywords.split(',').map((k: string) => k.trim()),
    alternates: {
      canonical: `${ORASAGE_URLS.main}/${locale}`,
      languages: buildHreflangAlternates(''),
    },
    openGraph: orasageOpenGraph({
      title,
      description,
      url: `${ORASAGE_URLS.main}/${locale}`,
      locale: locale.replace('-', '_'),
      image: `${ORASAGE_URLS.main}/og.png`,
    }),
    twitter: orasageTwitter(title, description, `${ORASAGE_URLS.main}/og.png`),
    applicationName: 'OraSage',
    appleWebApp: {
      capable: true,
      title: 'OraSage',
      statusBarStyle: 'default',
    },
    formatDetection: { telephone: false },
  };
}

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as typeof routing.locales[number])) {
    notFound();
  }
  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cms.orasage.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://cms.orasage.com" />
        <link rel="preconnect" href="https://admin.orasage.com" crossOrigin="anonymous" />
        {/* Plain inline script: next/script beforeInteractive waits on the Next runtime, which old tablet engines may never boot. */}
        <script id="orasage-pc-nav-boot" dangerouslySetInnerHTML={{ __html: PC_NAV_BOOT_SCRIPT }} />
      </head>
      <body className="flex min-h-screen flex-col bg-background text-foreground antialiased">
        <NextIntlClientProvider messages={messages}>
          <PcNavBoot />
          <Suspense fallback={null}>
            <ChannelAttribution />
          </Suspense>
          <PlausibleScript />
          <AnalyticsPageView locale={locale} />
          <LiveChatWidget />
          <Header />
          <PortalChrome>{children}</PortalChrome>
          <ConditionalFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
