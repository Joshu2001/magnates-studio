"""Four-pass verification for the Blender wallet and Magnates Studio integration."""
from __future__ import annotations

import json
import math
import os
import struct
import subprocess
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RIG = ROOT / 'public/assets/regaarder-wallet-check-reveal/wallet-rig'
SCENE = RIG / 'regaarder-wallet-rig.scene.json'
BLEND = RIG / 'regaarder-wallet-rig.blend'
GLB = RIG / 'regaarder-wallet-rig.glb'
PREVIEW = RIG / 'wallet-rig-preview.png'
TEMPLATE = ROOT / 'public/js/regaarder-wallet-check-reveal.js'


def run(command: list[str], **kwargs) -> subprocess.CompletedProcess[str]:
    return subprocess.run(command, cwd=ROOT, text=True, capture_output=True, check=True, **kwargs)


def parse_glb(path: Path) -> dict:
    blob = path.read_bytes()
    magic, version, length = struct.unpack_from('<4sII', blob)
    assert magic == b'glTF' and version == 2 and length == len(blob), 'invalid GLB header'
    chunk_length, chunk_type = struct.unpack_from('<I4s', blob, 12)
    assert chunk_type == b'JSON', 'GLB JSON chunk missing'
    return json.loads(blob[20:20 + chunk_length])


def verify_blend() -> None:
    expr = (
        "import bpy; a=bpy.data.objects.get('Wallet Rig · Armature'); "
        "assert a and a.type=='ARMATURE'; "
        "assert {'wallet_root','base_panel','cover_hinge','paper_exit'} <= {b.name for b in a.data.bones}; "
        "assert a.animation_data and a.animation_data.action and len(a.animation_data.action.fcurves)>=10; "
        "assert sum(bool(o.type=='MESH' and o.get('wallet_rig_part')) for o in bpy.data.objects)>=30; "
        "print('BLEND_RIG_OK')"
    )
    result = run(['blender', '--background', str(BLEND), '--python-expr', expr])
    assert 'BLEND_RIG_OK' in result.stdout, 'Blender file rig inspection did not complete'


def verify_served_assets() -> None:
    port = '3038'
    env = dict(os.environ, PORT=port)
    server = subprocess.Popen(['node', 'server.js'], cwd=ROOT, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        base = f'http://127.0.0.1:{port}'
        for _ in range(40):
            try:
                urllib.request.urlopen(base + '/', timeout=1).read(1)
                break
            except Exception:
                time.sleep(.2)
        else:
            raise AssertionError('Magnates server did not start')
        for path in (
            '/js/regaarder-wallet-check-reveal.js',
            '/assets/regaarder-wallet-check-reveal/manifest.json',
            '/assets/regaarder-wallet-check-reveal/wallet-rig/regaarder-wallet-rig.scene.json',
            '/assets/regaarder-wallet-check-reveal/wallet-rig/regaarder-wallet-rig.blend',
            '/assets/regaarder-wallet-check-reveal/wallet-rig/regaarder-wallet-rig.glb',
        ):
            with urllib.request.urlopen(base + path, timeout=10) as response:
                assert response.status == 200 and int(response.headers.get('Content-Length', 0)) > 0, path
    finally:
        server.terminate()
        server.wait(timeout=5)


def pass_one_assets() -> None:
    for path in (SCENE, BLEND, GLB, PREVIEW, RIG / 'wallet-leather.png'):
        assert path.is_file() and path.stat().st_size > 1000, f'missing or empty asset: {path.name}'
    assert BLEND.read_bytes().startswith(b'BLENDER'), 'not a Blender project file'
    png = PREVIEW.read_bytes()
    assert png.startswith(b'\x89PNG\r\n\x1a\n'), 'wallet preview is not PNG'
    width, height = struct.unpack('>II', png[16:24])
    assert (width, height) == (1280, 720), f'unexpected preview dimensions: {width}x{height}'


def pass_two_native_scene() -> None:
    scene = json.loads(SCENE.read_text())
    assert scene['schema'] == 'regaarder-native3d-v1' and scene['duration'] == 6.25
    meshes = [n for n in scene['nodes'] if n['type'] == 'mesh']
    assert len(meshes) == 34, f'expected 34 separated wallet parts, got {len(meshes)}'
    assert len({n['id'] for n in scene['nodes']}) == len(scene['nodes']), 'duplicate scene node ids'
    assert all(n.get('walletRigPart') for n in meshes)
    assert any(n.get('walletRigBone') == 'cover_hinge' for n in meshes)
    assert any(n.get('walletRigBone') == 'paper_exit' for n in meshes)
    for node in meshes:
        data = node['meshData']
        count = len(data['positions']) // 3
        assert count > 0 and len(data['positions']) % 3 == 0
        assert len(data['indices']) % 3 == 0 and max(data['indices']) < count
        assert len(data.get('uv', [])) == count * 2 and len(data.get('normal', [])) == count * 3
        assert all(math.isfinite(v) for v in data['positions'] + data['uv'] + data['normal'])
        for prop in ('position', 'rotation', 'scale'):
            keys = node['tracks'][prop]
            assert keys and keys[0]['time'] == 0 and keys[-1]['time'] == scene['duration']
            assert all(keys[i]['time'] < keys[i + 1]['time'] for i in range(len(keys) - 1))
    maps = [n['material']['maps']['color'] for n in meshes if n.get('material', {}).get('maps', {}).get('color')]
    assert maps and all(len(uri) < 6000000 and uri.startswith('data:image/png;base64,') for uri in maps)
    result = run(['node', '--input-type=module', '-e',
        "import fs from 'node:fs'; import {validateScene} from './public/native3d-v97/scene.js'; "
        "const s=JSON.parse(fs.readFileSync('./public/assets/regaarder-wallet-check-reveal/wallet-rig/regaarder-wallet-rig.scene.json')); "
        "if(!validateScene(s))process.exit(1); console.log('NATIVE_SCENE_OK');"])
    assert 'NATIVE_SCENE_OK' in result.stdout


def pass_three_animation_and_rig() -> None:
    glb = parse_glb(GLB)
    assert glb.get('skins') and glb.get('animations'), 'GLB lacks a rig or animation'
    assert any('Wallet' in a.get('name', '') and 'Check' in a.get('name', '') for a in glb['animations'])
    verify_blend()
    scene = json.loads(SCENE.read_text())
    cover = next(n for n in scene['nodes'] if n.get('name') == 'Hinged cover · outer face')
    paper = next(n for n in scene['nodes'] if n.get('name') == 'Regaarder check · paper')
    assert cover['tracks']['position'][3]['value'] != cover['tracks']['position'][5]['value'], 'hinge has no spatial opening motion'
    assert paper['tracks']['position'][7]['value'][1] > paper['tracks']['position'][3]['value'][1], 'check does not slide out'
    assert paper['tracks']['scale'][-1]['value'][0] > paper['tracks']['scale'][3]['value'][0], 'check does not scale forward'


def pass_four_app_and_http() -> None:
    run(['node', '--check', 'public/js/regaarder-wallet-check-reveal.js'])
    run(['python', '-m', 'py_compile', 'scripts/build_wallet_blender_rig.py'])
    run(['python', '-m', 'py_compile', 'scripts/verify_wallet_rig.py'])
    verify_served_assets()


PASSES = (pass_one_assets, pass_two_native_scene, pass_three_animation_and_rig, pass_four_app_and_http)
for pass_number, check in enumerate(PASSES, 1):
    check()
    print(f'PASS {pass_number}/4: {check.__name__}')
print('WALLET_RIG_VERIFICATION_COMPLETE')
