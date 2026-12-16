# VAR at Every World Cup: draft 2 review

**Counts:** OK 40 · WEAK 47 · BROKEN 10 (draft 1: OK 8 · WEAK 27 · BROKEN 62)

## 1. Verdict

**Not publishable yet, but close to it.** Every chapter now has its incident, a monitor, a verdict stamp, the correct kits, and score bugs that track the story. The cold open works. The draft 1 failures are gone ("GOAL!" over the injuries, England lifting Germany's cup, the referee pointing 16 times).

What still blocks release:
- **The three penalty incidents read backwards:** the wrong man goes down in Hölzenbein, Völler and Grosso.
- **Zidane has a full head of hair**, next to a bald Materazzi.
- Two headline shots hide the hero's face.
- Overlays collide with the HUD on about 15 shots.

A few engine and layout fixes plus about 25 re-rendered shots make it publishable.

## 2. Top 10 remaining problems

1. **Foul duels read backwards** (s27, s30, s59, s75, s92; also on the monitors in s29, s63 and s77). `duel` with kind `trip` or `slide` draws A's `slideTackle` pose about one body-height above the floor. Engine fix: ground A during `slideTackle` (hip at FLOOR, slide along the turf). Stopgap: `kind:"charge"` (B uses `fallBack`).
2. **Wrong Zidane** (s80, s84). The `zidane` roster entry renders with dark, collar-length hair, and Materazzi (`extra6`) is bald and bearded, so it reads as a swap. Add a `zidane@2006` variant (shaved head, stubble) and give Materazzi dark short hair.
3. **`headlineInsert` covers the face** (s20 Hurst, s32 Cruyff) for the whole shot. Fix: lower the camera (`crop.cy` 1000 → 1180) or raise the card.
4. **HUD collisions:** the VAR pill over the bug (s18, s29, s51, s74), the bug over the clock (s13, s22, s58), labels on the bug (s16, s48, s70, s82), overlays on faces (s17, s50, s62, s64, s71). Rule: hide the bug while `var` shows; keep `clock`/`counter` y ≥ 330.
5. **Recycled clips:** keeper dive ×7 (s08, s15, s19, s53, s66, s81, s91), same referee-at-monitor shot ×6 (s03, s29, s39, s49, s63, s77), trophy over face ×3 (s10, s55, s78), s47 = s01.
6. **The Ghost Goal still doesn't show the ghost goal.** No crossbar in s14, the ball nowhere near the line in s15, and no 6 cm bracket in s19.
7. **Verdict beats land late or not at all.** NO GOAL in s21 arrives 0.6 s before the cut, s83 has no RED CARD, s72 no DISALLOWED, and in s40 the card is out of frame.
8. **Battiston celebrates** (s37). His arms are up with tears while the injuries are read out.
9. **Chapter cards** (s12, s25, s34, s45, s57, s79): the lower third bleeds through behind the card, the year is printed three times, and the VS labels don't match.
10. **Generic flyovers and loose ends:** a modern stadium for 1930 (s06), an empty pitch (s11), a grey roof filling the frame (s85), the 10.6 s climax on a small strip (s88). Captions shrink at random (s17, s59, s63, s69). The FIFA wallpaper in s73 is a trademark risk.

## 3. Shot table (BROKEN and WEAK only)

| id | verdict | problem | fix (var-shots.json) |
|---|---|---|---|
| s27 | BROKEN | Dutch defender airborne, Hölzenbein flat: reads as the Dutchman fouled | engine: ground `slideTackle`; stopgap `args.kind:"charge"` |
| s30 | BROKEN | both angles show the same inverted fall; "50 YEARS" stamp under caption | same duel fix in a/b; stamp `y:300` |
| s59 | BROKEN | Sensini tumbles over a flat Völler; caption tiny at 30% | duel fix; caption size fixed |
| s75 | BROKEN | Australian tumbles, Grosso flat: the "dive" is invisible | duel fix, or `kind:"charge"` with B `fallBack` |
| s92 | BROKEN | callback repeats both inverted falls; heads cut | duel fix; `crop.cy` 1100 → 1200 |
| s80 | BROKEN | Zidane with hair, Materazzi bald | `a.who:"zidane@2006"` (new bald variant); `b.who` a dark-haired extra |
| s84 | BROKEN | same hairy Zidane; LEGENDS stamp under caption | `left.who:"zidane@2006"`; stamp `y:700` |
| s20 | BROKEN | headline card hides Hurst's head the whole shot | `crop.cy:1180` or headline y up 150 |
| s32 | BROKEN | same, Cruyff's head hidden; strip under caption | `crop.cy:1180`; tally `y:700` |
| s37 | BROKEN | Battiston arms-up celebrating with tears over the injuries | `args.pose:"slumped"`/`sitHurt`, `expr:"pain"`; card y up |
| s03 | WEAK | title sits on top of monitor and referee | title `y:180`, or start it after the monitor is in |
| s06 | WEAK | modern stadium, "1930 / VAR SWITCHED ON BACK TO" reads garbled | `args.stadium:"wembley1966"`, `grade:"retro"`; counter `label:"VAR ON SINCE"` |
| s09 | WEAK | JUST THE RULES stamp green on green over tokens | stamp `color:"#ffffff"`, x into stand |
| s10, s55, s78 | WEAK | trophy covers the face in pose2 (`thinking`) | `pose2:"holdChest"` or `hold:null` from pose2 on |
| s11 | WEAK | high-rises; second half is an empty pitch | `stadium:"wembley1966"`, `teams` lined up |
| s12, s25, s34, s45, s57 | WEAK | lower third ghosting behind the card; year ×3; unequal VS labels | start `versus`/`lowerThird` after the card (`t ≥ 2.2`); one label style |
| s13, s22, s58 | WEAK | score bug covers the clock digits; s22 clock reads 106–110' with "19 MIN LEFT" | `score.y:120`, clock `y:330`; s22 clock `from:101,to:101` |
| s14 | WEAK | no crossbar, ball on the floor | `finish:"shootHigh"`, frame includes goal (`crop.cx:800`) |
| s15, s19, s91 | WEAK | reused keeper dive; ball nowhere near the line; card hides bar | new `lineCheck` shot: ball bounce at line, bracket `≈6 cm`; stat `y:860` |
| s16 | WEAK | LINESMAN: GOAL label on bug and head | labels `y:140`; bug hidden on split |
| s17 | WEAK | 96 REPLAYS counter over Hurst's head; counter vs #100 tag | counter `y:520`, `x:1500` |
| s18 | WEAK | hand at mouth, not ear; VAR pill over bug minute | pose `handToEar`; bug `t:` after pill or hidden |
| s21 | WEAK | NO GOAL pops 0.6 s before the cut | `var.at:0.9`; carry the stamp into s22's first 0.5 s |
| s28 | WEAK | bug still 0-1 at "Germans level" | first bug step `t:0.8` (1-1) |
| s29, s63, s77 | WEAK | monitor plays the inverted fall; pill over bug; 4th–6th copy of the same shot | fixed by the duel fix; vary the camera (`frame:"ots"` over the shoulder) |
| s40 | WEAK | red card out of frame at the top | `crop.cy:900` |
| s46 | WEAK | lower third covers Maradona; nobody "rises" | lowerThird `t:2.2`; `kind:"aerial"` |
| s47 | WEAK | frame for frame a copy of s01 | `freezeAt:0.95`, `slowmo:true`, closer crop `w:1800` |
| s48 | WEAK | HAND OF GOD title on the bug | title `y:320` |
| s50 | WEAK | NO ARGUMENTS stamp on Maradona's face | stamp `x:1450,y:250` |
| s51 | WEAK | VAR pill over bug | bug `t:` after the pill clears |
| s53 | WEAK | 4th keeper dive; ball over the bar at 30% | `goalSequence.0` dribble finish (Maradona rounding Shilton) |
| s62 | WEAK | BALL FIRST stamp on Völler's face; no ring on ball | stamp `x:1450,y:700`; `ring:"ball"` |
| s64 | WEAK | clock covers two fans' faces | clock `y:900` |
| s70 | WEAK | GOAL 1 label on the bug | labels `y:140` or bug off on split |
| s71 | WEAK | VAR pill on the scorer's face | `crop.cy:760` |
| s73 | WEAK | FIFA wordmark wallpaper; stamp on face | backdrop text "PRESS"; stamp `x:1500` |
| s74 | WEAK | name labels under the pill and bug | labels `y:200`; bug off |
| s76 | WEAK | ROUND OF 16 bug over a trophy lift | bug `event:"FINAL 2006 · BERLIN"` from t=1.5 |
| s79 | WEAK | chapter card cross-fades over faces | card on solid bg first, then fans |
| s81 | WEAK | Suárez reads as a goalkeeper; card hides him on the line | stat `y:860`; pose `handsUpLine` |
| s82 | WEAK | FT score covers both labels | `score.y:900` |
| s83 | WEAK | no RED CARD visible | `var.at:1.8` before the bug change |
| s85 | WEAK | first half is a grey roof | `crop` wider or start at orbit `t:1.5` |
| s88 | WEAK | 10.6 s on a small strip | strip `scale:1.6, y:540`; push-in on each flipped cup |

OK (40): s00 s01 s02 s04 s05 s07 s08 s23 s24 s26 s31 s33 s35 s36 s38 s39 s41 s42 s43 s44 s49 s52 s54 s56 s60 s61 s65 s66 s67 s68 s69 s72 s86 s87 s89 s90 s93 s94 s95 s96.
