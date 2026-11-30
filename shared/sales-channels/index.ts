/** 销售渠道成员角色（BD / 运营 / 设计师 / 业务员 / 店面） */
export const CHANNEL_MEMBER_ROLES = [
  'bd',
  'ops',
  'designer',
  'salesperson',
  'store',
] as const;

export type ChannelMemberRole = (typeof CHANNEL_MEMBER_ROLES)[number];

export const CHANNEL_MEMBER_ROLE_LABELS: Record<ChannelMemberRole, string> = {
  bd: 'BD',
  ops: '运营',
  designer: '设计师',
  salesperson: '业务员',
  store: '店面',
};

/** 结账归因：URL `?channel=` 与全站 Cookie 使用同一编码规则 */
export const CHANNEL_QUERY_PARAM = 'channel';
export const CHANNEL_COOKIE = 'orasage_channel';
export const CHANNEL_COOKIE_MAX_AGE_SEC = 60 * 60 * 24 * 30;
/** 生产子域共享；localhost / IP 不要带 Domain */
export const CHANNEL_COOKIE_DOMAIN = '.orasage.com';

const CHANNEL_CODE_RE = /^[a-z0-9_-]{1,64}$/;

/** 渠道编码归一化。非法返回 null，调用方应忽略而不是拒绝下单。 */
export function normalizeChannelCode(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toLowerCase();
  if (!CHANNEL_CODE_RE.test(code)) return null;
  return code;
}

/** `orasage.com` / `*.orasage.com` → `.orasage.com`，其它主机返回 null（host-only）。 */
export function resolveChannelCookieDomain(hostname: string | null | undefined): string | null {
  if (!hostname) return null;
  const host = hostname.trim().toLowerCase().split(':')[0];
  if (host === 'orasage.com' || host.endsWith('.orasage.com')) return CHANNEL_COOKIE_DOMAIN;
  return null;
}

/** 组装 `document.cookie` / Set-Cookie 右侧属性（不含 name=value）。 */
export function channelCookieAttributeString(opts: {
  hostname?: string | null;
  secure?: boolean;
} = {}): string {
  const parts = [`Path=/`, `Max-Age=${CHANNEL_COOKIE_MAX_AGE_SEC}`, `SameSite=Lax`];
  const domain = resolveChannelCookieDomain(opts.hostname);
  if (domain) parts.push(`Domain=${domain}`);
  if (opts.secure) parts.push('Secure');
  return parts.join('; ');
}

export function channelCodeFromSearch(search: string | URLSearchParams | null | undefined): string | null {
  if (!search) return null;
  const params = typeof search === 'string'
    ? new URLSearchParams(search.startsWith('?') ? search.slice(1) : search)
    : search;
  return normalizeChannelCode(params.get(CHANNEL_QUERY_PARAM));
}

/** 从 Cookie 头或 `document.cookie` 字符串读取渠道编码。 */
export function channelCodeFromCookieHeader(cookieHeader: string | null | undefined): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const name = part.slice(0, idx).trim();
    if (name !== CHANNEL_COOKIE) continue;
    return normalizeChannelCode(decodeURIComponent(part.slice(idx + 1).trim()));
  }
  return null;
}

/** 给结账 URL 补上 `channel=`（已有则不覆盖）。 */
export function appendChannelQuery(url: string, channelCode: string | null | undefined): string {
  const code = normalizeChannelCode(channelCode);
  if (!code) return url;
  try {
    const base = url.startsWith('http://') || url.startsWith('https://')
      ? undefined
      : 'https://shop.orasage.com';
    const u = new URL(url, base);
    if (!u.searchParams.get(CHANNEL_QUERY_PARAM)) {
      u.searchParams.set(CHANNEL_QUERY_PARAM, code);
    }
    if (base && !(url.startsWith('http://') || url.startsWith('https://'))) {
      return `${u.pathname}${u.search}${u.hash}`;
    }
    return u.toString();
  } catch {
    const sep = url.includes('?') ? '&' : '?';
    if (url.includes(`${CHANNEL_QUERY_PARAM}=`)) return url;
    return `${url}${sep}${CHANNEL_QUERY_PARAM}=${encodeURIComponent(code)}`;
  }
}

export const CHANNEL_STATUSES = ['active', 'disabled'] as const;
export type ChannelStatus = (typeof CHANNEL_STATUSES)[number];

export const CHANNEL_STATUS_LABELS: Record<ChannelStatus, string> = {
  active: '启用',
  disabled: '停用',
};

/** 万分比：10000 = 100%，1500 = 15% */
export const COMMISSION_BPS_MAX = 10_000;

export function isChannelMemberRole(value: string): value is ChannelMemberRole {
  return (CHANNEL_MEMBER_ROLES as readonly string[]).includes(value);
}

export function bpsToPercent(bps: number): number {
  return Math.round(bps) / 100;
}

export function percentToBps(percent: number): number {
  return Math.round(percent * 100);
}

/** 解析表单百分比字符串（支持 15 / 15.5 / 15%），返回 bps；非法返回 null */
export function parsePercentToBps(raw: string): number | null {
  const cleaned = raw.trim().replace(/%/g, '');
  if (!cleaned) return null;
  const n = Number(cleaned);
  if (!Number.isFinite(n) || n < 0 || n > 100) return null;
  return percentToBps(n);
}

export function formatBpsPercent(bps: number): string {
  const p = bpsToPercent(bps);
  return Number.isInteger(p) ? `${p}%` : `${p.toFixed(2)}%`;
}

export type ChannelDefaultRatesBps = {
  bd: number;
  ops: number;
  designer: number;
  salesperson: number;
  store: number;
};

export function sumDefaultRates(rates: ChannelDefaultRatesBps): number {
  return rates.bd + rates.ops + rates.designer + rates.salesperson + rates.store;
}

export function rateForRole(rates: ChannelDefaultRatesBps, role: ChannelMemberRole): number {
  return rates[role];
}
