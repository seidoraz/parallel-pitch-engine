# Engine v7 (27 Dec 2026): painted sets, physical football

Why: two reviewers who had never seen the film scored the flat scenes 4.5/10 for look and 4/10 for motion
(peg-doll crowd, no light, line-ups, frozen kicks, keepers "celebrating" goals).

## New pieces
- `src/engine/stage.tsx`: `Stand` (supporters, two tiers, floodlights, flashes; `hop > 1.4` = everybody is up), `Grass` (`lines: 'box' | 'mid'`, LED boards), `GoalNet` (depth + local bulge), `Sky` (day / dusk), `Rays`, `ThroneRoom`, `Gallery`, `Paint` (gradients pGold, pWood, pStone, pLamp, pCone, pVig…), metal props `Cup`, `EuroCup`, `WorldCup`, `GoldBall`, a real panelled `Football`, `Erase` + `Rubber`, `Raster` (a picture inside the SVG that the renderer waits for).
- `src/engine/action.tsx`: `GoalShot` = run-up, contact, flight, net, keeper who dives and stays short. `t0` = second of contact, `from` = when the shot appears, `dir -1` mirrors the picture without mirroring shirt numbers. Keep `|at[0]| >= 0.75`, otherwise the ball ends at the keeper and reads as a save. `mood('joy' | 'tense' | 'gloom' | 'proud', seed, t0, t1)` = acts for groups: no pose is held for long, neighbours differ.
- Poses: `shoot` (contact at `STRIKE` = 0.36 s, lands on the kicking foot), `diveR` / `diveL`, `siu`, `roar`, `pump`, `clapOver`, `sink`, `protest`, `nerves`; real hands on hips; breathing and glances for every static pose. `snap: true` on an act starts it without blending (cut in mid-action).
- Body: untucked shirt with a hanging hem, tapered sleeves, calves, bigger boots, cool second rim (`light.rim2`), long shadow (`light.cast`). In profile the head turns three-quarters to the viewer.
- 3D stands: real little supporters in club colours instead of white dots.

## Assets
`python3 tools/world/crowd.py` draws the supporters for every palette used in `<CrowdW/Stand colors={[…]}>` into `public/crowd` and updates `src/world/crowdIndex.ts`. Run it after adding a palette, otherwise the first palette is used. `tools/world/grass.py` draws the grass.

## Composition rules learnt
- 16:9 captions sit at 93.5% of the height: feet of full figures at y <= 940, balls at y <= 870.
- Groups: one or two big men at the sides (x < 430 or > 1490, scale 1.3-1.4, cut at the thigh), the others small behind (scale ~0.84, y 935).
- Stamps go to y ~836, never over faces. Nothing over the goal while the ball flies.
- Teams that meet must wear clearly different shirts.

## Движение (v8, 27.12)

Всё движение живёт в `src/engine/motion.ts` (`actorMotion`) и `src/rig/poses.ts`. Рендер, макросы и `actorJoint` берут одну и ту же позу.

- **Смена позы**: пружины с разными задержками (бёдра → плечи → предплечья и кисти → голова), замах в обратную сторону за 0.14 с до акта, рука при подъёме складывается в локте. Удары, прыжки вратаря и падения берут позу быстро (`isAction`).
- **Бег и шаг**: походка строится от стопы (IK), цикл считается по пройденному расстоянию от фиксированных точек времени. Стопа стоит, дрейф около 1 px. Скользящее окно в `cycles` нельзя: ноги пойдут назад.
- **Любой сдвиг по x** через `moves`/`enter`/`exit` в стоячей позе сам превращается в шаг или бег. Отключить: `glide: true`.
- **Стоя** вес переходит с ноги на ногу, у удержанной позы своя жизнь (таблица `LIVE`).
- **Новые позы**: kneesRest, clap, plane, chestBeat, twirl, calm, wipe, kickTurf, laugh (переписан).
- `mood()` теперь меняет позу раз в ~1.2 с, `stroll()` даёт короткие прогулки (фону хватает amp 45–60, иначе соседи сталкиваются).
- `carry: 'l' | 'r'`: рука держит груз и не машет. `Lift`: кубок сидит в руках (`actorJoint`), `k2`/`t2` меняют приз на другой со вспышкой.
- `Stand`: `since` = момент взрыва трибуны (волна снизу вверх), `calm` = момент, когда она стихает.
- Проверки без рендера: дрейф стопы и скачки суставов считаются скриптом через esbuild по `actorJoint` / `actorMotion`.
