# Flying Broadsheets surface v6 — iterative evaluation
Reference-conditioned patch MLP from `discriminate-paper-reference.py`; train only on supplied reference and v4 baseline, held-out accuracy 0.721 (not a GAN or calibrated fidelity probability). The earlier v5 frame was re-scored on this same run. Each candidate is a six-sheet, 640×360 final frame, exported from the actual engine's textured meshes, camera and lighting via `export-cloth.cjs`, rendered with Cycles by `render-cloth.py` and composited by `composite-cloth.py`. Blender is an approximation of the web renderer; it does not execute the new GLSL micro-horizon shader.
 
| Mode | Pass 1 global / central | Pass 2 | Pass 3 |
|---|---|---|---|
| Procedural | .4494 / .5313 | .5126 / .6018 | .5277 / .6230 |
| Natural | .4498 / .5325 | .5142 / .6047 | .5291 / .6253 |
| Hybrid | .4475 / .5288 | .5102 / .5981 | .5263 / .6209 |
| v5 prior | .4521 / .5360 | | |
 
Pass 2 improved directional shadows by moving the key toward grazing light and reducing fill and shadow radius. Pass 3 added irregular margin creases, slightly richer texture, cooler paper and a warm key. All six default surfaces verified as Hybrid; default exported geometry, light metadata and all six albedos exactly match the chosen pass-3 candidate. All three materially different bump maps verified by SHA-256. Timing test verifies zero residual hero/camera motion after settling and delayed highlighting. The generated texture assets are not physical scans; import real scans through the inspector. Remaining limitations: live WebGL shader compilation and actual physical scan upload were not tested in a real browser; the reference has more irregular paper silhouettes and stronger edge highlights.
