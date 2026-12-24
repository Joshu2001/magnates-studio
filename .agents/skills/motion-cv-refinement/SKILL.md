---
name: motion-cv-refinement
description: >-
  Use this skill whenever matching, refining, or auditing a 2.5D/3D canvas motion template against
  a reference video clip, diagnosing visual seams/clipping/timing mismatches with OpenCV and
  quadrant comparison sheets, or wiring Regaarder Studio Video|3D mode sync and tap-selectable
  kinetic layers (captureImpactLayer).
---

# Motion CV Refinement & Studio Integration Skill

## When to Use
- Replicating or refining camera motion, transitions, wipes, or text write-ons against a reference video clip.
- Diagnosing user-reported visual glitches (faint overlay seams, hard clip edges, smudged side layers, out-of-sync timing).
- Wiring a canvas template into Regaarder Studio's universal `Video | 3D` toggle or `RegaarderContextualToolbar` selection system.

## Step-by-Step Workflow

### 1. Extract & Inspect the Exact Reference Clip
- Verify the **exact** video filename explicitly (do not blindly pick `glob(...)[0]` when multiple videos share a keyword).
- Extract a dense frame set (e.g. `5–6 fps`, `480×270` JPEG `q=4` to save disk space) into `<artifact_dir>/scratch/` covering the **entire** sequence.
- Build a contact sheet and inspect it visually before writing any motion code.

### 2. Measure Motion Numerically with OpenCV
Never guess whether a move is a slide, zoom, or 3D tilt:
- **Landscape / pullback shots:** Mask out moving sky/text, run ORB + `cv2.findHomography(..., RANSAC)`. Inspect `scale(t)`, `dx(t)`, `dy(t)`, `rot(t)`, and keystone ratio `topW/botW` (use `>= 40` inliers as trust threshold).
- **Wipes / occluders:** Track dark column centroids (`col_mean < threshold`) across frames to get exact left/right X-span and width.
- **Subject holds:** Track `estimateAffinePartial2D` inside the subject mask for subtle whip-pan settle and push-in scale.
- Fit smooth **PCHIP** (`evalPchip`) keyframes directly from the measured data.

### 3. Render Cleanly on HTML5 Canvas
- **3D tilt:** If `topW/botW` varies meaningfully (`> 1%`), render with a horizontal strip perspective helper (`drawTiltedPlane`, overlapping strips `0.7–0.8px` vertically to prevent hairline gaps).
- **Zero overlay seams:** Every gradient overlay inside a partial `fillRect` must fade cleanly to alpha `0` at its cutoff edge (prefer filling `0..h` ending at `rgba(..., 0)`).
- **Feathered wipes:** Flip/center wide cutout assets onto an offscreen scratch canvas and apply a horizontal `destination-in` alpha feather on both edges rather than a hard `ctx.rect` clip.
- **Whip-pan transitions:** Add a feathered translucent mist band centered on the join between outgoing and incoming scenes.
- **Ground anchoring:** When a pullback scales below `1.00×`, keep the bottom edge anchored (`h * 1.03 - drawH`) so pulling back opens more sky instead of pushing the subject upward.

### 4. Run Honest 4-Panel Quadrant Audits
- Keep the discriminator formula **unchanged** across iterations (`0.35 * Col + 0.35 * Lum + 0.30 * SSIM` + mean `Q-Loss`).
- Render `REF | OURS (4×4/12×8/24×16 grid) | 50/50 OVERLAP | DIFF HEATMAP` across the **full** timeline in headless Chrome.
- Visually inspect the generated sheet via `read_file` after every meaningful edit.
- Report exact scores honestly; note when distinct source assets cap pixel SSIM separately from motion accuracy.

### 5. Wire Regaarder Studio UX Properly
- **Follow design system rules:** Consult `docs/design-system/TOOLBAR_GUIDELINES.md` and `docs/design-system/UI_PRINCIPLES_60_30_10_AND_NO_SLOP.md`.
- **Selectable kinetic layers:** Reuse the existing `captureImpactLayer` / `impactLayers` pipeline in `motion-template-effects.js` (never build duplicate floating toolbars). Emit human-readable labels (`Year (1810)`, `1810 Farmhouse`, `Young Boy Portrait`) with no `Z=...` engineering strings.
- **Bidirectional `Video | 3D` sync:** Whenever a preset changes render mode, call `window.syncUniversal3DStageMode(want3D)` and keep `#rm-uni-mode-vid` / `#rm-uni-mode-3d`, top-bar pills, and preset dropdowns synced in both directions.
- **Cache-bust:** Always increment `?v=N` in `magnates-studio/public/index.html` after editing a template script.

### 6. Windows & Cleanup Hygiene
- PowerShell 5.1: use `;` and check `$LASTEXITCODE` (never `&&`/`||`). Wrap inline Python in `@' ... '@`.
- Include `<meta charset="utf-8">` in temp HTML test harnesses.
- Always wrap headless Chrome cleanup (`shutil.rmtree(UD, ignore_errors=True)`) in `try/finally`, delete temporary `cur_*.png` captures, and remove extracted video frame folders once the audit sheet is saved.
- Run `node --check` on every edited JS file before committing.
- Commit and push **only** scoped files to the active feature branch (never `main`).
