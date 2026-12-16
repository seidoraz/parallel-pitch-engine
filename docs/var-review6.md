# VAR at Every World Cup: v6 review

**Counts (75 lines):** OK 45 · WEAK 23 · BROKEN 7

What I checked: all 150 stills, plus extra frames at 18–21, 59–64, 72.6, 95–102, 103–105, 111, 177–179, 198, 222, 253–255, 286–290 and 299–302 s.

## Suspected items

| item | result |
|---|---|
| s22 "YOU'RE THE VAR" stamp | **BROKEN.** From 96.9 to 97.6 s the stamp sits on **Hölzenbein's** beard and chin (white kit, left). It is not on Jansen. |
| OXFORD STUDY tag | **BROKEN.** During the push-in (59.5–60.7 s) the "O" spills out of the left end of the pill. |
| 1974 kits | Live shots are correct (s19–s21, s24, s25: orange NED, white FRG). In the **replays** (s22, s23, and the 1974 half of s71), the `replay()` filter `saturate(0.2) sepia(0.35)` turns the orange into tan or khaki. WEAK. |
| Mystery team in black (s03, s69 at 4:58) | **Half reads.** "WHO?" plus black kits works as a tease. But the blond mate is `extra3`, and 2 s later he appears big in England red on "It's not England". He is also Jansen in 1974. The reveal (s69 cut) shows different faces, so it does not land as an unmasking. WEAK. |
| TROPHIES IN PLAY badge collisions | **s45 BROKEN:** it covers "ENG" in the payoff score ARG 1–1 ENG. **s14 BROKEN:** it clips the card's "THE LAWS OF THE GAME" kicker. WEAK on s25 (card corner) and s11, s36, s48 and s64 (the right-hand team name is jammed under the badge). |

## BROKEN, plus the WEAK items worth fixing

