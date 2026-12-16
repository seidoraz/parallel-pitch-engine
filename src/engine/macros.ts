import type {Kit} from './character/types';
import type {ExprName} from '../rig/expressions';
import {KITS} from '../cast';
import {pickFlyover, pickPlayerCam, type CamMove, type FlyStyle, type PlayerCam} from '../world/camPaths';
import type {ActorSpec, JointName, MarkPt, MarkSpec, Shot} from './types';
import type {ShotCue} from './sound';
import type {PathKey} from './props';
import {actorJoint, ballAt, markPoint, unwarpTime, warpTime} from './sceneMath';
import {ease} from './util';
import type {UiSpec} from './ui/Overlays';

/**
 * Scene macros: one call = one or more finished, directed shots.
 * Every macro accepts `patch` to override any field of the main shot.
 * Coordinates are for the vertical 1080×1920 format.
 */

type K = string | Kit;
type Base = {say?: string; patch?: Partial<Shot>};
const STUDIO = {type: 'studio' as const};

/* 1. Drone flyover / establishing shot over a 3D stadium */
/** Both teams lined up for kick-off (each in its own half, centre forwards on the circle), standing still. */
export const kickoff = (homeKit: K, awayKit: K, o: {homeForm?: string; awayForm?: string; hero?: {who: string; number?: number | string}; homeKeeper?: K; awayKeeper?: K} = {}): NonNullable<NonNullable<Shot['arena']>['players']> => {
	const team = (kit: K, form: string, side: 1 | -1, keeper: K, seed: number) =>
		(FORMATIONS[form] ?? FORMATIONS['433']).map(([x, z], i) => {
			// pull the shape into the own half: forwards stand on the halfway line / centre circle
			const u = i === 0 ? -50 : Math.min(side === 1 ? -1.5 : -10.5, x * 0.92 - 1.5); // only the kicking side stands in the circle
			const zz = i > 0 && x > -8 ? Math.sign(z || (i % 2 ? 1 : -1)) * Math.max(Math.abs(z) * 0.8, 4) : z;
			const isHero = side === 1 && o.hero && i === (FORMATIONS[form] ?? FORMATIONS['433']).length - 2;
			return {
				who: i === 0 ? 'keeper' : isHero ? o.hero!.who : EXTRAS[(i + seed) % EXTRAS.length],
				kit: i === 0 ? keeper : kit,
				number: i === 0 ? 1 : isHero ? (o.hero!.number ?? 9) : i + 1,
				pose: i === 0 ? 'gk' : 'idle',
				path: [{t: 0, at: [u * side, zz * side] as [number, number]}],
			};
		});
	return [...team(homeKit, o.homeForm ?? '433', 1, o.homeKeeper ?? 'gkYellow', 1), ...team(awayKit, o.awayForm ?? '442', -1, o.awayKeeper ?? 'gkGreen', 4)];
};

export const flyover = (
	o: Base & {stadium: string; time?: 'day' | 'dusk' | 'night'; crowd?: number; crowdColors?: string[]; move?: CamMove; style?: FlyStyle; seed?: string; dur?: number; title?: string; sub?: string; stamp?: string; place?: string; /** both teams waiting for kick-off on the pitch */ teams?: {home: K; away: K; hero?: {who: string; number?: number | string}}},
): Shot => ({
	dur: o.dur ?? 3.6,
	set: STUDIO,
	arena: {stadium: o.stadium, time: o.time ?? 'day', crowd: o.crowd ?? 0.85, crowdColors: o.crowdColors, cam: o.move ?? pickFlyover(o.style ?? 'auto', o.seed ?? `${o.stadium}|${o.say ?? ''}|${o.title ?? ''}`), ...(o.teams ? {players: kickoff(o.teams.home, o.teams.away, {hero: o.teams.hero}), ball: [{t: 0, at: [0, 0.11, 0] as [number, number, number]}], ballAtFeet: false} : {})},
	ui: [
		...(o.title ? [{type: 'title', text: o.title, sub: o.sub, t: 0.3, y: 260} as UiSpec] : []),
		...(o.stamp ? [{type: 'stamp', text: o.stamp, t: 0.2, y: 1200, x: 760} as UiSpec] : []),
		...(o.place ? [{type: 'lowerThird', text: o.place, t: 0.5, dur: 2.6} as UiSpec] : []),
	],
	say: o.say,
	transition: 'fade',
	fx: ['warm'],
	...o.patch,
});

/* Brand sting: "Now... a Parallel Pitch." Rewind into the channel logo between the real outcome and the alt story. */
export const brandSting = (o: Base & {dur?: number; color?: string; accent?: string} = {}): Shot => ({
	dur: o.dur ?? 1.6,
	set: {type: 'studio', color: o.color ?? '#0b1030', rim: o.accent ?? '#2fe6d6'},
	ui: [{type: 'title', text: 'PARALLEL', sub: 'P I T C H', t: 0.12, y: 820} as UiSpec],
	fx: [{type: 'flash', t: 0, dur: 0.12}, {type: 'speedLines', t: 0, dur: 0.9, color: o.accent ?? '#2fe6d6'}, {type: 'impact', t: 0.12}],
	transition: 'glitch',
	say: o.say,
	...o.patch,
});

/* 2. Press conference: speaker behind the table */
export const pressConference = (o: Base & {who: string; kit?: K; expr?: ExprName; color?: string; logo?: string; hold?: ActorSpec['hold']; dur?: number}): Shot => ({
	dur: o.dur ?? 3.4,
	set: {type: 'press', color: o.color ?? '#14264f', logo: o.logo ?? 'PPTV'},
	actors: [{who: o.who, kit: o.kit ?? 'auto', x: 540, hold: o.hold, acts: [{t: 0, pose: 'talk', expr: o.expr ?? 'smug'}, {t: 1.6, pose: 'presenting', expr: o.expr ?? 'happy'}]}],
	camera: [
		{t: 0, frame: 'mcu', on: o.who},
		{t: o.dur ?? 3.4, frame: 'cu', on: o.who},
	],
	say: o.say,
	speaker: o.who,
	fx: [{type: 'flash', t: 0.6, dur: 0.15}, {type: 'flash', t: 1.9, dur: 0.12}],
	transition: 'whip',
	...o.patch,
});

/* 3. Contract signing: signing at a desk, then the grin */
export const contractSigning = (o: Base & {who: string; kit?: K; witness?: string; witnessKit?: K; year?: string; say2?: string}): Shot[] => [
	{
		dur: 3.0,
		set: {type: 'locker', color: '#2a1d16', shirt: typeof o.kit === 'object' ? o.kit.shirt : (KITS[o.kit ?? 'tracksuit']?.shirt ?? '#7a5a3a'), shirt2: typeof o.kit === 'object' ? o.kit.shirt2 : KITS[o.kit ?? 'tracksuit']?.numberColor},
		actors: [
			{who: o.who, kit: o.kit ?? 'tracksuit', x: 540, hold: 'contract', acts: [{t: 0, pose: 'signContract', expr: 'focused', look: [0.2, 0.6]}, {t: 2.1, pose: 'presenting', expr: 'grin'}]},
			...(o.witness ? [{who: o.witness, kit: o.witnessKit ?? 'auto', x: 860, y: 1600, scale: 1.35, turn: -0.4, acts: [{t: 0, pose: 'hips' as const, expr: 'happy' as const, look: [-0.8, 0.2] as [number, number]}, {t: 2.1, pose: 'handshake' as const, expr: 'joy' as const}]} as ActorSpec] : []),
		],
		camera: o.witness
			? [
					{t: 0, frame: 'two', on: [o.who, o.witness]},
					{t: 3.0, frame: 'two', on: [o.who, o.witness], zoom: 1.0},
				]
			: [
					{t: 0, frame: 'ms', on: o.who},
					{t: 3.0, frame: 'mcu', on: o.who},
				],
		ui: o.year ? [{type: 'stamp', text: o.year, t: 0.2}] : [],
		say: o.say,
		transition: 'whip',
		...o.patch,
	},
	{
		dur: 2.2,
		set: {type: 'bokeh', time: 'night'},
		actors: [{who: o.who, kit: o.kit ?? 'tracksuit', x: 540, acts: [{t: 0, pose: 'confident', expr: 'grin', look: [0, 0]}, {t: 1.0, pose: 'thumbsUp', expr: 'sly'}]}],
		camera: [
			{t: 0, frame: 'mcu', on: o.who},
			{t: 2.2, frame: 'cu', on: o.who},
		],
		fx: [{type: 'flash', t: 0.1, dur: 0.2}],
		say: o.say2,
		transition: 'zoom',
	},
];


export type Beaten = 'front' | 'net' | 'chip' | 'post' | 'barDown' | 'arena' | 'saved' | 'wide';
/** goal line y on the 2D stadium stage (GoalMouth: H * 0.83, line drawn 4 px lower) and the crossbar's underside */
export const GOAL_LINE_Y = 1920 * 0.83 + 4;
const BAR_UNDER_Y = 1920 * 0.83 - 400 + 17;

