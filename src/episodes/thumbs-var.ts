/**
 * Thumbnails for the long video "What If VAR Existed at Every World Cup?" (VarWorldCups).
 * Each variant is a 1920x1080 layout (rendered at 1280x720 by the `ThumbA`…`ThumbD` dev compositions, src/dev/Thumb.tsx).
 * Only engine assets: rig characters (src/rig/roster.ts), kits (src/cast), the generic Trophy / Ball props, the
 * stadium set as backdrop. No photos, no FIFA / World Cup marks, no broadcaster logos.
 * Concepts and ranking: docs/thumb-concepts.md. Render: see that doc.
 */
import type {Shot} from '../engine/types';
import type {Kit} from '../engine/character/types';
import type {Expr} from '../rig/types';

/** per-thumbnail character tweaks (merged into the roster entry): face / hair / beard / body DNA */
export type ChOverride = {face?: Record<string, unknown>; hair?: Record<string, unknown>; beard?: Record<string, unknown>; body?: Record<string, unknown>};

export type ThumbEl =
	/** full rig body; (x, y) = feet, s = scale; glow = rim/outline colour */
	| {type: 'actor'; who: string; kit: string | Kit; ch?: ChOverride; ex?: Partial<Expr>; number?: number; pose: string; expr: string; x: number; y: number; s: number; yaw?: number; flip?: boolean; look?: [number, number]; glow?: string; rot?: number; hold?: 'trophy' | 'ball'; /** pose patch (Pose3 fields; l/r/ll/rl merged) */ pp?: Record<string, unknown>}
	/** head only (giant face) */
	| {type: 'head'; who: string; ch?: ChOverride; ex?: Partial<Expr>; expr: string; x: number; y: number; s: number; yaw?: number; pitch?: number; roll?: number; flip?: boolean; look?: [number, number]; glow?: string}
	| {type: 'trophy'; x: number; y: number; s: number; rot?: number; color?: string; crack?: boolean; glow?: string; gray?: boolean}
	| {type: 'ball'; x: number; y: number; r: number; rot?: number; /** leather colour (60s ball); default = engine ball */ color?: string; /** 'azteca' = white with dark triangles (1986), 'leather24' = amber 24-panel (1966) */ style?: 'azteca' | 'leather24'; /** impact lines toward this angle (deg) */ hit?: number}
	/** cartoon fist, knuckles to camera (x, y = centre; ~150 px wide at s = 1) */
	| {type: 'fist'; x: number; y: number; s: number; rot?: number; skin?: string; /** forearm to (x, y) = shoulder; sleeve = shirt sleeve over the upper part (fraction of the arm from the shoulder) */ arm?: {x: number; y: number; w: number; /** tapered arm: width at the wrist (w = at the shoulder) */ w2?: number; /** outline width (tapered arm) */ ink?: number; /** how far the sleeve reaches back past (x, y) into the shoulder (rounded cap there) */ back?: number; sleeve?: {color: string; len: number; stripe?: string}}}
	/** soft dark contact shadow */
	| {type: 'shadow'; x: number; y: number; rx: number; ry: number; opacity?: number}
	/** VAR corner brackets around a rectangle */
	| {type: 'brackets'; x: number; y: number; w: number; h: number; color?: string; len?: number; sw?: number}
	/** solid tag: text on a coloured block */
	| {type: 'tag'; text: string; x: number; y: number; size: number; bg?: string; fg?: string; rot?: number; /** black tab on the top-left ("1966") */ tab?: string; tabSize?: number; /** pointer tail from the tag's top edge to this point */ tail?: [number, number]}
	/** polyline (leader lines, brackets) with an ink under-stroke */
	| {type: 'line'; pts: [number, number][]; color?: string; w?: number}
	/** pitch-side VAR monitor (tilted), its screen showing `inner` (screen coords 0..w x 0..h) */
	| {type: 'monitor'; x: number; y: number; w: number; h: number; rot?: number; label?: string; labelSize?: number; screenBg?: string; inner: ThumbEl[]}
	/** big chunky text; lines stacked; fill may be a 2-stop gradient */
	| {type: 'text'; lines: string[]; x: number; y: number; size: number; fill?: string; fill2?: string; stroke?: string; sw?: number; rot?: number; anchor?: 'start' | 'middle' | 'end'; lh?: number; shadow?: boolean; skew?: number}
	/** rubber stamp box */
	| {type: 'stamp'; text: string; x: number; y: number; size: number; color?: string; rot?: number; /** black tab on the top-left corner ("VAR:") */ tab?: string; tabSize?: number; /** rough ink edge */ rough?: boolean; w?: number; h?: number}
	/** broadcast pill: "● VAR CHECKING" */
	| {type: 'pill'; text: string; x: number; y: number; size: number; bg?: string; fg?: string; dot?: string}
	| {type: 'ring'; x: number; y: number; r: number; color?: string; w?: number}
	| {type: 'arrow'; x1: number; y1: number; x2: number; y2: number; color?: string; w?: number}
	| {type: 'measure'; x: number; y1: number; y2: number; label: string; color?: string; labelX?: number; size?: number}
	/** a goal line (thick white band) seen from the side, with the goalpost */
	| {type: 'goalLine'; y: number; x1: number; x2: number; post?: number; /** line width (px); net = dark netted goal area above the line */ w?: number; net?: boolean}
	/** broadcast frame corners + scan tint */
	| {type: 'frame'; color?: string; inset?: number; label?: string}
	/** light burst behind the subject */
	| {type: 'rays'; x: number; y: number; color: string; n?: number; r?: number; opacity?: number}
	/** red X */
	| {type: 'cross'; x: number; y: number; s: number; color?: string};

