import { spawnSync } from "node:child_process";
import { createServer, get } from "node:http";
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import express from "express";
import { describe, expect, it } from "vitest";
import { registerRetiredAwardRedirects } from "./_core/retiredAwardRedirects";

const repoRoot = path.resolve(import.meta.dirname, "..");

function walk(dir: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) files.push(...walk(full));
    else files.push(full);
  }
  return files;
}

function request(port: number, requestPath: string) {
  return new Promise<{ status: number; location?: string }>((resolve, reject) => {
    const client = get({ hostname: "127.0.0.1", port, path: requestPath }, (res) => {
      res.resume();
      const location = res.headers.location;
      resolve({
        status: res.statusCode ?? 0,
        location: Array.isArray(location) ? location[0] : location,
      });
    });
    client.on("error", reject);
  });
}

describe("retired award redirects", () => {
  it("returns 301 with the home or Field Notes Location for each retired path", async () => {
    const app = express();
    registerRetiredAwardRedirects(app);
    app.use((_req, res) => {
      res.status(200).type("html").send("spa");
    });
    const server = createServer(app);
    await new Promise<void>((resolve) => {
      server.listen(0, "127.0.0.1", () => resolve());
    });
    const address = server.address();
    if (!address || typeof address === "string") {
      throw new Error("redirect test server did not bind a port");
    }

    const cases: Array<{ path: string; location: string }> = [
      { path: "/community-build-grant", location: "https://beaconmomentum.com/" },
      { path: "/community-build-grant/", location: "https://beaconmomentum.com/" },
      { path: "/community-build-grant/social", location: "https://beaconmomentum.com/" },
      { path: "/community-build-grant/social/", location: "https://beaconmomentum.com/" },
      {
        path: "/field-notes/chance-first-purpose-after-selection",
        location: "https://beaconmomentum.com/field-notes",
      },
      {
        path: "/field-notes/chance-first-purpose-after-selection/",
        location: "https://beaconmomentum.com/field-notes",
      },
    ];

    try {
      for (const item of cases) {
        const response = await request(address.port, item.path);
        expect(response.status, item.path).toBe(301);
        expect(response.location, item.path).toBe(item.location);
      }
    } finally {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    }
  });

  it("registers the retired award 301s beside the premium redirect and before the SPA fallback", () => {
    const server = readFileSync(path.join(repoRoot, "server/_core/index.ts"), "utf8");
    const premium = server.indexOf('"/watch-brief-premium"');
    const retired = server.indexOf("registerRetiredAwardRedirects(app)");
    const spa = server.indexOf('if (process.env.NODE_ENV === "development")');
    expect(premium).toBeGreaterThan(-1);
    expect(retired).toBeGreaterThan(premium);
    expect(spa).toBeGreaterThan(retired);
  });

  it("keeps both retired URLs out of the public sitemap", () => {
    const sitemap = readFileSync(path.join(repoRoot, "client/public/sitemap.xml"), "utf8");
    expect(sitemap).not.toContain("https://beaconmomentum.com/community-build-grant");
    expect(sitemap).not.toContain(
      "https://beaconmomentum.com/field-notes/chance-first-purpose-after-selection",
    );
    expect(sitemap).toContain("https://beaconmomentum.com/field-notes");
  });

  it("finds no Community Build or Customer Appreciation strings under client/src", () => {
    const phrases = ["Community Build", "Customer Appreciation"];
    const hits: string[] = [];
    for (const file of walk(path.join(repoRoot, "client/src"))) {
      const text = readFileSync(file, "utf8");
      for (const phrase of phrases) {
        if (text.includes(phrase)) {
          hits.push(`${path.relative(repoRoot, file)} contains ${phrase}`);
        }
      }
    }
    expect(hits).toEqual([]);

    const grep = spawnSync(
      "grep",
      ["-R", "-n", "-F", "-e", "Community Build", "-e", "Customer Appreciation", "client/src"],
      { cwd: repoRoot, encoding: "utf8" },
    );
    expect(grep.status).toBe(1);
    expect(grep.stdout).toBe("");
  });
});
