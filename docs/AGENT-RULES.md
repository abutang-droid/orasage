# Agent 工作规则

## 最高宪法（改动前必读）

**任何代码改动，都必须先审核是否牵涉其它关联分支（模块 / 应用 / 共享层 / 部署链路 / Git 分支）。**

1. **牵涉则必须穿透到最末端**
   - 沿调用链、依赖链、配置链、数据流一路追到叶子节点（最终消费者、入口页面、API、部署脚本、环境变量等），不得停在直接改动点。
   - 典型关联：`shared/` → 各 App 副本；`cms` → 各站 Hero/内容 API；`auth-service` → shop/admin/命理 App 登录桥接；`deploy/` → 线上 systemd/nginx。

2. **评估对其它分支的影响**
   - 列出所有受影响的 App、路由、构建产物与部署步骤。
   - 说明行为变化：兼容 / 需同步改 / 可能回归；必要时在同一变更内一并修复，或明确记录例外与后续任务。

3. **保证本次改动不影响其它功能**
   - 未在任务范围内的全站能力（导航、登录、支付、Hero、其它子域）不得意外受损。
   - 合入前对受影响路径做针对性验证（构建、`tsc`、关键页面或 API 抽检）；无法验证时须在说明中写明风险与待验项。

> 未完成上述审核与穿透时，不得开始实现或合入。

## 「全站」范围

**「全站」指当前公网根域名下的所有页面**（默认 `orasage.com`；临时域 `orcos.win`，见 [`deploy/ORCOS-WIN.md`](../deploy/ORCOS-WIN.md)），包括但不限于：

| 子域 / 应用 | 说明 |
|-------------|------|
| `{root}` / `www.{root}` | main 门户 |
| `shop.{root}` | 商城 |
| `auth.{root}` | 登录 / 用户中心 |
| `admin.{root}` | 运营后台 |
| `admin.{root}/cms` | 内容管理后台（Payload） |
| `bazi.{root}` | 八字 |
| `ziwei.{root}` | 紫微 |
| `tarot.{root}` | 塔罗 |

（`{root}` = `SITE_ROOT_DOMAIN`，如 `orasage.com` 或 `orcos.win`。）

- 除非任务中**单独列出例外**，否则不对 main / 子应用 / 后台（admin、cms）做区分或特殊豁免。
- 后台页面（admin、cms）同样遵循全站视觉与导航规范。
- 共享导航以 `shared/app-shell/` 为主源，构建前同步到各应用的 `orasage-app-shell` 副本。

## 全站响应式导航（平台统一）

| 终端 | 导航形态 |
|------|----------|
| **PC / 平板浏览器（≥1024px）** | 顶部水平菜单：英文 **Shop → Insights → Origins → Readings**；中文 **首页 / 商城 / 玄析 / 造物 / 测算** + Search · Me · Cart + 语言切换（商城、玄析无二级；道藏与名人案例在测算二级）。含 1024×1280 竖屏平板**浏览器**（与 PC 一致）；原生 APK 壳除外 |
| **Android / 触控平板（短边 ≥600px 且宽度 &lt;1024px）** | 左侧常驻导航轨（分类 + 子链接 + 我的 / 我的解读）。顶栏只留搜索、购物车、语言、登录。不显示折叠菜单，不用悬停下拉。触发条件：`min-width` 与 `min-height` 都 ≥600px，并且（主指针为 `coarse`，或宽度 &lt;1024px）；**宽度 ≥1024 的浏览器改走 PC 顶栏** |
| **手机（短边 &lt;600px）** | 顶部统一样式：**品牌 + 搜索/语言/登录 + 折叠菜单按钮**；展开全站主导航面板（无底部固定栏）。横屏手机高度 &lt;600px，仍用这一套，不进导航轨 |

- 手机、平板、PC 通过 CSS 媒体查询切换主导航；同一页面只呈现一套主导航（导航轨显示时，水平菜单与折叠面板均为 `display: none`）。
- 平板导航轨用字面色 `#ffffff` + `var(--shell-menu-bg, …)` 双写，避免脱离 `.orasage-app-shell` 时透底。
- **移动折叠菜单面板必须不透明**：`.orasage-site-mobile-nav-panel` 用字面色 + `var(--shell-menu-bg, …)` 双写；`--shell-*` 只定义在 `.orasage-app-shell` 时，门户 `Header` 里的面板会变成透明文字叠在首页上（2026-10-04）。`:root` / `.orasage-site-chrome` 也要带 light token。
- 全站页脚：上行 **功效/娱乐免责声明**，下行 **版权 + 隐私政策 + 服务条款**（与 main 一致）。
- 子页「返回」放在内容区工具条，不占顶栏主导航位。

## 布局与功能变更

- **未经明确批准**，不要改动全局布局或增删产品功能。
- 大规模 UI 变更前先与任务方确认范围与例外。

## 反复回归坑：八字罗盘手机刻度数字

**症状（手机浏览器）**：罗盘环上的年/月/日/时/分数字不在环上、飞出盘外或叠层错乱。

