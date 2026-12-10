# Images

| File | Size | Notes |
|---|---|---|
| Dalibor-Sojic.webp | 960×960 (shown at 480) | **real** portrait, LCP image — keep under ~80 KB |
| Dalibor-Sojic.jpg | 960×960 | same crop, fallback for browsers without WebP; also the JSON-LD `image` |
| og-mk.jpg / og-en.jpg | 1200×630 | placeholder: social preview with name + title per language ("Креатор на Ashlar" / "Creator of Ashlar") |
| favicon.svg | — | three dots logo (final) |
| apple-touch-icon.png | 180×180 | placeholder: three dots on paper background |

The portrait is a square crop of an event photo (blue blazer, light wall,
3712×5568 original). Both pages show it through `<picture>` (WebP source,
JPG `<img>`), in the hero and, from the cache, in the contact card. Replacing
it: keep both names and the square crop, and update both files together.

`watchguard.svg` is **not** a placeholder: it is WatchGuard's official logo
(from watchguard.com, colours unchanged), used as a partner mark.

`ashlar-emblem.png` (96×96, shown at ~33 px) is the official Ashlar emblem
from the ln-ashlar repo (`assets/brand/ln-ashlar-emblem-light-256.png`),
downscaled, with its opaque white background converted to alpha so it sits on
the paper canvas. Used next to the name "Ashlar" in the affiliation strip and
in the Ashlar project card.

`livenetworks-mark.svg` (72×72 viewBox) is the official Live Networks mark,
the path from livenetworks.mk (`wp-content/uploads/2025/02/livenetworks-small-logo.svg`)
unchanged, colour `#446CA9`; only the wrapper was tidied (ids and
`xml:space` dropped). Used next to the name "Live Networks" in the affiliation
strip and in the Live Networks project card.
