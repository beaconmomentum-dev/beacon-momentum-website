import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import { renderRouteMetadata } from "@shared/routeMetadata";
import { isNotFoundDocumentRoute, isWatchWebinarSpanishEnabled } from "@shared/publicRoutes";
import { withSpanishSitemapEntry } from "@shared/watchWebinarSpanish";
import { crawlerFallbackHtml } from "@shared/pageStructuredData";
import viteConfig from "../../vite.config";

const prerenderCache = new Map<string, string | null>();

function routeToPrerenderFilename(pathname: string): string {
  const clean = (pathname || "/").split("?")[0].split("#")[0].replace(/\/+$/, "") || "/";
  if (clean === "/") return "index.html";
  if (clean.includes("..")) return "";
  return clean.slice(1).replace(/\//g, "__") + ".html";
}

function loadPrerenderedRoot(distPath: string, pathname: string): string | null {
  const filename = routeToPrerenderFilename(pathname);
  if (!filename) return null;
  if (prerenderCache.has(filename)) return prerenderCache.get(filename) ?? null;
  const filePath = path.join(distPath, "prerendered", filename);
  if (!fs.existsSync(filePath)) {
    prerenderCache.set(filename, null);
    return null;
  }
  const content = fs.readFileSync(filePath, "utf-8");
  prerenderCache.set(filename, content);
  return content;
}

function isDocumentRequest(requestPath: string): boolean {
  return !path.extname(requestPath);
}

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const config =
    typeof viteConfig === "function"
      ? await viteConfig({
          command: "serve",
          mode: process.env.NODE_ENV ?? "development",
          isSsrBuild: false,
          isPreview: false,
        })
      : viteConfig;

  const vite = await createViteServer({
    ...config,
    configFile: false,
    server: { ...config.server, ...serverOptions },
    appType: "custom",
  });

  registerSpanishSitemapRoute(app, path.resolve(import.meta.dirname, "../..", "client", "public"));
  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(import.meta.dirname, "../..", "client", "index.html");
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(`src="/src/main.tsx"`, `src="/src/main.tsx?v=${nanoid()}"`);
      const page = await vite.transformIndexHtml(url, template);
      const notFound = isNotFoundDocumentRoute(req.path);
      res
        .status(notFound ? 404 : 200)
        .set({ "Content-Type": "text/html" })
        .end(renderRouteMetadata(page, req.path));
    } catch (error) {
      vite.ssrFixStacktrace(error as Error);
      next(error);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  const indexPath = path.resolve(distPath, "index.html");

  if (!fs.existsSync(distPath)) {
    console.error(`Could not find the build directory: ${distPath}, make sure to build the client first`);
  }

  // Prevent the static middleware from serving index.html before route metadata can be injected.
  registerSpanishSitemapRoute(app, distPath);
  app.use(express.static(distPath, { index: false }));

  app.get("*", (req, res) => {
    if (!isDocumentRequest(req.path)) {
      res.status(404).end();
      return;
    }

    try {
      const template = fs.readFileSync(indexPath, "utf-8");
      const notFound = isNotFoundDocumentRoute(req.path) || res.statusCode === 404;
      let html = renderRouteMetadata(template, req.path);
      if (!notFound) {
        const prerenderedRoot = loadPrerenderedRoot(distPath, req.path);
        const fallbackRoot = prerenderedRoot || crawlerFallbackHtml(req.path);
        if (fallbackRoot) {
          html = html.replace('<div id="root"></div>', () => '<div id="root">' + fallbackRoot + '</div>');
        }
      } else {
        html = html.replace(
          '<div id="root"></div>',
          '<div id="root"><main id="main-content"><h1>Page not found</h1><p>This Beacon Momentum address is not a public page.</p><p><a href="/">Return to Beacon Momentum</a></p></main></div>',
        );
      }
      res.status(notFound ? 404 : 200).type("html").send(html);
    } catch (error) {
      console.error("Could not render route metadata:", error);
      res.status(500).send("Internal Server Error");
    }
  });
}

/**
 * Adds the Spanish webinar page to /sitemap.xml only while the Spanish staging
 * flag is on. With the flag off, the static sitemap is served unchanged.
 */
function registerSpanishSitemapRoute(app: Express, publicDir: string) {
  app.get("/sitemap.xml", (_req, res, next) => {
    if (!isWatchWebinarSpanishEnabled()) {
      next();
      return;
    }
    try {
      const xml = fs.readFileSync(path.join(publicDir, "sitemap.xml"), "utf-8");
      res.type("application/xml").send(withSpanishSitemapEntry(xml));
    } catch {
      next();
    }
  });
}
