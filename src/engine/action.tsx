/** Physical football for the 2D scenes: a shot with run-up, contact, flight, net and a keeper who dives at it; moods for groups. */
import React from 'react';
import {random} from 'remotion';
import {ActorView} from './Scene';
import type {Act, ActorSpec, Move} from './types';
import type {Light} from '../rig/types';
import {Erase, Football, GoalNet, Grass, Stand} from './stage';
import {clamp, ease, lerp} from './util';

/** the boot reaches the ball this long after the shoot pose began (a touch before full extension) */
const CONTACT = 0.335;
const A: React.FC<{a: ActorSpec; t: number; light: Light}> = ({a, t, light}) => <ActorView a={a} t={t} W={1080} H={1920} floor={1640} words={[]} light={light} twos />;

/** celebrations and other moods as act lists: nobody holds one pose for long, nobody does what his neighbour does */
const SETS = {
	joy: [['pump', 'shout'], ['plane', 'joy'], ['clapOver', 'joy'], ['roar', 'shout'], ['twirl', 'joy'], ['jump', 'joy'], ['chestBeat', 'shout'], ['pointSky', 'joy'], ['armsOut', 'grin']],
	tense: [['hips', 'worried'], ['clap', 'determined'], ['nerves', 'worried'], ['calm', 'confused'], ['wipe', 'worried'], ['protest', 'confused'], ['kneesRest', 'worried'], ['crossed', 'neutral']],
	gloom: [['handsOnHead', 'shock'], ['kneesRest', 'sad'], ['wipe', 'dread'], ['kickTurf', 'angry'], ['slump', 'cry'], ['facepalm', 'dread'], ['hips', 'dread']],
	proud: [['crossed', 'smug'], ['clap', 'determined'], ['chestBeat', 'determined'], ['hips', 'smug'], ['calm', 'smug']],
} as const;
export type Mood = keyof typeof SETS;
export const mood = (m: Mood, seed: number, t0: number, t1 = t0 + 12, every = 1.2): Act[] => {
	const S = SETS[m];
	const out: Act[] = [];
	let t = t0 + (seed % 4) * 0.13;
	let k = seed * 2;
	while (t < t1) {
		const [pose, expr] = S[k % S.length];
		out.push({t, pose, expr} as Act);
		t += every * (0.8 + 0.5 * random(`md${seed}${k}`));
		k += 1;
	}
	return out;
};
/** nobody is nailed to his spot: a few steps to one side, a pause, a few steps back (the engine makes him walk there) */
export const stroll = (seed: number, x: number, y: number, scale: number, t0: number, t1: number, amp = 95): Move[] => {
	const out: Move[] = [{t: t0, x, y, scale}];
	let t = t0 + 0.3 + 0.9 * random(`st${seed}`);
	let k = seed;
	let at = 0;
	while (t < t1) {
		const to = at > 0.3 ? -(0.2 + 0.6 * random(`sx${seed}${k}`)) : at < -0.3 ? 0.2 + 0.6 * random(`sx${seed}${k}`) : (k % 2 ? 1 : -1) * (0.6 + 0.4 * random(`sx${seed}${k}`));
		const d = 0.55 + (Math.abs(to - at) * amp) / (scale * 330);
		out.push({t, x: x + at * amp, y, scale}, {t: t + d, x: x + to * amp, y, scale, ease: 'inOut'});
		at = to;
		t += d + 1 + 1.5 * random(`sp${seed}${k}`);
		k++;
	}
	return out;
};

