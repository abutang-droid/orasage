import { describe, expect, it } from 'vitest';
import {
  appendChannelQuery,
  channelCodeFromCookieHeader,
  channelCodeFromSearch,
  channelCookieAttributeString,
  normalizeChannelCode,
  resolveChannelCookieDomain,
} from '../../shared/sales-channels/index.ts';

describe('sales-channels helpers', () => {
  it('normalizes channel codes', () => {
    expect(normalizeChannelCode(' BR-Sao ')).toBe('br-sao');
    expect(normalizeChannelCode('bad code')).toBeNull();
    expect(normalizeChannelCode('')).toBeNull();
  });

  it('resolves cookie domain for orasage hosts only', () => {
    expect(resolveChannelCookieDomain('shop.orasage.com')).toBe('.orasage.com');
    expect(resolveChannelCookieDomain('orasage.com')).toBe('.orasage.com');
    expect(resolveChannelCookieDomain('localhost')).toBeNull();
    expect(resolveChannelCookieDomain('127.0.0.1')).toBeNull();
  });

  it('builds cross-subdomain cookie attributes', () => {
    const attrs = channelCookieAttributeString({ hostname: 'bazi.orasage.com', secure: true });
    expect(attrs).toContain('Domain=.orasage.com');
    expect(attrs).toContain('Secure');
    expect(attrs).toContain('SameSite=Lax');
  });

  it('reads channel from search and cookie header', () => {
    expect(channelCodeFromSearch('?channel=br-sao&x=1')).toBe('br-sao');
    expect(channelCodeFromCookieHeader('a=1; orasage_channel=br-sao; b=2')).toBe('br-sao');
  });

  it('appends channel query without clobbering existing', () => {
    const url = appendChannelQuery('https://shop.orasage.com/checkout?sku=crystal-wood', 'br-sao');
    expect(url).toContain('channel=br-sao');
    expect(url).toContain('sku=crystal-wood');
    const kept = appendChannelQuery(
      'https://shop.orasage.com/checkout?sku=x&channel=keep-me',
      'br-sao',
    );
    expect(kept).toContain('channel=keep-me');
    expect(kept).not.toContain('br-sao');
  });
});