/** Shot 3 of a goal: the keeper is beaten, five ways. */
const beatenShot = (o: {keeper?: string; keeperKit?: K; mirror?: boolean; beaten?: Beaten; scorer: string; kit: K; number?: number | string; stadium?: string; time?: 'day' | 'dusk' | 'night'; crowdColors?: string[]; oppKit?: K}, st: Shot['set']): Shot => {
	const gk = {who: o.keeper ?? 'keeper', kit: o.keeperKit ?? 'gkGreen'};
	const m = o.mirror ? -1 : 1;
	const mx = (x: number) => (m > 0 ? x : 1080 - x);
	switch (o.beaten ?? 'front') {
		case 'net':
			// from inside the goal: ball flies at the lens, keeper (back to us) dives the wrong way, net bulges at camera
			return {
				dur: 1.8,
				set: {...st, hype: 0.7, netFront: true, netHit: 0.9, hitX: m > 0 ? 0.64 : 0.36, hitY: 0.4, blur: 1.5},
				actors: [{...gk, x: mx(380), y: 1560, scale: 1.1, turn: m * 0.9, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: 0.2, pose: 'dive', expr: 'scared'}]}],
				props: [{type: 'ball', size: 40, path: [{t: 0, x: mx(740), y: 1040, scale: 0.8}, {t: 0.9, x: mx(690), y: 760, ease: 'in', scale: 3.6}, {t: 1.05, x: mx(700), y: 800, scale: 3.2}, {t: 1.8, x: mx(680), y: 1560, ease: 'in', scale: 2.2}]}],
				camera: [{t: 0, x: 540, y: 960, zoom: 1.0}, {t: 1.8, x: 540, y: 960, zoom: 1.06}],
				shake: [{t: 0.9, amt: 1.4}],
			};
		case 'chip':
			// keeper rushes out and sprawls, the ball loops over him into the empty net
			return {
				dur: 2.0,
				set: {...st, hype: 0.6, goal: true, netHit: 1.3},
				actors: [
					{
						...gk,
						x: mx(540),
						y: 1600,
						scale: 0.64,
						moves: [{t: 0, x: mx(540), y: 1600, scale: 0.64}, {t: 0.7, x: mx(520), y: 1830, scale: 1.05, ease: 'out'}],
						acts: [{t: 0, pose: 'run', expr: 'determined'}, {t: 0.6, pose: 'armsUp', expr: 'shock', look: [0, -1]}, {t: 1.0, pose: 'handsOnHead', expr: 'dread', look: [0.6, -0.2]}],
					},
				],
				props: [{type: 'ball', size: 58, trail: true, path: [{t: 0, x: mx(560), y: 1940, scale: 1.3}, {t: 0.75, x: mx(640), y: 520, ease: 'out', scale: 0.85}, {t: 1.3, x: mx(880), y: 1300, ease: 'in', scale: 0.5}, {t: 1.7, x: mx(890), y: 1545, ease: 'in', scale: 0.46}]}],
				camera: [{t: 0, x: 540, y: 1250, zoom: 1.0}, {t: 2.0, x: 560, y: 1300, zoom: 1.12}],
				shake: [{t: 1.3, amt: 0.6}],
			};
		case 'post':
			// keeper guesses wrong, ball clips the inside of the post and goes in
			return {
				dur: 1.9,
				set: {...st, hype: 0.6, goal: true, netHit: 0.75},
				actors: [{...gk, x: mx(560), y: 1600, scale: 0.7, facing: m > 0 ? -1 : 1, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: 0.15, pose: 'dive', expr: 'scared'}]}],
				props: [{type: 'ball', size: 60, path: [{t: 0, x: mx(600), y: 1900, scale: 1.6}, {t: 0.5, x: mx(1005), y: 1420, ease: 'out', scale: 0.55}, {t: 0.62, x: mx(990), y: 1425, scale: 0.55}, {t: 0.9, x: mx(860), y: 1460, ease: 'out', scale: 0.5}, {t: 1.2, x: mx(850), y: 1540, ease: 'in', scale: 0.5}]}],
				camera: [{t: 0, x: mx(700), y: 1380, zoom: 1.1}, {t: 0.5, x: mx(720), y: 1380, zoom: 1.16, ease: 'out'}, {t: 1.9, x: mx(720), y: 1380, zoom: 1.2}],
				shake: [{t: 0.5, amt: 1.5}],
				fx: [{type: 'flash', t: 0.5, dur: 0.1}, {type: 'impact', t: 0.5}],
			};
		case 'barDown': {
			// Wembley 1966: the ball smashes against the underside of the crossbar, drops straight down and bounces
			// on (just in front of) the goal line, then spins back up and out. Bar and line stay in frame throughout.
			// The goal is drawn at depth 1 here so the ball, the drawn line and replayFreeze's goalLine measure agree.
			const r = 30; // ball radius at the line (size 60 x scale 0.5)
			const bounceY = GOAL_LINE_Y + 40 - r; // contact point 40 px in front of the line: the ball straddles it
			return {
				dur: 2.0,
				set: {...st, hype: 0.6, goal: true, goalDepth: 1},
				actors: [{...gk, x: mx(450), y: 1600, scale: 0.7, facing: m > 0 ? 1 : -1, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: 0.12, pose: 'leapReach', expr: 'scared', look: [m * 0.6, -0.8]}, {t: 0.95, pose: 'gk', expr: 'shock', look: [m * 0.5, 0.3]}]}],
				props: [{type: 'ball', size: 60, trail: true, path: [
					{t: 0, x: mx(600), y: 1900, scale: 1.6},
					{t: 0.45, x: mx(700), y: BAR_UNDER_Y + r * 0.96, ease: 'out', scale: 0.48},
					{t: 0.68, x: mx(712), y: bounceY, ease: 'in', scale: 0.5},
					{t: 1.1, x: mx(650), y: 1230, ease: 'out', scale: 0.72},
					{t: 2.0, x: mx(540), y: 760, ease: 'linear', scale: 1.05},
				]}],
				// bar (y 1177) to the line (y 1598) plus the keeper fit even with replay()'s x1.2 push (use crop cy 960)
				camera: [{t: 0, x: mx(560), y: 1400, zoom: 0.94}, {t: 0.45, x: mx(570), y: 1405, zoom: 0.98, ease: 'out'}, {t: 2.0, x: mx(570), y: 1410, zoom: 1.02}],
				shake: [{t: 0.45, amt: 1.6}, {t: 0.68, amt: 0.5}],
				fx: [{type: 'flash', t: 0.45, dur: 0.1}, {type: 'impact', t: 0.45}],
			};
		}
		case 'saved':
			// the keeper gets there: full-stretch dive, ball held at his hands
			return {
				dur: 1.8,
				set: {...st, hype: 0.5, goal: true},
				actors: [{...gk, x: mx(560), y: 1600, scale: 0.7, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: 0.15, pose: 'dive', expr: 'determined'}, {t: 1.0, pose: 'fistPump', expr: 'shout'}]}],
				props: [{type: 'ball', size: 60, path: [{t: 0, x: mx(560), y: 1900, scale: 1.6}, {t: 0.5, x: mx(850), y: 1380, ease: 'out', scale: 0.6}, {t: 0.62, x: mx(820), y: 1440, scale: 0.55}, {t: 1.0, x: mx(640), y: 1520, ease: 'in', scale: 0.5}]}],
				camera: [{t: 0, x: mx(640), y: 1400, zoom: 1.15}, {t: 1.8, x: mx(620), y: 1400, zoom: 1.3}],
				shake: [{t: 0.5, amt: 0.8}],
			};
		case 'wide':
			// the shot flashes past the post, keeper beaten but the ball goes out
			return {
				dur: 1.9,
				set: {...st, hype: 0.4, goal: true},
				actors: [{...gk, x: mx(520), y: 1600, scale: 0.64, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: 0.15, pose: 'dive', expr: 'scared'}, {t: 1.0, pose: 'armsUp', expr: 'joy'}]}],
				props: [{type: 'ball', size: 60, path: [{t: 0, x: mx(560), y: 1900, scale: 1.6}, {t: 0.55, x: mx(1100), y: 1300, ease: 'out', scale: 0.5}, {t: 0.9, x: mx(1300), y: 1250, scale: 0.4}]}],
				camera: [{t: 0, x: mx(640), y: 1380, zoom: 1.1}, {t: 1.9, x: mx(660), y: 1380, zoom: 1.18}],
				shake: [{t: 0.55, amt: 0.5}],
			};
		case 'arena': {
			// 3D: camera behind the net, keeper dives across, ball into the far corner
			const z = m * 2.4;
			return {
				dur: 2.0,
				set: {type: 'studio'},
				arena: {
					stadium: o.stadium ?? 'oldtrafford',
					time: o.time ?? 'night',
					crowd: 0.9,
					crowdColors: o.crowdColors,
					cam: {type: 'keys', keys: [{t: 0, pos: [54.6, 2.5, -m * 1.2], target: [45, 0.3, m * 0.6], fov: 62}, {t: 2.0, pos: [54.4, 2.3, -m * 0.6], target: [47, 0.3, z * 0.5], fov: 54}]},
					players: [
						{who: gk.who, kit: gk.kit, path: [{t: 0, at: [51.2, 0]}, {t: 2, at: [51.2, -m * 1.6]}], pose: 'dive'},
						{who: o.scorer, kit: o.kit, number: o.number, path: [{t: 0, at: [44, 3]}, {t: 2, at: [45.5, 2.5]}], pose: 'celebrate', expr: 'joy'},
					],
					ball: [{t: 0, at: [43.5, 0.2, 3]}, {t: 0.7, at: [52.4, 1.4, z]}, {t: 0.85, at: [53.6, 1.2, z * 1.05]}, {t: 2.0, at: [53.8, 0.12, z * 1.05]}],
				},
				shake: [{t: 0.7, amt: 0.6}],
			};
		}
		default:
			return {
				dur: 1.7,
				set: {...st, hype: 0.6, goal: true, netHit: 0.55},
				actors: [{...gk, x: o.mirror ? 580 : 500, y: 1600, scale: 0.64, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: 0.18, pose: 'dive', expr: 'scared'}]}],
				props: [{type: 'ball', size: 60, path: o.mirror ? [{t: 0, x: 660, y: 1900, scale: 1.6}, {t: 0.55, x: 150, y: 1260, ease: 'out', scale: 0.55, arc: 120}, {t: 0.9, x: 160, y: 1540, ease: 'in', scale: 0.5}] : [{t: 0, x: 420, y: 1900, scale: 1.6}, {t: 0.55, x: 930, y: 1260, ease: 'out', scale: 0.55, arc: 120}, {t: 0.9, x: 920, y: 1540, ease: 'in', scale: 0.5}]}],
				camera: [
					{t: 0, x: o.mirror ? 420 : 660, y: 1400, zoom: 1.12},
					{t: 1.7, x: o.mirror ? 380 : 700, y: 1380, zoom: 1.28},
				],
				shake: [{t: 0.5, amt: 0.8}],
			};
	}
};

