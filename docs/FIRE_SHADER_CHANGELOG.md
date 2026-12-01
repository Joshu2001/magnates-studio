# Fire Shader & Replica Parameter Changelog

Reference log of the **Before** (`5492bd9` / `?v=46`) and **After** (`?v=48+`) parameters and shader behavior in `magnates-studio/public/js/tpl-contextual-inspector.js`.

---

## 1. Default Stage Fire Parameters

| Parameter | Key | Default | Range | Notes |
| :--- | :--- | :--- | :--- | :--- |
| **Flame Color** | `fireColor` | `#ff5511` | Hex | Tints blackbody emission / replica flames |
| **Flame Height** | `fireHeight` | `0.58` (`58%`) | `0.25` – `1.00` | Vertical reach (`hScale = clamp(uH / 0.58, 0.45, 1.75)`) |
| **Flame Speed** | `fireSpeed` | `1.10` (`1.1x`) | `0.40` – `2.50` | Advection & spark velocity multiplier |
| **Turbulence** | `fireTurbulence` | `1.20` (`1.2x`) | `0.50` – `2.50` | FBM curl & horizontal distortion |
| **Base Anchor** *(added in v47)* | `fireAnchor` | `0.84` (`84%`) | `0.25` – `0.98` | Split between stationary base and rising flames |
| **Black Key Cutoff** *(added in v47)* | `fireBlackKey` | `0.03` (`3%`) | `0.01` – `0.25` | Luma threshold for transparent black-background keying |
| **Sparks Amount** *(added in v47)* | `fireSparksCount` | `78` | `0` – `150` | Ballistic rising ember streaks |
| **Smoke Wisps** | `fireSmoke` | `true` | `boolean` | Upper translucent smoke wisps |

---

## 2. Shader Behavior: Before vs. After

### A. `sampleWallPhase` (used by `Wildfire`, `Inferno`, `Flame Line`)
- **Before (`?v=46`):**
  ```glsl
  float liftW = smoothstep(0.0, 0.28, rise);
  ```
  - Motion dropped to `0` at `rise == 0` (bottom edge), leaving the bottom strip stationary.
- **After (`?v=48`):**
  ```glsl
  float liftW = mix(0.28, 1.0, smoothstep(0.0, 0.34, rise));
  ```
  - Flames keep `28%` upward flow at the base and ramp smoothly to `100%` upward advection.

---

### B. `Wildfire` / `Upward Flames` (`uMode == 2`)
- **Before (`?v=46`–`v47`):**
  ```glsl
  float anch = clamp(uAnchor, 0.25, 0.98);
  vec3 baseKeep = texture2D(uPresetTex, vec2(v.x, v.y)).rgb * smoothstep(anch - 0.06, anch + 0.04, v.y);
  fireRgb = max(baseKeep, 1.0 - (1.0 - wBack) * (1.0 - wMid) * (1.0 - wFront));
  ```
  - Below `anch` (`84%`), `baseKeep` was sampled with zero distortion or flicker, creating a static bottom strip.
- **After (`?v=48`):**
  - Added FBM heat shimmer (`baseShimX`, `baseShimY`) and brightness pulsing (`basePulse`) to `baseKeep`.
  - Added `anchorBlend = smoothstep(0.95, 0.72, anch) * smoothstep(anch - 0.06, anch + 0.04, v.y)`: when `Base Anchor` is high (`>= 85%`), the 3-depth advected flame layers run cleanly all the way to the bottom edge; lowering `Base Anchor` smoothly engages the grounded base for images that have logs/rocks.

---

### C. `Inferno` (`uMode == 3`)
- **Before (`?v=46`–`v47`):**
  ```glsl
  float rockCrest = smoothstep(0.56, 0.72, v.y);
  vec3 upperFire = (1.0 - (1.0 - mistBack) * (1.0 - mistMid)) * smoothstep(0.74, 0.50, v.y);
  float gust = 0.84 + 0.36 * fbm(vec2(v.x * 7.0 - uT * 0.4 * uSpd, v.y * 8.0));
  fireRgb = max(ground * rockCrest * gust, upperFire);
  ```
  - Sharp cutoff near `v.y ~ 0.68` caused a visible horizontal seam, and the glowing rock band (`0.56–0.74`) had only subtle brightness variation.
- **After (`?v=48`):**
  - Extended `upperFire` blend smoothly down behind/between the rocks (`smoothstep(0.79, 0.50, v.y)` with `fy` clamped at `0.66`), removing the horizontal seam.
  - Added heat-shimmer distortion across `heatZone = smoothstep(0.76, 0.56, v.y)` and stronger two-layer firelight pulsing (`gust1 * gust2` on warm rock pixels `rockHot`) so the ember crevices flicker dynamically.

---

### D. `Flame Line` (`uMode == 4`)
- **Before (`?v=46`–`v47`):**
  ```glsl
  vec3 baseGlow = texture2D(uPresetTex, vec2(v.x, clamp(v.y, 0.86, 0.99))).rgb * smoothstep(0.84, 0.97, v.y);
  ```
- **After (`?v=48`):**
  - Added FBM horizontal heat shimmer (`bShim`) and warm base pulse (`bPulse`) so the bottom incandescent line shimmers continuously into the rising tongues.
