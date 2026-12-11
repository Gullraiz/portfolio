# Google PageSpeed 100/100, Core Web Vitals & Search Indexing Rules (`gullraiz.com`)

This document codifies the performance, 60fps animation, and Google Search Essentials rules enforced across `gullraiz.com`.

## 1. Core Web Vitals & PageSpeed Targets (100 / 100)
- **LCP (Largest Contentful Paint <= 1.2s):**
  - Preload hero portrait (`<link rel="preload" as="image" href="assets/gullraiz-portrait.webp" fetchpriority="high" />`).
  - Keep hero text & portrait rendered immediately without JS-blocking animations.
- **TBT / INP (Total Blocking Time = 0ms, INP <= 100ms):**
  - Load `three.min.js` and `app.js` with `defer`.
  - Initialize `Three.js` background (`#globalThreeCanvas`) inside `requestIdleCallback` (with short timeout fallback) so initial main-thread hydration is never blocked.
  - Use OS hardware SVG cursor (`0ms` lag, `0%` JS cost).
  - Never add `backdrop-filter` to repeating cards or idle `conic-gradient` spins.
- **CLS (Cumulative Layout Shift = 0.000):**
  - Every `<img>` must declare explicit `width` and `height` attributes.
  - Reserve aspect ratios (`aspect-ratio`) on all slider and gallery containers.
- **Non-Blocking Fonts & Lazy Heavy Media:**
  - Load Google Fonts asynchronously (`media="print" onload="this.media='all'"` + `<noscript>` fallback) with `display=swap`.
  - Keep `0 KB` of Portfolio/CV PDF preview pages loaded at startup; inject `assets/pdf-preview/` WebP pages **only when clicked**.
- **Edge Caching (`_headers`):**
  - Serve `/assets/*` with `Cache-Control: public, max-age=31536000, immutable`.
  - Bust `styles.css?v=...` and `app.js?v=...` query params on every release and purge Cloudflare cache.

## 2. Google Search Essentials & Indexing Rules
- **Crawlability:** `robots.txt` allows all crawlers and points to `https://gullraiz.com/sitemap.xml`.
- **Canonical & Robots Meta:** `<link rel="canonical" href="https://gullraiz.com/" />` and `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />`.
- **Structured Data (`JSON-LD`):** Valid `Person` schema targeting U.S. signage keywords (Channel Letters, Monument & Pylon Signs, Municipal Permit Drawings, LED/Electrical Layouts, Photo-Simulations, CorelDRAW, Illustrator, Photoshop).
- **Semantic HTML & Accessibility:** Single `<h1>`, logical `<h2>`/`<h3>` hierarchy, descriptive `alt` attributes, `44x44px` minimum tap targets, and `prefers-reduced-motion` support.
