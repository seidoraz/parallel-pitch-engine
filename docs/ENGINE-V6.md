# Engine v6: reference for the plan author

What the engine and the plan interpreter (`src/episodes/var-world-cups.ts`) accept after the v6 changes
(docs/var-edit.md §7, E1–E6). Everything here is tested in the `MacroTest` dev episode, shots 19–28
(`src/episodes/macro-test.ts`, built through the same interpreter: `planShots(plan, durs, lines)`).

**Time convention.** Every time written in the plan is in **final shot seconds** (after the retime to the VO line),
unless a row below says otherwise. The interpreter converts to whatever clock the engine needs (overlay-relative
sub-times, the warped fx clock of slow-motion shots, the animation clock of camera keys). The only exceptions are
macro `args` (macro seconds, scaled by the retime like before) and the old `var.at` rule (see §3).

The interpreter is generic: it reads `docs/var-shots.json` (`PLAN.shots`) and `src/episodes/vo/VarWorldCups.json`
(`durs`, `lines`, `words`). For the v6 script, point those two imports at the new files; nothing else changes.
One plan entry per VO line is still required (`plan.length === VO.durs.length`); `cuts` adds shots after the retime.

---

## 1. Plan keys per shot

A plan entry is `{i, line, dur, macro, args, crop, grade, ui?, acts?, patch?, add?, remove?, punch?, cuts?, beat?, stingAt?}`.
Order of application: build macro → retime → `acts` → `patch` → `remove` → `add` → `ui` (incl. `add.ui`) → `punch` →
`beat` / `stingAt` → `cuts`.

### 1a. `patch` (unchanged)

`{...shot, ...patch}`. Arrays in `patch` **replace** the macro's arrays. Use `add` to keep the macro's work.
`patch.transition`, `patch.freezeCam`, `patch.freezeAt`, `patch.camera`, `patch.handheld` etc. work as before.

### 1b. `add`: append to the macro's arrays

```json
"add": {
  "fx":    [{"type": "flash", "t": 1.22, "dur": 0.2, "color": "#ff3b3b"}, {"type": "speedLines", "t": 2.34, "dur": 1.0}],
  "sfx":   [{"t": 1.35, "src": "sfx/crowd_despair.wav", "volume": 0.45}],
  "cues":  [{"t": 0.0, "id": "whistle_short", "gain": -10}],
  "shake": [{"t": 1.22, "amt": 1.8, "dur": 0.45}],
  "marks": [{"type": "ring", "at": [[540, 1500]], "t": 1.0, "r": 90}],
  "ui":    [{"type": "stamp", "text": "GOAL?", "t": 2.65, "x": 1450, "y": 520}],
  "props": [{"type": "card", "x": 640, "y": 905, "t": 0.5, "pop": true, "color": "#e0161e"}]
}
```

* Every key is optional. Each list is appended to the macro's list (a missing list starts empty).
* `shake` may also be a number (`"shake": 0.6` = constant over the whole shot). A macro's constant `shake` number
  is turned into one key so the hits can be added to it.
* `fx[].t` and `shake[].t` are real shot seconds; the interpreter maps them onto the shot's fx/animation clock
  (so they land on the word even in slow-motion / warped duel shots). **A shake after a freeze does nothing**
  (the camera clock stops at the freeze); use `patch.freezeCam` there.
* `sfx[]`: `{t, src: "sfx/<file>.wav", volume}`; `volume` is linear, not ducked (0.5 = −6 dB, 0.35 = −9 dB,
  0.25 = −12 dB). `cues[]`: `{t, id: <CueId>, gain: dB, dur?}`; cues go through the sound layer (beds loop and
  duck, `whoosh` is pulled 0.12 s early, see §6). Prefer `cues` for library sounds; `sfx` for exact volume.
* `add.ui` goes through the same rules as `ui` (tally expansion, time conversion, bug removal, freeze for `decide`).

### 1c. `remove`: drop macro items by kind (before `add`)