/* 4. Goal sequence: 3D follow run → strike → keeper beaten → celebration */
export const goalSequence = (
	o: Base & {
		scorer: string;
		kit: K;
		number?: number | string;
		keeper?: string;
		keeperKit?: K;
		/** defenders' kit */
		oppKit?: K;
		stadium?: string;
		time?: 'day' | 'dusk' | 'night';
		crowdColors?: string[];
		celebrate?: 'kneeSlide' | 'airplane' | 'shush' | 'pointSky' | 'badgeKiss' | 'armsUp' | 'jump' | 'celebrate';
		/** camera for the 3D run: follow | track | frontal | lowChase | orbit | high | goalCam | auto (seeded) */
		runCam?: PlayerCam | 'auto';
		/** strike pose of the finish */
		finish?: 'shoot' | 'header' | 'volley' | 'bicycle';
		/** strike from the other side (striker faces left) */
		flipStrike?: boolean;
		/** keeper dives the other way (ball into the left corner) */
		mirror?: boolean;
		/** how the keeper is beaten: front dive | from inside the net | chip | in off the post | off the underside of the bar
		 * down onto the line (barDown: hit 0.45 s, bounce on the line 0.68 s, out again by 1.1 s; Hurst 1966) | 3D behind the goal (experimental, not picked automatically) */
		beaten?: Beaten;
		lines?: [string?, string?, string?, string?];
	},
): Shot[] => {
	const L = o.lines ?? [];
	const st = {type: 'stadium' as const, time: o.time === 'day' ? 'day' : o.time === 'dusk' ? 'dusk' : 'night', crowd: o.crowdColors, hype: 1, flashes: 3};
	return [
		{
			dur: 2.6,
			set: STUDIO,
			arena: {
				stadium: o.stadium ?? 'oldtrafford',
				time: o.time ?? 'night',
				crowd: 0.9,
				crowdColors: o.crowdColors,
				cam: pickPlayerCam(o.runCam ?? 'auto', `${o.scorer}|${(o.lines ?? []).join('|')}`),
				players: [
					{who: o.scorer, kit: o.kit, number: o.number, path: [{t: 0, at: [-5, 8]}, {t: 2.6, at: [26, 2]}], pose: 'dribble', expr: 'determined'},
					...lineups({kit: o.kit, formation: '433', shift: 18}, {kit: o.oppKit ?? 'chelsea2005', formation: '442', keeperKit: o.keeperKit ?? 'gkGreen', shift: -2}, [], 2.6, [{t: 0, at: [-4, 0.11, 8]}, {t: 2.6, at: [27, 0.11, 2]}], [{who: o.scorer, kit: o.kit, number: o.number, path: [{t: 0, at: [-5, 8]}, {t: 2.6, at: [26, 2]}]}])
						.filter((m) => !(m.path[0].at[0] < 2 && Math.abs(m.path[0].at[1] - 8) < 16))
						.map((m) => ({...m, pose: m.who === 'keeper' ? 'gk' : undefined})),
				],
				ball: [
					{t: 0, at: [-4, 0.11, 8]},
					{t: 2.6, at: [27, 0.11, 2]},
				],
			},
			say: L[0],
			transition: 'cut',
		},
		{
			dur: 1.6,
			set: {...st, area: 'box'},
			actors: [{who: o.scorer, kit: o.kit, number: o.number, x: (o.flipStrike ? 610 : 470) + (o.finish === 'volley' ? (o.flipStrike ? -90 : 90) : 0), scale: 1.7, facing: o.flipStrike ? -1 : undefined, acts: [{t: 0, pose: o.finish === 'volley' ? 'slide' : (o.finish ?? 'shoot'), expr: 'determined'}, {t: 0.45, expr: 'shout'}]}],
			props: [
				{
					type: 'ball',
					size: 36,
					trail: true,
					path: (() => {
						const f = o.flipStrike ? -1 : 1;
						const X = (x: number) => (f > 0 ? x : 1080 - x);
						if (o.finish === 'header')
							return [
								{t: 0, x: X(-60), y: 560, scale: 0.9},
								{t: 0.4, x: X(520), y: 800, ease: 'linear', scale: 1},
								{t: 1.9, x: X(1150), y: 600, ease: 'linear', scale: 0.6},
							];
						if (o.finish === 'volley')
							return [
								{t: 0, x: X(-80), y: 900, scale: 0.9},
								{t: 0.4, x: X(840), y: 1210, ease: 'linear'},
								{t: 1.9, x: X(1150), y: 980, ease: 'linear', scale: 0.6},
							];
						return [
							{t: 0, x: X(640), y: 1640},
							{t: 0.4, x: X(640), y: 1640},
							{t: 1.9, x: X(1150), y: 1150, ease: 'linear', scale: 0.55, arc: 160},
						];
					})(),
				},
			],
			// acrobatic finishes need the whole body in frame
			camera:
				true /* every finish: whole body + ball in frame (tighter framings lost the ball) */
					? [
							{t: 0, frame: 'wide', on: o.scorer},
							{t: 0.4, frame: 'full', on: o.scorer, ease: 'snap', zoomMul: o.finish === 'volley' ? 0.82 : 1},
							{t: 1.6, frame: 'full', on: o.scorer, zoom: o.finish === 'volley' ? 0.8 : 0.95},
						]
					: [
							{t: 0, frame: 'full', on: o.scorer},
							{t: 0.4, frame: 'ms', on: o.scorer, ease: 'snap'},
							{t: 1.6, frame: 'mcu', on: o.scorer},
						],
			shake: [{t: 0.4, amt: 1.3}],
			fx: [{type: 'speedLines', t: 0.36, dur: 0.8}, {type: 'impact', t: 0.4}],
			speed: 0.8,
			// contact at anim 0.4 s = real 0.5 s (speed 0.8)
			cues: [{t: 0.5, id: o.finish === 'header' ? 'header' : 'kick', gain: -3}],
			transition: 'cut',
			say: L[1],
		},
		(() => {
			const b = beatenShot(o, st);
			// the net / post moment drives the sound: ball hits, crowd erupts
			const hit = o.beaten === 'post' ? 0.5 : ((b.set.netHit as number) ?? 0.55);
			const cues: ShotCue[] =
				o.beaten === 'saved' || o.beaten === 'wide'
					? [{t: 0.55, id: 'crowd_despair', gain: -6}]
					: o.beaten === 'post'
					? [{t: 0.5, id: 'post', gain: -4}, {t: 0.85, id: 'net', gain: -8}, {t: 0.9, id: 'crowd_swell', gain: -5}]
					: o.beaten === 'barDown'
					? [{t: 0.45, id: 'post', gain: -3}, {t: 0.7, id: 'crowd_swell', gain: -5}]
					: o.beaten === 'arena'
						? [{t: 0.7, id: 'net', gain: -7}, {t: 0.75, id: 'crowd_swell', gain: -5}]
						: [{t: hit, id: 'net', gain: o.beaten === 'net' ? -3 : -7}, {t: hit + 0.05, id: 'crowd_swell', gain: -5}];
			return {...b, cues, transition: 'whip' as const, say: L[2]};
		})(),
		{
			dur: 2.8,
			set: {type: 'bokeh', time: o.time === 'day' ? 'day' : 'night', crowd: o.crowdColors},
			actors: [{who: o.scorer, kit: o.kit, number: o.number, x: 540, acts: [{t: 0, pose: o.celebrate ?? 'kneeSlide', expr: 'joy', look: [0, -0.4]}, {t: 1.5, expr: 'laugh'}]}],
			camera: [
				{t: 0, x: 540, y: 1180, zoom: 1.3},
				{t: 2.8, x: 540, y: 1200, zoom: 1.5},
			],
			fx: [{type: 'confetti', t: 0, colors: o.crowdColors}],
			cues: [{t: 0, id: 'crowd_chant', gain: -11, dur: 2.8}],
			ui: [{type: 'title', text: 'GOAL!', t: 0.1, dur: 1.4, y: 210}],
			transition: 'cut',
			say: L[3],
			...o.patch,
		},
	];
};

/* 5. Rival reacting badly (close-up, glitch, dark grade) */
export const rivalReaction = (o: Base & {who: string; kit: K; expr?: ExprName; dur?: number}): Shot => ({
	dur: o.dur ?? 2.6,
	set: {type: 'bokeh', time: 'dusk'},
	actors: [{who: o.who, kit: o.kit, x: 540, acts: [{t: 0, pose: 'crossed', expr: o.expr ?? 'angry', look: [-0.5, 0]}, {t: 1.3, pose: 'facepalm', expr: 'dread', look: [0, 0.3]}]}],
	camera: [
		{t: 0, frame: 'cu', on: o.who},
		{t: o.dur ?? 2.6, frame: 'ecu', on: o.who, ease: 'in'},
	],
	fx: ['drama'],
	transition: 'glitch',
	say: o.say,
	...o.patch,
});

/* 6. Trophy lift with team-mates, score bug and confetti */
export const trophyLift = (o: Base & {who: string; kit: K; number?: number | string; mates?: {who: string; number?: number | string}[]; score?: {home: string; away: string; hs: number; as: number; minute?: string; homeColor?: string; awayColor?: string}; crowdColors?: string[]; time?: 'day' | 'dusk' | 'night'; board?: string; /** mystery team: every lifter is a black silhouette (ActorSpec.silhouette) */ silhouette?: ActorSpec['silhouette']}): Shot => {
	const mates = o.mates ?? [];
	const sil = o.silhouette ? {silhouette: o.silhouette} : {};
	return {
		dur: 3.4,
		set: {type: 'stadium', time: o.time ?? 'night', crowd: o.crowdColors, hype: 1, flashes: 4, board: o.board},
		actors: [
			...(mates[0] ? [{who: mates[0].who, kit: o.kit, number: mates[0].number, x: 230, y: 1620, scale: 1.3, ...sil, acts: [{t: 0, pose: 'armsUp' as const, expr: 'joy' as const}]}] : []),
			...(mates[1] ? [{who: mates[1].who, kit: o.kit, number: mates[1].number, x: 850, y: 1620, scale: 1.3, ...sil, acts: [{t: 0, pose: 'jump' as const, expr: 'laugh' as const}]}] : []),
			{who: o.who, kit: o.kit, number: o.number, x: 540, y: 1720, scale: 1.55, hold: 'trophy' as const, ...sil, acts: [{t: 0, pose: 'lift' as const, expr: 'laugh' as const, look: [0, -1] as [number, number]}]},
		],
		props: [],
		camera: [
			{t: 0, x: 540, y: 1150, zoom: 1.05},
			{t: 3.4, x: 540, y: 1100, zoom: 1.25},
		],
		ui: o.score ? [{type: 'score', ...o.score, t: 0.2}] : [],
		fx: [{type: 'confetti', t: 0.2, colors: o.crowdColors}],
		transition: 'cut',
		say: o.say,
		...o.patch,
	};
};

/* 7. Stat card reveal */
export const statReveal = (o: Base & {who: string; kit: K; number?: number | string; title?: string; rows: [string, string | number][]; color?: string; rim?: string}): Shot => ({
	dur: 3.2,
	set: {type: 'studio', color: o.color ?? '#3b1f6e', rim: o.rim ?? '#ffd23f'},
	actors: [{who: o.who, kit: o.kit, number: o.number, x: 540, scale: 1.8, acts: [{t: 0, pose: 'hips', expr: 'smug', look: [0, -0.4]}, {t: 1.6, pose: 'thumbsUp', expr: 'grin', look: [0, 0]}]}],
	camera: [
		{t: 0, x: 540, y: 1040, zoom: 1.0},
		{t: 3.2, x: 540, y: 1060, zoom: 1.06},
	],
	ui: [{type: 'stat', title: o.title ?? 'ALT TIMELINE', rows: o.rows, t: 0.15, y: 150}],
	transition: 'whip',
	say: o.say,
	...o.patch,
});

