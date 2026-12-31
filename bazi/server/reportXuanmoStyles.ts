/**
 * OraSage 玄墨报告壳 CSS — 源自 docs/design-system/OraSage-Bazi-Demo.html（v2.1）
 * Chrome 83: 无 inset 简写；宣纸纹在窄屏可关。
 */

export const XUANMO_CSS_VERSION = "v10-detail-polish";

export const XUANMO_REPORT_CSS = `
/* xuanmo-css:${XUANMO_CSS_VERSION} */

/* ═══════════════════════════════════════════════════════════
   OraSage · 玄墨 v2.1 — 八字解析示范（图形化增强版）
   参考：东方传统版八字五行报告页
   ═══════════════════════════════════════════════════════════ */
:root{
  --ink-900:#12100D; --ink-800:#2A2723; --ink-700:#4A443C;
  --ink-500:#6B655C; --ink-300:#8E877B; --ink-200:#CFC8BB; --ink-100:#E7E0D3;
  --paper-000:#FFFFFF; --paper-050:#FBF8F1; --paper-100:#F4EEE0;
  --paper-aged:#EDE4D0;
  --cinnabar:#9E2B25; --cinnabar-deep:#7C1F1A; --cinnabar-light:#C25A50;
  --xuan:#171310; --xuan-raised:#221D18;
  --wood:#3F6B54; --fire:#9E2B25; --earth:#8C6A3F; --metal:#8A8172; --water:#2B3A44;
  --r-seal:2px; --r-sm:4px; --r-md:8px; --r-lg:12px;
  --line-hair:1px solid var(--ink-100);
  --d1:120ms; --d2:240ms; --d3:420ms; --d4:800ms;
  --ease-ink:cubic-bezier(.16,1,.3,1);
  --ease-std:cubic-bezier(.2,0,0,1);
}

html,body{font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei",system-ui,sans-serif;color:var(--ink-900);
  font-size:16px;line-height:1.75;letter-spacing:.02em;background:var(--paper-050);
  -webkit-font-smoothing:antialiased;overflow-x:hidden;text-spacing-trim:space-first;}
.serif{font-family:"Source Han Serif SC","Songti SC","Noto Serif SC","SimSun",serif}
.mono{font-family:"JetBrains Mono","SF Mono","Menlo",monospace;font-variant-numeric:tabular-nums;letter-spacing:0}

*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
a{color:inherit}
button{font:inherit;background:none;border:0;cursor:pointer;color:inherit}

/* ══ 宣纸纹 + 云纹背景 ══ */
.bg-layer{position:fixed;top:0;right:0;bottom:0;left:0;z-index:0;pointer-events:none}
.bg-layer .grain{position:absolute;top:0;right:0;bottom:0;left:0;opacity:.035;mix-blend-mode:multiply;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E")}
.bg-layer .clouds{position:absolute;right:-60px;bottom:-80px;width:520px;height:520px;opacity:.09}
.bg-layer .clouds svg{width:100%;height:100%}
.bg-layer .clouds-left{position:absolute;left:-80px;top:30vh;width:320px;height:320px;opacity:.06;transform:scaleX(-1)}
.bg-layer .clouds-left svg{width:100%;height:100%}
body.no-grain .bg-layer .grain{opacity:0}

/* ══ 朱砂外框 + 角饰 ══ */
.frame{position:relative;z-index:2;max-width:900px;margin:32px auto;padding:40px clamp(28px,4vw,48px) 56px;
  border:1px solid rgba(158,43,37,.4);background:rgba(251,248,241,.92);backdrop-filter:blur(4px)}
/* 四角朱砂 L 角饰 —— 贴住内容 + 内边距的边界 */
.frame::before,.frame::after{content:"";position:absolute;width:28px;height:28px;border:1.5px solid var(--cinnabar);opacity:.85}
.frame::before{top:26px;left:26px;border-right:0;border-bottom:0}
.frame::after{top:26px;right:26px;border-left:0;border-bottom:0}
.frame .ca-bl,.frame .ca-br{position:absolute;width:28px;height:28px;border:1.5px solid var(--cinnabar);opacity:.85}
.frame .ca-bl{bottom:26px;left:26px;border-right:0;border-top:0}
.frame .ca-br{bottom:26px;right:26px;border-left:0;border-top:0}
.frame .ca-void{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none}
.frame .ca-void::before,.frame .ca-void::after{content:"";position:absolute;left:50%;transform:translateX(-50%);width:140px;height:1px;background:linear-gradient(90deg,transparent,rgba(158,43,37,.3),transparent)}
.frame .ca-void::before{top:14px}
.frame .ca-void::after{bottom:14px}

/* ══ 顶栏 ══ */
.topbar{position:sticky;top:0;z-index:50;height:56px;display:flex;align-items:center;gap:12px;
  padding:0 clamp(16px,4vw,48px);background:rgba(251,248,241,.92);backdrop-filter:blur(10px);
  border-bottom:1px solid var(--ink-100)}
.mark{width:22px;height:22px;color:var(--ink-900);flex:none}
.brand{font-family:"Source Han Serif SC","Songti SC",serif;font-weight:600;letter-spacing:.08em;font-size:14px}
.brand small{font-family:"JetBrains Mono",mono;font-size:10px;color:var(--ink-300);margin-left:6px;letter-spacing:.04em}
.tabs{margin-left:auto;display:flex;align-items:center;gap:0;border:1px solid var(--ink-200);border-radius:var(--r-md);overflow:hidden}
.tabs button{height:32px;padding:0 16px;font-size:12px;letter-spacing:.06em;color:var(--ink-500);
  transition:color var(--d1),background var(--d1)}
.tabs button.active{background:var(--ink-900);color:#fff}
.tabs button:not(.active):hover{color:var(--ink-900);background:var(--paper-100)}
.grain-btn{font-size:12px;letter-spacing:.05em;color:var(--ink-500);margin-left:4px;padding:6px;
  border-bottom:1px solid transparent;transition:color var(--d1),border-color var(--d1)}
.grain-btn:hover{color:var(--ink-900);border-color:var(--ink-200)}

/* ══ 布局 ══ */
main{position:relative;z-index:3;padding:8px clamp(12px,2vw,20px)}

/* ══ Hero · 用户卡 ══ */
.hero{padding:28px 0 clamp(32px,5vw,48px);border-bottom:1px solid var(--ink-200);margin-bottom:clamp(28px,5vw,44px);position:relative}
.hero-grid{display:grid;grid-template-columns:1fr auto;gap:32px;align-items:end}
.hero .eyebrow{font-family:"JetBrains Mono",mono;font-size:10px;color:var(--ink-500);letter-spacing:.22em;margin-bottom:18px;display:flex;gap:8px;align-items:center;text-transform:uppercase}
.hero .eyebrow::after{content:"";flex:1;height:1px;background:var(--ink-200)}
.hero h1{font-family:"Source Han Serif SC","Songti SC",serif;font-size:clamp(28px,4.2vw,42px);line-height:1.15;letter-spacing:.05em;font-weight:700}
.hero h1 .hanzi{background:linear-gradient(180deg,#12100D 0%,#4A443C 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.hero .meta{margin-top:20px;color:var(--ink-500);font-size:13px;letter-spacing:.04em;display:flex;gap:20px;flex-wrap:wrap}
.hero .meta span{display:flex;gap:6px;align-items:center}
.hero .meta b{font-family:"Source Han Serif SC","Songti SC",serif;font-size:14px;color:var(--ink-900);font-weight:500}

/* Hero 右侧：日主卡 + 四柱小卡 */
.hero-right{display:flex;flex-direction:column;gap:12px;align-items:flex-end}
.ri-zhu-card{position:relative;width:96px;height:96px;background:linear-gradient(145deg,#12100D,#2A2723);color:#F4EEE0;
  display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:var(--r-sm);
  box-shadow:0 4px 14px rgba(18,16,13,.18);overflow:hidden}
.ri-zhu-card::after{content:"";position:absolute;top:4px;right:4px;bottom:4px;left:4px;border:1px solid rgba(244,238,224,.15);border-radius:2px}
.ri-zhu-card .gz{font-family:"Source Han Serif SC","Songti SC",serif;font-size:36px;font-weight:700;line-height:1.05;letter-spacing:0}
.ri-zhu-card .lbl{font-family:"JetBrains Mono",mono;font-size:9px;letter-spacing:.22em;color:rgba(244,238,224,.55);margin-top:2px}
.ri-zhu-card .seal-mini{position:absolute;bottom:7px;right:7px;width:22px;height:22px;background:var(--cinnabar);border-radius:1px;
  display:grid;place-items:center;font-family:"Source Han Serif SC","Songti SC",serif;font-size:11px;color:#fff;font-weight:700}

.mini-pillars{display:grid;grid-template-columns:repeat(4,60px);gap:6px}
.mp{position:relative;height:72px;border:1px solid var(--ink-200);border-radius:2px;padding:7px 4px;
  display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  background:linear-gradient(180deg,#FBF8F1 0%,#EDE4D0 100%);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.6)}
.mp.special{background:linear-gradient(180deg,#9E2B25 0%,#7C1F1A 100%);border-color:var(--cinnabar);color:#FBF8F1}
.mp .pl{font-family:"Source Han Serif SC","Songti SC",serif;font-size:9px;letter-spacing:.18em;color:var(--ink-500)}
.mp.special .pl{color:rgba(251,248,241,.7)}
.mp .gz-top{font-family:"Source Han Serif SC","Songti SC",serif;font-size:20px;font-weight:700;line-height:1;letter-spacing:0}
.mp .gz-bot{font-family:"Source Han Serif SC","Songti SC",serif;font-size:20px;font-weight:700;line-height:1;letter-spacing:0}
.mp.special .gz-top,.mp.special .gz-bot{color:#fff}
.mp .wx-row{display:flex;gap:2px;margin-top:2px}
.mp .wx-row i{width:4px;height:4px;border-radius:50%;display:inline-block}
.mp .wx-row i.w{background:var(--wood)}
.mp .wx-row i.f{background:var(--fire)}
.mp .wx-row i.e{background:var(--earth)}
.mp .wx-row i.m{background:var(--metal)}
.mp .wx-row i.x{background:var(--water)}
.mp.special .wx-row i{box-shadow:0 0 0 .5px rgba(255,255,255,.4)}
.mp .rz-mark{position:absolute;top:2px;right:2px;font-family:"JetBrains Mono",mono;font-size:7px;color:rgba(255,255,255,.8);letter-spacing:.1em}

/* Hero 底部喜忌快览 */
.hero-xiji{display:flex;gap:0;border-top:1px solid var(--ink-200);margin-top:24px}
.hero-xiji .hx{flex:1;padding:16px 22px;border-right:1px solid var(--ink-200)}
.hero-xiji .hx:last-child{border-right:0}
.hero-xiji .hx .hl{font-family:"JetBrains Mono",mono;font-size:10px;letter-spacing:.2em;color:var(--ink-300);margin-bottom:6px}
.hero-xiji .hx .hv{font-family:"Source Han Serif SC","Songti SC",serif;font-size:20px;letter-spacing:.08em;color:var(--ink-900)}
.hero-xiji .hx.ji .hv{color:var(--cinnabar)}
.hero-xiji .hx.yong .hv{color:var(--wood)}
.hero-xiji .hx .hsub{font-size:11px;color:var(--ink-500);margin-top:5px;letter-spacing:.03em}
@media (max-width:680px){
  .hero-xiji{flex-direction:column}
  .hero-xiji .hx{border-right:0;border-bottom:1px solid var(--ink-200);padding:14px 4px}
  .hero-xiji .hx:last-child{border-bottom:0}
  .mp .rz-mark{display:none}
}

@media (max-width:680px){
  .hero-grid{grid-template-columns:1fr;gap:20px}
  .hero-right{flex-direction:row;justify-content:space-between;align-items:flex-end;flex-wrap:wrap}
  .mini-pillars{grid-template-columns:repeat(4,1fr);flex:1;min-width:240px}
}

/* ══ 通用区块 ══ */
.sec{padding-top:28px;margin-top:36px;border-top:1px solid var(--ink-200)}
.sec-h{display:flex;align-items:baseline;gap:12px;margin-bottom:16px}
.sec-n{font-family:"Source Han Serif SC","Songti SC",serif;font-size:13px;color:var(--ink-300);letter-spacing:.14em}
.sec-h h2{font-family:"Source Han Serif SC","Songti SC",serif;font-size:clamp(22px,2.8vw,28px);line-height:1.3;font-weight:700;letter-spacing:.04em}
.sec-h .en{margin-left:auto;font-family:"JetBrains Mono",mono;font-size:10px;color:var(--ink-300);letter-spacing:.1em;text-transform:uppercase}
.sec-lead{font-size:14px;color:var(--ink-500);max-width:44em;margin-bottom:22px;line-height:1.9}
.h3{font-family:"Source Han Serif SC","Songti SC",serif;font-size:18px;font-weight:500;margin:32px 0 10px;color:var(--ink-900);letter-spacing:.04em}
.h3::before{content:"";display:inline-block;width:14px;height:1px;background:var(--cinnabar);margin-right:10px;vertical-align:middle}

/* ══ Four pillars board ══ */
.pan{display:grid;grid-template-columns:64px repeat(4,1fr);gap:0;border:var(--line-hair);
  background:var(--ink-100);overflow:hidden;margin-top:6px}
.pan .row{background:var(--paper-000)}
.pan .row>div{padding:14px 8px;border-bottom:1px solid var(--ink-100);min-height:52px;
  display:flex;align-items:center;justify-content:center;text-align:center;flex-direction:column;gap:3px}
.pan .row:last-child>div{border-bottom:0}
.pan .row>div:not(:last-child){border-right:1px solid var(--ink-100)}
.pan .row.head>div{background:var(--paper-100);font-family:"Source Han Serif SC","Songti SC",serif;font-size:15px;color:var(--ink-700);font-weight:500;letter-spacing:.1em;padding-top:16px;padding-bottom:16px}
.pan .row.label>div{background:var(--paper-100);font-family:"JetBrains Mono",mono;font-size:10px;color:var(--ink-300);letter-spacing:.06em;justify-content:flex-start;padding-left:12px}
.pan .zhi{font-family:"Source Han Serif SC","Songti SC",serif;font-size:clamp(22px,3.5vw,30px);font-weight:700;line-height:1;color:var(--ink-900);letter-spacing:.02em}
.pan .tian{font-family:"Source Han Serif SC","Songti SC",serif;font-size:clamp(13px,2vw,16px);color:var(--ink-700);letter-spacing:.04em}
.pan .wuxing{display:inline-flex;gap:3px;margin-top:4px}
.pan .wuxing i{width:6px;height:6px;border-radius:50%;display:inline-block}
.pan .wuxing i.w{background:var(--wood)}
.pan .wuxing i.f{background:var(--fire)}
.pan .wuxing i.e{background:var(--earth)}
.pan .wuxing i.m{background:var(--metal)}
.pan .wuxing i.x{background:var(--water)}
.pan .shen{font-size:12px;color:var(--ink-500);margin-top:2px;letter-spacing:.03em}
.pan .cang{font-size:11px;color:var(--ink-500);line-height:1.5;letter-spacing:.03em}
.pan .cang b{font-family:"Source Han Serif SC","Songti SC",serif;color:var(--ink-700);font-weight:400}
.pan .na{font-size:10px;color:var(--ink-300);letter-spacing:.04em;font-family:"JetBrains Mono",mono}
.pan .row>div:first-child{background:var(--paper-100);color:var(--ink-700);font-family:"Source Han Serif SC","Songti SC",serif;font-size:13px;font-weight:500;justify-content:center}
.pan .row.shi>div{font-family:"Source Han Serif SC","Songti SC",serif;font-size:13px;color:var(--ink-700);letter-spacing:.06em}
.pan .row.shi>div b{color:var(--cinnabar);font-weight:500}

/* 藏干可视化行 */
.pan .row.cang-viz>div{padding:10px 8px;background:var(--paper-050)}
.cang-dots{display:flex;gap:6px;align-items:center;justify-content:center}
.cang-dots svg{width:26px;height:26px}
.cang-dots .cd-label{font-size:9px;color:var(--ink-500);font-family:"Source Han Serif SC","Songti SC",serif;letter-spacing:.02em}

@media (max-width:560px){
  .pan{grid-template-columns:48px repeat(4,1fr)}
  .pan .row.cang,.pan .row.na,.pan .row.cang-viz{display:none}
  .pan .zhi{font-size:22px}
  .pan .head>div,.pan .row.label>div{font-size:12px}
  .pan .shen{font-size:11px}
}

/* ══ 五行三联图 ══ */
.wx-triptych{display:grid;grid-template-columns:300px 1fr 280px;gap:24px;align-items:center;margin-top:8px}
.wx-triptych .sec-fg{grid-column:1/-1;margin-bottom:-12px}
@media (max-width:860px){
  .wx-triptych{grid-template-columns:1fr;gap:28px}
}

/* 罗盘容器 */
.luopan{position:relative;width:100%;aspect-ratio:1;max-width:300px;margin:0 auto}
.luopan svg{width:100%;height:100%;overflow:visible}
.luopan .lp-center-text{font-family:"Source Han Serif SC","Songti SC",serif}
.luopan .lp-center-num{font-family:"JetBrains Mono",mono;font-variant-numeric:tabular-nums}

/* 墨色条形图 */
.mo-bars{display:flex;flex-direction:column;gap:10px;padding:8px 0}
.mo-row{display:grid;grid-template-columns:32px 1fr 40px;gap:10px;align-items:center}
.mo-row .mrh{font-family:"Source Han Serif SC","Songti SC",serif;font-size:15px;font-weight:500;text-align:right}
.mo-row .mrb{height:14px;background:var(--ink-100);border-radius:2px;position:relative;overflow:hidden}
.mo-row .mri{position:absolute;top:0;right:0;bottom:0;left:0;transform-origin:left center;animation:moFill 900ms var(--ease-ink) forwards}
.mo-row .mrv{font-family:"JetBrains Mono",mono;font-size:13px;color:var(--ink-700);text-align:left;font-variant-numeric:tabular-nums}
@keyframes moFill{from{transform:scaleX(0)}to{transform:scaleX(1)}}

/* 雷达图 */
.radar{position:relative;width:100%;aspect-ratio:1;max-width:280px;margin:0 auto}
.radar svg{width:100%;height:100%;overflow:visible}

/* ══ 喜忌条 ══ */
.xiji{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:1px;background:var(--ink-100);border:var(--line-hair);margin-top:22px}
@media (max-width:640px){.xiji{grid-template-columns:1fr}}
.xiji .cell{background:var(--paper-000);padding:20px 18px;display:flex;flex-direction:column;gap:6px}
.xiji .cell h4{font-family:"Source Han Serif SC","Songti SC",serif;font-size:14px;color:var(--ink-500);letter-spacing:.14em;font-weight:500;display:flex;gap:6px;align-items:center}
.xiji .cell h4::before{content:"";width:8px;height:8px;border-radius:50%;display:inline-block}
.xiji .yong h4::before{background:var(--wood)}
.xiji .ji h4::before{background:var(--cinnabar)}
.xiji .xian h4::before{background:var(--ink-500)}
.xiji .cell .words{font-family:"Source Han Serif SC","Songti SC",serif;font-size:22px;letter-spacing:.12em;color:var(--ink-900);line-height:1.3;font-weight:500}
.xiji .cell .desc{font-size:12px;color:var(--ink-500);line-height:1.8;letter-spacing:.03em;margin-top:4px}
.xiji .yong .words{color:var(--wood)}
.xiji .ji .words{color:var(--cinnabar)}

/* ══ 大运概览 + 折线 ══ */
.dayun-wrap{display:grid;grid-template-columns:repeat(6,1fr);gap:0;border:var(--line-hair);background:var(--ink-100)}
@media (max-width:560px){.dayun-wrap{grid-template-columns:repeat(3,1fr)}}
.dy{background:var(--paper-000);border-right:1px solid var(--ink-100);border-bottom:1px solid var(--ink-100);padding:16px 8px;text-align:center;display:flex;flex-direction:column;gap:4px;position:relative}
.dy:last-child{border-right:0}
.dy .zhi{font-family:"Source Han Serif SC","Songti SC",serif;font-size:22px;font-weight:700;color:var(--ink-900);letter-spacing:.02em;line-height:1}
.dy .shen{font-size:11px;color:var(--ink-500);letter-spacing:.06em;margin-top:2px}
.dy .range{font-family:"JetBrains Mono",mono;font-size:10px;color:var(--ink-300);letter-spacing:.02em;margin-top:auto}
.dy .badge{position:absolute;top:8px;right:8px;width:10px;height:10px}
.dy.good .zhi{color:var(--wood)}
.dy.good .badge{color:var(--wood)}
.dy.bad .zhi{color:var(--cinnabar)}
.dy.bad .badge{color:var(--cinnabar)}
.dy.neutral .zhi{color:var(--ink-700)}
.dy.neutral .badge{color:var(--ink-500)}

/* 大运折线图 */
.dy-chart{margin-top:24px;width:100%;height:160px}
.dy-chart svg{width:100%;height:100%;overflow:visible}

/* 吉凶徽记（SVG 复用） */
.jixi-badge{display:inline-block;width:12px;height:12px}

/* ══ 太极 · 日主能量 ══ */
.taiji-row{display:grid;grid-template-columns:120px 1fr;gap:24px;align-items:center;margin-top:8px;padding:20px;background:var(--paper-050);border:1px solid var(--ink-100)}
.taiji-row svg{width:100px;height:100px}
.taiji-row .tr-t{font-family:"Source Han Serif SC","Songti SC",serif;font-size:15px;color:var(--ink-700);letter-spacing:.04em;margin-bottom:6px}
.taiji-row .tr-d{font-size:13px;color:var(--ink-500);line-height:1.9}
@media (max-width:560px){.taiji-row{grid-template-columns:1fr}.taiji-row svg{margin:0 auto}}

/* ══ 十神关系图 ══ */
.shishen-wrap{display:grid;grid-template-columns:280px 1fr;gap:24px;align-items:center;margin-top:12px}
.shishen-wrap svg{width:100%;max-width:280px;aspect-ratio:1;margin:0 auto;display:block}
.shishen-legend{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;font-size:13px;color:var(--ink-700)}
.shishen-legend .sl-row{display:flex;gap:8px;align-items:center}
.shishen-legend .sl-line{width:20px;height:2px}
.shishen-legend .sl-name{font-family:"Source Han Serif SC","Songti SC",serif}
@media (max-width:680px){.shishen-wrap{grid-template-columns:1fr}}

/* ══ 解读段落 ══ */
.quote-block{border-left:1px solid var(--ink-900);padding:14px 22px;margin:22px 0;background:var(--paper-000);position:relative}
.quote-block::before{content:"";position:absolute;left:-5px;top:12px;width:9px;height:9px;background:var(--ink-900)}
.quote-block .q{font-family:"Source Han Serif SC","Songti SC",serif;font-size:17px;line-height:1.9;color:var(--ink-700);letter-spacing:.04em}
.quote-block .src{font-size:11px;color:var(--ink-500);letter-spacing:.1em;margin-top:10px;font-family:"JetBrains Mono",mono}
.analysis{font-size:15px;line-height:1.9;color:var(--ink-800);max-width:46em}
.analysis p{margin-bottom:14px}
.analysis b{color:var(--ink-900);font-weight:500}
.analysis .hl{background:rgba(158,43,37,.08);color:var(--cinnabar-deep);padding:0 2px;border-radius:1px}

/* ══ 流年表 ══ */
.ln-table{width:100%;border-collapse:collapse;margin-top:12px}
.ln-table th,.ln-table td{padding:12px 14px;border-bottom:1px solid var(--ink-100);text-align:left}
.ln-table th{background:var(--paper-100);font-size:11px;letter-spacing:.1em;color:var(--ink-500);font-weight:400;font-family:"JetBrains Mono",mono}
.ln-table td.num{font-family:"JetBrains Mono",mono;font-size:12px;color:var(--ink-300)}
.ln-table td.tag{font-family:"Source Han Serif SC","Songti SC",serif;font-size:14px;color:var(--ink-900)}
.ln-table td.ping{font-family:"JetBrains Mono",mono;font-size:11px;color:var(--wood);letter-spacing:.1em}
.ln-table td.zhong{font-family:"JetBrains Mono",mono;font-size:11px;color:var(--ink-500);letter-spacing:.1em}
.ln-table td.xiong{font-family:"JetBrains Mono",mono;font-size:11px;color:var(--cinnabar);letter-spacing:.1em}
.ln-table td.comment{font-size:13px;color:var(--ink-700);line-height:1.7}

/* ══ 分项卡 ══ */
.trait-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:1px;background:var(--ink-100);border:var(--line-hair);margin-top:16px}
.trait{background:var(--paper-000);padding:22px 24px}
.trait h4{font-family:"Source Han Serif SC","Songti SC",serif;font-size:16px;font-weight:500;margin-bottom:8px;display:flex;gap:10px;align-items:center;letter-spacing:.06em}
.trait h4::before{content:"";width:12px;height:1px;background:var(--ink-900)}
.trait p{font-size:14px;line-height:1.9;color:var(--ink-700)}

/* ══ 宜忌 ══ */
.yiji{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:var(--ink-100);border:var(--line-hair);margin-top:16px}
@media (max-width:560px){.yiji{grid-template-columns:1fr}}
.yiji .cell{background:var(--paper-000);padding:22px 24px}
.yiji h4{font-family:"Source Han Serif SC","Songti SC",serif;font-size:13px;color:var(--ink-500);letter-spacing:.14em;margin-bottom:10px}
.yiji ul{list-style:none;display:flex;flex-direction:column;gap:6px}
.yiji li{font-family:"Source Han Serif SC","Songti SC",serif;font-size:16px;letter-spacing:.08em;color:var(--ink-900);line-height:1.6}
.yiji li::before{content:"—";color:var(--ink-300);margin-right:10px}

/* ══ 显隐 ══ */
body[data-mode="simple"] .detail{display:none}
body[data-mode="simple"] .hide-detailed{display:block}
body[data-mode="detailed"] .hide-detailed{display:none}
body[data-mode="detailed"] .detail{display:block}

/* ══ 滚动入场 ══ */
[data-reveal]{opacity:0;transform:translateY(10px);transition:opacity var(--d3) var(--ease-ink),transform var(--d3) var(--ease-ink)}
[data-reveal].in{opacity:1;transform:none}
@supports (view-timeline:--x){
  [data-reveal]{animation:rvr both linear;animation-timeline:view();animation-range:entry 0% exit 6%}
  @keyframes rvr{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
}
@media (prefers-reduced-motion:reduce){
  *{transition-duration:.01ms !important;animation-duration:.01ms !important}
  [data-reveal]{opacity:1;transform:none}
}

/* SVG 动画 */
.luopan .lp-wedge{transition:opacity 600ms var(--ease-ink)}
.luopan .lp-ring{stroke-dasharray:1000;stroke-dashoffset:1000;animation:lpDraw 1100ms var(--ease-ink) forwards}
@keyframes lpDraw{to{stroke-dashoffset:0}}
.radar .rd-area{opacity:0;animation:rdIn 700ms 200ms var(--ease-ink) forwards}
@keyframes rdIn{to{opacity:.55}}
.radar .rd-outline{stroke-dasharray:1000;stroke-dashoffset:1000;animation:lpDraw 900ms var(--ease-ink) forwards}
.dy-chart .dyl-line{stroke-dasharray:1000;stroke-dashoffset:1000;animation:lpDraw 1200ms var(--ease-ink) forwards}
.dy-chart .dyl-dot{opacity:0;animation:rdIn 500ms var(--ease-ink) forwards}
.shishen-wrap .ssl-line{opacity:0;animation:sslIn 500ms var(--ease-ink) forwards}
@keyframes sslIn{to{opacity:1}}

/* ══ Toast ══ */
.toast{position:fixed;left:50%;bottom:32px;transform:translate(-50%,16px);z-index:80;
  background:var(--ink-900);color:var(--paper-050);font-family:"JetBrains Mono",mono;font-size:11px;letter-spacing:.04em;
  padding:10px 18px;border-radius:var(--r-sm);opacity:0;pointer-events:none;
  transition:opacity var(--d2),transform var(--d2) var(--ease-ink)}
.toast.on{opacity:1;transform:translate(-50%,0)}

/* ══ 页脚 ══ */
footer{background:var(--xuan);color:rgba(244,238,224,.75);margin:40px -40px -56px;padding:40px clamp(28px,4vw,48px);
  display:flex;gap:32px;align-items:center;justify-content:space-between;flex-wrap:wrap}
footer .brand{font-family:"Source Han Serif SC","Songti SC",serif;font-size:15px;letter-spacing:.14em;color:rgba(244,238,224,.9)}
footer .meta{font-family:"JetBrains Mono",mono;font-size:10px;letter-spacing:.06em;color:rgba(244,238,224,.5);line-height:2}


/* ══ 简版 CTA / 分享（产品层） ══ */
.xm-cta{margin-top:36px;padding:28px 24px;border:1px solid var(--ink-900);background:var(--ink-900);color:#fff;text-align:center;border-radius:var(--r-lg)}
.xm-cta h3{font-family:"Source Han Serif SC","Songti SC","Noto Serif SC",serif;font-size:22px;letter-spacing:.06em;margin-bottom:8px}
.xm-cta .sub{font-size:13px;color:rgba(251,248,241,.7);margin-bottom:18px}
.xm-cta .paywall-cta{display:inline-block;padding:12px 28px;background:var(--paper-050);color:var(--ink-900);border-radius:var(--r-md);font-weight:600;text-decoration:none;font-size:14px;letter-spacing:.04em}
.xm-cta .hint{margin-top:12px;font-size:11px;color:rgba(251,248,241,.45);letter-spacing:.06em}
.xm-cta .share-link{margin-top:14px;display:inline-block;font-size:12px;color:rgba(251,248,241,.7);text-decoration:underline;background:none;border:0;cursor:pointer}
.fab-share{position:fixed;right:16px;bottom:20px;z-index:90;display:inline-flex;align-items:center;gap:8px;padding:12px 18px;background:var(--ink-900);color:#fff;font-size:13px;font-weight:600;border-radius:var(--r-md);border:none;cursor:pointer;box-shadow:0 1px 0 rgba(18,16,13,.04),0 12px 32px -20px rgba(18,16,13,.28)}
.share-overlay{position:fixed;top:0;right:0;bottom:0;left:0;z-index:100;background:rgba(18,16,13,.45);display:none;align-items:flex-end;justify-content:center;padding:16px}
.share-overlay.open{display:flex}
.share-sheet{width:min(440px,100%);background:var(--paper-000);border:1px solid var(--ink-200);border-radius:var(--r-lg);padding:20px;max-height:86vh;overflow:auto}
.share-sheet-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}
.share-sheet-title{font-family:"Source Han Serif SC","Songti SC","Noto Serif SC",serif;font-size:18px}
.share-close{font-size:22px;line-height:1;color:var(--ink-500);background:none;border:0;cursor:pointer}
.share-card{border:1px solid var(--ink-100);padding:16px;background:var(--paper-050);margin-bottom:12px}
.share-card-brand{font-size:12px;color:var(--ink-500);margin-bottom:8px}
.share-card-headline{font-family:"Source Han Serif SC","Songti SC","Noto Serif SC",serif;font-size:22px;font-weight:700}
.share-card-line,.share-card-meta{font-size:13px;color:var(--ink-500);margin-top:6px}
.share-copy-box{font-size:12px;color:var(--ink-700);background:var(--paper-100);padding:12px;border-radius:var(--r-sm);white-space:pre-wrap;margin-bottom:12px}
.share-actions{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}
.share-btn{padding:8px 12px;border:1px solid var(--ink-200);border-radius:var(--r-sm);font-size:12px;background:var(--paper-000);cursor:pointer}
.share-btn.primary{background:var(--ink-900);color:#fff;border-color:var(--ink-900)}
.share-platforms{display:flex;flex-wrap:wrap;gap:6px}
.share-platform{padding:6px 10px;font-size:11px;border:1px solid var(--ink-100);border-radius:var(--r-sm);background:var(--paper-050);cursor:pointer}
.share-toast{position:fixed;left:50%;bottom:88px;transform:translateX(-50%);background:var(--ink-900);color:#fff;padding:8px 14px;border-radius:var(--r-sm);font-size:12px;opacity:0;pointer-events:none;transition:opacity .2s;z-index:110}
.share-toast.show{opacity:1}
.xm-footer{position:relative;z-index:2;max-width:900px;margin:0 auto;padding:28px clamp(16px,4vw,48px) 80px;text-align:center;color:var(--ink-500);font-size:12px;line-height:1.8}
.xm-footer .brand{font-family:"Source Han Serif SC","Songti SC","Noto Serif SC",serif;color:var(--ink-700);letter-spacing:.08em;margin-bottom:8px}
.xm-footer a{color:var(--ink-700);text-decoration:underline}
/* paid markdown body inside xuanmo */
.xm-prose{font-size:15px;line-height:1.9;color:var(--ink-800);max-width:46em}
.xm-prose p{margin-bottom:14px}
.xm-prose h3{font-family:"Source Han Serif SC","Songti SC","Noto Serif SC",serif;font-size:18px;font-weight:500;margin:28px 0 10px;letter-spacing:.04em}
.xm-prose h3::before{content:"";display:inline-block;width:14px;height:1px;background:var(--cinnabar);margin-right:10px;vertical-align:middle}
.xm-prose ul{padding-left:1.2em;margin:10px 0}
.xm-prose li{margin:4px 0}
.topbar .tabs a,.topbar .tabs span{height:32px;padding:0 16px;font-size:12px;letter-spacing:.06em;color:var(--ink-500);display:inline-flex;align-items:center;text-decoration:none}
.topbar .tabs .active{background:var(--ink-900);color:#fff}


/* ══ 详版杂志 DOM → 玄墨桥接 ══ */
html.report-xuanmo .section{padding-top:28px;margin-top:36px;border-top:1px solid var(--ink-200)}
html.report-xuanmo .section-header{display:flex;flex-wrap:wrap;align-items:baseline;gap:8px 12px;margin-bottom:16px}
html.report-xuanmo .section-title{flex:1 1 auto;min-width:8em}
html.report-xuanmo .section-number{font-family:"Noto Serif SC","Songti SC",serif;font-size:13px;color:var(--ink-300);letter-spacing:.14em}
html.report-xuanmo .section-title{font-family:"Noto Serif SC","Songti SC",serif;font-size:clamp(22px,2.8vw,28px);line-height:1.3;font-weight:700;letter-spacing:.04em;color:var(--ink-900)}
html.report-xuanmo .section-body,html.report-xuanmo .core-insight-body{font-size:15px;line-height:1.9;color:var(--ink-800);max-width:46em}
html.report-xuanmo .section-body p{margin-bottom:14px}
html.report-xuanmo .pull-quote,html.report-xuanmo .quote-block{border-left:1px solid var(--ink-900);padding:14px 22px;margin:22px 0;background:var(--paper-000)}
html.report-xuanmo .mingpan-board{display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--ink-100);border:var(--line-hair);margin-top:8px}
html.report-xuanmo .mp-pillar{background:var(--paper-000);padding:16px 8px;text-align:center}
html.report-xuanmo .mp-pillar.is-day-master{background:linear-gradient(180deg,#9E2B25,#7C1F1A);color:#FBF8F1}
html.report-xuanmo .mp-gan,html.report-xuanmo .mp-zhi{font-family:"Noto Serif SC","Songti SC",serif;font-size:clamp(22px,3.5vw,30px);font-weight:700;line-height:1.1}
html.report-xuanmo .mp-label{font-size:11px;letter-spacing:.1em;color:var(--ink-500);margin-bottom:8px}
html.report-xuanmo .mp-pillar.is-day-master .mp-label{color:rgba(251,248,241,.7)}
html.report-xuanmo .elements-grid,html.report-xuanmo .wx-layout{display:grid;gap:20px;margin-top:8px}
html.report-xuanmo .personality-grid{display:block;margin-top:8px}
html.report-xuanmo .personality-text{font-size:15px;line-height:1.9;color:var(--ink-800);max-width:46em}
html.report-xuanmo .personality-text p{margin-bottom:14px}
html.report-xuanmo .personality-grid + .trait-cards-grid{display:none}
html.report-xuanmo .personality-traits-list,html.report-xuanmo .trait-cards-grid{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
html.report-xuanmo .trait-item,html.report-xuanmo .trait-card{display:inline-flex;align-items:center;gap:8px;background:var(--paper-000);border:1px solid var(--ink-100);padding:8px 12px}
html.report-xuanmo .trait-item p,html.report-xuanmo .trait-card-desc,html.report-xuanmo .trait-card-num{display:none}
html.report-xuanmo .trait-badge,html.report-xuanmo .trait-card-word,html.report-xuanmo .trait-content h5{font-family:"Noto Serif SC","Songti SC",serif;font-size:13px;color:var(--ink-900);letter-spacing:.04em;margin:0}
html.report-xuanmo .talent-cards,html.report-xuanmo .trait-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:16px;background:transparent;border:0}
html.report-xuanmo .talent-card,html.report-xuanmo .trait-grid>div{background:var(--paper-000);border:1px solid var(--ink-100);padding:20px}
html.report-xuanmo .key-takeaway{margin-top:22px}
html.report-xuanmo .key-takeaway-box{border-top:1px solid var(--ink-100);padding-top:14px}
html.report-xuanmo .key-takeaway-label{font-family:"Noto Serif SC","Songti SC",serif;font-size:12px;letter-spacing:.16em;color:var(--ink-500);margin-bottom:10px}
html.report-xuanmo .key-takeaway-list{list-style:none;display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0}
html.report-xuanmo .key-takeaway-list li{border:1px solid var(--ink-200);background:var(--paper-000);padding:6px 10px;font-size:13px;color:var(--ink-800)}
html.report-xuanmo .key-takeaway-list strong{font-weight:500}
html.report-xuanmo .section-subtitle{width:100%;margin-top:4px;font-size:13px;color:var(--ink-500);letter-spacing:.04em}
html.report-xuanmo .top-nav,html.report-longform:not(.report-xuanmo) .hero:not(.hero-grid),html.report-xuanmo .toc,html.report-xuanmo .paywall-section{display:none!important}
html.report-xuanmo .hero{display:block!important}
html.report-xuanmo .pan .row.head>div{white-space:nowrap}
html.report-xuanmo body,html.report-xuanmo .frame{padding-bottom:28px}
@media (max-width:560px){
  html.report-xuanmo .pan .row.head>div{font-size:12px;letter-spacing:.04em;padding-left:2px;padding-right:2px}
  html.report-xuanmo .luopan{max-width:260px}
  html.report-xuanmo .radar{margin-bottom:56px}
  html.report-xuanmo .fab-share{bottom:14px;right:12px;padding:10px 14px}
}
html.report-xuanmo .container{max-width:none;padding:0;margin:0}
html.report-xuanmo .main,html.report-xuanmo main.report-main{position:relative;z-index:3;padding:0}
html.report-xuanmo footer.site-footer{display:none}
`;