```json
"remove": {"cues": ["crowd_despair", "whistle_short"], "fx": ["flash"], "ui": ["title"]}
```

`cues`: CueIds; `fx`: fx `type` (or a string fx such as `"warm"`); `ui`: ui `type`. Use it to *move* a macro
sound: `remove.cues` + `add.cues` at the new time (s47: remove `crowd_despair`, add `net` + `crowd_swell`).
For the referee whistle prefer the macro arg `whistleAt` (§4).

### 1d. `punch`: jump-cut reframes

```json
"punch": [{"t": 1.42, "mul": 1.25}, {"t": 3.26, "mul": 1.35, "rot": -3}]
```

* From real shot second `t` on, the framing is multiplied by `mul` (zoom about the centre of the 16:9 window) and
  turned by `rot` degrees. Hard 1-frame reframe. **Cumulative**: the second punch above ends at 1.25 × 1.35.
  `mul < 1` pulls out (s83 `0.8`).
* Works on 2D shots **and** 3D arena shots (flyover, follow), and after a freeze. UI overlays do not move.
* It is a Shot field (`shot.punch`), so a split-screen half can carry it: put it in the sub-spec's
  `args.patch.punch` (the split shot itself ignores `punch`).
* Keep punches ≥ 1.2 s apart and on the key noun; the plan must check head-room (a 1.3 punch on an mcu crops the
  crown).

### 1e. `cuts`: split one VO line into 2–3 shots

```json
"cuts": [
  {"at": 0, "macro": "replay(duel)", "args": {"inner": {"macro": "duel", "args": {"...": "..."}}, "speed": 0.5}, "ui": [{"type": "stamp", "text": "DIVE?", "t": 0.3}]},
  {"at": 2.35, "camera": [{"t": 0, "frame": "cu", "on": "schumacher", "rot": -4}, {"t": 4.94, "frame": "ecu", "on": "schumacher", "rot": -6}],
   "punch": [{"t": 1.17, "mul": 1.3}], "add": {"sfx": [{"t": 1.17, "src": "sfx/impact.wav", "volume": 0.5}]}, "beat": "setup"},
  {"at": 3.0, "macro": "flyover", "args": {"stadium": "highbury", "time": "night", "style": "rise"}, "transition": "zoom",
   "ui": [{"type": "counter", "from": 0, "to": 30, "suffix": "%", "label": "OF ALL WORLD CUPS", "t": 0.05, "dur": 2.3, "y": 420}]}
]
```

Shape of one cut: `{at, macro?, args?, crop?, grade?, camera?, ui?, add?, remove?, punch?, acts?, patch?, transition?, beat?, stingAt?}`.

* `at` (shot seconds) = where the segment starts. Segments run to the next `at` (the last one to the end of the
  VO line). The total length stays the VO line length.
* **Segment with `macro`**: its own shot (built like a plan shot, retimed to the segment length). Its `ui`, `add`,
  `punch`, `camera`, `stingAt` times are **segment seconds** (0 = the cut).
* **Segment without `macro`**: the plan shot *continued* from `at` (`shot.offset = at`): actors, camera, overlays,
  fx, marks, freeze all carry on; overlays already on screen stay on without re-animating. New `camera` keys
  (replace the camera), `ui`, `add`, `punch` are in **segment seconds**; `crop` / `grade` override.
* **`at: 0` with a `macro`** replaces the head of the line: the plan shot itself only appears in the later
  continuation segments (s33: replay of the fall first, then the Schumacher close-up continuing).
  With no `at: 0` cut, the plan shot plays from 0 to the first `at`.
