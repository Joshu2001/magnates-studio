# Regaarder Studio — Blur Zones & Elevated 3D Z-Depth Guidelines

Reference implementation: **Cutout Studio** (`magnates-studio/public/css/regaarder-cutout-v2.css`, `magnates-studio/public/js/regaarder-cutout-v2.js`).

Consult this alongside:
- `docs/design-system/UI_PRINCIPLES_60_30_10_AND_NO_SLOP.md`
- `docs/design-system/FLAT_VS_CONTAINER_GUIDELINES.md`
- `docs/design-system/COLOR_SYSTEM_60_30_10.md`

---

## 1. The 5 Blur & Depth Zones

Use frosted translucency **strictly by architectural zone** so surfaces breathe without looking thick, overly frosted, or muddy.

| Zone | Selector Example | Surface Fill | Backdrop Blur | Elevation / Z-Index | When to Use |
|---|---|---|---|---|---|
| **Zone 1 — Studio Backdrop Shell** | `#modal-image-cutout-editor`, `.rg-cutout-workspace` | `#0B0B0F` + subtle grain SVG (`opacity: 0.035`) + wide ambient violet wash (`0.07–0.08` alpha) | **`none`** | Base plane (`z-index: 100040` modal shell) | Full-screen dedicated workspaces. **Never** put heavy `blur()` on the full-viewport modal backdrop — it looks muddy/frosted and wastes GPU. |
| **Zone 2 — Anchored Navigator Bar** | `.rg-cutout-header` | `rgba(14, 14, 20, 0.90)` | `blur(18px)` | Anchored chrome (`z-index: 60`), `border-bottom: 1px solid rgba(255,255,255,0.08)` | Top navigation bars (`← Back to editor`, project title, `Import image`, `Assets`, `×`). Stays stationary during workspace Z-depth shifts. |
| **Zone 3 — Side UI Panels** | `.rg-cutout-sidebar-left`, `.rg-cutout-sidebar-right` | `linear-gradient(180deg, rgba(22, 22, 30, 0.72), rgba(16, 16, 22, 0.80))` | `blur(18px)` | Distinct elevated UI plane (`z-index: 20`, `10px` radius, soft layered drop shadow) | Multi-part floating tool palettes and layer panels (**Cutout Tools**, **Layers**). Lower alpha (`0.72–0.80`) lets ambient texture breathe softly instead of turning into flat opaque walls. |
| **Zone 4 — Floating Stage HUD Pills** | `.rg-cutout-zoom-hud`, `.rg-dg-pill-btn`, `.rg-cs-bottom-pill` | `rgba(20, 20, 28, 0.72–0.74)` | `blur(16px)` | Floating controls (`z-index: 30–42`, `7px` radius) | Lightweight controls hovering directly over open canvas space (`− 42% + Fit`, `Guides`, `Scene 01 · 9.0s | Apply to scene`). |
| **Zone 5 — Inner Sub-Sections & Rows** | `.rg-cs-brush-sec`, `.rg-cutout-slider-block`, `#cutout-brush-settings` | **`transparent`** | **`none`** | Flat inside parent card (hairline top divider only) | Controls *inside* an already-blurred panel (`BRUSH SETTINGS`, sliders, unselected tool rows). **Never** nest a second dark/blurred box inside a blurred panel — it creates muddy "double-frosted" darkness. |

---

## 2. Inversely Coupled 3D Z-Depth Planes

When a dedicated studio has a **tool panel on the left** and an **active workspace on the right** (HUD + Canvas + Bottom Action Pill + Layers), couple their depth **inversely** while leaving the top navigator bar anchored:

1. **Workspace right elevated (`.is-right-elevated`):**
   - Triggered when pointer enters `.rg-cutout-canvas-stage` or `.rg-cutout-sidebar-right`.
   - **Elevates together:** canvas (`translate: 0 -4px 24px`), top HUD pills, bottom Scene/Apply pill (`translate: 0 -2px 14px`), and **Layers** panel (`translate: 0 -3px 16px`).
   - **Inversely recedes:** **Cutout Tools** (`translate: 0 2px -12px; opacity: 0.72;`).
2. **Tools focused (`.is-tools-elevated`):**
   - Triggered when pointer enters `.rg-cutout-sidebar-left`.
   - **Comes forward:** **Cutout Tools** (`translate: 0 -2px 14px; opacity: 1`).
   - **Inversely recedes:** **Layers**, top HUD pills, bottom pill (`opacity: 0.80`), and canvas (`opacity: 0.88`).
3. **Resting / neutral:** All planes sit at `opacity: 1` with slower settle (`0.48–0.55s cubic-bezier(0.22, 1, 0.36, 1)`) vs. quicker focus lift (`0.26s ease-out`).

### Scale-Compensation Rule (`--cs-inv-scale`)
When an engine applies `transform: scale(s)` directly to the canvas wrapper (e.g. `app.js`'s `fitCutoutCanvasZoom()`):
- **Never** overwrite `transform` for Z-depth hover — use the standalone CSS **`translate`** property so zoom and pointer coordinates (`getBoundingClientRect()`) stay 100% accurate.
- Publish `--cs-inv-scale = 1 / s` onto the wrapper and multiply `border-radius`, `box-shadow`, and the `1px` rim highlight by `var(--cs-inv-scale, 1)` so depth cues never shrink into flat hairlines at `38–42%` zoom.

---

## 3. When to Use vs. When NOT to Use

| Use This Blur / Depth Pattern | Do NOT Use This Pattern |
|---|---|
| Full-screen single-purpose editors (**Cutout Studio**) over subtle matte textured backdrops | Simple low-density flat lists (e.g. **Resize** — keep pure fill separation, zero blur/borders) |
| Floating side panels & compact stage HUD pills that sit over empty canvas space | Inner sub-sections (`BRUSH SETTINGS`, slider blocks, list items inside an already-blurred card) |
| Separating an active editing plane from a passive tool palette via subtle inverse depth | Full-viewport modal outer wrappers (`backdrop-filter: blur()` on `100vw × 100vh` backgrounds) |
| Paired with calm `400` weights, soft silver hierarchy (`#CBD5E1` / `#94A3B8` / `#7F889B`), and `60–30–10` colors | Paired with opaque `0.95+` card fills, heavy black drop shadows (`0.72` directly behind small empty boxes), or neon purple borders |

---

## 4. Companion Surface Checklist
- [ ] **Backdrop** has grain/texture + `backdrop-filter: none` (never heavy opaque radial blotches).
- [ ] **Panels** use `rgba(22,22,30,0.72) → rgba(16,16,22,0.80)` + `blur(18px)` (never `0.95+` solid walls).
- [ ] **Pills** use `rgba(20,20,28,0.72–0.74)` + `blur(16px)`.
- [ ] **Inner sections** (`BRUSH SETTINGS`, sliders) are **transparent** with zero box-shadow or nested blur.
- [ ] **Top navigator bar** stays anchored and visually subordinate (`Back to editor` `#7E8596`, project title `#CBD5E1`).
- [ ] **Single primary purple CTA** per view (**Apply to scene** in the bottom pill; **Assets** & **Import image** stay calm neutral utility buttons).
