# dalibor-cv

Personal CV site (MK + EN), static HTML on ln-ashlar. Full brief: [SPEC.md](SPEC.md).

```bash
npm install
# set SITE_URL and LINKEDIN_URL
edit site.config.json
npm run build        # → dist/
npm run watch        # rebuild on change
npm run serve        # preview dist/
npm run shoot        # screenshots → shots/ (add -- --reduced, -- --nojs, -- --frames)
```

## Deploy (Cloudflare Pages)

`dist/` is committed: Cloudflare serves it as is and builds nothing, because
`@livenetworks/ashlar` is a local `file:` link that only exists on this
machine. Workflow: change `src/` → `npm run build` → commit `src/` and
`dist/` together → push. Cloudflare deploys on every push to `main`.

Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git:

| Setting | Value |
|---|---|
| Production branch | `main` |
| Framework preset | None |
| Build command | *(empty)* |
| Build output directory | `dist` |
| Environment variable | `SKIP_DEPENDENCY_INSTALL` = `true` (otherwise Pages runs `npm install` and fails on the local link) |

Then Custom domains → add the domain set as `SITE_URL`.
`dist/_headers` sets security headers and font/image caching; `dist/404.html`
stops Pages from answering unknown URLs with the home page.

`/` = MK, `/en/` = EN.

`@livenetworks/ashlar` is linked to the local checkout
(`file:../../../../../laragon/www/ln-ashlar`) because the site uses components
that are not released yet (ln-count, ln-scrollspy, ln-reveal, ln-typewriter,
ln-marquee, presentation/scroll). After the release, replace it with the npm
version (`npm i @livenetworks/ashlar@latest`). Rebuild ashlar
(`node scripts/build.mjs` in its repo) before `npm run build` here when you
change it.

`npm run shoot` needs Chrome or Edge and `puppeteer-core`; it uses the copy in
ln-ashlar's dev dependencies when this project has none.
