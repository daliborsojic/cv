---
name: ln-count
classification: simple
status: superseded
domain: frontend
summary: Animates a server-rendered number from zero to its value once it scrolls into view, without ever exposing a wrong number to crawlers or assistive tech.
tags: [presentation, metrics, animation, intersection-observer, number]
---

> **Superseded.** `ln-count` is implemented in ln-ashlar: `components/ln-count/` and `docs-mcp/components/ln-count.md`. This draft is kept for history only; the ashlar docs are the contract.


# ln-count (PR proposal)

## Why

Presentation pages show metrics ("20+ years", "3,043 students"). The common
implementation writes `0` into the markup and counts up with JS. Crawlers that
render without scrolling, link-preview bots and screen readers then read **0**
(this is exactly what happens on the reference site marjan.e-net.mk: every
counter reads "0" to a fetcher).

`ln-count` keeps the real number in the HTML at all times and only animates
it visually, once, when it enters the viewport.

> Naming note: the presentation doctrine currently shows
> `<strong data-ln-number="…">` for metrics. `data-ln-number` is already the
> **input formatter** component (`ln-number`). This PR proposes `ln-count` for
> display metrics and updating the doctrine example to
> `<strong><data value="…" data-ln-count>…</data></strong>`.

## Markup

```html
<strong><data value="20" data-ln-count>20</data>+</strong>
<span>years of experience</span>
```

- Host: `<data>` (preferred — machine value in `value`, human text in content)
  or any element whose `textContent` is a number.
- Prefix/suffix (`+`, `%`, `€`) live **outside** the host, as plain text.
- The authored text content is the final, correct value. It is what crawlers,
  no-JS users and reduced-motion users get.

## Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ln-count` | host | `""` \| `idle` \| `running` \| `done` | `""` → `idle` | Control state (Attribute Bridge). Author writes it empty; the component owns the transitions. Writing `idle` again re-arms the animation. |
| `value` | `<data>` host | number | parsed from `textContent` | Target value. |
| `data-ln-count-duration` | host | ms | `1200` | Animation length. |
| `data-ln-count-decimals` | host | int | decimals of the target | Fraction digits while counting. |

Formatting uses `Intl.NumberFormat(document.documentElement.lang)` so `7993`
renders `7.993` on an `mk` page and `7,993` on an `en` page. If the authored
text is already formatted, the final frame restores the **authored text
verbatim** (no reformatting of the author's content).

## Behaviour

1. On init: state → `idle`. Nothing is written to the text. No `0` ever
   appears in the DOM before the element is visible.
2. One shared `IntersectionObserver` (module-level pool, threshold `0.4`).
   On first intersection: state → `running`.
3. `running`: `requestAnimationFrame` loop, ease-out cubic, writes the
   formatted intermediate value into `textContent`. For the duration of the
   run the host carries `aria-label` = authored text (not `aria-hidden`), so
   assistive tech never announces intermediate values. Removed on `done`.
4. End: authored text restored, state → `done`, observer unobserves the host.
5. `prefers-reduced-motion: reduce` → straight to `done` with no animation.
6. Layout: component does not measure or set widths. Pages set
   `font-variant-numeric: tabular-nums` on the host (documented in CSS notes)
   so the count causes no layout shift.

## Events

| Event | Cancelable | Detail | When |
|---|---|---|---|
| `ln-count:before-start` | yes | `{ value }` | Before `idle → running`. `preventDefault()` jumps straight to `done`. |
| `ln-count:start` | no | `{ value }` | Animation began. |
| `ln-count:done` | no | `{ value }` | Final value restored. |

## Teardown

`destroy()` unobserves the host, cancels a pending rAF, restores the authored
text and `aria-label`, removes the instance from the pool; the shared observer
disconnects when the pool is empty. Orphan guard: rAF tick checks
`document.body.contains(dom)`.

## Acceptance

- [ ] Fetching the page without JS / without scrolling shows the real numbers.
- [ ] Below-the-fold counters animate exactly once when scrolled into view.
- [ ] Reduced motion: no animation, correct value.
- [ ] `mk` and `en` pages format thousands correctly.
- [ ] Zero CLS (Lighthouse) with `tabular-nums`.
- [ ] Setting `data-ln-count="idle"` from DevTools re-runs it when visible.