* `transition` defaults to `cut` (the first segment keeps the plan shot's transition). Only the first segment keeps
  `say`; captions are word-driven and unaffected. `beat` defaults to the plan shot's `beat`.
* The macro's own sounds in a continuation are shifted (one-shots before the cut are dropped, beds restart).

### 1f. `beat` and `stingAt` (music)

```json
"beat": "review",
"stingAt": [2.89, 4.21, 5.57, 6.93, 8.05, 9.17]
```

* `beat` (top-level key, or in `patch`, or per cut segment) sets the music section of that shot. Values:

| beat | mood | sound |
|---|---|---|
| `hook` | intro | sparse, toms, no kick |
| `setup` | tension | minor, kick on 1, tension arp |
| `turn` | action | driving drums, stabs; boom on entry |
| `consequence` | triumph | major, full kit; boom on entry |
| `stats` | groove | major, light groove |
| `question` | calm | felt piano, no drums |
| `build` | build | minor, toms |
| `review` | review | **heartbeat**: lub-dub kick, 16th hats at low level, dark Phrygian pad (lpf 900 Hz), tension arp; a riser leads into it |
| `drop` | drop | **hard silence** (v7): music, drums, bass and their reverb tails are cut by a 30 ms cosine fade that ends on the drop's first frame; crowd/ambience beds (`crowd_bed`, `room_tone`, `boots_run`, `crowd_chant`, `tunnel_steps`, `heartbeat`) are muted for the whole drop and fade back in 0.15 s after it; any other automatic cue that started before the drop is cut at its start. Sounds that START inside the drop (a `var` pill's beep, plan `sfx`, the verdict stamp) play: that is the hit in the silence. Then a boom (gain 0.8) on the first frame of the next section; a short riser inside the drop when the next is action/triumph/review |

  A mood name (`intro`, `tension`, `action`, `triumph`, `groove`, `calm`, `review`, `drop`, `build`) is also accepted
  as `beat`. An unknown value stops `scripts/music.mjs` with an error.
* **If any shot has a `beat`, the plan rules the whole score**: a shot without `beat` keeps the previous shot's mood
  (the first shots default to `intro`). Nothing is guessed from shot content. So set `beat` on every shot where
  the mood changes; repeating it on following shots is optional.
* Neighbouring shots with the same mood merge into one section. Sections shorter than 1.5 s join the previous one,
  **except** `drop` and `review` (and nothing merges into a drop). Section starts snap to the beat grid, except at a
  drop: a drop starts and ends exactly on its cuts, so the boom lands on the picture.
* `stingAt` (shot seconds; per cut segment = segment seconds): a tom + kick hit in the music at each time (the
  recount: one per flip, so the build climbs). Use it only on build-ups; tally flips already get their SFX (§6).
* Run `node scripts/music.mjs VarWorldCups` after any plan change that moves beats.
* **Chapters (v7).** `episode.chapters` (VarWorldCups: from the VO chapters, `CHAPTER_MUSIC` in
  `src/episodes/var-world-cups.ts`) gives each chapter its own key (semitones) and tempo (bpm) offset, a level
  offset (dB, 0.4 s ramp) and optionally `style: 'piano'` (piano-led, no drums; c4_nochange). Sections never merge
  across a chapter start. The music is brought to −20 LUFS with one static gain, so these levels and the drops survive.
* **VO re-pacing (v7).** `python3 tools/vo/repace.py <spec>` (spec: `tools/vo/specs/var-v7.json`; checks:
  `tools/vo/test_repace.py`) time-stretches chapters (atempo), changes chapter end gaps, inserts silence before /
  after / inside lines, and moves every plan time of the touched lines with the words (macro `args` excepted: the
  retime rescales them). A pre-pause or an inside-line pause only stretches the macro (retime): if the picture must
  wait for the word, move the macro's own keys in `args` by hand.
* **Frame grid (v7).** Each VO line now ends on the frame nearest its VO end (the last segment of the line absorbs
  the rounding of its cuts), so the picture no longer drifts against the voice (v6: up to 0.15 s).

---

## 2. Transitions

`transition`: `cut` · `whip` · `zoom` · `glitch` · `fade` · `flash` · **`wipe`** (new).

```json
"patch": {"transition": "wipe", "wipeLabel": "PARALLEL PITCH · REPLAY"}
```

