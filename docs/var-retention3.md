# VAR long video: retention review 3 (v7 cut, 5:27)

Measured on `r7/full.mp4` (0:00–0:45 at 1 fps, plus the review frames), `v7_audio.wav` and the VO word timings. `Lnn` = shot in `var-shots-v6.json`. **RR** = needs a TTS re-record.

| Measure | v6 | v7 |
|---|---|---|
| Hurst strike | 0:41 | **0:39.7** (target ≤0:35) |
| Silence before "No goal." / "VAR says goal" / "Six." / "It's" | 0.2 / none / – / 0.5 | **0.74 / 0.53 / 0.36 / 1.11 s** |
| Momentary min in those gaps | -27 / -22 | **-68 / -37 / -38 / -91 LUFS** |
| LRA | 3.9 | **4.0** (target 7) |
| Chapter loudness, 1966 → myths → rapid → recount | flat | **-17.8 / -17.2 / -16.9 / -17.4** (still flat; the myths are *louder*) |
| wpm (whole chapter): rules / 1966 / rapid / overall | 130/149/136 | **140 / 146 / 149 / 144** |
| Myth block | 53 s | **49.4 s** |

## 1. Scores

| | v6 | v7 | Why |
|---|---|---|---|
| Hook | 7 | **8** | The VAR pill and cracked cup by 0:02, real silhouettes, "It's not England" on an England face. Still: frame 0 is a static pose, 0:04 is an empty stage, and the grid appears twice (0:04, 0:20). |
| Pacing | 6 | **6.5** | Real verdict silences and the OUR CALL beat. But 0:26–0:31 is a 5 s drone, and the REPLAY wipe covers "crossbar" (0:42.0), so the key image is never seen. L07, L08, L36, L48, L49 and L51 run 83–100 wpm. |
| Escalation | 7 | **7** | The counter and "That's N" work. The sound does not climb (LRA 4.0), and rapid fire is 149 wpm. |
| Payoff | 7 | **7.5** | A 1.1 s held silence, then the reveal and the poll. But 30% shows for ~0.3 s (the viewer reads "29%"). The cabinet never flips (an upright trophy lift, with the flip in a tiny strip). No end-screen tease. |
| Rewatch/share | 6 | **7** | OUR CALL plus the poll gives two comment drivers. Clippable: 6 cm, the fist, You're the VAR. |

**Predicted AVD: 2:40–2:55 (49–54%)**, against 2:35–2:50 for v6.

## 2. v6 issues fixed

- **Fixed:** VAR pill and crack; true silhouettes; the CLEAR & OBVIOUS? flash-forward; 1930–2014 stamp; the ear act and the L12 portrait; the L14 headline; pauses before verdicts (P2); the OUR CALL card; the L36 aerial; rapid-fire gaps.
- **Partly fixed:** 30% (lands too late); rules and rapid pace (+10 / +13 wpm); the myth block (-3.6 s).
- **Not fixed:** the L06/L07 flyover; music arc and LRA; Suárez (L28); the L61–62 merge; L43; the literal flip; the hand-over-face pose (L35, L47, L62, L63).

## 3. Remaining problems, ranked

**R1. 0:26–0:43: the incident is late and then hidden (plan).**
- L06: replace `flyover` with a `replayFreeze` of the L10 `barDown` shot, frozen on the line, with GOAL? on "never went in" (a tease 14 s earlier).
- L07: flyover `dur` 1.2 s, then the tunnel.
- L10: set `patch.transition` to `cut`; drop the REPLAY wipe here and move it to L12 "Now add VAR".
- L09: hold `cuts[0]` so the ball hits the underside of the bar on "crossbar" (≈1.7), with `add.sfx` post clang, `shake` 0.3 s and `punch` 1.4.
- **RR:** re-render L07 and L08 at speed 1.2 (100 and 91 wpm now). Hurst lands at about 0:37.

**R2. Sound arc (engine `compose.py`, no RR).** Add per-chapter music gain: myths -3 dB, 1986 0, 1990 +1, rapid +2.5, recount +3, with crowd beds following. On the `drop` before L63 "VAR says goal" and L66 "Six.", hard-gate music, crowd and reverb to -50 (they reach only -37 now). Target LRA ≥6.

**R3. Payoff accuracy and the flip (plan).**
- L68 counter: `dur` 2.2 → 0.9 so 30% holds for 1.3 s.
- L69 cut at 4.0: keep the silhouette shot and unmask it in place. The three cups rotate 180°, one per word (new engine arg `trophyLift.flipCup`). Raise the tally `scale` 0.8 → 1.6, centred.
- L74: add a 2 s end card that teases the next what-if, with the same counter.

**R4. Myth block, 49 s → 40 s (no RR).** Delete L28 (Suárez); L26 never names him (−4.3 s). Re-render c4 at speed 1.18 (**RR**, −3 s).

**R5. Rapid fire to ≥170 wpm (RR).** c7 speed 1.14 → 1.25. Merge L61–L62 into "Same tournament: Wilmots heads in against Brazil, disallowed, and the ref later admits it."

**R6. Repeated verdict template (plan).** The 1966 and 1986 "NO GOAL" use the same bokeh plus red banner (L15, L42). Make L42 the L41 fist freeze desaturating, with NO GOAL slammed on the monitor. Replace the face-covering pose in L35, L47 and L62 with `act:'shock'` or `'headShake'`.

**R7. Dead hook frames (plan).**
- L00: start on motion (the trophy rising, with confetti burst at t 0).
- Fill the 0:04 empty stage by dealing the tiles from t 3.9 with no blank lead-in.
- L04: remove the second grid (0:20). Keep the ref plus a `1930–2014` slam over a fast tile strip.
- Fix the shrunken caption at 0:10.

**R8. L43 Goal of the Century** is a jogging figure. Use a 3D player-cam or 4 × 0.9 s dribble `cuts`.

## 4. What stands between each score and 9

- **Hook 9:** R7, plus R1 (Hurst by 0:37, the bar hit visible).
- **Pacing 9:** R1 and R4. No 3 s window without news (the aerial, the 0:32–0:36 tunnel). Every line ≥130 wpm (RR on L07, L08, L36, L48, L49, L51).
- **Escalation 9:** R2 (LRA ≥6), R5 (≥170 wpm), and each "That's N" hit bigger than the last.
- **Payoff 9:** R3: the flip in the main frame, 30% readable, an end-screen tease.
- **Rewatch 9:** outside the cut. Pin "Dive. Overturn it.", post the poll to Community, and cut three Shorts (6 cm; You're the VAR; the fist) that link here.
