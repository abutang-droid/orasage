/**
 * Shared HTML fragments for 玄墨 brief + detailed Bazi reports
 * (layout from docs/design-system/OraSage-Bazi-Demo.html).
 */

import type { ReportChartMeta } from "./reportHtml.ts";

const WX_ORDER = ["木", "火", "土", "金", "水"] as const;
type WxName = (typeof WX_ORDER)[number];

const WX_HEX: Record<WxName, string> = {
  木: "#3F6B54",
  火: "#9E2B25",
  土: "#8C6A3F",
  金: "#8A8172",
  水: "#2B3A44",
};

const WX_CLASS: Record<string, string> = {
  木: "w",
  火: "f",
  土: "e",
  金: "m",
  水: "x",
};

const GAN_WX: Record<string, WxName> = {
  甲: "木", 乙: "木", 丙: "火", 丁: "火", 戊: "土", 己: "土",
  庚: "金", 辛: "金", 壬: "水", 癸: "水",
};

const ZHI_WX: Record<string, WxName> = {
  寅: "木", 卯: "木",
  巳: "火", 午: "火",
  辰: "土", 戌: "土", 丑: "土", 未: "土",
  申: "金", 酉: "金",
  子: "水", 亥: "水",
};

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function escapeAttr(text: string): string {
  return escapeHtml(text).replace(/'/g, "&#39;");
}

function roundPercents(values: number[]): number[] {
  const total = values.reduce((a, b) => a + b, 0);
  if (total <= 0) return values.map(() => 0);
  const raw = values.map((v) => (v / total) * 100);
  const floors = raw.map((v) => Math.floor(v + 1e-9));
  let remain = 100 - floors.reduce((a, b) => a + b, 0);
  const order = raw
    .map((v, i) => ({ i, frac: v - Math.floor(v + 1e-9) }))
    .sort((a, b) => b.frac - a.frac || a.i - b.i);
  const out = [...floors];
  for (let k = 0; k < remain; k++) out[order[k].i] += 1;
  return out;
}

export type WxSlice = { name: WxName; value: number; percent: number; barPct: number };

export function wxSlices(wuXing: Record<string, number>): WxSlice[] {
  const values = WX_ORDER.map((k) => {
    const n = Number(wuXing[k] ?? 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  });
  const percents = roundPercents(values);
  const max = Math.max(...values, 0.001);
  return WX_ORDER.map((name, i) => ({
    name,
    value: values[i],
    percent: percents[i],
    barPct: Math.round((values[i] / max) * 100),
  }));
}

function wxDot(wx: string | undefined): string {
  const c = wx ? WX_CLASS[wx] : "";
  return c ? `<i class="${c}"></i>` : "";
}

export function renderTopbar(opts: {
  zh: boolean;
  brand: string;
  mode: "simple" | "detailed";
  upgradeUrl?: string;
}): string {
  const { zh, brand, mode, upgradeUrl } = opts;
  const simpleCls = mode === "simple" ? " active" : "";
  const detailCls = mode === "detailed" ? " active" : "";
  const detailInner = mode === "detailed"
    ? `<span class="active" role="tab" aria-selected="true">${zh ? "详细" : "Full"}</span>`
    : upgradeUrl
      ? `<a href="${escapeAttr(upgradeUrl)}" role="tab">${zh ? "详细" : "Full"}</a>`
      : `<span role="tab">${zh ? "详细" : "Full"}</span>`;
  return `
<header class="topbar">
  <svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>
  <div class="brand">${escapeHtml(brand)} <small>BAZI</small></div>
  <div class="tabs" role="tablist" aria-label="${zh ? "报告版本" : "Report mode"}">
    <span class="${simpleCls.trim()}" role="tab" aria-selected="${mode === "simple"}">${zh ? "简版" : "Brief"}</span>
    ${detailInner}
  </div>
</header>`;
}

export function renderHero(opts: {
  zh: boolean;
  name: string;
  chart: ReportChartMeta;
  gender: string;
  briefLead?: string;
}): string {
  const { zh, name, chart, gender, briefLead } = opts;
  const riZhu = (chart.riZhu || chart.day?.gan || "").trim();
  const riWx = GAN_WX[riZhu] || "";
  const yearP = chart.year?.gan && chart.year?.zhi ? `${chart.year.gan}${chart.year.zhi}` : "";
  const monthP = chart.month?.gan && chart.month?.zhi ? `${chart.month.gan}${chart.month.zhi}` : "";
  const dayP = chart.day?.gan && chart.day?.zhi ? `${chart.day.gan}${chart.day.zhi}` : "";
  const hourP = chart.hour?.gan && chart.hour?.zhi ? `${chart.hour.gan}${chart.hour.zhi}` : "";
  const pillarsLine = [yearP, monthP, dayP, hourP].filter(Boolean).join("　");
  const meta = [gender, chart.birthStr, chart.birthplace].filter(Boolean);
  const fav = (chart.favorable || []).join(zh ? "　" : " · ");
  const unfav = (chart.unfavorable || []).join(zh ? "　" : " · ");

  const mini = [
    { label: zh ? "年柱" : "Year", p: chart.year, special: false },
    { label: zh ? "月柱" : "Month", p: chart.month, special: false },
    { label: zh ? "日柱" : "Day", p: chart.day, special: true },
    { label: zh ? "时柱" : "Hour", p: chart.hour, special: false },
  ].filter((c) => c.p?.gan && c.p?.zhi).map((c) => {
    const gw = GAN_WX[c.p!.gan];
    const zw = ZHI_WX[c.p!.zhi];
    return `<div class="mp${c.special ? " special" : ""}">
      <div class="pl">${c.label}</div>
      ${c.special ? `<div class="rz-mark">${zh ? "日主" : "DM"}</div>` : ""}
      <div class="gz-top">${escapeHtml(c.p!.gan)}</div>
      <div class="gz-bot">${escapeHtml(c.p!.zhi)}</div>
      <div class="wx-row">${wxDot(gw)}${wxDot(zw)}</div>
    </div>`;
  }).join("");

  const xiji = (fav || unfav) ? `
  <div class="hero-xiji">
    ${fav ? `<div class="hx yong"><div class="hl">${zh ? "喜用神 · FAVORED" : "FAVORED"}</div><div class="hv">${escapeHtml(fav)}</div><div class="hsub">${escapeHtml(briefLead || (zh ? "补原局之不足" : "Supports the chart"))}</div></div>` : ""}
    ${unfav ? `<div class="hx ji"><div class="hl">${zh ? "忌神 · AVERSED" : "AVERSED"}</div><div class="hv">${escapeHtml(unfav)}</div><div class="hsub">${zh ? "身旺不宜再生" : "Avoid overfeeding"}</div></div>` : ""}
    ${chart.strength ? `<div class="hx"><div class="hl">${zh ? "日主 · DAY MASTER" : "DAY MASTER"}</div><div class="hv">${escapeHtml(riZhu)}${riWx ? `　${riWx}` : ""}</div><div class="hsub">${escapeHtml(chart.strength)}</div></div>` : ""}
  </div>` : "";

  return `
<div class="hero" data-reveal data-dom-id="simple-hero">
  <div class="hero-grid">
    <div>
      <div class="eyebrow">${zh ? "八字解析" : "BAZI READING"}</div>
      <h1><span class="hanzi">${escapeHtml(name)}</span></h1>
      <div class="meta">
        ${pillarsLine ? `<span><b>${escapeHtml(pillarsLine)}</b></span>` : ""}
        ${meta.map((m) => `<span>${escapeHtml(m)}</span>`).join("")}
      </div>
    </div>
    <div class="hero-right">
      <div class="ri-zhu-card" aria-label="${zh ? `日主 ${riZhu}` : `Day master ${riZhu}`}">
        <div class="gz">${escapeHtml(riZhu || name.slice(0, 1))}</div>
        <div class="lbl">${zh ? "日主" : "DAY"}${riWx ? ` · ${riWx.toUpperCase() === riWx ? riWx : ({ 木: "WOOD", 火: "FIRE", 土: "EARTH", 金: "METAL", 水: "WATER" } as Record<string, string>)[riWx] || riWx}` : ""}</div>
        <div class="seal-mini">${escapeHtml(riZhu || "印")}</div>
      </div>
      ${mini ? `<div class="mini-pillars">${mini}</div>` : ""}
    </div>
  </div>
  ${xiji}
</div>`;
}

/** Simplified four-pillar board (天干/地支 rows) */
export function renderPanSection(opts: {
  zh: boolean;
  chart: ReportChartMeta;
  lead?: string;
  n: string;
}): string {
  const { zh, chart, lead, n } = opts;
  const cols = [
    { label: zh ? "年柱" : "Year", p: chart.year },
    { label: zh ? "月柱" : "Month", p: chart.month },
    { label: zh ? "日柱 · 日主" : "Day", p: chart.day },
    { label: zh ? "时柱" : "Hour", p: chart.hour },
  ].filter((c) => c.p?.gan && c.p?.zhi);
  if (!cols.length) return "";

  const head = `<div class="row head" style="display:contents"><div></div>${cols.map((c) => `<div>${c.label}</div>`).join("")}</div>`;
  const label = `<div class="row label" style="display:contents"><div></div>${cols.map((c) => `<div>${escapeHtml(c.p!.gan)}${escapeHtml(c.p!.zhi)}</div>`).join("")}</div>`;
  const zhi = `<div class="row zhi" style="display:contents"><div>${zh ? "地支" : "Branch"}</div>${cols.map((c) => {
    const w = ZHI_WX[c.p!.zhi];
    return `<div><span class="zhi">${escapeHtml(c.p!.zhi)}</span><div class="wuxing">${wxDot(w)}</div></div>`;
  }).join("")}</div>`;
  const gan = `<div class="row tian" style="display:contents"><div>${zh ? "天干" : "Stem"}</div>${cols.map((c, i) => {
    const w = GAN_WX[c.p!.gan];
    const isDay = i === 2;
    return `<div><span class="tian">${escapeHtml(c.p!.gan)}</span><div class="wuxing">${wxDot(w)}</div>${isDay ? `<div class="shen"><b style="color:var(--cinnabar)">${zh ? "日主" : "DM"}</b></div>` : ""}</div>`;
  }).join("")}</div>`;

  return `
<section class="sec" id="pan" data-reveal data-dom-id="simple-pillars">
  <div class="sec-h">
    <span class="sec-n">${n}</span>
    <h2>${zh ? "四柱排盘" : "Four Pillars"}</h2>
    <span class="en">FOUR PILLARS</span>
  </div>
  ${lead ? `<p class="sec-lead">${escapeHtml(lead)}</p>` : ""}
  <div class="pan" role="table" aria-label="${zh ? "四柱八字排盘" : "Four pillars"}">
    ${head}${label}${zhi}${gan}
  </div>
</section>`;
}

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

/** Pie luopan + ink bars + radar triptych */
export function renderWxTriptych(opts: {
  zh: boolean;
  slices: WxSlice[];
  note?: string;
  n: string;
}): string {
  const { zh, slices, note, n } = opts;
  if (!slices.length) return "";
  const total = slices.reduce((a, s) => a + s.value, 0) || 1;
  const top = [...slices].sort((a, b) => b.value - a.value)[0];

  // pie wedges starting at -90deg (top), clockwise 木→火→土→金→水
  let angle = -90;
  const wedges: string[] = [];
  const seps: string[] = [];
  const labels: string[] = [];
  for (const s of slices) {
    const sweep = (s.value / total) * 360;
    if (sweep <= 0.01) continue;
    const a0 = angle;
    const a1 = angle + sweep;
    const p0 = polar(0, 0, 135, a0);
    const p1 = polar(0, 0, 135, a1);
    const large = sweep > 180 ? 1 : 0;
    wedges.push(
      `<path class="lp-wedge" d="M0 0 L${p0.x.toFixed(1)} ${p0.y.toFixed(1)} A135 135 0 ${large} 1 ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Z" fill="${WX_HEX[s.name]}" fill-opacity=".85"/>`
    );
    seps.push(`<line x1="0" y1="0" x2="${p0.x.toFixed(1)}" y2="${p0.y.toFixed(1)}"/>`);
    const mid = polar(0, 0, 148, a0 + sweep / 2);
    labels.push(
      `<text x="${mid.x.toFixed(1)}" y="${mid.y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="${WX_HEX[s.name]}" font-family="Noto Serif SC, Songti SC, serif" font-weight="500">${s.name}　${s.value % 1 ? s.value.toFixed(1) : s.value}</text>`
    );
    angle = a1;
  }

  const luopan = `
<div class="luopan" aria-label="${zh ? "五行罗盘" : "Five-element compass"}">
  <svg viewBox="-150 -150 300 300">
    <circle cx="0" cy="0" r="142" fill="none" stroke="#CFC8BB" stroke-width="1" stroke-dasharray="2 4"/>
    <circle cx="0" cy="0" r="128" fill="none" stroke="#CFC8BB" stroke-width="1"/>
    <g class="lp-sectors">${wedges.join("")}</g>
    <g stroke="#FBF8F1" stroke-width="1.2" opacity=".9">${seps.join("")}</g>
    <circle cx="0" cy="0" r="62" fill="#FBF8F1"/>
    <circle cx="0" cy="0" r="62" fill="none" stroke="#12100D" stroke-width="1"/>
    <text x="0" y="-14" text-anchor="middle" font-size="11" fill="#6B655C" font-family="Inter, monospace" letter-spacing="2">${zh ? "最　旺" : "PEAK"}</text>
    <text x="0" y="14" text-anchor="middle" font-size="34" fill="${WX_HEX[top.name]}" class="lp-center-text" font-family="Noto Serif SC, Songti SC, serif" font-weight="700">${top.name}</text>
    <text x="0" y="34" text-anchor="middle" font-size="12" fill="#4A443C" font-family="Inter, monospace" class="lp-center-num">${top.percent}%　·　${top.value % 1 ? top.value.toFixed(1) : top.value}</text>
    ${labels.join("")}
  </svg>
</div>`;

  const sorted = [...slices].sort((a, b) => b.value - a.value);
  const bars = `
<div class="mo-bars" aria-label="${zh ? "五行气数条" : "Element bars"}">
  ${sorted.map((s) => `
  <div class="mo-row">
    <div class="mrh" style="color:${WX_HEX[s.name]}">${s.name}</div>
    <div class="mrb"><div class="mri" style="width:${s.barPct}%;background:linear-gradient(90deg,#12100D 0%,#4A443C 60%,${WX_HEX[s.name]} 100%)"></div></div>
    <div class="mrv" style="color:${WX_HEX[s.name]}">${s.value % 1 ? s.value.toFixed(1) : s.value}</div>
  </div>`).join("")}
  <div style="margin-top:12px;font-size:12px;color:#8E877B;font-family:Inter,monospace;letter-spacing:.06em">${zh ? `五行合计　${total % 1 ? total.toFixed(1) : total}　·　${top.name}最旺` : `Total ${total} · peak ${top.name}`}</div>
</div>`;

  const maxVal = Math.max(...slices.map((s) => s.value), 1);
  const R = 120;
  const angles = WX_ORDER.map((_, i) => -90 + i * 72);
  const pts = WX_ORDER.map((name, i) => {
    const s = slices.find((x) => x.name === name)!;
    const p = polar(0, 0, (s.value / maxVal) * R, angles[i]);
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(" ");
  const grid = [1, 0.75, 0.5, 0.25].map((ratio) => {
    const g = WX_ORDER.map((_, i) => {
      const p = polar(0, 0, R * ratio, angles[i]);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(" ");
    return `<polygon points="${g}" fill="none" stroke="#CFC8BB" stroke-width="1"/>`;
  }).join("");
  const dots = WX_ORDER.map((name, i) => {
    const s = slices.find((x) => x.name === name)!;
    const p = polar(0, 0, (s.value / maxVal) * R, angles[i]);
    const lp = polar(0, 0, 136, angles[i]);
    return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${WX_HEX[name]}"/>
      <text x="${lp.x.toFixed(1)}" y="${lp.y.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="13" font-family="Noto Serif SC, Songti SC, serif" font-weight="500" fill="${WX_HEX[name]}">${name}　${s.value % 1 ? s.value.toFixed(1) : s.value}</text>`;
  }).join("");

  const radar = `
<div class="radar" aria-label="${zh ? "五行雷达图" : "Five-element radar"}">
  <svg viewBox="-150 -150 300 300">
    ${grid}
    <polygon class="rd-area" points="${pts}" fill="#12100D" fill-opacity=".12"/>
    <polygon class="rd-outline" points="${pts}" fill="none" stroke="#12100D" stroke-width="1.4"/>
    ${dots}
  </svg>
</div>`;

  const favJi = ""; // filled by caller via separate xiji if needed

  return `
<section class="sec" data-reveal data-dom-id="simple-elements">
  <div class="sec-h">
    <span class="sec-n">${n}</span>
    <h2>${zh ? "五行分布" : "Five Elements"}</h2>
    <span class="en">FIVE ELEMENTS</span>
  </div>
  <div class="wx-triptych">
    ${luopan}
    ${bars}
    ${radar}
  </div>
  ${note ? `<p class="analysis" style="margin-top:26px">${note}</p>` : ""}
  ${favJi}
</section>`;
}

export function renderXijiCards(opts: {
  zh: boolean;
  favorable?: string[];
  unfavorable?: string[];
}): string {
  const fav = (opts.favorable || []).join(opts.zh ? " · " : " · ");
  const unfav = (opts.unfavorable || []).join(opts.zh ? " · " : " · ");
  if (!fav && !unfav) return "";
  return `
  <div class="xiji" role="group" aria-label="${opts.zh ? "喜忌用神" : "Useful / averse"}">
    ${fav ? `<div class="cell yong"><h4>${opts.zh ? "喜　用神" : "Favored"}</h4><div class="words">${escapeHtml(fav)}</div><div class="desc">${opts.zh ? "疏导原局偏旺，补缺扶弱。" : "Supports what the chart lacks."}</div></div>` : ""}
    ${unfav ? `<div class="cell ji"><h4>${opts.zh ? "忌　神" : "Averse"}</h4><div class="words">${escapeHtml(unfav)}</div><div class="desc">${opts.zh ? "过旺则晦，宜减不宜增。" : "Already strong — avoid feeding further."}</div></div>` : ""}
  </div>`;
}

export function renderBgLayer(): string {
  return `
<div class="bg-layer" aria-hidden="true">
  <div class="grain"></div>
</div>`;
}

export function renderFrameOpen(): string {
  return `<div class="frame" data-reveal>
<span class="ca-bl" aria-hidden="true"></span>
<span class="ca-br" aria-hidden="true"></span>
<span class="ca-void" aria-hidden="true"></span>
<main>`;
}

export function renderFrameClose(): string {
  return `</main>
</div>`;
}

export function revealScript(): string {
  return `<script>
(function(){
  var items=document.querySelectorAll('[data-reveal]');
  function check(){
    for(var i=0;i<items.length;i++){
      var el=items[i], r=el.getBoundingClientRect();
      if(r.top<window.innerHeight*0.92) el.classList.add('in');
    }
  }
  check();
  window.addEventListener('scroll', check, {passive:true});
  window.addEventListener('resize', check);
})();
</script>`;
}