/* 8. Question to the viewer (outro) */
export const question = (o: Base & {who: string; kit: K; number?: number | string; dur?: number}): Shot => ({
	dur: o.dur ?? 3.6,
	set: {type: 'bokeh', time: 'night'},
	actors: [{who: o.who, kit: o.kit, number: o.number, x: 540, acts: [{t: 0, pose: 'pointViewer', expr: 'sly', look: [0, 0.1]}, {t: 2.2, pose: 'shrug', expr: 'happy'}]}],
	camera: [
		{t: 0, frame: 'ms', on: o.who},
		{t: o.dur ?? 3.6, frame: 'mcu', on: o.who},
	],
	say: o.say,
	speaker: o.who,
	transition: 'zoom',
	fx: [{type: 'fadeOut', dur: 0.4}],
	...o.patch,
});

/* Formations: [x, z] for a team attacking toward +x (own goal at x = -52.5). */
export const FORMATIONS: Record<string, [number, number][]> = {
	'433': [[-48, 0], [-34, -24], [-36, -8], [-36, 8], [-34, 24], [-18, -14], [-20, 0], [-18, 14], [-4, -22], [-2, 0], [-4, 22]],
	'442': [[-48, 0], [-34, -24], [-36, -8], [-36, 8], [-34, 24], [-18, -24], [-20, -8], [-20, 8], [-18, 24], [-4, -8], [-4, 8]],
	'4231': [[-48, 0], [-34, -24], [-36, -8], [-36, 8], [-34, 24], [-24, -8], [-24, 8], [-10, -20], [-10, 0], [-10, 20], [-2, 0]],
	'352': [[-48, 0], [-36, -14], [-38, 0], [-36, 14], [-20, -28], [-22, -10], [-24, 0], [-22, 10], [-20, 28], [-4, -8], [-4, 8]],
};
const EXTRAS = ['extra1', 'extra2', 'extra3', 'extra4', 'extra5', 'extra6', 'extra7', 'extra8'];

type TeamSpec = {kit: K; formation?: keyof typeof FORMATIONS | string; keeperKit?: K; shift?: number};
type Mover = {who: string; kit: K; number?: number | string; path: {t: number; at: [number, number]}[]};

type BallPath = {t: number; at: [number, number, number]}[];
const at2 = (path: {t: number; at: number[]}[], t: number): [number, number] => {
	if (t <= path[0].t || path.length === 1) return [path[0].at[0], path[0].at[path[0].at.length - 1]];
	for (let i = 0; i < path.length - 1; i++) {
		const a = path[i];
		const b = path[i + 1];
		if (t <= b.t) {
			const k = (t - a.t) / Math.max(1e-6, b.t - a.t);
			const az = a.at[a.at.length - 1];
			const bz = b.at[b.at.length - 1];
			return [a.at[0] + (b.at[0] - a.at[0]) * k, az + (bz - az) * k];
		}
	}
	const l = path[path.length - 1].at;
	return [l[0], l[l.length - 1]];
};
const clampP = (p: [number, number]): [number, number] => [Math.max(-50, Math.min(50, p[0])), Math.max(-32, Math.min(32, p[1]))];

/**
 * Full 11 v 11 that plays like a match: both blocks slide with the ball, the defending back line marks the
 * nearest attacker goal-side, the nearest defenders press the ball, attacking midfielders and forwards make
 * runs, keepers shuffle with the ball. Named movers replace the nearest slot of their team and are avoided.
 * `ball` drives the play (else the first named mover carries it); `named` are extra on-pitch players that are
 * marked and avoided but not returned (e.g. a scorer added by the caller).
 */
export const lineups = (home: TeamSpec, away: TeamSpec | undefined, movers: Mover[], dur: number, ball?: BallPath, named: Mover[] = []): Mover[] => {
	const out: Mover[] = [...movers];
	const others = [...movers, ...named];
	type Gen = {who: string; kit: K; number: number; side: 1 | -1; role: 'gk' | 'def' | 'mid' | 'fwd'; base: [number, number]; seed: number};
	const gens: Gen[] = [];
	const place = (T: TeamSpec, side: 1 | -1, seed: number) => {
		const pos = (FORMATIONS[T.formation ?? '433'] ?? FORMATIONS['433']).map(([x, z]) => [(x + (T.shift ?? 0)) * side, z * side] as [number, number]);
		const taken = new Set<number>();
		for (const m of others) {
			if (m.kit !== T.kit) continue;
			const s0 = m.path[0].at;
			let best = -1;
			let bd = 1e9;
			pos.forEach((p, i) => {
				const d = Math.hypot(p[0] - s0[0], p[1] - s0[1]);
				if (!taken.has(i) && i > 0 && d < bd) {
					bd = d;
					best = i;
				}
			});
			if (best >= 0) taken.add(best);
		}
		const used = new Set(others.filter((m) => m.kit === T.kit).map((m) => String(m.number)));
		let nextNo = 2;
		const near = (q: [number, number]) => others.some((m) => m.path.some((k) => Math.hypot(k.at[0] - q[0], k.at[1] - q[1]) < 7));
		const raw = FORMATIONS[T.formation ?? '433'] ?? FORMATIONS['433'];
		pos.forEach((p0, i) => {
			let p = p0;
			if (taken.has(i)) return;
			for (let tries = 0; tries < 4 && near(p); tries++) p = [p[0] - side * 5, p[1] + (p[1] >= 0 ? 6 : -6)];
			let no = 1;
			if (i > 0) {
				while (used.has(String(nextNo))) nextNo++;
				no = nextNo++;
			}
			const u = raw[i][0];
			const role = i === 0 ? 'gk' : u <= -30 ? 'def' : u <= -12 ? 'mid' : 'fwd';
			gens.push({who: i === 0 ? 'keeper' : EXTRAS[(i + seed) % EXTRAS.length], kit: i === 0 ? (T.keeperKit ?? (side > 0 ? 'gkYellow' : 'gkGreen')) : T.kit, number: no, side, role, base: p, seed: seed * 7 + i});
		});
	};
	place(home, 1, 1);
	if (away) place(away, -1, 4);

	// who has the ball: the named player nearest the ball at the start (default: home)
	const ballAt = (t: number): [number, number] => (ball && ball.length ? at2(ball, t) : others[0] ? at2(others[0].path, t) : [0, 0]);
	const b0 = ballAt(0);
	let carrier: Mover | undefined;
	let cd = 6;
	for (const m of others) {
		const d = Math.hypot(m.path[0].at[0] - b0[0], m.path[0].at[1] - b0[1]);
		if (d < cd) {
			cd = d;
			carrier = m;
		}
	}
	const attSide: 1 | -1 = carrier ? (carrier.kit === home.kit ? 1 : away && carrier.kit === away.kit ? -1 : 1) : 1;

	const N = Math.max(8, Math.ceil(dur / 0.2));
	const ts = Array.from({length: N + 1}, (_, k) => (k / N) * dur);
	const cur = new Map<Gen, [number, number]>();
	const paths = new Map<Gen, {t: number; at: [number, number]}[]>();
	gens.forEach((g) => paths.set(g, []));

	ts.forEach((t, k) => {
		const [bx, bz] = ballAt(t);
		const prog = dur > 0 ? t / dur : 0;
		const target = new Map<Gen, [number, number]>();
		// 1. block shape: both teams slide toward the ball, attackers push up, defenders drop and compress
		for (const g of gens) {
			const att = g.side === attSide;
			const bu = bx * g.side; // ball in this team's attacking direction
			let u = g.base[0] * g.side;
			let z = g.base[1];
			if (g.role === 'gk') {
				target.set(g, clampP([(-49 + Math.max(0, Math.min(5, (bu + 20) * 0.08))) * g.side, Math.max(-5, Math.min(5, bz * 0.18))]));
				continue;
			}
			if (att) {
				u = u + 0.45 * (bu + 6) + (g.role === 'fwd' ? 6 * prog : g.role === 'mid' ? 3 * prog : 1.5 * prog);
				z = z * 0.95 + 0.25 * bz + (g.role !== 'def' ? 3 * Math.sin(t * 1.6 + g.seed) : 0);
			} else {
				u = u * 0.82 + 0.4 * (bu - 4) - (g.role === 'fwd' ? 2 : 0);
				z = z * 0.72 + 0.4 * bz + 1.2 * Math.sin(t * 1.1 + g.seed);
			}
			target.set(g, clampP([u * g.side, z]));
		}
		// 2. defending back line and holding mids mark the nearest attacker, goal-side
		const attackers: [number, number][] = [
			...others.filter((m) => (m.kit === home.kit ? 1 : -1) === attSide).map((m) => at2(m.path, t)),
			...gens.filter((g) => g.side === attSide && g.role !== 'gk' && g.role !== 'def').map((g) => target.get(g)!),
		];
		const claimed = new Set<number>();
		for (const g of gens.filter((x) => x.side !== attSide && (x.role === 'def' || x.role === 'mid'))) {
			const me = target.get(g)!;
			let bi = -1;
			let bd = g.role === 'def' ? 22 : 12;
			attackers.forEach((a, i) => {
				const d = Math.hypot(a[0] - me[0], a[1] - me[1]);
				if (!claimed.has(i) && d < bd) {
					bd = d;
					bi = i;
				}
			});
			if (bi < 0) continue;
			claimed.add(bi);
			const a = attackers[bi];
			const ownGoal: [number, number] = [-52 * g.side, 0];
			const dx = ownGoal[0] - a[0];
			const dz = ownGoal[1] - a[1];
			const dl = Math.hypot(dx, dz) || 1;
			const mark: [number, number] = [a[0] + (dx / dl) * 2.6, a[1] + (dz / dl) * 2.6];
			const w = g.role === 'def' ? 0.7 : 0.45;
			target.set(g, clampP([me[0] + (mark[0] - me[0]) * w, me[1] + (mark[1] - me[1]) * w]));
		}
		// 3. the two nearest defenders press the ball (first one closes it down)
		const press = gens
			.filter((g) => g.side !== attSide && g.role !== 'gk')
			.map((g) => ({g, d: Math.hypot(target.get(g)![0] - bx, target.get(g)![1] - bz)}))
			.sort((a, b) => a.d - b.d)
			.slice(0, 2);
		press.forEach(({g}, i) => {
			const me = target.get(g)!;
			const dx = me[0] - bx;
			const dz = me[1] - bz;
			const dl = Math.hypot(dx, dz) || 1;
			const stop: [number, number] = [bx + (dx / dl) * (i === 0 ? 2.4 : 6), bz + (dz / dl) * (i === 0 ? 2.4 : 6)];
			const w = i === 0 ? 0.85 : 0.5;
			target.set(g, clampP([me[0] + (stop[0] - me[0]) * w, me[1] + (stop[1] - me[1]) * w]));
		});
		// 4. no stacked tokens: push generated players off named players and each other
		const named2 = others.map((m) => at2(m.path, t));
		for (let pass = 0; pass < 3; pass++) {
			for (const g of gens) {
				const p = target.get(g)!;
				for (const q of [...named2, ...gens.filter((h) => h !== g).map((h) => target.get(h)!)]) {
					const dx = p[0] - q[0];
					const dz = p[1] - q[1];
					const d = Math.hypot(dx, dz);
					if (d > 0.01 && d < 3.2) {
						p[0] += (dx / d) * (3.2 - d) * 0.5;
						p[1] += (dz / d) * (3.2 - d) * 0.5;
					}
				}
				target.set(g, clampP(p));
			}
		}
		// 5. move at a believable speed from where each player was
		for (const g of gens) {
			const tg = target.get(g)!;
			const prev = cur.get(g);
			let p = tg;
			if (prev && k > 0) {
				const dt = ts[k] - ts[k - 1];
				const max = (g.role === 'gk' ? 5 : 8.5) * dt;
				const dx = tg[0] - prev[0];
				const dz = tg[1] - prev[1];
				const d = Math.hypot(dx, dz);
				p = d > max ? [prev[0] + (dx / d) * max, prev[1] + (dz / d) * max] : tg;
			}
			cur.set(g, p);
			paths.get(g)!.push({t, at: [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]});
		}
	});

	for (const g of gens) out.push({who: g.who, kit: g.kit, number: g.number, path: paths.get(g)!});
	return out;
};

