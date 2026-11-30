'use client';

import { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { CHANNEL_QUERY_PARAM, normalizeChannelCode } from '../../../shared/sales-channels/index';
import { persistChannelFromPage } from '../../../shared/sales-channels/client';

/** 记住 `?channel=`（生产 Domain=`.orasage.com`），之后结账仍能归因。 */
export function ChannelAttribution() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const raw = searchParams.get(CHANNEL_QUERY_PARAM);

  useEffect(() => {
    if (!normalizeChannelCode(raw)) return;
    persistChannelFromPage(window.location.search);
  }, [pathname, raw]);

  return null;
}
