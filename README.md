# ParallelPitchTV engine

Code-only cartoon animation engine for the [ParallelPitchTV](https://www.youtube.com/@ParallelPitchTV)
"What if…?" football Shorts. Built on Remotion (React → video) with a hand-made SVG character rig.
No AI images — every frame is code.

## What's inside

- **Character rig** (`src/engine/character/`): parametric face with 22 expressions (lids, brows,
  pupils, parametric mouth with teeth/tongue, tears, sweat, anger vein, gloom), 11 hair styles,
  6 beards, 3/4 head turn, auto-blink, syllable lip-flap. Body with 20 static + 10 looping poses,
  springy pose blending, kits with patterns/numbers, suits and tracksuits. Cel shadow + rim light
  that follow each set's lighting.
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
node scripts/contact-sheet.mjs MessiSpain              # QC grid → out/MessiSpain-sheet.jpg
npx remotion render src/index.ts MessiSpain out/MessiSpain.mp4
```

## With Claude Code

The skill in `.claude/skills/parallel-pitch/` teaches Claude the whole pipeline:
idea → script → shot list → episode file → contact-sheet QC → render.
Just ask: *"make a ParallelPitchTV short: what if Ronaldo joined Barcelona in 2003"*.
