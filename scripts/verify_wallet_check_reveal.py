#!/usr/bin/env python3
"""Four-pass structural regression checks for the Wallet & Check Reveal scene."""
import json
import subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSET_DIR = ROOT / 'public/assets/regaarder-wallet-check-reveal/assets'
SCRIPT = (ROOT / 'public/js/regaarder-wallet-check-reveal.js').read_text()
ENGINE = (ROOT / 'public/js/app.js').read_text()
MANIFEST = json.loads((ROOT / 'public/assets/regaarder-wallet-check-reveal/manifest.json').read_text())

checks = [
    ('separate full-bleed room and transparent character layers', lambda: all(name in MANIFEST['editable']['replaceableLayers'] for name in ['roomBackground','characterSmile','characterAngry']) and Image.open(ASSET_DIR/'woman-pleased-cutout.webp').mode == 'RGBA' and Image.open(ASSET_DIR/'woman-frustrated-cutout.webp').mode == 'RGBA'),
    ('one non-overlapping wallet handoff', lambda: 't < 5.48' in SCRIPT and 't >= 5.48' in SCRIPT and 'scaleX: mix(1, closedAngleScale, hingeP)' in SCRIPT and 'scaleX: mix(0.035, 1, openP)' in SCRIPT and "Wallet · opening interior" in SCRIPT),
    ('paper starts tucked, reveals, exits, then punches forward', lambda: 'if (t >= 5.82)' in SCRIPT and 'reveal: ease((t - 5.82) / 0.62)' in SCRIPT and 'const exit = ease((t - 6.02) / 1.05);' in SCRIPT and 'const punch = ease((t - 7.1) / 1.75);' in SCRIPT and 'revealProgress' in ENGINE),
    ('renderer supports wallet 2.5D scale and hinge skew', lambda: "getClipInterpolatedProp(targetClip, 'scaleX'" in ENGINE and "getClipInterpolatedProp(targetClip, 'shearX'" in ENGINE and 'ctx.transform(1, 0, kfShearX, 1, 0, 0)' in ENGINE),
    ('hinge rig control drives preview and timeline clips', lambda: 'walletRig().hingeAngle' in SCRIPT and 'const closedAngleScale' in SCRIPT and 'rg-wallet-open-angle' in SCRIPT and 'walletRig.hingeAngle' in MANIFEST['editable']['timelineProperties']),
    ('copied or imported texture is alpha-masked and used by timeline media', lambda: 'applyRigTexture' in SCRIPT and "globalCompositeOperation = 'destination-in'" in SCRIPT and 'compositedLayers' in SCRIPT and 'const url = (id) => layerUrl(id);' in SCRIPT and 'rg-wallet-copy-texture' in SCRIPT and 'rg-wallet-texture-file' in SCRIPT),
    ('wallet rig configuration is versioned and texture reset is available', lambda: MANIFEST['version'] == '1.3.0' and MANIFEST['editable']['walletRig']['schema'] == 'regaarder-wallet-hinge-rig-v1' and 'rg-wallet-clear-texture' in SCRIPT),
    ('wallet rig controls mount in the shared 4-tab inspector', lambda: "querySelector('[data-pane=\"content\"]')" in SCRIPT and 'MutationObserver' in SCRIPT and 'wireWalletRigInspector' in SCRIPT and 'advanced:' in SCRIPT),
    ('JavaScript parses without syntax errors', lambda: subprocess.run(['node', '--check', str(ROOT / 'public/js/regaarder-wallet-check-reveal.js')], capture_output=True, text=True).returncode == 0),
]
for pass_no in range(1, 5):
    failures = [name for name, check in checks if not check()]
    if failures:
        raise SystemExit(f'PASS {pass_no}/4 FAILED: {", ".join(failures)}')
    print(f'PASS {pass_no}/4: {len(checks)} checks passed')
