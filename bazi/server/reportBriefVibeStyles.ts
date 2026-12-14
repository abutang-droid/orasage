/**
 * 免费简版静态页 CSS — 宣纸 · 松烟墨 · 朱砂（对齐罗盘与目标「命运速读」稿）。
 * SPA 瞬态预览见 `bazi/client/src/styles/bazi-report-vibe.css`。
 */

/** Marker embedded in CSS so serve-time refresh can skip already-current pages. */
export const BRIEF_VIBE_CSS_VERSION = "v6-parchment";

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
  content:"";position:fixed;inset:10px;pointer-events:none;z-index:0;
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
.bv-top-grid{display:flex;flex-direction:column;gap:16px}
.bv-pillars-wrap{min-width:0}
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
.bv-hero{display:flex;align-items:center;gap:16px}
.bv-day-seal{
  position:relative;display:flex;height:104px;width:104px;flex-shrink:0;align-items:center;justify-content:center;
  border-radius:6px;border:1.5px solid var(--ink);background:var(--paper-2);
  box-shadow:inset 0 0 0 1px rgba(42,38,31,.06);
}
.bv-day-char{font-family:var(--font-display);font-size:64px;line-height:1;color:var(--ink);font-weight:600}
.bv-day-tag{
  position:absolute;bottom:-7px;border-radius:2px;background:var(--seal);color:#FAF4E8;
  padding:2px 8px;font-size:10px;font-weight:500;font-family:var(--font-sans);letter-spacing:.08em;
}
.bv-day-seal::after{
  content:"";position:absolute;right:8px;bottom:10px;width:18px;height:18px;border-radius:2px;
  border:1px solid rgba(185,60,50,.55);background:rgba(185,60,50,.12);
  transform:rotate(-12deg);
}
.bv-hero-body{flex:1;min-width:0}
.bv-chip-row{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.bv-chip{
  display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:4px 10px;
  font-size:11px;font-family:var(--font-sans);border:1px solid var(--line);background:rgba(250,244,232,.9);
}
.bv-chip.primary{background:var(--zhu);color:var(--primary-foreground);border-color:var(--zhu);font-weight:500;font-size:12px}
.bv-chip.fav{border-color:rgba(74,122,92,.35);background:rgba(74,122,92,.1);color:#3A6048}
.bv-chip.unfav{border-color:rgba(168,67,58,.35);background:rgba(168,67,58,.08);color:var(--zhu-deep)}
.bv-chip.insight{background:transparent;color:var(--ink-soft);border-color:var(--line)}
.bv-h2{margin:6px 0 0;font-family:var(--font-display);font-size:22px;line-height:1.3;font-weight:600;letter-spacing:.02em}
.bv-meta{margin:4px 0 0;font-size:12px;color:var(--ink-mute);font-family:var(--font-sans)}
.bv-pillars{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;text-align:center;width:100%}
.bv-pillar{
  border:1px solid var(--line);background:rgba(250,244,232,.85);border-radius:6px;padding:12px 4px;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.4);
}
.bv-pillar.is-day{
  border-color:var(--zhu-deep);background:linear-gradient(180deg,#B34A40,#8C3229);color:#FAF4E8;
  box-shadow:0 2px 8px rgba(140,50,41,.25);
}
.bv-pillar-label{font-size:10px;color:var(--ink-mute);font-family:var(--font-sans);letter-spacing:.04em}
.bv-pillar.is-day .bv-pillar-label{color:rgba(250,244,232,.82)}
.bv-pillar-gan{margin:6px 0 0;font-size:22px;font-weight:600;line-height:1.15;font-family:var(--font-display)}
.bv-pillar.is-day .bv-pillar-gan,.bv-pillar.is-day .bv-pillar-zhi{color:#FAF4E8}
.bv-pillar-zhi{margin:0;font-size:16px;color:var(--ink-soft);font-family:var(--font-display)}
.bv-wx-row{display:flex;align-items:center;gap:18px}
.bv-donut-wrap{position:relative;height:128px;width:128px;flex-shrink:0}
.bv-donut-wrap svg{width:100%;height:100%;transform:rotate(-90deg)}
.bv-donut-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none}
.bv-donut-kicker{font-size:10px;color:var(--ink-mute);font-family:var(--font-sans)}
.bv-donut-name{font-size:22px;font-weight:600;line-height:1.1;font-family:var(--font-display)}
.bv-donut-pct{font-size:13px;font-weight:500;color:var(--zhu);font-family:var(--font-sans)}
.bv-bars{flex:1;min-width:0;display:flex;flex-direction:column;gap:10px}
.bv-bar-head{display:flex;align-items:center;justify-content:space-between;font-size:12px;font-family:var(--font-sans)}
.bv-bar-val{font-family:var(--font-mono);color:var(--ink-mute)}
.bv-bar-track{margin-top:4px;height:9px;width:100%;overflow:hidden;border-radius:2px;background:rgba(42,38,31,.06)}
.bv-bar-fill{height:100%;border-radius:2px;opacity:.92}
.bv-wx-note{
  margin-top:14px;border:1px dashed rgba(168,67,58,.28);background:rgba(168,67,58,.05);
  border-radius:6px;padding:12px;
}
.bv-wx-note p{margin:0;font-size:13px}
.bv-wx-note .sub{margin-top:4px;font-size:12px;color:var(--ink-mute)}
.bv-wx-strong{font-weight:600}
.bv-wx-hot{color:var(--zhu)}
.bv-radar{margin-top:18px;display:flex;justify-content:center}
.bv-radar svg{width:100%;max-width:260px;height:auto}
.bv-energy{display:flex;align-items:center;gap:16px}
.bv-gauge{position:relative;height:104px;width:104px;flex-shrink:0}
.bv-gauge svg{width:100%;height:100%}
.bv-gauge-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding-bottom:10px}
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
.share-overlay{position:fixed;inset:0;z-index:200;background:rgba(42,38,31,.45);display:none;align-items:flex-end;justify-content:center;padding:16px;backdrop-filter:blur(4px)}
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
  .bv-hero{gap:12px}
  .bv-day-seal{height:84px;width:84px}
  .bv-day-char{font-size:52px}
  .bv-wx-row{flex-direction:column;align-items:stretch}
  .bv-donut-wrap{margin:0 auto}
  .bv-pillar-gan{font-size:18px}
  .bv-main::before{inset:6px}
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
html[data-orasage-tablet-shell] .bv-top-grid,
html.orasage-native-shell .bv-top-grid,
html[data-orasage-pc-nav] .bv-top-grid{
  display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:18px;align-items:center;
}
html[data-orasage-tablet-shell] .bv-card,
html.orasage-native-shell .bv-card,
html[data-orasage-pc-nav] .bv-card{margin-top:0;padding:18px}
html[data-orasage-tablet-shell] .bv-pillar-gan,
html.orasage-native-shell .bv-pillar-gan,
html[data-orasage-pc-nav] .bv-pillar-gan{font-size:26px}
html[data-orasage-tablet-shell] .bv-pillar-zhi,
html.orasage-native-shell .bv-pillar-zhi,
html[data-orasage-pc-nav] .bv-pillar-zhi{font-size:18px}
html[data-orasage-tablet-shell] .bv-day-seal,
html.orasage-native-shell .bv-day-seal,
html[data-orasage-pc-nav] .bv-day-seal{height:120px;width:120px}
html[data-orasage-tablet-shell] .bv-day-char,
html.orasage-native-shell .bv-day-char,
html[data-orasage-pc-nav] .bv-day-char{font-size:72px}
html[data-orasage-tablet-shell] .bv-h2,
html.orasage-native-shell .bv-h2,
html[data-orasage-pc-nav] .bv-h2{font-size:26px}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"],
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"],
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"]{
  display:grid;
  grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);
  gap:14px 20px;
  align-items:start;
}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-card-head,
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"] > .bv-card-head,
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"] > .bv-card-head{grid-column:1 / -1;margin-bottom:0}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-wx-row,
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"] > .bv-wx-row,
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"] > .bv-wx-row{grid-column:1;grid-row:2}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-wx-note,
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"] > .bv-wx-note,
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"] > .bv-wx-note{grid-column:1;grid-row:3;margin-top:0}
html[data-orasage-tablet-shell] .bv-card[data-dom-id="simple-elements"] > .bv-radar,
html.orasage-native-shell .bv-card[data-dom-id="simple-elements"] > .bv-radar,
html[data-orasage-pc-nav] .bv-card[data-dom-id="simple-elements"] > .bv-radar{
  grid-column:2;grid-row:2 / span 2;margin-top:0;align-self:center;
}
html[data-orasage-tablet-shell] .bv-radar svg,
html.orasage-native-shell .bv-radar svg,
html[data-orasage-pc-nav] .bv-radar svg{max-width:300px}
html[data-orasage-tablet-shell] .fab-share,
html.orasage-native-shell .fab-share{right:28px;bottom:28px}
html[data-orasage-tablet-shell] .bv-main::before,
html.orasage-native-shell .bv-main::before,
html[data-orasage-pc-nav] .bv-main::before{inset:14px}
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
    display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:18px;align-items:center;
  }
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card{margin-top:0}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-pillar-gan{font-size:26px}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"]{
    display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:14px 20px;align-items:start;
  }
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"] > .bv-card-head{grid-column:1 / -1;margin-bottom:0}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"] > .bv-wx-row{grid-column:1;grid-row:2}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"] > .bv-wx-note{grid-column:1;grid-row:3;margin-top:0}
  html:not([data-orasage-tablet-shell]):not(.orasage-native-shell):not([data-orasage-pc-nav]) .bv-card[data-dom-id="simple-elements"] > .bv-radar{
    grid-column:2;grid-row:2 / span 2;margin-top:0;align-self:center;
  }
}
`.trim();
