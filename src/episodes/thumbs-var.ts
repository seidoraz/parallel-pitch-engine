/**
 * Thumbnails for the long video "What If VAR Existed at Every World Cup?" (VarWorldCups).
 * Each variant is a 1920x1080 layout (rendered at 1280x720 by the `ThumbA`…`ThumbD` dev compositions, src/dev/Thumb.tsx).
 * Only engine assets: rig characters (src/rig/roster.ts), kits (src/cast), the generic Trophy / Ball props, the
 * stadium set as backdrop. No photos, no FIFA / World Cup marks, no broadcaster logos.
 * Concepts and ranking: docs/thumb-concepts.md. Render: see that doc.
 */
import type {Shot} from '../engine/types';

export type ThumbEl =
	/** full rig body; (x, y) = feet, s = scale; glow = rim/outline colour */
	| {type: 'actor'; who: string; kit: string; number?: number; pose: string; expr: string; x: number; y: number; s: number; yaw?: number; flip?: boolean; look?: [number, number]; glow?: string; rot?: number; hold?: 'trophy' | 'ball'; /** pose patch (Pose3 fields; l/r/ll/rl merged) */ pp?: Record<string, unknown>}
	/** head only (giant face) */
	| {type: 'head'; who: string; expr: string; x: number; y: number; s: number; yaw?: number; pitch?: number; roll?: number; flip?: boolean; look?: [number, number]; glow?: string}
	| {type: 'trophy'; x: number; y: number; s: number; rot?: number; color?: string; crack?: boolean; glow?: string; gray?: boolean}
	| {type: 'ball'; x: number; y: number; r: number; rot?: number; /** leather colour (60s ball); default = engine ball */ color?: string}
	/** big chunky text; lines stacked; fill may be a 2-stop gradient */
	| {type: 'text'; lines: string[]; x: number; y: number; size: number; fill?: string; fill2?: string; stroke?: string; sw?: number; rot?: number; anchor?: 'start' | 'middle' | 'end'; lh?: number; shadow?: boolean; skew?: number}
	/** rubber stamp box */
	| {type: 'stamp'; text: string; x: number; y: number; size: number; color?: string; rot?: number}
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

export const THUMBS: ThumbSpec[] = [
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
];