* `wipe` = broadcast replay stinger: a wide skewed accent-yellow band (dark leading stripe, white trailing stripe)
  with `wipeLabel` (default `PARALLEL PITCH · REPLAY`) sweeps right → left; it starts 6 frames before the cut (on the
  outgoing shot) and fully covers frames −1, 0, +1 so the cut happens under it. 13 frames in all. Automatic whoosh.
  Use it on every entry into a replay. Not on the first shot.
* **Macro defaults changed** (white flashes are now rare): `replay()` → `wipe` (so `replay(X)` and `replayFreeze`
  enter with the stinger), `versus` → `whip`, `trophyLift` → `cut`, `goalSequence` celebration → `cut`,
  `refereeCall.0` → `cut` (was whip). `flash` is only used where the plan sets it (memory/climax: s00, s91, s94).
* In-shot flashes: `duel` no longer flashes white on contact (the warm `impact` blink stays); a `duel`/`replayFreeze`
  freeze gives a 0.08 s cold blue blink (`#9fd8ff`); `headlineInsert` has no flash. Put any other flash in
  `add.fx` with a `color`.

---

## 3. UI (overlays): new types and fields

All `t` / `dur` are shot seconds as before. The sub-times below (`flips[].t`, `rowAt`, `at`, `countAt`, `revealAt`)
are written in **shot seconds** in the plan; the interpreter makes them relative to the overlay's `t`.
(Old rule kept: `var.at` may be written in shot seconds; it is converted when it is larger than `t`.)

### 3a. `var`: tinted verdict flash (automatic)

```json
{"type": "var", "verdict": "NO GOAL", "t": 0.3, "at": 1.22, "flash": true, "color": "#ff3b3b"}
```

When the verdict lands, a full-screen flash in the verdict colour (0.22 s, 60 %) plays under the stamp. Colour:
red `#ff3b3b` when the verdict contains `NO`, `RED`, `OFF`, `DISALLOW`, `OVERTURN` or `CANCEL` (NO GOAL, RED CARD,
OFFSIDE, DISALLOWED, NO PENALTY), green `#2fe6a0` otherwise (GOAL, PENALTY, GOAL STANDS). `color` overrides,
`flash: false` turns the flash off. `verdict: "CHECKING", at: 99` = a check with no verdict in this shot (as before).
**Do not add a separate flash fx for a verdict.** (A shake is not automatic: `add.shake` at the verdict time.)

### 3b. `tally`: big grid, deal-in, animated flips

```json
{"type": "tally", "t": 0.05, "y": 540, "scale": 2, "rows": 2, "deal": true,
 "flipped": [1966], "hot": [1966, 1974, 1986, 1990, 2002, 2006],
 "flips": [{"year": 1974, "t": 4.21}, {"year": 1986, "t": 5.57}]}
```

* `scale` (default 1): tile size ×. `rows`: `1` (default, one strip, `y` = **top** of the strip, default 5 % down) or
  `2` (2 × 10 grid, `y` = **centre** of the grid, default the frame centre). Width is capped to 94 % of the frame.
* `deal: true`: the 20 tiles drop in left to right over 0.6 s (`i × 0.03` s each) instead of a fade.
* `flipped`: years shown as `?` from the start. `flips`: years that flip on screen at shot second `t` (the tile folds
  shut, turns to `?`, a white blink, a pop, a shake that settles). `hot`: outlined years.
* **One tally overlay for the whole shot** now (s88): no more chain of 7 overlays. The old chain still works.

### 3c. `counter` badge: TROPHIES IN PLAY n/6

```json
{"type": "counter", "style": "badge", "label": "TROPHIES IN PLAY", "from": 2, "to": 3, "of": 6, "t": 0.0, "at": 2.31, "corner": "tr"}
```

