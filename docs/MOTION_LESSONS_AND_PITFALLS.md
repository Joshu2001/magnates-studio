# Motion, CV Matching & Studio Integration — Lessons Learned

Companion to [MOTION_CV_QUADRANT_PLAYBOOK.md](./MOTION_CV_QUADRANT_PLAYBOOK.md). Captures the concrete engineering lessons, bugs caught, and reusable patterns learned across **Big Top Quote 2.5D**, **Cloud to Meadow (`v1 → v20`)**, and **Power Meeting 3D**.

---

## 1. Measure Motion Before Guessing Curves
- **Never substitute a flat vertical slide for a scale pullback.** In *Cloud to Meadow* (`1:27.83 → 1:30.50`), eye inspection alone risked modeling the farmhouse as `mix(yHidden, ySettled, t)`. Running 6 fps **OpenCV ORB + RANSAC homography** (`120/120` inliers) proved it was actually a continuous **exponential scale pullback** (`1.82× → 1.46× → 1.00× → 0.921×`) with a **subtle forward/upward 3D keystone tilt** (`topW/botW = 1.040×` on entry) and a **rightward whip pan** (`+1.0% → +11.4%`).
- **Always verify the exact reference video file path.** When using `glob('*Billionaire*.mp4')`, verify the matched filename explicitly — multiple documentary videos in `Downloads/` can match broad globs.
- **Extract the full clip timeline (not just a few keyframes).** Viewing the entire `1:24 → 1:32.5` contact sheet immediately revealed:
  - Pure-black fade-in luminance curve (`1:24.33 → 1:25.33`),
  - That **`1:28.50–1:30.25` DOES have real foreground overhanging oak branches** entering the upper-left and upper-right corners (`TL_cov: 0% → 91%`, `TR_leftX: 0.985w → 0.708w`) — part of the exact same single oak tree that sweeps across at `1:30.33 → 1:31.00`. (Initial low-res contact sheet inspection missed them; only running an explicit upper-corner dark-mask track caught them.)
  - Exact dark-trunk wipe X-span (`0.07w → 0.25w → 0.52w → 0.78w → 0.94w`, width `~0.17w`),
  - Exact Scene B boy whip-pan settle (`dx: -6.7% → +0.9%`) and subtle **`+1.8%` push-in** (not a large zoom jump).

## 2. Canvas 2D Compositing Pitfalls
- **Feather every gradient overlay to alpha `0`.** A gradient that stops at non-zero alpha inside a partial `fillRect(0, 0, w, h * 0.72)` creates a razor-straight horizontal seam across the sky (caught by the user's red line annotation and confirmed by automated row-mean luminance jump checks).
- **Check asset orientation & feather wipe masks.** `oak-tree.webp` has a wide canopy extending left of the trunk. Using it unflipped made the canopy linger over the boy's head at `1:31.00`; hard `ctx.rect` clipping left a visible vertical cut line. **Fix:** flip horizontally onto an offscreen scratch canvas centered on the trunk and apply a soft horizontal `destination-in` alpha gradient on both sides.
- **Anchor ground-line correctly when scaling below `1.00×`.** When `fScale` pulled below `1.00×` (`0.921×`), shifting `farmTopY` by negative `fDy` pushed the farmhouse *up* into the sky instead of opening more sky overhead. Keeping bottom anchored at `h * 1.03 - drawH` (and pushing down only for `fScale > 1.00`) preserved true wide-sky pullback.
- **Clip persistent transition text to the outgoing scene.** Drawing `CONNECTICUT, BETHEL` globally during the wipe overlapped the incoming boy and double-ghosted with Scene A. Render it once and clip strictly to the right (Scene A) side of the moving trunk (`x >= splitX + w * 0.04`).
- **Blend horizontal whip-pan seams.** Two side-by-side translated scenes during a whip pan show a crisp vertical seam even with blur; adding a feathered translucent mist band centered on `w - shift` hides it naturally.
- **Do not over-brighten moody overcast backgrounds.** Brightening `horizon-sky.webp` to `1.22` + adding triple blooms washed out the stormy top ceiling at `1:31.70` (`QLoss = 109`). Checking per-quadrant loss caught it immediately (`62.9 → 66.8`, `QLoss 48.1 → 39.4`).

## 3. Honest Discriminator & Audit Discipline
- **Never weaken or change the scoring formula mid-optimization.** Keep `0.35 * Col + 0.35 * Lum + 0.30 * SSIM` and exact `Q-Loss` identical across versions so regressions and gains are genuinely comparable.
- **Always visually inspect rendered comparison sheets.** Automated metrics miss things like hard vertical clip lines, faint horizontal overlay seams, or a caption sitting on a character's coat.
- **Report real asset gaps honestly.** Distinct cutout assets (e.g., `farmhouse-v2.webp`, `moody-clouds.webp`) cap raw pixel SSIM even when motion curves, timing, and composition match tightly. Report exact scores and distinguish *motion accuracy* from *pixel-texture delta*.

## 4. Regaarder Studio Integration Rules
- **Keep `Scene preset` and universal `Scene mode` (`Video | 3D`) synced both ways.**
  - Updating only `pmRenderMode` leaves `#rm-uni-mode-vid` / `#rm-uni-mode-3d` out of sync.
  - Wire preset changes through `window.syncUniversal3DStageMode(want3D)`, update pill button visuals/`aria-pressed` inside `syncUniversal3DStageMode`, and handle `Video | 3D` clicks in both `regaarder-shell.js` and `app.js`.
- **Use the built-in `captureImpactLayer` contract for canvas selection boxes.**
  - Templates listed in `motion-template-effects.js`'s `impact` allowlist already receive `c.captureImpactLayer` and `c.impactLayers`.
  - Calling `capture({ id, label, x, y, width, height, visible: true, image })` for every visible layer automatically enables the standard selection frame, corner handles, drag/resize, and `window.RegaarderContextualToolbar` Scene Objects switcher — zero duplicate toolbars.
  - Always use human-readable names (`Year (1810)`, `1810 Farmhouse`, `Young Boy Portrait`), never `Z=...` engineering strings.

## 5. Windows / Headless Chrome Operational Hygiene
- **PowerShell 5.1 syntax:** Never use `&&` or `||`; chain with `;` and check `$LASTEXITCODE`. Wrap inline Python in single-quoted here-strings `@' ... '@` to prevent quote mangling.
- **Keep C: drive clean:** Always delete temp Chrome `--user-data-dir` folders inside a `try/finally` block (`shutil.rmtree(UD, ignore_errors=True)`), remove `cur_*.png` after building comparison sheets, and clean extracted frame caches once audited.
- **Charset safety:** Always include `<meta charset="utf-8">` in temporary test HTML files so non-ASCII preset labels (e.g., `→`, `—`) never silently fall back to index `0`.
