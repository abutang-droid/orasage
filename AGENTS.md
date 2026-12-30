# AGENTS.md

> **Agent 规则**：执行任务前请阅读 [`docs/AGENT-RULES.md`](docs/AGENT-RULES.md)（含 **最高宪法：关联分支穿透与影响评估**、「全站」范围定义与导航规范）。

## Cursor Cloud specific instructions

### Local Cloud Agent bootstrap

Repository-managed environment config lives in `.cursor/environment.json`.

- `install` runs `bash scripts/cloud-agent/install.sh`: PostgreSQL 16 via apt, `npm ci` / `pnpm install` for all 8 apps plus `packages/*`, and gitignored local `.env` files when missing.
- `start` runs `bash scripts/cloud-agent/start.sh`: starts the Postgres 16 cluster, creates `orasage_{auth,cms,bazi,tarot}`, pushes Drizzle / Prisma / Payload schema. If `SSH_PRIVATE_KEY` is present it is written to `~/.ssh/id_rsa` (no wait loop).
- Default terminals: `auth-service` (:3101), `main` (:3100, locale path `/zh-CN`), `shop` (:3102), `ziwei` (:3111, redirects to `/chart`). Start the others on demand:
  - `admin`: `cd admin && npm run dev` (:3103)
  - `cms`: `cd cms && npm run dev` (:3120) after `npm run migrate`
  - `bazi`: `cd bazi && PORT=3110 pnpm dev` (:3110)
  - `tarot`: `cd tarot && PORT=3112 npm run dev` (:3112)
- Local JWT/DB values in those `.env` files are well-known Cloud Agent dummies, not production secrets. They must match across apps (`JWT_SECRET`).
- Auth cookie domain still defaults to `.orasage.com`. Hitting `127.0.0.1` over HTTP will not keep `orasage_token`; use the JSON `token` as `Authorization: Bearer`.

### Production SSH via Cloudflare Tunnel

Home production uses **Cloudflare Tunnel**; do **not** SSH to `orasage.com:22` or default to GCP `34.75.40.67` for deploys. See [`docs/AGENT-RULES.md`](docs/AGENT-RULES.md) § 生产环境与 SSH.

**Cloud Agent Secrets** (new session required after save):

| Name | Type | Value |
|------|------|-------|
| `SSH_PRIVATE_KEY` | Runtime Secret | full PEM private key |
| `SSH_HOST` | Environment Variable | `ssh.orasage.com` |
| `SSH_USER` | Environment Variable | `root` |

`deploy/lib/ssh-setup.sh` uses `cloudflared access ssh` when `SSH_HOST` matches `ssh.*`. Verify: `source deploy/lib/ssh-setup.sh && setup_ssh_key && test_ssh_connection`.

### Temporary public domain `orcos.win`

When `orasage.com` is unreachable, use **`orcos.win`** as the same origin stack’s public entry. Apps read `SITE_ROOT_DOMAIN` / `NEXT_PUBLIC_ROOT_DOMAIN` / `VITE_ROOT_DOMAIN` (see `shared/site-domain.ts`). On the home server:

```bash
cd /opt/orasage && git pull --ff-only origin main
SITE_ROOT_DOMAIN=orcos.win bash deploy/switch-public-domain.sh
```

Cloudflare Tunnel Public Hostnames + DNS for `*.orcos.win` must be added in Zero Trust (token-only agents cannot). On the home server, main listens on **`:3105`** behind nginx tunnel-split on **`:3100`**. Details: [`deploy/ORCOS-WIN.md`](deploy/ORCOS-WIN.md).

### What is runnable in this repo