A corner pill `LABEL  from/of` that flips to `to/of` at shot second `at` (fold, white blink, pop). `corner`:
`tr` (default) · `tl` · `br` · `bl`; `y` overrides the vertical position; `color` = number box colour (accent).
`prefix` / `suffix` work. Omit `from` for a static badge. To keep the badge on screen across shots, repeat it in
each shot with `from` = `to` (no flip, no sound) and change it only in the shot where the count changes.
The old big centred counter (`style` omitted or `"big"`) is unchanged.

### 3d. `decide`: "YOU'RE THE VAR"

```json
{"type": "decide", "options": ["PENALTY", "DIVE"], "answer": 0, "t": 1.4, "countAt": 2.1, "step": 0.75, "count": 3,
 "revealAt": 4.4, "note": "THE REAL CALL: PENALTY", "title": "YOU'RE THE VAR", "colors": ["#ff3b3b", "#2fe6a0"], "freeze": true}
```

* Screen dims with scanlines, header pill `title` (default `YOU'RE THE VAR`), 2 or 3 buttons (`options`, left to
  right), a ring countdown `count`…1 (default 3) starting at `countAt` (default `t + 0.7`), one number per `step`
  (default 0.75 s); at `revealAt` (default `countAt + count × step`) the `answer` button fills with its colour, gets a
  tick and pops, the others dim with a strike, a flash in the answer's colour, and `note` appears under the buttons.
* `answer` omitted = open poll (e.g. `title: "ONE TITLE GOES", options: ["1966","1986","1990"], note: "COMMENT YOUR CALL"`):
  nothing is lit, only the note appears.
* `freeze` (default true): the picture freezes at `t` (actors, camera, ball stop; overlays keep running). Ignored
  on split screens. Set `freeze: false` to keep the shot moving.
* Lay the VO so the reveal lands on the answer word; `colors` default red / green / accent.

### 3e. `stat.rowAt`

```json
{"type": "stat", "title": "BATTISTON", "rows": [["Teeth", "broken"], ["Ribs", "cracked"], ["Vertebra", "damaged"]], "t": 0.2, "rowAt": [1.18, 2.14, 3.18]}
```

Each row slides in at its shot second (one overlay, rows on words). Without `rowAt` rows stagger as before.

---

## 4. Macro args

| macro | new arg | meaning |
|---|---|---|
| `varMonitor` | `ref: "<roster id>"` | referee look (table below). The actor id stays `referee`. |
| `varMonitor` | `pushIn: {"from": 2.4}` | after `from` (macro seconds; equals shot seconds when `args.dur` = the VO line) the camera pushes into the monitor and ends with the screen filling the 16:9 window 0.12 s before the cut (match cut into a full-frame replay on the next shot, `transition: "cut"`). The ref does not point late, and an extra whoosh plays 0.5 s into the push. |
| `refereeCall` | `ref: "<roster id>"` | referee look; actor id stays `referee` (camera `on`, plan `acts.referee`). |
| `refereeCall` | `whistleAt: 0` | whistle time in macro seconds (default 0.4; scaled by the retime, 0 stays 0). Whistle gain is now −8 dB. |

**Referee roster ids** (`src/rig/roster.ts`, all in the referee kit):

| id | look |
|---|---|
| `referee` | bald, light skin (the old ref; keep for Jack Taylor) |
| `ref_hair_dark` | full wavy brown 1970s hair, fair skin |
| `ref_moustache` | black receding hair, moustache + goatee, tan skin |
| `ref_grey` | grey hair, older (bags, lines), pale skin, heavier |
| `ref_young` | short black buzz, brown skin, young, slim |
| `linesman` | dark short hair, tan skin |

`acts` keyed by the roster id (old plans) still match; `acts.referee` is the safe key.

Known stadium ids for `flyover` / arena shots: `oldtrafford`, `campnou`, `bernabeu`, `bernabeu2022`, `anfield`,
`signaliduna`, `highbury`, `stadedefrance`, `soccercity`, `lusail`. (`wembley` does **not** exist: var-edit.md
§1 s89 uses it; use `highbury`.)

---

## 5. Audio mix