/* 9. Tactics board: top-down 3D pitch, full teams as kit tokens, named movers + ball */
export const tactics = (
	o: Base & {stadium?: string; home?: TeamSpec; away?: TeamSpec; players: Mover[]; ball?: {t: number; at: [number, number, number]}[]; dur?: number},
): Shot => {
	const d = o.dur ?? 3.4;
	const all = o.home ? lineups(o.home, o.away, o.players, d, o.ball) : o.players;
	return {
		dur: d,
		set: STUDIO,
		arena: {stadium: o.stadium ?? 'campnou', time: 'day', crowd: 0.7, cam: {type: 'topdown', height: 82, zoomTo: 0.88}, players: all, ball: o.ball},
		transition: 'zoom',
		say: o.say,
		...o.patch,
	};
};

/* 10. Versus card: two players face off */
export const versus = (o: Base & {left: {who: string; kit: K; number?: number | string}; right: {who: string; kit: K; number?: number | string}; leftName?: string; rightName?: string; color?: string}): Shot => ({
	dur: 3.0,
	set: {type: 'studio', color: o.color ?? '#5a1220', rim: '#ffd23f'},
	actors: [
		{id: 'L', who: o.left.who, kit: o.left.kit, number: o.left.number, x: 300, y: 1700, turn: 0.45, acts: [{t: 0, pose: 'crossed', expr: 'smug', look: [0.8, 0]}, {t: 1.5, pose: 'pointViewer', expr: 'sly'}]},
		{id: 'R', who: o.right.who, kit: o.right.kit, number: o.right.number, x: 780, y: 1700, turn: -0.45, acts: [{t: 0, pose: 'hips', expr: 'determined', look: [-0.8, 0]}, {t: 1.5, pose: 'defiant', expr: 'angry'}]},
	],
	camera: [
		{t: 0, x: 540, y: 1180, zoom: 1.0},
		{t: 3, x: 540, y: 1200, zoom: 1.08},
	],
	ui: [{type: 'versus', left: o.leftName ?? '', right: o.rightName ?? '', t: 0.1}],
	transition: 'whip',
	say: o.say,
	...o.patch,
});

/* ------------------------------ inserts (variety) ------------------------------ */

type Who = {who: string; kit: K; number?: number | string};

/* 11. Newspaper headline slammed over a blurred scene with the subject reacting below */
export const headlineInsert = (o: Base & {text: string; kicker?: string; who?: string; kit?: K; expr?: ExprName; pose?: string; time?: 'day' | 'dusk' | 'night'; dur?: number}): Shot => ({
	dur: o.dur ?? 2.6,
	set: {type: 'bokeh', time: o.time ?? 'dusk'},
	actors: o.who ? [{who: o.who, kit: o.kit ?? 'auto', x: 540, y: 1960, acts: [{t: 0, pose: (o.pose ?? 'thinking') as never, expr: o.expr ?? 'shock', look: [0, -0.5]}]}] : [],
	camera: o.who ? [{t: 0, x: 540, y: 1250, zoom: 1.35}, {t: o.dur ?? 2.6, x: 540, y: 1230, zoom: 1.5}] : undefined,
	ui: [{type: 'headline', text: o.text, kicker: o.kicker, t: 0.05}],
	shake: [{t: 0.12, amt: 0.7}],
	transition: 'zoom',
	say: o.say,
	...o.patch,
});

/* 12. Match clock ticking over a tense close-up */
export const clockShot = (o: Base & Who & {from: number; to: number; label?: string; expr?: ExprName; time?: 'day' | 'dusk' | 'night'; crowdColors?: string[]; dur?: number}): Shot => ({
	dur: o.dur ?? 2.4,
	set: {type: 'stadium', time: o.time ?? 'night', crowd: o.crowdColors, hype: 0.4, blur: 5},
	actors: [{who: o.who, kit: o.kit, number: o.number, x: 540, acts: [{t: 0, pose: 'breathe' as never, expr: o.expr ?? 'focused', look: [0.3, -0.2]}, {t: 1.4, expr: 'determined', look: [0, 0]}]}],
	camera: [
		{t: 0, frame: 'mcu', on: o.who},
		{t: o.dur ?? 2.4, frame: 'cu', on: o.who, ease: 'in'},
	],
	ui: [{type: 'clock', from: o.from, to: o.to, label: o.label, t: 0.05, y: 230}],
	transition: 'cut',
	say: o.say,
	...o.patch,
});

/* 13. Crowd cutaway: fans in the stands (extras in scarves = club colours), flashes, bounce */
export const crowdCutaway = (o: Base & {colors: string[]; time?: 'day' | 'dusk' | 'night'; mood?: 'joy' | 'despair'; dur?: number}): Shot => {
	const joy = (o.mood ?? 'joy') === 'joy';
	const c = o.colors;
	// supporters, not players: hoodies/jackets in club colours, packed close, behind a blurred-stands backdrop
	const fan = (i: number): Kit => ({shirt: c[i % c.length], shirt2: c[(i + 1) % c.length], shorts: '#1c2230', socks: '#1c2230', trim: c[(i + 1) % c.length], style: i % 2 ? 'hoodie' : 'jacket'});
	const fans: ActorSpec[] = [0, 1, 2, 3].map((i) => ({
		id: `fan${i}`,
		who: `extra${((i * 3 + c.join('').length) % 8) + 1}`,
		kit: fan(i),
		x: [170, 420, 680, 920][i],
		y: [1760, 1700, 1740, 1690][i],
		scale: [1.25, 1.05, 1.2, 1.0][i],
		turn: [0.2, -0.1, 0.15, -0.25][i],
		acts: joy
			? [{t: 0, pose: (['armsUp', 'jump', 'fistPump', 'armsUp'] as const)[i], expr: (['joy', 'laugh', 'shout', 'joy'] as const)[i]}, {t: 0.9 + i * 0.15, pose: (['jump', 'armsUp', 'jump', 'fistPump'] as const)[i]}]
			: [{t: 0, pose: (['handsOnHead', 'slump', 'facepalm', 'handsOnHead'] as const)[i], expr: (['dread', 'sad', 'shock', 'cry'] as const)[i]}],
	}));
	return {
		dur: o.dur ?? 2.0,
		set: {type: 'bokeh', time: o.time ?? 'night', crowd: c},
		actors: fans,
		camera: [
			{t: 0, x: 540, y: 1300, zoom: 1.45},
			{t: o.dur ?? 2.0, x: 560, y: 1280, zoom: 1.6},
		],
		fx: joy ? [{type: 'confetti', t: 0, colors: c, count: 90}] : ['cool'],
		cues: joy ? [{t: 0, id: 'crowd_swell', gain: -7}] : [{t: 0, id: 'crowd_despair', gain: -8}],
		shake: joy ? 0.5 : 0,
		transition: 'whip',
		say: o.say,
		...o.patch,
	};
};

/* 14. TV replay of any shot: slower, desaturated, REPLAY bug */
export const replay = (s: Shot, o: {speed?: number; say?: string; label?: string} = {}): Shot => {
	const k = o.speed ?? 0.5;
	return {
		...s,
		dur: s.dur / k,
		speed: (s.speed ?? 1) * k,
		filter: 'saturate(0.2) sepia(0.35) contrast(1.18) brightness(1.05)',
		// push in for a tighter 'second angle'
		camera: s.camera?.map((c) => ({...c, zoomMul: c.frame === 'full' || c.frame === 'wide' ? 0.85 : 1.2})),
		// ui runs on real shot seconds: stretch the inner shot's overlays with the slow-down
		ui: [...(s.ui ?? []).filter((u) => u.type !== 'title').map((u) => ({...u, ...(u.t !== undefined ? {t: u.t / k} : {}), ...(u.dur !== undefined ? {dur: u.dur / k} : {})})), {type: 'replay', t: 0, label: o.label}],
		fx: [...(s.fx ?? []).filter((f) => typeof f === 'string'), 'cool'],
		cues: (s.cues ?? []).map((c) => ({...c, t: c.t / k, gain: (c.gain ?? -8) - 3})),
		// broadcast replay stinger (white flashes are reserved for a few memory/climax cuts)
		transition: 'wipe',
		say: o.say,
	};
};

/* 15. Split screen: two takes side by side (or stacked) */
export const splitScreen = (o: Base & {a: Shot; b: Shot; labels?: [string, string]; colors?: [string, string]; dir?: 'v' | 'h'; dur?: number}): Shot => ({
	dur: o.dur ?? 2.8,
	set: STUDIO,
	split: {a: o.a, b: o.b, dir: o.dir ?? 'v', labels: o.labels, colors: o.colors},
	transition: 'cut',
	say: o.say,
	...o.patch,
});

