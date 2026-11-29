# Engine reference

All times are **seconds, shot-local**. World space = the frame at zoom 1 (1080×1920 vertical).
Source of truth: `src/engine/types.ts`.

## Shot

```ts
{
  dur: 3,                                   // seconds
  set: {type: 'stadium', time: 'night', crowd: ['#c60b1e','#ffc400'], hype: 0.8},
  actors: [ActorSpec, ...],
  camera: [{t: 0, frame: 'ms', on: 'messi'}, {t: 3, frame: 'cu', on: 'messi'}],
  shake: 0.2 | [{t: 1.0, amt: 1.2, dur: 0.45}],
  handheld: 0.6,                            // 0 = locked tripod
  props: [PropSpec],
  fx: [FxSpec],
  ui: [UiSpec],
  say: 'Short punchy line.', speaker: 'messi', sayAt: 0.15,
  transition: 'cut' | 'flash' | 'whip' | 'fade' | 'zoom' | 'glitch',
  sfx: [{t: 1, src: 'sfx/kick.mp3', volume: 1}],
  speed: 1,                                 // 0.5 = slow motion
}
```

## ActorSpec

```ts
{
  id: 'messi',            // defaults to `who`
  who: 'messi',           // CAST key or inline Look
  kit: 'spain',           // KITS key or inline Kit
  number: 10,
  x: 540, y: 1651,        // feet; y defaults to the set floor
  scale: 1.5,             // 1.5 = full body fills ~40% of height
  facing: 1 | -1, turn: 0,  // turn -1..1 fakes a 3/4 head
  acts: [{t: 0, pose: 'idle', expr: 'neutral', look: [0,0], turn: 0, facing: 1}],
  moves: [{t: 2, x: 800, y: 1600, scale: 1.4, ease: 'linear'}],
  talk: [[0.2, 1.5]],     // manual mouth flaps (speaker does it automatically)
  tag: true | 'CUSTOM',   // name label above the head
  hold: 'trophy' | 'ballondor' | 'contract' | 'phone' | 'medal' | 'ball',
  enter: {from: 'left'|'right'|'bottom'|'top', at: 0, dur: 0.6},
  exit:  {to: 'left'|'right'|'bottom', at: 2.5, dur: 0.6},
}
```

Actors are depth-sorted by feet `y` (bigger y = in front). Typical placements:
one actor `x: 540`; two actors `x: 330 / 750` with `turn: 0.35 / -0.35`;
three actors `250 / 540 / 830`, centre one `y: 1700` (slightly in front).

## Poses (`acts[].pose`) — rig 2.0 (`src/rig/poses.ts`)

Static: `idle confident armsUp armsOut fistPump point pointViewer pointUp shrug crossed hips
handsOnHead facepalm thinking heart slump kick gk lift presenting thumbsUp kneel pray salute defiant`

Looping: `run walk dribble wave jump celebrate talk angryTalk laugh cry breathe spin`

`run`, `walk`, `dribble` are side-on (profile) — pair them with `moves` and set `facing` to the
direction of travel (1 = toward screen-right, -1 = left). They do not move the actor by themselves.
`lift` = both hands above the head gripping; put a `trophy` prop at `y: feetY - 560*scale`.
`turn` (-1..1) now rotates the whole body in 3D (±55°); gaze (`look`) also turns the head a little.
Hand shapes come with the pose (fist, open, point, thumbsUp, grip...).

## Expressions (`acts[].expr`)

`neutral calm happy joy laugh grin smug sly smirk angry furious shock scared sad cry worried
determined focused confused thinking dread bored shout love embarrassed disgust`

Extras baked in: `angry/furious` → anger vein, `cry` → tears, `worried/scared/dread` → sweat,
`dread` → gloom over the eyes, `joy/love/laugh` → blush. A blink fires on every expression change.

## Camera

Keys are interpolated (`ease`: `linear in out inOut back elastic snap`).
Either explicit `x, y, zoom, rot` or a framing preset on an actor:

| frame  | what you see                    |
|--------|---------------------------------|
| `wide` | the whole set (zoom 1)          |
| `full` | full body of `on`               |
| `ms`   | waist up                        |
| `mcu`  | chest up                        |
| `cu`   | face + shoulders                |
| `ecu`  | face fills the frame            |
| `two`  | `on: ['a','b']` both in frame   |

Explicit values override the preset (`{frame: 'cu', on: 'messi', y: 900}`).
No camera keys → slow 5% push-in.

## Sets (`set.type`)

| type      | options                                                                 |
|-----------|-------------------------------------------------------------------------|
| `stadium` | `time: night/dusk/day`, `crowd: [colours]`, `hype: 0..1`, `flashes: 0..5`, `board: 'TEXT  •  '`, `boardColor` |
| `bokeh`   | blurred stadium lights for close-ups: `time`, `crowd`, `tint`           |
| `tunnel`  | players' tunnel, bright exit, strong white rim light                    |
| `locker`  | `color` (lockers), `shirt`, `shirt2` (hanging shirts)                    |
| `press`   | press conference, table + mics in front: `color`, `logo`, `mics`        |
| `studio`  | void with spotlight: `color`, `rim`                                     |

Any set: `blur: 6` = depth-of-field blur on the background.

## Props (`props`)

```ts
{type: 'ball', path: [{t:0,x:300,y:1560},{t:0.8,x:640,y:1440,ease:'out',scale:0.6}], size: 26, spin: 720, trail: true}
{type: 'trophy'|'ballondor'|'contract'|'phone'|'medal'|'boot', x, y, scale, t, pop: true, float: true, glow: true, color, text}
```

## FX (`fx`)

Strings: `rays warm cool drama sepia letterbox novignette nograin`
(vignette + film grain are on by default).
Timed: `{type:'flash', t, dur, color}` `{type:'impact', t}` `{type:'confetti', t, colors, count}`
`{type:'speedLines', t, dur, color}` `{type:'fadeIn', dur}` `{type:'fadeOut', dur}` `{type:'rays', color}`

## UI (`ui`)

```ts
{type: 'title', text: 'WHAT IF...', sub?, t, dur, y}
{type: 'stamp', text: '2004', t, dur, color, x, y}
{type: 'stat', title: 'ALT TIMELINE', rows: [['World Cups', 2]], t, y, accent}
{type: 'score', home: 'ESP', away: 'NED', hs: 1, as: 0, minute: "116'", homeColor, awayColor}
{type: 'headline', text: 'MESSI SIGNS FOR SPAIN', kicker: 'THE DAILY PITCH'}
{type: 'lowerThird', text, sub, color}
{type: 'counter', from: 0, to: 91, label: 'GOALS IN 2012', prefix, suffix, y}
{type: 'versus', left: 'MESSI', right: 'RONALDO', leftColor, rightColor}
```

## Cast & kits

Face DNA players (rig 2.0): `messi ronaldo neymar mbappe haaland yamal maradona zidane benzema
modric ibra pep` in `src/rig/cast.ts`. Everyone else: simple Look in `src/cast/index.ts`. Look fields: `skin` (use `SKIN.*`), `hair`
(`short quiff buzz curly long mohawk bald slick bun afro messy`), `hairColor`,
`beard` (`none stubble short full goatee moustache`), `jaw` 0..1, `height` (~0.85–1.15),
`build`, `brow`, `eyeColor`, `headband`, `captain`.
Kit fields: `shirt shirt2 pattern(plain stripes hoops sash halves sleeves) shorts socks trim
number numberColor boots gloves style(kit suit tracksuit hoodie)`.