* Episode `audio`: `{voice, music, musicVolume: 0.5, duckDb: -6}` (set in var-world-cups.ts). `duckDb` (new,
  default −9) is how far music and crowd beds dip under the voice.
* Engine levels (all episodes): crowd bed −14 + hype × 5 dB (was −17), whip whoosh −15 (was −13), referee whistle
  −8 (was −4), studio sets get a room-tone bed at −24.
* Mastering: the long-render workflow runs `node scripts/master.mjs out/<Id>-raw.mp4 out/<Id>.mp4` (default
  −14 LUFS integrated, −1 dBTP). It now re-measures the written file and, if loudnorm fell back to dynamic mode
  and missed by more than 0.5 LU, applies one corrective gain + limiter pass (tested: −21.1 → −14.2 LUFS, −1.3 dBTP).

---

## 6. Sound effects

Files in `public/sfx/` (new ones synthesized by `python tools/sfx/synth.py`, rows in `public/sfx/LICENSES.md`).
CueIds for `cues` / file names for `sfx`:

| CueId / file | sound |
|---|---|
| `var_beep` (`sfx/var_beep.wav`) | two-tone VAR check chime, 0.4 s |
| `stamp` (`sfx/stamp.wav`) | heavy rubber stamp, 0.3 s |
| `impact` (`sfx/impact.wav`) | cinematic sub hit with 1.2 s tail |
| `riser` (`sfx/riser.wav`) | 2.0 s riser ending on a clean cut (place it so it ends on the hit: `t = hit − 2.0`) |
| `glitch` (`sfx/glitch.wav`) | 0.25 s bit-crushed stutter |
| `tile_flip` (`sfx/tile_flip.wav`) | split-flap flip, 0.15 s |
| `heartbeat` (`sfx/heartbeat.wav`) | lub-dub, 1.6 s; as a cue with `dur` it loops (not ducked) |
| existing | `crowd_bed`, `crowd_swell`, `crowd_chant`, `crowd_despair`, `kick` (`kick_1..3.wav`), `header`, `net`, `post`, `whistle_short`, `whistle_final`, `boots_run`, `tunnel_steps`, `room_tone`, `shutter`, `whoosh`, `paper`, `tick` |

### Automatic sounds: do NOT place these by hand

`src/engine/sound.ts` adds these from the shot itself. Placing them again in `add.sfx` / `add.cues` doubles them.

| trigger | sound (gain) |
|---|---|
| `ui` `stamp` | `stamp` at `t + 0.06` (**−15**, v7: stamps are punctuation; −6 is kept for verdicts) |
| `ui` `var` | `var_beep` at `t` (−12); if the verdict lands inside the shot: `stamp` (−6) + `impact` (−6 red verdict / −9 green) at the verdict |
| `ui` `chapter` | `impact` (−9) + `whoosh` (−14) at `t` |
| `ui` `tally` | `tile_flip` at `t` when `t > 0.05` and no `deal` (−10); with `deal`: a soft `tile_flip` every second tile (−20); every `flips` year: `tile_flip` (−8) |
| `ui` `score` | `tile_flip` at `t` when `t > 0.05` (−10) |
| `ui` `counter` badge | on the change (`at`): `tile_flip` (−8) + `stamp` (−15) |
| `ui` `counter` big | `tick` every 0.12 s while counting (−22, max 14) |
| `ui` `lowerThird` | faint `whoosh` (−26) |
| `ui` `headline` | `paper` (−7) |
| `ui` `clock` | `tick` every second (−14) |
| `ui` `decide` | `var_beep` at `t` (−10), `tick` per count number (−8), at the reveal `stamp` (−6) + `impact` (−9); open poll: `stamp` (−6) only |
| `transition` `whip` / `zoom` / `glitch` / `wipe` | `whoosh` −15 / `whoosh` −18 / `glitch` −12 / `whoosh` −12 at the cut |
| split screen | `whoosh` (−12) |
| set `stadium` / arena | `crowd_bed` (−14 + hype × 5), ducked |
| set `studio` / `locker` / `tunnel` | `room_tone` −24 / `room_tone` −18 / `tunnel_steps` −11 |
| actor holding a trophy | `whistle_final` + `crowd_chant` bed |
| macros | `duel` (kick/header + crowd at contact, shutter on a freeze), `replayFreeze` (shutter), `varMonitor` (whoosh, ticks; extra whoosh with `pushIn`), `refereeCall` (whistle; crowd on the reaction), `goalSequence` (kick, net/post, swell), `crowdCutaway` (swell / despair) |