**根因（已多次复现，含 2026-10-04 再次复发）**：

1. 窄屏把 `.dial` 写死 `height:340px`（或任何固定高）→ SVG viewBox 被拉成长方形，刻度与色块错位。
2. 用 **CSS** `transform: rotate(...)` 转整环（`.ring-g`）或刻度字，再叠 SVG 子级 `rotate` → 手机缩放后 CSS 盒坐标与 SVG 用户坐标对不上，数字甩出环。
3. **分支未合入**：修复在 `cursor/bazi-luopan-mobile-ticks-cdf4`，后续工作从 `bazi-luopan-home` 分支出去时没带上该补丁；再 overlay `bazi/dist` 就会把生产盖回坏版本。

**正确做法（改 `bazi/client/src/pages/luopan/` 时必守）**：

- `.dial` 始终用 `aspect-ratio: 1/1` + `height: auto`；`@media (max-width:400px)` 只收 `max-width`，**禁止**再写死高度。
- `#dialSvg` 在支持 `aspect-ratio` 的引擎上用 `width:100%; height:auto; aspect-ratio:1/1`。**禁止**在现代路径写 `height:100%` / `position:absolute; inset:0`——会把 used height 算成 0，只剩中心 mic 印（2026-11-29）。
- **Chrome 83 / Android 11 ZC-356**：无 `aspect-ratio`（88+），且打包产物若含 **private methods**（84+）会导致 `type=module` 整包 SyntaxError、罗盘根本不挂载。`vite.config.ts` 必须 `build.target: "chrome83"`；`ensureDialSize()` 始终写回正方形像素宽高；`index.html` 有旧 Chrome 计算器模式兜底。
- 整环旋转：`spinRing()` → SVG `transform="rotate(th Cx Cy)"`，并清空 `style.transform`。
- 刻度正向：`uprightLabel()` → SVG `rotate(angle x y)`，**不要**给 `.tick-t` / `.hour-t` / `.min-t` / `.ring-g` 写 CSS rotate / `transform-origin: 210px`。
- 合并其它分支 / overlay `bazi/dist` 前，跑 `pnpm exec vitest run server/luopan-mobile-ticks.test.ts`（源码 + **已构建 dist** 都扫）；测试失败则禁止 scp/tar 覆盖生产。`deploy/bazi/deploy-bazi.sh` 在 `pnpm run build` 后也会跑同一套测试。
- 验收：线上 CSS 不得含 `height:340px` / `transform-origin:210px` / `#dialSvg{…height:100%}`；JS 不得含 `.style.transform=\`rotate(${…}deg)\``。当前复发就是 overlay 了报告样式分支的旧 dist（`index-r4bqeKPv.js` + `.dial{width:340px;height:340px}`）。

回归测试：`bazi/server/luopan-mobile-ticks.test.ts`。

## 反复回归坑：付费后仍停在解锁页 / 完整报告又没了

**症状**：mock/真付 `report-bazi-basic` 成功后回到 `/classic?paid=1`，看到的还是「付费解锁」简版页；或「完整报告」反复消失。

**根因（已多次复现，含 2026-10-05、2026-10-10）**：

1. 游客排盘把 `user_readings.userId` 写成 `0`；结账必须登录。`runReportJob` 若 `reading.userId !== payerUserId` 直接抛 `reading user mismatch`，HTML 永不升级为 paid。
2. 回跳用 `probeFixedReport` **文件在就打开**，不管 `data-report-tier`。shop 任务是 fire-and-forget，落地时文件几乎总是 free，于是整页换成解锁页。
3. `usePaymentFlow` 立刻从 URL 删掉 `paid`，刷新后连「正在生成」都不走。
4. **只部署 bazi、不重建 auth dist**：源码已允许 `userId=0`，但运行中的 auth 仍是旧 `.positive()`，游客 `upsert reading` 400 → 磁盘有 free HTML、库无行 → `report-job` 报 `reading not found` → 永远不写 paid。
5. 付费超时后打开 free「兜底」——看起来像完整报告又丢了。**禁止**。

**正确做法**：

- 任务允许认领 `userId=0`；别人的盘仍拒绝。
- `paid=1` 只 `waitForPaidReport` 等到 `data-report-tier="paid"`；超时提示刷新，禁止打开 free、禁止再露 SPA 付费墙。
- 回跳再调 `bazi.ensurePaidReport`（与通道 A 同锁）。
- 不要从回跳 URL 去掉 `paid` / `readingId`。
- `deploy/bazi/deploy-bazi.sh` 必须重建并重启 `orasage-auth`，并用 `userId=0` 冒烟。
- 物化时写 `reading_*.payload.json` 旁路；auth upsert 失败时 `report-job` 可从旁路补建记录。

回归测试：`bazi/server/reportUnlock.test.ts`、`bazi/server/paid-return.test.ts`。

## 八字排盘五条硬规则

