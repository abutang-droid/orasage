/**
 * 免费简版静态页 CSS — 宣纸 · 松烟墨 · 朱砂（对齐罗盘与目标「命运速读」稿）。
 * SPA 瞬态预览见 `bazi/client/src/styles/bazi-report-vibe.css`。
 */

/** Marker embedded in CSS so serve-time refresh can skip already-current pages. */
export const BRIEF_VIBE_CSS_VERSION = "v7-parchment-align";

export const BRIEF_VIBE_CSS = `
/* brief-vibe-css:${BRIEF_VIBE_CSS_VERSION} */
:root{
  --paper:#F3EBDA;--paper-2:#FAF4E8;--paper-3:#EDE3CF;
  --ink:#2A261F;--ink-soft:#5A5348;--ink-mute:#8A8173;
  --line:#C9B99A;--line-soft:#DCCFB5;
  --zhu:#A8433A;--zhu-deep:#8C3229;--zhu-soft:#E8D0C8;--zhu-wash:rgba(168,67,58,.08);
  --seal:#B93C32;
  --wx-wood:#4A7A5C;--wx-fire:#A85A3C;--wx-earth:#8A6D45;--wx-metal:#6E6E7E;--wx-water:#3E6B8A;
  --background:var(--paper);--muted:var(--paper-3);--card:var(--paper-2);--popover:var(--paper-2);
  --foreground:var(--ink);--muted-foreground:var(--ink-mute);--card-foreground:var(--ink);
  --primary:var(--zhu);--primary-foreground:#FAF4E8;
  --accent:var(--zhu-wash);--input:var(--line);--border:var(--line);--secondary:var(--ink);--ring:var(--zhu);
  --brand-500:var(--zhu);--brand-600:var(--zhu);--brand-700:var(--zhu-deep);
  --brand-light:var(--zhu-soft);--brand-faded:var(--zhu-wash);
  --chart-1:var(--wx-metal);--chart-2:var(--wx-fire);--chart-3:var(--wx-earth);--chart-4:var(--wx-water);--chart-5:var(--wx-wood);
  --radius:10px;--radius-sm:8px;--radius-md:10px;
  --shadow:0 1px 0 rgba(42,38,31,.04);--shadow-md:0 8px 24px rgba(42,38,31,.08);
  --font-display:"Noto Serif SC","Songti SC","STSong",Georgia,serif;
  --font-serif:"Noto Serif SC","Songti SC","STSong",Georgia,serif;
  --font-sans:"Noto Sans SC","PingFang SC","HarmonyOS Sans SC",ui-sans-serif,system-ui,sans-serif;
  --font-mono:"SF Mono",ui-monospace,Menlo,Consolas,monospace;
  --frame:1px solid var(--line);
  --frame-double:1px solid var(--line);
}
*{box-sizing:border-box}
html.brief-vibe,html.brief-vibe body{
  margin:0;background:var(--paper);color:var(--ink);font-family:var(--font-serif);font-size:15px;line-height:1.65;
  -webkit-font-smoothing:antialiased;
  background-image:
    radial-gradient(ellipse at 12% 8%, rgba(168,67,58,.05), transparent 42%),
    radial-gradient(ellipse at 88% 92%, rgba(62,107,138,.05), transparent 46%),
    linear-gradient(180deg, rgba(250,244,232,.55), transparent 28%);
}
.bv-main{
  margin:0 auto;max-width:480px;padding:20px 14px 44px;
  position:relative;
}
.bv-main::before{
  /* Chrome 83 / 旧 WebView 无 inset 简写：须写 top/right/bottom/left */
  content:"";position:fixed;top:10px;right:10px;bottom:10px;left:10px;pointer-events:none;z-index:0;
  border:1px solid rgba(168,67,58,.28);
  box-shadow:inset 0 0 0 4px rgba(243,235,218,.92), inset 0 0 0 5px rgba(168,67,58,.18);
}
.bv-header,.bv-card,.bv-cta,.bv-footer,.fab-share{position:relative;z-index:1}
.bv-header{margin-bottom:12px}
.bv-header-row{display:flex;align-items:center;justify-content:space-between;gap:12px}
.bv-brand{display:flex;align-items:center;gap:8px;min-width:0}
.bv-brand-text{display:flex;flex-direction:column;gap:2px;min-width:0}
.bv-mark{
  display:inline-flex;height:28px;width:28px;align-items:center;justify-content:center;
  border-radius:4px;background:var(--zhu);color:var(--primary-foreground);flex-shrink:0;
}
.bv-mark svg{width:14px;height:14px}
.bv-eyebrow{
  font-family:var(--font-display);font-size:15px;letter-spacing:.08em;color:var(--ink);font-weight:600;
}
.bv-lead-inline{font-size:11px;color:var(--ink-mute);font-family:var(--font-sans)}
.bv-badge{
  border:1px solid var(--line);background:transparent;border-radius:999px;padding:3px 10px;
  font-size:11px;color:var(--ink-mute);white-space:nowrap;font-family:var(--font-sans);
}
.bv-h1{margin:0;font-family:var(--font-display);font-size:22px;line-height:1.25;font-weight:600;color:var(--ink);letter-spacing:.04em}
.bv-lead{margin:0;font-size:12px;color:var(--ink-mute);font-family:var(--font-sans)}
/* 手机：日主印+文案一行，四柱下一行；平板覆盖为三列（无 display:contents，兼容 Chrome 83） */
.bv-top-grid{
  display:grid;grid-template-columns:auto minmax(0,1fr);gap:12px 16px;align-items:center;
}
.bv-day-seal{grid-column:1;grid-row:1}
.bv-hero-body{grid-column:2;grid-row:1;min-width:0;overflow:hidden}
.bv-pillars-wrap{grid-column:1 / -1;grid-row:2;min-width:0}
.bv-card{
  margin-top:14px;border:var(--frame);background:rgba(250,244,232,.72);
  border-radius:var(--radius);padding:16px;box-shadow:var(--shadow);
  background-image:
    linear-gradient(180deg, rgba(255,252,245,.35), transparent 40%),
    radial-gradient(ellipse at 80% 120%, rgba(62,107,138,.04), transparent 55%);
}
.bv-card:first-of-type{margin-top:0}
.bv-card-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
.bv-card-head.left{justify-content:flex-start;gap:8px}
.bv-icon{width:16px;height:16px;color:var(--zhu);flex-shrink:0;display:inline-flex}
.bv-icon svg,.bv-chip svg,.bv-mark svg{width:16px;height:16px}
.bv-icon.accent{color:var(--zhu)}
.bv-day-seal{
  position:relative;display:flex;height:104px;width:104px;flex-shrink:0;align-items:center;justify-content:center;
  border-radius:6px;border:1.5px solid var(--ink);background:var(--paper-2);
  box-shadow:inset 0 0 0 1px rgba(42,38,31,.06);
  overflow:visible;isolation:isolate;
}
.bv-day-char{
  font-family:var(--font-display);font-size:64px;line-height:1;color:var(--ink);font-weight:600;
  display:block;text-align:center;transform:translateY(.04em);
}
.bv-day-tag{
  position:absolute;left:50%;bottom:-7px;transform:translateX(-50%);
  border-radius:2px;background:var(--seal);color:#FAF4E8;
  padding:2px 8px;font-size:10px;font-weight:500;font-family:var(--font-sans);letter-spacing:.08em;
  white-space:nowrap;z-index:2;
}
.bv-day-seal::after{
  content:"";position:absolute;right:8px;bottom:10px;width:18px;height:18px;border-radius:2px;
  border:1px solid rgba(185,60,50,.55);background:rgba(185,60,50,.12);
  transform:rotate(-12deg);z-index:1;pointer-events:none;
}
.bv-chip-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.bv-chip{
  display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:4px 10px;
  font-size:11px;font-family:var(--font-sans);border:1px solid var(--line);background:rgba(250,244,232,.9);
}
.bv-chip.primary{background:var(--zhu);color:var(--primary-foreground);border-color:var(--zhu);font-weight:500;font-size:12px}
.bv-chip.fav{border-color:rgba(74,122,92,.35);background:rgba(74,122,92,.1);color:#3A6048}
.bv-chip.unfav{border-color:rgba(168,67,58,.35);background:rgba(168,67,58,.08);color:var(--zhu-deep)}
.bv-chip.insight{background:transparent;color:var(--ink-soft);border-color:var(--line)}
.bv-h2{
  margin:0;font-family:var(--font-display);font-size:22px;line-height:1.3;font-weight:600;letter-spacing:.02em;
  overflow-wrap:anywhere;word-break:break-word;
}
.bv-meta{
  margin:4px 0 0;font-size:12px;line-height:1.55;color:var(--ink-mute);font-family:var(--font-sans);
  overflow-wrap:anywhere;word-break:break-word;
}
.bv-pillars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;text-align:center;width:100%;padding:0!important}
.bv-pillar,.bv-pillars .mp-pillar{
  display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:2px;
  border:1px solid var(--line);background:rgba(250,244,232,.85);border-radius:6px;padding:10px 4px 12px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.4);min-width:0;overflow:hidden;box-sizing:border-box;
}
.bv-pillar.is-day,.bv-pillars .mp-pillar.is-day-master{
  border-color:var(--zhu-deep);background:linear-gradient(180deg,#B34A40,#8C3229);color:#FAF4E8;
  box-shadow:0 2px 8px rgba(140,50,41,.25);
}
.bv-pillar-label,.bv-pillars .mp-label{
  margin:0 0 4px;font-size:10px;line-height:1.2;color:var(--ink-mute);font-family:var(--font-sans);letter-spacing:.04em;
}
.bv-pillar.is-day .bv-pillar-label,.bv-pillars .mp-pillar.is-day-master .mp-label{color:rgba(250,244,232,.82)}
.bv-pillar-gan,.bv-pillars .mp-gan{
  margin:0!important;font-size:22px!important;font-weight:600;line-height:1.1!important;font-family:var(--font-display);
}
.bv-pillar.is-day .bv-pillar-gan,.bv-pillar.is-day .bv-pillar-zhi,
.bv-pillars .mp-pillar.is-day-master .mp-gan,.bv-pillars .mp-pillar.is-day-master .mp-zhi{color:#FAF4E8}
.bv-pillar-zhi,.bv-pillars .mp-zhi{
  margin:0!important;font-size:16px!important;line-height:1.1!important;color:var(--ink-soft);font-family:var(--font-display);
}
.bv-wx-row{display:flex;align-items:flex-start;gap:18px;min-width:0}
.bv-donut-wrap{position:relative;height:128px;width:128px;flex-shrink:0;isolation:isolate}
.bv-donut-wrap svg{width:100%;height:100%;transform:rotate(-90deg);display:block}
.bv-donut-center{
  position:absolute;top:0;right:0;bottom:0;left:0;
  display:flex;flex-direction:column;align-items:center;justify-content:center;
  pointer-events:none;z-index:1;padding:8px;text-align:center;line-height:1.15;
  box-sizing:border-box;
}
.bv-donut-kicker{font-size:10px;color:var(--ink-mute);font-family:var(--font-sans)}
.bv-donut-name{font-size:22px;font-weight:600;line-height:1.1;font-family:var(--font-display)}
.bv-donut-pct{font-size:13px;font-weight:500;color:var(--zhu);font-family:var(--font-sans);margin-top:2px}
.bv-bars{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
.bv-bar-head{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-family:var(--font-sans)}
.bv-bar-val{font-family:var(--font-mono);color:var(--ink-mute)}
.bv-bar-track{margin-top:4px;height:9px;width:100%;overflow:hidden;border-radius:2px;background:rgba(42,38,31,.06)}
.bv-bar-fill{height:100%;border-radius:2px;opacity:.92}
.bv-wx-note{
  margin-top:14px;border:1px dashed rgba(168,67,58,.28);background:rgba(168,67,58,.05);
  border-radius:6px;padding:12px;position:relative;z-index:1;clear:both;
}
.bv-wx-note p{margin:0;font-size:13px;overflow-wrap:anywhere}
.bv-wx-note .sub{margin-top:4px;font-size:12px;color:var(--ink-mute)}
.bv-wx-strong{font-weight:600}
.bv-wx-hot{color:var(--zhu)}
.bv-radar{margin-top:18px;display:flex;justify-content:center;min-width:0}
.bv-radar svg{width:100%;max-width:260px;height:auto;overflow:visible}
.bv-energy{display:flex;align-items:center;gap:16px}
.bv-gauge{position:relative;height:104px;width:104px;flex-shrink:0}
.bv-gauge svg{width:100%;height:100%}
.bv-gauge-center{
  position:absolute;top:0;right:0;bottom:0;left:0;
  display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:10px;
  box-sizing:border-box;
}
.bv-gauge-pct{font-size:20px;font-weight:600;line-height:1;font-family:var(--font-sans);color:var(--ink)}
.bv-gauge-lbl{font-size:11px;color:var(--zhu);margin-top:2px;font-family:var(--font-sans)}
.bv-energy p,.bv-insight p{margin:0;font-size:14px;line-height:1.75;color:var(--ink)}
.bv-card[data-dom-id="simple-insight"]{
  background-image:
    linear-gradient(180deg, rgba(250,244,232,.7), rgba(250,244,232,.55)),
    radial-gradient(ellipse at 70% 100%, rgba(62,107,138,.07), transparent 55%);
}
.bv-cta{
  margin-top:16px;border:1px solid var(--zhu);background:linear-gradient(145deg,var(--zhu),var(--zhu-deep));
  color:var(--primary-foreground);border-radius:var(--radius);padding:18px;text-align:center;
  box-shadow:0 6px 18px rgba(140,50,41,.28);
}
.bv-cta-lock{margin:0 auto;display:flex;height:36px;width:36px;align-items:center;justify-content:center;border-radius:999px;background:rgba(255,255,255,.18)}
.bv-cta-lock svg{width:18px;height:18px}
.bv-cta h3{margin:10px 0 0;font-size:18px;font-weight:600;font-family:var(--font-display)}
.bv-cta .sub{margin:4px 0 0;font-size:13px;opacity:.9;font-family:var(--font-sans)}
.bv-cta .paywall-cta{
  display:inline-block;margin-top:14px;border-radius:999px;background:var(--paper-2);color:var(--zhu-deep);
  padding:10px 22px;font-size:14px;font-weight:600;text-decoration:none;font-family:var(--font-sans);
}
.bv-cta .paywall-cta:hover{opacity:.92}
.bv-cta .hint{margin:10px 0 0;font-size:10px;opacity:.75;font-family:var(--font-sans)}
.bv-cta .share-link{display:inline-block;margin-top:8px;font-size:12px;color:inherit;opacity:.85;text-decoration:underline;background:none;border:none;cursor:pointer;font-family:inherit}
.bv-footer{margin-top:28px;border-top:1px solid var(--line);padding-top:18px;text-align:center}
.bv-footer p{margin:0;font-size:12px;color:var(--ink-mute);font-family:var(--font-sans)}
.bv-footer .tiny{margin-top:4px;font-size:10px}
.bv-footer a{color:inherit}
.bv-header-actions{display:flex;align-items:center;gap:8px}
.bv-share-btn{
  border:1px solid var(--line);background:transparent;border-radius:999px;padding:4px 12px;
  font-size:12px;color:var(--ink-soft);cursor:pointer;font-family:var(--font-sans);
}
.fab-share{
  position:fixed;right:16px;bottom:20px;z-index:90;display:inline-flex;align-items:center;gap:8px;
  padding:12px 18px;background:var(--zhu);color:var(--primary-foreground);font-family:var(--font-sans);
  font-size:13px;font-weight:600;border-radius:999px;border:none;cursor:pointer;
  box-shadow:0 8px 24px rgba(140,50,41,.35);
}
.share-overlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:200;background:rgba(42,38,31,.45);display:none;align-items:flex-end;justify-content:center;padding:16px;backdrop-filter:blur(4px)}
.share-overlay.open{display:flex}
.share-sheet{width:min(440px,100%);background:var(--paper-2);border:1px solid var(--line);border-radius:var(--radius);padding:20px;max-height:86vh;overflow:auto;box-shadow:var(--shadow-md)}
.share-sheet-head{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
.share-sheet-title{margin:0;font-family:var(--font-display);font-size:20px;font-weight:600}
.share-sheet-sub{margin:4px 0 0;font-size:12px;color:var(--ink-mute);font-family:var(--font-sans)}
.share-close{border:0;background:none;font-size:24px;line-height:1;cursor:pointer;color:var(--ink-mute)}
.share-card{margin-top:16px;border:1px solid var(--line);border-radius:var(--radius-md);padding:16px;background:var(--paper)}
.share-card-headline{font-family:var(--font-display);font-size:22px;margin:8px 0 0;font-weight:600}
.share-card-line,.share-card-meta,.share-card-issue{font-size:13px;color:var(--ink-mute);font-family:var(--font-sans)}
.share-copy-box{margin-top:12px;white-space:pre-wrap;font-size:13px;line-height:1.6;background:rgba(42,38,31,.04);border-radius:var(--radius-sm);padding:12px;font-family:var(--font-sans)}
.share-actions,.share-platforms{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.share-btn,.share-platform{border:1px solid var(--line);background:var(--paper-2);border-radius:999px;padding:8px 12px;font-size:12px;cursor:pointer;font-family:var(--font-sans)}
.share-btn.primary{background:var(--zhu);color:var(--primary-foreground);border-color:var(--zhu)}
.share-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(12px);background:var(--ink);color:#fff;padding:8px 14px;border-radius:999px;font-size:12px;opacity:0;pointer-events:none;transition:opacity .2s;font-family:var(--font-sans)}
.share-toast.show{opacity:1;transform:translateX(-50%)}
.brand-lockup{display:inline-flex;align-items:baseline;gap:6px}
.brand-lockup-primary{font-family:var(--font-display);font-weight:600}
.brand-lockup-aux{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-mute);font-family:var(--font-sans)}
@media(min-width:721px){.share-overlay{align-items:center}}
@media(max-width:380px){
  .bv-top-grid{gap:10px 12px}
  .bv-day-seal{height:84px;width:84px}
  .bv-day-char{font-size:52px}
  .bv-wx-row{flex-direction:column;align-items:stretch}
  .bv-donut-wrap{margin:0 auto}
  .bv-pillar-gan{font-size:18px}
  .bv-main::before{top:6px;right:6px;bottom:6px;left:6px}
}
/* 平板 / APK 壳 / PC-nav：加宽 + 分区贴近目标稿 */
html[data-orasage-tablet-shell] .bv-main,
html.orasage-native-shell .bv-main,
html[data-orasage-pc-nav] .bv-main{
  max-width:min(960px,100%);
  padding:28px 28px 56px;
  display:grid;
  grid-template-columns:minmax(0,1fr) minmax(0,1fr);
  gap:16px;
  align-items:stretch;
  box-sizing:border-box;
}
html[data-orasage-tablet-shell] .bv-header,
html.orasage-native-shell .bv-header,
html[data-orasage-pc-nav] .bv-header,
html[data-orasage-tablet-shell] .bv-card.bv-top,
html.orasage-native-shell .bv-card.bv-top,
html[data-orasage-pc-nav] .bv-card.bv-top,
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"],
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"],
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"],
html[data-orasage-tablet-shell] .bv-cta,
html.orasage-native-shell .bv-cta,
html[data-orasage-pc-nav] .bv-cta,
html[data-orasage-tablet-shell] .bv-footer,
html.orasage-native-shell .bv-footer,
html[data-orasage-pc-nav] .bv-footer{grid-column:1 / -1}
/* 顶栏：日主印 | 文案 | 四柱 */
html[data-orasage-tablet-shell] .bv-top-grid,
html.orasage-native-shell .bv-top-grid,
html[data-orasage-pc-nav] .bv-top-grid{
  display:grid;
  grid-template-columns:auto minmax(0,1.15fr) minmax(0,1.05fr);
  gap:16px 20px;
  align-items:center;
}
html[data-orasage-tablet-shell] .bv-day-seal,
html.orasage-native-shell .bv-day-seal,
html[data-orasage-pc-nav] .bv-day-seal{grid-column:1;grid-row:1;height:112px;width:112px}
html[data-orasage-tablet-shell] .bv-hero-body,
html.orasage-native-shell .bv-hero-body,
html[data-orasage-pc-nav] .bv-hero-body{grid-column:2;grid-row:1;min-width:0;overflow:hidden}
html[data-orasage-tablet-shell] .bv-pillars-wrap,
html.orasage-native-shell .bv-pillars-wrap,
html[data-orasage-pc-nav] .bv-pillars-wrap{grid-column:3;grid-row:1;min-width:0}
html[data-orasage-tablet-shell] .bv-card,
html.orasage-native-shell .bv-card,
html[data-orasage-pc-nav] .bv-card{margin-top:0;padding:18px}
html[data-orasage-tablet-shell] .bv-pillar-gan,
html.orasage-native-shell .bv-pillar-gan,
html[data-orasage-pc-nav] .bv-pillar-gan,
html[data-orasage-tablet-shell] .bv-pillars .mp-gan,
html.orasage-native-shell .bv-pillars .mp-gan,
html[data-orasage-pc-nav] .bv-pillars .mp-gan{font-size:24px!important}
html[data-orasage-tablet-shell] .bv-pillar-zhi,
html.orasage-native-shell .bv-pillar-zhi,
html[data-orasage-pc-nav] .bv-pillar-zhi,
html[data-orasage-tablet-shell] .bv-pillars .mp-zhi,
html.orasage-native-shell .bv-pillars .mp-zhi,
html[data-orasage-pc-nav] .bv-pillars .mp-zhi{font-size:17px!important}
html[data-orasage-tablet-shell] .bv-day-char,
html.orasage-native-shell .bv-day-char,
html[data-orasage-pc-nav] .bv-day-char{font-size:68px}
html[data-orasage-tablet-shell] .bv-h2,
html.orasage-native-shell .bv-h2,
html[data-orasage-pc-nav] .bv-h2{font-size:24px;margin:0}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"],
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"],
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"]{
  display:grid;
  grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);
  gap:16px 20px;
  align-items:start;
}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-card-head,
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"] > .bv-card-head,
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"] > .bv-card-head{grid-column:1 / -1;margin-bottom:4px}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-wx-row,
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"] > .bv-wx-row,
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"] > .bv-wx-row{
  grid-column:1;grid-row:2;align-self:start;min-width:0;
}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-wx-note,
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"] > .bv-wx-note,
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"] > .bv-wx-note{
  grid-column:1;grid-row:3;margin-top:0;align-self:start;
}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-radar,
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"] > .bv-radar,
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"] > .bv-radar{
  grid-column:2;grid-row:2 / span 2;margin-top:0;align-self:center;justify-self:center;
}
html[data-orasage-tablet-shell] .bv-radar svg,
html.orasage-native-shell .bv-radar svg,
html[data-orasage-pc-nav] .bv-radar svg{max-width:280px}
html[data-orasage-tablet-shell] .fab-share,
html.orasage-native-shell .fab-share{right:28px;bottom:28px}
html[data-orasage-tablet-shell] .bv-main::before,
html.orasage-native-shell .bv-main::before,
html[data-orasage-pc-nav] .bv-main::before{top:14px;right:14px;bottom:14px;left:14px}
@media(min-width:768px) and (min-height:600px){
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-main{
    max-width:min(960px,100%);padding:28px 28px 56px;display:grid;
    grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:stretch;box-sizing:border-box;
  }
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-header,
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card.bv-top,
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"],
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-cta,
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-footer{grid-column:1 / -1}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-top-grid{
    display:grid;grid-template-columns:auto minmax(0,1.15fr) minmax(0,1.05fr);gap:16px 20px;align-items:center;
  }
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-day-seal{grid-column:1;grid-row:1;height:112px;width:112px}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-hero-body{grid-column:2;grid-row:1;min-width:0;overflow:hidden}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-pillars-wrap{grid-column:3;grid-row:1;min-width:0}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card{margin-top:0}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-pillar-gan,
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-pillars .mp-gan{font-size:24px!important}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"]{
    display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:16px 20px;align-items:start;
  }
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"] > .bv-card-head{grid-column:1 / -1;margin-bottom:4px}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"] > .bv-wx-row{grid-column:1;grid-row:2;align-self:start;min-width:0}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"] > .bv-wx-note{grid-column:1;grid-row:3;margin-top:0;align-self:start}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"] > .bv-radar{
    grid-column:2;grid-row:2 / span 2;margin-top:0;align-self:center;justify-self:center;
  }
}
`.trim();
