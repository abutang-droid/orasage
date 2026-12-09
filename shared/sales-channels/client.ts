import {
  CHANNEL_COOKIE,
  CHANNEL_QUERY_PARAM,
  appendChannelQuery,
  channelCodeFromCookieHeader,
  channelCodeFromSearch,
  channelCookieAttributeString,
  normalizeChannelCode,
} from './index';

/** 当前页 `?channel=`，没有则读全站 Cookie。 */
export function resolveClientChannelCode(): string | null {
  if (typeof window === 'undefined') return null;
  return (
    channelCodeFromSearch(window.location.search) ??
    channelCodeFromCookieHeader(document.cookie)
  );
}

/** 看见 `?channel=` 时写入可跨子域共享的 Cookie。 */
export function persistChannelFromPage(search?: string): string | null {
  if (typeof window === 'undefined') return null;
  const code = channelCodeFromSearch(search ?? window.location.search);
  if (!code) return null;
  const secure = window.location.protocol === 'https:';
  document.cookie = `${CHANNEL_COOKIE}=${encodeURIComponent(code)}; ${channelCookieAttributeString({
    hostname: window.location.hostname,
    secure,
  })}`;
  return code;
}

/** 给跳转商城的 URL 补上当前渠道（query 或 cookie）。 */
export function withClientChannel(url: string, explicit?: string | null): string {
  return appendChannelQuery(url, explicit ?? resolveClientChannelCode());
}

export {
  CHANNEL_COOKIE,
  CHANNEL_QUERY_PARAM,
  normalizeChannelCode,
  appendChannelQuery,
};