All 8 apps now have source in this repo: `main/` (Next.js 15 portal),
`auth-service/` (Express + Drizzle + `jose`, port 3101), `shop/` (Next.js,
port 3102), `admin/` (Next.js skeleton, port 3103), `cms/` (Payload CMS
skeleton, port 3120), and `bazi/` `ziwei/` `tarot/` (vendored from the
separate `abutang-droid/bazi-calculator` / `ziwei-doushu` / `tarot-mind`
repos — copied working trees, not git subtrees, so they don't carry their
original commit history). `deploy/{bazi,ziwei,tarot}/` also still contains a
`proxy` fallback mode (reverse-proxies to the pre-migration external
services) kept only as a rollback path; `native` (building the vendored
source) is now the default. `deploy/` also holds nginx configs, systemd
units, and remote deploy scripts targeting a single production VPS.

### Services

- PostgreSQL 16 is required for `auth-service`, `shop` (via auth-service), `cms`,
  `bazi`, and `tarot`. Start it each session with
  `sudo pg_ctlcluster 16 main start` (check with `pg_lsclusters`).
- Create per-app Postgres databases as needed:
  `orasage_auth` (auth-service + shop order data via internal API),
  `orasage_cms` (Payload), `orasage_bazi` (bazi), `orasage_tarot` (tarot).
  Helper: `bash scripts/db-migration/create-pg-databases.sh`
- `auth-service` schema is managed by Drizzle: `DATABASE_URL=... npx drizzle-kit push --force`
  (or apply the SQL files under `auth-service/drizzle/` in order).
- `cms` schema is managed by Payload migrations: `npm run migrate` (creates
  tables) after setting `DATABASE_URL` / `PAYLOAD_SECRET`.
