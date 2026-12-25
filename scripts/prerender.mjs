import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";

const DIST_PUBLIC = path.resolve(process.cwd(), "dist", "public");
const SITEMAP_PATH = path.join(DIST_PUBLIC, "sitemap.xml");
const OUT_DIR = path.join(DIST_PUBLIC, "prerendered");
const CONCURRENCY = Number(process.env.PRERENDER_CONCURRENCY || 6);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
  ].filter(Boolean);
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

export function normalizeRoutePath(pathname) {
  if (!pathname || pathname === "/") return "/";
  const clean = pathname.split("?")[0].split("#")[0];
  const trimmed = clean.replace(/\/+$/, "");
  return trimmed.startsWith("/") ? trimmed : "/" + trimmed;
}

export function routeToFilename(pathname) {
  const norm = normalizeRoutePath(pathname);
  if (norm === "/") return "index.html";
  return norm.slice(1).replace(/\//g, "__") + ".html";
}

function getRoutesFromSitemap() {
  const routes = new Set(["/"]);
  if (fs.existsSync(SITEMAP_PATH)) {
    const xml = fs.readFileSync(SITEMAP_PATH, "utf-8");
    for (const match of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
      try {
        const u = new URL(match[1].trim());
        routes.add(normalizeRoutePath(u.pathname));
      } catch {}
    }
  }
  for (const extra of [
    "/digital-grandpa",
    "/contact",
    "/privacy",
    "/terms",
    "/disclaimer",
    "/refund",
    "/cookies",
    "/foundation/founders-note",
    "/foundation/support",
    "/the-watch/controlled-ai-workflow-kit",
    "/the-watch/controlled-workflow-pilots",
    "/company",
    "/start",
    "/field-guides",
    "/assessment",
    "/practical-ai-skills",
    "/manifesto",
    "/pillar/life",
    "/pillar/work",
    "/pillar/venture",
    "/pillar/systems",
    "/pillar/labs",
  ]) {
    routes.add(extra);
  }
  return [...routes];
}

function startStaticServer() {
  const indexHtml = fs.readFileSync(path.join(DIST_PUBLIC, "index.html"));
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || "/").split("?")[0];
    if (urlPath.startsWith("/api/")) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Not available during prerender" }));
      return;
    }
    const safeRel = path.normalize(decodeURIComponent(urlPath)).replace(/^(\.\.(\/|\\))+/, "");
    const candidate = path.join(DIST_PUBLIC, safeRel);
    if (urlPath !== "/" && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      const ext = path.extname(candidate).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      fs.createReadStream(candidate).pipe(res);
      return;
    }
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(indexHtml);
  });
  return new Promise((resolve, reject) => {
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function launchChrome(chromePath, userDataDir) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      chromePath,
      [
        "--headless=new",
        "--no-sandbox",
        "--disable-setuid-sandbox",
        "--disable-dev-shm-usage",
        "--disable-gpu",
        "--disable-extensions",
        "--disable-background-networking",
        "--mute-audio",
        "--remote-debugging-port=0",
        "--user-data-dir=" + userDataDir,
        "about:blank",
      ],
      { stdio: ["ignore", "pipe", "pipe"] },
    );
    let stderr = "";
    const timer = setTimeout(() => {
      proc.kill("SIGKILL");
      reject(new Error("Timed out waiting for Chrome DevTools endpoint. stderr:\n" + stderr));
    }, 20000);
    proc.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve({ proc, wsUrl: m[1] });
      }
    });
    proc.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error("Chrome exited prematurely with code " + code + ". stderr:\n" + stderr));
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
  }
  connect() {
    return new Promise((resolve, reject) => {
      this.ws = new WebSocket(this.wsUrl);
      this.ws.addEventListener("open", () => resolve());
      this.ws.addEventListener("error", (err) => reject(err));
      this.ws.addEventListener("message", (event) => {
        const msg = JSON.parse(typeof event.data === "string" ? event.data : event.data.toString());
        if (msg.id && this.pending.has(msg.id)) {
          const { resolve: res, reject: rej } = this.pending.get(msg.id);
          this.pending.delete(msg.id);
          if (msg.error) rej(new Error(msg.error.message || JSON.stringify(msg.error)));
          else res(msg.result);
        }
      });
    });
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  close() {
    try { this.ws && this.ws.close(); } catch {}
  }
}

