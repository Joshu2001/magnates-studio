# Regaarder Motion — Flat vs. Container & Workspace UX Rules

This guide complements `UI_PRINCIPLES_60_30_10_AND_NO_SLOP.md` and `COLOR_SYSTEM_60_30_10.md`.
Consult it before designing any left-rail drawer, floating panel, list, control group, or interactive editor surface.

---

## 1. Flat (Borderless) vs. Container Card

Use **grouping density** and **background legibility** to decide — never add a box by default.

| Use **Flat / Borderless** | Use a **Container Card (Floating Panel)** |
|---|---|
| Single-column, low visual density lists or quick pickers (e.g., **Resize & Format** aspect ratios `16:9`, `4:3`, `1:1`, `9:16`). | Complex, **multi-part inspectors** with tightly related parameters (dropdowns, sliders, tabs, toggles, eye buttons, footer actions — e.g., **Scene layers** with `Layers \| Animations`). |
| Edge-to-edge navigation or chat/history lists. | Controls floating over **dynamic/moving video or bright media** that require a calm matte surface for contrast. |
| **Treatment:** No outer card box, no `1px` hairlines around options, no glowing active dots. Separate states with pure fill brightness (`active` brighter translucent pill, `inactive` dimmer fill) and bolder white icons. | **Treatment:** Crisp squarish corners (`border-radius: 12px`), dark matte vertical falloff (`#17171F → #141519`), whisper hairline (`1px solid rgba(255,255,255,0.09)`), and grounded shadow. Stretch vertically (`top: 18px; bottom: 18px`) when holding scrollable stacks or multi-card editors. |

### Anti-Box-Fatigue Rule
- **Max nesting depth:** `Outer container → Sub-card → bare controls`. Never wrap every button, chip, or slider in its own bordered rectangle.
- **Keep one visual language per drawer:** Inside a multi-card tab (e.g., `Animations`), use clean separated sub-cards (`CAMERA MOTION`, `MOTION CONTROLS`) with calm uppercase micro-labels and subtle borders (`rgba(255,255,255,0.075)`).

---

## 2. Equal-Weight Primary Features

- **Never demote a core feature to a cramped footer.** In a 3D motion/video editor, **Motion / Animations** is a primary workflow — give it its own **full-height tab** (`Layers | Animations`) or a dedicated horizontal timeline bar, never a tiny pill row squeezed under the layer stack.
- **Zero duplication:** If an item already lives in `Layers` (e.g., `Paparazzi flash`, `Anamorphic beam`), do not duplicate it as a chip inside the same view.
- **Transitions belong between scenes** (on the Storyboard/Timeline seam or in the Templates/Transitions library switcher), not inside `Scene layers`.

---

## 3. Focus, Muting & Active State Clarity

- **Inactive rail dimming:** Whenever a left-rail drawer is open, dim inactive rail icons (`opacity: 0.38`, brightening to `0.92` on hover) so the active tool reads instantly.
- **Mutually exclusive tabs & segmented pills:** Only **one** item may have a filled pill (`Layers | Animations`, `Follow scene | Hold still`, `Fit | Fill`). Inactive items stay completely transparent with no border or encirclement.
- **One primary purple CTA per view:** Keep `Export` as the main purple action button. Secondary panel CTAs (e.g., `Customize curves & speed`) stay calm matte neutral (`rgba(46,46,54,0.92)`).
- **Scoped controls:** Per-layer controls (Blend Mode, Tint Color, Intensity, Opacity, Lock) must clearly display **which layer** they affect and remain dimmed/disabled when no layer is selected — never look global or silently target the first layer.

---

## 4. Icons & Rail Proportions

- **1-second recognizability test:** Every icon must communicate its job immediately using universal metaphors (Sliders = Edit/Inspector, Layout Template = Templates, Wand = Filters & Looks, Layers = Scene Layers, Aspect Frame = Resize, Note = Audio). Avoid abstract/mascot icons and avoid wrapping unrelated rail icons in identical outer boxes.
- **Rail proportions:** `74px` rail width, `46×46px` circular buttons, unified **`24×24px`** SVG icons, **`stroke-width: 1.8`**, rounded caps/joins.
- **No duplicate destinations:** Every icon on the left rail must open a distinct surface (e.g., Wand opens **Filters & Looks**, not the right-hand Inspector).

---

## 5. Motion Controls, Dropdowns & Sliders

- **Priority hierarchy (lowest → highest):**
  1. **Scene Motion Preset** *(baseline camera/whole-scene motion)*
  2. **Per-Layer Override** *(`Follow scene` vs. `Hold still` — wins over preset)*
  3. **Master `On / Off` Toggle** *(turns global preset off cleanly)*
- **Reuse real template controls:** Mirror live inputs from `[data-pane="motion"]` and engine IDs two-way instead of creating fake placeholders. Never bind a Motion Preset dropdown to a layer filter like `All layers`.
- **No raw native `<select>` elements:** Use custom dark frosted menus (`.rg-an-dd-menu`) with a single rotating chevron.
- **Slider readability & feel:** Align `Label (left) | Wide purple slider (middle) | Value (right)`. Provide:
  - Hover tooltip revealing the full text for any truncated label.
  - Live floating numeric bubble directly above the thumb while hovering/dragging.
  - Generous hitbox (`22px` tall wrapper) and accurate detected units (`x`, `s`, `%`, `°`).
- **Animated wireframe previews:** Show a subtle looping CSS motion preview matching the currently selected preset inside the compact horizontal preview row (static when `Scene Motion` is `Off` or `Static Framed`).

---

## 6. Stage Framing, Topbar & Ambient Backdrop

- **Minimal top-left header:** `←` + official `'M'` ribbon logo (`34×16px`) + project title + small down chevron — no redundant brand eyebrow text.
- **Contextual AI prompt bar:** Show `+ Describe your edit` **only** in the focused default Edit view; hide it whenever any left drawer is open.
- **Cinema-monitor stage frame:** Crisp near-square corners (`border-radius: 4px`), subtle `rgba(255,255,255,0.08)` hairline, and layered drop shadow. When a left drawer is open on desktop (`>= 1120px`), tilt gently **toward** the open drawer (`perspective(1100px) rotateY(-10.5deg) rotateX(0.6deg) scale(0.92)`) with `overflow: visible` on the preview column so edges/shadows never clip; keep **100% flat** in default Edit view.
- **Ambient backdrop:** Support both **Live** (dynamic playback blur + color extraction) and calm multi-tone gradient presets (`Night Sky`, `Obsidian`, `Graphite`, `Espresso`, `Slate`) with an optional gentle drift toggle in Settings.

---

## 7. Quick Pre-Ship Checklist

- [ ] Low-density single-column list? → **Flat/borderless** (no card box, no option hairlines).
- [ ] Complex multi-part inspector or over dynamic video? → **Container card** (`12px` radius, matte `#17171F → #141519`, max 2 nesting levels).
- [ ] Primary feature given **full-height equal weight** (not crammed in a footer or duplicated)?
- [ ] Inactive left-rail icons **dimmed** (`0.38`) when a drawer is open, and only **one** active tab/pill filled?
- [ ] Icons pass the **1-second test** (`24px`, `stroke-width: 1.8`, no duplicate rail actions)?
- [ ] Custom dropdowns (zero native `<select>`), full-label tooltips, live slider bubbles, and animated wireframe previews?
- [ ] `+ Describe your edit` hidden when drawers open, and stage tilts **toward** open drawer (`rotateY(-10.5deg)`) without clipping?
