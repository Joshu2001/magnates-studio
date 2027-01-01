# Regaarder Studio — Engineering & Design System Rules (AGENTS.md)

## Mandatory Design System Consultation

1. **Universal Contextual Toolbar System:**
   - Before creating, modifying, or styling any floating toolbar, stage selection overlay, or direct-manipulation object bar in Regaarder Studio, you **must** consult:
     `docs/design-system/TOOLBAR_GUIDELINES.md`
   - All object toolbars must use the shared `window.RegaarderContextualToolbar` architecture (`Object Identity → Primary Tools → Quick Properties → More Actions`) defined in `/public/js/regaarder-redesign.js` and the `--rg-toolbar-*` tokens in `/public/css/regaarder-redesign.css`.
   - Never introduce template-specific floating toolbars, engineering `Z=...` labels, or persistent green `Done` buttons for standard object selection.

2. **Contextual Inspector Architecture:**
   - All right-hand inspector controls must use the standardized 4-tab hierarchy (`Content`, `Motion`, `Look`, `Effects`) plus the collapsible `Advanced Controls` drawer in `/public/js/regaarder-redesign.js` and `/public/css/regaarder-redesign.css`.

3. **60–30–10, No-Slop & Reusable Assets Rule:**
   - Before designing, restyling, or adding any UI surface, component, color, or modal, you **must** consult:
     `docs/design-system/UI_PRINCIPLES_60_30_10_AND_NO_SLOP.md`
   - Always enforce calm 60–30–10 neutrals, avoid unrequested colors/chrome/cramping (no-slop), and **reuse existing UI components and assets by default** (unless the user explicitly provides a distinct reference UI to replicate; if unsure, ask first).

4. **Flat vs. Container & Workspace UX Rule:**
   - Before designing or modifying any left-rail drawer, floating panel, list, dropdown, slider, or motion control surface, you **must** consult:
     `docs/design-system/FLAT_VS_CONTAINER_GUIDELINES.md`
   - Use **flat/borderless** surfaces (pure fill separation, zero hairlines) for simple low-density single-column lists like **Resize**, and **matte `12px` container cards** (`#17171F → #141519`, max 2 nesting levels) for multi-part inspectors like **Scene layers**.
   - Never demote primary features (like Motion/Animations) to cramped footers, dim inactive left-rail icons (`0.38`) when a drawer is open, never use raw native `<select>` elements, keep `Layers | Animations` / segmented controls strictly single-active, and show `+ Describe your edit` only in the default Edit view.

5. **Blur Zones & Elevated 3D Z-Depth Rule:**
   - Before applying `backdrop-filter: blur(...)`, translucent panel gradients, or interactive Z-depth plane shifts inside full-screen studio modes (like **Cutout Studio**), you **must** consult:
     `docs/design-system/BLUR_AND_DEPTH_GUIDELINES.md`
   - Apply blur strictly by zone (Panels `blur(18px)` at `0.72–0.80` alpha, HUD pills `blur(16px)`, Top bar `blur(18px)`), **never** on the outer `100vw × 100vh` backdrop shell or nested inner sections (`BRUSH SETTINGS`, slider blocks), and keep zoomed canvas depth cues scale-compensated via CSS `translate` + `--cs-inv-scale`.
