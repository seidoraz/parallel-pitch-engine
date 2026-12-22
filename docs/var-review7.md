# VAR at Every World Cup: v7 review

**Counts (75 lines):** OK 53 · WEAK 19 · BROKEN 3 (v6: 45 / 23 / 7)

Checked: 150 stills plus ~90 extra frames (0–30, 97–103, 174–193, 216–220, 281–297, 315–327 s).

## What v7 changed

| item | result |
|---|---|
| Cracked cup | Good frame-1 hook, but the cup and crack sit half under the VAR pill. WEAK. |
| 20-cup grid, L04 earpiece | Clean. OK. |
| L05 flash-forwards | Schumacher and Völler read, but no clip names its year, and Wilmots has no header (the ball is a metre above him). WEAK. |
| Silhouettes and reveal | The reveal at 295.7 lands: a flash, the same three figures in white with matching hair, the ENG and FRG tiles flipped. The centre lifter's head merges into the cup. WEAK on L03, OK on L69. |
| OUR CALL? card | 102.3–103.2, readable. OK, but L23 before it is BROKEN. |
| L43 Goal of the Century | **BROKEN:** Maradona jogs through an empty centre circle and beats nobody. |
| L51 tight Penalty | A still face, with no arm or whistle in frame. WEAK. |
| Recount | Deals on "Twenty", one flip per word, ends at **30 %**. OK. |
| Ending poll | The 3-2-1 runs to the last frame. OK. The 1986 stamp covers a face. WEAK (L74). |
| v6 BROKEN | OK: L14, L24, L45. Now WEAK: L13, L22, L38 (fist now on the ball). Still BROKEN: L66. |

## BROKEN, plus the WEAK items worth fixing

| line | time | problem | fix (var-shots-v6.json) |
|---|---|---|---|
| **L23** | 97.4–101.5 | **Heads cut off:** both heads are above the frame on "Penalty, or dive?" (97.6, 98.6, 100.8). The v6 `cy:1245` overshot. | `crop:{cx:540,cy:1000,w:3000}`, the same framing as L22. Check that the buttons clear Jansen at 101.6. |
| **L43** | 188.0–193.6 | **Contradicts "dribbles past half of England's team":** `goalSequence` clears opponents from the scorer's path (`near()` < 7 m). | Replace cut 2 (`at:2.01`) with `macro:'tactics'`, `dur:1.2`: Maradona `path` [-5,8]→[38,2], plus five `england1986` movers on that line at x 4/12/20/28/36, each lunging at the path. Keep the strike. |
| **L66** | 281.4–283.4 | **On "that dive" the Australian is down and Grosso is upright.** It reads as the Aussie diving. | `speed:0.4 → 0.6`, `freezeAt:1.05 → 1.7` (≈ inner 1.0 s, after contact). Check at 282.1 that `b` (Grosso) is mid-fall. |
| L00 | 0.0–3.9 | The cup is under the VAR pill. | `crop.cy:800 → 700`; crack `r:70 → 95`. |
| L05 | 22.3–25.9 | No years; no header. | Stamps `1982 · CLEAR & OBVIOUS?` etc. Cut 3 becomes `duel` `kind:'aerial'` (belgium2002 #7 v brazil1998), `contactAt:0.3, freezeAt:0.45`. |
| L22 | 96.9–97.4 | YOU'RE THE VAR overlaps the REPLAY tag. | Stamp `x:1480,y:240 → x:1250,y:420`. |
| L51 | 219.4–220.3 | No arm, so "Penalty" is a still face. | `crop:{cx:700,cy:820,w:2300}`. |
| L38 | 174.5–176.4 | The badge sits on Shilton's head at the contact. | Delete the `counter` ui from L38. |
| L13 | 53.7–59.5 | The stat card still covers the keeper's head. | `crop.cy:960 → 1060`. |
| L72 | 306.7–309.8 | The stat card covers the German's head. | `crop.cy:720 → 620`. |
| L26b, L63b | 115–119, 268–271 | Labels on foreheads; LAMPARD under the badge. | The v6 fix is not applied: sub-shots `crop.cy:800 → 700`, and no counter. |
| L29 | 131–134 | The score panel covers the labels. | Labels end before the `score` `t`. |
| L74 | 320.8–322.4 | The 1986 stamp covers a mate's face. | Cut 3 stamp `y → 600`. |

Other WEAK items: L01/L17 (trophy clipped at the top), L03 (the head merges with the cup), L07b (WEST GERMANY small), L16b/L49 (face at the edge, lowerThird clipped), L28 (Suárez reads as a keeper), L59 (no Korean player), L63a (GOAL banner over the keeper).

## Verdict

A clear step up: the hook, grid, recount, reveal and poll work. **Three key beats are still broken:** L23, L43 and L66, all plan-only fixes. Re-render them (plus L00, L05, L22 and L51) and check the frames at 98.6, 190.4 and 282.1 s.
