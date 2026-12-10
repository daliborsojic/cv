# Dalibor Shojikj — CV site · Project spec

Static, SEO-ready personal CV (MK + EN) on **ln-ashlar** (presentation layer).
Structure and motion are modelled on marjan.e-net.mk; content is Dalibor's own
(from `Curriculum_Vitae_-_Dalibor_Shojikj.docx` + ISO 42001 + Ashlar).

This file is the brief for implementing and finishing the project in VS Code
(including Claude Code agents). Read it fully before changing code.

---

## 1. Reference analysis (marjan.e-net.mk)

### What it does well — keep
- Single-page layout, 3-colour accent (blue / red / amber), big display type.
  (This site uses the reference's light variant: warm paper canvas, ink text.)
- Hero: two-tone name, round portrait with partial orbit rings and floating
  credential badges, scroll cue.
- Sticky header with a gradient scroll-progress line and an active-section
  highlight in the menu.
- Sections reveal as you scroll (fade + lift, light stagger); stat counters.
- Experience as a vertical timeline with a gradient rail and "Show more".
- Projects as split cards (coloured intro panel + details panel).
- Final CTA as a contrasting card (here: dark card on the light page).

### What it does badly — fix
| Problem on reference | Fix in this project |
|---|---|
| All section content is rendered by JS; a fetcher sees empty sections | Every word is in the static HTML. JS only adds behaviour. |
| Counters are written as `0` in the markup | `ln-count`: real value always in HTML, animation is visual only. |
| No `og:*`, canonical, `hreflang`, JSON-LD | Full head per page (§4). |
| "EN" toggle with no indexable English page | Real `/en/` page, `hreflang` pair + `x-default`. |
| Contact = LinkedIn only | Email + phone (obfuscated with `ln-obfuscator`) + LinkedIn. |
| Same metric shown with two values (7.993 vs 8.000+) | One source per metric; numbers below are the only ones used. |
| Empty `alt` on content images, empty © | Meaningful `alt`, decorative images `alt=""`, full footer. |

---

## 2. Architecture

```
dalibor-cv/
├─ SPEC.md                  ← this file
├─ README.md                ← how to build / run
├─ package.json             ← @livenetworks/ashlar (local file: link for now) + sass + fonts
├─ site.config.json         ← SITE_URL, LINKEDIN_URL (tokens in HTML/XML)
├─ scripts/
│  └─ build.mjs             ← src → dist, {{TOKENS}}, sass, ashlar IIFE, self-hosted fonts
├─ src/
│  ├─ index.html            ← MK (default, `/`)
│  ├─ en/index.html         ← EN (`/en/`), same structure line for line
│  ├─ js/site.js            ← coordinator: close the mobile menu after a menu link scrolls, print button
│  ├─ robots.txt, sitemap.xml
│  ├─ img/                  ← see img/README.md
│  └─ scss/
│     ├─ main.scss          ← entry: ashlar landing layer + partials
│     ├─ _fonts.scss        ← Unbounded (display) + Onest (text), variable, cyrillic + latin
│     ├─ _tokens.scss       ← paper/ink surfaces, brand trio, accents as data-theme (red / amber / teal)
│     ├─ _base.scss         ← type, .nav-brand > svg, tag-list, skip-link, scroll-progress line, footer row
│     ├─ _kit.scss          ← one project mixin: cv-card
│     ├─ _print.scss        ← the page as an A4 CV (print / save as PDF)
│     └─ sections/_hero … _contact.scss ← one partial per section, scoped by #id
└─ docs/ashlar-pr/          ← original component drafts (superseded, see ln-ashlar docs)
```

Build tokens: `{{SITE_URL}}`, `{{LINKEDIN_URL}}` (site.config.json), `{{YEAR}}`
(build year) and `{{SINCE:2016}}` (whole years since 2016, so "10 years of
Live Networks" never goes stale). The build fails if a token is left over.

### Doctrine rules applied (presentation doctrine)
- Semantic section ids: `#hero #affiliations #about #skills-band #projects
  #experience #services #skills #certifications #partners #talks #contact`.
- Repeating siblings are always `<ul>/<ol>` + `<li>`.
- **No single-use classes.** Sections are styled through their `#id` and
  semantic children. Classes in HTML are only ashlar's landing classes
  (`landing-*`, `split-layout`, `grid-2/3/4`, `hero-*`, `text-gradient`,
  `proof-label`, `section-header/-title/-lead`, `eyebrow`, `kicker`,
  `badge-pill`, `badge-dot`, `checklist`, `cta-box`, `btn*`, `nav-*`, `site-*`,
  `collapsible*`) or project primitives used 2+ times (`tag-list`).
- **Ashlar first.** Before writing SCSS, look for the class or mixin: cards
  with an icon are `feature-card`, metrics `stat-item`, tags `chip`, icon
  squares `icon-tile`, hover lift `glow-hover`. Project SCSS holds deltas only.
- **Accents are `data-theme`** (`red`, `amber`, `teal`; blue is the page
  brand and needs no attribute). It rebinds `--brand-primary`, so ashlar
  recipes follow; read `--color-accent`, never a project accent variable.
- Zero inline styles; zero display text in JS.
- Theme: light paper canvas (`data-mode="light"`), dark islands on the last
  metric tile, the skills band and the contact card (`data-mode="dark"`).
  `_tokens.scss` lifts the brand blue and red for them; without that rule
  ashlar's own dark default (a sky blue) shows through.
- **Display font is for titles:** Unbounded on `h1`, `h2`, the brand, project
  names and big numbers; card titles (`h3`, `h4`) are in Onest, because
  Unbounded is too wide for narrow columns.
- **Nothing in the hero spills past the column gap:** rings and badges are
  offset in % of the portrait, sized so they never cover the text or leave the
  viewport from 1024px up. Below that the hero is one column.
- Animations: only `transform`, `translate`, `opacity`, `filter`; all behind
  `motion-safe` / `prefers-reduced-motion`.

### Component map
| Need | Solution |
|---|---|
| Smooth anchor scroll | `ln-scroll` |
| "Show more" in timeline, mobile menu | `ln-toggle` + `.collapsible` |
| Email / phone vs. scrapers | `ln-obfuscator` (ROT13 letters, digits by its own encoder) |
| External links open in a new tab | `ln-external-links`; its hidden screen-reader hint is translated on the MK page with `data-ln-external-links-label` on `<html>` |
| Icons | `ln-icon` (Tabler sprite, `#ln-icon-*`) |
| Abbreviation expansions | `ln-tooltip` on `<abbr data-ln-tooltip title="…">` (JS portal bubble; native `title` without JS) |
| Animated counters | **`ln-count`** (new in ashlar) |
| Active section in menu | **`ln-scrollspy`** (new) → `aria-current="location"` |
| Reveal on scroll, stagger | **`ln-reveal`** (new) — never hides above-the-fold or no-JS content |
| Rotating role under the name | **`ln-typewriter`** (new) |
| Skills ticker band | **`ln-marquee`** (new) |
| Scroll progress line | `@include scroll-progress` (new `presentation/scroll`, CSS `scroll()`) |
| Timeline rail fill + lit markers | `@include timeline-progress` + `@include scroll-lit` (CSS `view()`, `--ln-lit`) |
| Hero load-in, orbit arcs, floating badges | CSS keyframes in `sections/_hero.scss` |
| Print / save as PDF | `data-cv-print` button → `window.print()` in `site.js`, styled by `_print.scss` |

The site needs ashlar's landing layer (SCSS entry `theme/ashlar-landing`,
bundle `dist/ashlar.iife.js`) with the print-safe `ln-reveal`: its armed state
is scoped to `screen`. That ships in **v2.8.0**; with v2.7.0 every section the
reader has not scrolled to prints blank.
`package.json` points at the local checkout
(`file:../../../../../laragon/www/ln-ashlar`); switch once v2.8.0 is on npm.

---

## 3. Content decisions

- Source: the uploaded CV. Added: ISO/IEC 42001 Lead Auditor (LRQA, 2026),
  "Creator of Ashlar" (hero badge + project card, links to
  https://ashlar.software; emblem + name in the affiliation strip),
  WatchGuard partner (affiliation strip with the official logo, `#partners`
  card, services, skills), podcast talk "Поткастрување" (2026-09-16).
- **Brand marks:** Live Networks and Ashlar show their official mark next to
  the name, in the affiliation strip and in the `#projects` card heading
  (there on a white tile, so the mark keeps its colours on the accent panel).
  The `<img>` has `alt=""` because the name follows as text.
- **Project cards alternate on desktop:** every second card puts its accent
  panel on the right (CSS grid placement only; DOM order unchanged, so mobile
  and screen readers read every card the same way).
- **Left out on request:** spoken languages (visible block and
  `knowsLanguage` in JSON-LD); `#partners` holds only WatchGuard. It is a strip
  under the certificates, one row per partner.
- **Product name as on ashlar.software:** "Ashlar" in all copy, meta and
  JSON-LD. `ln-ashlar` only in the GitHub repo URL; the npm name stays
  `@livenetworks/ashlar`.
- **Abbreviations:** the first use of an abbreviation in each section of
  `<main>` is `<abbr data-ln-tooltip title="expansion">`, later uses are plain
  text. Body text wins over a heading, and headings and big numbers keep the
  tooltip without the dotted line. Covered: ISO, ISO/IEC, ISMS, QMS,
  ИТ/IT, ИКТ/ICT, SEO, API, UI, AI, HTML, DOM, SCSS, MCP, WCAG, SPF, DKIM,
  DMARC, DHCP, RADIUS, PPPoE, ISP, ICSAP, MKD-CIRT, MK. MK expansions are in
  Macedonian where an established term exists, otherwise the English name.
  Not inside `ln-typewriter` (it rewrites `textContent`) or `ln-marquee`
  (its clones are `inert`, so half the items would have no tooltip). Brand
  and product names (LRQA, RINA, PHP, MySQL, npm, GQ) are not abbreviations.
- **Services are what Dalibor can sell.** No ISO audits (only a certification
  body can audit) and no procurement specifications. Service copy is written
  for a CEO, not an admin: outcomes first, no product names like HAProxy or
  RADIUS. Four cards in `.grid-4`.
- **Left out on request:** Mikrotik (everywhere, also past jobs) and the
  education block (no finished degree; no `alumniOf` in JSON-LD).
- **Left out on purpose:** date of birth, nationality, and the reference
  contact persons with their e-mails/phones from the CV (third-party personal
  data must not be published).
- Metrics (single source of truth): 20+ years in IT · years of Live Networks
  (`{{SINCE:2016}}`, computed at build) · 3 lead-auditor
  certificates. They live only in `#metrics`; the hero does not repeat them, so
  the portrait starts on the first screen of a phone. It is a personal CV: no company figures such as clients or
  standards audited (the company gets its own site).
- Name forms: MK "Далибор Шојиќ", EN "Dalibor Shojikj", JSON-LD
  `alternateName` adds "Dalibor Šojiḱ".
- Experience order: newest first by end date (Venikom, until 2016, above
  CyberSecurity.mk, until 2014). The five roles that started
  before 2010 are one "Early career" card (09/2005 — 11/2012) with the full
  roles in its collapsible.

---

## 4. SEO checklist (each page)

- [x] `lang` on `<html>`; one `<h1>`; heading order h1 → h2 → h3.
- [x] Unique `<title>` and `meta description` per language.
- [x] `canonical` self-referencing; `hreflang` mk / en / x-default (both pages + sitemap).
- [x] Open Graph (`og:type=profile`, image 1200×630 per language) + Twitter card.
- [x] JSON-LD `ProfilePage` → `Person` (shared `@id` across languages),
      `worksFor`, `hasCredential`, `knowsAbout`, `sameAs`.
- [x] `robots.txt` + `sitemap.xml` with `xhtml:link` alternates.
- [x] LCP portrait (`Dalibor-Sojic.webp`, JPG fallback via `<picture>`) preloaded with `type="image/webp"` and `fetchpriority="high"`, explicit width/height.
- [x] `<time datetime>` for all dates, `<data value>` for metrics.
- [x] Real portrait: `img/Dalibor-Sojic.webp` + `.jpg`.
- [x] `og-mk.jpg`, `og-en.jpg`: name, roles and portrait per language.
- [x] `LINKEDIN_URL` in `site.config.json`.
- [ ] Set `SITE_URL` in `site.config.json`.
- [ ] After deploy: Google Rich Results Test, validator.w3.org, Lighthouse
      (target 100/100/100/100, CLS 0).

---

## 5. Verified

- `npm run build` compiles; no leftover tokens in either page.
- Reduced motion: nothing moves, nothing hidden, marquee wraps.
- Hero at 360, 390, 768, 960, 1024, 1180, 1280 and 1440, MK and EN: no badge
  covers text or leaves the viewport, no horizontal scroll.
- Print without scrolling first: 5 A4 pages per language, no blank pages,
  collapsibles open.
- No JS: all content readable, collapsibles open, roles shown on one line,
  marquee wraps. Contact buttons then show the ROT13 text (by design).
- Phone re-encoded with ln-obfuscator's own model (round-trip checked);
  the e-mail was already correct.
- Icons used: menu-2, message-circle, arrow-right, shield-check, building,
  code, shield-lock, sitemap, server, mail, phone, brand-linkedin,
  circle-check, chevron-down, arrow-up-right, printer.

Open:
1. **ISO 42001**: certificate month/issuer wording (currently "LRQA · 2026").
2. `SITE_URL` in `site.config.json`.
3. After deploy: Rich Results Test, validator.w3.org, Lighthouse.

---

## 6. Release order

1. Publish ashlar v2.8.0, then bump `@livenetworks/ashlar` from the local link
   to it.
2. Set config tokens, `npm run build`, deploy `dist/`.
3. SEO validation (§4).

## 7. Acceptance criteria

- `curl` of `/` and `/en/` returns every heading, paragraph, date and number.
- Lighthouse: Performance, Accessibility, Best Practices, SEO = 100; CLS = 0.
- No inline `style` attributes, no single-use classes in HTML.
- With `prefers-reduced-motion: reduce` nothing animates and nothing is hidden.
- Without JS the page is fully readable; only counters, scrollspy, reveal,
  typewriter, marquee motion and the contact de-obfuscation are inactive.
