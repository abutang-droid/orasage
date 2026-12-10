import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import { AdminPlatformShell } from '@/components/AdminPlatformShell';
import { buildOrasageMetadata } from '@/lib/orasage-seo';
import { getAdminUser } from '@/lib/auth';
import { PC_NAV_BOOT_SCRIPT } from '@/lib/orasage-app-shell/pc-nav';
import { PcNavBoot } from '@/lib/orasage-app-shell/PcNavBoot';

export const metadata: Metadata = {
  ...buildOrasageMetadata({
    title: '管理后台',
    description: 'OraSage 运营管理后台',
    robots: { index: false, follow: false },
  }),
  applicationName: 'OraSage 后台',
  appleWebApp: { capable: true, title: '后台', statusBarStyle: 'default' },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const admin = await getAdminUser();

  return (
    <html lang="zh-CN" data-theme="light">
      <head>
        <Script id="orasage-pc-nav-boot" strategy="beforeInteractive">
          {PC_NAV_BOOT_SCRIPT}
        </Script>
      </head>
      <body
        className="orasage-app-shell"
        data-theme="light"
        style={{ background: 'var(--orasage-background, #faf9f5)', color: 'var(--orasage-primary, #3d3929)' }}
      >
        <PcNavBoot />
        <AdminPlatformShell showSidebar={!!admin} staffUser={admin ?? undefined}>{children}</AdminPlatformShell>
      </body>
    </html>
  );
}
