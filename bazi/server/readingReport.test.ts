import { describe, it, expect } from "vitest";
import { readingReportFileId, resolveReadingReportPaths, maybeRewriteServedReportHtml, rewriteStalePaywallHref, briefifyStaleFreeReportHtml, buildUnlockCheckoutUrl } from "./readingReport.ts";

describe("readingReport", () => {
  it("sanitizes readingId into stable file id", () => {
    expect(readingReportFileId("bazi:abc/../x")).toBe("reading_bazi_abc_.._x");
  });

  it("resolveReadingReportPaths uses /reports/reading_*.html", () => {
    const p = resolveReadingReportPaths("session-1");
    expect(p.fileName).toBe("reading_session-1.html");
    expect(p.reportPath).toBe("/reports/reading_session-1.html");
    expect(p.reportUrl).toContain("/reports/reading_session-1.html");
  });

  it("rewrites luopan-home paywall CTA to shop checkout", () => {
    const stale = `<a class="paywall-cta" href="https://bazi.orasage.com/">付费解锁</a>`;
    const out = rewriteStalePaywallHref(stale, "bazi_abc", "zh-CN");
    expect(out).toContain("shop.orasage.com/checkout");
    expect(out).toContain("sku=report-bazi-basic");
    expect(out).not.toContain('href="https://bazi.orasage.com/"');
  });

  it("maybeRewriteServedReportHtml leaves paid pages alone and strips free paywall CTAs", () => {
    const paid = `<html data-report-tier="paid"><a class="paywall-cta" href="https://bazi.orasage.com/"></a>`;
    expect(maybeRewriteServedReportHtml("reading_x.html", paid)).toBe(paid);
    const missingLocale = `<html data-report-tier="free"><a class="paywall-cta" href="https://shop.orasage.com/checkout?sku=report-bazi-basic"></a>`;
    const stripped = maybeRewriteServedReportHtml("reading_x.html", missingLocale);
    expect(stripped).not.toContain("paywall-cta");
    expect(stripped).not.toContain("shop.orasage.com/checkout");
  });

  it("briefifies stale detailed free html even when the CTA already points at shop", () => {
    const stale = `<!doctype html><html data-report-tier="free">
<ul class="toc-list">
<li class="toc-item active" data-section="section-01"><a href="#section-01"><span class="toc-num">01</span>开篇</a></li>
<li class="toc-item" data-section="section-05"><a href="#section-05"><span class="toc-num">05</span>行动建议</a></li>
</ul>
<main>
<section class="section" id="section-01" data-toc="开篇"><h2 class="section-title">开篇</h2><p>简版该留</p></section>
<section class="section section-mingpan" id="section-02" data-toc="四柱命盘"><h2 class="section-title">四柱命盘</h2></section>
<section class="section section-elements" id="section-03" data-toc="五行分布"><h2 class="section-title">五行分布</h2></section>
<section class="section" id="section-04" data-toc="这套配置的主要结构"><h2 class="section-title">这套配置的主要结构</h2></section>
<section class="section" id="section-extra" data-toc="2026：机会变多"><h2 class="section-title">2026：机会变多</h2></section>
<section class="section" id="section-07" data-toc="方向提示"><h2 class="section-title">方向提示</h2></section>
<section class="section" id="section-08" data-toc="方向提示"><h2 class="section-title">方向提示</h2></section>
<section class="section section-weekly" id="section-05" data-toc="行动建议"><h2 class="section-title">本周行动建议</h2><div class="weekly-timeline"></div></section>
</main>
<h1 class="hero-headline">你的命局解读</h1>
<a class="paywall-cta" href="https://shop.orasage.com/checkout?sku=report-bazi-basic">付费解锁详细解读</a>`;
    const out = maybeRewriteServedReportHtml("reading_x.html", stale);
    expect(out).toContain("八字解析");
    expect(out).not.toContain("你的命局解读");
    expect(out).not.toContain('class="weekly-timeline"');
    expect(out).not.toContain("2026：机会变多");
    expect(out).toContain("命理速览");
    expect(out).toContain("简版该留");
    expect(out).toContain('data-brief-layout="v9"');
    expect(out).toContain('data-brief-skin="xuanmo"');
    expect(out).toContain("#9E2B25");
    expect(out).not.toContain("shop.orasage.com/checkout");
    expect(out).not.toContain('class="paywall-cta"');
    expect(briefifyStaleFreeReportHtml(stale)).not.toContain('class="weekly-timeline"');
    expect(briefifyStaleFreeReportHtml(stale)).not.toContain("你的命局解读");
  });

  it("unlock checkout URL carries locale for Chinese reports", () => {
    const url = buildUnlockCheckoutUrl("bazi_abc", "zh-CN");
    const withChannel = buildUnlockCheckoutUrl("bazi_abc", "zh-CN", "br-sao");
    expect(withChannel).toContain("channel=br-sao");
    expect(url).toContain("locale=zh-CN");
    expect(url).toContain("lang=zh-CN");
    expect(url).toContain("sku=report-bazi-basic");
  });

  it("maybeRewriteServedReportHtml strips leftover shop CTAs on free pages", () => {
    const stale = `<html data-report-tier="free"><a class="paywall-cta" href="https://shop.orasage.com/checkout?sku=report-bazi-basic&amp;appSource=bazi">付费解锁</a>`;
    const out = maybeRewriteServedReportHtml("reading_bazi_abc.html", stale, "zh-CN");
    expect(out).not.toContain("paywall-cta");
    expect(out).not.toContain("shop.orasage.com/checkout");
  });

  it("relayouts v4 ochre into v9 xuanmo and refreshes current xuanmo CSS", () => {
    const staleCss = `<!doctype html><html lang="zh-CN" class="report-longform brief-vibe" data-report-tier="free" data-brief-layout="v4" data-brief-skin="ochre">
<head><style>.bv-main{margin:0 auto;max-width:480px;padding:24px 16px 40px}</style></head>
<body><main class="bv-main"><header class="bv-header"><h1 class="bv-h1">你的结构速览</h1></header>
<article class="bv-card" data-dom-id="simple-hero"><h2 class="bv-h2">访客的命盘速读</h2></article>
<article class="bv-cta" data-dom-id="simple-cta"><a class="paywall-cta" href="https://shop.orasage.com/checkout?sku=report-bazi-basic&amp;locale=zh-CN&amp;lang=zh-CN">unlock</a></article>
</main></body></html>`;
    const out = maybeRewriteServedReportHtml("reading_x.html", staleCss);
    expect(out).toContain('data-brief-layout="v9"');
    expect(out).toContain('data-brief-skin="xuanmo"');
    expect(out).toContain("xuanmo-css:v10-detail-polish");
    expect(out).toContain("简版");
    expect(out).toContain("#9E2B25");
    expect(out).not.toContain('class="paywall-cta"');
    expect(out).not.toContain('data-dom-id="simple-cta"');
    // already current xuanmo → CSS refresh no-op
    expect(maybeRewriteServedReportHtml("reading_x.html", out)).toBe(out);
  });

  it("polishes served xuanmo paid pages: CSS, hero rule, stem order, asides", () => {
    const paid = `<!doctype html><html lang="zh-CN" class="report-longform report-xuanmo" data-report-tier="paid" data-brief-skin="xuanmo">
<head><style>/* xuanmo-css:v9-xuanmo-demo */ .frame{display:block}</style></head>
<body>
<div class="hero">Null T</div>
<div class="pan">
<div class="row zhi" style="display:contents"><div>地支</div><div><span class="zhi">酉</span></div></div>
<div class="row tian" style="display:contents"><div>天干</div><div><span class="tian">辛</span></div></div>
</div>
<p>柔韧 [OraSage：柔韧型日主]</p>
<div class="key-takeaway-label">Key Signals</div>
</body></html>`;
    const out = maybeRewriteServedReportHtml("reading_paid.html", paid);
    expect(out).toContain("xuanmo-css:v10-detail-polish");
    expect(out).toContain("html.report-xuanmo .hero{display:block!important}");
    expect(out).not.toContain("Key Signals");
    expect(out).toContain("要点");
    expect(out).not.toContain("[OraSage");
    expect(out.indexOf('class="row tian"')).toBeLessThan(out.indexOf('class="row zhi"'));
    expect(maybeRewriteServedReportHtml("reading_paid.html", out)).toBe(out);
  });

});
