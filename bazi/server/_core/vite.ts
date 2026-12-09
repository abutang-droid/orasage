import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { resolveReportsDir } from "./reportsDir";
import { installManifest } from "../../../shared/pwa/install-manifest";
import { maybeRewriteServedReportHtml } from "../readingReport";

function mountInstallManifest(app: Express) {
  app.get("/manifest.webmanifest", (_req, res) => {
    res.setHeader("Content-Type", "application/manifest+json; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=3600");
    res.send(JSON.stringify(installManifest("bazi")));
  });
}

export async function setupVite(app: Express, server: Server) {
  mountInstallManifest(app);
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  // 开发环境也挂载 /reports/*，与生产 serveStatic 一致（缺失则 404，不落到 SPA）
  const reportsDir = resolveReportsDir();
  app.use("/reports", (req, res) => {
    const base = path.basename(req.path);
    if (!base || base === "." || base === ".." || !base.endsWith(".html")) {
      return res.status(404).type("text/plain").send("Report not found");
    }
    const filePath = path.join(reportsDir, base);
    if (!fs.existsSync(filePath)) {
      return res.status(404).type("text/plain").send("Report not found");
    }
    const html = maybeRewriteServedReportHtml(base, fs.readFileSync(filePath, "utf8"));
    return res.type("html").send(html);
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  mountInstallManifest(app);
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");

  console.log(`[serveStatic] NODE_ENV=${process.env.NODE_ENV}, distPath=${distPath}`);

  // 检查构建目录
  if (!fs.existsSync(distPath)) {
    console.error(`Could not find the build directory: ${distPath}, make sure to build the client first`);
  }

  // 确保 reports 目录存在（用于静态报告 HTML；REPORTS_DIR 可指向持久目录）
  const reportsDir = resolveReportsDir();
  console.log(`[serveStatic] reportsDir=${reportsDir}`);

  // /reports/* 必须在 SPA fallback 之前；缺失文件返回 404，禁止落到排盘 SPA（否则旧链接看起来像「旧报告」）
  app.use("/reports", (req, res) => {
    const base = path.basename(req.path);
    if (!base || base === "." || base === ".." || !base.endsWith(".html")) {
      return res.status(404).type("text/plain").send("Report not found");
    }
    const filePath = path.join(reportsDir, base);
    if (!fs.existsSync(filePath)) {
      return res.status(404).type("text/plain").send("Report not found");
    }
    const html = maybeRewriteServedReportHtml(base, fs.readFileSync(filePath, "utf8"));
    return res.type("html").send(html);
  });

  app.use(
    express.static(distPath, {
      // hashed /assets/* can stay warm; HTML must not stick on tablets
      setHeaders(res, filePath) {
        if (filePath.endsWith(".html")) {
          res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
        } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      },
    }),
  );

  // fall through to index.html if the file doesn't exist
  app.use("*", (_req, res) => {
    res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate");
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