const CHECK_EXPR = "(() => { const r = document.getElementById('root'); if (!r) return null; const html = r.innerHTML || ''; const text = (r.innerText || '').trim(); const h1 = document.querySelector('h1')?.textContent?.trim() || ''; return { htmlLen: html.length, textLen: text.length, hasH1: Boolean(h1), h1 }; })()";
const FINAL_EXPR = "(() => { const r = document.getElementById('root'); const text = (r?.innerText || '').trim(); const words = text.split(/\\s+/).filter(Boolean).length; const h1 = document.querySelector('h1')?.textContent?.trim() || ''; return { html: r?.innerHTML || '', words, h1 }; })()";

async function renderRoute(browserCdp, debugOrigin, baseUrl, route) {
  const { targetId } = await browserCdp.send("Target.createTarget", { url: "about:blank" });
  const pageWsUrl = debugOrigin.replace(/^http/, "ws") + "/devtools/page/" + targetId;
  const page = new CDPClient(pageWsUrl);
  try {
    await page.connect();
    await page.send("Page.enable");
    await page.send("Runtime.enable");
    await page.send("Network.enable");
    await page.send("Network.setBlockedURLs", {
      urls: [
        "*fonts.googleapis.com*",
        "*fonts.gstatic.com*",
        "*cloudflareinsights.com*",
        "*/umami/*",
        "*js.stripe.com*",
      ],
    });
    await page.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });
    await page.send("Page.navigate", { url: baseUrl + route });
    const deadline = Date.now() + Number(process.env.PRERENDER_ROUTE_TIMEOUT_MS || 45000);
    let snapshot = null;
    while (Date.now() < deadline) {
      const { result } = await page.send("Runtime.evaluate", { returnByValue: true, expression: CHECK_EXPR });
      const val = result && result.value;
      if (val && val.htmlLen > 200 && val.textLen > 80 && (val.hasH1 || Date.now() > deadline - 38000)) {
        await new Promise((r) => setTimeout(r, 200));
        const finalEval = await page.send("Runtime.evaluate", { returnByValue: true, expression: FINAL_EXPR });
        snapshot = finalEval.result && finalEval.result.value;
        break;
      }
      await new Promise((r) => setTimeout(r, 120));
    }
    if (!snapshot || !snapshot.html || snapshot.html.length < 100) {
      throw new Error("Route " + route + " rendered empty or timed out");
    }
    return snapshot;
  } finally {
    page.close();
    await browserCdp.send("Target.closeTarget", { targetId }).catch(() => {});
  }
}

async function main() {
  if (process.env.SKIP_PRERENDER === "1") {
    console.log("[prerender] SKIP_PRERENDER=1, skipping pre-rendering.");
    return;
  }
  const chromePath = findChrome();
  if (!chromePath) {
    throw new Error("[prerender] Chromium not found. Set CHROME_PATH or install /usr/bin/chromium.");
  }
  const routes = getRoutesFromSitemap();
  fs.rmSync(OUT_DIR, { recursive: true, force: true });
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const { server, port } = await startStaticServer();
  const baseUrl = "http://127.0.0.1:" + port;
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "bm-prerender-"));
  const { proc, wsUrl } = await launchChrome(chromePath, userDataDir);
  const debugOrigin = new URL(wsUrl).origin.replace(/^ws/, "http");
  const browserCdp = new CDPClient(wsUrl);
  const startedAt = Date.now();
  const results = [];
  const failures = [];
  try {
    await browserCdp.connect();
    let idx = 0;
    async function worker() {
      while (idx < routes.length) {
        const route = routes[idx++];
        try {
          const snap = await renderRoute(browserCdp, debugOrigin, baseUrl, route);
          const outFile = path.join(OUT_DIR, routeToFilename(route));
          fs.writeFileSync(outFile, snap.html, "utf-8");
          results.push({ route, words: snap.words, h1: snap.h1, bytes: snap.html.length });
        } catch (err) {
          failures.push({ route, error: String(err) });
        }
      }
    }
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, routes.length) }, () => worker()));
  } finally {
    browserCdp.close();
    proc.kill("SIGTERM");
    server.close();
    await new Promise((resolve) => setTimeout(resolve, 400));
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
    } catch (cleanupError) {
      console.warn("[prerender] Could not remove Chrome profile dir:", cleanupError);
    }
  }
  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(1);
  const noH1 = results.filter((r) => !r.h1);
  const minWords = results.reduce((m, r) => Math.min(m, r.words), Infinity);
  console.log("[prerender] Rendered " + results.length + "/" + routes.length + " routes in " + elapsed + "s (minWords=" + minWords + ", missingH1=" + noH1.length + ")");
  if (noH1.length > 0) {
    console.warn("[prerender] Routes without <h1>:", noH1.map((r) => r.route));
  }
  if (failures.length > 0) {
    console.error("[prerender] Failures:", failures);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("[prerender] Fatal error:", err);
  process.exit(1);
});