export type ThumbSpec = {
	id: string;
	/** engine set used as the backdrop (blurred and darkened) */
	bg: {set: Shot['set']; blur?: number; dark?: number; tint?: string; tintAlpha?: number; zoom?: number; cx?: number; cy?: number};
	/** radial vignette strength 0..1 */
	vignette?: number;
	/** coloured glow behind the focal point */
	glow?: {x: number; y: number; r: number; color: string; alpha?: number};
	els: ThumbEl[];
};

const NIGHT: Shot['set'] = {type: 'stadium', time: 'night', hype: 0.2, crowd: ['#2a3b7a', '#ffffff', '#5aa9e6', '#1d2450']};

const DUSK_RED: Shot['set'] = {type: 'stadium', time: 'night', hype: 0.2, crowd: ['#7a1a2a', '#ffffff', '#c8102e', '#2a1020']};
const DAY66: Shot['set'] = {type: 'stadium', time: 'dusk', hype: 0.2, crowd: ['#d0161e', '#ffffff', '#1b2a6b', '#ffffff']};

/** A2: big drawn fist over the rig hand, the Azteca-style ball touching the knuckles, impact lines, ring at the contact */
const A2_FIST: ThumbEl[] = [
	{type: 'fist', x: 1085, y: 238, s: 1.45, rot: 12, skin: '#cf9670'},
	{type: 'ball', x: 1250, y: 130, r: 132, rot: 10, style: 'azteca', hit: -20},
	{type: 'ring', x: 1160, y: 180, r: 165, color: '#ffd21f', w: 16},
];

/** round 3: Maradona aged 25 (no under-eye bags, smile folds, cheekbone or forehead lines) */
const YOUNG = {age: 0, bags: 0, nasolabial: 0, cheekbones: 0};
/** A3 smirk: lids fully open, asymmetric closed-mouth smile 25 % wider than 'smirk' */
const SMIRK3 = {lid: 0.04, lidAngle: 0, lidLow: 0, curve: 0.6, asym: 1, mouthW: 1.44, cheek: 0};

