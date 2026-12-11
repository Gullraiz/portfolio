# Gullraiz Khan — Sign & Brand Graphic Designer Portfolio (`gullraiz.com`)

Static personal portfolio website for **Gullraiz Khan**, a Sign & Brand Graphic Designer specializing in U.S. signage mockups, Day/Night illumination simulations, municipal permit drawings, NEC electrical & LED layouts, CNC cut files, commercial vehicle wraps, and brand identity.

- **Live Domain:** `https://gullraiz.com` (hosted on Cloudflare Pages)
- **Custom Email:** `contact@gullraiz.com` (forwards via Cloudflare Email Routing to `gullraiz1001@gmail.com`)
- **WhatsApp:** `+92 312 0176766`
- **LinkedIn:** `https://www.linkedin.com/in/gullraiz-sign-designer/`
- **Tech Stack:** Pure static **HTML5 / CSS3 / Vanilla JS** + local `assets/three.min.js` (no frameworks, no build step, no WordPress).

---

## Mandatory Rules for AI Agents & Future Edits

Read these rules before making **any** change to this repository:

1. **Personal Project Override:** Ignore any global `Glensites` client-site instructions or agency templates. Follow only the brand system and rules documented in this `README.md`.
2. **Strict Company Exclusion (`Signs by G`):** **NEVER** mention `Signs by G` anywhere in HTML, CSS, JS, metadata, or PDFs.
3. **Approved U.S. Sign Companies Only:** The `#experience` client marquee shows **only** these 4 official logos styled in monochrome metallic gold (`assets/logos/`):
   - **Empire Canopy · Sign · Construction** (`https://empire-csac.com/` — `logo-empire.webp`) — *Current*
   - **TexaSigns** (`logo-texasigns.webp`) — *6 Years*
   - **ASAP Signs** (`logo-asap.webp`) — *Partner Shop*
   - **Apex Signs & Print** (`logo-apex.webp`) — *Partner Shop*
4. **Target Audience & SEO:** Target **U.S. sign companies and U.S. clients** (remote/contract sign & permit designer working across EST · CST · PST). Keep availability badge as `Available for Remote Roles`. Skip testimonials unless explicitly requested.
5. **Portfolio Artwork Integrity (CRITICAL):**
   - **NEVER** apply gold, monochrome, or dark-blueprint color filters to portfolio projects (`Chevron`, `Vape Valley`, `Maldo's`, wraps, logo folio, etc.). Keep every project in its **100% original colors**.
   - **NEVER** remove backgrounds from vehicle wraps, CAD drawings, or Logo Folio. Present white-background sheets cleanly inside `.is-paper-frame` mats.
   - **Sliders ONLY for Night Views:** Only use interactive `DAY ⇄ NIGHT` drag sliders on projects that have a real Night View (`Mexquite`, `287 Kwik Stop`, `Flow Ink`, `Rush Hour Pylon`, `D&M Tax / Corina's`). Do **not** add sliders to drawings or projects without a Night View.
   - **287 Kwik Stop Alignment:** Keep the illuminated `287 KWIK STOP` canopy sign vertically centered (`is-canopy-center` / `is-canopy-thumb`).
