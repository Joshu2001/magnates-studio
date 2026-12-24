# 2.5D Motion Reconstruction, Hierarchical Quadrant & Computer Vision Playbook

A reusable engineering guide capturing the workflow, computer-vision tools, math, and hard-won lessons developed while reconstructing **`Big Top Quote 2.5D`** (`magnates-studio/public/js/bigtop-quote.js`) against 720p reference footage (`61.00s → 66.50s` + `0:59–1:01` intro) and adding the **`Ada Lovelace`**, **`Marie Curie`**, and **`Nikola Tesla`** presets.

---

## 1. End-to-End Pipeline

```text
Reference MP4 (dense frames every 0.20s via ffmpeg)
  └─► 1. Cut & Intro Detection (e.g., 0:59–1:01 word burst -> 61.05s crown cut)
  └─► 2. Asset Prep & Alpha Geometry (measure exact rim/bbox fractions in PNG/WebP)
  └─► 3. 3-Tier Hierarchical Quadrant Grid (4×4 coarse, 12×8 mid, 24×16 micro)
  └─► 4. OpenCV Tracking (YCrCb skin-face ROI + Farnebäck dense optical flow)
  └─► 5. Unified C¹ 3D PCHIP Camera Spline (fitted with scipy.optimize.least_squares)
  └─► 6. Relative Timing Coupling (wipe/text coupled to subject pan, not raw time)
  └─► 7. Closed-Loop Film Grade Optimizer (warm headless Chrome + unchanged discriminator)
  └─► 8. Visual Verification (diff heatmaps + trajectory board + presets sheet)
```

---

## 2. The 3-Tier Hierarchical Quadrant Grid (`4×4` / `12×8` / `24×16`)

### Why global metrics aren't enough
Global `SSIM`, `Col`, and `Lum` averages hide *where* and *when* motion drifts (e.g. a premature dark wipe spiking the right column while Barnum is centered, or a shoulder landing 3% too low).

### How the 3 tiers work together
| Tier | Grid | Purpose |
| :--- | :--- | :--- |
| **Coarse** | `4×4` | Per-region L2 loss (`QLoss`) heatmap + overall foreground/background mass balance |
| **Medium** | `12×8` | Head, hat brim, bow tie, shoulder seams, tent crown, and quote text ROI |
| **Micro (thin)** | `24×16` | Dense background & foreground optical-flow vector sampling (`cv2.calcOpticalFlowFarneback`) to expose subtle parallax shifts and camera drift |

### Key Output Metrics
- **`QLoss`:** Mean absolute RGB error across the `4×4` grid (lower is better; `47.31 → 43.06` across iterations).
- **`dX, dY, dW`:** Centroid and horizontal-spread error between `REF` and `OURS` at every `0.20s` frame.
- **`Col` / `Lum` / `SSIM`:** Color mean distance, luminance distribution, and global luminance SSIM.
- **`Wipe`:** Horizontal dark-pixel coverage profile across the right `65%` of the frame (`la[:, 56:] < 55`).
- **`Txt`:** High-contrast edge/gradient energy inside the quote ROI (`x: 0.42–0.96`, `y: 0.18–0.64`) to catch early/late blur-reveal lag immediately.

**Weighted discriminator formula (kept unchanged across optimization):**
```python
overall = 0.25 * col + 0.22 * lum + 0.21 * ssim + 0.17 * wipe + 0.15 * text
```

---

## 3. Clean Computer Vision Tracking (Zero Bleed)

### Problem encountered
Tracking crimson coat pixels (`R > 95, R-G > 42, R-B > 48`) leaked onto the **red circus tent stripes** at `61.05s–61.35s` (when Barnum was still off-screen), pulling the early `REF` X-curve left and corrupting the trajectory fit.

### Solution used
1. **Skin-tone face detector in `YCrCb` space** (strictly upper-mid band `y ∈ [0.14, 0.56]`, masking out quote glow `x > 0.50` after `64.5s`):
   ```python
   ycrcb = cv2.cvtColor(frame_bgr, cv2.COLOR_BGR2YCrCb)
   skin = (y > 75) & (cr >= 136) & (cr <= 166) & (cb >= 88) & (cb <= 126)
   ```
   Eliminated red-tent stripe bleed completely.