/** One actor posed in a plain close shot, for split-screen halves. */
export const portrait = (o: Who & {pose: string; expr: ExprName; pose2?: string; expr2?: ExprName; set?: Shot['set']; frame?: 'cu' | 'mcu' | 'ms'; dur?: number; hold?: ActorSpec['hold']}): Shot => ({
	dur: o.dur ?? 2.8,
	set: o.set ?? {type: 'bokeh', time: 'night'},
	actors: [{who: o.who, kit: o.kit, number: o.number, x: 540, hold: o.hold, acts: [{t: 0, pose: o.pose as never, expr: o.expr}, ...(o.pose2 || o.expr2 ? [{t: 1.2, pose: (o.pose2 ?? o.pose) as never, expr: o.expr2 ?? o.expr}] : [])]}],
	camera: [
		{t: 0, frame: o.frame ?? 'ms', on: o.who},
		{t: o.dur ?? 2.8, frame: o.frame === 'cu' ? 'cu' : 'mcu', on: o.who},
	],
});

/* 16. Referee decision: whistle, card or pointing, then the player's reaction */
/**
 * `ref`: any roster id of a referee look ('referee' bald, 'ref_hair_dark', 'ref_moustache', 'ref_grey', 'ref_young',
 * 'linesman'); the actor's id stays 'referee' (camera `on`, plan `acts`). `whistleAt`: whistle time (default 0.4).
 * The call shot cuts in (no whip: a whip + whistle on a ref reaction is mush).
 */
export const refereeCall = (o: Base & Who & {ref?: string; card?: 'yellow' | 'red'; point?: 'spot' | 'away'; reaction?: ExprName; reactionPose?: string; time?: 'day' | 'dusk' | 'night'; crowdColors?: string[]; whistleAt?: number}): Shot[] => {
	const ref = 'referee';
	return [
		{
			dur: 2.0,
			set: {type: 'stadium', time: o.time ?? 'night', crowd: o.crowdColors, hype: 0.3, blur: 5},
			actors: [{id: ref, who: o.ref ?? 'referee', kit: 'ref', x: 540, acts: [{t: 0, pose: 'idle', expr: 'focused', look: [0.3, 0]}, {t: 0.45, pose: o.card ? 'pointUp' : 'point', expr: 'determined', look: [0, 0]}]}],
			props: o.card ? [{type: 'card', x: 640, y: 905, scale: 1.0, t: 0.5, pop: true, color: o.card === 'red' ? '#e0161e' : '#ffd400'}] : [],
			camera: [{t: 0, frame: 'mcu', on: ref}, {t: 2.0, frame: 'cu', on: ref, ease: 'in'}],
			cues: [{t: o.whistleAt ?? 0.4, id: 'whistle_short', gain: -8}],
			fx: [{type: 'impact', t: 0.45}],
			transition: 'cut',
			say: o.say,
		},
		{
			dur: 2.0,
			set: {type: 'bokeh', time: o.time ?? 'night', crowd: o.crowdColors},
			actors: [{who: o.who, kit: o.kit, number: o.number, x: 540, acts: [{t: 0, pose: (o.reactionPose ?? 'handsOnHead') as never, expr: o.reaction ?? 'shock'}]}],
			camera: [{t: 0, frame: 'mcu', on: o.who}, {t: 2.0, frame: 'cu', on: o.who}],
			cues: [{t: 0.1, id: o.card === 'red' ? 'crowd_swell' : 'crowd_despair', gain: -9}],
			transition: 'cut',
			...o.patch,
		},
	];
};

/* ------------------------------ incidents (VAR long video) ------------------------------ */

export type DuelKind = 'trip' | 'slide' | 'charge' | 'aerial' | 'handball' | 'headbutt' | 'highKick';
const FLOOR = 1651; // stadium floor (H * 0.86)
const BALL = 30; // ball radius next to scale-1.5 players

/**
 * 17. Two named players in contact: approach -> contact -> reaction, in the box.
 * A (the one who commits the act) comes from the left facing right, B from the right facing left.
 * Every time in the args is in real shot seconds; with `slowmo` the shot runs at half speed from
 * contactAt-0.4 to contactAt+0.6 (Shot.warp), `freezeAt` stops the picture (white flash + shutter).
 * Contact points are solved on the rig (foot meets ankle, knee meets head, fist meets ball...).
 */
