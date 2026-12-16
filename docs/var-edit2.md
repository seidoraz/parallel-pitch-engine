# VAR at Every World Cup v6: edit review 2 (pacing, sound, variety)

Reviewed: `r6/full.mp4` (5:32.3, 114 built shots, 117 punches), `v6_audio.wav`, the built episode's cues,
`out/music/VarWorldCups.json`, and 6 fps frame-diff motion. Times are absolute unless marked `t` (shot seconds).

## 1. Scores

| | v5 | v6 | why |
|---|---|---|---|
| Edit pacing | 6 | **8** | 279 hard visual changes (cut, punch, verdict flash) = one every 1.19 s, against one per ~4 s in v5. Mean shot is 2.9 s. Windows ≥3 s with nothing big are down from 23 to 13, and the longest is 4.2 s (was 6.0). Holding it back: punches are all ×1.15–1.3, on the noun, every ~2 s (a new metronome). The recount payoff is rushed, and the outro sits on a 12.3 s line. |
| Sound | 3.5 | **6.5** | Mix −14.0 LUFS, LRA 3.9; music ~13 dB under the voice (was 21), audible on a phone. All 7 verdicts land on the word with a −8 dB hit, a tinted flash (65.3, 154.7, 189.5, 236.0, 260.0, 271.1). The beat map rules the score. Still wrong: drops start 0.3–0.6 s late, the two biggest drops never go silent, there is one tempo and key for all 9 chapters, and 73 stamp sounds have become wallpaper. |
| Visual variety | 5.5 | **7** | Referee looks, the monitor match cut, the wipe stinger, the VAR poll, the big tally and the black-kit payoff at 5:01 all work. Still: 71 of 114 shots are the same stadium plus LED board, only 9 are 3D, and three template repeats remain (§3). |

## 2. Did the v5 top 8 land?

| v5 item | status |
|---|---|
| E1 `punch`/`cuts`/`add` | **Landed.** |
| E2 moods: review heartbeat, drop, boom | **Mostly.** The heartbeat and booms work. Drops are late or eaten by reverb tails (§3.1). |
| E2b levels plus master to −14 | **Landed.** |
| E3 big tally, deal-in, flips | **Landed** visually (0:02.3, 4:53). The recount flips are crammed into 0.8 s (§3.3). |
| E4 verdict/stamp/flip SFX rules | **Landed, now overused.** 73 stamp hits, 50 tile flips, 78 whooshes. |
| E5 monitor push-in match cut (3:04–3:07) | **Landed.** Clean. |
| E6 wipe and flash grammar | **Landed.** 1 white flash, 9 wipes, 6 glitches, 4 fades. |
| Referee looks | **Landed.** |

## 3. Remaining problems, ranked

**3.1 Drops are late, and two never happen (engine, `tools/music/compose.py`).** Measured on the music stem
(0.1 s RMS): 8 drops reach −50…−70 dB, but only 0.3–0.6 s after the cut, because the previous section's reverb tail
runs at −20…−28 dB (153.2→silent at 153.6; 188.16→188.6; 235.03→235.5; 269.94→270.5). The 0.4 s drop at
288.17–288.57 (L66, before "Six.") and the 0.57 s drop at 300.20–300.77 (L69, before "It's West Germany's") never
dip below −24 dB. These are the two biggest reveals in the film.
*Fix:* in `compose()`, at every `drop` start, multiply `music`, `drums` and the reverb send by a 30 ms cosine fade to 0.
In the plan, open the L69 drop a word earlier:
`cuts[0].at` 2.3 → 2.15. Add a sub hit on the reveal:
L69 cut 2 `add.sfx:[{t:0.06,src:'sfx/impact.wav',volume:0.6}]` ("West" lands 0.06 after the cut).

**3.2 The music has no chapter identity (engine, `music.mjs` + `compose.py`).** One bpm and one root
(`H(seed+'bpm')`, `H(seed+'key')`) for 5:32. Chapter loudness spans only 1.8 dB (−19.1 to −17.3). Every chapter
sounds the same. *Fix:* pass `VO.chapters` into `tl.sections` as `chapter`. In `compose()` transpose the root by
`[0,0,-2,+3,-4,+1,-2,+5,0][chapter]` and the bpm by `[0,0,0,-6,-10,+4,0,+10,+6]`. Make the 1982 (c4, Battiston)
section `question`/piano only, and make c7_rapid the fastest.

