/** Vertical (9:16) stage kit for the Shorts: night stadium, rays, camera punches, odometer, plates. Pictures are built in 1080x1920. */
import React from 'react';
import {Grass, GoalNet, Rays as WideRays, Stand, Football} from '../engine/stage';
import {STYLE} from '../engine/style';
import {clamp, lerp} from '../engine/util';
import type {ActorSpec} from '../engine/types';
import {Actor, Txt, inside, pop, seg} from './kit';

/* supporters of these stadiums, found by tools/world/crowd.py:
<Stand colors={['#ffde00', '#1f3a93', '#ffffff', '#ffde00']} /> <Stand colors={['#f7b5cd', '#1c1d24', '#ffffff', '#f7b5cd']} />
<Stand colors={['#c1272d', '#0b6b3a', '#c1272d', '#ffffff']} /> <Stand colors={['#ffffff', '#d8202f', '#ffffff', '#12275a']} />
<Stand colors={['#c60b1e', '#ffc400', '#c60b1e', '#ffc400']} /> <Stand colors={['#8fd0ff', '#ffffff', '#8fd0ff', '#ffd23f']} /> */
export const CR = {nassr: ['#ffde00', '#1f3a93', '#ffffff', '#ffde00'], miami: ['#f7b5cd', '#1c1d24', '#ffffff', '#f7b5cd'], morocco: ['#c1272d', '#0b6b3a', '#c1272d', '#ffffff'], england: ['#ffffff', '#d8202f', '#ffffff', '#12275a'], spain: ['#c60b1e', '#ffc400', '#c60b1e', '#ffc400'], argentina: ['#8fd0ff', '#ffffff', '#8fd0ff', '#ffd23f'], real: ['#ffffff', '#f1f1f7', '#d5d9e8', '#6a4ca0'], barca: ['#a50044', '#004d98', '#edbb00']};
export const INK = STYLE.outline;
export const F = STYLE.titleFont;
export const DAY = {dir: [-0.55, -0.6, 0.6] as [number, number, number], rim: '#fff0c8', rimAlpha: 0.8, shadow: '#2a1530', shadowAlpha: 0.26, cast: {dx: 0.4, dy: 0.12, a: 0.24}};
export const NIGHT = {dir: [-0.5, -0.65, 0.6] as [number, number, number], rim: '#f2f8ff', rimAlpha: 0.95, shadow: '#141338', shadowAlpha: 0.38, rim2: '#7fb6ff', cast: {dx: 0.5, dy: 0.13, a: 0.34}};
export const P: React.FC<{T: number; a: ActorSpec; l?: typeof NIGHT | typeof DAY}> = ({T, a, l = NIGHT}) => <Actor a={a} t={T} light={l} />;

/** the 1920-wide painted sets, shown through a 1080-wide window: k = zoom, oy = where their y = 0 lands, cx = which x is in the middle */
export const Wide: React.FC<React.PropsWithChildren<{k?: number; oy?: number; cx?: number}>> = ({k = 1.55, oy = 60, cx = 960, children}) => <g transform={`translate(540,${oy}) scale(${k}) translate(${-cx},0)`}>{children}</g>;
export const Stadium: React.FC<{T: number; colors: string[]; bg?: string; hop?: number; since?: number; calm?: number; k?: number; oy?: number; cx?: number; lines?: 'mid' | 'box' | 'none'; gx?: number; gy?: number; gw?: number; board?: string; grass?: string; dim?: number}> = ({T, colors, bg = '#152454', hop = 1, since, calm, k, oy, cx, lines = 'mid', gx, gy, gw, board, grass, dim = 0.3}) => (
	<Wide k={k} oy={oy} cx={cx}><Stand T={T} colors={colors} y={205} bg={bg} hop={hop} since={since} calm={calm} dim={dim} /><Grass y={580} T={T} lines={lines} gx={gx} gy={gy} gw={gw} board={board} c={grass} /></Wide>
);
export const VRays: React.FC<{T: number; c: string; y?: number; spin?: number; floor?: number}> = ({T, c, y = 760, spin = 8, floor = 1900}) => <g transform="translate(540,0) scale(1.9) translate(-960,0)"><WideRays T={T} c={c} x={960} y={y / 1.9} spin={spin} floor={floor / 1.9} /></g>;

