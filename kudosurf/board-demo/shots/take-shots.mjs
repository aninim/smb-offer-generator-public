#!/usr/bin/env node
/* Headless 1440x900 proof shots for the KS board demo UI. No secrets. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = __dirname;

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};

function startServer() {
  return new Promise((resolve) => {
    const server = createServer(async (req, res) => {
      try {
        let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
        if (urlPath === "/") urlPath = "/shots/preview.html";
        const filePath = join(ROOT, urlPath.replace(/^\//, ""));
        if (!filePath.startsWith(ROOT)) {
          res.writeHead(403);
          res.end("forbidden");
          return;
        }
        const body = await readFile(filePath);
        res.writeHead(200, { "Content-Type": MIME[extname(filePath)] || "application/octet-stream" });
        res.end(body);
      } catch {
        res.writeHead(404);
        res.end("not found");
      }
    });
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

async function main() {
  const { server, port } = await startServer();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const base = `http://127.0.0.1:${port}/shots/preview.html`;

  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__ksShotReady === true);
  // Clear prior UI state, then mark a few cards opened so only some show unread dots.
  await page.evaluate(() => {
    localStorage.removeItem("ks-board-demo-ui-v1");
    localStorage.setItem(
      "ks-board-demo-ui-v1",
      JSON.stringify({
        opened: {
          "demo-site-hours": true,
          "demo-wa-repair": true,
          "demo-msgr-fins": true,
          "demo-email-consign": true,
        },
        assignee: {},
        topic: {},
      })
    );
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(() => window.__ksShotReady === true);
  await page.waitForTimeout(300);

  // Open board, all channels, nothing selected: three columns + empty reading pane.
  const allPath = join(OUT, "board-all-1440x900.png");
  await page.screenshot({ path: allPath, fullPage: false });
  const emptyPath = join(OUT, "board-empty-pane-1440x900.png");
  await page.screenshot({ path: emptyPath, fullPage: false });

  // Topic dropdown in use (on the filter row).
  await page.selectOption("#topic-filter", "Surfboard");
  await page.waitForTimeout(250);
  const filteredPath = join(OUT, "board-filtered-1440x900.png");
  await page.screenshot({ path: filteredPath, fullPage: false });

  await page.selectOption("#topic-filter", "all");
  await page.click("#owner-overview-toggle");
  await page.waitForFunction(
    () => window.__ksBoardState && window.__ksBoardState.ownerOverview === true
  );
  await page.waitForSelector("#owner-overview .ov-tiles");
  await page.waitForTimeout(250);
  const overviewPath = join(OUT, "board-owner-overview-1440x900.png");
  await page.screenshot({ path: overviewPath, fullPage: false });

  // Back to the inbox, open the surfboard lead-flow thread.
  await page.click("#overview-back");
  await page.waitForTimeout(150);
  await page.click('article.card[data-id="demo-surfboard-hot"]');
  await page.waitForSelector("#card-detail .thread");
  await page.waitForTimeout(350);
  const threadPath = join(OUT, "board-surfboard-thread-1440x900.png");
  await page.screenshot({ path: threadPath, fullPage: false });

  await browser.close();
  server.close();
  for (const p of [allPath, emptyPath, filteredPath, overviewPath, threadPath]) {
    console.log("wrote", p);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
