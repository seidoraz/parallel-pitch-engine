# Engine roadmap (visual quality and speed)

Goal: players must be memorable and recognisable (7–8 distinguishing traits each), look "expensive" but cost under an hour per Short.

## 1. Global look layer (do first: biggest gain for least work)
- Vignette, light film grain, per-scene colour grade (night cool, locker room warm), bloom on floodlights.
- Thin dark outline on figures plus a coloured rim light from the main light source.

## 2. Textures
- Skin: soft light-to-shadow gradient, warm shadows (under nose, chin, eye sockets), forehead/cheekbone highlight, 3–5% noise (`feTurbulence`). Fix grey faces in dark scenes by adding coloured ambient light.
- Kit fabric: subtle weave/rib `<pattern>` at low opacity, 3–4 fold arcs on torso and sleeves, light edge on the shoulder; stripes and colours curve with the body.
- Hair/beard: strands with 2–3 tones plus a top highlight; keep the stubble stipple mask; fix Benzema's beard in profile.
- Pitch: mowing stripes, noise, perspective fade with distance.

## 3. Known bugs
- Fist overlaps torso in the "hand to chest" pose.
- Benzema beard in profile.
- Faces grey in dark scenes.

## 4. Recognisability
Per-player table in `src/cast`: hairstyle, beard, skin tone, build, number, signature pose/gesture, plus era variant. Target 7–8 traits per player.

## 5. Animation
Idle breathing and sway, arm swing when running, head inertia. New macros: stat comparison, player card.

## 6. Loop
Render one Short with `withLoop` and check the seam (first vs last frame) before rolling out.

## 7. Speed
A 28 s Short renders in ~10–13 min at concurrency 2. Options: higher concurrency, cache static layers, 540p previews, final 1080p once.

## 8. Cast catalogue
Build the cast for the weekly plan in `docs/WEEK-PLAN.md`.