2. **Dense Farnebäck Optical Flow** (`cv2.calcOpticalFlowFarneback`) across all 28 consecutive frame pairs (`61.00s → 66.40s`, every `0.20s`):
   - Revealed the true camera velocity profile `flowU(t)` (continuous leftward glide + Gaussian bell whip peaking at `64.40s–64.60s`, exponential tail past `66.40s` — **never zero!**)
   - Revealed the vertical sign-flip `flowV(t)` (gently UP across `62.0s–63.4s`, crossing zero at `63.75s`, dipping DOWN across `64.0s–65.6s`).
3. **Alpha-geometry measurement** before writing any intro zoom math:
   - Measured `bigtop-tent-full.webp` row widths → flags occupy `y = 0.00–0.24`, **red scalloped crown rim starts at `y = 0.248`**.
   - Anchoring `introCrownTop = -0.255 * tentH` fixed the `61.05s` close-up pullback immediately (`QLoss: 68.9 → 51.7`, `+17.3 pts`).

---

## 4. Unified $C^1$ 3D PCHIP Camera Spline

### Why piecewise curves felt abrupt/still
Chaining separate clamped ramps (`introPull` → `heroBreath` → `pan` → `holdGlide`) drops velocity toward **zero** at every junction — producing a robotic *"zoom out → stop → slide"* feel. Adding `Math.sin(...)` breathing oscillation introduced rubbery wobble.

### Exact replacement (`evalPchip`)
Implemented a monotone cubic Hermite (**PCHIP**) spline evaluator in `bigtop-quote.js`:
- $C^1$-continuous, zero overshoot, zero kinks, zero dead zones.
- Fitted in Python with `scipy.optimize.least_squares(..., loss="soft_l1")` and a second-derivative smoothness + minimum-velocity penalty.
- Verified **`||v(t)|| > 0.092` on every frame** (`61.05s → 66.75s`).
- Drives **one unified 2.5D parallax rig** (`sky 0.35×`, `tent 0.70×`, `subject 1.00×`):
  ```js
  const CAM_K   = [0.00, 0.045, 0.11, 0.22, 0.32, 0.38, 0.45, 0.56, 1.00];
  const CAM_PAN = [0.00, 0.004, 0.012, 0.085, 0.165, 0.445, 0.825, 0.960, 1.00];
  const CAM_Y   = [0.00, -0.008, -0.018, -0.032, -0.038, -0.022, -0.002, 0.008, 0.014];
  const CAM_Z   = [1.18, 1.08, 1.00, 0.96, 0.95, 1.08, 1.22, 1.29, 1.33];
  ```

---

## 5. Relative Layer Timing (Pan-Coupled Wipe)

Measuring 3 vertical right-side luminance strips (`wMid`, `wOut`, `wFar`) alongside Barnum's leftward pan (`bPan`) in the 720p MP4 showed:
| Video Time | `bPan` | `wMid` (behind shoulder) | `wOut` | `wFar` (right edge) |
| :--- | ---: | ---: | ---: | ---: |
| `64.00s` | `0.00` | `0.00` | `0.00` | `0.13` |
| `64.20s` | `0.06` | `0.00` | `0.00` | `0.41` |
| `64.40s` | `0.11` | **`0.00`** | `0.84` | `1.00` |
| `64.60s` | **`0.85`** | **`0.96`** | `1.00` | `1.00` |

**Takeaway:** Never schedule a trailing dark wipe on independent raw time `t`. Couple it **directly to the subject's `pan` curve**:
```js
wipeProg = smoother(span(pan, 0.16, 0.88));
```
That single change lifted `64.45s` from **`67.0 → 76.0`** (`SSIM: 37.3% → 61.8%`, `+24.5%`!) and overall discriminator from **`69.8 → 72.1`**.

---

## 6. Closed-Loop Parameter Optimization