**3.3 The recount (4:50–5:01) is rushed and static (plan).** L67 "THE RECOUNT" holds a title on an empty stage for
3.3 s (the gap at 290.5–293.7). Then all six flips fire within 0.8 s at L68 0.09–0.89. Also, **the counter reads
27 %** at 4:56, but 6/20 = 30 % ("nearly a third"): fix it (`to:30`).
*Fix:* L67 `ui` tally `{deal:true, t:1.42}` on "Twenty" with `punch:[{t:2.78,mul:1.3}]` ("VAR"). L68 `flips` at
0.09/0.33/0.49/0.65/0.93/1.05 (one per word of "Six of them back in play") with `stingAt` the same times, and
`punch:[{t:1.05,mul:1.35}]`.

**3.4 Stamp fatigue (plan `ui`).** There are 60 stamps, one every 5.5 s, and most repeat the caption word. Cut these
23: L01/L02 UNDER REVIEW (keep one), L05 ONLY, L06 1966, L07 FINAL, L11 SINCE 1966, L14 THE RULE, L18 TWICE,
L26 CHECKED×2, L28 GIVEN, L29 GER 4-1, L30 SPAIN WIN, L34 UNCHANGED, L35 HANDBALL, L42 CERTAIN, L45 NOT 2-1,
L48 AGAIN, L51 WIN 1-0, L58 FAST, L62 WRONG, L63 REAL FIGHT, L73 STAR?. Engine: drop the default `stamp` gain to
−15 and keep −6 for `var` verdicts and `decide` reveals only, so a hit means a verdict again.

**3.5 The punch metronome (plan `punch`).** All 117 punches are ×1.15–1.3 and spaced about 2 s apart. Vary them:
one pull-out per chapter (`mul:0.8`) at L08 t 2.9, L24 t 0.08 ("Overturn"), L45 t 1.6, L56 t 3.2; and one double-punch
(`[{t:x,mul:1.4},{t:x+0.25,mul:1.2,rot:-4}]`) on the 4 verdict lines L15 t 0.33, L33 t 1.44, L42 t 1.21, L63 t 1.13.
On L07/L48 versus, raise the 1.15 punches to 1.35.

**3.6 Three "Penalty." shots are identical (L21 1:31.2, L51 3:42.0, L65 4:42.1).** The same `refereeCall.0`: mcu ref,
LED board, whistle at 0. Keep L21. L51: `args.ref:'ref_moustache'`, `crop:{cx:620,cy:1500,w:1300}` (low, tight),
`punch:[{t:0.04,mul:1.4,rot:-4}]`. L65: replace segment 1 with `macro:'crowdCutaway'` (Italy, joy) and play the
whistle as `add.sfx` at 0.09.

**3.7 Static windows that remain (plan).**
- L05 22.8–26.7: `punch:[{t:1.48,mul:1.3},{t:2.88,mul:0.85}]`.
- L14 60.8–65.0 headline: `punch:[{t:0.97,mul:1.3},{t:2.89,mul:1.35,rot:-3}]` ("never", "whole").
- L39 179.2–183.0: `punch:[{t:1.61,mul:1.35}]` plus `add.sfx` crowd_swell 0.5 at 0.25.
- L72 312.0–315.2: the stat box sits empty for 1 s. Rows at `rowAt:[1.09,2.57]` with `punch:{t:1.77,mul:1.3}`.
- L74 320–324: `cuts` at 2.17 into the big tally with the three hot tiles, before the trophy portraits.

**3.8 The bokeh four-men celebration ×4 (L06 0:26, L26 1:52, L33 2:36, L55 3:56).** Keep L33 (the alt timeline).
L06 → `flyover` Wembley `style:'swoop'`. L26 → split of Zidane/Suárez/Lampard heads that matches the "we checked"
list. L55 → `clockShot` 90:00 → `EXTRA TIME`.

**3.9 Same stadium set (71/114 shots).** Move 6 chapter-opening face shots to `set:{type:'studio'}` or `press`, and give
L20/L37/L50 duels `args.time:'night'` with a different `board` text per chapter.

**3.10 Ending.** The poll count ends at 5:31.1 and the cut to black comes at 5:32.3. Add 1.5 s of hold with a
stamp-free end card and `whistle_final` 0.4 (VO pad), or extend the L74 line.

## 4. What it takes to reach 9

- **Pacing 9:** 3.3 recount, 3.5 punch variety, 3.7 static fixes, 3.10 ending. Target: no window ≥3 s without a
  change, plus a deliberate 2–3 s hold before each verdict, so the fast cutting has contrast.
- **Sound 9:** 3.1 and 3.2 (drops on the frame, a key and tempo per chapter), 3.4 (a stamp budget of about 35), crowd
  beds that vary by era (the 1966 mono crowd low-passed), and LRA 6–8 LU, so the drops and booms move the meter.
- **Variety 9:** 3.6, 3.8 and 3.9. At least one non-stadium, non-bokeh background per chapter, and 3D shots raised
  from 9 to about 15 (a player-cam for L09 Hurst, L43 the dribble, L64 Grosso).