- `bazi` schema is managed by Drizzle (PostgreSQL):
  `DATABASE_URL=postgresql://.../orasage_bazi npx drizzle-kit push --force`.
  Uses `pnpm`, not `npm` (`corepack enable` first if pnpm isn't installed).
- `tarot` schema is managed by Prisma (PostgreSQL):
  `DATABASE_URL=postgresql://.../orasage_tarot npx prisma migrate deploy`.

### Running auth-service

- `npm install`, then `npm run build` (esbuild, no watch mode — rebuild after
  editing `src/`), then `npm start`.
- Required env vars: `DATABASE_URL`, `JWT_SECRET` (≥32 chars recommended).
- Binds to `127.0.0.1` by default (`HOST` env var can override to `0.0.0.0`,
  which is required when running via the provided docker-compose files).
- The auth cookie domain defaults to `.orasage.com`. A cookie jar hitting
  `127.0.0.1` over plain HTTP will not retain the `secure` cookie — for local
  testing, read the `token` field from the JSON response and send it as
  `Authorization: Bearer <token>` instead.

### Running shop / main / admin

- Each is a standalone Next.js app: `npm install && npm run build && npm start`.
- `shop` needs `JWT_SECRET` (must match auth-service) and `AUTH_INTERNAL_URL`
  (defaults to `http://127.0.0.1:3101`) to sync orders with auth-service.
- **Payments:** `PAYMENT_MODE` defaults to `mock` in dev and production (risk
  review / flow testing). Set `PAYMENT_MODE=stripe` plus `STRIPE_SECRET_KEY`
  and `STRIPE_WEBHOOK_SECRET` for live Stripe checkout. Logic lives in
  `shared/payments/mode.ts` and `shop/src/lib/payment-mode.ts`.
- `admin` needs `JWT_SECRET` matching auth-service; gate logic requires the
  JWT's `role` claim to be `admin`.

### Running cms

- `npm install`, then `DATABASE_URL=... PAYLOAD_SECRET=... npm run migrate`
  (first run only, creates tables), then `npm run build && npm start`
  (port 3120). Visiting `/admin` for the first time prompts to create the
  first admin user.

### Running bazi / ziwei / tarot

- `bazi`: `pnpm install`, `DATABASE_URL=postgresql://.../orasage_bazi npx drizzle-kit push --force`,
  then `DATABASE_URL=... JWT_SECRET=... pnpm run build && node dist/index.js`
  (port from `PORT` env, default 3000; the deploy scripts set it to 3110).
  `NODE_ENV=production` and missing `JWT_SECRET` will throw at startup.
- `ziwei`: `npm install && npm run build && npm start` (port 3111 by default
  now, see `package.json`). No database. `JWT_SECRET`/`AUTH_URL` are optional —
  without them the app is fully anonymous (unchanged from upstream).
- `tarot`: `npm install`, `DATABASE_URL=postgresql://.../orasage_tarot npx prisma migrate deploy`, then
  `DATABASE_URL=... JWT_SECRET=... npm run build && npm start` (reads `PORT`
  env, no `-p` flag in the script; deploy scripts set `PORT=3112`).
- All three accept the shared `orasage_token` cookie (same `JWT_SECRET` as
  auth-service) as an additive login bridge — see README's "各命理 App 的桥接
  说明" section for what changed in each app and how it was verified.
- **AI 解读必需** `DEEPSEEK_API_KEY`（或 `OPENAI_API_KEY` / `MANUS_API_KEY` /
  `BUILT_IN_FORGE_API_KEY`）写在各 App `.env` 或根 `/opt/orasage/.env`。
  缺失时八字 `freeInsight`/`analyze`、紫微 `interpret`、塔罗 brief 等全部失败。
  **出生地**（城市搜索 AI 匹配）走 `auth-service` 的 `/api/cities/lookup`，
  只读根 `/opt/orasage/.env`；改 key 后须 `systemctl restart orasage-auth`。
  部署脚本会通过 `deploy/lib/ensure-llm-env.sh` 校验；运维抽检：
  `bash scripts/check-llm-env.sh /opt/orasage`。

### Testing / gotchas

- **Bazi luopan mobile ticks (recurring):** never CSS-rotate `.ring-g` / tick
  labels, and never lock `.dial { height:340px }` on narrow screens — numbers
  fly off the rings. Use SVG `spinRing` / `uprightLabel` + `aspect-ratio:1/1`.
  See `docs/AGENT-RULES.md` § 反复回归坑 and
  `bazi/server/luopan-mobile-ticks.test.ts` (source **and** built dist).
  Overlaying a `bazi/dist` built without this fix will re-break production;
  `deploy/bazi/deploy-bazi.sh` runs the same vitest after `pnpm run build`.
- **Chrome 83 tablet browser (Android 11 ZC-356):** it drops every `@layer`
 block, `:is/:where`, flex `gap`, `aspect-ratio`, `replaceAll`. All apps run
 `shared/build/postcss-chrome83.cjs` → `postcss-preset-env` →
 `postcss-chrome83-post.cjs` (Next `postcss.config.mjs`, bazi `vite.config.ts`
 `css.postcss`), which adds a flattened copy behind
 `@supports not selector(:where(a))` (Chrome 83–87 only) and leaves modern CSS
 untouched. JS polyfills ride in `PC_NAV_BOOT_SCRIPT` — keep it a plain inline
 `<script>` in `<head>`, not `next/script` (its runtime may never boot). Add an
 `@supports not (aspect-ratio: 1 / 1)` fallback for new aspect-ratio frames.
 Clear `.next` after editing the plugins (webpack cache ignores them). Verify
 with a real Chromium 83 build (Linux snapshot, 83.0.4103.x), not modern-Chrome
 emulation.
- No repo-wide automated test suite. Per app: `npx tsc --noEmit` (auth-service,
  shop, admin) or `npm run build` (main, cms) are the main programmatic
  checks. There is no ESLint config committed for any app.
- `deploy/` scripts assume a single production VPS reachable over SSH; they
  are not meant to run inside this sandbox. Use them for review/editing, not
  execution.
- Binding to `127.0.0.1` inside a Docker container makes it unreachable via
  Docker's published ports unless the container's network mode is `host`.
  Both `auth-service/compose.yml` and `deploy/auth/docker-compose.yml` set
  `HOST=0.0.0.0` for this reason, while still restricting host-side exposure
  via `127.0.0.1:<port>:<port>` port mappings.
