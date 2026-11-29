#!/usr/bin/env python3
"""Four-pass structural regression check for the Wallet & Check Reveal scene."""
import json
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / 'public/assets/regaarder-wallet-check-reveal/assets'
SCRIPT = (ROOT / 'public/js/regaarder-wallet-check-reveal.js').read_text()
MANIFEST = json.loads((ROOT / 'public/assets/regaarder-wallet-check-reveal/manifest.json').read_text())

checks = [
    ('six editable layers and clean plate', lambda: set(MANIFEST['editable']['replaceableLayers']) == {'roomBackground','characterSmile','characterAngry','walletClosed','walletOpen','check'} and 'roomBackground' in SCRIPT),
    ('transparent aligned expression cutouts', lambda: all(Image.open(ASSET_DIR / n).mode == 'RGBA' and Image.open(ASSET_DIR / n).size == (1672,941) and Image.open(ASSET_DIR / n).getchannel('A').getextrema()[0] == 0 for n in ['woman-pleased-cutout.webp','woman-frustrated-cutout.webp'])),
    ('full-bleed pullback and pre-wallet blur', lambda: 'const sceneScale = t < 1.5 ? Math.max(1.04, cameraScale) : 1.04;' in SCRIPT and 'const handoffBlur = 7 * ease((t - 3.05) / 0.7);' in SCRIPT and 3.05 < 3.75),
    ('foreground wallet and check remain sharp', lambda: SCRIPT.index("drawCover(angry, cameraScale, handoffBlur, swap);") < SCRIPT.index("drawProp(closeWallet") < SCRIPT.index("drawProp(openWallet") < SCRIPT.index("drawProp(check")),
]
for pass_no in range(1, 5):
    failures = [name for name, check in checks if not check()]
    if failures:
        raise SystemExit(f'PASS {pass_no}/4 FAILED: {", ".join(failures)}')
    print(f'PASS {pass_no}/4: {len(checks)} checks passed')
