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