/** whole-picture camera: zoom about a point, kicks on hits */
export const Cam: React.FC<React.PropsWithChildren<{T: number; x?: number; y?: number; z?: number; r?: number; hits?: [number, number][]}>> = ({T, x = 540, y = 960, z = 1, r = 0, hits = [], children}) => {
	let sx = 0;
	let sy = 0;
	let kz = 0;
	for (const [t0, a] of hits) if (inside(T, t0, t0 + 0.5)) {
		const d = a * Math.pow(1 - (T - t0) / 0.5, 2);
		sx += Math.sin(T * 97) * d;
		sy += Math.cos(T * 113) * d;
		kz += d * 0.0022;
	}
	return <g transform={`translate(${540 + sx},${960 + sy}) rotate(${r}) scale(${z * (1 + kz)}) translate(${-x},${-y})`}>{children}</g>;
};
export const Flash: React.FC<{T: number; at: number[]; d?: number; a?: number; c?: string}> = ({T, at, d = 0.12, a = 0.65, c = '#fff'}) => <>{at.map((t0) => inside(T, t0, t0 + d) && <rect key={t0} width={1080} height={1920} fill={c} opacity={a * (1 - (T - t0) / d)} />)}</>;

/** mechanical counter: digits roll to the value; keys = [second, value] */
export const Odo: React.FC<{T: number; keys: [number, number][]; x: number; y: number; s?: number; n?: number; comma?: boolean; c?: string; ink?: string; label?: string; d?: number}> = ({T, keys, x, y, s = 1, n = 3, comma = false, c = '#0b1022', ink = '#ffd23f', label, d = 0.32}) => {
	let v = keys[0][1];
	for (let i = 1; i < keys.length; i++) if (T >= keys[i][0]) v = lerp(keys[i - 1][1], keys[i][1], seg(T, keys[i][0], keys[i][0] + d, 'out'));
	const w = 172;
	const show = Math.max(n, String(Math.round(v)).length);
	const W = show * w + (comma && show > 3 ? 40 : 0);
	const hit = keys.reduce((a, [t0], i) => (i && inside(T, t0 + d * 0.6, t0 + d * 0.6 + 0.3) ? 1 - (T - t0 - d * 0.6) / 0.3 : a), 0);
	return (
		<g transform={`translate(${x},${y}) scale(${s * (1 + 0.1 * hit)})`}>
			<rect x={-W / 2 - 34} y={-150} width={W + 68} height={300} rx={44} fill={c} stroke={INK} strokeWidth={16} />
			<rect x={-W / 2 - 34} y={-150} width={W + 68} height={300} rx={44} fill="none" stroke={ink} strokeWidth={7} />
			{new Array(show).fill(0).map((_, i) => {
				const p = show - 1 - i;
				const q = v / Math.pow(10, p);
				const base = Math.floor(q + 1e-6);
				// a wheel turns only while the one to its right passes from 9 to 0
				const f = p === 0 ? q - base : clamp((v % Math.pow(10, p)) - (Math.pow(10, p) - 1));
				const X = -W / 2 + w * i + w / 2 + (comma && show > 3 && p < 3 ? 40 : 0);
				const id = `od${Math.round(x)}${Math.round(y)}${i}`;
				return (
					<g key={i} transform={`translate(${X},0)`}>
						<clipPath id={id}><rect x={-w / 2 + 6} y={-122} width={w - 12} height={244} rx={20} /></clipPath>
						<rect x={-w / 2 + 6} y={-122} width={w - 12} height={244} rx={20} fill="#1a2348" />
						<g clipPath={`url(#${id})`}>{[0, 1].map((j) => <text key={j} y={78 + (j - f) * 244} textAnchor="middle" fontFamily={F} fontSize={222} fill={ink}>{(base + j) % 10}</text>)}<rect x={-w / 2} y={-122} width={w} height={60} fill="#000" opacity={0.3} /><rect x={-w / 2} y={-3} width={w} height={6} fill="#000" opacity={0.25} /></g>
						{comma && p === 3 && <text x={w / 2 + 20} y={96} textAnchor="middle" fontFamily={F} fontSize={150} fill={ink}>,</text>}
					</g>
				);
			})}
			{label && <g transform="translate(0,186)"><rect x={-label.length * 21 - 30} y={-40} width={label.length * 42 + 60} height={80} rx={22} fill={ink} stroke={INK} strokeWidth={10} /><text y={24} textAnchor="middle" fontFamily={F} fontSize={66} fill={INK}>{label}</text></g>}
		</g>
	);
};

