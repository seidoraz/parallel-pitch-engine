# VAR long video: retention review 2 (v6 cut, 5:32)

Measured on `varout/r6/full.mp4` and `v6_audio.wav`. `sNN` = line `LNN` in `var-shots-v6.json`.

| Measure | v5 | v6 |
|---|---|---|
| First incident (Hurst strike) | ~0:55 | **0:41** |
| LRA (master) | 4.2 LU | **3.9 LU** (target 7–9) |
| Pre-verdict dips (momentary min) | none | -27 ("No goal") to -34 LUFS; "VAR says goal" **none** (-22) |
| VO pause before "No goal." | — | **0.2 s** |
| wpm: rules / 1966 / myths / rapid | 150/164/148/134 | **130**/149/137/**136** |

## 1. Scores

| | v5 | v6 | Why |
|---|---|---|---|
| Hook | 5 | **7** | Number in second 1, loop at 0:09, no title card. But frame 1 is a generic Brazil celebration with no VAR cue. 0:02–0:05 is a static grid on an empty stage. The "mystery cabinet" is three players in black kits with visible faces. Rules run to 0:31. |
| Pacing | 5 | **6** | More cuts, but the VO sits at a flat 130–150 wpm, "they come fast" is read slower than 1966, the LRA has not changed, and there are dead stretches (0:51–1:01, s36, s43). |
| Escalation | 5 | **7** | The reorder, counter and "That's N" work. The sound never climbs: the last 90 s is as loud as 1966. |
| Payoff | 6 | **7** | The loop closes and the 3-way poll works. The screen says **28%** while the VO says "nearly a third" (6/20 = 30%). The reveal reuses the hook's lift shot. |
| Rewatch/share | 5 | **6** | "≈6 CM SHORT" and PENALTY/DIVE can be clipped. "You're the VAR" never gives an answer. |

**Predicted AVD: 2:35–2:50 (47–51%)**, against about 2:35 (40%) for v5.

## 2. v5 recommendations

| # | Recommendation | Landed? |
|---|---|---|
| 1 | Hook A | **The words, yes; half the pictures.** Frame 1 has no VAR pill and no cracked cup. The grid stays on screen for 2.5 s. In the Hand of God frame (0:08) the ball is away from the fist and Shilton is smiling. The silhouettes are not silhouettes. |
| 2 | Rules in 3 lines, done by 0:22 | **Partly.** It takes 16.6 s, ends at 0:31, and is the slowest chapter. s05 repeats the hook grid. |
| 3 | Myths mid-video, 1982 as their closer | **Yes.** The last 2:47 is all trophy swings, but the myth block runs 53 s (about 40 s was planned). |
| 4 | Say the count, keep the counter on screen, add re-hooks | **Yes, the best fix.** |
| 5 | Interactive 1974 | **Mostly.** The VO talks over the countdown, so the viewer gets no moment to decide and never gets an answer. |
| 6 | New ending | **Yes,** apart from the 28%. The reveal pause is only 0.5 s. |
| 7 | No cards, monitor ×2, no empty aerials, show Hurst | The cards are gone, the monitor appears twice, and Hurst is shown. **The aerials are back** as chapter openers (s07, s31, s36 for 4.4 s, s48, s64) with players too small to see. New repeats: the "VAR DECISION" bokeh shot (s15, s24, s42, s60), and the "finger to ear" pose, which reads as a hand over the face (s04, s12, s40, s54, s57, s73). |
| 8 | Silence before verdicts, LRA 7–9, rapid ≥165 wpm | **Mostly not.** The dips are shallow, the LRA is 3.9 and rapid fire runs at 136 wpm. The gaps now vary, but the longest (1.36 s) falls at 1:18. |

## 3. Remaining problems, ranked

**P1. The first 40 s.**
- `s00`: add `ui {type:'var', text:'CHECKING…', t:0}` and a red-"?" crack on the cup at 1.2 s. Move the grid segment to `at` 3.9 so it lands on "grabs".
- `s05`: replace the repeated grid with a flash-forward made of 3 × 1.3 s `cuts`: the `duel` Schumacher charge, the `duel` Völler fall, the `goalSequence` Wilmots header, each stamped CLEAR & OBVIOUS?.
- `s04`: drop the `flyover@5.0` segment and slam "1930–2014" as a stamp.
- `s07`: cut the flyover to 1.2 s. Target: the Hurst strike before 0:35.
- `s03`/`s69`: make the mystery team true silhouettes (black fill, no faces, rim light).

**P2. Verdict sound (no re-record).** Add a per-line `pre` pause to the script engine:
- L15 "No goal.": `pre` 0.6, then a 0.7 s hold.
- L63: `pre` 0.5 and a real `drop` beat.
- L69 "It's West Germany's": `pre` 0.9.
- In every drop, mute music **and crowd** below -40 dB.
- Music: -3 dB in the myths (1:52–2:45), +2 dB in rapid fire, +3 dB from L67. That gives a rising arc (LRA ≥6).

**P3. VO pace (TTS re-render, same words).**
- `c7_rapid`: speed 1.14 → 1.25, gap 0.6 → 0.25.
- `c1_rules`: speed 1.08 → 1.15, gap 0.6 → 0.3.
- `c2_1966`: gap 0.9 → 0.6.

**P4. Myth block is too long.**
- Cut L28 (Suárez). Its visual is a keeper diving and it is the weakest item; cutting it saves 4.6 s.
- L26 becomes "Before you type it: yes, we checked Zidane. And Lampard. And the worst foul in World Cup history."
- `c4_nochange` speed → 1.18.

**P5. Dead visuals.**
- `s43`: the Goal of the Century is shown as numbered dots. Use a side-on dribble (`goalSequence.1` plus 4 × 0.9 s `cuts` of England players left behind).
- `s36`: aerial 1.2 s, then a `duel` face-off between Maradona and Shilton.
- `s12`: the ref stands alone for 4 s. Use a `portrait` close-up and cut at 2.0 to the replay.
- `s13`: move the Oxford card off the goal mouth and bring `measure.at` forward to "studied".
- `s14`: the headline covers Hurst's face. Lower it.
- Change the ear `act` to a hand at the side of the head plus an earpiece ring.

**P6. Payoff accuracy.**
- `s68`: change 28% → **30%** (or "NEARLY 1 IN 3").
- `s69`: on "It's", turn the silhouettes white and flip 3 cups upside down.
- `s23`: add 1.0 s after "can't agree" with "OUR CALL? PINNED COMMENT", and pin "Dive. Overturn it."

**P7. "That's five" sags.** Merge L61–L62: "Same tournament: Wilmots heads in against Brazil, disallowed, and the ref later admits it." One re-record; saves about 2.5 s.

## 4. What gets each score to 9

- **Hook:** an incident in motion on frame 1 (Hurst's ball frozen, VAR CHECKING) under the same words. True silhouettes. Rules in ≤10 s. First incident by ≤0:30.
- **Pacing:** an average of ≥155 wpm and rapid fire at ≥170. No shot of 3 s or more without new information. LRA ≥7. Real silence before every verdict.
- **Escalation:** each "That's N" gets a bigger hit, and the music adds a layer per count from 4/6. 2002 is compressed (P7).
- **Payoff:** the cabinet literally flips, 30% is correct, the reveal is held for 0.9 s, and an end screen teases the next what-if with the same counter.
- **Rewatch:** three self-contained 15–20 s Shorts (6 cm; You're the VAR with its answer; the fist on the monitor) that point here, plus the poll as a Community post.
