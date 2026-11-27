# UI restore point

The original UI (before the premium / performance pass) is stored in Git, so it can be restored exactly.

- Branch: `backup/original-ui`
- Tag: `pre-redesign-original`
- Original commit: `25c4c9c` ("Design Update")

## Restore the original UI

```bash
# From the repo root
git checkout backup/original-ui -- src index.html vite.config.js public
npm run build
```

To return to the redesigned version:

```bash
git checkout main -- src index.html vite.config.js public
npm run build
```

Or compare the two versions without switching:

```bash
git diff backup/original-ui -- src index.html vite.config.js
```

## What changed in the redesign

- **Performance:** all Three.js / R3F scenes are lazy-loaded and only mounted on capable desktop devices while in view; render loops pause when offscreen or when the tab is hidden. The signature tubes background is desktop-only and loads after first paint. The 5.6 s loader was replaced with a ~1.7 s CSS-driven intro and is skipped on mobile/low-power devices.
- **Bundle:** initial JS dropped from 1.47 MB to ~460 kB (gzip 157 kB vs 440 kB). Three.js and the tubes library are separate chunks that mobile visitors never download.
- **Images:** the nine large PNG/JPEG assets were converted to WebP (about 4 MB → 300 KB). Original files are still in `public/` and in Git history.
- **Fonts:** moved from a render-blocking Google Fonts `@import` to self-hosted variable WOFF2 files in `public/fonts/`, including the Space Grotesk / JetBrains Mono families that were referenced but never loaded.
- **UI fixes:** navbar no longer overflows at tablet widths; mobile drawer scrolls on short screens; About portrait is centered; Skills grid has `min-width: 0` and a usable metric layout; invalid `hsla(var(...), a)` colors were corrected; global `:focus-visible`, form labels, ARIA labels, meta tags, `robots.txt`, `llms.txt` and an ARD manifest were added.
- **Smoother feel:** GSAP-driven magnetic hover without React re-renders, CSS-variable spotlights, shorter pin on small screens, transform-only hero entrance (no LCP-blocking fade), and `prefers-reduced-motion` respected globally.

## Lighthouse results

Measured with Lighthouse 13 on the production build (`npm run build` + `npm run preview`):

| Category | Before | After |
| --- | --- | --- |
| Performance | 28 | **96–98** |
| Accessibility | — | **100** |
| Best Practices | — | **100** |
| SEO | — | **100** |
| Agentic Browsing | — | **98** |

Metrics after: FCP 0.8 s · LCP 0.8 s · Speed Index ~1.5 s · TBT 170–240 ms · CLS 0–0.003.

Full reports: `Doc/Audits/lighthouse-baseline.json`, `Doc/Audits/lighthouse-after.json`, `Doc/Audits/lighthouse-final.json`.

## Helper scripts

- `node scripts/optimize-images.mjs` — regenerate WebP assets from the originals.
- `node scripts/fix-css-color.mjs` — re-apply the `hsla(var(...), a)` → `hsl(var(...)/a)` fix.
