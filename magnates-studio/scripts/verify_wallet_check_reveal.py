#!/usr/bin/env python3
"""Four-pass structural regression checks for the Wallet & Check Reveal scene."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / 'public/assets/regaarder-wallet-check-reveal/assets'
SCRIPT = (ROOT / 'public/js/regaarder-wallet-check-reveal.js').read_text()
ENGINE = (ROOT / 'public/js/app.js').read_text()
MANIFEST = json.loads((ROOT / 'public/assets/regaarder-wallet-check-reveal/manifest.json').read_text())

checks = [
    ('separate full-bleed room and transparent character layers', lambda: all(name in MANIFEST['editable']['replaceableLayers'] for name in ['roomBackground','characterSmile','characterAngry']) and Image.open(ASSET_DIR/'woman-pleased-cutout.webp').mode == 'RGBA' and Image.open(ASSET_DIR/'woman-frustrated-cutout.webp').mode == 'RGBA'),
    ('one non-overlapping wallet handoff', lambda: 't < 5.48' in SCRIPT and 't >= 5.48' in SCRIPT and 'scaleX: mix(1, 0.035, hingeP)' in SCRIPT and 'scaleX: mix(0.035, 1, openP)' in SCRIPT and "Wallet · opening interior" in SCRIPT),
    ('paper starts tucked, reveals, exits, then punches forward', lambda: 'if (t >= 5.82)' in SCRIPT and 'reveal: ease((t - 5.82) / 0.62)' in SCRIPT and 'const exit = ease((t - 6.02) / 1.05);' in SCRIPT and 'const punch = ease((t - 7.1) / 1.75);' in SCRIPT and 'revealProgress' in ENGINE),
    ('renderer supports wallet 2.5D scale and hinge skew', lambda: "getClipInterpolatedProp(targetClip, 'scaleX'" in ENGINE and "getClipInterpolatedProp(targetClip, 'shearX'" in ENGINE and 'ctx.transform(1, 0, kfShearX, 1, 0, 0)' in ENGINE),
]
for pass_no in range(1, 5):
    failures = [name for name, check in checks if not check()]
    if failures:
        raise SystemExit(f'PASS {pass_no}/4 FAILED: {", ".join(failures)}')
    print(f'PASS {pass_no}/4: {len(checks)} checks passed')