Still placed by hand (var-edit.md §4f): risers into big moments, `impact` on a first frame or a key word, whistles
that are not a `refereeCall`, `crowd_swell` / `crowd_despair` / `net` that the macro does not make, `heartbeat` under
a review when the music is thin, `paper`, extra `stamp`s on the recount (the flips' own `tile_flip` is automatic).

---

## 7. v7 plan-pass additions (generic, used by the VAR v7 director pass)

| feature | where | use |
|---|---|---|
| `ActorSpec.silhouette` | `types.ts`, `Scene.tsx` ActorView | `true` or `{color, rim}`: the whole actor (kit, face, held trophy) is flooded with `color` (default `#07080b`) by an SVG filter, with a thin rim-light crescent of `rim` (default `#cfe6ff`) on the upper-right edge. Mystery figures with no face and no kit visible. |
| `trophyLift` arg `silhouette` | `macros.ts` | sets `silhouette` on all three lifters. Give the mystery shot the real team's kit/faces (hidden) and the reveal the same `who`/`mates`/kit without it, so the reveal reads as an unmasking (VAR L03/L69). |
| mark `crack` | `types.ts` MarkSpec, `Scene.tsx` Marks | `{type: 'crack', at: MarkPt[], t, r?: 80, color?: '#ff3b3b', glyph?: '?', dur?}`: 7 zigzag crack lines burst out of the point (drawn on over 0.16 s), the optional glyph pops beside it. For a cup in a `lift`: `at: [{actor, joint: 'handL', dy: -70}, {actor, joint: 'handR', dy: -70}]`. Plan: `add.marks`. |
| pose `earpiece` | `rig/poses.ts` | the referee listening to the VAR: right hand flat beside the head at ear level, elbow out, face clear (the old `thinking` read as a hand over the face). `varMonitor` now uses it. Pair it with a small green ring on `{actor, joint: 'handR'}`. |
| tally `turn: true` | `ui/Overlays.tsx` | flips (and `flipped` items) turn the tile a half turn and leave it **upside down** with its code (no `?`); white blink, pop and shake as before. "The cabinet gets turned upside down." |
| stamp width | `ui/Overlays.tsx` | the stamp box grows with the text (`max(360, 45 × chars + 60)`), so `CLEAR & OBVIOUS?` / `1930–2014` no longer overflow it. |
| `duel` args `board`, `boardColor` | `macros.ts` | LED board text of the box set (one per chapter: `MÜNCHEN 1974 • WM-FINALE • `). |
| plan spec `filter` | `var-world-cups.ts` `build()` | a CSS filter on any built spec, including a split half (`args.a.filter`); overrides `replay()`'s own. 1974 replays: `saturate(0.75) sepia(0.1) contrast(1.12)` keeps the Dutch orange (plan shots can also use `patch.filter`). |

VO: `tools/vo/specs/var-v7.json` now also holds `{"match": "Penalty, or dive?", "post": 1.0}` (the OUR CALL? beat);
it was re-applied from the `*.pre-repace.*` originals, so the stretch is not stacked (326.98 s).

Plan notes for these shots: a `var` pill's beep never on the first frame of a drop (L42: `t` after the first word);
in a line with a pre-pause the reaction pose and the verdict go on the word (`acts` from the verdict time, L15/L42);
a cut segment's own macro is retimed to the segment, so a goal that must land on a word is its own segment starting
about 0.6 s before the word (L63: the net at 1.61 for "goal" 1.53).