/** tv score plate */
export const Plate: React.FC<{T: number; t0: number; a: string; b: string; ca: string; cb: string; s: [string | number, string | number]; ia?: string; ib?: string; label?: string; x?: number; y?: number; k?: number}> = ({T, t0, a, b, ca, cb, s, ia = '#fff', ib = '#fff', label, x = 540, y = 250, k = 1}) => {
	const q = pop(T, t0);
	if (!q) return null;
	const nm = (v: string) => Math.min(92, 520 / Math.max(4, v.length) );
	return (
		<g transform={`translate(${x},${y}) scale(${q * k})`}>
			<rect x={-480} y={-84} width={960} height={168} rx={30} fill="#0b1022" stroke={INK} strokeWidth={14} />
			<path d="M-450,-76 H-150 V76 H-450 Q-472,76 -472,54 V-54 Q-472,-76 -450,-76Z" fill={ca} /><path d="M450,-76 H150 V76 H450 Q472,76 472,54 V-54 Q472,-76 450,-76Z" fill={cb} />
			<text x={-311} y={nm(a) * 0.36} textAnchor="middle" fontFamily={F} fontSize={nm(a)} fill={ia}>{a}</text><text x={311} y={nm(b) * 0.36} textAnchor="middle" fontFamily={F} fontSize={nm(b)} fill={ib}>{b}</text>
			<text x={-78} y={48} textAnchor="middle" fontFamily={F} fontSize={134} fill="#fff">{s[0]}</text><text x={78} y={48} textAnchor="middle" fontFamily={F} fontSize={134} fill="#fff">{s[1]}</text><text y={34} textAnchor="middle" fontFamily={F} fontSize={90} fill="#ffd23f">-</text>
			{label && <g transform="translate(0,118)"><rect x={-label.length * 17 - 26} y={-32} width={label.length * 34 + 52} height={68} rx={20} fill="#ffd23f" stroke={INK} strokeWidth={9} /><text y={22} textAnchor="middle" fontFamily={F} fontSize={54} fill={INK}>{label}</text></g>}
		</g>
	);
};
/** big word that slams in */
export const Slam: React.FC<{T: number; t0: number; t1?: number; x?: number; y: number; s: number; fill?: string; r?: number; children: React.ReactNode}> = ({T, t0, t1 = 1e9, x = 540, y, s, fill = '#ffd23f', r = -4, children}) =>
	T < t0 || T >= t1 ? null : <g transform={`translate(${x},${y}) rotate(${r}) scale(${lerp(2.4, 1, seg(T, t0, t0 + 0.13, 'in'))})`}><Txt x={0} y={s * 0.36} s={s} fill={fill}>{children}</Txt></g>;
/** rolled ball with a soft contact shadow */
export const Ball: React.FC<{x: number; y: number; r: number; rot?: number; ground?: number}> = ({x, y, r, rot = 0, ground}) => (
	<g>{ground !== undefined && <ellipse cx={x + (ground - y) * 0.3} cy={ground + r * 0.9} rx={r * (0.95 - clamp((ground - y) / 1600) * 0.4)} ry={r * 0.24} fill="#04110a" opacity={0.3} />}<g transform={`translate(${x},${y})`}><Football r={r} rot={rot} /></g></g>
);
export {clamp, lerp, inside, pop, seg, Txt};

