// Screenshots of the built site (dist/) for visual checks.
//
//   npm run shoot                      desktop + mobile, MK + EN
//   npm run shoot -- --reduced         prefers-reduced-motion: reduce
//   npm run shoot -- --nojs            JavaScript disabled
//   npm run shoot -- --frames          extra viewport frames while scrolling
//
// Output: shots/<page>-<viewport>[-variant].png (git-ignored).
// Needs a Chromium-based browser (Chrome or Edge) and puppeteer-core, which
// is resolved from this project or, failing that, from ln-ashlar's dev deps.

import { createServer } from "node:http";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const DIST = join(ROOT, "dist");
const OUT = join(ROOT, "shots");
const args = new Set(process.argv.slice(2));

const BROWSERS = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium"
];

const TYPES = {
    ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
    ".svg": "image/svg+xml", ".webp": "image/webp", ".jpg": "image/jpeg", ".png": "image/png",
    ".woff2": "font/woff2", ".json": "application/json", ".txt": "text/plain", ".xml": "application/xml"
};

async function loadPuppeteer() {
    for (const base of [ROOT, join(ROOT, "node_modules/@livenetworks/ashlar/")]) {
        try {
            const entry = createRequire(join(base, "package.json")).resolve("puppeteer-core");
            return (await import(pathToFileURL(entry).href)).default;
        } catch { /* try the next location */ }
    }
    throw new Error("puppeteer-core not found: npm i -D puppeteer-core");
}

function serve() {
    const server = createServer((req, res) => {
        let path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname));
        let file = join(DIST, path);
        if (!file.startsWith(DIST)) { res.writeHead(403).end(); return; }
        if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
        if (!existsSync(file)) { res.writeHead(404).end("404"); return; }
        res.writeHead(200, { "content-type": TYPES[extname(file)] || "application/octet-stream" });
        res.end(readFileSync(file));
    });
    return new Promise(resolve => server.listen(0, "127.0.0.1", () => resolve(server)));
}

async function scrollThrough(page) {
    await page.evaluate(async () => {
        const step = innerHeight * 0.6;
        for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
            scrollTo(0, y);
            await new Promise(r => setTimeout(r, 120));
        }
        await new Promise(r => setTimeout(r, 900));
        scrollTo(0, 0);
        await new Promise(r => setTimeout(r, 300));
    });
}

const executablePath = BROWSERS.find(p => existsSync(p));
if (!executablePath) throw new Error("No Chrome / Edge found.");
if (!existsSync(DIST)) throw new Error("dist/ missing: run npm run build first.");
mkdirSync(OUT, { recursive: true });

const puppeteer = await loadPuppeteer();
const server = await serve();
const base = `http://127.0.0.1:${server.address().port}`;
const browser = await puppeteer.launch({ executablePath, headless: true, args: ["--no-sandbox"] });

const variant = args.has("--reduced") ? "-reduced" : args.has("--nojs") ? "-nojs" : "";
const viewports = [
    { name: "desktop", width: 1440, height: 900, deviceScaleFactor: 1 },
    { name: "mobile", width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
];
const pages = [{ name: "mk", path: "/" }, { name: "en", path: "/en/" }];

try {
    for (const vp of viewports) {
        for (const p of pages) {
            const page = await browser.newPage();
            const errors = [];
            page.on("pageerror", e => errors.push(e.message));
            page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
            page.on("requestfailed", r => errors.push(`failed: ${r.url()}`));
            page.on("response", r => { if (r.status() >= 400) errors.push(`${r.status()}: ${r.url()}`); });
            if (args.has("--nojs")) await page.setJavaScriptEnabled(false);
            if (args.has("--reduced")) await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
            await page.setViewport(vp);
            await page.goto(base + p.path, { waitUntil: "networkidle0" });
            const scripted = !args.has("--nojs");   // evaluate() needs JS
            if (scripted) await page.evaluate(() => document.fonts.ready);

            const tag = `${p.name}-${vp.name}${variant}`;
            await page.screenshot({ path: join(OUT, `${tag}-top.png`) });

            if (scripted && args.has("--frames")) {
                const height = await page.evaluate(() => document.documentElement.scrollHeight);
                let i = 0;
                for (let y = vp.height; y < height; y += vp.height) {
                    await page.evaluate(top => scrollTo(0, top), y);
                    await new Promise(r => setTimeout(r, 1200));
                    await page.screenshot({ path: join(OUT, `${tag}-frame${String(++i).padStart(2, "0")}.png`) });
                }
                await page.evaluate(() => scrollTo(0, 0));
            }

            if (scripted) await scrollThrough(page);
            await page.screenshot({ path: join(OUT, `${tag}-full.png`), fullPage: true });
            console.log(`${tag}: ok${errors.length ? "\n  " + errors.join("\n  ") : ""}`);
            await page.close();
        }
    }
} finally {
    await browser.close();
    server.close();
}
