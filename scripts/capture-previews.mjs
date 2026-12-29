import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const distDir = path.join(rootDir, "dist-demo");
const outDir = path.join(rootDir, "docs", "previews");

fs.mkdirSync(outDir, { recursive: true });

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".json": "application/json",
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || "/").split("?")[0];
      const rel = urlPath === "/" ? "index.html" : urlPath.replace(/^\/+/, "");
      const filePath = path.join(distDir, rel);
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        const ext = path.extname(filePath);
        res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
        fs.createReadStream(filePath).pipe(res);
      } else {
        res.writeHead(404);
        res.end("Not found");
      }
    });
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function findExistingChromium() {
  const defaultExec = chromium.executablePath();
  if (defaultExec && fs.existsSync(defaultExec)) return defaultExec;
  const localAppData = process.env.LOCALAPPDATA;
  if (localAppData) {
    const pwDir = path.join(localAppData, "ms-playwright");
    if (fs.existsSync(pwDir)) {
      const dirs = fs.readdirSync(pwDir).filter((d) => d.startsWith("chromium-")).sort().reverse();
      for (const dir of dirs) {
        const candidate = path.join(pwDir, dir, "chrome-win64", "chrome.exe");
        if (fs.existsSync(candidate)) return candidate;
      }
    }
  }
  return undefined;
}

async function main() {
  const { server, port } = await startStaticServer();
  const baseUrl = `http://127.0.0.1:${port}`;
  const executablePath = findExistingChromium();
  const browser = await chromium.launch({
    headless: true,
    ...(executablePath ? { executablePath } : { channel: "msedge" }),
  });

  try {
    // 1. Desktop Light — General & Feedback
    const ctxLight = await browser.newContext({
      viewport: { width: 1240, height: 900 },
      deviceScaleFactor: 2,
    });
    const page = await ctxLight.newPage();
    await page.goto(`${baseUrl}/?theme=light`, { waitUntil: "networkidle" });
    await page.waitForTimeout(300);

    await page.locator("#preview-general").screenshot({
      path: path.join(outDir, "01-general-feedback-light.png"),
    });
    await page.locator("#preview-forms").screenshot({
      path: path.join(outDir, "02-forms-controls-light.png"),
    });
    await page.locator("#preview-pickers").screenshot({
      path: path.join(outDir, "03-date-time-pickers-light.png"),
    });
    await page.locator("#preview-navigation").screenshot({
      path: path.join(outDir, "04-navigation-media-light.png"),
    });

    // 2. Desktop Modal & Toast Live Preview
    await page.goto(`${baseUrl}/?theme=light&preview=modal`, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);
    await page.screenshot({
      path: path.join(outDir, "05-overlay-modal-light.png"),
    });

    // 3. Desktop Dark Theme Overview
    await page.goto(`${baseUrl}/?theme=dark&preview=toast`, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);
    await page.locator("#preview-forms").screenshot({
      path: path.join(outDir, "06-dark-theme-forms.png"),
    });

    await page.goto(`${baseUrl}/?theme=dark&preview=lightbox`, { waitUntil: "networkidle" });
    await page.waitForTimeout(350);
    await page.screenshot({
      path: path.join(outDir, "07-image-lightbox-dark.png"),
    });
    await ctxLight.close();

    // 4. Mobile Responsive BottomSheet (390x844)
    const ctxMobile = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      hasTouch: true,
      isMobile: true,
    });
    const mPage = await ctxMobile.newPage();
    await mPage.goto(`${baseUrl}/?theme=light&preview=drawer`, { waitUntil: "networkidle" });
    await mPage.waitForTimeout(350);
    await mPage.screenshot({
      path: path.join(outDir, "08-mobile-bottom-sheet.png"),
    });
    await ctxMobile.close();

    console.log("Captured 8 component preview screenshots in docs/previews/");
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
