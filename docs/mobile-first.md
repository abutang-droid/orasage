# OraSage 前端设计规范

> **移动优先（Mobile First）**：所有页面优先适配手机显示，再向上兼容平板与 PC。  
> 视觉 / 组件色板与排版以 [`design-system/OraSage-Design-System-v2.0.md`](design-system/OraSage-Design-System-v2.0.md)「玄墨」为准。

## 核心原则

1. **默认样式面向手机**（375px 宽度），用 `sm:` / `md:` / `lg:` 渐进增强桌面体验
2. **触控目标 ≥ 44px**（按钮、链接、菜单项）
3. **安全区域**：刘海屏 / 底部横条使用 `env(safe-area-inset-*)`
4. **viewport**：`width=device-width`, `viewport-fit=cover`
5. **避免横向滚动**：`overflow-x: hidden`，内容宽度 `w-full`
6. **交互反馈**：移动端用 `active:` 替代 `hover:`

## Tailwind 断点用法

| 断点 | 宽度 | 用途 |
|------|------|------|
| 默认 | &lt; 640px | 手机（主要设计目标） |
| `sm:` | ≥ 640px | 大屏手机 / 小平板 |
| `md:` | ≥ 768px | 平板 / 小桌面 |
| `lg:` | ≥ 1024px | 桌面导航、多栏布局 |

## 布局模式

- **导航**：PC / 平板浏览器顶栏水平菜单；窄窗与手机顶栏折叠菜单。**无左侧导航轨**。同一页面只显示一套。详见 [`AGENT-RULES.md`](AGENT-RULES.md)「全站响应式导航」。
- **卡片列表**：手机单列纵向；`md:` 以上多列网格
- **CTA 按钮**：手机全宽（`max-w-xs`）；桌面自适应宽度
- **内容页**：`PageShell` 组件统一 `px-5 py-10` 移动内边距

## 各 App 要求

| App | 移动优先 |
|-----|---------|
| main（门户） | ✅ 已实施 |
| auth | 登录/注册页需独立适配 |
| bazi / ziwei / tarot | 接入时遵循本规范 |
| shop | 结账浮层必须手机友好 |

## 可安装（Android / Chrome）

每个子域单独一份 Web App Manifest（`display: standalone`），安装后留在该来源内。字段定义在 `shared/pwa/install-manifest.ts`。图标用 `shared/brand/favicon/icon-192.png` 与 `icon-512.png`，复制到各应用的 `public/`（bazi 为 `client/public/`，auth 为 `auth-service/public/`）。

| 应用 | 打开地址 |
|------|----------|
| main | `/` |
| shop | `/` |
| auth | `/login` |
| admin | `/` |
| cms | `/admin` |
| bazi | `/` |
| ziwei | `/chart` |
| tarot | `/` |

## 参考实现

- `shared/app-shell/SiteTopNav.tsx` — PC 顶栏主导航
- `shared/app-shell/BottomNav.tsx` — 移动 5 键底栏
- `main/src/components/Header.tsx` — 门户移动顶栏（Logo + 登录）
- `main/src/components/PageShell.tsx` — 内容页容器
- `main/src/app/[locale]/globals.css` — 安全区与触控基础样式