export type GoalShotProps = {
	T: number;
	/** second at which the boot (or head) meets the ball */
	t0: number;
	/** second at which this shot appears on screen */
	from: number;
	who: string; kit: string; number: number;
	/** where he hits it: ground x (mirrored for dir -1), y, scale */
	x?: number; y?: number; s?: number;
	dir?: 1 | -1;
	header?: boolean;
	/** target in the goal, -1..1 across and 0..1 up */
	at?: [number, number];
	keeper: {who: string; kit: string; number?: number; s?: number};
	/** goal centre on screen for dir 1 */
	gx?: number; gy?: number; gw?: number; gh?: number;
	/** acts after the goal (times are absolute) */
	after?: Act[];
	runOff?: number;
	colors: string[]; bg?: string; dim?: number; grass?: string; board?: string; standY?: number; pitchY?: number;
	light: Light;
	flight?: number;
	silhouette?: ActorSpec['silhouette'];
	children?: React.ReactNode;
	/** the crowd belongs to the scorer (default) or to the keeper */
	home?: boolean;
	zoom?: number;
	/** hide the scorer (he is drawn by the caller, for example being erased) */
	noScorer?: boolean;
	/** second at which the scorer (and the ball) are rubbed out */
	erase?: number;
	/** he waits in this pose until `from` */
	wait?: Act['pose'];
	/** run-up speed, px per second */
	pace?: number;
	/** white flash when the net shakes (off for quick series) */
	flash?: boolean;
};
export const GoalShot: React.FC<GoalShotProps> = (p) => {
	const {T, t0, from, who, kit, number, x = 560, dir = 1, header, y = header ? 905 : 892, s = header ? 0.95 : 1, at = [0.8, 0.45], keeper, gx = 1300, gy = 700, gw = 740, gh = 370, after = [], runOff = 90, colors, bg, dim = 0.3, grass, board, standY = 205, pitchY = 580, light, flight = 0.26, silhouette, children, home = true, zoom = 1, noScorer, erase = 1e9, wait, flash = true, pace = 760} = p;
	const mx = (v: number) => (dir > 0 ? v : 1920 - v);
	const f = clamp((T - t0) / flight);
	const hit = t0 + flight;
	const X = mx(x);
	const cx = X + dir * (header ? 84 : 112) * s; // ball at contact
	const cy = header ? y - 572 * s : y - 30 * s;
	const tx = mx(gx) + dir * at[0] * (gw / 2 - 40);
	const ty = gy - 34 - at[1] * (gh - 66);
	// before contact the ball rolls ahead of him / drops in from the wing; after it, flight, net, bounce
	let bx = cx;
	let by = cy;
	let br = 42 * s * 0.92;
	const near = br;
	const far = 42 * 0.6 * (gh / 370);
	if (T < t0) {
		const d = t0 - T;
		if (header) { bx = cx - dir * 860 * d; by = cy - (d < 0.38 ? 720 * d - 940 * d * d : 138 + 60 * (d - 0.38)); } else if (!wait) bx = cx - dir * 150 * d;
	} else if (f < 1) {
		bx = lerp(cx, tx, f);
		by = lerp(cy, ty, f) - Math.sin(f * Math.PI) * (header ? 0 : 46);
		br = lerp(near, far, f);
	} else {
		const d = T - hit;
		const fall = gy - 22 - ty;
		const td = Math.sqrt(Math.max(0.01, fall) / 900) + 0.1;
		bx = tx + dir * 10 * Math.min(1, d * 6) - dir * 26 * clamp(d - td);
		by = d < 0.1 ? ty : d < td ? ty + fall * Math.pow((d - 0.1) / (td - 0.1), 2) : gy - 22 - Math.abs(Math.sin((d - td) * 9)) * 60 * Math.exp(-(d - td) * 4);
		br = far;
	}
	const run = Math.max(0.5, Math.min(1.1, t0 - from));
	const xs = X - dir * pace * run;
	// camera: follows the run a little, kicks forward with the shot, jolts on the net
	const pan = lerp(-46, 34, ease('inOut', clamp((T - from) / Math.max(0.2, hit - from)))) * dir;
	const punch = 1.05 * zoom + 0.05 * ease('out', clamp((T - t0 + 0.04) / 0.2)) + Math.max(0, T - hit) * 0.02;
	const j = T > hit ? Math.exp(-(T - hit) * 8) * 20 : 0;
	const jx = Math.sin(T * 97) * j;
	const jy = Math.cos(T * 113) * j;
	const kd = Math.sign((tx - mx(gx)) || 1);
	const ks = keeper.s ?? 0.56 * (gh / 370);
	const kx = mx(gx) - kd * 120 * (gw / 740); // wrong-footed: he starts from the far side and stays short
	const goal = T > hit + 0.05;
	const acts: Act[] = header
		? [{t: from - 2, pose: wait ?? 'run', expr: 'determined'}, {t: wait ? from : from - 1.9, pose: 'run', expr: 'determined', turn: 0}, {t: t0 - 0.34, pose: 'header', expr: 'determined', turn: 0}, {t: t0 + 0.06, expr: 'shout'}, ...after]
		: [{t: from - 2, pose: wait ?? 'run', expr: 'determined'}, {t: wait ? from : from - 1.9, pose: 'run', expr: 'determined', turn: 0}, {t: t0 - CONTACT, pose: 'shoot', expr: 'determined', turn: 0, snap: t0 - CONTACT < from}, {t: t0 + 0.05, expr: 'shout'}, ...after];
	const scorer = (
		<A a={{who, kit, number, x: X, y, scale: s, facing: dir, silhouette, moves: [{t: from - 0.02, x: Math.abs(xs - X) > 40 ? xs : X, y, scale: s}, ...(!header && t0 - CONTACT > from + 0.05 ? [{t: t0 - CONTACT, x: X - dir * pace * 0.17, y, scale: s, ease: 'linear' as const}] : []), {t: t0 - 0.08, x: X, y, scale: s, ease: header ? 'linear' : 'out'}, {t: t0 + 0.5, x: X + dir * runOff, y, scale: s, ease: 'out'}], acts}} t={T} light={light} />
	);
	const q = T - t0;
	return (
		<g transform={`translate(${960 + jx},${540 + jy}) scale(${punch}) translate(-960,-540)`}>
			<g transform={`translate(${-pan * 0.4},0)`}><Stand T={T} colors={colors} y={standY} bg={bg} dim={dim} hop={goal && T < erase + 0.35 ? (home ? 2.7 : 0.4) : T > erase ? 0.35 : 0.9} since={hit + 0.05} /></g>
			<g transform={`translate(${-pan},0)`}>
				<Grass y={pitchY} c={grass} T={T} lines="box" gx={mx(gx)} gy={gy} gw={gw} board={board} />
				<GoalNet x={mx(gx)} y={gy} w={gw} h={gh} bulge={T > hit ? Math.exp(-(T - hit) * 5) * Math.cos((T - hit) * 13) * 1.5 : 0} bx={tx - mx(gx)} by={ty - gy} />
				{f >= 1 && <Erase id="gsb" T={T} t0={erase + 0.35} d={0.35} r={[bx - 70, by - 70, 140, 140]}><g transform={`translate(${bx},${by})`}><Football r={br} rot={T < hit + 0.6 ? T * 420 : (hit + 0.6) * 420} /></g></Erase>}
				<A a={{who: keeper.who, kit: keeper.kit, number: keeper.number ?? 1, x: kx, y: gy + 14, scale: ks, moves: [{t: t0 - 0.03, x: kx, y: gy + 14, scale: ks}, {t: t0 + 0.42, x: lerp(kx, tx, 0.1), y: gy + 14, scale: ks, ease: 'out'}], acts: [{t: from - 2, pose: 'gk', expr: 'focused'}, {t: from - 1.9, pose: 'gk', expr: 'focused'}, {t: t0 - 0.09, pose: kd > 0 ? 'diveR' : 'diveL', expr: 'shock'}, {t: hit + 0.9, expr: 'dread'}]}} t={T} light={light} />
				{!header && <ellipse cx={bx} cy={f > 0 && f < 1 ? lerp(y, gy + 20, f) : y - 4} rx={br * 1.1} ry={br * 0.28} fill="#04110a" opacity={f < 1 ? 0.32 : 0} />}
				{!noScorer && <Erase id="gss" T={T} t0={erase} d={0.55} r={[X + dir * runOff - 260 * s, y - 680 * s, 520 * s, 700 * s]}>{scorer}</Erase>}
				{children}
				{f < 1 && <g>{f > 0 && [0.05, 0.1, 0.15, 0.2, 0.25].map((d, i) => { const g = clamp(f - d); return g <= 0 ? null : <circle key={i} cx={lerp(cx, tx, g)} cy={lerp(cy, ty, g) - Math.sin(g * Math.PI) * (header ? 0 : 46)} r={lerp(near, far, g) * (0.9 - i * 0.14)} fill="#fff" opacity={0.3 - i * 0.05} />; })}<g transform={`translate(${bx},${by})`}><Football r={br} rot={T * (f > 0 ? 1300 : 260) * dir} /></g></g>}
				{/* contact: ring, turf */}
				{q > -0.01 && q < 0.34 && <g>{q < 0.13 && <g transform={`translate(${cx},${cy}) scale(${0.5 + q * 9})`} opacity={1 - q / 0.13}>{new Array(8).fill(0).map((_, i) => <path key={i} d="M0,-38 L5,-66 L0,-82 L-5,-66Z" fill="#fff6c8" transform={`rotate(${i * 45 + 20})`} />)}</g>}{!header && new Array(12).fill(0).map((_, i) => { const vx = dir * (120 + 380 * random(`tv${i}`)); const vy = -260 - 420 * random(`tw${i}`); return <path key={i} d="M-7,4 L0,-12 L7,4Z" fill={i % 3 ? '#2f7a34' : '#6b4a2a'} transform={`translate(${cx + vx * q},${y - 8 + vy * q + 1900 * q * q}) rotate(${q * 900 + i * 40}) scale(${s})`} opacity={1 - q / 0.36} />; })}</g>}
			</g>
			{flash && T > hit && T < hit + 0.1 && <rect x={-400} y={-400} width={2800} height={1900} fill="#fff" opacity={0.35 * (1 - (T - hit) / 0.1)} />}
		</g>
	);
};
