import React from 'react';
import type { Metadata } from 'next';
import './platform-shell.css';
import { PC_NAV_BOOT_SCRIPT } from '@/lib/orasage-app-shell/pc-nav';
import { PcNavBoot } from '@/lib/orasage-app-shell/PcNavBoot';

export const metadata: Metadata = {
  applicationName: 'OraSage 内容',
  appleWebApp: { capable: true, title: '内容', statusBarStyle: 'default' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script id="orasage-pc-nav-boot" dangerouslySetInnerHTML={{ __html: PC_NAV_BOOT_SCRIPT }} />
      </head>
      <body>
        <PcNavBoot />
        {children}
      </body>
    </html>
  );
}
