# Long video: "What If VAR Existed at Every World Cup?" (16:9, 5-7 min)

## Script outline (~850-950 words, chronological, running trophy tally; facts verified 15 Dec, sources below)
0. Cold open (0:00-0:12): "England's only World Cup. Argentina's Hand of God. Germany's 1990 penalty. Put VAR in the stadium, and every one of them goes to review."
1. Rules (0:12-0:35): goal-line tech 2014, VAR 2018. We switch it on for 1930-2014. Trophy tally strip on screen.
2. 1966 final, Wembley: Hurst 101', ball ~6 cm short (Oxford study) -> likely NO GOAL, 2-2 with 19 min left. Title back up for grabs.
3. 1974 final, Munich: Hölzenbein 25' penalty -> possible overturn; Netherlands lead 1-0 most of the game.
4. 1982 semi, Seville: Schumacher on Battiston -> red (+ maybe penalty); France likely in the final, champion still Italy (credibility beat).
5. 1986 QF, Azteca: Hand of God 51' -> certain NO GOAL, 1-1 (Goal of the Century stands). Argentina's title in play.
6. 1990 final, Rome: Völler/Sensini penalty 85' -> possible overturn; extra time vs a shoot-out Argentina.
7. Rapid fire 2002-2006: Spain's two disallowed goals vs Korea, Belgium's Wilmots goal vs Brazil (ref admitted error), Grosso dive vs Australia 2006 (Italy champions).
8. Myth-busters: Zidane 2006 (seen live, VAR changes nothing), Suárez 2010 (red + pen already), Lampard 2010 (goal, but Germany still win 4-1), de Jong 2010 (red, helps Spain anyway).
9. Recount + twist (finale): up to 6 of 20 pre-VAR titles back in play; Germany's cabinet rewritten (lost 1966, won 1974 and 1990 on reviewable penalties). Close: "VAR wouldn't just change games. It would change who gets to wear a star." Question: which title should be taken away?
Rule: always "could", "back up for grabs", never "X would have won".
Sources: ESPN 1966 (espn.com/espn/story/_/id/23436005), learnopencv Hurst study, DFB 1974 film, inside.fifa.com Seville 1982, ESPN 1986, beinsports 1990 + 2002 articles, nzherald Wilmots, dawn.com 2006, si.com Lampard/Suárez, fourfourtwo Webb on de Jong.

## Engine work (from code analysis, see report in chat 15 Dec)
1. Stage crop for 16:9 in Scene.tsx ShotBody: keep 1080x1920 world, nested svg viewBox -740 480 2560 1440 (per-shot override); wide captions (~64px at H*0.88) and overlay widths. 0.5 day
2. Script + VO per chapter with tools/vo/voice.py. 0.5 day
3. UI: chapterCard, var review overlay (CHECKING... -> verdict stamp), trophyTally strip 1930-2022, timeline. 1 day
4. varReview macro (ref to ear, monitor showing replay via OffthreadVideo of a pre-rendered clip). 0.5-1 day
5. Kits: england1966, westgermany1966/1974/1990, netherlands1974, argentina1986/1990, england1986, france1982, korea2002, spain2002, italy2006, australia2006; stadiums wembley1966, azteca (or reuse + retro grade). 0.5 day
6. Episode src/episodes/var-world-cups.ts (format: 'horizontal'), chapter by chapter with contact sheets. 1.5 days
7. scripts/long.mjs (no Short warnings, music by chapter, no loop) + .github/workflows/render-long.yml (matrix per chapter, concat, master). 0.5 day
8. Render + QA (check the 2x5 mosaic bug; concurrency=1 in sandbox). ~1.5-3 h sandbox, or ~20 min on GitHub matrix.