6. **Layout & UI Standards:**
   - **Brand Palette:** Deep Graphite (`#101216`), Crisp White (`#FFFFFF`), Neon Amber-Gold (`#E8A849`).
   - **Navbar:** Serif wordmark `Gullraiz K.` (`Playfair Display`, golden italic `K.`), centered glass nav capsule (`Work`, `About`, `Capabilities`, `Experience`, `Contact`), and right-side **`Download Portfolio ↓`** CTA button (Google Drive direct-download link).
   - **Hero:** Headline *"Designing Signs & Brands That **Command** Attention"* (`Command` in shimmering neon-gold italic serif) + transparent rim-lit portrait (`assets/gullraiz-portrait.webp`) + `Start a Project →` CTA with sharp orbiting gold rim (no blurred rotating shadow behind it).
   - **Work Gallery:** Keep the **3-column desktop grid** (`repeat(3, 1fr)`), 2-column tablet, 1-column mobile to keep total page scroll length compact.
   - **Visual-First, Minimal Text:** Keep copy ultra-concise across all sections. Prefer visual diagrams, animated SVG power circuits, radial gauges, bar meters, and mechanical slot-machine odometer numbers (`[data-odometer]`).
   - **Sticky Floating Dock:** Keep the fixed bottom-right dock (`Contact Me` + `Go to Top ↑` + `Go to Bottom ↓`) visible throughout scroll.
   - **Footer Credit:** Keep `© 2027 GULLRAIZ K.` and `Made with ❤️ by Glensites`, where **`Glensites`** uses the animated brand gradient matching `glensites.com` (`#4f7bff` → `#7c9dff` → `#ff6a3d`).
7. **60+ FPS Zero-Lag Performance Contract:**
   - Use the **OS hardware SVG cursor** (`cursor: url(...)` gold diamond) — never re-add JS DOM lag rings or cursor glare overlays.
   - Keep `Three.js` background (`#globalThreeCanvas`) sparse and GPU-friendly (no `mix-blend-mode: screen`).
   - Do **not** add `backdrop-filter` to repeating grid cards or run idle `conic-gradient` border animations when cards are not hovered.
   - Keep `loading="eager"` on gallery thumbnails so scrolling never flashes blank boxes.

---

## Repository Structure

```text
├── index.html                        # Main single-page portfolio & Case Study Modal (#caseModal)
├── styles.css                        # Complete design system, 60fps animations, responsive rules
├── app.js                            # Three.js aura waves, odometers, drag sliders, filters, modal, clocks
├── resume-dark.html                  # Source HTML for the matching Dark-Edition Resume PDF
├── README.md                         # This context & rules guide for humans and AI agents
└── assets/
    ├── gullraiz-portrait.webp/.png   # Transparent rim-lit hero portrait
    ├── Gullraiz-Khan-Resume-Dark.pdf # Generated dark-theme 1-page resume (contact@gullraiz.com)
    ├── og-cover.jpg                  # 1200x630 Open Graph preview image
    ├── favicon.svg                   # Brand favicon
    ├── three.min.js                  # Local Three.js r160 bundle
    ├── logos/                        # Monochrome gold official U.S. sign shop logos
    └── work/                         # 4K-extracted original-color WebP portfolio visuals
```

---

## Common Maintenance Tasks

### 1. Update the Google Drive `Download Portfolio` Link
In `index.html`, search for `YOUR_GOOGLE_DRIVE_FILE_ID` (2 places: desktop navbar + mobile drawer) and replace it with the Google Drive file ID so clicking downloads automatically:
```text
https://drive.google.com/uc?export=download&id=YOUR_FILE_ID
```

### 2. Add or Edit a Portfolio Project
1. Add optimized `.webp` image(s) in `assets/work/` (original colors, no background removal).
2. Add or edit the card inside `#workGrid` in `index.html` with a matching `data-open-case="projectKey"`.
3. Add or edit the corresponding entry in `CASE_STUDIES` and `CASE_ORDER` inside `app.js`. Use `mode: 'compare'` **only** if the project has a Day/Night pair; otherwise use `mode: 'single'` (with `paper: true` for white-background drawings/wraps/logos).

### 3. Rebuild the Dark-Edition Resume PDF
Edit `resume-dark.html`, then print to PDF via headless Edge/Chrome:
```powershell
& "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --headless --disable-gpu --print-to-pdf="assets\Gullraiz-Khan-Resume-Dark.pdf" --no-pdf-header-footer "file:///$PWD/resume-dark.html"
```

### 4. Local Preview
```powershell
python -m http.server 8765 --bind 127.0.0.1
```
Open `http://127.0.0.1:8765` and hard-refresh (`Ctrl + F5`).