产品全文见 [`docs/BAZI-REPORT-PRODUCT.md`](BAZI-REPORT-PRODUCT.md)。改排盘 / 报告 / overlay `bazi/dist` 时必守：

1. `/` 经典模式与 `/classic` 计算器模式共用 `calcSingleBazi`，禁止两套算法。
2. 用户第一步看到的正文必须走 `generateBaziReportContent(..., 'brief')`（网络 AI）。禁止把本地 `composeFreeReport` 当作用户可见简版。四柱与雷达先本地 `calcSingleBazi`，再由同一网络 AI 校准，页面以校准结果为准。
3. 先简版，再付费解锁详版；SKU `report-bazi-basic`，同一 `reading_*.html`。
4. 排过即 upsert `user_readings` 并落静态 HTML。身份 = 输入指纹 + 账号或 `orasage:device-id`。已有文件禁止重生成。
5. 付费回跳、语言、分享契约不变。

## 生产环境与 SSH（Cloudflare Tunnel）

家用生产机经 **Cloudflare Tunnel** 对外；**GCP VPS `34.75.40.67` 是另一套环境，勿当作默认部署目标**。

| 环境 | 角色 | Agent 策略 |
|------|------|------------|
| 家用服务器（源站；公网域可为 `orasage.com` 或临时 `orcos.win`） | 当前生产 | 部署 / 验证 / SSH 的目标 |
| GCP `34.75.40.67` | 历史 VPS / 其它分支 | **除非任务明确要求，否则不 SSH、不部署、不修改** |

临时公网域切换：`SITE_ROOT_DOMAIN=orcos.win bash deploy/switch-public-domain.sh`（须先在 CF Tunnel 加 Public Hostname）。

### SSH 连接规则

1. **禁止**对 `orasage.com`、`ssh.orasage.com` 等 Cloudflare 橙云域名 **直连 `:22`**（会连到 CDN IP 并超时）。
2. Tunnel SSH hostname 为 **`ssh.orasage.com`**；登录用户为 **`root`**（不是 `ubuntu`）。
3. 部署脚本 `deploy/lib/ssh-setup.sh` 会在以下情况 **自动** 启用 Cloudflare Tunnel：
   - `SSH_HOST` 为 `ssh.*`（如 `ssh.orasage.com`），或
   - `SSH_USE_CLOUDFLARE_TUNNEL=1`
4. 自动模式：把 `cloudflared access ssh --hostname %h` 写入 `~/.ssh/config.orasage-deploy`（已验证可用于 `ssh.orasage.com`）。调用方用 `ssh $SSH_OPTS` 时不会把带空格的 ProxyCommand 拆碎。
5. 显式关闭 Tunnel：`SSH_USE_CLOUDFLARE_TUNNEL=0`（用于 GCP 等直连 IP）。

### Cloud Agent Secrets（Cursor Dashboard）

在 [Cloud Agents → Secrets](https://cursor.com/dashboard/cloud-agents) 添加（**新开 Agent 后生效**）：

| Name | Type | 值 |
|------|------|-----|
| `SSH_PRIVATE_KEY` | Runtime Secret | 完整 PEM 私钥 |
| `SSH_HOST` | Environment Variable | `ssh.orasage.com` |
| `SSH_USER` | Environment Variable | `root` |

可选：`CF_ACCESS_CLIENT_ID` / `CF_ACCESS_CLIENT_SECRET`（Runtime Secret，若 Zero Trust Access 策略要求 Service Token）。

验证：

```bash
source deploy/lib/ssh-setup.sh && setup_ssh_key && test_ssh_connection
```

### GitHub Actions

Actions runner **无法**走家用 Tunnel；若部署 GCP 仍用 `SSH_HOST=34.75.40.67` + IAP。家用生产部署由 **Cloud Agent 或本地** 执行 `bash deploy/remote-deploy-all.sh` / `bash scripts/vps-deploy-main.sh`。

## Step 5 内容填充（Insights / Making）

| 目标 | 路径 | 说明 |
|------|------|------|
| Insights ≥24 篇 | `main/src/lib/insights-articles/` → `/insights/{pillar}/{slug}` | 数据驱动；`bash scripts/content-baseline-audit.sh` 计数 |
| Making 7 篇成稿 | `shared/origins-making/` → `/origins/the-making/[sku]` | 5 水晶 SKU + Atelier + Our Story |

**Insights 写作规则**

- 双语 `{ en, zh }` 段落，存于 `insights-articles/*.ts`（非 CMS）。
- 日主 / 五行 / 节气：结构、原型、内省提示；**禁止**运势 / 功效 / 结果承诺（`node scripts/lint-claims.mjs`）。
- 水晶志：意图提醒 + 可核验规格，链到 Shop / The Making。
- 新增文章：在 pillar 文件加条目 → 自动进 sitemap、`#latest`、pillar 列表。

**Making 成稿规则**

- 规格以 `MAKING_META` 为准；成稿后更新页面叙事并加入 `MAKING_LIVE_SKUS`。
- 去掉「still writing」占位后再算完成。
