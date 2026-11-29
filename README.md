# ParallelPitchTV engine

Code-only cartoon animation engine for the [ParallelPitchTV](https://www.youtube.com/@ParallelPitchTV)
"What if…?" football Shorts. Built on Remotion (React → video) with a hand-made SVG character rig.
No AI images — every frame is code.

## What's inside

- **Rig 2.0** (`src/rig/`): 2.5D characters — a 3D skeleton and a head built from skull
  cross-sections, projected to SVG, so every character works in front, 3/4, profile and back views.
  Brush-ink lines (thicker on the shadow side), cel shading with rim light, Face DNA per player
  (skull, eyes, nose, mouth, brows, ears, wrinkles), hair and beards as meshes on the skull,
  26 expressions, 36 poses (run/dribble/walk in profile), 8 hand shapes, kits mapped onto the
  torso surface, animation on twos. 12 players with real likeness in `src/rig/cast.ts`.
- **Sets** (`src/engine/sets/`): stadium (night/dusk/day, procedural crowd in team colours,
  floodlights, LED boards, camera flashes), bokeh close-up background, tunnel, locker room,
  press conference, spotlight studio. All parallax-layered.
- **Camera**: keyframes or framing presets (`full ms mcu cu ecu two`) on an actor, handheld drift,
  shake hits.
- **FX & UI**: confetti, speed lines, impact frames, flashes, rays, grades, grain, vignette;
  title, year stamp, stat card, scoreboard, headline, counter, versus, name tags;
  Shorts-style word-highlight captions.
- **Episodes as data**: `src/episodes/*.ts` — a list of shots. See `messi-spain.ts`.

## Use

```
npm install
npm run studio                                         # live preview
node scripts/qa.mjs MessiSpain                         # static QA: UI over faces, cut faces, pacing
node scripts/contact-sheet.mjs MessiSpain              # QC grid → out/MessiSpain-sheet.jpg
npx remotion render src/index.ts MessiSpain out/MessiSpain.mp4
```

## With Claude Code

The skill in `.claude/skills/parallel-pitch/` teaches Claude the whole pipeline:
idea → script → shot list → episode file → contact-sheet QC → render.
Just ask: *"make a ParallelPitchTV short: what if Ronaldo joined Barcelona in 2003"*.