export const THUMBS: ThumbSpec[] = [
	// cast check for the thumbnails: front + 3/4 heads of the rebuilt 1980s-90s looks
	{id: 'ThumbHeads', bg: {set: NIGHT}, els: ['maradona', 'voller', 'schumacher'].flatMap((w, k): ThumbEl[] => [
		{type: 'head', who: w, expr: 'neutral', x: 300 + k * 640, y: 300, s: 1.3},
		{type: 'head', who: w, expr: 'shock', x: 300 + k * 640, y: 780, s: 1.3, yaw: 30},
	])},
	// A: Hand of God, overturned. Cheeky Maradona, fist up (ringed), red NO GOAL stamp.
	{
		id: 'ThumbA',
		bg: {set: NIGHT, blur: 6, dark: 0.4},
		glow: {x: 560, y: 420, r: 700, color: '#5ab4ff', alpha: 0.55},
		vignette: 0.85,
		els: [
			{type: 'rays', x: 560, y: 420, color: '#9fd8ff', opacity: 0.12},
			{type: 'actor', who: 'maradona', kit: 'argentina1994', pose: 'pointUp', pp: {rh: 'fist', headPitch: 4, r: {raise: 172, bend: 10}}, expr: 'grin', look: [0.2, 0], x: 540, y: 2240, s: 2.2, glow: '#8fd0ff'},
			{type: 'ring', x: 830, y: 190, r: 150, color: '#ffd23f', w: 18},
			{type: 'pill', text: 'VAR CHECKING', x: 1370, y: 270, size: 74, dot: ''},
			{type: 'stamp', text: 'NO GOAL', x: 1370, y: 580, size: 200, rot: -7},
		],
	},
	// B: the trophy cracks inside a VAR frame; a West German player in shock.
	{
		id: 'ThumbB',
		bg: {set: DUSK_RED, blur: 7, dark: 0.45},
		glow: {x: 1300, y: 520, r: 620, color: '#ffc531', alpha: 0.6},
		vignette: 0.85,
		els: [
			{type: 'rays', x: 1300, y: 520, color: '#ffd23f', opacity: 0.16},
			{type: 'trophy', x: 1320, y: 900, s: 3.5, rot: 6, crack: true, glow: '#ffd23f'},
			{type: 'actor', who: 'voller', kit: 'westgermany', number: 9, pose: 'handsOnHead', expr: 'shock', look: [0.4, -0.2], x: 470, y: 2120, s: 2.0, yaw: 18, glow: '#ffffff'},
			{type: 'frame', color: '#ffd23f'},
			{type: 'pill', text: 'VAR CHECKING', x: 1300, y: 118, size: 56, dot: ''},
			{type: 'text', lines: ['STRIPPED?'], x: 1270, y: 1000, size: 190, fill: '#ffffff', fill2: '#ffd23f', rot: -4},
		],
	},
	// C: 1966 ghost goal, top-down: ball 6 cm short of being fully over the line; scared England player.
	{
		id: 'ThumbC',
		bg: {set: DAY66, blur: 8, dark: 0.5},
		vignette: 0.8,
		glow: {x: 1250, y: 560, r: 560, color: '#ffffff', alpha: 0.25},
		els: [
			{type: 'goalLine', y: 600, x1: 0, x2: 1920, net: true, w: 100},
			{type: 'ball', x: 1110, y: 480, r: 200, rot: 20},
			{type: 'measure', x: 1350, y1: 600, y2: 680, label: '6 CM', size: 165, labelX: 1385},
			{type: 'actor', who: 'extra1', kit: 'england1966', number: 10, pose: 'handsOnHead', expr: 'scared', look: [0.6, -0.2], x: 400, y: 2300, s: 2.3, yaw: 20, glow: '#ff3b3b'},
			{type: 'text', lines: ['NOT IN?'], x: 1150, y: 1010, size: 180, fill: '#ffffff', fill2: '#ffd23f', rot: -3},
		],
	},
	// D: six cups back in play: three still gold, three turned grey with a "?"; shocked West German (Schumacher).
	{
		id: 'ThumbD',
		bg: {set: NIGHT, blur: 8, dark: 0.55},
		vignette: 0.85,
		glow: {x: 1200, y: 700, r: 700, color: '#ffc531', alpha: 0.35},
		els: [
			...[0, 1, 2, 3, 4, 5].map((k): ThumbEl => ({type: 'trophy', x: 880 + (k % 3) * 260, y: k < 3 ? 690 : 1000, s: 1.12, gray: k >= 3, rot: k >= 3 ? [-7, 6, -4][k - 3] : 0, glow: k < 3 ? '#ffd23f' : undefined})),
			...[3, 4, 5].map((k): ThumbEl => ({type: 'text', lines: ['?'], x: 880 + (k % 3) * 260, y: 910, size: 190, fill: '#ff3b3b', sw: 20})),
			{type: 'actor', who: 'schumacher', kit: 'gkGrey', number: 1, pose: 'handsOnHead', expr: 'shock', look: [0.6, -0.1], x: 330, y: 2380, s: 2.1, yaw: 20, glow: '#ffd23f'},
			{type: 'text', lines: ['6 CUPS', 'GONE?'], x: 1180, y: 210, size: 175, fill: '#ffffff', fill2: '#ffd23f', lh: 0.95},
		],
	},

	// ---------------- round 2 (docs/thumb-review.md) ----------------
	// A v2: "VAR: NO GOAL". Rebuilt Maradona (mop), big fist on an Azteca-style ball, smirk with the eyes on the stamp.
	{
		id: 'ThumbA2',
		bg: {set: NIGHT, blur: 7, dark: 0.45},
		glow: {x: 560, y: 430, r: 640, color: '#4fa8ff', alpha: 0.6},
		vignette: 0.85,
		els: [
			{type: 'rays', x: 560, y: 430, color: '#9fd8ff', opacity: 0.085},
			{type: 'actor', who: 'maradona', kit: 'argentina1994', pose: 'pointUp', pp: {rh: 'fist', headPitch: 2, r: {raise: 152, bend: 22, swing: 0}}, ch: {face: {browAsym: 14}, body: {arm: 1.5}}, ex: {curve: 0.6, asym: 1, mouthW: 1.15, cheek: 0.5}, expr: 'smirk', look: [0.9, 0.2], x: 520, y: 2300, s: 2.2, glow: '#8fd0ff'},
			...A2_FIST,
			{type: 'stamp', text: 'NO GOAL', tab: 'VAR:', tabSize: 112, x: 1300, y: 720, w: 860, h: 280, size: 200, rot: -6, color: '#e5202a', rough: true},
		],
	},
	// C v2: "6 CM SHORT". Top-down goal line (110 px), amber 24-panel 1966 ball, red bracket ball edge → goal-side edge.
	{
		id: 'ThumbC2',
		bg: {set: DAY66, blur: 8, dark: 0.5},
		vignette: 0.8,
		glow: {x: 1120, y: 420, r: 560, color: '#ffffff', alpha: 0.2},
		els: [
			{type: 'goalLine', y: 560, x1: 0, x2: 1920, net: true, w: 110},
			{type: 'brackets', x: 800, y: 96, w: 545, h: 610, color: '#ffd23f', len: 90},
			{type: 'ball', x: 1120, y: 390, r: 260, rot: 8, style: 'leather24'},
			// ball's trailing edge carried right (dashed), bracket from it to the line's goal-side edge, leader to the tag
			{type: 'line', pts: [[1125, 652], [1440, 652]], w: 7},
			{type: 'line', pts: [[1370, 560], [1440, 560]], w: 14},
			{type: 'line', pts: [[1370, 652], [1440, 652]], w: 14},
			{type: 'line', pts: [[1420, 560], [1420, 652]], w: 14},
			{type: 'line', pts: [[1420, 606], [1490, 606], [1490, 745]], w: 10},
			{type: 'actor', who: 'hurst', kit: {shirt: '#d0161e', shorts: '#ffffff', socks: '#d0161e', trim: '#d0161e', numberColor: '#ffffff'}, number: 10, ch: {face: {eyeH: 11.5}}, pose: 'handsOnHead', expr: 'scared', look: [0.7, -0.3], x: 390, y: 2400, s: 2.05, yaw: 20, glow: '#ff3b3b'},
			{type: 'tag', text: '6 CM SHORT', x: 1200, y: 820, size: 122},
		],
	},
	// E: "CAUGHT". Maradona's uh-oh face looking at a tilted VAR monitor that shows his fist on the ball; NO GOAL stamp.
	{
		id: 'ThumbE',
		bg: {set: NIGHT, blur: 9, dark: 0.62},
		vignette: 0.9,
		glow: {x: 1330, y: 440, r: 700, color: '#6fc3ff', alpha: 0.4},
		els: [
			{type: 'actor', who: 'maradona', kit: 'argentina1994', pose: 'idle', ch: {face: {eyeH: 11.5}}, ex: {sweat: 1, eyeWide: 1, open: 0.2, teeth: 1, lowerTeeth: 1, mouthW: 1.25, curve: -0.6}, expr: 'scared', look: [0.95, -0.05], x: 450, y: 2310, s: 2.2, yaw: 22, glow: '#8fd0ff'},
			{type: 'monitor', x: 1335, y: 450, w: 740, h: 420, rot: 8, label: 'VAR', labelSize: 118, screenBg: '#3b78bd', inner: [
				{type: 'rays', x: 470, y: 160, color: '#ffffff', opacity: 0.1, r: 900},
				{type: 'ball', x: 500, y: 150, r: 105, rot: 15, style: 'azteca', hit: -35},
				{type: 'fist', x: 340, y: 255, s: 1.25, rot: 28, skin: '#cf9670', arm: {x: 120, y: 520, w: 120}},
				{type: 'ring', x: 425, y: 205, r: 120, color: '#ff2b2b', w: 14},
			]},
			{type: 'stamp', text: 'NO GOAL', x: 1330, y: 690, w: 780, h: 250, size: 175, rot: -6, color: '#e5202a', rough: true},
		],
	},

	// ---------------- round 3 (docs/thumb-review.md, "Round 2" fixes) ----------------
	// A3: classic pentagon ball fully in frame; drawn arm rooted at the right shoulder, 22° out from vertical, with an
	// Argentina sleeve and a gap to the head; lids open, direct gaze, brow +20 px, smirk +25 %; no crease lines.
	{
		id: 'ThumbA3',
		bg: {set: NIGHT, blur: 7, dark: 0.45},
		glow: {x: 560, y: 430, r: 640, color: '#4fa8ff', alpha: 0.6},
		vignette: 0.85,
		els: [
			{type: 'rays', x: 560, y: 430, color: '#9fd8ff', opacity: 0.085},
			{type: 'actor', who: 'maradona', kit: 'argentina1994', pose: 'idle', pp: {r: {swing: -95, raise: 6, bend: 10}}, ch: {face: {...YOUNG, browAsym: 28, hooded: 0, eyeH: 12}}, ex: {...SMIRK3}, expr: 'smirk', look: [0, 0], x: 520, y: 2300, s: 2.2, glow: '#8fd0ff'},
			{type: 'fist', x: 1045, y: 395, s: 1.45, rot: 26, skin: '#cf9670', arm: {x: 800, y: 805, w: 104, sleeve: {color: '#8fd0ff', len: 0.4}}},
			{type: 'ball', x: 1212, y: 205, r: 150, rot: 8, hit: -5},
			{type: 'ring', x: 1132, y: 287, r: 160, color: '#ffd21f', w: 16},
			{type: 'stamp', text: 'NO GOAL', tab: 'VAR:', tabSize: 112, x: 1420, y: 765, w: 800, h: 264, size: 188, rot: -6, color: '#e5202a', rough: true},
		],
	},
	// C3: tag with a pointer tail to where the ball meets the line + "1966" tab; ball seated on the line with a contact
	// shadow; no bracket hairlines; plain retro shirt (no chest light edge).
	{
		id: 'ThumbC3',
		bg: {set: DAY66, blur: 8, dark: 0.5},
		vignette: 0.8,
		glow: {x: 1120, y: 460, r: 560, color: '#ffffff', alpha: 0.2},
		els: [
			{type: 'goalLine', y: 560, x1: 0, x2: 1920, net: true, w: 110},
			{type: 'brackets', x: 800, y: 118, w: 640, h: 592, color: '#ffd23f', len: 90},
			{type: 'shadow', x: 1150, y: 672, rx: 260, ry: 46, opacity: 0.75},
			{type: 'ball', x: 1120, y: 430, r: 260, rot: 8, style: 'leather24'},
			{type: 'actor', who: 'hurst', kit: {shirt: '#d0161e', shorts: '#ffffff', socks: '#d0161e', trim: '#d0161e', numberColor: '#ffffff', plain: true}, number: 10, ch: {face: {eyeH: 11.5}}, pose: 'handsOnHead', expr: 'scared', look: [0.7, -0.3], x: 390, y: 2400, s: 2.05, yaw: 20, glow: '#ff3b3b'},
			{type: 'tag', text: '6 CM SHORT', tab: '1966', tabSize: 100, x: 1190, y: 905, size: 122, tail: [1222, 668]},
		],
	},
	// E3: pentagon ball; screen content zoomed 1.6x; red circle 10 px; stamp below the screen (on the bottom bezel);
	// face 40 %, pupils hard right, eyes +15 %, no crease lines.
	{
		id: 'ThumbE3',
		bg: {set: NIGHT, blur: 9, dark: 0.62},
		vignette: 0.9,
		glow: {x: 1330, y: 420, r: 700, color: '#6fc3ff', alpha: 0.4},
		els: [
			{type: 'actor', who: 'maradona', kit: 'argentina1994', pose: 'idle', ch: {face: {...YOUNG, eyeH: 13.2, eyeW: 17.3}}, ex: {sweat: 1, eyeWide: 1, open: 0.2, teeth: 1, lowerTeeth: 1, mouthW: 1.25, curve: -0.6, cheek: 0}, expr: 'scared', look: [1, -0.05], x: 430, y: 2560, s: 2.45, yaw: 22, glow: '#8fd0ff'},
			{type: 'monitor', x: 1335, y: 400, w: 740, h: 420, rot: 8, label: 'VAR', labelSize: 118, screenBg: '#3b78bd', inner: [
				{type: 'rays', x: 480, y: 170, color: '#ffffff', opacity: 0.1, r: 900},
				{type: 'ball', x: 520, y: 150, r: 168, rot: 15, hit: -30},
				{type: 'fist', x: 300, y: 300, s: 2.0, rot: 28, skin: '#cf9670', arm: {x: 40, y: 640, w: 190}},
				{type: 'ring', x: 405, y: 225, r: 175, color: '#ff2b2b', w: 10},
			]},
			{type: 'stamp', text: 'NO GOAL', x: 1300, y: 800, w: 740, h: 215, size: 165, rot: -6, color: '#e5202a', rough: true},
		],
	},
	// ---------------- round 4 (review "Round 3"): A4 = A3 with a tapered arm and a shirt sleeve flush at the shoulder;
	// E4 = E3 without the hairline zigzag (hair.cleanEdge) and without the vertical forehead crease (browIn < 0.5) ----
	{
		id: 'ThumbA4',
		bg: {set: NIGHT, blur: 7, dark: 0.45},
		glow: {x: 560, y: 430, r: 640, color: '#4fa8ff', alpha: 0.6},
		vignette: 0.85,
		els: [
			{type: 'rays', x: 560, y: 430, color: '#9fd8ff', opacity: 0.085},
			{type: 'actor', who: 'maradona', kit: 'argentina1994', pose: 'idle', pp: {r: {swing: -95, raise: 6, bend: 10}}, ch: {face: {...YOUNG, browAsym: 28, hooded: 0, eyeH: 12}, hair: {cleanEdge: true}}, ex: {...SMIRK3}, expr: 'smirk', look: [0, 0], x: 520, y: 2300, s: 2.2, glow: '#8fd0ff'},
			// arm over the bust: the sleeve's rounded cap sits on the rig's shoulder, so the sleeve grows out of the shirt
			{type: 'fist', x: 1045, y: 395, s: 1.45, rot: 26, skin: '#cf9670', arm: {x: 790, y: 790, w: 130, w2: 112, ink: 12, back: 30, sleeve: {color: '#8fd0ff', len: 0.36}}},
			{type: 'ball', x: 1212, y: 205, r: 150, rot: 8, hit: -5},
			{type: 'ring', x: 1132, y: 287, r: 160, color: '#ffd21f', w: 16},
			{type: 'stamp', text: 'NO GOAL', tab: 'VAR:', tabSize: 112, x: 1420, y: 765, w: 800, h: 264, size: 188, rot: -6, color: '#e5202a', rough: true},
		],
	},	{
		id: 'ThumbE4',
		bg: {set: NIGHT, blur: 9, dark: 0.62},
		vignette: 0.9,
		glow: {x: 1330, y: 420, r: 700, color: '#6fc3ff', alpha: 0.4},
		els: [
			{type: 'actor', who: 'maradona', kit: 'argentina1994', pose: 'idle', ch: {face: {...YOUNG, eyeH: 13.2, eyeW: 17.3}, hair: {cleanEdge: true}}, ex: {sweat: 1, eyeWide: 1, open: 0.2, teeth: 1, lowerTeeth: 1, mouthW: 1.25, curve: -0.6, cheek: 0, browIn: 0.45}, expr: 'scared', look: [1, -0.05], x: 430, y: 2560, s: 2.45, yaw: 22, glow: '#8fd0ff'},
			{type: 'monitor', x: 1335, y: 400, w: 740, h: 420, rot: 8, label: 'VAR', labelSize: 118, screenBg: '#3b78bd', inner: [
				{type: 'rays', x: 480, y: 170, color: '#ffffff', opacity: 0.1, r: 900},
				{type: 'ball', x: 520, y: 150, r: 168, rot: 15, hit: -30},
				{type: 'fist', x: 300, y: 300, s: 2.0, rot: 28, skin: '#cf9670', arm: {x: 40, y: 640, w: 190}},
				{type: 'ring', x: 405, y: 225, r: 175, color: '#ff2b2b', w: 10},
			]},
			{type: 'stamp', text: 'NO GOAL', x: 1300, y: 800, w: 740, h: 215, size: 165, rot: -6, color: '#e5202a', rough: true},
		],
	},];