To push visual tone & framing without restarting Chrome for every evaluation:
- Ran a **persistent warm headless Chrome HTTP bridge** (`/next_job` ↔ `/result`) rendering 5 frames at `160×90` in `~0.3s` per candidate.
- Performed multi-round **coordinate descent** over 35mm shadow-lift (`fLift`, `fR/G/B`), exposure/contrast/saturation (`bBri`, `bCon`, `bSat`, `tBri`), vignette, framing (`heroX/Scale`, `holdX/Scale`), and quote layout (`qX/Y/Size`) against the **unchanged** discriminator formula.
- **Results:**
  - `v22 → v23`: **`72.1 → 80.3 / 100`** (`+8.2 pts`; `+18.1 pts` vs. `v6` `62.2`)
  - Color match: **`95.1% – 99.1%`** across all 5 beats (`62.0s → 66.5s`)
  - Wipe match: **`90.6% – 90.7%`** at quote frames
  - `SSIM`: **`60.4%` (`64.45s`), `61.2%` (`65.20s`), `68.2%` (`66.50s`)**
- *Honest ceiling note:* Scores above `85%–90%` pixel SSIM require exact pixel-identical source art/fonts rather than independent, user-replaceable cutouts.

---

## 7. Clean Black-Background Portrait Cutout Keying

When creating transparent WebP cutouts (`ada.webp`, `curie.webp`, `tesla.webp`) from pure-black studio renders, a naive brightness threshold punches holes inside dark wool dresses or black suits.

**Reliable recipe:**
```python
max_c = bgr.max(axis=2)
mask_dark = (max_c <= 5).astype(np.uint8)
mask_eroded = cv2.erode(mask_dark, k3, iterations=1)          # seal 1px sleeve seams
_, labels = cv2.connectedComponents(mask_eroded, connectivity=8)
border_labels = set(labels[0,:]) | set(labels[:,0]) | set(labels[:,-1])
border_labels.discard(0)
bg = cv2.dilate(np.isin(labels, list(border_labels)).astype(np.uint8), k3, iterations=1)
bg[int(h*0.40):, int(w*0.20):int(w*0.80)] = 0                 # protect torso/dress interior
alpha = cv2.GaussianBlur((1 - bg).astype(np.uint8) * 255, (3,3), 0)
```

---

## 8. Lessons Learned & Pitfalls Avoided

1. **Draw atmospheric `screen` haze *before* dark mattes**, never on top of them — a top-layer golden haze washes espresso-black quote backgrounds out to muddy brown.
2. **Use border-seeded flood fill + seam erosion** for dark-clothing cutouts (caught and fixed a sleeve transparency leak on Marie Curie via visual inspection).
3. **Always include `<meta charset="utf-8">` in headless HTML test harnesses** — without it, em-dashes (`—`) in preset keys get mangled and silently fall back to `PRESETS[0]`.
4. **Always inspect rendered frames visually via image read**, not just numeric scores — global numbers missed both the tent-crown offset bug and the hat-brim quote overlap.
5. **Clean temporary `chrome_*` dirs in `%TEMP%` after headless runs** to avoid exhausting C: drive space (`OSError: [Errno 28]`).
6. **Reuse existing repo assets first** (e.g., `/assets/final-chapter/billA.png` and `billB.png` for the `0:59–1:01` `MEANS → NECESSARY` money-burst intro).
7. **Scale-aware presets:** Store multi-preset scenes under a single `PORTRAIT_PRESETS` map in the template JS so new historical/documentary scenes automatically inherit the exact same $C^1$ 3D PCHIP camera spline and 2.5D parallax.

---

## 9. Commit History Reference (`perf/optimize-regaarder-motion`)
- `9be926ea` (`v10`) — Added `0:59–1:01` `MEANS → NECESSARY` kinetic money-burst intro reusing `billA.png` / `billB.png`.
- `951f793f` (`v12`) — Switched to full-body `barnum-full.webp` with calibrated landmark zoom/crop.
- `b6d163d2` (`v16`) — 5-pass hierarchical quadrant optimization + fresh HD `barnum-full.webp`.
- `e2e55977` (`v18`) — Exact tent crown rim anchor (`-0.255 * tentH`) + $C^2$ 2.5D camera.
- `264eddf7` (`v21`) — Single $C^1$ 3D PCHIP spline fitted via `scipy.optimize.least_squares` (`QLoss 43.06`).
- `cccb1eaa` (`v22`) — Pan-coupled dark wipe (`64.45s` jumped `67.0 → 76.0`, overall `72.1`).
- `b92e8dd4` (`v23`) — Closed-loop optimized 35mm film grade & ALL CAPS quote (`80.3 / 100`).
- `12a40d24` (`v24`) — Added `Ada Lovelace`, `Marie Curie`, and `Nikola Tesla` 2.5D presets.
