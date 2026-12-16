# Thumbnail concepts: "What If VAR Existed at Every World Cup?" (VarWorldCups, 5:27)

Built only from engine assets (rig characters from `src/rig/roster.ts`, kits from `src/cast`, the generic `Trophy`
and `Ball` props, the night/dusk `stadium` set as a blurred backdrop). No photos, no FIFA / World Cup marks, no
broadcaster logos.

* Specs: `src/episodes/thumbs-var.ts` (`THUMBS`, exported from `src/episodes/index.ts`)
* Renderer: `src/dev/Thumb.tsx` (1920x1080 design space, rendered at 1280x720; outline + rim-glow filter on the
  subject, blurred/darkened set, radial vignette, Lilita One text with a thick stroke and drop shadow)
* Compositions: `ThumbA` … `ThumbD` (Studio folder "Thumbs", registered in `src/Root.tsx`)
* Render: `npx remotion still src/index.ts ThumbA out/thumbs/thumbA.png --frame=0 --log=error --browser-executable=/usr/bin/google-chrome`
* Feed mock + mobile downscales: `scripts/thumb-feed.sh` → `out/thumbs/feed.png`, `out/thumbs/mobile/`

## Research notes (short)

* One subject, tight crop, at most one or two pointers (ring/arrow); 3–5 words max in big bold sans with a stroke;
  bright subject on a darker background; keep the lower-right corner free (duration stamp); check at feed size;
  the thumbnail should add a hook the title does not already say. (vidIQ, "YouTube Thumbnail Design Tips 2026".)
* Football channels launch with 3+ thumbnails and A/B them; the leader is visible within hours
  (FutCrunch at VidSummit 2026, air.io). → Ship A, B and C as YouTube "Test & Compare" set.

The title already says *VAR* and *World Cup*, so no thumbnail repeats them. Each one says what VAR would **take
away**.

## The four concepts

### A: "NO GOAL" (Hand of God overturned)  ★ rank 1
Maradona (argentina1994 kit, rig `maradona`) in a tight bust, fist raised (pointUp pose with a fist), cheeky grin,
cold-blue rim and light burst. Yellow ring on the fist. Right: a red rubber-stamp **NO GOAL** under a
"● VAR CHECKING" pill.
*Why it wins:* the most famous foul in World Cup history is recognisable from the fist + the stripes alone, and the
stamp reverses it. Face + emotion + one red block = strongest read at 168 px. Text 2 words.

### B: "STRIPPED?" (cracked trophy in the VAR frame)  ★ rank 2
A giant gold cup with a crack, gold glow and rays, inside yellow broadcast frame corners, "● VAR CHECKING" pill.
Left: Völler (West Germany kit) hands on head, open-mouth shock, white rim. **STRIPPED?** in yellow-gradient text.
*Why:* the payoff of the video (a trophy taken away) as one object; works without knowing any incident. Text 1 word.
Weaker than A because the player is generic-looking at feed size.

### C: "6 CM / NOT IN?" (1966 ghost goal)  ★ rank 3
Top-down goal line: dark netted goal above a thick white line, the ball resting on the line, a yellow dimension
line with a **6 CM** tag measuring how far it is from being fully over. Left: an England 1966 player (red kit),
hands on head, scared, red rim. **NOT IN?** below.
*Why:* a precise number is a strong curiosity gap and very English-audience friendly. Ranked 3rd: two text items
compete a little, and the face is less iconic than Maradona.

### D: "6 CUPS GONE?" (tally flip)  ★ rank 4
Schumacher (grey keeper kit) bust in shock, gold rim. Right: three gold cups above three grey cups with red "?",
headline **6 CUPS GONE?**.
*Why last:* clearest statement of the payoff, but six small objects split the focal point and the headline is the
longest (3 words, 2 lines). Good as a later swap-in if A/B/C stall.

## Ranking and test plan

1. **A** (lead) 2. **B** 3. **C** 4. D (reserve).
Upload with A; run YouTube Test & Compare with A, B, C.

## Self-check log

