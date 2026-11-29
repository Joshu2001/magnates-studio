#!/usr/bin/env python3
"""Four-pass regression check for the contextual cutout workflow."""

from pathlib import Path
import base64
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
APP = ROOT / "public/js/app.js"
TOOLBAR = ROOT / "public/js/regaarder-redesign.js"
HTML = ROOT / "public/index.html"


def require(condition, message):
    if not condition:
        raise AssertionError(message)


def pass_syntax():
    for path in (APP, TOOLBAR):
        subprocess.run(["node", "--check", str(path)], check=True, cwd=ROOT)
    subprocess.run(["npm", "run", "build"], check=True, cwd=ROOT, stdout=subprocess.DEVNULL)


def pass_toolbar_entry():
    toolbar = TOOLBAR.read_text(encoding="utf-8")
    require('data-ctx-cmd="create-cutout"' in toolbar, "More menu has no Create Cutout command")
    require("state.variant === 'media'" in toolbar, "Create Cutout is not scoped to image/media selections")
    require("cutoutTool.openForSelection" in toolbar, "Toolbar command does not open the cutout editor")
    app = APP.read_text(encoding="utf-8")
    require("window.RegaarderCutoutStudio" in app, "Selection-aware cutout controller is missing")
    require("resolveCutoutSourceForSelection" in app, "Selected image source resolution is missing")


def pass_shape_geometry():
    app = APP.read_text(encoding="utf-8")
    match = re.search(r"function buildCutoutShapeContour\(tool, start, end\) \{.*?\n\}", app, re.S)
    require(match is not None, "Rectangle/ellipse contour builder is missing")
    encoded = base64.b64encode(match.group(0).encode("utf-8")).decode("ascii")
    js = f"""
      const fnSource = Buffer.from('{encoded}', 'base64').toString('utf8');
      const build = new Function(fnSource + '; return buildCutoutShapeContour;')();
      const rect = build('rectangle', {{x: 10, y: 20}}, {{x: 50, y: 80}});
      if (rect.length !== 4 || rect[0].x !== 10 || rect[2].y !== 80) throw new Error('rectangle bounds incorrect');
      const ellipse = build('ellipse', {{x: 10, y: 20}}, {{x: 50, y: 80}});
      if (ellipse.length !== 64 || !ellipse.every(p => p.x >= 10 - 1e-8 && p.x <= 50 + 1e-8 && p.y >= 20 - 1e-8 && p.y <= 80 + 1e-8)) throw new Error('ellipse contour out of bounds');
      process.stdout.write('shape contours ok');
    """
    result = subprocess.run(["node", "-e", js], check=True, capture_output=True, text=True, cwd=ROOT)
    require(result.stdout == "shape contours ok", "Shape geometry verification did not complete")
    html = HTML.read_text(encoding="utf-8")
    require('id="btn-tool-mode-rectangle"' in html, "Rectangle tool button is missing")
    require('id="btn-tool-mode-ellipse"' in html, "Ellipse tool button is missing")
    require("btnRectangle?.addEventListener('click', () => setCutoutActiveTool('rectangle'))" in app, "Rectangle tool is not wired to the editor")
    require("btnEllipse?.addEventListener('click', () => setCutoutActiveTool('ellipse'))" in app, "Ellipse tool is not wired to the editor")


def pass_output_and_regression_contract():
    app = APP.read_text(encoding="utf-8")
    require("generateResultCutoutCanvas()" in app, "Transparent subject output path is missing")
    require("generateInpaintedBackgroundCanvas(cutoutCanvas)" in app, "Background reconstruction output path is missing")
    require("applyCutoutToSelectedImage" in app, "Cutout output is not applied to the selected image")
    require("workbench.uploadMedia" in app, "Cutout outputs are not saved to the asset library")
    require("cutoutEditorState.applyToTemplate !== false" in app, "Existing template cutout workflow no longer has a guarded apply path")
    require("image.src = cutoutUrl" in app and "background.src = backgroundUrl" in app, "Foreground/background layer updates are incomplete")


PASSES = [
    ("syntax and build", pass_syntax),
    ("toolbar entry and source resolution", pass_toolbar_entry),
    ("rectangle and ellipse geometry", pass_shape_geometry),
    ("cutout/background outputs and compatibility", pass_output_and_regression_contract),
]

for index, (name, check) in enumerate(PASSES, start=1):
    check()
    print(f"PASS {index}/4: {name}")

print("All four cutout verification passes completed.")
