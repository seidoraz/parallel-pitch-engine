---
name: parallel-pitch
description: Make a ParallelPitchTV "What if…?" football Short with the in-repo code-only animation engine (Remotion + SVG cartoon rig). Use for any request to make, script, storyboard, fix, preview or render a ParallelPitchTV episode, add a player/kit to the cast, or improve the engine's look.
---

# ParallelPitchTV animator

Code-only engine in this repo: Remotion + hand-built SVG rig. No AI images. An episode
is one TypeScript file of **shots**; the engine turns it into a 1080×1920 30fps Short.

Read `reference.md` (next to this file) before writing shots — it lists every pose,
expression, set, framing, prop, FX and UI element that exists. Never invent names:
unknown names throw at render time.

## Workflow

1. **Idea → script.** Channel format: alternate football history. Structure, 25–40 s total:
   - Hook (≤3 s): "What if …?" + title card. Character visible in the first frame.
   - Setup: the moment history changes. Year `stamp` (e.g. `2004`).
   - 3–5 escalation beats: each a concrete consequence (transfer, team-mates, a goal, a trophy, a rival's reaction).
   - Payoff: the biggest alt-timeline result (trophy / stat card).
   - CTA: a question to the viewer ("Greatest team ever? Tell me below.").
   Lines are short and punchy: ≤ 8 words per shot, ~2.7 words/s. Shot `dur` ≥ words/2.7 + 0.5.
   Show the user the script as a numbered shot list (line · set · who · framing · emotion) and get a yes before writing code — unless they said "just do it".

2. **Cast check.** Every `who` must exist in `src/cast/index.ts` (`CAST`), every kit in `KITS`.
   Missing player → add a `Look` (hair, beard, skin, jaw, height are the likeness levers).
   Missing team → add a `Kit` with colours/pattern only. **No real crests, sponsor or competition logos.**

3. **Write** `src/episodes/<slug>.ts` exporting an `Episode`, add it to `src/episodes/index.ts`.
   Copy patterns from `src/episodes/messi-spain.ts` (the reference episode).

4. **Check** — always in this order, never skip:
   ```
   npx tsc --noEmit
   node scripts/contact-sheet.mjs <EpisodeId> --per-shot 2 --scale 0.3
   ```
   Open `out/<EpisodeId>-sheet.jpg` with Read and inspect every frame for: faces cut by the
   frame edge or by UI, captions over faces, hands covering faces, props not touching hands,
   empty frames (actor off-screen), two shots in a row with the same framing.
   Fix and re-run with `--shots 3,5` (only the shots you changed).

5. **Render** only after the sheet is clean:
   ```
   npx remotion render src/index.ts <EpisodeId> out/<EpisodeId>.mp4
   ```
   For a quick motion check of one shot use `--frames=<from>-<to>`.

## Direction rules (what makes it look "studio", not "template")

- **Camera never sits still.** Every shot has ≥2 camera keys (push-in, pull-out or pan).
  Default handheld drift is on — keep it.
- **Vary framing**: wide → ms → cu → ecu. Never the same framing twice in a row.
  Emotion beats (shock, anger, dread, joy) = `cu`/`ecu` on a `bokeh` set.
- **Act on the beat**: change pose/expression at the moment the line lands, not at t=0.
  At least one `acts` change per shot with a single actor.
- **Gaze tells the story**: actors in a 2-shot look at each other (`look: [±0.8, 0]`, `turn: ±0.35`).
  The CTA shot looks at camera (`look: [0, 0]`).
- **Impacts**: goal / slap / reveal = `shake` hit + `impact` or `flash` + `speedLines`.
- **Transitions**: `whip` for time jumps, `flash` for big moments, `zoom` into close-ups,
  `glitch` for "meanwhile"/rivals, `cut` otherwise. First shot: `cut`.
- **Lighting is per set**: night stadium = cool rim, dusk = orange rim, studio uses `rim` colour.
  Use `color`/`crowd`/`board` options to tint sets in the team's colours.
- **Safe areas (Shorts)**: keep faces between 12% and 65% of the height. Captions sit at 70%.
  Top UI (`score`, `stat`, `headline`) lives in the top 25% — frame faces below it.

## Speech

`say` = caption text for the shot (auto word-timed). `speaker: '<actorId>'` makes that actor's
mouth flap per syllable. With a real voiceover: put the mp3 in `public/`, set
`audio.voice`, and pass Whisper word timings as `words` (episode-global seconds) — captions and
lip-flaps then follow the real audio. Music: `audio.music` + `musicVolume` (0.15–0.3).
SFX: `sfx: [{t, src}]` on a shot, files in `public/sfx/`.

## Improving the engine

Look tokens (outline colour/width, fonts, accent) are in `src/engine/style.ts`.
Rig: `src/engine/character/` (Head = face, Hair, Character = body, library = poses/expressions).
New sets go in `src/engine/sets/` and must be registered in `sets/index.ts`.
After any engine change, render the `RigTest` composition and the reference episode sheet
to make sure nothing regressed.