* Pass 1: first layout. Faces too small (~25 % of height); C's ball and line unreadable; D had a floating head.
* Pass 2: faces scaled to 35–40 % of height (bust crop); C rebuilt as a top-down goal line with net; D trophies in a
  single row; Maradona reused in two variants.
* Pass 3 (168 px + 320 px + feed mock): A's stamp and fist ring clipped the edges → moved in; C ball moved left so the
  **6 CM** tag fits; D switched to Schumacher (variety vs A), trophies to 2 rows of 3; the bottom-right "?" cup collided
  with the 5:27 stamp → moved left; B player enlarged (face was too small at 168 px).
* At 168 px: A (red stamp + face), B (gold cup + STRIPPED?) and D (6 CUPS GONE?) read instantly; C's "6 CM" tag and
  NOT IN? read, the gap itself does not (by design: the tag carries it). "VAR CHECKING" pills are texture only at
  168 px; nothing depends on them.

---

# Round 2 (after docs/thumb-review.md): A v2, C v2, E

Review scores: A 6.5, C 6.0, B 4.5, D 4.0 → B and D dropped. Test & Compare set: **A2, C2, E**.

| file | composition | what changed |
|---|---|---|
| `out/thumbs/thumbA2.png` | `ThumbA2` | **VAR: NO GOAL.** Rebuilt Maradona (mop, wide jaw, thick brows, thick neck), arm thick and attached to the shoulder, a drawn fist (knuckles to camera, ~150 px @1280) on a white Azteca-style ball (dark triangles, no logo) with 3 impact lines, yellow #FFD21F ring on the contact. Closed-mouth smirk, one brow up, eyes on the stamp. Pill deleted; black "VAR:" tab on a rough-edged #E5202A stamp (−6°). Rays dimmed 30 %, cold blue behind the head. Face ≈ 40 % of the height (45 % would cut the mop or lose the stripes and the 10). |
| `out/thumbs/thumbC2.png` | `ThumbC2` | **6 CM SHORT.** Amber 24-panel leather 1966 ball (~390 px @1280), 110 px goal line, red bracket from the ball's trailing edge (red guide) to the line's goal-side edge with a leader to one tag "6 CM SHORT" (white on #E5202A). "NOT IN?" deleted. New roster entry `hurst` (side parting), plain red crew neck (trim = shirt colour), white 10, grimace with eyes 15 % taller. Yellow VAR corner brackets around the ball. |
| `out/thumbs/thumbE.png` | `ThumbE` | **CAUGHT.** Left: Maradona "uh-oh" (wide eyes, tight teeth grimace, sweat drop) looking right. Right: pitch-side monitor tilted 8° with "VAR" on a black top bar; the screen shows his fist on the ball with a red circle on the contact. NO GOAL stamp across the monitor's lower third. Dark blurred stadium so the screen is the brightest area. |

All three keep the bottom-right 220×110 px (1280 frame) empty. Feed mocks: `out/thumbs/feedDark.png`,
`out/thumbs/feedLight.png`, phone column at the 168 px tile size: `out/thumbs/mobile/feed{Dark,Light}-small.png`
(`scripts/thumb-feed.sh`, default variants A2 C2 E).

168 px check: all three read on both UIs. A2: face + red "VAR: NO GOAL" + ball; C2: amber ball + red tag (the
bracket itself is too small to read, the tag carries it); E: monitor with "VAR" + NO GOAL + worried face. The fist on
E's screen is small at 168 px; the ball and the red ring carry it.

Ranking after round 2: **E ≈ A2 > C2.**

Roster (also used by the video): `maradona` mop (`curl` silhouette, crown dome), wider jaw, thick brows, neck;
`voller` permed mullet + moustache (new beard style `moustache`); `schumacher` curly blond perm + moustache;
new `hurst`. Checked in VarWorldCups stills: L42 (frame 5600) and L46 (5980) Maradona heads are inside the frame;
L49 (6420) Völler's crown is hidden under the score bug, as it was before the change (framing of that shot).

---

# Round 3 (review "Round 2" fixes): A3, C3, E3

Outputs: `out/thumbs/thumbA3.png`, `thumbC3.png`, `thumbE3.png` (compositions `ThumbA3`, `ThumbC3`, `ThumbE3`);
feeds `out/thumbs/feedDark.png`, `feedLight.png`, `mobile/` (`scripts/thumb-feed.sh`, default A3 C3 E3).

**Ball.** A3 and E3 use the engine's own ball prop (`Ball` in src/engine/props.tsx): one black pentagon facing the
camera, five partial ones around it. The ▶ panels came only from the thumbnail-only "azteca" style; the video's ball
prop never had them, so the video is unchanged. C3 keeps the amber 1966 leather ball (the review asked to keep it).

| fix | done |
|---|---|
| A1 pentagon ball, ~200 px, fully in frame; fist/ball/ring lower | ball top ≈ 37 px below the edge, ring and lines unclipped |
| A2 arm from the right shoulder, 20–25° out, sleeve, ≥30 px gap | drawn arm ≈ 27° from vertical, rooted on the rig's right shoulder (the rig's own right arm is swung back out of sight), light-blue sleeve on the upper 40 %; gap to the mop ≈ 40 px @1280. The root is at the rig shoulder (~x 533, y 537 @1280), not the review's x 560, y 470, which is above the shoulder of this crop |
| A3 lids open, direct gaze, brow +20 px, smirk +25 % | lid 0.04, hooded 0, eyes 20 % taller, look at camera, browAsym +14 (≈ +20 px @1280), mouth width 1.44 |
| A4 no crease lines | age / bags / nasolabial / cheekbones 0 and no cheek lines; two tiny smile dimples at the mouth corners remain (drawn by the smile itself) |
| C1 no bracket hairlines; tag with a pointer tail to the ball/line contact | done; ~75 px tail to where the ball's edge leaves the line |
| C2 seat the ball (down 40 px, ~⅓ on the line, contact shadow) | done |
| C3 "1966" black tab on the tag | done (same system as A's "VAR:") |
| C4 no curved chest trim line | new kit flag `plain` (no light edge across the chest); the crew-neck collar stays |
| E1 pentagon ball | done |
| E2 screen content 1.6×, red circle 10 px | done |
| E3 stamp on the bottom bezel, ≤15 % of the screen | stamp sits below the screen; it overlaps only the bezel and the stand |
| E4 face 40 %, pupils hard right, eyes +15 %, no creases | done |

168 px check (mobile/thumb*3_168.png, feedDark/Light-small): A3 reads as ball + fist + "VAR: NO GOAL" with the face
looking out; C3 reads as amber ball on the line + "1966 / 6 CM SHORT" with the tail; E3 reads as fist + ball inside the
VAR screen + NO GOAL. The bottom-right 220×110 px is empty on all three.

---

# Round 4 (review "Round 3"): A4, E4 (C3 ships unchanged)

* `out/thumbs/thumbA4.png` (`ThumbA4`): the arm is a tapered shape, 130 → 112 design px (≈ 87 → 75 px @1280), with a
  12 px (≈ 8 px @1280) outline. The light-blue sleeve covers the top ~36 % of the arm. Its rounded cap sits on the
  rig's right shoulder, so it grows out of the shirt: no skin gap and no rounded skin end showing. Outline and fill
  are drawn as one silhouette. The left hairline stroke is also softened (`hair.cleanEdge`, the review's optional fix 4).
* `out/thumbs/thumbE4.png` (`ThumbE4`): `hair.cleanEdge` (new opt-in HairDNA flag: no hairline stroke and no forehead
  hair shadow) removes the zigzag, so the mop meets the skin in one outline. browIn 0.45 (< 0.5) drops the vertical
  forehead crease; the worried brow angle stays.
* The video is unchanged: `cleanEdge` is opt-in and only the thumbnails set it. In the video, Maradona at yaw 0
  (L46) shows a straight temple line, not the zigzag; the zigzag comes from the 22° turn used in E.
* Feeds: `feedDark.png`, `feedLight.png` and `mobile/` with A4, C3, E4 (`scripts/thumb-feed.sh` default).
