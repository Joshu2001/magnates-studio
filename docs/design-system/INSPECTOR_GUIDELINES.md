# Regaarder Studio — Contextual Inspector Design System (`INSPECTOR_GUIDELINES.md`)

> Living guide for all right-hand inspector controls across Regaarder Studio templates.
> Update this document whenever a new shared primitive or stylistic standard is introduced in [`rg-inspector-primitives.js`](../../magnates-studio/public/js/rg-inspector-primitives.js).

## 1. Visual Tokens & Surfaces
- **Inspector surface / card:** `#1C1B23` (resting), `#202027` (elevated/dropdown menu), `#1B1921` (segmented tray)
- **Active / selected surface:** `#281C3D` (cards/tiles), `#35234E` (segmented pills)
- **Accent / selection border:** `#9863E5` / `#9472BD`
- **Neutral border:** `#36333F` | **Divider:** `#262430`
- **Primary text:** `#EDEBF2` / `#E2DEE9` | **Secondary text:** `#AEABB8`

## 2. Standard Inspector Hierarchy & Target-First, Single-Control Architecture
- **Replaceable Top / Central Bottom Ordering:** Place replaceable/editable items at the top of `Content` (`Import asset`, `Text & captions` part editor, `Foreground`/`Layer` asset pickers) and central/global scene settings below (`Style / Theme`, `Layout`, `Motion`, `Look`, `Effects`).
- **Target-First, Single-Control Rule (Universal Extrapolation):** Whenever a template exposes multiple items of the same kind (multiple texts, multiple colors, multiple layers/cutouts/speakers/sheets, multiple motion targets, or multiple effects/overlays), **never** repeat the same controls N times. Always follow the 2-step flow: **(1) Pick the Target first at the top** → **(2) Edit all properties of that target in one shared control block below**:
  - **Multiple Texts (`UI.textPartEditor`):** 1 **Text target** selector (`Topic pill` | `Caption` | `Headline` | `Speaker 1 label` | `Speaker 2 label` | `Show name`) → below it, 1 text box, 1 color picker, and 1 font/size/style footer for whichever text is selected.
  - **Multiple Colors (`UI.colorTargetPicker`):** 1 **Color target** selector (`Text` | `Highlight` | `Waveform` | `Inactive tint` | `Background` | `Accent` | `Paper`) → 1 circular swatch/picker below it.
  - **Multiple Layers / Cutouts / Speakers / Sheets:** 1 **Layer / Subject** selector (`Foreground` | `Background` | `Speaker 1` | `Speaker 2` | `Sheet #1..#6`) → 1 media preview, 1 `Editing property` group (`Position & Size` | `Depth & Stacking` | `Appearance` | `All`) with `14px` `.rg-slider-stack`, and 1 volume/mute/opacity control for that layer.
  - **Multiple Motions / Entry & Exit / Interpolation (`UI.universalMotionSection`):** 1 **Motion target** selector (`All layers` | `Text` | `Foreground` | `Background` | `Speaker`) → 1 Entry, Exit, Duration, and Interpolation curve block for that target.
  - **Multiple Effects / Overlays:** 1 **Element** selector (`Clock 1..6`, `Grid`, `Vignette`, `Glow`) → 1 set of intensity, color, and timing sliders for that element.

1. **Stage Mode Row (`UI.modeBar`):** `Video | 3D` segmented toggle synced with `window.syncUniversal3DStageMode`.
2. **Primary Section (`Paper & Motion` / `Scene & Motion`):**
   - `Paper display` 3-tile tray (`Full scene` | `Black` | `Paper only`) via `UI.paperDisplayTray`.
   - `Copy paper overlay` action button via `UI.copyOverlayBtn`.
   - `Foreground paper` rich dropdown (`52px` row height, inline SVG miniature + title + subtitle + chevron-down `⌄`) via `UI.richDropdown`.
   - Standalone format / geometry selector (`UI.richDropdown` with aspect/geometry SVG icon + chevron-down, or `UI.sel` with built-in chevron). Never place two cramped `<select>` controls side-by-side without chevrons.
   - Motion selector (`UI.richDropdown`) + animated schematic preview (`UI.motionPreviewCard`) + `Motion timing` sliders.
3. **Visual Sheet Dropdown (`UI.visualSheetDropdown`) & Tile Grids (`UI.visualTileGrid`):**
   - For multi-sheet/layer selectors (`Clipping sheet` `#1`–`#6`), use `UI.visualSheetDropdown`: a prominent `58px` visual card button with the active SVG schematic + label + subtle chevron-down (`⌄`), opening a `2`-column `.rg-visual-tile-grid` menu.
   - Use `UI.visualTileGrid` inline for compact 2×2 action tiles (`Depth & position`).
