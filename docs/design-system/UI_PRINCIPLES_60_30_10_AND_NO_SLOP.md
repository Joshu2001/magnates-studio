# Regaarder Motion — UI Principles: 60–30–10, No-Slop & Reusable Assets

This is a **mandatory** design and engineering rule file for Regaarder Motion / Regaarder Studio.
Consult it alongside:
- `docs/design-system/COLOR_SYSTEM_60_30_10.md`
- `docs/design-system/FLAT_VS_CONTAINER_GUIDELINES.md`
- `docs/design-system/TOOLBAR_GUIDELINES.md`
- `docs/design-system/INSPECTOR_GUIDELINES.md`

---

## 1. The 60–30–10 Color Rule

Keep the interface calm, legible, and high-contrast. Never spread brand purple across every button, card, slider, border, and badge.

| Share | Role | Tokens / Examples |
|---|---|---|
| **60%** | Dominant Neutral (surfaces & canvas) | `#0A0A12` canvas, `#0B0C11` backdrop, `#0E0D15` / `#13131B` sidebars & panels |
| **30%** | Secondary Neutral (structure, cards, utility states) | `#14131C` / `#19191d` cards & inputs, `#171620` rest buttons, `#201E2B` / `#262332` hairlines & borders, `#EAE7F2` / `#111018` active neutral chips, `#CFCAD9`–`#FFFFFF` utility sliders |
| **10%** | Primary Accent (brand purple — sparingly) | `#3C2651` / `#532F6D` primary CTA or single active mode pill, `#9668DB` active focus ring or selected timeline clip border |

**Strict checks:**
- **One primary purple CTA per view.**
- **Mutually exclusive mode switches** (`Storyboard | Timeline`, `Video | 3D`): only **one** pill may be active purple at any moment.
- **Utility sliders stay neutral/white** (e.g., timeline zoom slider `#FFFFFF` track & thumb over `#3A3848`).
- **Secondary popovers & drawers stay monochrome** unless the user explicitly asks for color.

---

## 2. The No-Slop Rule

Do **not** invent unrequested visual noise, extra colors, cramped layouts, or decorative chrome.

**Never add unless explicitly demanded:**
- Extra accent colors (cyan, neon blue, bright gradients, glowing boxes, rainbow tags).
- Unrequested badges, shortcut keycaps (e.g., `Ctrl K`), pulsing dots, status pills, or marketing subtext.
- Heavy 1px borders/hairlines around every button, icon, or nested box (prefer clean fill separation and generous padding).
- Cramped rows, stacked duplicate toolbars, or excessive nesting inside inspectors/modals.
- Generic unstyled browser defaults (`<select>`, raw HTML checkboxes, default range sliders).

**Always favor:**
- Calm spacing and clear vertical breathing room.
- Single-row toolbars where controls align on one clean horizontal baseline.
- Crisp vector SVG icons matching the existing stroke weight (`1.6–1.8`, `fill: none`, rounded caps/joins).
- Removing redundancy over adding another control.

---

## 3. The Reusable Assets & Components Rule

**Default rule:** Always reuse existing Regaarder Motion UI patterns, components, primitives, modals, and assets instead of building a brand-new interface.

1. **Search bars, modals, toolbars, dropdowns, sliders, and cards:**
   - Reuse the exact existing component and styles (e.g., `#home-templates-discovery .rm-library-search` for search bars, `window.openCutoutTraceEditor()` for cutout editing, `window.RegaarderContextualToolbar` for floating object toolbars, `window.RgInspectorUI` for inspector controls).
   - Never ship a second duplicate editor/studio when a canonical one already exists (e.g., no duplicate Manual Cutout Studio inside Assets Workbench).
2. **Only build a new/custom UI when:**
   - The user **explicitly** supplies a reference UI and asks to replicate it **and** it looks distinctly different from existing Regaarder UI patterns.
3. **When unsure, ask first:**
   - If you are uncertain whether to reuse an existing component/asset or create a new one, **stop and ask the user concisely** before inventing new UI.

---

## 4. Quick Pre-Ship Checklist

Before committing any UI change, verify:
- [ ] Follows **60–30–10** (no accent fatigue, one primary purple CTA, neutral utility sliders).
- [ ] Passes **No-Slop** (no unrequested colors, badges, shortcut hints, hairlines, or cramped layouts).
- [ ] **Reuses** existing components/assets/modals (no duplicate editors or invented search bars).
- [ ] Follows **Flat vs. Container** (`docs/design-system/FLAT_VS_CONTAINER_GUIDELINES.md`: borderless for simple single-column lists, matte `12px` card for multi-part inspectors, inactive rail dimmed, one active tab fill).
- [ ] If anything was ambiguous or deviated from existing patterns, the user approved it first.