export const duel = (
	o: Base & {a: Who; b: Who; kind: DuelKind; contactAt: number; freezeAt?: number; slowmo?: boolean; time?: 'day' | 'dusk' | 'night'; crowdColors?: string[]; dur: number; /** LED board text and colour (default: the channel board) */ board?: string; boardColor?: string},
): Shot => {
	const D = o.dur;
	const c = Math.max(0.3, Math.min(o.contactAt, D - 0.1));
	// slow motion as a time remap (real -> animation): half speed around the contact
	const s0 = Math.max(0, c - 0.4);
	const warp = o.slowmo ? [{t: 0, at: 0}, {t: s0, at: s0}, {t: c + 0.6, at: s0 + (c + 0.6 - s0) * 0.5}] : undefined;
	const W = (t: number) => warpTime(warp, t);
	const C = W(c); // contact in animation seconds
	const idA = o.a.who;
	const idB = o.b.who === o.a.who ? `${o.b.who}2` : o.b.who;
	const cx = 540;
	const k = o.kind;

	// actor builders: x of each actor is given relative to its position at contact (X), solved below
	type Mk = (X: number) => ActorSpec;
	const run = (x0: number, x1: number, t1: number, max = 560): {x: number; t: number; ease?: 'linear'}[] => {
		const d = Math.min(max, Math.abs(x1 - x0));
		const sgn = Math.sign(x1 - x0) || 1;
		return [{t: 0, x: x1 - sgn * d}, {t: t1, x: x1, ease: 'linear'}];
	};
	const base = (w: Who, id: string, facing: 1 | -1, dy = 0): ActorSpec => ({id, who: w.who, kit: w.kit, number: w.number, x: cx, y: FLOOR + dy, scale: 1.5, facing});
	const exA = [{t: 0, expr: 'determined' as const}, {t: C, expr: 'shout' as const}];
	const exB = [{t: 0, expr: 'focused' as const}, {t: C, expr: 'shock' as const}, {t: C + 0.7, expr: 'scared' as const}];
	const ground = k !== 'aerial' && k !== 'handball';
	// B's x at the contact moment
	const Bc = ground ? cx + 110 : cx + 105;

	let mkA: Mk;
	let mkB: Mk;
	let aim: {aj: JointName | 'frontFoot'; target: (b: ActorSpec) => [number, number]} | undefined;
	let ball: ((A: ActorSpec, B: ActorSpec) => PathKey[]) | undefined;
	let focus: (A: ActorSpec, B: ActorSpec) => MarkPt[];
	const footDown = (b: ActorSpec, t: number): JointName => (actorJoint(b, 'footL', t)[1] > actorJoint(b, 'footR', t)[1] ? 'footL' : 'footR');
	const frontFoot = (a: ActorSpec, t: number): JointName => {
		const s = a.facing ?? 1;
		return actorJoint(a, 'footL', t)[0] * s > actorJoint(a, 'footR', t)[0] * s ? 'footL' : 'footR';
	};
	const frontKnee = (a: ActorSpec, t: number): JointName => {
		const s = a.facing ?? 1;
		return actorJoint(a, 'kneeL', t)[0] * s > actorJoint(a, 'kneeR', t)[0] * s ? 'kneeL' : 'kneeR';
	};

	switch (k) {
		case 'trip':
		case 'slide': {
			// B dribbles toward the left; A chases from behind (from the right, also facing left) and goes to ground:
			// hip on the turf, lead leg out along the grass. trip: A's boot takes B's standing ankle. slide: the boot
			// reaches the ball under B's feet and the ankle together. B then pitches forward over the leg, diving
			// face-down to the left, well clear of A, who stays down on the grass behind him.
			const ts = Math.max(0.05, C - 0.3);
			mkB = () => ({
				...base(o.b, idB, -1, 22),
				moves: [...run(Bc + 600, Bc, C), {t: C + 0.75, x: Bc - 390, ease: 'out'}],
				acts: [{t: 0, pose: 'dribble'}, {t: C + (k === 'slide' ? 0.06 : 0.02), pose: 'fall'}, ...exB],
			});
			mkA = (X) => ({
				...base(o.a, idA, -1, -26),
				moves: [...run(X + 760, X + 260, ts, 560), {t: C, x: X, ease: 'out'}, {t: C + 0.45, x: X - 70, ease: 'out'}],
				acts: [{t: 0, pose: 'run'}, {t: ts, pose: 'slideTackle'}, ...exA, {t: C + 0.9, expr: 'worried', look: [-0.5, -0.2]}],
			});
			const ballPt = (B: ActorSpec, t: number) => [actorJoint(B, 'pelvis', t)[0] - 95, FLOOR + 22 - BALL] as [number, number];
			aim =
				k === 'trip'
					? {aj: 'frontFoot', target: (B) => {
						const f = actorJoint(B, footDown(B, C), C);
						return [f[0] + 18, f[1]];
					}}
					: {aj: 'frontFoot', target: (B) => {
						// between the ball and B's standing foot: the boot takes both
						const f = actorJoint(B, footDown(B, C), C);
						return [Math.min(f[0], ballPt(B, C)[0] + BALL) + 6, FLOOR];
					}};
			ball = (A, B) => {
				const at0 = ballPt(B, 0);
				const atC = ballPt(B, C);
				if (k === 'trip')
					return [
						{t: 0, x: at0[0], y: at0[1]},
						{t: C, x: atC[0], y: atC[1], ease: 'linear'},
						{t: C + 1.0, x: atC[0] - 1150, y: FLOOR + 22 - BALL, ease: 'out'},
					];
				// slide: the boot pokes it away, it skips on ahead
				return [
					{t: 0, x: at0[0], y: at0[1]},
					{t: C - 0.02, x: atC[0], y: atC[1], ease: 'linear'},
					{t: C + 0.45, x: atC[0] - 640, y: FLOOR + 10 - BALL, ease: 'out', arc: 40},
					{t: C + 1.1, x: atC[0] - 1250, y: FLOOR + 22 - BALL, ease: 'out', arc: 14},
				];
			};
			focus = (A, B) => (k === 'trip' ? [{actor: idA, joint: frontFoot(A, C)}, {actor: idB, joint: footDown(B, C)}] : [{actor: idA, joint: frontFoot(A, C)}, {ball: true}]);
			break;
		}
		case 'charge': {
			// B runs at goal and pokes the ball past the keeper; A (keeper) leaps hip/knee-first into him
			mkB = () => ({
				...base(o.b, idB, -1),
				moves: [...run(Bc + 560, Bc, C), {t: C + 0.5, x: Bc + 230, ease: 'out'}],
				acts: [{t: 0, pose: 'dribble'}, {t: C - 0.4, pose: 'run'}, {t: C + 0.02, pose: 'fallBack'}, ...exB],
			});
			mkA = (X) => ({
				...base(o.a, idA, 1),
				moves: [...run(X - 650, X - 170, C - 0.4, 480), {t: C, x: X, ease: 'linear'}, {t: C + 0.45, x: X + 150, ease: 'out'}],
				acts: [{t: 0, pose: 'run'}, {t: C - 0.4, pose: 'charge'}, {t: C + 0.5, pose: 'gk'}, {t: C + 1.3, pose: 'hips', look: [0.5, 0]}, ...exA, {t: C + 1.3, expr: 'determined'}],
			});
			aim = {aj: 'kneeL', target: (B) => {
				const h = actorJoint(B, 'head', C);
				const ch = actorJoint(B, 'chest', C);
				return [(h[0] + ch[0]) / 2 - 30, (h[1] + ch[1]) / 2];
			}};
			ball = (A, B) => {
				const p0 = actorJoint(B, 'pelvis', 0)[0] - 95;
				const p1 = actorJoint(B, 'pelvis', C - 0.3)[0] - 95;
				return [
					{t: 0, x: p0, y: FLOOR - BALL},
					{t: C - 0.3, x: p1, y: FLOOR - BALL, ease: 'linear'},
					{t: C + 0.5, x: p1 - 620, y: FLOOR - BALL, ease: 'out'},
				];
			};
			focus = (A) => [{actor: idA, joint: frontKnee(A, C)}, {actor: idB, joint: 'head'}];
			break;
		}
		case 'aerial':
		case 'handball': {
			// both leave the ground for a looping ball; handball: A's raised fist meets it and it flies past B
			const up = C - 0.4;
			const late = k === 'handball' ? 0.3 : 0;
			mkB = () => ({
				...base(o.b, idB, -1),
				moves: [...run(Bc + 420, Bc, up + late, 420), {t: C + 0.45, x: Bc - 30, ease: 'out'}],
				acts: [
					{t: 0, pose: 'run', look: [0.4, -0.8]},
					{t: up + late, pose: 'leapReach', look: [-0.3, -1]},
					{t: C + 0.45, pose: k === 'handball' ? 'handsOnHead' : 'gk', look: [0.6, -0.4]},
					...exB,
					...(k === 'aerial' ? [{t: C, expr: 'determined' as const}, {t: C + 0.7, expr: 'focused' as const}] : [{t: C + 0.5, expr: 'angry' as const}]),
				],
			});
			mkA = (X) => ({
				...base(o.a, idA, 1),
				moves: [...run(X - 480, X - 40, up, 480), {t: C + 0.45, x: X + 30, ease: 'out'}],
				acts: [
					{t: 0, pose: 'run', look: [-0.2, -0.8]},
					{t: up, pose: k === 'handball' ? 'leapFist' : 'leapArm', look: [0.3, -1]},
					{t: C + 0.5, pose: k === 'handball' ? 'fistPump' : 'idle', look: [0.6, -0.3]},
					...exA,
					...(k === 'aerial' ? [{t: C, expr: 'focused' as const}] : [{t: C + 0.5, expr: 'joy' as const}]),
				],
			});
			// A's raised hand sits just left of B's reach: solve X so A's fist is 60 px left of B's hands' centre
			aim = {aj: 'handR', target: (B) => {
				const l = actorJoint(B, 'handL', C);
				const r = actorJoint(B, 'handR', C);
				return [Math.min(l[0], r[0]) - 80, (l[1] + r[1]) / 2];
			}};
			ball = (A, B) => {
				const f = actorJoint(A, 'handR', C);
				const top: [number, number] =
					k === 'handball'
						? [f[0] + 4, f[1] - BALL - 16]
						: (() => {
								const h = actorJoint(B, 'handL', C);
								return [(f[0] + h[0]) / 2, (f[1] + h[1]) / 2 - BALL - 10];
							})();
				return [
					{t: 0, x: top[0] - 1500, y: top[1] - 700},
					{t: Math.max(0.01, C - 1.2), x: top[0] - 1500, y: top[1] - 700},
					{t: C, x: top[0], y: top[1], ease: 'linear', arc: 260},
					// handball: the fist pushes it on for a beat (the freeze reads fist + ball), then it loops over B's reach
					...(k === 'handball'
						? [
								{t: C + 0.14, x: top[0] + 26, y: top[1] - 14, ease: 'out' as const},
								{t: C + 0.6, x: top[0] + 820, y: top[1] + 160, ease: 'linear' as const, arc: 150},
							]
						: [{t: C + 0.7, x: top[0] + 620, y: top[1] + 420, ease: 'linear' as const, arc: 120}]),
				];
			};
			focus = () => (k === 'handball' ? [{actor: idA, joint: 'handR'}] : [{actor: idA, joint: 'handR'}, {actor: idB, joint: 'handL'}]);
			break;
		}
		case 'headbutt': {
			// B (taunting) stands; A walks into him and drives his head into B's chest; B goes down flat
			mkB = () => ({
				...base(o.b, idB, -1),
				moves: [{t: C, x: Bc}, {t: C + 0.3, x: Bc + 140, ease: 'out'}, {t: C + 0.7, x: Bc + 190, ease: 'out'}],
				acts: [
					{t: 0, pose: 'angryTalk', expr: 'sly', turn: -0.55},
					{t: C, pose: 'armsOut', expr: 'shock', turn: -0.2},
					{t: C + 0.22, pose: 'fallBack'},
					{t: C + 0.8, expr: 'scared'},
				],
				talk: [[0, Math.max(0, C - 0.6)]],
			});
			const tb = Math.max(0.05, C - 0.32);
			mkA = (X) => ({
				...base(o.a, idA, 1, 18),
				moves: [...run(X - 300, X - 40, tb, 300), {t: C, x: X, ease: 'linear'}, {t: C + 0.5, x: X + 30, ease: 'out'}],
				acts: [
					{t: 0, pose: 'walk', expr: 'focused'},
					{t: tb, pose: 'headbutt', expr: 'furious'},
					{t: C + 0.7, pose: 'defiant', expr: 'angry', look: [0.5, 0.2]},
				],
			});
			aim = {aj: 'head', target: (B) => {
				const ch = actorJoint(B, 'chest', C);
				return [ch[0] - 75, ch[1]];
			}};
			ball = undefined;
			focus = () => [{actor: idA, joint: 'head', dx: 60}];
			break;
		}
		case 'highKick':
		default: {
			// B waits to chest a dropping ball; A arrives late, studs-up boot into B's chest
			mkB = () => ({
				...base(o.b, idB, -1),
				moves: [...run(Bc + 160, Bc, C - 0.3, 160), {t: C, x: Bc}, {t: C + 0.35, x: Bc + 170, ease: 'out'}, {t: C + 0.8, x: Bc + 210, ease: 'out'}],
				acts: [
					{t: 0, pose: 'walk', look: [0, -0.9]},
					{t: C - 0.3, pose: 'armsOut', look: [0, -0.7]},
					{t: C + 0.02, pose: 'fallBack'},
					...exB,
				],
			});
			const tk = Math.max(0.05, C - 0.32);
			mkA = (X) => ({
				...base(o.a, idA, 1, 18),
				moves: [...run(X - 650, X - 120, tk, 520), {t: C, x: X, ease: 'linear'}, {t: C + 0.5, x: X + 60, ease: 'out'}],
				acts: [{t: 0, pose: 'run'}, {t: tk, pose: 'highKick'}, {t: C + 0.75, pose: 'idle', look: [0.6, 0.3]}, ...exA, {t: C + 0.9, expr: 'worried'}],
			});
			aim = {aj: 'footR', target: (B) => actorJoint(B, 'chest', C)};
			ball = (A, B) => {
				const ch = actorJoint(B, 'chest', C);
				return [
					{t: 0, x: ch[0] + 40, y: ch[1] - 1400},
					{t: Math.max(0.01, C - 1.0), x: ch[0] + 40, y: ch[1] - 1400},
					{t: C - 0.02, x: ch[0] - 10, y: ch[1] - 70, ease: 'in'},
					{t: C + 0.45, x: ch[0] - 160, y: FLOOR - BALL, ease: 'in'},
					{t: C + 1.1, x: ch[0] - 420, y: FLOOR - BALL, ease: 'out', arc: 50},
				];
			};
			focus = () => [{actor: idA, joint: 'footR'}];
			break;
		}
	}

	// solve A's contact x so the chosen joint lands on the target
	const B = mkB(0);
	let X = cx - 120;
	if (aim) {
		const tgt = aim.target(B);
		const a0 = mkA(0);
		const j0 = actorJoint(a0, aim.aj === 'frontFoot' ? frontFoot(a0, C) : aim.aj, C);
		X = tgt[0] - j0[0];
		// shift so the pair is centred on the stage
	}
	const A = mkA(X);
	const mid = (A2: ActorSpec, B2: ActorSpec) => (actorJoint(A2, 'pelvis', C)[0] + actorJoint(B2, 'pelvis', C)[0]) / 2;
	const shift = cx - mid(A, B);
	const sh = (a: ActorSpec): ActorSpec => ({...a, x: a.x + shift, moves: a.moves?.map((m) => ({...m, ...(m.x !== undefined ? {x: m.x + shift} : {})}))});
	const A2 = sh(A);
	const B2 = sh(B);
	const ballPath = ball?.(A2, B2);

	// camera: centred on the pair, push in to the contact, settle on the aftermath (B on the floor)
	const air = !ground || k === 'charge';
	const y0 = air ? 1120 : 1220;
	const camX = (t: number) => {
		const xa = actorJoint(A2, 'pelvis', t)[0];
		const xb = actorJoint(B2, 'pelvis', t)[0];
		return Math.max(cx - 260, Math.min(cx + 260, (xa + xb) / 2));
	};
	const tEnd = W(D);
	const camera = [
		{t: 0, x: camX(0), y: y0, zoom: 1.12},
		{t: C, x: camX(C), y: y0 - 10, zoom: 1.34, ease: 'in' as const},
		{t: Math.min(tEnd, C + 0.7), x: camX(Math.min(tEnd, C + 0.7)), y: y0 + (air ? 20 : 70), zoom: 1.28, ease: 'out' as const},
		{t: Math.max(tEnd, C + 0.8), x: camX(Math.min(tEnd, C + 0.7)), y: y0 + (air ? 25 : 80), zoom: 1.32},
	];
	const fA = o.freezeAt !== undefined ? W(o.freezeAt) : undefined;
	const head = k === 'headbutt' || k === 'aerial' || k === 'handball';
	return {
		dur: D,
		set: {type: 'stadium', area: 'box', time: o.time ?? 'night', crowd: o.crowdColors, hype: 0.5, blur: 3, ...(o.board ? {board: o.board, boardColor: o.boardColor} : {})},
		actors: [B2, A2],
		props: ballPath ? [{type: 'ball', size: BALL, trail: true, path: ballPath}] : [],
		camera,
		shake: [{t: C, amt: k === 'aerial' ? 0.4 : 1.2}],
		// contact: the warm impact blink only; freeze: a short cold-blue blink (no white flashes, see docs/var-edit.md §6)
		fx: [{type: 'impact', t: C}, ...(fA !== undefined ? [{type: 'flash' as const, t: fA, dur: 0.08, color: '#9fd8ff'}] : [])],
		cues: [
			{t: c, id: head ? 'header' : 'kick', gain: -3},
			{t: c + 0.25, id: k === 'aerial' ? 'crowd_swell' : 'crowd_despair', gain: -9},
			...(o.freezeAt !== undefined ? [{t: o.freezeAt, id: 'shutter' as const, gain: -4}] : []),
		],
		...(warp ? {warp} : {}),
		...(fA !== undefined ? {freezeAt: fA} : {}),
		twos: !o.slowmo,
		focus: focus(A2, B2),
		crop: {cx: 540, cy: 960, w: 2560},
		transition: 'cut',
		say: o.say,
		...o.patch,
	};
};