4. **Theme Preset Dropdown + Live Preview (`UI.themeDropdownWithPreview`):**
   - Never use 6-button cramped preset grids. Use a `richDropdown` (color swatch thumbnail + preset name + chevron-down) paired with a live animated broadsheet/card preview below.
   - Include an **`Apply theme to all sheets`** toggle checkbox (checked by default; when unchecked, applies only to the active sheet) and a **`+ Save custom preset`** button persisting user palettes to `localStorage` (`rg_custom_paper_themes`).
5. **Single-Circle Color Target Picker (`UI.colorTargetPicker`):**
   - Never cram 3–4 separate wide color pills into one row (causes right-edge clipping) or truncate target names (`P... T... A... H...`).
   - Top row: prominent `40px` circular color swatch with `#9863E5` ring + active target title + hex readout; clicking opens the project's custom `.rg-cp-panel` HSV color picker inline (never the generic OS `<input type="color">` dialog).
   - Bottom row (directly below): full-width `2`-column target selector (`Paper` | `Text` / `Accent` | `Highlight`) with color dots and full untruncated labels.

## 3. Dropdown & SVG Rules
- Every dropdown (`UI.sel`, `UI.richDropdown`, `UI.themeDropdownWithPreview`) **must** display a right-aligned chevron-down (`⌄`) and a leading SVG or swatch thumbnail.
- `UI.richDropdown` detects inline `<svg>` / HTML `thumb` strings (starting with `<`) and renders them directly inside an inline-flex wrapper instead of `<img src="...">` so thumbnails never break.

## 4. Slider Spacing & Readout Standard (All Templates)
- Every slider control **must** use `UI.range(...)` (or `.ts-uni-slider` paired with a `.ts-uni-num` boxed numeric pill) with `8px` vertical gap between label+pill and track.
- Every slider group / section body **must** use `14px` vertical gap (`.rg-slider-stack` / `.rg-section-body` / `.rm-task-body`) matching Deal Term Sheet Signing.

## 5. Focused Multi-Part Text Editor (`UI.textPartEditor`)
- Whenever a template has 3+ editable text fields (e.g., masthead, kicker, headline, highlighted phrase, subhead, byline, date, exhibit), **never** dump all inputs simultaneously.
- Use `UI.textPartEditor` + `UI.wireTextPartEditor`:
  1. Part selector dropdown (`UI.richDropdown` with chevron-down + text icon) + `+ Add part` action.
  2. Context hint/tooltip bar describing the selected part.
  3. Single spacious `<textarea>` for editing that part.
  4. Inline styling footer inside the card with:
     - Row 1: full-width concise font dropdown (no long parentheticals that overflow under the chevron).
     - Row 2: equal-height (`34px`) Color button (triggers a hidden `<input type="color">` so global color-row enhancers do not double-wrap it) aligned horizontally with the Size input (`.rg-size-num`, spinner arrows hidden, `50px` centered).
## 6. Scene Media & Depth Toolbar Standard
- **Scene Media (`regaarder-shell.js`):** Replace multi-card `Scene media` stacks with the Deal Term Sheet layout: Foreground `UI.richDropdown`, Background `UI.richDropdown`, `Layer motion` `UI.richDropdown` + `UI.motionPreviewCard` + `Motion timing` (`14px` spaced `UI.range`), `Apply motion to all layers` `.ts-uni-switch`, and granular `Shadow`, `Glimmer`, and `Brightness` `UI.range` controls.
- **Layer/Media Dropdown Actions & Import Asset Modal:** Every dropdown that selects layers, sheets, screens, or images must include a **`+ Add Layer`** or **`+ Add Image`** action item (`addAction` in `UI.richDropdown`) at the bottom of the menu, paired with a dark `#1C1B23` **`Import asset`** button (`UI.importAssetBtn`) placed directly below the `Video | 3D` mode bar. Clicking `Import asset` opens the **Imported Assets Modal** (`UI.openImportedAssetsModal`) listing `This template` assets first, followed by `All imported assets` across the studio. Redundant inline `Change media`, `Replace`, and `Choose File` rows are suppressed globally in `regaarder-shell.js`.
- **Grouped Layer Property Selector:** When a layer exposes 5+ transform/appearance sliders (e.g., X, Y, Height, Width, Depth, Stacking order, Opacity, Blur, Brightness), group them under an **`Editing property`** selector (`Position & Size` | `Depth & Stacking` | `Appearance` | `All properties`) inside a `14px` `.rg-slider-stack` instead of dumping all sliders in a cramped list.
- **Universal Entry, Exit & Motion Interpolation (`UI.universalMotionSection`):** Every template's `Motion` category includes a standardized `Entry, Exit & Interpolation` section with Entry/Exit mode (`None` | `Entry` | `Exit` | `Both`), per-layer target dropdown (`All layers`, `Text & titles`, `Foreground`, `Background`, or template layers), Entry/Exit animation & duration, and Motion Interpolation curve + target layer dropdown.
- **Depth Toolbar (`regaarder-depth-view.js`):** The `Depth` toolbar button must remain available for every template via universal stage-layer fallback when no custom adapter is registered.
