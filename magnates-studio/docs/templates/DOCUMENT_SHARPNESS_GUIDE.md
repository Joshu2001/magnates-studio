# Crisp Document & Filing Text Rendering Guide

Use this runbook whenever a financial document, SEC filing, receipt, contract, or dense text template looks **fuzzy or aliased** ("not out-of-focus blurry, but hard to read even in fullscreen").

---

## 1. Common Root Causes

1. **Downsampled raster screenshots instead of live DOM/vector text**
   - Example: The Balance Sheet template (`data-b-source="filing"`) previously hid its HTML table and rendered a `1788 × 1659 px` WebP screenshot (`apple-2024-framed.webp`) squeezed into a `~616 px` inner container (~3:1 downsampling).
   - Compressing thin dark text into lossy WebP and then downscaling it ~3× breaks up thin glyph strokes and creates jagged, low-contrast fuzziness.
2. **GPU texture rasterization on flat 2D sheets**
   - Setting `transform-style: preserve-3d`, `perspective: 1400px`, `will-change: transform`, or `transform: translateZ(0)` on containers that are scaled via `transform: scale(...)` promotes the document into a cached GPU bitmap layer that gets bilinearly resampled.
   - Adding `image-rendering: -webkit-optimize-contrast` or `mix-blend-mode: multiply` on plain white paper amplifies compression artifacts and softens subpixel glyph edges.
3. **Over-cramped line height & washed-out ink**
   - Packing ~40 dense rows into `<580 px` height at `7–9 px` effective text height with mid-grey ink makes digits hard to scan even at 100% fullscreen.

---

## 2. How to Fix It

1. **Replace raster document images with native HTML/CSS text**
   - Build semantic HTML rows (`display: grid`, `font-variant-numeric: tabular-nums`) with sharp primary ink (`#0b0f19`), clear sub-pixel sans-serif typography (`Inter`, `-apple-system`, `Segoe UI`), subtle alternating row tinting (`rgba(15, 23, 42, 0.038)`), and crisp `1px` / double-ruled total borders.
   - Keep `mix-blend-mode: multiply` strictly on highlight markers (`.b-branch-marker`), never on the document text layer itself.
2. **Flatten compositor layers when 3D tilt is inactive**
   - On flat editorial layouts (such as `.tpl-balance.b-editorial-layout`), disable unnecessary 3D/GPU bitmap promotion:
     ```css
     perspective: none;
     transform-style: flat;
     will-change: auto;
     image-rendering: auto;
     ```
   - Avoid `transform: translateZ(0)` on `.b-sheet-asset` when no 3D rotation is applied.
3. **Anchor callouts & highlights to live DOM rows**
   - Tag key total rows (e.g., `data-b-row="assets"`, `data-b-row="liab"`, `data-b-row="equity"`) and measure `getBoundingClientRect()` dynamically in `step()` so leader lines and highlight bars stay aligned at any zoom or viewport size (while still honoring explicit user `y` overrides).
4. **Give the sheet breathing room**
   - Widen the document column slightly where layout allows (e.g. `left: 52px; width: 676px;` while keeping callout cards at `805px`) and keep padding comfortable (`15px 22px`).

---

## 3. Reference Implementation

- **Commit:** `9ad4ec7` (`Render 10-K Balance Sheet filing as crisp native HTML text`)
- **Files:**
  - `magnates-studio/public/js/balance-sheet-layout.js` (`filingMarkup()`, `prepare()`, `step()`)
  - `magnates-studio/public/css/style.css` (`.tpl-balance.b-editorial-layout`, `.b-filing-doc`)
  - `magnates-studio/public/index.html` (cache-busted `?v=` tags)

## 4. Verification Checklist

- Run `node --check` on modified `.js` files.
- Verify `index.html` references bumped `?v=` query strings for both `.css` and `.js`.
- Confirm live HTTP responses from `http://localhost:3456/` serve the updated `.b-filing-doc` markup/styles and no longer request the old raster document image.