/** a shot in two pictures: the strike from the side, then the goal from the front. result: goal / save (tipped away) / catch (a chip into the keeper's arms) */
export const Strike: React.FC<{
	T: number; from: number; t0: number; who: string; kit: string; number: number; colors: string[]; bg?: string;
	keeper: {who: string; kit: string; number?: number; s?: number; expr?: NonNullable<ActorSpec['acts']>[number]['expr']};
	/** target in the goal: -1..1 across, 0..1 up */
	at?: [number, number]; result?: 'goal' | 'save' | 'catch'; flight?: number; dive?: 'diveL' | 'diveR'; s?: number; run?: number; hold?: number; after?: ActorSpec['acts']; fire?: boolean; children?: React.ReactNode;
}> = ({T, from, t0, who, kit, number, colors, bg = '#152454', keeper, at = [0.7, 0.7], result = 'goal', flight = 0.36, dive, s = 1.75, run = 0.7, hold = 0.1, after, fire, children}) => {
	const cut = t0 + hold;
	if (T < cut) {
		const y = 1700;
		const x = lerp(470 - 620 * run, 470, clamp((T - from) / Math.max(0.2, t0 - 0.3 - from)));
		const bx = 470 + 112 * s;
		const d = Math.max(0, T - t0);
		return (
			<Cam T={T} z={1.02 + 0.05 * clamp((T - from) / (t0 - from))} hits={[[t0, 22]]}>
				<Stadium T={T} colors={colors} bg={bg} lines="none" k={1.8} oy={-120} cx={900 + (T - from) * 60} />
				<P T={T} a={{who, kit, number, x, y, scale: s, facing: 1, acts: [{t: from - 0.6, pose: run > 0.1 ? 'run' : 'idle', expr: 'determined'}, {t: t0 - 0.335, pose: 'shoot', expr: 'shout'}]}} />
				<Ball x={bx + d * 4200} y={y - 30 * s - d * (result === 'catch' ? 2600 : 900)} r={39 * s} rot={d * 2000} ground={y - 30 * s} />
			</Cam>
		);
	}
	const f = clamp((T - cut) / flight);
	const hit = T - cut - flight;
	const G = {x: 960, y: 690, w: 700, h: 400};
	const tx = G.x + at[0] * (G.w / 2 - 44);
	const ty = G.y - 34 - at[1] * (G.h - 74);
	const D = dive ?? (at[0] > 0 ? 'diveR' : 'diveL');
	const tk = cut - 0.12;
	const ks = keeper.s ?? 0.86;
	let bx = lerp(900, tx, f);
	let by = lerp(1240, ty, f) - Math.sin(f * Math.PI) * (result === 'catch' ? 260 : 40);
	let br = lerp(92, 26, f);
	if (hit > 0) {
		if (result === 'goal') { by = Math.min(G.y - 24, ty + 900 * hit * hit); }
		else if (result === 'save') { bx = tx + Math.sign(at[0] || 1) * 900 * hit; by = ty - 500 * hit + 1500 * hit * hit; br = 26 + 30 * hit; }
	}
	const caught = result === 'catch' && hit > 0;
	return (
		<Cam T={T} z={1.03 + 0.04 * clamp(hit)} hits={[[cut + flight, result === 'goal' ? 36 : 18]]}>
			<Stadium T={T} colors={colors} bg={bg} hop={hit > 0 && result === 'goal' ? 2.5 : 1.2} since={cut + flight} k={1.35} oy={200} lines="box" gx={G.x} gy={G.y} gw={G.w} />
			<Wide k={1.35} oy={200}>
				<GoalNet x={G.x} y={G.y} w={G.w} h={G.h} bulge={hit > 0 && result === 'goal' ? Math.exp(-hit * 3) * Math.cos(hit * 14) * 1.4 + 0.25 : 0} bx={tx - G.x} by={ty - G.y} />
				<Actor a={{who: keeper.who, kit: keeper.kit, number: keeper.number, x: G.x, y: G.y + 30, scale: ks, glide: true, acts: result === 'catch' ? [{t: from - 1, pose: 'gk', expr: 'focused'}, {t: cut + flight - 0.12, pose: 'hug', expr: 'smug'}, {t: cut + flight + 0.9, pose: 'hug', expr: 'grin'}] : [{t: from - 1, pose: 'gk', expr: 'focused'}, {t: tk, pose: D, expr: keeper.expr ?? 'shout'}]}} t={T} light={NIGHT} />
				{caught ? <Ball x={G.x} y={G.y + 30 - 255 * ks} r={27} /> : <Ball x={bx} y={by} r={br} rot={-T * 1300} />}
				{fire && f < 1 && [1, 2, 3, 4].map((q) => { const g = clamp(f - q * 0.09); return <circle key={q} cx={lerp(900, tx, g)} cy={lerp(1240, ty, g) - Math.sin(g * Math.PI) * 40} r={lerp(92, 26, g) * (1 - q * 0.15)} fill={['#ffe27a', '#ffb13b', '#ff7a2b', '#ff4a2b'][q - 1]} opacity={0.5 - q * 0.09} />; })}
				{after && null}
			</Wide>
			{children}
		</Cam>
	);
};

/** the channel's pigeon: flies in from the right between t0 and t0 + d, then sits at (x, y); say = little speech from second `at` */
export const Pigeon: React.FC<{T: number; t0: number; d?: number; x: number; y: number; s?: number; say?: string; at?: number}> = ({T, t0, d = 0.8, x, y, s = 1, say, at = 1e9}) => {
	if (T < t0) return null;
	const k = seg(T, t0, t0 + d, 'out');
	const w = Math.sin(T * 38);
	return (
		<g transform={`translate(${x + 620 * (1 - k)},${y - 260 * (1 - k)}) scale(${-s},${s})`}>
			<path d="M-60,-34 Q-20,-84 40,-60 Q66,-54 62,-30 Q40,4 -10,0 Q-70,2 -112,-14Z" fill="#aab4c8" stroke={INK} strokeWidth={8} /><circle cx={56} cy={-70} r={27} fill="#8d98b0" stroke={INK} strokeWidth={8} /><path d="M80,-74 L108,-64 L80,-56Z" fill="#ffb13b" stroke={INK} strokeWidth={6} /><circle cx={62} cy={-76} r={6} fill={INK} />
			{k < 1 ? <path d={`M-10,-44 Q${-30},${-130 * w - 40} ${-70},${-170 * w - 40} Q-60,-60 -50,-30Z`} fill="#c6cede" stroke={INK} strokeWidth={8} /> : <path d="M-46,-34 Q0,-62 30,-34 Q-10,-4 -76,-14Z" fill="#c6cede" stroke={INK} strokeWidth={7} />}
			{k >= 1 && say && T > at && <text x={0} y={-124} textAnchor="middle" fontFamily={F} fontSize={62} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke" transform="scale(-1,1)">{say}</text>}
		</g>
	);
};
