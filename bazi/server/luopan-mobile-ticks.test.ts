/**
 * 回归：手机浏览器上罗盘数字飞出环外。
 * 禁止 CSS 整环/刻度 rotate，禁止窄屏写死 dial 高度。
 *
 * 必须同时扫源码和 dist：只扫源码挡不住「overlay 一份旧 bazi/dist」把生产盖坏。
 */
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "../client/src/pages/luopan");
const distAssets = path.resolve(here, "../dist/public/assets");
const cssRaw = fs.readFileSync(path.join(root, "luopan.css"), "utf8");
const css = cssRaw.replace(/\/\*[\s\S]*?\*\//g, "");
const engine = fs.readFileSync(path.join(root, "engine.js"), "utf8");

function readDistBundles() {
  if (!fs.existsSync(distAssets)) return null;
  const files = fs.readdirSync(distAssets);
  const cssName = files.find((f) => /^index-.*\.css$/.test(f));
  const jsName = files.find((f) => /^index-.*\.js$/.test(f));
  if (!cssName || !jsName) return null;
  return {
    css: fs.readFileSync(path.join(distAssets, cssName), "utf8"),
    js: fs.readFileSync(path.join(distAssets, jsName), "utf8"),
    cssName,
    jsName,
  };
}

describe("luopan mobile tick invariants", () => {
  it("does not lock dial height on narrow screens", () => {
    expect(css).not.toMatch(/\.dial\s*\{[^}]*height\s*:\s*340px/);
    expect(css).not.toMatch(/height:\s*340px/);
    expect(css).toMatch(/max-width:\s*374px/);
    expect(css).toMatch(/aspect-ratio:\s*1\/1/);
  });

  it("dial SVG uses height:auto (Android tablet Chrome collapses height:100%)", () => {
    expect(css).toMatch(/#dialSvg\s*\{[^}]*height:\s*auto/);
    // absolute inset + height:100% 在部分 Android 平板上 used height=0，只剩中心印
    expect(css).not.toMatch(/#dialSvg\s*\{[^}]*height:\s*100%/);
    expect(css).not.toMatch(/#dialSvg\s*\{[^}]*position:\s*absolute/);
    expect(engine).toContain("function ensureDialSize");
  });

  it("keeps pad2 helper used by readout (regression: voice removal deleted it)", () => {
    expect(engine).toMatch(/const\s+pad2\s*=/);
    expect(engine).toMatch(/pad2\s*\(/);
    expect(engine).not.toMatch(/SpeechRecognition|webkitSpeechRecognition/);
  });

  it("sizes tablet dial ~48% / form ~52% with wider form column", () => {
    expect(engine).toContain("function isTabletViewport");
    expect(engine).toMatch(/dial-stage/);
    expect(engine).toMatch(/0\.48/);
    expect(engine).toMatch(/--luopan-col/);
    expect(engine).toMatch(/--luopan-form-col/);
    expect(css).toMatch(/flex:\s*0\s+0\s+48%/);
    expect(css).toMatch(/max-height:\s*52%/);
    expect(css).toMatch(/--luopan-form-col/);
    expect(css).toMatch(/luopan-footer-panel/);
  });

  it("keeps web tablet browsers on PC layout; immersive is native-shell only", () => {
    const detect = fs.readFileSync(
      path.resolve(here, "../client/src/lib/baziTabletDetect.ts"),
      "utf8",
    );
    expect(detect).toContain("isNativeTabletShell");
    expect(detect).toContain("shouldUseBaziTabletImmersive");
    expect(detect).not.toMatch(/1366/);
    expect(engine).not.toMatch(/1366/);
    expect(engine).toMatch(/luopan-tablet-immersive/);
    expect(engine).toMatch(/data-orasage-tablet-shell/);
    expect(css).not.toMatch(/max-width:\s*1366px/);
    expect(css).toMatch(/\.luopan-root\.luopan-tablet-immersive/);
    expect(css).toMatch(/data-orasage-tablet-shell/);
  });

  it("keeps text inputs with flanking ± steppers for date/time", () => {
    const markup = fs.readFileSync(path.join(root, "markup.html"), "utf8");
    expect(markup).toMatch(/class="val-input"/);
    expect(markup).toMatch(/id="roH"/);
    expect(markup).toMatch(/class="mini"/);
    expect(markup).toMatch(/data-k="year"/);
    expect(engine).toContain("function commitRoField");
    expect(engine).toContain("function setRoVal");
    expect(engine).toMatch(/querySelectorAll\("\.mini"\)/);
    expect(engine).toMatch(/roH/);
    expect(css).toMatch(/\.val-input/);
    expect(css).toMatch(/\.mini/);
  });

  it("clamps date readout row within container width on tablet", () => {
    expect(engine).toMatch(/--luopan-form-col/);
    expect(engine).toMatch(/dialScreen/);
    expect(css).toMatch(/\.readout\{[\s\S]*?max-width:\s*100%/);
    expect(css).toMatch(/min-width:\s*0\s*!important/);
  });

  it("keeps IME form within one visible screen (place mode hides dial)", () => {
    expect(engine).toContain("function lockAppHeight");
    expect(engine).toContain("function applyImeShift");
    expect(engine).toContain("function isPlaceInput");
    expect(engine).toContain("luopan-ime-open");
    expect(engine).toContain("luopan-ime-place");
    expect(engine).toMatch(/--luopan-app-h/);
    expect(engine).toMatch(/--luopan-vv-h/);
    expect(engine).toMatch(/if\(imeOpen\) return/);
    expect(css).toMatch(/--luopan-app-h/);
    expect(css).toMatch(/luopan-ime-open/);
    expect(css).toMatch(/luopan-ime-place/);
    expect(css).toMatch(/luopan-ime-place.*\.dial-stage|html\.luopan-ime-open\.luopan-ime-place/);
  });

  it("keeps date readout columns stable under IME (no whole-row deform)", () => {
    expect(engine).toContain("function isDateInput");
    expect(engine).toContain("luopan-ime-date");
    expect(css).toMatch(/grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/);
    expect(css).toMatch(/luopan-ime-date/);
    expect(css).toMatch(/luopan-ime-date[\s\S]*?\.dial-stage|html\.luopan-ime-open\.luopan-ime-date/);
  });

  it("centers OraSage logo in the seal filling the inner circle", () => {
    const markup = fs.readFileSync(path.join(root, "markup.html"), "utf8");
    expect(markup).toMatch(/seal-logo/);
    expect(markup).not.toMatch(/class="s1">命</);
    expect(css).toMatch(/\.seal\{[^}]*width:\s*27\.62%/);
    expect(css).toMatch(/\.seal-logo/);
  });

  it("uses rAF-batched drag, label cache, and inertia for silky dial spin", () => {
    expect(engine).toContain("function renderSpin");
    expect(engine).toContain("function cacheLabels");
    expect(engine).toContain("function runInertia");
    expect(engine).toContain("function estimateAngVel");
    expect(engine).toContain("paintReadoutLite");
    expect(engine).toMatch(/DRAG_GAIN/);
    expect(engine).toMatch(/INERTIA_GAIN/);
    expect(engine).toMatch(/requestAnimationFrame\(flushDragLabels\)/);
    expect(engine).toMatch(/passive:\s*false/);
    expect(css).toMatch(/touch-action:\s*none/);
  });

  it("keeps immersive scroll-lock luopan-only; sub-pages use tablet flag", () => {
    const clientSrc = path.resolve(here, "../client/src");
    const hook = fs.readFileSync(
      path.join(clientSrc, "lib/useBaziTabletImmersive.ts"),
      "utf8",
    );
    const shell = fs.readFileSync(
      path.join(clientSrc, "components/OraSageAppShell.tsx"),
      "utf8",
    );
    expect(hook).toContain("useIsBaziTablet");
    expect(hook).toContain("data-orasage-bazi-tablet");
    expect(hook).toContain("data-orasage-bazi-immersive");
    expect(shell).toContain("useIsBaziTablet");
    expect(shell).not.toMatch(/useBaziTabletImmersive\s*\(/);
  });

  it("Chrome 83 path: ensureDialSize always pins square px (no aspect-ratio)", () => {
    expect(engine).toMatch(/box\.style\.height\s*=\s*w\s*\+\s*["']px["']/);
    expect(engine).toMatch(/svg\.setAttribute\(\s*["']height["']/);
    expect(css).toMatch(/@supports\s+not\s*\(\s*aspect-ratio/);
  });

  it("ships Chrome 83 fallbacks (no sole reliance on aspect-ratio / dvh)", () => {
    // 100vh 在前，100dvh 渐进增强（Chrome 108+）
    expect(css).toMatch(/min-height:\s*100vh/);
    expect(css).toMatch(/min-height:\s*100dvh/);
    // 旧引擎无 aspect-ratio 时的占位，且不得用 absolute+height:100% 铺 SVG
    expect(css).toMatch(/@supports\s+not\s*\(\s*aspect-ratio/);
    expect(engine).toContain("function dialMaxWidth");
    // ensureDialSize 必须写回 SVG width/height 属性（Chrome 83 主路径）
    expect(engine).toMatch(/svg\.setAttribute\(\s*["']width["']/);
    expect(engine).toMatch(/svg\.setAttribute\(\s*["']height["']/);
    expect(engine).toMatch(/box\.style\.height\s*=\s*w\s*\+\s*["']px["']/);
  });

  it("does not CSS-rotate ring groups or tick labels", () => {
    // 曾用 transform-origin:210px + will-change 配合 CSS rotate，窄屏必炸
    expect(css).not.toMatch(/\.ring-g\s*\{[^}]*will-change:\s*transform/);
    expect(css).not.toMatch(/\.ring-g\s*\{[^}]*transform-origin:\s*210px/);
    expect(css).not.toMatch(/\.tick-t\{[^}]*transform-box:\s*fill-box/);
    expect(css).not.toMatch(/\.hour-t\{[^}]*transform-box:\s*fill-box/);
    expect(css).not.toMatch(/\.min-t\{[^}]*transform-box:\s*fill-box/);
  });

  it("spins rings and uprights labels in SVG user space", () => {
    expect(engine).toContain("function spinRing");
    expect(engine).toContain("function uprightLabel");
    expect(engine).toMatch(/setAttribute\(\s*["']transform["']\s*,\s*`rotate\(\$\{R\.th\} \$\{C\} \$\{C\}\)`/);
    expect(engine).not.toMatch(/R\.g\.style\.transform\s*=\s*`rotate\(\$\{R\.th\}deg\)`/);
    expect(engine).not.toMatch(/t\.style\.transform\s*=\s*`rotate\(/);
    expect(engine).toMatch(/R\.g\.style\.transform\s*=\s*[`'"]{2}/);
  });
});

const dist = readDistBundles();

describe.skipIf(!dist)("luopan mobile tick invariants (built dist)", () => {
  it("built CSS keeps a square dial and never locks height:340px", () => {
    const bundle = dist!.css.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(bundle).not.toMatch(/height:\s*340px/);
    expect(bundle).not.toMatch(/transform-origin:\s*210px/);
    expect(bundle).toMatch(/max-width:\s*374px/);
    expect(bundle).toMatch(/aspect-ratio:\s*1\/1/);
    expect(bundle).toMatch(/min-height:\s*100vh/);
    expect(bundle).toMatch(/@supports\s+not\s*\(\s*aspect-ratio/);
  });

  it("built JS rotates rings in SVG user space, not CSS deg", () => {
    const js = dist!.js;
    expect(js).toMatch(/setAttribute\("transform",`rotate\(/);
    expect(js).not.toMatch(/\.style\.transform=`rotate\(\$\{[^}]+\}deg\)`/);
  });

  it("built JS always pins dial SVG width/height for old Chrome", () => {
    const js = dist!.js;
    // Immersive dial sizing is shell-attr gated (web tablet = PC); still pin SVG size.
    expect(js).toMatch(/data-orasage-tablet-shell/);
    expect(js).toMatch(/setAttribute\(["']width["']/);
    expect(js).toMatch(/setAttribute\(["']height["']/);
  });
});