/**
 * varMonitor `pushIn`: the camera's usual move until `from`, then a push that ends with the screen filling the 16:9
 * window (match-cut into a full-frame replay on the next shot). The 16:9 window is cut out around stage
 * (540, 960) at width 2560, so the camera centre is offset to put the screen centre (mx, my) in the middle of the
 * window, same compensation as freezeCam in Scene.tsx.
 */
const monitorPushIn = (from: number, D: number, mx: number, my: number) => {
	const f = Math.max(0.05, Math.min(from, D - 0.3));
	const base = [
		{t: 0, x: 520, y: 1230, zoom: 1.5},
		{t: D * 0.6, x: mx - 110, y: my - 70, zoom: 1.95, ease: 'inOut' as const},
	];
	// camera at `from` on the usual path (same inOut curve as sampleTrack), held as the start of the push
	const k = Math.min(1, f / (D * 0.6));
	const e = ease('inOut', k);
	const hold = f < D * 0.6 ? {t: f, x: 520 + (mx - 110 - 520) * e, y: 1230 + (my - 70 - 1230) * e, zoom: 1.5 + 0.45 * e} : {t: f, x: mx - 110, y: my - 70, zoom: 1.95};
	// screen 480×260 at (mx, my) must cover the 2560×1440 window: zoom = max(2560/480, 1440/260) ≈ 5.54 (+1 % margin).
	// The window (crop cx 540, cy 960) is centred on the stage centre, so the camera simply centres on the screen.
	const Z = 5.6;
	// arrive 0.12 s before the cut and hold, so the last frames are the full screen (the match cut)
	const end = Math.max(f + 0.3, D - 0.12);
	return [...base.filter((c) => c.t < f), hold, {t: end, x: mx, y: my, zoom: Z, ease: 'in' as const}, {t: D + 0.01, x: mx, y: my, zoom: Z, ease: 'linear' as const}];
};

/**
 * 18. Referee at a pitchside VAR monitor; the incident (`inner`, any shot) replays on the screen through the
 * nested ShotView (desaturated, REPLAY tag). Camera starts wide on referee + monitor and eases onto the screen
 * by 60 % of the shot. The VAR banner/verdict is NOT built in: add {type: 'var'} ui where the line speaks it.
 */
export const varMonitor = (o: Base & {ref?: string; inner: Shot; time?: 'day' | 'dusk' | 'night'; crowdColors?: string[]; dur: number; pushIn?: {from: number}}): Shot => {
	const ref = o.ref ?? 'referee';
	const D = o.dur;
	const inner: Shot = {
		...o.inner,
		dur: Math.max(o.inner.dur, D),
		filter: 'saturate(0.2) contrast(1.15)',
		ui: [...(o.inner.ui ?? []).filter((u) => u.type !== 'title' && u.type !== 'var'), {type: 'replay', t: 0, label: 'VAR'}],
		crop: o.inner.crop ?? {cx: 540, cy: 960, w: 2560},
		transition: 'cut',
		say: undefined,
	};
	const mx = 760;
	const my = 1160;
	return {
		dur: D,
		set: {type: 'stadium', time: o.time ?? 'night', crowd: o.crowdColors, hype: 0.3, blur: 4},
		actors: [
			{
				id: 'referee',
				who: ref,
				kit: 'ref',
				x: 300,
				scale: 1.5,
				facing: 1,
				moves: [{t: 0, x: 170}, {t: Math.min(0.6, D * 0.25), x: 300, ease: 'out'}],
				acts: [
					{t: 0, pose: 'walk', expr: 'focused', turn: -0.45},
					{t: Math.min(0.6, D * 0.25), pose: 'earpiece', expr: 'focused', look: [0.8, -0.1], turn: 0.6},
					// with pushIn the camera ends inside the screen: no late point (the hand would cross the screen)
					...(o.pushIn ? [] : [{t: D * 0.7, pose: 'point' as const, expr: 'determined' as const, look: [0.6, 0] as [number, number], turn: 0.5}]),
				],
			},
		],
		props: [{type: 'monitor', x: mx, y: my, floor: FLOOR, inner}],
		camera: o.pushIn ? monitorPushIn(o.pushIn.from, D, mx, my) : [
			{t: 0, x: 520, y: 1230, zoom: 1.5},
			// ease onto the screen but keep the referee's head in the 16:9 window
			{t: D * 0.6, x: mx - 110, y: my - 70, zoom: 1.95, ease: 'inOut'},
			{t: D, x: mx - 100, y: my - 70, zoom: 2.02, ease: 'linear'},
		],
		handheld: 0.4,
		cues: [
			{t: 0, id: 'whoosh', gain: -12},
			...Array.from({length: Math.max(0, Math.ceil(D) - 1)}, (_, i) => ({t: i + 0.5, id: 'tick' as const, gain: -15})).filter((c) => !o.pushIn || c.t < o.pushIn.from),
			...(o.pushIn ? [{t: Math.min(D - 0.1, o.pushIn.from + 0.5), id: 'whoosh' as const, gain: -10}] : []),
		],
		crop: {cx: 540, cy: 960, w: 2560},
		transition: 'cut',
		say: o.say,
		...o.patch,
	};
};

type ReplayFreezeOpts = {
	/** the wrapped shot's own time (its seconds at normal playback) where the picture stops */
	freezeAt: number;
	ring?: 'ball' | 'contact' | {x: number; y: number; r: number};
	/** yellow dimension line; `at` = real seconds of this shot (default: 0.6 s after the freeze) */
	measure?: {from: 'ball' | [number, number]; to: 'goalLine' | [number, number]; label: string; at?: number};
	label?: string;
	speed?: number;
	/** camera push toward the ring after the freeze (default 1.3) */
	zoomTo?: number;
	dur: number;
};

/**
 * 19. Replay that freezes on the detail: replay(s) at `speed`, the picture stops at `freezeAt` (white flash,
 * shutter), the camera pushes toward a white ring on the ball / the contact point (duel's focus: boot on
 * ankle, knee on head, the fist for a handball), with an optional measuring line + label. Light desaturated look.
 * Call as replayFreeze(shot, opts) or replayFreeze({shot, ...opts}).
 */
export function replayFreeze(s: Shot, o: ReplayFreezeOpts): Shot;
export function replayFreeze(o: ReplayFreezeOpts & {shot: Shot}): Shot;
export function replayFreeze(a: Shot | (ReplayFreezeOpts & {shot: Shot}), b?: ReplayFreezeOpts): Shot {
	const [s, o] = b ? [a as Shot, b] : [(a as ReplayFreezeOpts & {shot: Shot}).shot, a as ReplayFreezeOpts];
	const k = o.speed ?? 0.5;
	const r = replay(s, {speed: k, label: o.label});
	// freeze: inner seconds -> animation time (speed + slow-mo warp of the inner shot) and -> real seconds here
	const fA = warpTime(s.warp, o.freezeAt * (s.speed ?? 1));
	const fR = unwarpTime(s.warp, fA) / ((s.speed ?? 1) * k);
	const ballP = (s.props ?? []).find((p) => p.type === 'ball');
	const ballR = ballP && ballP.type === 'ball' ? ballAt(ballP, fA).r : 30;
	const ringAt: MarkPt[] | undefined =
		o.ring === undefined
			? undefined
			: o.ring === 'ball'
				? [{ball: true}]
				: o.ring === 'contact'
					? (s.focus ?? (s.actors && s.actors.length > 1 ? [{actor: s.actors[0].id ?? String(s.actors[0].who), joint: 'chest' as const}, {actor: s.actors[1].id ?? String(s.actors[1].who), joint: 'chest' as const}] : [{ball: true}]))
					: [[o.ring.x, o.ring.y]];
	const ringR = o.ring === 'ball' ? Math.max(58, ballR * 2.1) : typeof o.ring === 'object' ? o.ring.r : 105;
	const marks: MarkSpec[] = [
		...(ringAt ? [{type: 'ring' as const, at: ringAt, t: fR + 0.05, r: ringR}] : []),
		...(o.measure
			? [
					{
						type: 'measure' as const,
						from: o.measure.from === 'ball' ? ({ball: true} as const) : o.measure.from,
						...(o.measure.to === 'goalLine' ? {toY: GOAL_LINE_Y} : {to: o.measure.to}),
						label: o.measure.label,
						t: o.measure.at ?? fR + 0.6,
					},
				]
			: []),
	];
	// a contact ring on the feet (trip / slide) would put the faces out of the top of the window when the push
	// centres it: aim the push between the contact and the players' heads instead
	const pushAt = (() => {
		if (o.ring !== 'contact' || !ringAt || !s.actors || s.actors.length < 2) return {};
		const [px, py] = markPoint(s, ringAt, fA);
		const hs = s.actors.slice(0, 2).map((a) => actorJoint(a, 'head', fA));
		const hy = (hs[0][1] + hs[1][1]) / 2;
		return py - hy > 200 ? {x: px, y: py + (hy - py) * 0.45} : {};
	})();
	return {
		...r,
		dur: o.dur,
		freezeAt: fA,
		freezeCam: {t: fR, zoom: o.zoomTo ?? 1.3, dur: 0.7, ...pushAt},
		marks,
		filter: 'saturate(0.45) contrast(1.12) brightness(1.04)',
		fx: [...(r.fx ?? []), {type: 'flash', t: fA, dur: 0.08, color: '#9fd8ff'}],
		cues: [...(r.cues ?? []).filter((q) => q.t < fR), {t: fR, id: 'shutter', gain: -4}],
	};
}
