# VAR at Every World Cup: edit review (pacing, motion, sound)

Reviewed: `VarWorldCups_v5.mp4` (6:23.7, 97 shots), `v5_audio.wav`, `review4/` (194 frames), `docs/var-shots.json`,
the built episode (bundled `src/episodes/var-world-cups.ts` and dumped every shot's transition, camera keys, fx and cues),
`src/engine/sound.ts`, `scripts/music.mjs`, `tools/music/compose.py`, `public/sfx`.
This review covers the edit only. Accuracy was checked in var-review*.md.

Scores: **edit pacing 6/10 · sound 3.5/10 · visual variety 5.5/10** (overall about 5/10).
The pictures are good: rigs, kits, stamps, VAR banner, tally strip. The edit is the problem. One shot sits on every VO
line, and most hold a near-locked camera. A flat music bed sits too low to hear. The SFX layer never marks the moments
the video is about: no beep when a check starts, no hit when a verdict lands, no flip when the tally changes.

---

## 0. How to apply this file (read first)

`var-world-cups.ts` spreads `plan.patch` over the built shot with `{...out, ...patch}`. Any array you put in `patch`
(`fx`, `camera`, `cues`, `shake`, `marks`) **replaces** the macro's array; it does not add to it. Example: s33's
`patch.fx` has already replaced rivalReaction's fx. To keep the macro's work, this file uses three small plan keys that
the interpreter does not have yet. They are about 25 lines in `var-world-cups.ts` (engine change E1):

| key | meaning | implementation (in the `.map` after `retime`) |
|---|---|---|
| `add: {fx?, sfx?, cues?, shake?, marks?}` | append to the macro's arrays | `for (const k in p.add) out[k] = [...(Array.isArray(out[k]) ? out[k] : out[k] != null ? [out[k]] : []), ...p.add[k]]` (if `shake` is a number, turn it into `[{t:0,amt:n,dur:out.dur}]` first) |
| `punch: [{t, mul, rot?}]` | jump-cut punch-in/out inside a shot (2D sets only; arena shots ignore it) | for each p, sorted by t: sample the camera at `t-1/30` (same interpolation as Scene.tsx) and insert that key unchanged; insert a copy at `t` with `zoomMul = (zoomMul??1)*mul` and `rot += rot`; multiply `zoomMul` (and add `rot`) on every later key. Result: a hard 1-frame reframe, the "second angle" cut that Ricks Clips uses on every key noun. |
| `cuts: [{at, macro?, args?, crop?, camera?, ui?, add?, transition?}]` | split one VO line into 2–3 shots | build the main shot as now. For each `at` boundary, make a segment of length `len = next.at - at`. A segment with `macro` → `retime([build(spec)],[len])[0]` with its own ui/add. A segment without `macro` → the same shot continued: `warp: [{t:0, at: at}, {t: len, at: at+len}]` (compose with the shot's own warp), `ui`/`sfx`/`cues`/`fx`/`marks` filtered to `t >= at` and shifted by `-at`, plus that segment's `camera`/`crop`. Set `transition` (default `cut`). Only the first segment keeps `say`. Captions are word-driven, so they are not affected. Expand after `retime` so `VO.durs` still matches 97 lines. |

Also: `beat` (scalar) goes in `patch` as it is (`music.mjs` already reads `shot.beat`). `sfx` entries use
`{t, src: 'sfx/<file>.wav', volume}`. `t` is in final shot seconds (the patch is applied after retime). `volume` is
linear and not ducked: 0.5 = -6 dB, 0.35 = -9 dB, 0.25 = -12 dB.

Times below come from the VO word onsets in `src/episodes/vo/VarWorldCups.json`, as seconds into the shot.

---

## 1. Shot-length rhythm

**Measured.** 97 shots: mean 3.96 s, median 3.9 s. Distribution: <2 s: 5 · 2–3 s: 21 · 3–4 s: 23 · 4–5 s: 25 ·
5–6 s: 15 · 6–8 s: 7 · >8 s: 1. Cuts per minute: 18 / 15 / 15 / 17 / 15 / 12 / 5 (by minute).
The problem is not the average but the **metronome**. Every cut falls on a sentence boundary, because there is one shot
per VO line. Inside the sentence the frame does not change: 61 of 97 shots have a camera that moves less than 10 %
(`mcu→cu`, `zoom 1.00→1.06`, or no keys). The viewer learns "the picture changes when he stops talking". Tier-1 explainers
change the frame on the key noun, about every 2–2.5 s. Target: about 150 visual changes (cuts + punch-ins) instead of 97.
That means about 50 `punch` keys and 6 `cuts` splits. Each one is listed below.

**Measured motion** (4 fps grey frame difference per shot, median; crowd shimmer alone gives about 5): near-static (<3)
shots are s04, s19, s20, s32, s44, s48, s65, s69, s71, s80*, s83*, s84, s86, s89, s93. Asterisk: the shot moves, then
freezes for about 5 s.

### 1a. Long (≥6 s) or static (≥3.5 s, no real move) shots and their fixes

| shot | time | dur | problem | fix (plan fields) |
|---|---|---|---|---|
| s05 | 0:11.8 | 5.9 | slow orbit + one stat card, nothing after 0.4 s; joined to s06 by a fade to black → **retention dip at 0:12–0:23 straight after a strong hook** | `patch.transition:'zoom'`; `args.style:'swoop'`; `ui += [{type:'stamp',text:'2014',t:2.49,x:1480,y:300},{type:'stamp',text:'2018',t:4.73,x:1480,y:300,color:'#2fe6a0'}]` (stamp SFX come from rule R1, §4) |
| s06 | 0:17.7 | 5.4 | second drone orbit in a row, joined by a fade | `patch.transition:'cut'`; `cuts:[{at:3.1, macro:'brandSting', args:{dur:2.3}, ui:[{type:'tally',flipped:[],hot:[],t:0.05,y:470,scale:2,rows:2}], add:{sfx:[{t:0.05,src:'sfx/tile_flip.wav',volume:0.4}]}}]`: "1930 to 2014" lands on the 20 tiles dealt onto the screen (introduces the device the recount pays off; needs tally `scale/rows`, E3) |
| s19 | 1:06.4 | 5.8 | same Hurst replayFreeze as s15, freezes at 0.7 s and then sits still for 5 s (`zoomTo 1.1` is almost no push) | see Signature 1: `args.zoomTo:2.2`, `args.shot.crop:{cx:700,cy:1560,w:1300}` (goal-line camera angle, so it is not s15 again), `ui[stat].t:1.6, y:150, dur:2.2`, `add.sfx` riser/stamp |
| s20 | 1:12.2 | 4.5 | headline card, diff 1.9: still | `punch:[{t:1.42,mul:1.25},{t:3.26,mul:1.35,rot:-3}]` ("ball", "And that is the rule"); `ui += [{type:'stamp',text:'THE RULE',t:4.0,x:1450,y:640}]`; remove `patch.camera` (zoom 1.55→1.62) and let the macro push 1.35→1.5 run |
| s32 | 1:59.2 | 4.5 | 2nd headlineInsert, still | replace the macro: `macro:'portrait', args:{who:'extra7',kit:'netherlands1974',number:14,pose:'shrug',expr:'smug',pose2:'thumbsUp',expr2:'grin',frame:'mcu',set:{type:'stadium',time:'day',blur:6}}`, `punch:[{t:2.29,mul:1.4}]` ("might not"), keep both tallies (the `?` on 74 lands at 2.29 with `tile_flip`) |
| s33 | 2:03.7 | **7.3** | the longest close-up in the film, one slow push | `cuts:[{at:2.35, camera:[{t:0,frame:'cu',on:'schumacher',rot:-4},{t:4.94,frame:'ecu',on:'schumacher',rot:-6}], transition:'cut'}]`; the first segment (0–2.35, "not about a dive") becomes `macro:'replay(duel)'` of the 1974 Hölzenbein fall at speed 0.5 with `ui:[{type:'stamp',text:'DIVE?',t:0.3}]`; `punch` in segment 2 at 1.17 ("brutal" = 3.52 − 2.35) mul 1.3; replace `patch.cues` with `add.sfx:[{t:3.52,src:'sfx/impact.wav',volume:0.5}]` plus a heartbeat (§4) |
| s37 | 2:23.6 | 4.4 | stat card on a fallen player, camera 1.00→1.04 | sync each row to its word: three `stat` overlays with 1/2/3 rows at t 1.18 / 2.14 / 3.18 (same trick as the tally), each with `{src:'sfx/stamp.wav',volume:0.3}`; `punch:[{t:1.18,mul:1.1},{t:2.14,mul:1.1},{t:3.18,mul:1.15}]` |
| s44 | 2:45.1 | 4.1 | 3rd headlineInsert, still | replace with a teaser: `macro:'replayFreeze', args:{shot:<s47 duel spec>, freezeAt:0.3, ring:'contact', label:'MEXICO 86', zoomTo:1.8}`: the fist freezes on "handball" (1.70) |
| s48 | 3:00.3 | 4.0 | bokeh celebration, diff 2.9 | `punch:[{t:1.55,mul:1.35}]` ("Maradona calls it…") |
| s65 | 4:01.8 | 4.2 | studio stat, still | `punch:[{t:2.94,mul:1.3}]` ("two penalty shoot-outs"); `ui += [{type:'stamp',text:'PENS × 2',t:3.62,x:1500,y:700}]` |
| s71 | 4:24.9 | 5.0 | bokeh GOAL verdict, then 3 s of nothing | `punch:[{t:2.73,mul:1.3,rot:3}]` ("And the bracket opens wide"); lower third moved to t 2.8 |
| s75 | 4:42.8 | 6.3 | 1.5 s of running before any words; same fall as s27/s59 | `crop:{cx:620,cy:1500,w:1500}` (low, tight); `punch:[{t:3.23,mul:1.2}]` ("Last seconds"); `ui += [{type:'clock',from:5580,to:5588,t:3.2,dur:2.6,label:'90+3'}]`; whistle at 5.6 (§4) |
| s80 | 5:01.6 | 6.4 | headbutt at 1.4, then frozen 4.9 s | `args.slowmo:true, args.freezeAt:3.3` (let Materazzi fall in slow motion); `patch.freezeCam:{t:3.4,zoom:1.4,dur:1.2}`; `punch:[{t:4.76,mul:1.25,rot:-3}]` ("VAR changes nothing") |
| s83 | 5:19.2 | 6.0 | kick at 1.05, then frozen 4.9 s | `args.slowmo:true, args.freezeAt:2.6`; `patch.freezeCam:{t:2.7,zoom:1.5,dur:1.0}`; `punch:[{t:3.82,mul:0.8}]` (pull *out* on "And Spain win…": a variation) |
| s84 | 5:25.2 | 3.9 | studio versus, diff 1.9 | `punch:[{t:1.78,mul:1.3}]` ("It doesn't rewrite") |
| s88 | 5:37.8 | **10.7** | the longest shot in the film, at its payoff: a small 20-tile strip over a slow orbit | Signature 3 (§5) |
| s89 | 5:48.4 | 6.3 | studio stat, diff 1.6: the stillest long shot in the video | `cuts:[{at:3.0, macro:'flyover', args:{stadium:'wembley',time:'night',style:'rise',dur:3.3}, ui:[{type:'counter',from:0,to:30,suffix:'%',label:'OF ALL WORLD CUPS',t:0.05,dur:2.3,y:420}], transition:'zoom'}]`; segment 1: `punch:[{t:1.45,mul:1.3}]` ("Six what-ifs") |
| s93 | 6:06.0 | 4.7 | studio stat, still | `punch:[{t:2.13,mul:1.3}]`; `ui += [{type:'stamp',text:'1966 · LOST',t:1.25,x:1450,y:640},{type:'stamp',text:'74 · 90 · WON?',t:4.13,x:1450,y:820,color:'#2fe6a0'}]` |
| s23 s54 s67 | 1:21.6 / 3:21.7 / 4:10.0 | 3.3 / 2.9 / 3.5 | camera mcu→mcu, locked | punch on the key word: s23 `{t:1.76,mul:1.35}` ("suddenly"); s54 `{t:2.03,mul:1.3}` ("not 2-1"); s67 `{t:2.56,mul:1.4,rot:-3}` ("Remember that") |
| s34 s57 | 2:11.0 / 3:32.0 | 6.0 / 6.4 | chapter card plus flyover: fine, motion is good | trim the chapter card `dur` 2.2→1.7 so the stadium arrives on the place name |

More punch-ins (2D shots that hold one frame across two clauses): s13 `{t:2.30,mul:1.3}` ("2-2"), s16 none (split),
s22 `{t:1.30,mul:1.25}`, s24 `{t:2.08,mul:1.35}` ("Hold on to Germany"), s31 `{t:1.97,mul:1.3}`, s38 `{t:1.28,mul:1.3}`
("No punishment"), s43 `{t:2.36,mul:1.3}`, s55 `{t:1.91,mul:1.3}`, s56 `{t:2.31,mul:1.3}` ("wrong end"), s61 `{t:1.26,mul:1.3}`,
s62 none (it freezes), s73 `{t:1.51,mul:1.3}` ("got it wrong"), s81 `{t:4.86,mul:1.25}` ("Nothing to fix"),
s90 none (1.1 s), s95 `{t:2.25,mul:1.35}` ("It would change who…"), s96 `{t:1.61,mul:1.3}` ("which title").

---

## 2. Repetition viewers will notice

| # | template | where | why it shows | fix |
|---|---|---|---|---|
| 1 | **varMonitor**: same ref, same walk-in, same push 1.5→2.02, same ticks | s03, s29, s39, s49, s63, s77 (6×) | it is the format's recurring beat, and it never varies | keep s03/s29 as they are. **s39** reverse move: `patch.camera:[{t:0,x:660,y:1090,zoom:2.6},{t:2.2,x:520,y:1230,zoom:1.55,ease:'inOut'}]` (start on the screen, pull back to the ref). **s49**: push into the monitor (Signature 2). **s63**: `camera:[{t:0,x:520,y:1230,zoom:1.6,rot:-4},{t:4.0,x:660,y:1090,zoom:2.1,rot:-2}]` + `ui += {type:'clock',from:5100,to:5104,t:0.2,label:'85\''}`. **s77** → `splitScreen` a = varMonitor, b = `replayFreeze` of the Grosso fall, labels `['VAR','THE DIVE?']` |
| 2 | **same bald referee** for Dienst, Taylor, Corver, Bin Nasser, Codesal (and the generic refs) | s02, s18, s28, s39, s40, s49, s63, s77 | the lower thirds name five different men; the face is the same | add 3 referee looks to the cast (`ref_hair_dark`, `ref_moustache`, `ref_grey`); Taylor stays bald. Pass them as `args.ref` / `args.who` |
| 3 | **duel fall frame** (attacker sprawled to the right, defender face-down) | s27b, s59b, s75b, s92b, s30 | three of them look almost identical | s27 as it is. s59: `crop:{cx:700,cy:1450,w:1500}` + `punch:[{t:0.98,mul:1.3,rot:4}]` ("down"). s75: low tight crop (above). s92: the split already varies it |
| 4 | **trophyLift trio** (3 men, centre circle, same push) | s00, s07, s42, s76, s94 | 5×; s42 sits next to s43 (Zoff holding a trophy again) | s42: `crop:{cx:540,cy:1150,w:1500}` (tight on Zoff) + `punch:[{t:1.9,mul:1.25}]`. s76 → `crowdCutaway` (Italy colours, joy) with the bug. Keep s00/s07/s94 |
| 5 | **"trophy-hug portrait + tally strip"** | s10, s23, s43, s55, s67 | same pose and framing; the line is always "X is back up for grabs" | change the pose and set each time: s23 `pose:'handsOnHead'` on bokeh; s55 `set:{type:'studio'}`, `pose:'point'` at the tally; s43 keep; s67 is the suit, already different |
| 6 | **headlineInsert** (paper card on bokeh) | s20, s32, s44 | 3× in 92 s | keep s20 only (above) |
| 7 | **Hurst replayFreeze** | s15, s19, s91 | s15 and s19 are 12 s apart with the same angle | s19 becomes the goal-line close-up (above). s91 is a deliberate callback: keep it |
| 8 | **bokeh alt-timeline jump** (4 men, confetti) | s41, s64, s87 | identical choreography | s64 → `clockShot` 90:00 → extra time (`from:5400,to:5410,label:'EXTRA TIME'`), so the alt timeline is shown, not cheered. s87 → `brandSting` + big tally (lead-in to Signature 3) |
| 9 | **studio statReveal** (spotlight, purple) | s65, s89, s93 (and s37 in a stadium) | static, same box | punches and cuts above; also give `color` a different value each time (`'#1f3a5f'`, `'#3b1f6e'`, `'#5f1f2a'`) |
| 10 | **goal-mouth wide** | s08, s14, s53, s66, s81 | acceptable, but s53/s66/s81 are the same lens | s81 `crop:{cx:540,cy:1450,w:1700}`; s66 `punch:[{t:2.0,mul:1.4}]` on the save |

Keep: chapter cards (a series device), the PARALLEL PITCH LED board, the VAR banner, the tally strip.

---

## 3. Pattern interrupts: windows of 3 s or more with nothing new

Measured on the built episode. Each window has no cut, no new overlay, no fx and no hit cue (beds and slow camera
drift are not counted). 23 windows. The worst are listed first; the fix for each is in §1/§4 unless written here.

| window | len | shot | fix |
|---|---|---|---|
| 5:48.7–5:54.7 | **6.0** | s89 | `cuts` at 3.0 + punch (§1) |
| 0:12.2–0:17.7 | **5.5** | s05 | stamps 2014/2018 (§1) |
| 4:19.5–4:24.9 | **5.5** | s70 split | the labels "GOAL 1/2: RULED OUT" are on from t=0; give them `t:3.95` ("ruled out") so they slam in on the word; `add.sfx:[{t:3.95,src:'sfx/stamp.wav',volume:0.5},{t:1.33,src:'sfx/whistle_short.wav',volume:0.25}]` |
| 2:03.7–2:08.3 | 4.6 | s33 | `cuts` at 2.35 (§1) |
| 1:12.2–1:16.7 | 4.5 | s20 | punch 1.42 / 3.26 + stamp (§1) |
| 6:06.3–6:10.7 | 4.4 | s93 | stamps 1.25 / 4.13 (§1) |
| 2:23.8–2:28.0 | 4.2 | s37 | rows on words (§1) |
| 0:35.3–0:39.3 | 4.1 | s11 | `ui += {type:'stamp',text:'GOAL?',t:2.65,x:1450,y:520}`; `add.sfx` riser from t 2.0 (into the chapter card) |
| 2:45.1–2:49.2 | 4.1 | s44 | replayFreeze teaser (§1) |
| 3:27.9–3:32.0 | 4.1 | s56 | punch 2.31 |
| 0:54.5–0:58.6 | 4.0 | s16 split | `ui += [{type:'stamp',text:'GOAL',t:0.98,x:480,y:300,color:'#2fe6a0'},{type:'stamp',text:'SINCE 1966',t:2.5,x:1450,y:820}]` + `crowd_swell` at 0.98 |
| 4:02.0–4:06.0 | 4.0 | s65 | punch + stamp (§1) |
| 1:36.4–1:40.2 | 3.8 | s26 | `ui += {type:'stamp',text:'TOTAL FOOTBALL',t:2.37,x:1400,y:300,color:'#ff8c1a'}` |
| 3:48.6–3:52.4 | 3.7 | s61 | punch 1.26 |
| 1:55.6–1:59.2 | 3.6 | s31 | `ui += {type:'score',home:'FRG',away:'NED',hs:0,as:1,t:2.65,dur:1.9}` + punch 1.97 |
| 4:13.8–4:17.5 | 3.6 | s68 | `fx` speedLines at 2.34 ("come thick and fast") + riser into s69 |
| 6:00.1–6:03.7 | 3.6 | s92 split | move `var CHECKING` from t 3.6 to 1.65 ("1990") |
| 2:13.6–2:17.0 | 3.4 | s34 | trim the chapter card (§1) |
| 2:51.8–2:55.0 | 3.3 | s45 | trim the chapter card to 1.7; crowd_chant bed rises under "Argentina against England" |
| 1:25.3–1:28.5 | 3.2 | s24 | punch 2.08 |
| 2:41.9–2:45.1 | 3.2 | s43 | punch 2.36 |
| 3:14.4–3:17.6 | 3.2 | s52 | `add.fx:[{type:'speedLines',t:1.81,dur:1.6}]`; `add.sfx` 4 dribble touches `kick_2` volume 0.3 at 1.9 / 2.3 / 2.7 / 3.1, `crowd_swell` 0.6 at 3.93 ("Goal of the Century") |
| 5:30.7–5:33.8 | 3.1 | s85 | riser (§4) |

---

## 4. Sound design

### 4a. What it is now (measured)

* **Music bed is flat.** `public/music/VarWorldCups.mp3` short-term loudness in 10 s blocks: −18.8 to −20.9 LUFS for the
  whole 6:24 (LRA 2.4 LU). There are no drops and no builds, and the bed never stops.
* **Moods are assigned at random.** `music.mjs` guesses mood from shot content (confetti/trophy → triumph, versus →
  tension). Result: major-key **triumph under Battiston's injuries (2:23–2:28)**, under the Oxford study (1:06),
  under "most famous handball" (2:45) and under "Germany win 1-0" (3:45). 70 % of the runtime is `build`.
* **The bed is almost inaudible.** −20.2 LUFS × `musicVolume 0.35` (−9.1 dB) = −29.3 LUFS. It ducks a further −9 dB
  under speech → −38 LUFS. The voice sits at −17.6 LUFS, so the music is **≈21 dB under the voice** while he talks
  (about 90 % of the runtime) and ≈12 dB under in the 15 breaths longer than 0.6 s. On a phone it is gone.
* The full mix is −17.2 LUFS integrated, so YouTube turns nothing up. It needs mastering to −14.
* **The SFX layer is generic.** 68 crowd beds, 37 whooshes, 31 ticks, 12 shutters. There is **no sound on any of the
  10 VAR verdicts**, none when a check starts, none on 28 of 30 stamps and none on the 6 recount flips (the plan's
  own note on s88 says "add a hit cue at each": not done). Glitch transitions are silent. Studio shots (s04, s65, s69,
  s84, s86, s89, s93) have no bed at all.
* Whistles are late or missing. s28 is cut on "Penalty." (word at 0.01) but the whistle plays at 0.7. s60 "Penalty."
  has no whistle. s75 Grosso goes down at 5.47 with no whistle.

### 4b. Music: per-chapter plan

Engine change **E2** (music):
1. `scripts/music.mjs` `BEAT_MOOD`: add `review: 'review'`, `drop: 'drop'`, `build: 'build'`. Do not merge `drop`
   and `review` sections that are shorter than 1.5 s (in the merge loop: `&& !['drop','review'].includes(r.mood)`).
2. `tools/music/compose.py`:
   * `LAYERS['review'] = (1,0,1,1,1,1,0,0,0)` with `PROG['review'] = ('minor',[0,0,1,0])` (semitone rub on the
     2nd degree, i.e. Phrygian). In `review`, play the kick as a heartbeat: `step % 4 == 0`, plus a second kick
     0.28 beat later at gain 0.6. Hats in 16ths at gain 0.35. Pad through `lpf(…, 900)`. Use the
     `[0,0,1,0]` arp pattern (the tension one).
   * `LAYERS['drop'] = (0,0,0,0,0,0,0,0,0)`: total silence except the reverb tail of the section before. At the
     **end** of every `drop`, `put(music, boom(rng), b, 0.8)` so the next section enters on a hit. Raise the existing
     entry `boom` for action/triumph from 0.55 to 0.75.
   * A riser (existing `riser()`) before every `drop`→`action/triumph` and into `review`, not only into
     action/triumph.
3. Set `beat` on each shot (in `patch`). The map:

| chapter | shots → beat (mood) |
|---|---|
| Cold open 0:00–0:11 | s00–s02 `turn` (action: three hits) · s03 `review` (the first VAR check, heartbeat) · s04 `drop` (0.8 s silence, the title sting hits on s05) |
| Rules 0:11–0:35 | s05–s09 `stats` (groove, major, light) · s10 `setup` (tension: "trophies start to wobble") |
| 1966 0:35–1:30 | s11 `setup` · s12 `hook` (chapter, sparse) · s13–s14 `turn` · s15–s16 `setup` · s17–s20 `review` · **s21 `drop`** (silence under "Not over the line… NO GOAL") · s22–s23 `turn` (the stakes) · s24 `setup` |
| 1974 1:30–2:11 | s25 `hook` · s26 `stats` (Dutch flair) · s27–s28 `turn` · s29–s30 `review` · s31 `turn` · s32 `consequence` · s33 `drop` for its first segment, then `setup` (with `cuts`: put `beat` on each segment) |
| 1982 2:11–2:49 | s34 `hook` · s35–s36 `turn` · **s37–s38 `setup`** (not triumph) · s39 `review` · s40 `turn` (RED CARD enters on the boom) · s41 `consequence` · **s42 `drop`** ("But here's the honest bit": the music cuts out) · s43 `question` (calm piano) · s44 `setup` |
| 1986 2:49–3:32 | s45 `hook` · s46–s48 `turn` · s49–s50 `review` · **s51 `drop`** (2.6 s: verdict in silence, hit from SFX) · s52–s53 `consequence` (Goal of the Century gets the only big major lift in the chapter) · s54–s55 `stats` · s56 `setup` |
| 1990 3:32–4:17 | s57 `hook` · s58 `setup` (clock) · s59–s60 `turn` · s61 `setup` · s62–s63 `review` · s64 `consequence` · s65 `stats` · s66 `turn` · s67 `setup` |
| Rapid fire 4:17–4:59 | s68 `setup` (riser) · s69 `drop` (2 s card) · s70–s76 `turn` (one driving section: this chapter should be the fastest-sounding) · s77 `review` · s78 `consequence` |
| Myths 4:59–5:34 | s79–s84 `stats` (groove: lighter, "myth-busting" tone) · s85 `setup` (riser) |
| Recount 5:34–6:24 | **s86 `drop`** · s87–s88 `setup` (one build: kick adds every flip, see Signature 3) · **s89 `consequence`** (biggest hit in the film) · **s90 `drop`** (1.1 s: "And remember Germany?") · s91–s93 `turn` · s94 `consequence` · s95–s96 `question` (calm outro under the CTA) |

That gives 8 hard drops, 9 review (heartbeat) beds, and 7 stings where a drop or review hands over to action or
triumph. Each verdict now lands on a change in the music, not on a constant groove.

### 4c. Voice / music / SFX balance (targets in dB relative to the voice)

| layer | now | target | how |
|---|---|---|---|
| Voice | −17.6 LUFS | −16 LUFS (−14 after master) | `node scripts/master.mjs out/VarWorldCups.mp4 --lufs -14` (the mix is now −17.2; Shorts are mastered, this long video was not) |
| Music under speech | ≈ −21 dB | **−15 dB** | `musicVolume 0.35 → 0.5` (−6 dB) and the duck −9 → −6 dB for this episode: engine change E2b `Episode.audio.duckDb` (default −9), read in Scene.tsx instead of `DUCK_DB` |
| Music in breaths, card shots, drops' tails | ≈ −12 dB | **−8 dB** | follows from the above |
| Music at stings (first 0.5 s of a `turn`/`consequence` after a `drop`) | n/a | −3 dB (peak) | compose.py boom 0.75 |
| Crowd beds under speech | ≈ −21 dB | −18 dB | `crowd_bed` gain −17+hype·5 → −14+hype·5 |
| Verdict hits (stamp + impact) | none | −3 to −6 dB short-term, peak ≤ −1 dBTP | volumes below |
| Whooshes | about −10 to −13 | −14 dB (there are many of them) | `whip` gain −13 → −15 |
| Whistle | about −4 | −8 dB | `whistle_short` cue gain −6 → −10 |

### 4d. Missing SFX files (add to `public/sfx`, with LICENSES.md rows; synthetic versions can go in `tools/sfx/synth.py`, and compose.py already has `boom()`/`riser()` to reuse)

| file | sound | length |
|---|---|---|
| `var_beep.wav` | two-tone VAR "check" chime (880 → 1320 Hz, 2 × 90 ms, slight digital grit) | 0.4 s |
| `stamp.wav` | heavy rubber stamp: 70–90 Hz thump + paper slap | 0.3 s |
| `impact.wav` | cinematic sub hit: sine drop 60→35 Hz + noise burst + 1.2 s tail | 1.5 s |
| `riser.wav` | filtered-noise + tonal riser, ends on a clean cut | 2.0 s |
| `glitch.wav` | bit-crushed digital stutter (for glitch transitions and VAR scan) | 0.25 s |
| `tile_flip.wav` | split-flap board flip (the tally) | 0.15 s |
| `heartbeat.wav` | low double thump, loopable (review shots when music is thin) | 1.6 s loop |

Add them to `CueId` and `FILE` in `src/engine/sound.ts`.

### 4e. Automatic rules (engine change E4, in `ruleCues` in `src/engine/sound.ts`)

These place most hits with no plan edits:

```ts
for (const u of s.ui ?? []) {
  const t0 = u.t ?? 0;
  if (u.type === 'stamp') out.push({t: t0 + 0.06, id: 'stamp', gain: -12});
  if (u.type === 'var') {
    out.push({t: t0, id: 'var_beep', gain: -12});
    if (u.at !== undefined && t0 + u.at < D) {           // a verdict lands inside the shot
      out.push({t: t0 + u.at, id: 'stamp', gain: -6});
      out.push({t: t0 + u.at, id: 'impact', gain: /NO |RED|OFF/.test(u.verdict) ? -6 : -9});
    }
  }
  if (u.type === 'chapter') { out.push({t: t0, id: 'impact', gain: -9}); out.push({t: t0, id: 'whoosh', gain: -14}); }
  if (u.type === 'tally' && t0 > 0.05) out.push({t: t0, id: 'tile_flip', gain: -10});
  if (u.type === 'score' && t0 > 0.05) out.push({t: t0, id: 'tile_flip', gain: -10});
  if (u.type === 'lowerThird') out.push({t: t0, id: 'whoosh', gain: -26});
  if (u.type === 'counter') for (let k = 0; k < (u.dur ?? 1.5) / 0.12; k++) out.push({t: t0 + k * 0.12, id: 'tick', gain: -22});
}
if (s.transition === 'glitch') out.push({t: 0, id: 'glitch', gain: -12});
if (s.set.type === 'studio') out.push({t: 0, id: 'room_tone', gain: -24, dur: D});
```

This places: var_beep on s03, s18, s29, s31, s39, s49, s51, s63, s71, s74, s77, s80, s81, s83, s92. stamp+impact on
the 10 verdicts: s21 1:17.6, s31 1:55.6, s40 2:33.3, s51 3:12.9, s63 3:58.2, s71 4:26.0, s74 4:38.3, s80 5:06.4,
s81 5:13.3, s83 5:22.1. A stamp on all 30 stamps. An impact on 8 chapter cards. A flip on every tally change, including
the 6 recount flips.

### 4f. Hand-placed SFX (put in `add.sfx` per shot; times in shot seconds)

| shot | sfx (src under `sfx/`) | why |
|---|---|---|
| s00 | `impact` t 0.0 vol 0.5 | first frame of the video hits |
| s01 | `whistle_short` 1.30 vol 0.25 | "God." (the goal is given) |
| s02 | move the macro whistle 0.5 → 0.0 (it is the "penalty" shot) | |
| s03 | `riser` 1.0 vol 0.4 (ends on the title slam at 2.9) | the title lands on a hit |
| s04 | `glitch` 0.0 (rule) + `impact` 0.0 vol 0.5 | brand sting |
| s14 | keep post 0.5 + swell 0.8 | |
| s16 | `crowd_swell` 0.98 vol 0.5 | "goal." |
| s17 | `glitch` 2.46 vol 0.3, `var_beep` 3.26 vol 0.35 | "Now watch it the way VAR would" |
| s18 | `heartbeat` 0.0 vol 0.25, 3.5 s (or rely on the `review` music) | |
| s19 | `shutter` on the freeze (macro), `riser` 3.4 vol 0.45, `stamp` 5.44 vol 0.5 ("short") | Signature 1 |
| s21 | move `crowd_despair` 0.1 → 1.35 vol 0.45; verdict hit at 1.22 (move var `at` 0.85 → 1.22 so it lands on "No") | Signature 1 |
| s27 | `crowd_despair` (macro): keep; `whistle_short` 2.6 vol 0.25 | |
| s28 | macro whistle 0.7 → **0.0** | "Penalty." is the first word |
| s36 | `impact` 2.44 vol 0.4 ("smashes"), `crowd_despair` (macro) | |
| s37 | `stamp` ×3 at 1.18 / 2.14 / 3.18 vol 0.3 | rows |
| s40 | macro whistle 0.6 → 0.15; verdict hit (rule) at 0.35 | RED CARD |
| s42 | `room_tone` bed only (music drop), `paper` 0.0 vol 0.4 | "honest bit" |
| s47 | replace `crowd_despair` 0.8 with `net` 0.75 vol 0.5 + `crowd_swell` 0.9 vol 0.5 | the goal **stands** |
| s48 | keep chant | |
| s50 | `shutter` (macro) + `var_beep` 0.0 vol 0.3 | |
| s51 | verdict hit (rule) at 1.05; `crowd_despair` 1.2 vol 0.4; `stamp` 2.03 vol 0.5 ("Certain.") with `ui` stamp `CERTAIN` | |
| s52 | dribble touches + swell (§3) | |
| s53 | keep net + swell | |
| s54 | `tile_flip` 1.0 (rule, score) | 2-1 → 1-1 |
| s59 | `whistle_short` 2.9 vol 0.25 | |
| s60 | `whistle_short` 0.0 vol 0.3; `net` 1.35 vol 0.5; `crowd_swell` 1.4 vol 0.5 | "Penalty. Germany score." |
| s64 | `whistle_short` 0.5 vol 0.25 ("extra time") | |
| s66 | replace `crowd_despair` 1.2 with `crowd_swell` 1.2 vol 0.5 (it is a save) | |
| s69 | `glitch` + `impact` (rules) + `riser` from s68 t 1.9 vol 0.4 | into rapid fire |
| s72 | `whistle_short` 4.05 vol 0.3 ("Disallowed.") | |
| s75 | `whistle_short` 5.6 vol 0.3 | |
| s76 | (trophy rule plays a whistle_final at 0.05; fine) | |
| s85 | `riser` 2.6 vol 0.45 (2 s into s86) | the recount build |
| s86 | `impact` 0.0 vol 0.7 (rule chapter) | |
| s88 | per flip: rule `tile_flip` + `add.sfx` `stamp` vol 0.4 at 2.89, 4.21, 5.57, 6.93, 8.05; at 9.17 `stamp` 0.6 + `impact` 0.6 | Signature 3 |
| s89 | `impact` 0.0 vol 0.7 | "Six trophies." |
| s90 | music `drop`; `heartbeat` 0.0 vol 0.3 | |
| s94 | `crowd_swell` 0.2 vol 0.6, `impact` 3.45 vol 0.5 ("rewritten") | |
| s96 | `paper` 1.61 vol 0.3 when the CTA lower third enters | |

---

## 5. Signature moments (existing features plus the small changes above)

### Signature 1: "Six centimetres" (1966 verdict, 0:58.6–1:21.6, s17–s22): the first payoff of the video

1. **s17** `transition:'zoom'`. `punch:[{t:2.46,mul:1.25}]` + `add.fx:[{type:'flash',t:2.46,dur:0.08,color:'#9fd8ff'}]`
   (a cold blue blink, not white) on "Now watch it the way VAR would". beat `review` starts.
2. **s18** ref to the ear, var_beep (rule). Heartbeat music.
3. **s19** `args.zoomTo: 2.2`, `args.shot.crop:{cx:700,cy:1560,w:1300}` (goal-line camera). Freeze at 0.68 with
   shutter. The `freezeCam` push runs slowly over 2.5 s (`patch.freezeCam:{t:0.75,zoom:2.2,dur:2.5}`). Stat card at
   t 1.6, y 150, dur 2.2, so it is off before the measure. The yellow measuring line draws at 4.48 on "six" (already
   `at:4.5`). `riser` from 3.4. `stamp` at 5.44 on "short".
4. **s20** headline with punch-ins (§1).
5. **s21** beat `drop`: the music goes silent from 1:16.7. The verdict `at` moves to 1.22: NO GOAL slams in with
   `add.fx:[{type:'flash',t:1.22,dur:0.2,color:'#ff3b3b'}]`, `add.shake:[{t:1.22,amt:1.8,dur:0.45}]`,
   stamp + impact (rule), `crowd_despair` 1.35.
6. **s22** beat `turn`: the music comes back on the boom, and the score bug flips 3-2 → 2-2 (`ui` `score` at 0.22 with
   `tile_flip`).

### Signature 2: "A fist on a monitor" (Hand of God, 3:04.3–3:14.4, s49–s51)

1. **s49** `transition:'glitch'`. The camera ends **inside the monitor**. Engine change E5: a `varMonitor` option
   `pushIn: {from: number}` appends `{t: from, …current}` and `{t: D, x: 760, y: 1160, zoom: ≈5.3, ease: 'in'}`, with
   the same crop-centre compensation as `freezeCam` in Scene.tsx (screen 480×260 at stage 760/1160 fills the 16:9
   window). Use `pushIn:{from:2.4}`. Cue `whoosh` at 2.9 (gain −10).
2. **s50** `transition:'cut'`. This is a match cut: the monitor picture becomes the full-frame replay. Freeze at 0.9
   (exists) on the fist with ring 'contact'. `patch.freezeCam:{t:1.0,zoom:1.9,dur:1.4}`. `punch:[{t:2.6,mul:1.2,rot:-4}]`
   on "Just a fist on a monitor" (≈2.6 s in).
3. **s51** beat `drop`. Verdict NO GOAL at 1.05 with a red flash (as in S1), shake 1.6, stamp + impact,
   `crowd_despair`. Then `ui` stamp `CERTAIN` at 2.03 with a stamp hit. **s52** enters on the boom (`consequence`).

### Signature 3: "The recount" (5:33.8–5:54.7, s85–s89): the payoff the title promises

1. **s85** beat `setup` + `riser` at 2.6, `transition:'zoom'`.
2. **s86** chapter card 1930–2014 on `drop` + impact.
3. **s87** → `brandSting` set with the **big tally** (engine change E3: `tally` gets `scale?: number` and
   `rows?: 1|2`. With `rows:2` it is a 2 × 10 grid, `cw = min(150*s*scale, …)`, centred at `y`). All 20 tiles deal in
   left to right over 0.6 s (per-tile delay `i*0.03`), each with a soft `tile_flip`.
4. **s88** (10.7 s). Keep the drone orbit but make it the background: `args.time:'night'`, grade `'cool'`, and the big
   tally at `y:420, scale:2, rows:2`. On each year (2.89 / 4.21 / 5.57 / 6.93 / 8.05 / 9.17) the tile flips to `?`
   (existing shake) with `tile_flip` + `stamp` (vol 0.4). Add `add.fx` `{type:'impact',t:…}` on the **last flip only**
   (9.17) plus `impact` 0.6. Music: one `setup` section. In compose.py, when a shot has `beat:'setup'` and
   `stingAt: number[]` (new optional plan key passed through by music.mjs as `hits`), put a `tom` + `kick` on each hit
   time. The build then audibly climbs with every year. Optionally split with `cuts` at 5.57 into a 2D `crowdCutaway`
   (German colours, `mood:'despair'`) for 1974/1986/1990, back to the orbit at 8.05, so the 10.7 s is three angles.
5. **s89** beat `consequence`: the biggest boom in the film on "Six trophies". Segment 2 is the counter to 30 % (§1).

---

## 6. Transitions

There are 15 `flash` transitions (s00 is skipped by the engine, s07, s08, s15, s17, s19, s42, s48, s50, s62, s71, s76,
s84, s91, s94) and 24 in-shot white flash/impact frames. The white-frame detector finds **39 near-white bursts**, one
every 10 s. Every macro that ends on a highlight defaults to `flash`, so the flash no longer means anything.
There are also 11 `fade` dips to black, two of them between consecutive drone shots (s05→s06, s11→s12).

**Grammar** (one meaning per transition):

| transition | meaning | where |
|---|---|---|
| `cut` | default, continuity inside a scene | everything not listed |
| `whip` (+ whoosh) | jump to another subject or place in fast sections | s02, s07, s11, s14, s37, s41, s53, s56, s64, s65, s66, s68, s73, s79, s81, s84, s87, s89, s93. **Remove** from s18, s28, s40 (refereeCall.0 default; a whip plus a whistle on a ref reaction is mush): set `cut` |
| `wipe` (**new**, E6) | broadcast replay stinger: an accent-yellow diagonal band with "PARALLEL PITCH · REPLAY" sweeps over 0.35 s and the cut happens under it; rule cue `whoosh` −12 | every entry into a replay: s08, s15, s19, s62. Implementation in Scene.tsx next to `flash`: `tr==='wipe'`, a skewed rect `x = (-0.4 + 1.8*ease('inOut',k)) * VW`, width 0.45·VW, `STYLE.accent`, text in the display font |
| `zoom` | push into something (the monitor, the replay, a reveal) | s05, s17, s20, s32, s44, s85, s88, s89-segment 2, s96 |
| `glitch` (+ `glitch.wav`) | the VAR system / timeline switch | s04, s29, s39, s49, s63, s69, s71, s77, s86. **Remove** from s33 (it already has `fadeIn`: set `cut`) and s56 (set `whip`) |
| `fade` (dip to black) | chapter boundaries only | s12, s25, s34, s45, s57. **Remove** from s05 (`zoom`), s06 (`cut`), s11 (`whip`), s68 (`whip`), s85 (`zoom`), s88 (`zoom`) |
| `flash` (white) | **3 uses only**: memory/climax | s91 (1966 callback), s94 (Germany's cabinet), s00 (first frame, engine skips it, keep the in-shot flash at 1.85) |

Flash transitions to replace: s07 → `whip`, s08 → `wipe`, s15 → `wipe`, s17 → `zoom`, s19 → `wipe`, s42 → `cut`
(the music drop does the work), s48 → `cut`, s50 → `cut` (match cut, S2), s62 → `wipe`, s71 → `glitch`, s76 → `cut`,
s84 → `whip`.

**In-shot flashes.** Drop `{type:'flash'}` from the duel/replayFreeze freezes and keep the 0.55 `impact` (already a
warm 0.12 s blink). Engine: in `duel` and `replayFreeze`, stop adding `flash` at `freezeAt`, or set `color:'#9fd8ff'`,
`dur:0.08`. Remove `fx flash` from s24 (3.6) and from headlineInsert (`flash t:0.05`). Colour the verdict flashes:
red `#ff3b3b` on NO GOAL / RED CARD, green `#2fe6a0` on GOAL (s71, s74). That leaves about 12 coloured blinks that each
mean something, instead of 39 white ones.

---

## 7. Engine changes summary

| id | file | change | size |
|---|---|---|---|
| E1 | `src/episodes/var-world-cups.ts` | plan keys `add`, `punch`, `cuts` (§0) | ~60 lines |
| E2 | `scripts/music.mjs`, `tools/music/compose.py` | moods `review`, `drop`; no merging of short drop/review sections; boom at the end of a drop; riser into review; optional `stingAt` hits | ~40 lines |
| E2b | `types.ts` `Episode.audio.duckDb`, `Scene.tsx` | per-episode duck depth (−6 here); `musicVolume 0.5` | 3 lines |
| E3 | `src/engine/ui/Overlays.tsx` | `tally.scale`, `tally.rows`, per-tile deal-in delay; `stat.rowAt?: number[]` (row reveal times) | ~20 lines |
| E4 | `src/engine/sound.ts` | 7 new CueIds/files + the UI-driven rules in §4e | ~25 lines + files |
| E5 | `src/engine/macros.ts` varMonitor | `pushIn` final camera key into the screen | ~10 lines |
| E6 | `src/engine/Scene.tsx`, `types.ts` | `transition:'wipe'` (replay stinger) + whoosh rule | ~15 lines |
| — | cast | 3 referee looks | |
| — | render | `node scripts/master.mjs … --lufs -14` | |