| line | time | problem | fix (var-shots-v6.json) |
|---|---|---|---|
| s13 | 59.5–60.7 | The OXFORD STUDY replay tag overflows its pill on the left during `zoomTo`. The stat card also covers the keeper's head. | `args.label:"OXFORD"` (it fits the REPLAY-size pill; the card already says OXFORD STUDY). Stat card: `y:150` → `y:120`, `dur:3.1` → `2.6`. |
| s14 | 60.7–64.9 | Hurst's head is behind the law card for the whole line, so we see a headless body on "it never fully crossed". The badge clips the kicker. | `crop:{cx:540,cy:1000,w:2560}` (the headlineInsert default puts the head under the card). Delete the `counter` ui (the count does not change here). |
| s22 | 96.9–97.6 | The stamp covers Hölzenbein's face at the freeze and punch. The Dutch orange reads as tan. | Stamp `x:960,y:330` → `x:1480,y:240` (crowd, clear of both). Add `patch.filter:"saturate(0.75) sepia(0.1) contrast(1.12)"`. |
| s24 | 104.0–105.5 | The clock and "NETHERLANDS STILL 1-0" sit on Cruyff's face as he raises his arms. This is the payoff of "Dutch stay ahead". | `crop:{cx:1400,cy:820,w:2560}` (sideL: Cruyff on the left third). Clock `y:230` stays centred, so it is clear. |
| s38 | 177.2–179.1 | The Hand of God shows no punch. s37 ends with both men in the air, then s38 restarts on the ground. The ball passes at Maradona's chest and Shilton's waist, and the fist only swings after the ball is gone. The picture contradicts "punches it into the net". | Drop `slowmo`. `crop:{cx:540,cy:1000,w:2560}` (w 1800 cuts the arms). `contactAt:0.4`, `dur:1.2` as in s41 (whose recipe does show the fist on the ball), then hold. Or reuse s41's `replayFreeze` with `label` omitted and `freezeAt:0.4, zoomTo:1.3`. |
| s45 | 197.5–200.3 | The badge covers "ENG" in the score panel, on the very line that states the score. | Delete the `counter` ui from s45. Rule for the engine notes: no badge on shots with a `score` ui. |
| s66 | 285.7–288.4 | The VAR CHECKING pill covers Grosso's head the whole time. The freeze lands before the contact, so on "that dive" we see two men running. | Delete `ui[0]` (`var`); the LONG LOOK tag is enough. `freezeAt:0.7` → `1.05`, `ring:"contact"`, so he is frozen mid-fall. |
| s03 / s69 | 9.1 / 297.8 | Mystery faces: the blond is England's #6 from the next cut, and none of them match the reveal. | Mystery lift: `who:"extra4"`, `mates:[{"who":"voller"},{"who":"extra1"}]`, the same three as the s69 reveal, so the kit change is the unmasking. Add `patch.filter:"brightness(0.6) contrast(1.3)"` to both mystery shots. |
| s23, s71 | 97.6–102.5, 306–311 | The replay filter makes the 1974 Dutch kit tan. In s23 the PENALTY/DIVE buttons sit over the contact. | s23 and the s71 `a` sub-shot: `patch.filter:"saturate(0.75) sepia(0.1) contrast(1.12)"`. s23: `crop:{cx:600,cy:1245,w:2400}` so the prone Jansen lands below the buttons. |
| s59 | 252.9–255 | The "2002" title and then the VS badge land on the Spanish player's head. No Korean player is in frame. | `crop.cx:540` → `1000` (the player moves to output x≈615, between SPAIN and VS). |
| s25 | 105.5–111.9 | The badge overlaps the card's top-right corner. | Move the counter flip to s26 (`from:1,to:2,at:0.2`) and delete it here. |
| s26b, s63b | 115–119, 271–276 | Split labels ZIDANE, LAMPARD, RONALDO and RIVALDO are written across the foreheads. | Each sub-shot: `crop.cy:800` → `700`, so the heads drop under the label line. |
| s10b | 45–46.6 | "ON THE LINE?" is faint yellow on grass and runs into the post. | `x:1560,y:930`, or `color:"#ffffff"`. |
| s33a | 153–155 | The raised red card sits over the VAR CHECKING pill text. | Pill `t` ends before the card goes up (`dur:1.0`). |
| s55 | 236.8–239.8 | The clock covers two fans' faces. | Clock `y:110`, or `crop.cy:1250`. |
| s36b, s48b, s64a | — | The right-hand VS name crowds under the badge. "WEST GERMANY" reads small. | Delete the counter on these establishing shots. |

Other WEAK items, lower priority:
- s02b: UNDER REVIEW on Shilton's chest.
- s04b: the year roll reads "1959 VAR SWITCHED ON · BACK TO", and the caption shrinks at 20.5 s.
- s06b: the 1966/GOAL? stamps sit under a fan's chin.
- s07b: "WEST GERMANY" is half the size of ENGLAND.
- s17a: the trophy is cut off by the top of the frame.
- s28a: Suárez still reads as a keeper.
- s51a: the Brehme lowerThird is clipped at the left while it slides in.
- s71b: the WON stamps sit on the fallen bodies.
- s72a: the stat card is empty on "could gain" (`rowAt[0]:1.09` → `0.4`).

## Verdict

**Not publishable as rendered.** The seven BROKEN items are all JSON-only fixes. Four of them hit key moments: s22 (the "you're the VAR" freeze), s24 (Cruyff's payoff), s38 (the Hand of God) and s66 ("that dive"). Re-render those 7 lines and check them at the times above before v7.

OK (45): s00 s01 s05 s08 s09 s12 s15 s16 s18 s19 s20 s21 s27 s29 s30 s31 s32 s34 s35 s37 s39 s40 s41 s42 s43 s44 s46 s47 s49 s50 s52 s53 s54 s56 s57 s58 s60 s61 s62 s65 s67 s68 s70 s73 s74.
