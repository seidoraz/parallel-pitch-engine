# VAR at Every World Cup: draft 4 review

**Counts:** OK 53 · WEAK 43 · BROKEN 1 (draft 3: OK 49 · WEAK 40 · BROKEN 8)

Checked: all 194 stills, extra frames for s15, s48 and s82, and a luma scan of the full file.

## 1. The 8 claimed fixes

| shot | result |
|---|---|
| s13 | **Confirmed.** Clock 100:19 → 100:48, nothing over it. |
| s22 | **Confirmed.** Clock 101:00 "19 MIN TO PLAY", no resizing panel. |
| s58 | **Confirmed.** Clock 84:19 → 84:47, readable. |
| s15 | **Partly.** The freeze works: the ball is ringed in the goalmouth on "On the line?" and never above the bar. But at `x:1600` the "ON THE LINE?" stamp lands on the right post, so "ON" is cut, and red on green is low contrast. "OVER IT?" reads. WEAK. |
| s20 | **Confirmed.** The card sits above Hurst, head clear. |
| s32 | **Confirmed.** Cruyff's face is clear. |
| s48 | **Confirmed, with notes.** The stamp is off his face, but red (not `#ffd23f`) and weak on the red bokeh. **New defect:** a dark 15 px strip runs down the right edge all shot (backdrop ends inside the frame, `crop.cx:1000, w:2560`). WEAK. |
| s82 | **Failed.** Bug and 4–1 panel are gone, but the `var` ui is still in the JSON. From 315.9 s the VAR pill clips both LAMPARD and OVER THE LINE again. At 317 s the `var` banner plus the GOAL stamp put **two GOALs** over the keeper. On "Germany still win 4–1", the red "GER 4–1 · FT" stamp sits on the ball ring and cannot be read. |

## 2. BROKEN

Only one is left.

| id | problem | fix (var-shots.json) |
|---|---|---|
| s82 | The VAR pill covers both split labels. The GOAL appears twice. The final-score stamp, the payoff of the line, cannot be read. | Delete `ui[0]` (`type:"var"`). Keep the GOAL stamp but move it off the ring: `{type:"stamp",text:"GOAL",t:2.65,dur:0.85,x:1500,y:800,color:"#2fe6a0"}` (the grass under the goal on the right half). Change the score stamp to `{type:"stamp",text:"GER 4–1 · FT",t:3.5,x:1500,y:800,color:"#ffd23f"}`. Neither may sit at y 600, where the ring is. |

Nothing new reaches BROKEN. The 15 single white frames (e.g. 180.4 s) are the flash transition, not a fault, though overused.

Cheap fixes for the two partial fixes:
- **s15:** `ui[1]` → `x:1560, y:780, color:"#ffd23f"`; `ui[2]` → `x:1560, y:930, color:"#ffd23f"`. Grass below the goal, clear of the post.
- **s48:** `crop:{cx:960, cy:1100, w:2400}`; stamp `color:"#ffd23f"`.

## 3. Publishable?

**No, not as rendered** — but it is one shot away. With s82 re-rendered and checked at 316–319 s it is a **yes** for a first long video on a small channel: the story reads end to end, names, kits and scores match the narration, and no face is covered at a key moment. The rest is polish.

Top 5 WEAK points for v5:

1. **Trophy over the face, fourth draft running** (s10, s55, s78b). Fix: `args.pose2:"holdChest"` in s10 and s55, and on the Cafu half of s78.
2. **Hand of God has no rise and no punch** (s46, s47). He jogs in s46; on "punches it into the net" the ball is at his chest. Fix: s46 `contactAt:2.0`. s47 `contactAt:0.3, freezeAt:0.45, ring:"ball"`, with the ball above the head.
3. **Unreadable VS labels** (s25b, s45b, s57b). "CRUYFF'S NETHERLANDS" is tiny orange text on grey. Dark-blue ARGENTINA disappears on the beige Azteca and the grey Rome. Fix: `"NETHERLANDS"`, and `leftColor`/`rightColor:"#8fd0ff"` for Argentina.
4. **Verdict pills and banners sit on faces and labels** (s71, s74; the same habit, milder, in s21, s31 and s51). In s74, the pill clips RONALDO and RIVALDO, and the GOAL banner covers both mouths. Fix: on s74, use the s82 recipe (`stamp`, no `var`). On the portrait verdicts, move the banner below the chin (`crop.cy` +120, so the head sits under the banner line).
5. **Captions shrink at random** (s17b "THE WAY VAR", s59a, s63a, s65b, s67a, s69a, s79a). Fourth draft running. Engine caption-fit clamp: minimum scale 0.85, split the chunk instead.

Other WEAK, unchanged unless noted:
- s03, s06/s11/s88, s09 ("JUST THE RULES" over the dots)
- s14 (no Hurst)
- s15 and s48 (see above)
- s16, s17, s18
- s19 (the stat card still repeats the 6 cm and covers the keeper)
- s30 (stamp crosses DIVE), s40
- s50 (stamp on Shilton), s53, s54 (the score panel touches the head), s59
- **s61 (new):** the bug says 85' while the clock runs to 89:00. Fix: delete the bug.
- s64 (the clock is still hidden behind the caption)
- s65, s75 (the Grosso lowerThird covers his fall: `t:0.3,dur:2.2`)
- s76 (ROUND OF 16 bug on the trophy lift)
- s79b (chapter text over the celebrating players)
- s80, s81 (Suárez reads as a keeper), s85 (grey roof), s91 (7th keeper dive)

Still OK but worth a touch: s62b (stamp on Sensini), s92b (VAR pill on the 1974 label).

OK (53): s00 s01 s02 s04 s05 s07 s08 s13 s20 s21 s22 s23 s24 s26 s27 s28 s29 s31 s32 s33 s35 s36 s37 s38 s39 s41 s42 s43 s44 s49 s51 s52 s56 s58 s60 s62 s66 s68 s70 s72 s73 s77 s83 s84 s86 s87 s89 s90 s92 s93 s94 s95 s96.
