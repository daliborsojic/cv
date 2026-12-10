# dalibor-cv

Personal CV site (MK + EN), static HTML built with [Ashlar](https://ashlar.software) ([GitHub](https://github.com/livenetworks/ln-ashlar)) — a zero-dependency frontend library for long-lived enterprise applications.

Live: <https://dalibor-sojic.live.net.mk> ([EN](https://dalibor-sojic.live.net.mk/en/)) · Full brief: [SPEC.md](SPEC.md)

```bash
npm install
# set SITE_URL
edit site.config.json
npm run build        # → dist/
npm run watch        # rebuild on change
npm run serve        # preview dist/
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
