# VAR at Every World Cup v7: edit review 3

Reviewed: `r7/full.mp4` (5:27.0), its 48 kHz mix (`v7_audio.wav` is a 16 kHz mono extract, 3 dB low), the music stem plus `.json`, `review7/`, and a 10 fps frame-diff of v6 and v7 by the same method. Times are absolute; `t` = shot seconds.

## 1. Scores

| | v6 | v7 | measured |
|---|---|---|---|
| Edit pacing | 8 | **8.5** | 255 hard changes, one per 1.28 s (v6: 233, one per 1.43 s). Gaps of 3 s or more: 16 → 13. Low-motion 2 s windows: 43 → 35. Still a 6.4 s hold (L25) and a sag at 301–314. |
| Sound | 6.5 | **8** | −14.1 LUFS, LRA 4.0, true peak **−0.1 dBTP**. All 10 drops reach digital zero 10–30 ms after the cut (v6: 0.3–0.6 s). Verdicts peak at −3.0…−4.3 dBFS, stamps at −6.1…−10.6. |
| Visual variety | 7 | **7.5** | Three distinct "Penalty." shots, the Wembley swoop, the L43 player-cam, off-stadium faces, the silhouette callback. New repeats (§3.2–3.5). |

Chapter music, measured on the stem:

| chapter | tempo est. | sub 40–120 Hz | centroid | stem RMS |
|---|---|---|---|---|
| c0/c1/c2/c6 | 117.5 | 76–85 % | 1.7–2.5 kHz | −10 |
| c3 / c5 | 112 / 123 | 69 / 76 % | 2.5 kHz | −9.4 |
| c4 piano | 108 | **43 %** | **0.8 kHz** | **−15.5** |
| c7 / c8 | **129** / – | 58 / 78 % | 2.5 kHz | −6.5 |

## 2. What landed

- **Drops.** True silence on the frame. "No goal." (64.39), "VAR says goal" (266.10) and "It's West Germany's" (295.50) come out of 0.5–0.9 s of silence. The best thing in the cut.
- **Hits.** 39 stamps (v6: 60), with verdicts 3–6 dB above them.
- **Chapters.** c4 is clearly piano and sparse, c7 is the fastest, and c7/c8 are 3 dB hotter.
- **Recount.** Six toms exactly on "Six of them back in play" (287.62–288.58); the counter reads 30 %.
- **Punches.** 10 pull-outs; double punches on L15, L33, L42 and L63.
- **Ending.** The poll runs to the last frame, with a 1.5 s fade after "call."


## 3. Remaining problems, ranked

**3.1 "Six." misses its silence (L66).** The drop runs 282.45–282.83 (0.37 s) and ends 0.16 s before "Six." (282.99), so the biggest count lands on the music coming back in.
*Plan:* on L66, drop `beat:'build'` from `cuts[1]` (at 2.455) so the drop runs to L67. Replace `stingAt:[0.172]` with `add.sfx [{t:0.172, src:'sfx/impact.wav', volume:0.7}]`. L67's build and its impact (284.32) become the re-entry. That gives 1.8 s of silence holding the flip and the stamp.

**3.2 The LED ribbon garbles the captions.** In MCU stadium portraits the "PARALLEL PITCH TV · WHAT IF?" band sits at caption height. It garbles 9 of 150 review frames: L03 (13), L16 (66–69), L21 (93.5), L34 (160), L41 (184.6), L49 (213), L52 (226), and L55 (234–237).
*Engine:* for `stadium` sets with `mcu`/`cu` framing, put the board below y 900 or blank it. Otherwise give the captions a 55 % dark plate.

**3.3 L25 is the longest static shot (106.2–112.6, 6.4 s).** One headline, one face, and "That's two" landing on it. Unchanged since v6.
*Plan:* add `cuts` at 2.38 ("might") to a tally close-up (`scale:3`, the 1974 tile `turn:true`), and at 4.50 to the Dutch face in the studio, with `punch [{t:0.32, mul:0.8}]` on "two".

**3.4 The finale lull (301.0–314.7).** The L71 split is static, and L72–L73 are two more German portraits under the spotlight. After 282.8 the spotlight-cone set appears 7 times.
*Plan:*
- L71: add `cuts` at 2.57 to a sepia 1974 `replay(duel)`, at 3.61 to the 1990 Völler fall, and at 4.65 to OVERTURNED? with `mul:1.35`.
- L72: set it to `press`.
- L73: cut at 3.34 ("wear") to a three-star crest close-up, with a `crack` on one star at 3.66.

**3.5 Verdict template ×3.** L15 (63.7), L42 (185.5) and L60 (254.7) share one composition: a centred player, bokeh, the VAR pill, then a banner. Keep L15. Make L42 a `replayFreeze` of the L41 fist with NO GOAL stamped on it. Make L60 the 2002 bracket opening up.

**3.6 Dead air (160.88–162.14).** 1.27 s of digital zero over a held Italy lift reads as a dropout. Cut the L34 end gap by 0.6 s in `var-v7.json`. Engine: keep `room_tone` at −40 dB inside drops, and never output true zero.

**3.7 Master.** At −0.1 dBTP the mix will clip after the YouTube transcode: set the limiter ceiling to −1.0 dBTP. To move LRA from 4.0 to 5–6, make the post-drop booms +2 dB and duck the music 3 dB more in `review`.

**3.8 Repeated keys.** c2 and c6 are identical (key −2, bpm 0), and c0, c1 and c8 share key 0. In `CHAPTER_MUSIC`, set c6 to key +2 and bpm −4, and lift c8 by +2 semitones at the reveal (295.73).

**3.9 Punch metronome.** The median gap is 2.16 s, and 72 % of the 124 punches are ×1.15–1.25. Cut about 20 from descriptive lines (L52 t 0.44/2.04, L25 t 0.94, L73 t 1.13), and keep the 1.5 s before each verdict free of punches.

**3.10 Small items.** The "SIX." caption sits on the held trophy (283.05): use `hold:null` on L66. There is no end-screen room: if end screens are wanted, hold the poll for 5 s.

## 4. What stands between each score and 9

- **Pacing 9:** 3.3, 3.4 and 3.9. No gap of 3 s or more outside the deliberate holds (the L23 poll, the L40 push-in).
- **Sound 9:** 3.1, 3.6, 3.7 and 3.8. Silence on every reveal word, never digital zero, −1 dBTP, LRA 5–6, and nine distinct chapter colours.
- **Variety 9:** 3.2 (cheapest and most visible), 3.5, and the spotlight fatigue in 3.4. At most two spotlight shots after 4:40, plus a 3D or replay shot in L70–L73.
