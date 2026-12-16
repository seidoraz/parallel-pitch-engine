# VAR at Every World Cup: draft 3 review

**Counts:** OK 49 · WEAK 40 · BROKEN 8 (draft 2: OK 40 · WEAK 47 · BROKEN 10)

Checked: all 194 stills, plus extra frames from `r3/full.mp4`.

## 1. Verdict

**Not publishable.** It is clearly better than draft 2:
- All eight foul duels now read correctly.
- Zidane and Materazzi are fixed.
- Battiston is fixed.
- The RED CARD (s83) and DISALLOWED (s72) verdicts now land.

Eight shots still fail. Three are draft-2 BROKENs nobody touched (s20, s32), or claimed fixes that did not work (s15, s82). One is a new regression (s48). The other three are the score-bug-over-clock problem (s13, s22, s58). That one has been flagged twice, so I now rate it BROKEN: the minute digit is unreadable on the shot that says "101st minute". The fixes are small, all in the JSON, and need about 20 re-rendered shots.

## 2. Claimed fixes

| claim | result |
|---|---|
| Slide/trip duels s27 s30 s59 s75 s92 + monitors s29 s63 s77 | **Confirmed.** The tackler slides on his back and the fouled player falls face-first, in all 8. |
| Bald Zidane + separate Materazzi (s80, s84) | **Confirmed.** Zidane is shaved, Materazzi has dark hair and a beard (#23). Small issue: in s80 Materazzi stands grinning while he is headbutted. |
| Battiston hurt → unconscious (s37) | **Confirmed.** He sits clutching himself, then lies flat. |
| Hurst bar + bounce + "≈ 6 CM SHORT" (s14, s15, s19) | **Partly.** s14: the ball hits the bar (50.0 s) but flies *up and out*. Hurst is never seen. s15: the ball drops (52.4 s), then is **above the crossbar on "On the line?"** (53.2 s). The stamps sit on the bar at low contrast. s19: the bracket and "≈ 6 CM SHORT" pill appear at 71.9 s. OK, but the stat card covers the keeper and repeats the number. |
| No score bug under the VAR pill | **Confirmed** in s18, s29, s51, s74, s83. |
| No score bug on split screens | **Failed in s82.** The bug sits on the LAMPARD and OVER THE LINE labels from 0 to 2.6 s, then a big GER 4–1 score panel covers them again from 3.5 s. The VAR pill also covers the labels at 316 s. s16, s30, s70 and s92 are fine. |
| Verdict timing | **Confirmed:** s21 NO GOAL, s40, s72 DISALLOWED, s83 RED CARD at 322.3 s. |
| Chapter cards without location labels | **Confirmed.** Still weak: unequal VS labels (below). |
| No white first frame | **Confirmed.** Frame 0 is the trophy lift at mean luma 119. |

## 3. Remaining BROKEN shots

Engine facts behind these fixes:
- `headline` and `score` overlays have a **fixed y** (7% of the height) and ignore `y`. So `crop.cy:1180` on s20 and s32 changed nothing.
- `clockShot` puts its clock at y 230, right under the `score` panel.

| id | problem | fix (var-shots.json) |
|---|---|---|
| s13 | The ENG 2–2 FRG panel sits on the clock, which reads "10▢:19" under the 101' tag. | `ui[0].type:"score"` → `"bug"`, add `event:"WORLD CUP FINAL 1966"` (top-left, like s14) |
| s22 | Same collision, and the panel resizes from small to full width in the middle of the shot. | Replace both `score` entries with `bug` (hs 3 `t:0,dur:0.8`, then hs 2 `t:0.8`), `event:"1966 · ALT"` |
| s58 | Same collision: "84▢19". | `ui[0].type:"bug"`, `event:"WORLD CUP FINAL 1990"` |
| s15 | The ball is above the crossbar on "On the line?", and the stamps are half-hidden on the bar. | `macro:"replayFreeze"`, `args:{shot:<current inner>, freezeAt:0.66, ring:"ball", label:"SUPER SLO-MO", dur:3.39}`. Stamps: `x:1600,y:560` and `x:1600,y:700` (right of the post) |
| s20 | The headline card hides Hurst's head for the whole 4.5 s. | `args.text:"WHOLE BALL, WHOLE LINE"` (2 lines, shorter card), plus `args.patch.camera:[{t:0,x:540,y:1050,zoom:1.0},{t:4.5,x:540,y:1030,zoom:1.1}]` so the head lands below the card. Drop `crop` |
| s32 | The same card hides Cruyff's head. | `args.text:"NEVER WON IT?"`, same `patch.camera`. Tally `y:860` |
| s48 | **Regression:** the HAND OF GOD title (`y:320`) sits on Maradona's face from 2.0 s. | Replace the title with `{type:"stamp",text:"HAND OF GOD",t:2.0,x:1450,y:300,color:"#ffd23f"}` |
| s82 | The bug, then the 4–1 panel, then the VAR pill cover both split labels. | Delete the `bug` and `score` entries. Replace `var` with `{type:"stamp",text:"GOAL",color:"#2fe6a0",t:2.65,x:1440,y:560}` and add `{type:"stamp",text:"GER 4–1 · FT",t:3.5,x:1440,y:700}` |

## 4. Top 8 WEAK

1. **Trophy over the face, third draft running** (s10, s55, s78). In `pose2`, the cup covers the face. Fix: `args.pose2:"holdChest"` in s10 and s55; in s78, the same for the Cafu half.
2. **Hand of God has no rise and no punch** (s46, s47). In s46, `contactAt:3.5` of 3.6 s means the jump never shows: set `contactAt:2.0`. In s47 the ball sits at chest height: set `contactAt:0.3`, `freezeAt:0.45`, and add `ring:"ball"`. Better still, give s53 its own Maradona finish, not the 4th keeper dive (`beaten:"roundKeeper"` or a `goalSequence.0` dribble).
3. **Unequal or unreadable VS labels** (s12, s25, s34, s45, s57). `fit()` shrinks long names: CRUYFF'S NETHERLANDS ends up about 40% the size of VS. Dark-blue ARGENTINA disappears on the beige Azteca and the grey Rome. Fix: names of 7–11 characters (`"W. GERMANY"` / `"NETHERLANDS"`), and `leftColor:"#8fd0ff"` for Argentina (s45, s57). Use white for FRANCE (s34) and ENGLAND red (s12) for both sides.
4. **The VAR pill and verdict banners sit on faces in the rapid-fire block** (s71, s74). In s71 the GOAL banner covers the scorer: set `crop.w:3000, cy:700` so he sits below it. In s74 the pill clips the RIVALDO label and the banner sits on his eye: on splits, use a `stamp` (as in s82). Remove the BRAZIL lowerThird, or set it to `y:980`.
5. **s64: the clock is hidden behind the caption** (`y:900`). Set the clock to `y:230` and remove the `bug` (it is ALT TIMELINE twice anyway).
6. **s75: the GROSSO lowerThird covers Grosso as he falls** (`t:3.6`). Set `t:0.3, dur:2.2`, so it shows while he dribbles.
7. **s19 shows the 6 cm twice and the card hides the keeper.** Delete the `stat` ui and set `measure.at:2.6`, so the bracket carries it from the word "studied".
8. **Captions shrink at random** (s17 "THE WAY VAR", s59, s63, s65, s67, s69, s79a). This is the third draft with it. It is a caption-fit clamp in the engine, not a JSON fix: minimum scale 0.85, and split the chunk instead of shrinking it.

Other WEAK: s03 (pill ghosts through the title: `var.dur:2.7`), s06/s11/s88 (high-rise flyovers; s88 strip small), s09, s14 (no Hurst), s16, s17 (counter on Hurst), s18 (fist at mouth), s30 (stamp crosses DIVE label: `x:480,y:700`), s40, s50 (stamp on Shilton: `y:180`), s53, s54, s59, s65, s76 (ROUND OF 16 bug on trophy lift), s79, s80, s81 (Suárez reads as keeper), s85 (grey roof), s91 (7th keeper dive).

OK (49): s00 s01 s02 s04 s05 s07 s08 s21 s23 s24 s26 s27 s28 s29 s31 s33 s35 s36 s37 s38 s39 s41 s42 s43 s44 s49 s51 s52 s56 s60 s61 s62 s66 s68 s70 s72 s73 s77 s83 s84 s86 s87 s89 s90 s92 s93 s94 s95 s96.
