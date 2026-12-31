/**
 * 每条占卜记录（readingId）对应一份固定报告 HTML —— 全站唯一静态报告文件名约定。
 * 排盘后直接写入 paid 全文；旧 free 简版打开时去掉付费墙并裁成简版。
 * 详情页 / iframe / 用户中心 / 分享链接 全部指向这一份（reading_*.html）。
 * 不再生成 report_* 或 chart_*。
 */

import fs from "fs";
import path from "path";
import { buildReportPageHtml, type ReportChartMeta, type ReportProductRecommend } from "./reportHtml.ts";
import { resolveReportsDir } from "./_core/reportsDir.ts";
import { parseReportTierFromHtml } from "./reportUnlock.ts";
import { relayoutFreeBriefHtml } from "./reportHtml.ts";
import { XUANMO_REPORT_CSS } from "./reportXuanmoStyles.ts";

import { appendChannelQuery, normalizeChannelCode } from "../../shared/sales-channels/index.ts";

const BAZI_PUBLIC_URL = (process.env.BAZI_PUBLIC_URL ?? "https://bazi.orasage.com").replace(/\/$/, "");
const SHOP_PUBLIC_URL = (process.env.SHOP_PUBLIC_URL ?? "https://shop.orasage.com").replace(/\/$/, "");
/** 旧简版 CTA 曾指向详细解读 SKU；新报告不再写入该结账链接。 */
const BAZI_UNLOCK_SKU = "report-bazi-basic";

/** 旧简版「付费解锁」结账 URL；仅用于识别/改写历史 HTML，新报告不再生成。 */
export function buildUnlockCheckoutUrl(
  readingId: string,
  locale = "zh-CN",
  channelCode?: string | null,
): string {
  const lang = locale.startsWith("zh") ? "zh-CN" : locale === "pt-BR" ? "pt-BR" : "en";
  const returnUrl = `${BAZI_PUBLIC_URL}/classic?paid=1&restore=1&lang=${encodeURIComponent(lang)}&readingId=${encodeURIComponent(readingId)}`;
  const qs = new URLSearchParams({
    sku: BAZI_UNLOCK_SKU,
    return: returnUrl,
    appSource: "bazi",
    planType: "basic",
    readingId,
    locale: lang,
    lang,
    context: locale.startsWith("zh") ? "八字深度解读" : "Bazi full reading",
  });
  return appendChannelQuery(
    `${SHOP_PUBLIC_URL}/checkout?${qs.toString()}`,
    normalizeChannelCode(channelCode),
  );
}

export type ReportTier = "free" | "paid";

/** readingId → 安全文件名（不含扩展名） */
export function readingReportFileId(readingId: string): string {
  const raw = readingId.trim();
  if (!raw) throw new Error("readingId required for per-user report");
  const safe = raw
    .replace(/[^a-zA-Z0-9._:-]/g, "_")
    .replace(/:/g, "_")
    .slice(0, 96);
  return `reading_${safe}`;
}

export function resolveReadingReportPaths(readingId: string) {
  const reportId = readingReportFileId(readingId);
  const fileName = `${reportId}.html`;
  const reportsDir = resolveReportsDir();
  const absolutePath = path.join(reportsDir, fileName);
  const payloadPath = path.join(reportsDir, `${reportId}.payload.json`);
  const reportPath = `/reports/${fileName}`;
  const reportUrl = `${BAZI_PUBLIC_URL}${reportPath}`;
  return { reportId, fileName, reportsDir, absolutePath, payloadPath, reportPath, reportUrl };
}

/** 旁路 payload：auth upsert 失败时 report-job 仍可从磁盘恢复生成 paid */
export function writeReadingPayloadSidecar(
  readingId: string,
  payload: { type: "single" | "couple"; lang?: string; resultData: Record<string, unknown> },
) {
  const paths = resolveReadingReportPaths(readingId);
  fs.mkdirSync(paths.reportsDir, { recursive: true });
  fs.writeFileSync(
    paths.payloadPath,
    JSON.stringify({ readingId, ...payload, savedAt: new Date().toISOString() }),
    "utf-8",
  );
  return paths.payloadPath;
}

export function readReadingPayloadSidecar(readingId: string): {
  type: "single" | "couple";
  lang?: string;
  resultData: Record<string, unknown>;
} | null {
  const paths = resolveReadingReportPaths(readingId);
  if (!fs.existsSync(paths.payloadPath)) return null;
  try {
    const raw = JSON.parse(fs.readFileSync(paths.payloadPath, "utf8")) as {
      type?: string;
      lang?: string;
      resultData?: Record<string, unknown>;
    };
    if ((raw.type !== "single" && raw.type !== "couple") || !raw.resultData) return null;
    return { type: raw.type, lang: raw.lang, resultData: raw.resultData };
  } catch {
    return null;
  }
}

