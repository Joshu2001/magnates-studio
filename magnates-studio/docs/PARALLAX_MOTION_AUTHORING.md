# Parallax Motion Authoring

## Principles learned

- A smooth camera move depends on a stable composition first: keep each plate framed to the same horizon and aspect ratio, and avoid switching the visible foreground at the zoom midpoint.
- Treat camera motion as one eased progression shared by all depth planes. Give near, middle, and far plates different travel amounts, not different start and stop times; this prevents the small positional bump seen at plate handoffs.
- Use transparent 2D plates for objects that need independent depth. A full-frame composite can remain as a dependable fallback, but it cannot provide real occlusion or independent motion for details baked into it.
- Water should refract the scene reflection already visible in the lake. Animate low-amplitude, layered wave displacement and subtle highlights; avoid circular rings, hard repeating bands, or high-frequency noise.
- Clouds and ambient particles should drift with varied pace and gentle opacity changes. Keep the procedural option available, and make image overlays optional so the still composition stays clean.
- Keep fallback behavior for missing assets or unavailable WebGL. Animated layers must be pointer-transparent, removable with their scene, and controllable from the template inspector.

## Parameters for AI-generated motion

When authoring another layered scene, preserve the reference framing and silhouette. Deliver each independently moving subject, terrain/ledge, cloud bank, and light overlay as its own transparent image; do not combine several cutouts into one atlas. Keep an unmodified composite plate as a fallback. Use a single smooth camera-ease curve, with depth-scaled offsets and no abrupt layer visibility changes. For reflective surfaces, use a mask that follows the shoreline and animate restrained distortion of the existing reflection; expose speed, distortion, reflection strength, and mask position. For atmosphere, expose visibility and drift speed, use slow non-uniform movement, and keep motion disabled or very subtle unless the template specifically calls for it. Name every editable layer by its visual role and include replace, visibility, position, scale, and speed controls where those properties apply.
