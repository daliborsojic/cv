# Dalibor Shojikj — CV site · Project spec

Static, SEO-ready personal CV (MK + EN) on **ln-ashlar** (presentation layer).
Structure and motion are modelled on marjan.e-net.mk; content is Dalibor's own
(from `Curriculum_Vitae_-_Dalibor_Shojikj.docx` + ISO 42001 + ln-ashlar).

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
│  ├─ build.mjs             ← src → dist, {{TOKENS}}, sass, ashlar IIFE, self-hosted fonts
│  └─ shoot.mjs             ← puppeteer screenshots of dist/ (desktop + mobile, MK + EN)
├─ src/
│  ├─ index.html            ← MK (default, `/`)
│  ├─ en/index.html         ← EN (`/en/`), same structure line for line
│  ├─ js/site.js            ← coordinator: close the mobile menu after a menu link scrolls
│  ├─ robots.txt, sitemap.xml
│  ├─ img/                  ← placeholders, see img/README.md
│  └─ scss/
│     ├─ main.scss          ← entry: ashlar landing layer + partials
│     ├─ _fonts.scss        ← Unbounded (display) + Onest (text), variable, cyrillic + latin
│     ├─ _tokens.scss       ← paper/ink surfaces, 3 accents, data-accent mapping
│     ├─ _base.scss         ← primitives: eyebrow, brand-dots, tag-list, check-list, cert-list, btn, skip-link
│     ├─ _kit.scss          ← project mixins: cv-card, cv-lift, cv-band
│     ├─ _ambient.scss      ← blurred colour blobs (body pseudo-elements)
│     ├─ _header.scss       ← sticky header, scroll-progress line, header lift, aria-current pills
│     └─ sections/_hero … _footer.scss  ← one partial per section, scoped by #id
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
  semantic children. Classes in HTML are only ashlar primitives
  (`landing-section(-sm)`, `landing-container`, `split-layout`, `grid-2/3/4`,
  `cta-box`, `hero-section`, `hero-title`, `btn*`, `nav-*`,
  `site-header`, `site-footer`, `collapsible*`) or project primitives used 2+
  times (`eyebrow`, `brand-dots`, `tag-list`, `check-list`, `cert-list`).
- Zero inline styles; zero display text in JS.
- Theme: light paper canvas (`data-mode="light"`), dark islands on the last
  metric tile and the contact card (`data-mode="dark"`).
- Animations: only `transform`, `translate`, `opacity`, `filter`; all behind
  `motion-safe` / `prefers-reduced-motion`.

### Component map
| Need | Solution |
|---|---|
| Smooth anchor scroll | `ln-scroll` |
| "Show more" in timeline, mobile menu | `ln-toggle` + `.collapsible` |
| Email / phone vs. scrapers | `ln-obfuscator` (ROT13 letters, digits by its own encoder) |
| Icons | `ln-icon` (Tabler sprite, `#ln-icon-*`) |
| Animated counters | **`ln-count`** (new in ashlar) |
| Active section in menu | **`ln-scrollspy`** (new) → `aria-current="location"` |
| Reveal on scroll, stagger | **`ln-reveal`** (new) — never hides above-the-fold or no-JS content |
| Rotating role under the name | **`ln-typewriter`** (new) |
| Skills ticker band | **`ln-marquee`** (new) |
| Scroll progress line | `@include scroll-progress` (new `presentation/scroll`, CSS `scroll()`) |
| Timeline rail fill + lit markers | `@include timeline-progress` + `@include scroll-lit` (CSS `view()`, `--ln-lit`) |
| Header border/shadow after scroll | CSS scroll timeline in `_header.scss` |
| Hero load-in, orbit arcs, floating badges | CSS keyframes in `sections/_hero.scss` |

