/**
 * 免费简版静态页 — 对齐 docs/design-system/OraSage-Bazi-Demo.html「玄墨」简版。
 * 不加载 Tailwind、lucide CDN；详版走 buildReportPageHtml 玄墨壳。
 */

import { extractSectionKeywords } from "../shared/section-keywords.ts";
import { sanitizeReportBrandText } from "../shared/report-brand.ts";
import {
  brandLockupHtml,
  copyrightLine,
  isChineseLocale,
  siteDisplayName,
  siteSignature,
} from "../shared/site-brand.ts";
import { strengthShort } from "../shared/vernacular.ts";
import { BRIEF_VIBE_CSS, BRIEF_VIBE_CSS_VERSION } from "./reportBriefVibeStyles.ts";
import type { ReportChartMeta, ReportPageOptions } from "./reportHtml.ts";
import {
  escapeAttr,
  escapeHtml,
  renderBgLayer,
  renderFrameClose,
  renderFrameOpen,
  renderHero,
  renderPanSection,
  renderTopbar,
  renderWxTriptych,
  renderXijiCards,
  revealScript,
  wxSlices,
} from "./reportXuanmoParts.ts";
const BRIEF_COPY_MAX = 200;

function condenseBriefCopy(source: string, max = BRIEF_COPY_MAX): string {
  const plain = source
    .replace(/#{1,6}\s+/g, "")
    .replace(/\*\*?/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/\s+/g, " ")
    .trim();
  const chars = [...plain];
  if (chars.length <= max) return plain;
  const head = chars.slice(0, max).join("");
  const marks = ["。", "！", "？", "；", ".", "!", "?"];
  let best = -1;
  for (const mark of marks) {
    const i = head.lastIndexOf(mark);
    if (i > best) best = i;
  }
  if (best >= 24) return head.slice(0, best + 1);
  return `${head.replace(/[，、,\s]+$/u, "")}…`;
}

function parseReportSections(markdown: string): Array<{ title: string; content: string }> {
  const lines = markdown.split("\n");
  const sections: Array<{ title: string; content: string }> = [];
  let currentTitle = "";
  let currentLines: string[] = [];
  for (const line of lines) {
    const headingMatch = line.match(/^###\s+(.+)$/);
    if (headingMatch) {
      if (currentTitle) {
        sections.push({ title: currentTitle, content: currentLines.join("\n").trim() });
      }
      currentTitle = headingMatch[1].trim().replace(/[*#]/g, "");
      currentLines = [];
    } else if (line.trim() === "---" || line.trim().startsWith("*注：")) {
      continue;
    } else {
      currentLines.push(line.replace(/\*/g, ""));
    }
  }
  if (currentTitle) {
    sections.push({ title: currentTitle, content: currentLines.join("\n").trim() });
  }
  return sections;
}

const DEFAULT_UPGRADE = "https://shop.orasage.com/checkout?sku=report-bazi-basic&appSource=bazi&planType=basic";
const GAN_WX: Record<string, string> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土",
  庚: "金", 辛: "金", 壬: "水", 癸: "水",
};

function genderLabel(raw: string | undefined, zh: boolean): string {
  const g = (raw || "").trim().toLowerCase();
  if (g === "male" || g === "m" || g === "男") return zh ? "男命" : "Male";
  if (g === "female" || g === "f" || g === "女") return zh ? "女命" : "Female";
  return "";
}

function briefCopyFromOptions(options: ReportPageOptions): string {
  const branded = sanitizeReportBrandText(options.reportContent || "");
  const sections = parseReportSections(branded);
  const fromSections = sections.map((s) => s.content).filter(Boolean).join(" ");
  const body = fromSections || branded;
  return condenseBriefCopy(body);
}

function renderShareScript(payload: { shareUrl: string; shareText: string; shareTitle: string }): string {
  const data = JSON.stringify(payload);
  return `
<script>
(function(){
  var DATA = ${data};
  var overlay = document.getElementById('shareOverlay');
  var toast = document.getElementById('shareToast');
  function openShare(){ if(overlay){ overlay.classList.add('open'); document.body.style.overflow='hidden'; } }
  function closeShare(){ if(overlay){ overlay.classList.remove('open'); document.body.style.overflow=''; } }
  function showToast(msg){
    if(!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(function(){ toast.classList.remove('show'); }, 1800);
  }
  async function copyText(text){
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) await navigator.clipboard.writeText(text);
      else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        document.execCommand('copy'); document.body.removeChild(ta);
      }
      showToast('已复制');
    } catch (e) { showToast('复制失败，请手动选择'); }
  }
  function enc(s){ return encodeURIComponent(s); }
  document.querySelectorAll('[data-share-open]').forEach(function(el){
    el.addEventListener('click', function(e){ e.preventDefault(); openShare(); });
  });
  document.querySelectorAll('[data-share-close]').forEach(function(el){
    el.addEventListener('click', function(e){ e.preventDefault(); closeShare(); });
  });
  if (overlay) overlay.addEventListener('click', function(e){ if (e.target === overlay) closeShare(); });
  var copyLink = document.getElementById('shareCopyLink');
  if (copyLink) copyLink.addEventListener('click', function(){ copyText(DATA.shareUrl); });
  var copyAll = document.getElementById('shareCopyAll');
  if (copyAll) copyAll.addEventListener('click', function(){ copyText(DATA.shareText); });
  var nativeBtn = document.getElementById('shareNative');
  if (nativeBtn) nativeBtn.addEventListener('click', async function(){
    if (navigator.share) {
      try { await navigator.share({ title: DATA.shareTitle, text: DATA.shareText, url: DATA.shareUrl }); }
      catch (e) {}
    } else copyText(DATA.shareText);
  });
  function bindPlatform(id, url){
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('click', function(e){
      e.preventDefault();
      window.open(url, '_blank', 'noopener,noreferrer,width=640,height=560');
    });
  }
  bindPlatform('shareWeibo', 'https://service.weibo.com/share/share.php?url=' + enc(DATA.shareUrl) + '&title=' + enc(DATA.shareText));
  bindPlatform('shareX', 'https://twitter.com/intent/tweet?text=' + enc(DATA.shareText));
  bindPlatform('shareFacebook', 'https://www.facebook.com/sharer/sharer.php?u=' + enc(DATA.shareUrl));
  bindPlatform('shareLinkedIn', 'https://www.linkedin.com/sharing/share-offsite/?url=' + enc(DATA.shareUrl));
  bindPlatform('shareTelegram', 'https://t.me/share/url?url=' + enc(DATA.shareUrl) + '&text=' + enc(DATA.shareTitle));
  var emailBtn = document.getElementById('shareEmail');
  if (emailBtn) emailBtn.addEventListener('click', function(e){
    e.preventDefault();
    window.location.href = 'mailto:?subject=' + enc(DATA.shareTitle) + '&body=' + enc(DATA.shareText);
  });
  var wechatBtn = document.getElementById('shareWechat');
  if (wechatBtn) wechatBtn.addEventListener('click', async function(){
    await copyText(DATA.shareText);
    showToast('文案已复制，打开微信粘贴分享');
  });
})();
</script>`;
}

function buildShareCopy(opts: {
  name: string;
  dayMaster: string;
  planLabel: string;
  url: string;
  locale: string;
}): { text: string; title: string; description: string } {
  const zh = isChineseLocale(opts.locale);
  const brand = siteDisplayName(opts.locale);
  const title = `${brand} · ${opts.planLabel} · ${opts.name}`;
  if (zh) {
    const description = opts.dayMaster
      ? `${opts.dayMaster}。在${brand}查看我的八字结构速览。`
      : `我在${brand}完成了八字${opts.planLabel}，打开看看命局能量。`;
    const text = opts.dayMaster
      ? `我在${brand}测了八字「${opts.planLabel}」：${opts.dayMaster}\n打开看看你的命局能量 → ${opts.url}`
      : `我在${brand}完成了八字「${opts.planLabel}」\n打开看看你的命局能量 → ${opts.url}`;
    return { text, title, description };
  }
  const description = opts.dayMaster
    ? `${opts.dayMaster}. Explore my Bazi brief on ${brand}.`
    : `I just ran a Bazi ${opts.planLabel} on ${brand}.`;
  return { text: `${description}\n${opts.url}`, title, description };
}

export function buildBriefVibePageHtml(options: ReportPageOptions & { radarFallbackHtml?: string }): string {
  const date = options.generatedAt ?? new Date();
  const locale = options.locale || "zh-CN";
  const zh = isChineseLocale(locale);
  const brandPrimary = siteDisplayName(locale);
  const brandSignature = siteSignature(locale);
  const brandLockup = brandLockupHtml(locale);
  const chart = options.chart || {};
  const name = (options.subjectName || chart.name || (zh ? "访客" : "Guest")).trim() || (zh ? "访客" : "Guest");
  const yearP = chart.year?.gan && chart.year?.zhi ? `${chart.year.gan}${chart.year.zhi}` : "";
  const monthP = chart.month?.gan && chart.month?.zhi ? `${chart.month.gan}${chart.month.zhi}` : "";
  const dayP = chart.day?.gan && chart.day?.zhi ? `${chart.day.gan}${chart.day.zhi}` : "";
  const hourP = chart.hour?.gan && chart.hour?.zhi ? `${chart.hour.gan}${chart.hour.zhi}` : "";
  const pillarsLine = [yearP, monthP, dayP, hourP].filter(Boolean).join(" ");
  const riZhu = (chart.riZhu || chart.day?.gan || "").trim();
  const strengthLabel = chart.strength ? strengthShort(chart.strength, zh ? "zh" : "en") : "";
  const dayMasterLine = chart.dayMasterLine
    || (riZhu
      ? (zh
        ? `代表你的字：${riZhu}${chart.strength ? `　·　${chart.strength}` : ""}`
        : `Day master ${riZhu}${chart.strength ? ` · ${chart.strength}` : ""}`)
      : "");
  const briefCopy = briefCopyFromOptions(options);
  const keywords = extractSectionKeywords(briefCopy).slice(0, 4);
  const gender = genderLabel(chart.gender, zh);
  const upgradeUrl = options.upgradeUrl || DEFAULT_UPGRADE;
  const shareUrl = options.shareUrl || "https://bazi.orasage.com";
  const share = buildShareCopy({
    name,
    dayMaster: dayMasterLine || (zh ? "你的结构速览" : "Your chart brief"),
    planLabel: options.planLabel,
    url: shareUrl,
    locale,
  });
  const pageTitle = `${brandPrimary} · ${options.planLabel} · ${name}`;
  const ogImage = "https://bazi.orasage.com/brand/og.png";
  const issue = yearP ? `ISSUE · ${yearP}` : "ISSUE";

  const wuXing = chart.wuXing && Object.keys(chart.wuXing).length > 0 ? chart.wuXing : null;
  const slices = wuXing ? wxSlices(wuXing) : [];
  const top = slices.slice().sort((a, b) => b.percent - a.percent)[0];
  const panLead = dayMasterLine
    || (zh
      ? `${riZhu || "日主"}${strengthLabel ? ` · ${strengthLabel}` : ""}`
      : `${riZhu || "Day master"}${strengthLabel ? ` · ${strengthLabel}` : ""}`);
  const wxNote = top
    ? (zh
      ? `本局以<span class="hl">${escapeHtml(top.name)}</span>最旺（${top.percent}%）。日主${escapeHtml(riZhu || "—")}${strengthLabel ? `偏${escapeHtml(strengthLabel)}` : ""}，宜顺着旺气走。`
      : `Peak element <span class="hl">${escapeHtml(top.name)}</span> (${top.percent}%). Day master ${escapeHtml(riZhu || "—")}${strengthLabel ? ` · ${escapeHtml(strengthLabel)}` : ""}.`)
    : "";

  const insightChips = keywords.map((c) => `<span class="bv-chip insight" style="display:inline-block;margin:4px 6px 0 0;padding:4px 10px;border:1px solid var(--ink-200);border-radius:2px;font-size:12px;color:var(--ink-700)">${escapeHtml(c)}</span>`).join("");

  const panHtml = renderPanSection({ zh, chart, lead: panLead, n: "一" });
  const wxHtml = slices.length
    ? renderWxTriptych({ zh, slices, note: wxNote, n: "二" }) + renderXijiCards({
      zh,
      favorable: chart.favorable,
      unfavorable: chart.unfavorable,
    })
    : (options.radarFallbackHtml
      ? `<section class="sec" data-reveal data-dom-id="simple-elements"><div class="sec-h"><span class="sec-n">二</span><h2>${zh ? "五行分布" : "Five Elements"}</h2><span class="en">FIVE ELEMENTS</span></div>${options.radarFallbackHtml}</section>`
      : "");

  const insightHtml = `
<section class="sec hide-detailed" data-reveal data-dom-id="simple-insight">
  <div class="sec-h">
    <span class="sec-n">三</span>
    <h2>${zh ? "命理速览" : "Brief insight"}</h2>
    <span class="en">INSIGHT</span>
  </div>
  <p class="analysis">${escapeHtml(briefCopy || (zh ? "这套四柱给出了你眼下的结构轮廓。" : "These four pillars sketch the structure of this chart."))}</p>
  ${insightChips ? `<div style="margin-top:14px">${insightChips}</div>` : ""}
  ${chart.luckyLine && !briefCopy.includes(chart.luckyLine)
    ? `<p class="analysis" style="margin-top:12px">${escapeHtml(chart.luckyLine)}</p>`
    : ""}
</section>`;

  const ctaHtml = `
<section class="xm-cta" data-dom-id="simple-cta" data-reveal>
  <h3>${zh ? "查看完整命理报告" : "Unlock the full reading"}</h3>
  <p class="sub">${zh ? "七大章节 · 旺衰格局 · 大运流年 · 分项建议" : "Seven chapters · strength · decade luck · guidance"}</p>
  <a class="paywall-cta" href="${escapeAttr(upgradeUrl)}">${zh ? "付费解锁详细解读" : "Unlock the full reading"}</a>
  <p class="hint">${zh ? "安全支付 · 永久保存" : "Secure checkout · kept with this chart"}</p>
  <button type="button" class="share-link" data-share-open>${zh ? "分享给朋友" : "Share with a friend"}</button>
</section>`;

  return `<!doctype html>
<html lang="${escapeAttr(locale)}" class="brief-vibe" data-report-tier="free" data-brief-layout="v9" data-brief-skin="xuanmo">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#FBF8F1">
<script>(function(){try{var h=document.documentElement;if(h.hasAttribute("data-orasage-tablet-shell")||h.classList.contains("orasage-native-shell"))return;var m=document.querySelector('meta[name="viewport"]');if(m&&m.getAttribute("data-orasage-pc-viewport")){m.removeAttribute("data-orasage-pc-viewport");var c=m.getAttribute("content")||"";if(/width\\s*=\\s*1024/i.test(c))m.setAttribute("content","width=device-width, initial-scale=1, maximum-scale=5, viewport-fit=cover")}var sw=Math.min(screen.width||0,screen.height||0),lw=Math.max(screen.width||0,screen.height||0),iw=window.innerWidth||0,ih=window.innerHeight||0,short=Math.min(iw,ih),long=Math.max(iw,ih);var tablet=(sw>=600&&lw>=900)||(short>=600&&long>=900)||iw>=768;try{tablet=tablet||window.matchMedia("(min-width:600px) and (min-height:600px)").matches||window.matchMedia("(min-width:768px)").matches}catch(e){}if(!tablet)return;h.setAttribute("data-orasage-pc-nav","1")}catch(e){}})();</script>
<link rel="manifest" href="/manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="八字">
<title>${escapeHtml(pageTitle)}</title>
<meta name="description" content="${escapeAttr(share.description)}">
<meta property="og:site_name" content="${escapeAttr(brandSignature)}">
<meta property="og:type" content="article">
<meta property="og:title" content="${escapeAttr(share.title)}">
<meta property="og:description" content="${escapeAttr(share.description)}">
<meta property="og:url" content="${escapeAttr(shareUrl)}">
<meta property="og:image" content="${escapeAttr(ogImage)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Noto+Serif+SC:wght@400;500;600;700&family=Noto+Sans+SC:wght@300;400;500;600&display=swap" rel="stylesheet">
<style>${BRIEF_VIBE_CSS}</style>
</head>
<body data-mode="simple">
${renderBgLayer()}
${renderTopbar({ zh, brand: brandPrimary, mode: "simple", upgradeUrl })}
${renderFrameOpen()}
${renderHero({ zh, name, chart, gender, briefLead: chart.luckyLine || strengthLabel })}
${panHtml}
${wxHtml}
${insightHtml}
${ctaHtml}
${renderFrameClose()}
<footer class="xm-footer" data-dom-id="simple-footer">
  <div class="brand">${brandLockup}</div>
  <div class="meta">
    ${escapeHtml(copyrightLine(locale, date.getFullYear()))}<br>
    ${zh
      ? `本报告由 ${escapeHtml(brandSignature)} 生成，仅作文化娱乐参考，不作为人生决策依据。`
      : `Generated by ${escapeHtml(brandSignature)} for cultural exploration only.`}<br>
    <a href="${zh ? "https://orasage.com/zh-CN" : "https://orasage.com/en"}">orasage.com</a>
    · <a href="${zh ? "https://bazi.orasage.com/?lang=zh-CN" : "https://bazi.orasage.com/?lang=en"}">${zh ? "八字排盘" : "Bazi"}</a>
  </div>
</footer>

<button type="button" class="fab-share" data-share-open aria-label="Share">${zh ? "分享" : "Share"}</button>
<div class="share-overlay" id="shareOverlay" role="dialog" aria-modal="true" aria-labelledby="shareSheetTitle">
  <div class="share-sheet">
    <div class="share-sheet-head">
      <div>
        <h2 class="share-sheet-title" id="shareSheetTitle">${zh ? "分享我的八字速览" : "Share this reading"}</h2>
      </div>
      <button type="button" class="share-close" data-share-close aria-label="Close">×</button>
    </div>
    <div class="share-card">
      <div class="share-card-brand">${brandLockup}</div>
      <div class="share-card-headline">${escapeHtml(name)}</div>
      <p class="share-card-line">${escapeHtml(dayMasterLine || pillarsLine)}</p>
      <p class="share-card-meta">${escapeHtml(options.planLabel)}${pillarsLine ? ` · ${escapeHtml(pillarsLine)}` : ""}</p>
    </div>
    <div class="share-copy-box" id="shareCopyPreview">${escapeHtml(share.text)}</div>
    <div class="share-actions">
      <button type="button" class="share-btn primary" id="shareCopyAll">${zh ? "复制分享文案" : "Copy caption"}</button>
      <button type="button" class="share-btn" id="shareCopyLink">${zh ? "复制链接" : "Copy link"}</button>
      <button type="button" class="share-btn" id="shareNative">${zh ? "系统分享" : "Native share"}</button>
      <button type="button" class="share-btn" id="shareWechat">${zh ? "微信 / 朋友圈" : "WeChat"}</button>
    </div>
    <div class="share-platforms">
      <button type="button" class="share-platform" id="shareWeibo">微博</button>
      <button type="button" class="share-platform" id="shareX">X</button>
      <button type="button" class="share-platform" id="shareFacebook">Facebook</button>
      <button type="button" class="share-platform" id="shareLinkedIn">LinkedIn</button>
      <button type="button" class="share-platform" id="shareTelegram">Telegram</button>
      <button type="button" class="share-platform" id="shareEmail">Email</button>
    </div>
  </div>
</div>
<div class="share-toast" id="shareToast" role="status"></div>
${renderShareScript({ shareUrl, shareText: share.text, shareTitle: share.title })}
${revealScript()}
</body>
</html>`;
}

function decodeEntities(text: string): string {
  return text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'");
}

function extractLeftoverCopy(mainHtml: string): string {
  const leftover = mainHtml
    .replace(/<section class="section section-mingpan"[\s\S]*?<\/section>/g, " ")
    .replace(/<section class="section section-elements[^"]*"[\s\S]*?<\/section>/g, " ")
    .replace(/<section class="sec"[^>]*id="pan"[\s\S]*?<\/section>/g, " ")
    .replace(/<section class="sec"[^>]*data-dom-id="simple-elements"[\s\S]*?<\/section>/g, " ")
    .replace(/<section class="sec"[^>]*data-dom-id="simple-pillars"[\s\S]*?<\/section>/g, " ")
    .replace(/<article class="bv-card" data-dom-id="simple-pillars"[\s\S]*?<\/article>/g, " ")
    .replace(/<article class="bv-card" data-dom-id="simple-elements"[\s\S]*?<\/article>/g, " ")
    .replace(/<article class="bv-cta"[\s\S]*?<\/article>/g, " ")
    .replace(/<section class="xm-cta"[\s\S]*?<\/section>/g, " ")
    .replace(/<section class="product-rec"[\s\S]*?<\/section>/g, " ")
    .replace(/<section class="paywall-section"[\s\S]*?<\/section>/g, " ");
  const insight = leftover.match(/data-dom-id="simple-insight"[\s\S]*?<p[^>]*>([\s\S]*?)<\/p>/);
  if (insight?.[1]) return condenseBriefCopy(decodeEntities(insight[1].replace(/<[^>]+>/g, " ")));
  const analysis = leftover.match(/<p class="analysis">([\s\S]*?)<\/p>/);
  if (analysis?.[1]) return condenseBriefCopy(decodeEntities(analysis[1].replace(/<[^>]+>/g, " ")));
  const note = leftover.match(/section-brief-note[\s\S]*?<p>([\s\S]*?)<\/p>/);
  if (note?.[1]) return condenseBriefCopy(decodeEntities(note[1].replace(/<[^>]+>/g, " ")));
  const bodies = [...leftover.matchAll(/<div class="section-body">([\s\S]*?)<\/div>/g)]
    .map((m) => m[1])
    .join(" ");
  if (bodies.trim()) return condenseBriefCopy(bodies.replace(/<[^>]+>/g, " "));
  const stripped = leftover
    .replace(/<h[1-3][^>]*>[\s\S]*?<\/h[1-3]>/g, " ")
    .replace(/<p class="section-subtitle">[\s\S]*?<\/p>/g, " ")
    .replace(/<div class="section-number">[\s\S]*?<\/div>/g, " ");
  return condenseBriefCopy(stripped.replace(/<[^>]+>/g, " "));
}

function extractPillarMap(html: string): Pick<ReportChartMeta, "year" | "month" | "day" | "hour"> {
  const gans = [...html.matchAll(/class="[^"]*mp-gan[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1].trim());
  const zhis = [...html.matchAll(/class="[^"]*mp-zhi[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1].trim());
  const labels = [...html.matchAll(/class="[^"]*mp-label[^"]*"[^>]*>([^<]+)</g)].map((m) => m[1]);
  const out: Pick<ReportChartMeta, "year" | "month" | "day" | "hour"> = {};
  const keys = ["year", "month", "day", "hour"] as const;
  for (let i = 0; i < Math.min(gans.length, zhis.length, 4); i++) {
    const label = labels[i] || "";
    const mapped = /年/.test(label) ? "year"
      : /月/.test(label) ? "month"
      : /日/.test(label) ? "day"
      : /时|時|Hour/.test(label) ? "hour"
      : keys[i];
    out[mapped] = { gan: gans[i], zhi: zhis[i] };
  }
  return out;
}

function extractWuXing(html: string): Record<string, number> | undefined {
  const fromBars: Record<string, number> = {};
  for (const m of html.matchAll(/bv-bar-head[\s\S]*?<span>([木火土金水])<\/span>[\s\S]*?bv-bar-val">([\d.]+)/g)) {
    fromBars[m[1]] = Number(m[2]);
  }
  if (Object.keys(fromBars).length >= 3) return fromBars;
  const fromItems: Record<string, number> = {};
  for (const m of html.matchAll(/element-symbol[^>]*>([木火土金水])[\s\S]*?element-percent[^>]*>(\d+)\s*%/g)) {
    fromItems[m[1]] = Number(m[2]);
  }
  if (Object.keys(fromItems).length >= 3) return fromItems;
  const fromRadar: Record<string, number> = {};
  for (const m of html.matchAll(/>([木火土金水])\s+([\d.]+)</g)) {
    fromRadar[m[1]] = Number(m[2]);
  }
  if (Object.keys(fromRadar).length >= 3) return fromRadar;
  return undefined;
}

function extractList(html: string, re: RegExp): string[] {
  const m = html.match(re);
  if (!m?.[1]) return [];
  return m[1].split(/[、,，/\s]+/).map((s) => s.trim()).filter((s) => /[木火土金水]/.test(s));
}

/**
 * 已落盘的免费 brief-vibe 页：只刷新内联 CSS（皮肤/平板排版），不重写正文。
 * 版本标记 brief-vibe-css:<ver> 已是当前则原样返回。
 */
export function refreshBriefVibeEmbeddedCss(html: string): string {
  const head = html.slice(0, 2000);
  if (!/data-report-tier=["']free["']/.test(head)) return html;
  if (!/brief-vibe/.test(html.slice(0, 4000))) return html;
  const marker = `xuanmo-css:${BRIEF_VIBE_CSS_VERSION}`;
  const legacyMarker = `brief-vibe-css:${BRIEF_VIBE_CSS_VERSION}`;
  if (html.includes(marker) || html.includes(legacyMarker)) return html;
  if (!/\.bv-main\{|\.frame\{|--ink-900:/.test(html)) return html;
  const next = html.replace(
    /<style>([\s\S]*?)<\/style>/,
    (full, body: string) => (
      /\.bv-main\{|\.frame\{|--ink-900:/.test(body) ? `<style>${BRIEF_VIBE_CSS}</style>` : full
    ),
  );
  return next === html ? html : next;
}

/**
 * 从旧免费杂志 / v2–v8 页抽出数据，重排成 v9 玄墨 Demo 简版。
 * 已是 v9 + xuanmo：只刷新内联 CSS。
 */
export function relayoutFreeBriefToVibe(html: string): string {
  const head = html.slice(0, 1800);
  if (!/data-report-tier=["']free["']/.test(head)) return html;
  if (
    /data-brief-layout=["']v9["']/.test(head)
    && /data-brief-skin=["']xuanmo["']/.test(head)
    && /brief-vibe/.test(html.slice(0, 4000))
  ) {
    return refreshBriefVibeEmbeddedCss(html);
  }
  if (!/<main[\s\S]*<\/main>/i.test(html) && !/<section class="section/.test(html) && !/class="frame"/.test(html)) {
    return html;
  }

  const locale = (html.match(/<html[^>]*\slang="([^"]+)"/) || [])[1] || "zh-CN";
  const shareUrl = (html.match(/property="og:url"\s+content="([^"]+)"/) || [])[1]
    || (html.match(/https:\/\/bazi\.orasage\.com\/reports\/reading_[^"'\s<]+/) || [])[0]
    || "https://bazi.orasage.com";
  const upgradeUrl = (html.match(/class="paywall-cta" href="([^"]+)"/) || [])[1]
    || DEFAULT_UPGRADE;
  const name = decodeEntities(
    (html.match(/class="hanzi"[^>]*>([^<]+)/) || [])[1]
    || (html.match(/class="hero-person-name"[^>]*>([^<]+)/) || [])[1]
    || (html.match(/class="bv-h2"[^>]*>([^<]+)的命运速读/) || [])[1]
    || (html.match(/class="bv-h2"[^>]*>([^<]+)的命盘速读/) || [])[1]
    || (html.match(/class="share-card-headline"[^>]*>([^<]+)/) || [])[1]
    || "",
  );
  const birthStr = decodeEntities((html.match(/hero-person-row[\s\S]{0,400}?<span>([^<]*\d[^<]*)<\/span>/) || [])[1] || "");
  const mainMatch = html.match(/<main[^>]*>([\s\S]*?)<\/main>/);
  const copy = extractLeftoverCopy(mainMatch?.[1] || html);
  const pillars = extractPillarMap(html);
  const wuXing = extractWuXing(html);
  const radarFallback = wuXing
    ? undefined
    : html.match(/<div class="wx-radar-wrap">[\s\S]*?<\/svg>\s*(?:<p class="wx-radar-caption">[\s\S]*?<\/p>\s*)?<\/div>/)?.[0];
  const riZhu = (html.match(/代表你的字：([甲乙丙丁戊己庚辛壬癸])/) || [])[1]
    || pillars.day?.gan
    || "";
  const strength = (html.match(/身强|身弱|偏补|偏耗|身中和|Support-heavy|Drain-heavy/) || [])[0] || "";
  const favorable = extractList(html, /喜用[：:]?\s*([木火土金水、,，\s]+)/);
  const unfavorable = extractList(html, /忌神[：:]?\s*([木火土金水、,，\s]+)/);
  const luckyLine = decodeEntities((html.match(/方向提示[\s\S]*?<p>([^<]+)/) || [])[1] || "");
  const gender = (html.match(/男命|女命/) || [])[0] || "";

  return buildBriefVibePageHtml({
    planLabel: locale.startsWith("zh") ? "结构速览" : "Structure Brief",
    reportContent: copy,
    subjectName: name || undefined,
    shareUrl,
    showUpgrade: true,
    upgradeUrl: decodeEntities(upgradeUrl),
    locale,
    tier: "free",
    chart: {
      name: name || undefined,
      birthStr: birthStr || undefined,
      gender: gender === "男命" ? "male" : gender === "女命" ? "female" : undefined,
      riZhu: riZhu || undefined,
      strength: strength || undefined,
      year: pillars.year,
      month: pillars.month,
      day: pillars.day,
      hour: pillars.hour,
      wuXing,
      luckyLine: luckyLine || undefined,
      favorable: favorable.length ? favorable : undefined,
      unfavorable: unfavorable.length ? unfavorable : undefined,
    },
    radarFallbackHtml: radarFallback,
  });
}
