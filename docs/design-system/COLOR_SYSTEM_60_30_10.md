# Regaarder Studio — 60–30–10 Color System Guide

Use this guide whenever designing, restyling, or auditing modals, popovers, drawers, toolbars, or template inspectors in Regaarder Studio.

## Why 60–30–10?

In dark creative software (Figma, DaVinci Resolve, Linear), putting the brand accent color on every active card, chip, slider, border, and button creates **accent fatigue** — nothing stands out anymore.

Reserving purple strictly for the **10% accent budget** keeps the UI calm, legible, and high-contrast while making the primary call-to-action immediately obvious.

---

## Color Allocation & Exact Tokens

### 60% — Dominant Neutral (Surfaces & Canvas)

| Token | Hex | Usage |
|---|---|---|
| Backdrop | `#0B0C11` | Opaque modal backdrop (zero bleed behind overlays) |
| Canvas | `#0A0A12` | Center stage, editor canvas behind artwork |
| Dialog Surface | `#111018` | Modal shell / main frame |
| Panel / Sidebar / Popover | `#13131B` | Left tool rail, right preview sidebar, popovers, drawers |

### 30% — Secondary Neutral (Structure, Cards, Secondary States)

| Token | Hex | Usage |
|---|---|---|
| Card Surface | `#14131C` | Preview cards, guide shape cards |
| Button Fill (Rest) | `#171620` / `#191823` | Borderless buttons, inactive tool rows, utility pills |
| Button Fill (Hover) | `#222030` / `#242130` | Hover feedback without needing bright borders |
| Soft Hairline Divider | `#201E2B` | Subtle section/header dividers |
| Container Border | `#24212F` / `#262332` | Outer dialog, popovers, preview cards (keep subtle) |
| Active Secondary Card | `#282732` (border `#565466`) | Selected options inside secondary popovers (e.g., active Drafting Guide card) |
| Active Neutral Pill / Chip | `#EAE7F2` (text `#111018`) | Secondary toggles & chips (`Guides`, `Lock`, `Visible`, `Snap: On`, `Import`) |
| Neutral Slider Track | `#2A2835` | Unfilled track on secondary sliders |
| Neutral Slider Fill | `#CFCAD9` → `#EAE7F2` | Secondary popover sliders (`Opacity`, `Angle`, `Rail gap`) |
| Primary Text | `#EFEBF6` / `#F5F3FA` | Headings, active labels, slider values |
| Secondary Text | `#C6C0D2` / `#D4CFE0` | Control labels, inactive button text |
| Muted Text | `#9A95A8` | Hints, disabled states (`opacity: 0.35`) |

### 10% — Primary Accent (Brand Purple — Use Sparingly)

| Token | Hex | Usage |
|---|---|---|
| Primary CTA Fill | `#532F6D` → `#432459` | Single primary action per view (e.g., `Apply to scene`, `Apply to timeline`) |
| Secondary Accent Fill | `#2C1C37` → `#1F152A` | One key smart action (e.g., `Auto cutout`) |
| Active Primary Tool Fill | `#2A1E3B` (border `#6E5296`) | Single active tool in the main rail (e.g., `Eraser`, `Freehand lasso`) |
| Primary Slider Fill | `#8A5CC7` → `#9E70DF` | Main tool sliders (`Brush size`, `Edge softness`, `Brush smoothing`) |
| Zoom Readout | `#B494E0` | Subtle numeric readout inside zoom pill |

### Semantic Status (Rare, Tool Feedback Only)

| Role | Color | Usage |
|---|---|---|
| Keep / Additive | `#4ADE80` | Live Keep brush cursor ring & center dot |
| Erase / Destructive | `#F87171` | Live Eraser cursor ring & center dot |

---

## Decision Rules

1. **One purple primary CTA per view.** Never put two competing bright-purple buttons side by side.
2. **Use fill-only buttons (`border: 1px solid transparent`).** Avoid 1px hairline borders on standard buttons, icon boxes, and chips. Reserve thin `#201E2B`–`#262332` borders for structural dividers and floating containers.
3. **Secondary popovers & drawers stay monochrome.** If a control opens inside a popover (e.g., `Drafting Guides`, `Assets` drawer), use `#282732` (active card), `#EAE7F2` / `#111018` (active toggle chip), and `#CFCAD9` (slider fill) instead of purple.
4. **Sliders match their container.** Main tool-rail sliders use purple fill; popover/utility sliders use neutral gray/white fill. All sliders use a sleek **`3.5px` track** with an **`11px` borderless pure white circular thumb**.
5. **High-contrast active chips (`#EAE7F2` bg, `#111018` text)** are ideal for quick binary toggles (`Guides`, `Lock`, `Visible`, `Snap: On`) when purple would feel noisy.

---

## Reusable CSS Tokens

```css
:root {
  /* 60% Dominant Neutral */
  --rg-60-backdrop: #0B0C11;
  --rg-60-canvas: #0A0A12;
  --rg-60-dialog: #111018;
  --rg-60-panel: #13131B;

  /* 30% Secondary Neutral */
  --rg-30-card: #14131C;
  --rg-30-btn: #171620;
  --rg-30-btn-hover: #242130;
  --rg-30-divider: #201E2B;
  --rg-30-border: #262332;
  --rg-30-card-active: #282732;
  --rg-30-card-active-border: #565466;
  --rg-30-chip-active-bg: #EAE7F2;
  --rg-30-chip-active-fg: #111018;
  --rg-30-slider-track: #2A2835;
  --rg-30-slider-fill: #CFCAD9;
  --rg-30-text-primary: #EFEBF6;
  --rg-30-text-secondary: #C6C0D2;
  --rg-30-text-muted: #9A95A8;

  /* 10% Primary Accent */
  --rg-10-cta-top: #532F6D;
  --rg-10-cta-bot: #432459;
  --rg-10-smart-top: #2C1C37;
  --rg-10-smart-bot: #1F152A;
  --rg-10-tool-active: #2A1E3B;
  --rg-10-tool-active-border: #6E5296;
  --rg-10-slider-start: #8A5CC7;
  --rg-10-slider-end: #9E70DF;
}
```

---

## Reference Implementation

- **Edit cutout modal (`#modal-image-cutout-editor`)**:
  - `magnates-studio/public/css/regaarder-redesign.css` (header, left tool rail, sliders, preview cards, Drafting Guides popover, in-editor Assets drawer)
  - `magnates-studio/public/js/cutout-drafting-guides.js` (Drafting Guides & Assets drawer)
- Companion guides:
  - `docs/design-system/TOOLBAR_GUIDELINES.md`
  - `docs/design-system/INSPECTOR_GUIDELINES.md`
