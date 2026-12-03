# Dust Drift: recreation and motion guide

This note captures the visual rules learned while building the Dust Drift reveal. Use them when recreating this transition or adapting its dust treatment to another template.

## Motion rules

- Keep one continuous camera move: hold on the orchard, travel down through the soil edge, then settle on the underground scene. Do not add a reverse bump or restart the camera at a phase boundary.
- Keep scene plates and foreground objects as independent layers. The orchard plate, underground plate, soil lip, skull, bones, and dust overlay must remain replaceable without flattening them into a single background.
- Make the lip overlap the top of the underground plate throughout the move. Extend the plate behind the lip so no seam, edge, or uncovered strip flashes during the vertical transition.
- Drive animation from elapsed time, not the number of rendered frames. A given timestamp should produce the same camera and particle positions after scrubbing, seeking, or a preview refresh.
- Use eased, continuous curves for camera travel and keep the move monotonic. The end frame should hold rather than jump immediately back to the opening frame.
- Give dust particles individual phase, speed, drift, size, and opacity values. Avoid a shared velocity that makes the entire field move as one synchronized sheet.

## Layer and editor rules

- Use the standardized Content, Motion, Look, and Effects inspector sections, with fine timing and parallax settings in Advanced Controls.
- Give every visual asset a named replace control in the inspector. In Edit mode, clicking a scene image should open replacement for that specific layer.
- Preserve alpha for cutouts and particle overlays. Never bake dust, smoke, a light beam, a cutout, or other independently animated layers into the scene plate.
- Keep the generated dust overlay as a standalone transparent asset. It may be reused over fire, but its visibility and intensity should remain explicitly controllable.

## Dust Drift defaults and controls

```yaml
motion:
  camera: monotonic eased downward travel
  deterministic_at_timestamp: true
  layered_occlusion: true
particles:
  default_mode: procedural
  modes: [procedural, image, both]
  image_source: /assets/ambient-dust-motes.webp
  independent_motion: true
  controls:
    - enabled
    - procedural_count
    - image_cluster_count
    - speed
    - speed_variation
    - drift_strength
    - travel_direction
    - path: [natural_float, fall, rise, swirl]
    - scale
    - image_opacity
assets:
  replaceable_in_inspector: [orchard_plate, underground_plate, soil_lip, skull, bones, dust_motes]
  replaceable_by_click_in_edit_mode: [orchard_plate, underground_plate, soil_lip, skull, bones]
```

## Applying the dust overlay elsewhere

Use the standalone alpha texture as a subtle overlay above a fire or atmospheric backdrop. Keep procedural embers and motes available underneath it; image clusters should supplement them, not replace them. Offer separate controls for image-cluster count, speed, drift, scale, and opacity, and leave the image amplification off by default in general purpose backdrops.
