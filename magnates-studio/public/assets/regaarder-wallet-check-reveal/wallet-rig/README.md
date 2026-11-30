# Regaarder wallet rig

This wallet is authored in Blender and adapted for Magnates Studio's native 3D scene format.

- `regaarder-wallet-rig.blend` — source scene with four armature bones: wallet root, base panel, cover hinge, and paper exit.
- `regaarder-wallet-rig.glb` — glTF binary export with armature, skin, and animation for use in other 3D tools.
- `regaarder-wallet-rig.scene.json` — Studio-editable mesh assembly with separate pieces, keyframed transforms, embedded leather color map, camera, and lights.
- `wallet-leather.png` — replaceable source leather texture.
- `wallet-rig-preview.png` — Blender render at the check exit beat.

In Magnates Studio, open the **Wallet & Check Reveal** template and choose **Edit 3D wallet rig** in the preview. The native 3D workshop lets you select and transform each panel, pocket, card, seam, or check component, sculpt mesh surfaces, and import replacement texture maps through **Builder → PBR texture maps**. Save your edits there; the template preview picks up the edited native scene.

Regenerate from the repository root with:

```bash
blender --background --python scripts/build_wallet_blender_rig.py
python scripts/verify_wallet_rig.py
```