The five new components and the `presentation/scroll` mixins live in the
ln-ashlar repo (uncommitted at the time of writing). Until they are released
to npm, `package.json` points at the local checkout
(`file:../../../../../laragon/www/ln-ashlar`); switch to the published
version afterwards — no HTML changes.

---

## 3. Content decisions

- Source: the uploaded CV. Added: ISO/IEC 42001 Lead Auditor (LRQA, 2026),
  "Creator of ln-ashlar" (hero badge + project card, links to
  https://ashlar.software), WatchGuard partner (affiliation strip with the
  official logo, `#partners` card, services, skills), podcast talk
  "Поткастрување" (2026-09-16).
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
  certificates. It is a personal CV: no company figures such as clients or
  standards audited (the company gets its own site).
- Name forms: MK "Далибор Шојиќ", EN "Dalibor Shojikj", JSON-LD
  `alternateName` adds "Dalibor Šojiḱ".
- Experience order: newest first by start date.

---

## 4. SEO checklist (each page)

- [x] `lang` on `<html>`; one `<h1>`; heading order h1 → h2 → h3.
- [x] Unique `<title>` and `meta description` per language.
- [x] `canonical` self-referencing; `hreflang` mk / en / x-default (both pages + sitemap).
- [x] Open Graph (`og:type=profile`, image 1200×630 per language) + Twitter card.
- [x] JSON-LD `ProfilePage` → `Person` (shared `@id` across languages),
      `worksFor`, `hasCredential`, `knowsAbout`, `knowsLanguage`, `sameAs`.
- [x] `robots.txt` + `sitemap.xml` with `xhtml:link` alternates.
- [x] LCP portrait preloaded with `fetchpriority="high"`, explicit width/height.
- [x] `<time datetime>` for all dates, `<data value>` for metrics.
- [~] `og-mk.jpg`, `og-en.jpg`, portrait files: placeholders generated; replace with real ones (img/README.md).
- [ ] Set `SITE_URL` and `LINKEDIN_URL` in `site.config.json`.
- [ ] After deploy: Google Rich Results Test, validator.w3.org, Lighthouse
      (target 100/100/100/100, CLS 0).

---

## 5. Verified

- `npm run build` compiles; no leftover tokens in either page.
- `npm run shoot` (+ `-- --reduced`, `-- --nojs`, `-- --frames`): desktop
  1440 and mobile 390, MK and EN, no console errors or failed requests.
- Reduced motion: nothing moves, nothing hidden, marquee wraps.
- No JS: all content readable, collapsibles open, roles shown on one line,
  marquee wraps. Contact buttons then show the ROT13 text (by design).
- Phone re-encoded with ln-obfuscator's own model (round-trip checked);
  the e-mail was already correct.
- Icons used: menu-2, message-circle, arrow-right, shield-check, building,
  code, shield-lock, sitemap, server, mail, phone, brand-linkedin.

Open:
1. **ISO 42001**: certificate month/issuer wording (currently "LRQA · 2026").
2. Real photos and OG images (placeholders now, see img/README.md).
3. `SITE_URL` and `LINKEDIN_URL` in `site.config.json`.
4. After deploy: Rich Results Test, validator.w3.org, Lighthouse.

---

## 6. Release order

1. Commit and release the ln-ashlar changes (5 components, `presentation/scroll`,
   docs, tests); bump `@livenetworks/ashlar` here from the local link to the
   released version.
2. Replace placeholder images, set config tokens, `npm run build`, deploy `dist/`.
3. SEO validation (§4).

## 7. Acceptance criteria

- `curl` of `/` and `/en/` returns every heading, paragraph, date and number.
- Lighthouse: Performance, Accessibility, Best Practices, SEO = 100; CLS = 0.
- No inline `style` attributes, no single-use classes in HTML.
- With `prefers-reduced-motion: reduce` nothing animates and nothing is hidden.
- Without JS the page is fully readable; only counters, scrollspy, reveal,
  typewriter, marquee motion and the contact de-obfuscation are inactive.
