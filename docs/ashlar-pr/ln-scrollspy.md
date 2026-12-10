---
name: ln-scrollspy
classification: simple
status: superseded
domain: frontend
summary: Marks the in-page navigation link whose target section is currently in view, for single-page presentation sites.
tags: [navigation, scroll, active-state, accessibility, presentation]
---

> **Superseded.** `ln-scrollspy` is implemented in ln-ashlar: `components/ln-scrollspy/` and `docs-mcp/components/ln-scrollspy.md`. This draft is kept for history only; the ashlar docs are the contract.


# ln-scrollspy (PR proposal)

## Why

`ln-nav` highlights links by `location.pathname`, which is the right tool for
multi-page and SPA navigation. One-page presentation sites need the active
link to follow the **section in view** (`#about`, `#experience`, …). Today
that is hand-rolled per project.

Router note: `ln-scrollspy` sits next to `ln-nav` (path-based) and `ln-scroll`
(smooth anchor scrolling). It never scrolls and never changes the URL.

## Markup

```html
<ul class="nav-menu" data-ln-scrollspy>
    <li><a href="#about" class="nav-link" data-ln-scroll>About</a></li>
    <li><a href="#experience" class="nav-link" data-ln-scroll>Experience</a></li>
</ul>
```

Host = any container. Tracked links = descendant `a[href^="#"]` whose target
id exists in the document. Links to missing ids are ignored (reported by
`ln-debug` as a broken cross-reference).

## Attributes

| Attribute | Element | Values | Default | Description |
|---|---|---|---|---|
| `data-ln-scrollspy` | host | `""` or the active section id | `""` | **Control state.** Component writes the id of the active section (`"about"`). Writing an id from outside activates that link (Attribute Bridge). Empty = none active (e.g. hero in view). |
| `data-ln-scrollspy-offset` | host | CSS length | `header height` | Top offset for the activation line; defaults to the height of the closest sticky `.site-header` read on resize. |
| `data-ln-scrollspy-hash` | host | boolean | off | When on, mirrors the active id with `history.replaceState` (no history entries, no scroll). |

## Behaviour

- One `IntersectionObserver` per host over the target sections, with
  `rootMargin` computed so a section is "active" when it crosses a line ~35%
  from the top (below the sticky header). Last section wins at page bottom.
- `sync()` (from the attribute effect) sets `aria-current="location"` on the
  active link and removes it from the others. **Styling hooks only on
  `aria-current`** — no class toggling, consistent with ln-nav.
- No scroll listeners; no layout reads in the hot path (header height is read
  once and on `resize`, debounced).
- Works with `ln-scroll`: clicking a link scrolls smoothly; the spy updates as
  sections cross the line. During a programmatic smooth scroll the spy is not
  frozen — intermediate sections may briefly activate; acceptable and cheap.

## Events

| Event | Cancelable | Detail | When |
|---|---|---|---|
| `ln-scrollspy:before-change` | yes | `{ from, to }` | Before the attribute is written. |
| `ln-scrollspy:change` | no | `{ from, to, link }` | After `aria-current` moved. |

## Teardown

Disconnect the observer, remove the resize listener, clear `aria-current`
from links the component set, delete the instance reference.

## Acceptance

- [ ] Scrolling the page moves `aria-current="location"` to the matching link.
- [ ] Hero in view → no link active; bottom of page → last link active.
- [ ] Writing `data-ln-scrollspy="experience"` in DevTools highlights that link.
- [ ] No `scroll` event listeners registered (check with DevTools).
- [ ] Mobile menu (`#site-menu`) can use a second host on the same sections.
