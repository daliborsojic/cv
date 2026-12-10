// Build: compile SCSS, copy static files to dist/, replace {{TOKENS}},
// copy the ln-ashlar IIFE bundle and the self-hosted fonts.
// Usage: node scripts/build.mjs [--watch]
//
// Tokens in .html / .xml / .txt / .webmanifest:
//   {{KEY}}          value from site.config.json
//   {{YEAR}}         current year (footer ©)
//   {{SINCE:2016}}   whole years since 2016 (durations that must not go stale)
import { readFileSync, writeFileSync, mkdirSync, cpSync, existsSync, readdirSync, statSync, rmSync, watch } from "node:fs";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";
import * as sass from "sass";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const SRC = join(ROOT, "src");
const DIST = join(ROOT, "dist");
const MODULES = join(ROOT, "node_modules");
const TEXT = new Set([".html", ".xml", ".txt", ".webmanifest"]);

// Self-hosted variable fonts: cyrillic + latin subsets only (MK + EN pages).
const FONTS = [
    "@fontsource-variable/unbounded/files/unbounded-cyrillic-wght-normal.woff2",
    "@fontsource-variable/unbounded/files/unbounded-latin-wght-normal.woff2",
    "@fontsource-variable/onest/files/onest-cyrillic-wght-normal.woff2",
    "@fontsource-variable/onest/files/onest-latin-wght-normal.woff2",
];
const ASHLAR_JS = "@livenetworks/ashlar/dist/ln-ashlar.iife.js";

function tokens() {
    const config = JSON.parse(readFileSync(join(ROOT, "site.config.json"), "utf8"));
    const year = new Date().getFullYear();
    return (text) =>
        text.replace(/\{\{(\w+)(?::(\d{4}))?\}\}/g, (match, key, arg) => {
            if (key === "YEAR") return String(year);
            if (key === "SINCE" && arg) return String(year - Number(arg));
            if (!(key in config)) throw new Error(`Unknown token ${match}`);
            return config[key];
        });
}

function copyTree(from, to, replace) {
    mkdirSync(to, { recursive: true });
    for (const name of readdirSync(from)) {
        if (name === "scss" || name.endsWith(".md")) continue;
        const src = join(from, name);
        const dst = join(to, name);
        if (statSync(src).isDirectory()) { copyTree(src, dst, replace); continue; }
        if (TEXT.has(extname(name))) writeFileSync(dst, replace(readFileSync(src, "utf8")));
        else cpSync(src, dst);
    }
}

function buildCss() {
    const out = sass.compile(join(SRC, "scss/main.scss"), {
        style: "compressed",
        loadPaths: [MODULES],
        silenceDeprecations: ["import"],
    });
    mkdirSync(join(DIST, "css"), { recursive: true });
    writeFileSync(join(DIST, "css/main.css"), out.css);
}

function copyVendor() {
    const js = join(MODULES, ASHLAR_JS);
    if (!existsSync(js)) throw new Error(`Missing ${ASHLAR_JS} — build ln-ashlar first (node scripts/build.mjs in the ashlar repo)`);
    mkdirSync(join(DIST, "js"), { recursive: true });
    cpSync(js, join(DIST, "js/ln-ashlar.iife.js"));

    mkdirSync(join(DIST, "fonts"), { recursive: true });
    for (const font of FONTS) {
        const file = join(MODULES, font);
        if (!existsSync(file)) throw new Error(`Missing font ${font} — run npm install`);
        cpSync(file, join(DIST, "fonts", font.split("/").pop()));
    }
}

function build() {
    const t = Date.now();
    rmSync(DIST, { recursive: true, force: true });
    copyTree(SRC, DIST, tokens());
    buildCss();
    copyVendor();
    for (const page of ["index.html", "en/index.html"]) {
        const left = readFileSync(join(DIST, page), "utf8").match(/\{\{[\w:]+\}\}/);
        if (left) throw new Error(`Unreplaced token ${left[0]} in ${page}`);
    }
    console.log(`built in ${Date.now() - t} ms`);
}

build();
if (process.argv.includes("--watch")) {
    let timer;
    watch(SRC, { recursive: true }, () => {
        clearTimeout(timer);
        timer = setTimeout(() => { try { build(); } catch (e) { console.error(e.message); } }, 150);
    });
    console.log("watching src/ …");
}