export function readReportTier(absolutePath: string): ReportTier | null {
  if (!fs.existsSync(absolutePath)) return null;
  const html = fs.readFileSync(absolutePath, "utf8");
  return parseReportTierFromHtml(html) ?? "paid";
}

export type WriteReadingReportOpts = {
  readingId: string;
  tier: ReportTier;
  planLabel: string;
  reportContent: string;
  subjectName?: string;
  locale?: string;
  chart?: ReportChartMeta | null;
  productRecommend?: ReportProductRecommend | null;
  /** 已是 paid 时默认拒绝被 free 覆盖 */
  allowDowngrade?: boolean;
  /** 已有文件也重写（迁移脚本）；默认跳过，避免用户再次进入时重新生成 */
  force?: boolean;
};

export function rewriteStalePaywallHref(html: string, readingId: string, locale = "zh-CN"): string {
  const href = buildUnlockCheckoutUrl(readingId, locale)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;");
  return html.replace(
    /(<a class="paywall-cta" href=")[^"]*(")/,
    `$1${href}$2`,
  );
}

const STRUCTURAL_TOC = /四柱命盘|Four Pillars|五行分布|Elements|方向提示|Direction/;
const WEEKLY_TOC = /行动建议|Actions|本周/;

function sectionToc(block: string): string {
  return (block.match(/data-toc="([^"]*)"/) || [])[1] || "";
}

function isWeeklySection(block: string): boolean {
  const head = block.slice(0, 900);
  return (
    head.includes("section-weekly") ||
    head.includes('class="weekly-timeline"') ||
    WEEKLY_TOC.test(sectionToc(block))
  );
}

function isStructuralSection(block: string): boolean {
  const head = block.slice(0, 500);
  return (
    head.includes("section-mingpan") ||
    head.includes("section-elements") ||
    STRUCTURAL_TOC.test(sectionToc(block))
  );
}

function rebuildToc(sections: string[]): string {
  const items: string[] = [];
  let n = 0;
  for (const block of sections) {
    const id = (block.match(/id="(section-[^"]+)"/) || [])[1];
    const toc = sectionToc(block);
    if (!id || !toc) continue;
    n += 1;
    const num = String(n).padStart(2, "0");
    const active = n === 1 ? " active" : "";
    items.push(
      `<li class="toc-item${active}" data-section="${id}"><a href="#${id}"><span class="toc-num">${num}</span>${toc}</a></li>`,
    );
  }
  return items.join("\n");
}

/**
 * 旧免费页曾按详版排版（标题「你的命局解读」+ 周运 + 额外章节）。
 * 打开时裁成与现网简版一致：两条叙述 + 命盘/五行 + 一条方向提示。
 */
export function briefifyStaleFreeReportHtml(html: string): string {
  const head = html.slice(0, 1600);
  if (/data-report-tier=["']paid["']/.test(head)) return html;
  const stale =
    html.includes("你的命局解读") ||
    html.includes("Your Bazi Reading") ||
    html.includes('class="weekly-timeline"');
  if (!stale) return html;

  let out = html
    .replaceAll("你的命局解读", "你的结构速览")
    .replaceAll("Your Bazi Reading", "Your chart brief");

  const mainMatch = out.match(/<main>([\s\S]*?)<\/main>/);
  if (!mainMatch) return out;

  const chunks = mainMatch[1].split(/(?=<section\b)/);
  const kept: string[] = [];
  let narratives = 0;
  let keptDirection = false;
  for (const chunk of chunks) {
    if (!chunk.trim()) {
      kept.push(chunk);
      continue;
    }
    if (!chunk.startsWith("<section")) {
      kept.push(chunk);
      continue;
    }
    if (isWeeklySection(chunk)) continue;
    const toc = sectionToc(chunk);
    if (/方向提示|Direction/.test(toc)) {
      if (keptDirection) continue;
      keptDirection = true;
      kept.push(chunk);
      continue;
    }
    if (isStructuralSection(chunk)) {
      kept.push(chunk);
      continue;
    }
    narratives += 1;
    if (narratives <= 2) kept.push(chunk);
  }

  out = out.replace(mainMatch[1], kept.join(""));
  const tocHtml = rebuildToc(kept.filter((c) => c.startsWith("<section")));
  if (tocHtml) {
    out = out.replace(/<ul class="toc-list">[\s\S]*?<\/ul>/, `<ul class="toc-list">${tocHtml}</ul>`);
  }
  return out;
}

function stripPaywallUi(html: string): string {
  return html
    .replace(/<section class="xm-cta"[\s\S]*?<\/section>/g, "")
    .replace(/<section class="paywall-section"[\s\S]*?<\/section>/g, "")
    .replace(/<article class="bv-cta"[\s\S]*?<\/article>/g, "")
    .replace(/<a class="paywall-cta"[^>]*>[\s\S]*?<\/a>/g, "");
}

/** 已落盘详版：刷新玄墨 CSS，并去掉会破坏阅读的旧排版痕迹。不重写 AI 正文结构。 */
export function polishServedPaidReportHtml(html: string): string {
  const head = html.slice(0, 2000);
  if (!/data-report-tier=["']paid["']/.test(head)) return html;
  if (!/report-xuanmo/.test(html.slice(0, 4000))) return html;
  let out = html;
  const marker = "xuanmo-css:v10-detail-polish";
  if (!out.includes(marker) && /<style>[\s\S]*?<\/style>/.test(out)) {
    out = out.replace(/<style>[\s\S]*?<\/style>/, `<style>${XUANMO_REPORT_CSS}</style>`);
  }
  out = out.replace(/Key Signals/g, "要点");
  out = out.replace(/喜用神 · FAVORED/g, "喜用神").replace(/忌神 · AVERSED/g, "忌神").replace(/日主 · DAY MASTER/g, "日主");
  out = out.replace(/\[(?:OraSage|海棠未眠)[：:][^\]]*\]/g, "");
  out = out.replace(/(日柱)\s*·\s*日主/g, "$1");
  out = swapPanStemAboveBranch(out);
  out = out.replace(/(<div class="luopan"[\s\S]*?<\/svg>)/, (svg) =>
    svg.replace(/<text\b[^>]*>[^<]*　(?![^<]*%)[^<]*<\/text>/g, ""),
  );
  return out;
}

function sliceBalancedDiv(html: string, start: number): string | null {
  if (!html.startsWith("<div", start)) return null;
  let i = start;
  let depth = 0;
  while (i < html.length) {
    const nextOpen = html.indexOf("<div", i);
    const nextClose = html.indexOf("</div>", i);
    if (nextClose < 0) return null;
    if (nextOpen >= 0 && nextOpen < nextClose) {
      depth += 1;
      i = nextOpen + 4;
    } else {
      depth -= 1;
      i = nextClose + 6;
      if (depth === 0) return html.slice(start, i);
    }
  }
  return null;
}

function swapPanStemAboveBranch(html: string): string {
  const zhiStart = html.indexOf('<div class="row zhi"');
  const ganStart = html.indexOf('<div class="row tian"');
  if (zhiStart < 0 || ganStart < 0 || ganStart < zhiStart) return html;
  const zhi = sliceBalancedDiv(html, zhiStart);
  const gan = sliceBalancedDiv(html, ganStart);
  if (!zhi || !gan) return html;
  const between = html.slice(zhiStart + zhi.length, ganStart);
  return html.slice(0, zhiStart) + gan + between + zhi + html.slice(ganStart + gan.length);
}

/** 旧免费页：详版正文裁成简版，并去掉付费墙；打开时不再导向结账。 */
export function maybeRewriteServedReportHtml(fileName: string, html: string, locale = "zh-CN"): string {
  void fileName;
  void locale;
  const head = html.slice(0, 1600);
  if (/data-report-tier=["']paid["']/.test(head)) return polishServedPaidReportHtml(html);
  const out = relayoutFreeBriefHtml(briefifyStaleFreeReportHtml(html));
  return stripPaywallUi(out);
}

export function writeReadingReportHtml(opts: WriteReadingReportOpts) {
  const paths = resolveReadingReportPaths(opts.readingId);
  const exists = fs.existsSync(paths.absolutePath);
  const existingTier = exists ? readReportTier(paths.absolutePath) : null;
  if (existingTier === "paid" && opts.tier === "free" && !opts.allowDowngrade) {
    return { ...paths, reused: true as const, skipped: true as const, tier: "paid" as const };
  }
  if (exists && opts.tier === "free" && !opts.force) {
    const existingHtml = fs.readFileSync(paths.absolutePath, "utf8");
    const staleDetailedFree =
      existingHtml.includes("你的命局解读") || existingHtml.includes('class="weekly-timeline"');
    if (!staleDetailedFree) {
      return {
        ...paths,
        reused: true as const,
        skipped: true as const,
        tier: (existingTier ?? "free") as ReportTier,
      };
    }
  }

  const html = buildReportPageHtml({
    planLabel: opts.planLabel,
    reportContent: opts.reportContent,
    subjectName: opts.subjectName,
    generatedAt: new Date(),
    shareUrl: paths.reportUrl,
    showUpgrade: false,
    locale: opts.locale || "zh-CN",
    readingId: opts.readingId,
    chart: opts.chart ?? null,
    productRecommend: opts.productRecommend ?? null,
    tier: opts.tier,
  });
  fs.mkdirSync(paths.reportsDir, { recursive: true });
  fs.writeFileSync(paths.absolutePath, html, "utf-8");
  return { ...paths, reused: false as const, skipped: false as const, tier: opts.tier };
}
