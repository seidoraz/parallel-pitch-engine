/**
 * FergieStays: ONE continuous take over a mountain built from Man United's real league finishes 2013 → Dec 2026.
 * World: x = season (SX per year), y = league position (PY per place). Red mountain = what happened, gold deck = Ferguson stays.
 */
import React from 'react';
import {random} from 'remotion';
import VO from '../episodes/vo/FergieStays.json';
import {STYLE} from '../engine/style';
import {clamp, ease, lerp} from '../engine/util';
import {Trophy} from '../engine/props';
import {Actor, Snow, World, camAt, lineStart, wordClock, type CamK, type SceneProps, type Vo} from './kit';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const F = STYLE.titleFont;
const INK = STYLE.outline;

const SX = 640;
const PY = 190;
// [season index from 2013, league position, label]; the last point is the table on 20 Dec 2026
const REAL: [number, number, string][] = [[0, 1, '2013'], [1, 7, '2014'], [2, 4, '2015'], [3, 5, '2016'], [4, 6, '2017'], [5, 2, '2018'], [6, 6, '2019'], [7, 3, '2020'], [8, 2, '2021'], [9, 6, '2022'], [10, 3, '2023'], [11, 8, '2024'], [12, 15, '2025'], [13, 3, '2026'], [13.9, 20, 'NOW']];
const X = (i: number) => i * SX;
const Y = (p: number) => (p - 1) * PY;
const yReal = (i: number) => {
	for (let k = 0; k < REAL.length - 1; k++) if (i <= REAL[k + 1][0]) return Y(lerp(REAL[k][1], REAL[k + 1][1], clamp((i - REAL[k][0]) / (REAL[k + 1][0] - REAL[k][0]))));
	return Y(20);
};
const END = {x: X(14.7), y: Y(20)};
const EDGE = 11; // Ferguson's last season in the alternate timeline

const MANAGERS: {who: string; i: number}[] = [{who: 'pochettino', i: 14.55}, {who: 'carrick', i: 13}, {who: 'amorim', i: 12.05}, {who: 'tenhag', i: 10.4}, {who: 'solskjaer', i: 7.4}, {who: 'mourinho@2014', i: 4.8}, {who: 'vangaal', i: 2.6}, {who: 'moyes', i: 1.05}];

const tRew = L(3) + 0.12;
const tPeak = at('May') - 0.05;
const tTear = at('tears');
const T21 = at('twenty-one');
const T22 = at('Twenty-two');
const T23 = at('Twenty-three');
const tStop = at('stops');
const tFall = at('falls') - 0.12;
const tLand = tFall + 1.35;
const tDead = at('Dead'); // cold open: the table number drops 1 -> 20 and slams on "Dead"
const openPos = (t: number) => Math.min(20, 1 + Math.floor(19 * Math.pow(clamp(t / (tDead + 0.02)), 1.5)));

// Ferguson walks the gold deck from the 2013 summit to its edge
const walkKeys: [number, number][] = [[T21 - 0.45, 0], [T23 + 0.5, 8.7], [L(6) + 0.15, 9], [L(7) + 0.05, 9.05], [tStop - 0.1, EDGE - 0.25], [99, EDGE - 0.25]];
const iFergie = (t: number) => {
	if (t <= walkKeys[0][0]) return 0;
	for (let k = 0; k < walkKeys.length - 1; k++) if (t <= walkKeys[k + 1][0]) return lerp(walkKeys[k][1], walkKeys[k + 1][1], (t - walkKeys[k][0]) / (walkKeys[k + 1][0] - walkKeys[k][0]));
	return EDGE - 0.25;
};

const K: CamK[] = [
	{t: 0, x: END.x - 20, y: END.y - 620, z: 1.1},
	{t: tDead, x: END.x - 60, y: END.y - 680, z: 1.14, e: 'linear'},
	{t: tDead + 0.45, x: END.x - 20, y: END.y - 440, z: 1.1, e: 'out'},
	{t: L(1), x: END.x - 20, y: END.y - 460, z: 1.02, e: 'linear'},
	{t: L(2), x: END.x - 60, y: END.y - 520, z: 0.74, e: 'inOut'},
	{t: tRew, x: END.x - 160, y: END.y - 700, z: 0.6, e: 'inOut'},
	{t: tPeak + 0.55, x: X(0) + 10, y: Y(1) - 520, z: 1.16, e: 'out'},
	{t: T21 - 0.5, x: X(0) + 10, y: Y(1) - 540, z: 1.28, e: 'linear'},
];
const cam = (t: number) => {
	const follow = {x: X(iFergie(t)) + 40, y: Y(1) - 470};
	const tA = T21 - 0.5;
	const tR1 = tPeak - 0.12;
	if (t > tRew && t < tR1) {
		// rewind: ride the ridge backwards past every manager
		const k = clamp((t - tRew) / (tR1 - tRew));
		const kk = k * 0.8 + ease('inOut', k) * 0.2;
		const i = lerp((END.x - 160) / SX, 0.06, kk);
		let y = 0;
		for (let q = -4; q <= 4; q++) y += yReal(clamp(i + q * 0.14, 0, 14)) / 9;
		const u = clamp(k / 0.12);
		return {x: X(i), y: lerp(END.y - 700, y - 330, ease('inOut', u)), z: lerp(0.6, 0.66, k), r: 5 * Math.sin(k * Math.PI)};
	}
	if (t >= tR1 && t < tPeak + 0.55) return camAt([{t: tR1, x: X(0.06), y: 360 - 330, z: 0.66}, {t: tPeak + 0.55, x: X(0) + 10, y: Y(1) - 520, z: 1.16, e: 'out'}], t);
	if (t < tA) return camAt(K, t);
	const near = camAt([{t: tA, x: 0, y: 0, z: 1.28}, {t: T21 + 0.35, x: 0, y: 0, z: 0.72}, {t: L(6), x: 0, y: 0, z: 0.72}, {t: L(6) + 0.7, x: 0, y: 0, z: 1.75}, {t: L(7), x: 0, y: 0, z: 1.9, e: 'linear'}, {t: tStop, x: 0, y: 0, z: 0.86}, {t: tFall, x: 0, y: 0, z: 0.8, e: 'linear'}], t);
	const up = camAt([{t: tA, x: 0, y: -70, z: 1}, {t: T21 + 0.35, x: 190, y: 10, z: 1}, {t: L(6), x: 190, y: 10, z: 1}, {t: L(6) + 0.7, x: -30, y: -190, z: 1}, {t: L(7), x: -30, y: -200, z: 1}, {t: tStop, x: 60, y: 10, z: 1}], t);
	if (t < tFall) return {x: follow.x + up.x, y: follow.y + up.y, z: near.z, r: 0};
	const k = clamp((t - tFall) / (tLand - tFall));
	const s = {x: X(EDGE - 0.25) + 100, y: Y(1) - 460, z: 0.8};
	const e = {x: END.x - 50, y: END.y - 430, z: 1.0};
	const kf = ease('in', k) * 0.65 + ease('inOut', k) * 0.35;
	const back = clamp((t - tLand) / 2.4);
	return {x: lerp(s.x, e.x, ease('inOut', k)) + 30 * back, y: lerp(s.y, e.y, kf), z: lerp(s.z, e.z, k) + 0.12 * back, r: Math.sin(k * Math.PI) * 7};
};

const LIGHT = {dir: [-0.55, -0.6, 0.6] as [number, number, number], rim: '#ffd9a0', rimAlpha: 0.8, shadow: '#2a1530', shadowAlpha: 0.24};
const COLD = {...LIGHT, rim: '#9fc8ff'};

const Txt: React.FC<{x: number; y: number; s: number; fill?: string; sw?: number; a?: 'middle' | 'start' | 'end'; children: React.ReactNode; op?: number}> = ({x, y, s, fill = '#fff', sw, a = 'middle', children, op = 1}) => (
	<text x={x} y={y} textAnchor={a} fontFamily={F} fontSize={s} fill={fill} stroke={INK} strokeWidth={sw ?? s * 0.16} paintOrder="stroke" strokeLinejoin="round" opacity={op}>
		{children}
	</text>
);

/** league table monument at the bottom: the real situation on 20 Dec 2026 */
const Board: React.FC<{T: number; again: boolean}> = ({T, again}) => {
	const k = again ? ease('back', clamp((T - tLand + 0.08) / 0.3)) : 1;
	const flick = !again || Math.sin(T * 40) > -0.6 || T > tLand + 0.6 ? 1 : 0.5;
	return (
		<g transform={`translate(${END.x - 20},${END.y - 900}) rotate(${again ? (1 - k) * 8 : 0})`} opacity={flick}>
			<rect x={-34} y={170} width={26} height={700} fill="#1a1d29" />
			<rect x={10} y={170} width={26} height={700} fill="#1a1d29" />
			<rect x={-440} y={-190} width={880} height={400} rx={30} fill="#0d111d" stroke={INK} strokeWidth={14} />
			<rect x={-440} y={-190} width={880} height={112} rx={30} fill="#c8102e" />
			<rect x={-440} y={-120} width={880} height={48} fill="#c8102e" />
			<Txt x={0} y={-94} s={62} sw={0}>TABLE AT CHRISTMAS</Txt>
			{(() => {
				const n = again ? 20 : openPos(T);
				const slam = !again && T >= tDead ? 1 + 0.55 * (1 - ease('out', clamp((T - tDead) / 0.28))) : 1;
				return <text transform={`translate(-250,58) scale(${slam}) translate(0,92)`} textAnchor="middle" fontFamily={F} fontSize={270} fill={n > 17 ? '#ff4a4a' : n > 4 ? '#ffffff' : '#ffd23f'}>{n}</text>;
			})()}
			<text x={-90} y={26} fontFamily={F} fontSize={86} fill="#fff">MAN UTD</text>
			<text x={-90} y={136} fontFamily={F} fontSize={66} fill="#aab4cc">PLAYED 16 · 11 PTS</text>
			{/* snow cap */}
			<path d={`M-452,-184 q60,-44 150,-26 t190,-8 t220,6 t200,-14 t146,42 q-40,14 -110,2 t-190,6 t-200,-4 t-210,5 t-196,-12z`} fill="#f4f8ff" />
		</g>
	);
};

const Mountain: React.FC<{T: number}> = ({T}) => {
	const pts = [...REAL.map(([i, p]) => [X(i), Y(p)] as const), [X(18), Y(20)] as const];
	const d = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join(' ');
	const bottom = Y(20) + 1500;
	return (
		<g>
			<defs>
				<linearGradient id="mt" gradientUnits="userSpaceOnUse" x1={0} y1={0} x2={0} y2={Y(20)}>
					<stop offset="0" stopColor="#d3202f" />
					<stop offset="0.45" stopColor="#8d1526" />
					<stop offset="1" stopColor="#2b0c1b" />
				</linearGradient>
			</defs>
			<path d={`M${X(-3)},${Y(16)} L${X(-1.2)},${Y(5)} L${d.slice(1)} V${bottom} H${X(-3)} Z`} fill="url(#mt)" />
			{/* rock facets: a darker right face under every peak */}
			{REAL.slice(0, -1).map(([i, p], k) => {
				const [i2, p2] = REAL[k + 1];
				return p2 > p ? <path key={k} d={`M${X(i)},${Y(p)} L${X(i2)},${Y(p2)} L${X(i2) - 90},${Y(p2) + 900} L${X(i) + 60},${Y(p) + 700} Z`} fill="#000" opacity={0.22} /> : null;
			})}
			<path d={d} fill="none" stroke={INK} strokeWidth={58} strokeLinejoin="round" />
			<path d={d} fill="none" stroke="#f3f7ff" strokeWidth={34} strokeLinejoin="round" />
			{REAL.slice(0, -1).map(([i, p, lab]) => (
				<g key={i} transform={`translate(${X(i)},${Y(p)})`}>
					<circle r={40} fill="#c8102e" stroke={INK} strokeWidth={10} />
					<text y={18} textAnchor="middle" fontFamily={F} fontSize={52} fill="#fff">{p}</text>
					<Txt x={0} y={130} s={70} op={0.92}>{lab}</Txt>
				</g>
			))}
			{T < 0 && null}
		</g>
	);
};

/** the alternate timeline: a golden deck laid season by season under Ferguson's feet, which snaps and falls when he stops */
const Deck: React.FC<{T: number}> = ({T}) => {
	if (T < tTear) return null;
	const front = T < T21 - 0.4 ? 0.35 * ease('out', clamp((T - tTear) / 0.5)) : Math.min(EDGE, iFergie(T) + 1.2);
	const segs = 40;
	const out: React.ReactNode[] = [];
	for (let k = 0; k < segs; k++) {
		const i0 = -0.25 + (k * (EDGE + 0.25)) / segs;
		if (i0 > front) break;
		const w = ((EDGE + 0.25) / segs) * SX;
		const drop = Math.max(0, T - tFall - (segs - 1 - k) * 0.022);
		const fy = drop * drop * 2600;
		const pop = ease('back', clamp((front - i0) / 0.25));
		out.push(
			<g key={k} transform={`translate(${X(i0) + w / 2},${Y(1) + 26 + fy + (1 - pop) * 220}) rotate(${drop * (random(`d${k}`) - 0.5) * 260})`}>
				<rect x={-w / 2 - 1} y={-30} width={w + 2} height={64} fill="#e9a91f" stroke={INK} strokeWidth={drop > 0 ? 8 : 0} />
				<rect x={-w / 2 - 1} y={-30} width={w + 2} height={18} fill="#ffe27a" />
			</g>,
		);
	}
	return <g>{out}</g>;
};

const TITLES: [string, number, number][] = [['21', T21, 2.3], ['22', T22, 5.2], ['23', T23, 8.0]];

export const FergieScene: React.FC<SceneProps> = ({T, W, H}) => {
	const c = cam(T);
	const alt = clamp(1 - c.y / Y(20)); // 1 on the summit, 0 at the bottom
	const again = T > tFall;
	const rew = T >= tRew && T < tPeak + 0.05;
	const iF = iFergie(T);
	const walking = (T > T21 - 0.45 && T < L(6) + 0.2) || (T > L(7) - 0.4 && T < tStop - 0.1);
	const yearNow = Math.round(2026.4 - 13.9 * clamp((13.9 - c.x / SX) / 13.9));
	const fallen = T > tFall + 0.1;
	const fy = fallen ? Math.pow(T - tFall - 0.1, 2) * 2500 : 0;
	const hits: [number, number][] = [[0.02, 10], [tDead, 34], [T21, 9], [T22, 9], [T23, 14], [tFall, 16], [tLand, 46]];
	// ferguson's acting, one act list for the whole take
	const acts = [
		{t: tPeak - 1, pose: 'hips' as const, expr: 'calm' as const, look: [0, 0.2] as [number, number]},
		{t: tTear - 0.35, pose: 'sign' as const, expr: 'thinking' as const, look: [0, 0.7] as [number, number]},
		{t: tTear, pose: 'armsOut' as const, expr: 'determined' as const, look: [0, 0] as [number, number]},
		{t: T21 - 0.45, pose: 'walk' as const, expr: 'smug' as const, turn: 0.9},
		{t: L(6) + 0.2, pose: 'crossed' as const, expr: 'focused' as const, turn: 0.15, look: [0, 0] as [number, number]},
		{t: at('winning') - 0.1, pose: 'crossed' as const, expr: 'smug' as const},
		{t: L(7) + 0.05, pose: 'walk' as const, expr: 'calm' as const, turn: 0.9},
		{t: tStop - 0.1, pose: 'idle' as const, expr: 'sad' as const, turn: 0.2, look: [0.3, 0.3] as [number, number]},
		{t: tFall, pose: 'armsUp' as const, expr: 'shock' as const},
	];
	const lit = T > tStop - 0.1 ? 1 - 0.55 * ease('out', clamp((T - tStop + 0.1) / 0.5)) : 1;
	return (
		<g>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={T >= tPeak - 0.6 && !again ? '#3a1c4e' : '#0a1230'} />
					<stop offset="0.55" stopColor={alt > 0.6 ? '#c8562e' : '#16234f'} />
					<stop offset="1" stopColor={alt > 0.6 ? '#ffb347' : '#2b3e74'} />
				</linearGradient>
				<radialGradient id="sun"><stop offset="0" stopColor="#fff3c0" /><stop offset="0.35" stopColor="#ffd56b" stopOpacity="0.9" /><stop offset="1" stopColor="#ffb347" stopOpacity="0" /></radialGradient>
				<radialGradient id="glowG"><stop offset="0" stopColor="#ffe27a" stopOpacity="0.85" /><stop offset="1" stopColor="#ffe27a" stopOpacity="0" /></radialGradient>
			</defs>
			{/* the sky depends on altitude: cold night at the bottom, golden evening at the top */}
			<rect width={W} height={H} fill="#0e1738" />
			<rect width={W} height={H} fill="url(#sky)" />
			<rect width={W} height={H} fill="#0a1230" opacity={0.75 * clamp((0.75 - alt) / 0.5)} />
			<circle cx={W * 0.72} cy={H * 0.3 + (1 - alt) * 900} r={420} fill="url(#sun)" opacity={clamp((alt - 0.35) / 0.4) * lit} />
			{/* far ranges and floodlit stands, parallax */}
			<World cam={cam} T={T} W={W} H={H} depth={0.18} blur={false}>
				{new Array(16).fill(0).map((_, k) => (
					<g key={k} transform={`translate(${-700 + k * 330},${330 + random(`h${k}`) * 160})`} opacity={0.5}>
						<path d={`M-260,900 L0,${-60 - random(`p${k}`) * 220} L260,900 Z`} fill={alt > 0.6 ? '#5b2747' : '#1b2a5c'} />
					</g>
				))}
			</World>
			<World cam={cam} T={T} W={W} H={H} depth={0.42} blur={false}>
				{new Array(9).fill(0).map((_, k) => (
					<g key={k} transform={`translate(${-300 + k * 620},${900 + (k % 2) * 160})`} opacity={0.55}>
						<path d="M-300,900 V120 L-240,40 H240 L300,120 V900 Z" fill={alt > 0.6 ? '#3c1836' : '#121d44'} />
						<rect x={-8} y={-190} width={16} height={240} fill="#0d1532" />
						{[-60, -20, 20, 60].map((x) => <circle key={x} cx={x} cy={-196} r={15} fill="#fff6d0" />)}
					</g>
				))}
			</World>
			<World cam={cam} T={T} W={W} H={H} hits={hits}>
				<Mountain T={T} />
				<Deck T={T} />
				{/* ground at the bottom */}
				<rect x={X(13.4)} y={END.y - 6} width={3600} height={1600} fill="#e8f0ff" />
				<path d={`M${X(13.3)},${END.y + 30} q160,-70 330,-34 t420,-20 t520,14 t600,-10 t900,20 V${END.y + 1500} H${X(13.3)} Z`} fill="#f7faff" stroke={INK} strokeWidth={10} />
				<Board T={T} again={again} />
				{/* the eight managers, thrown off the mountain as the tape rewinds past them */}
				{MANAGERS.map((m, k) => {
					const x = X(m.i);
					const y = m.i > 14 ? END.y : yReal(m.i) - 14;
					// the camera crosses this x at time tk
					let tk = 99;
					for (let q = tRew; q < tPeak; q += 1 / 30) if (cam(q).x < x + 260) { tk = q; break; }
					if (k === 0) tk = tRew + 0.35;
					const d = Math.max(0, T - tk);
					if (d > 1.1 && !(again && k === 0)) return null;
					const show = again ? k === 0 : true;
					if (!show) return null;
					const dd = again ? 0 : d;
					return (
						<g key={m.who} transform={`translate(${dd * 900},${-dd * 2300 + dd * dd * 1100}) rotate(${dd * 420} ${x} ${y - 300})`}>
							<Actor a={{who: m.who, kit: 'auto', x, y, scale: 1.25, tag: undefined, turn: -0.2, acts: again ? [{t: 0, pose: 'handsOnHead', expr: 'shock'}] : k === 0 ? [{t: 0, pose: 'crossed', expr: 'worried', look: [-0.3, -0.9]}, {t: tDead, pose: 'handsOnHead', expr: 'shock'}, {t: at('Christmas') - 0.1, pose: 'facepalm', expr: 'pain'}, {t: L(1) + 0.3, pose: 'handsOnHead', expr: 'dread'}, {t: tk, pose: 'armsUp', expr: 'shock'}] : [{t: 0, pose: 'hips', expr: 'worried'}, {t: tk, pose: 'armsUp', expr: 'shock'}]}} t={T} light={COLD} />
							
						</g>
					);
				})}
				{/* titles 21-22-23: trophies slam onto the deck */}
				{TITLES.map(([n, t0, i]) => {
					if (T < t0 - 0.02 || T > tFall + 1) return null;
					const k = ease('snap', clamp((T - t0) / 0.16));
					const dr = Math.max(0, T - tFall - 0.05 * (3 - +n[1]));
					return (
						<g key={n} transform={`translate(${X(i) + 330},${Y(1) - 10 - (1 - k) * 700 + dr * dr * 2400}) rotate(${dr * 160})`}>
							<circle cy={-260} r={330} fill="url(#glowG)" opacity={0.75 * lit} />
							<g transform="translate(0,-10) scale(2.5)"><Trophy /></g>
							<Txt x={0} y={-520} s={190} fill="#ffd23f">{n}</Txt>
							{T < t0 + 0.5 && new Array(14).fill(0).map((_, q) => {
								const a = (q / 14) * Math.PI * 2;
								const r = 160 + 900 * (T - t0);
								return <circle key={q} cx={Math.cos(a) * r} cy={-30 + Math.sin(a) * r * 0.45} r={16 * (1 - (T - t0) / 0.5)} fill="#ffe9a8" />;
							})}
						</g>
					);
				})}
				{/* Sir Alex */}
				{T > tRew && T < tLand && (
					<g transform={`translate(0,${fy}) rotate(${fallen ? (T - tFall) * 120 : 0} ${X(iF)} ${Y(1) - 300})`}>
						<Actor a={{who: 'ferguson', kit: 'auto', x: X(iF), y: Y(1) - 4, scale: 1.35, moves: walkKeys.slice(0, 5).map(([t, i]) => ({t, x: X(i), ease: 'linear' as const})), acts} as never} t={T} light={LIGHT} />
					</g>
				)}
				{/* the letter: read, then torn in two */}
				{T > tPeak - 0.4 && T < tTear + 1.2 && [-1, 1].map((s) => {
					const d = Math.max(0, T - tTear);
					return (
						<g key={s} transform={`translate(${s * (d * 520 + (d > 0 ? 40 : 0))},${Y(1) - 330 - d * 420 + d * d * 1100}) rotate(${s * d * 260})`}>
							<path d={s < 0 ? 'M-120,-85 H0 l-10,28 l14,28 l-14,28 l14,28 l-8,58 H-120 Z' : 'M0,-85 H120 V85 H-4 l8,-58 l-14,-28 l14,-28 l-14,-28 Z'} fill="#fdf8ea" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
							{[-46, -18, 10, 38].map((y) => <rect key={y} x={s < 0 ? -98 : 22} y={y} width={76} height={9} rx={4} fill="#b9ad95" />)}
							{s < 0 && d === 0 && <text x={0} y={-56} textAnchor="middle" fontFamily={F} fontSize={30} fill="#c8102e">RETIREMENT</text>}
						</g>
					);
				})}
			</World>
			{/* night falls on the deck when he stops */}
			{T > tStop - 0.1 && T < tLand && <rect width={W} height={H} fill="#0a1230" opacity={0.5 * ease('out', clamp((T - tStop + 0.1) / 0.6))} />}
			<Snow T={T} W={W} H={H} n={64} op={clamp((0.55 - alt) / 0.3)} vx={-c.x * 0.4} vy={-c.y * 0.35} />
			{/* the fall: gold debris falls with us, the league position counts down the table */}
			{T > tFall && T < tLand + 0.05 && (() => {
				const k = clamp((T - tFall) / (tLand - tFall));
				const pos = Math.max(1, Math.min(20, Math.round(1 + 19 * ease('in', k) * 0.6 + 19 * k * 0.4)));
				return (
					<g>
						{new Array(16).fill(0).map((_, q) => {
							const rr = random(`f${q}`);
							const y = ((rr * 2600 - (T - tFall) * (500 + 900 * random(`g${q}`))) % 2300 + 2300) % 2300 - 200;
							return <rect key={q} x={-55} y={-22} width={110} height={44} rx={6} fill={q % 3 ? '#e9a91f' : '#ffe27a'} stroke={INK} strokeWidth={8} transform={`translate(${random(`fx${q}`) * W},${y}) rotate(${(T - tFall) * 420 * (rr - 0.5) + q * 40}) scale(${0.6 + random(`fs${q}`)})`} opacity={clamp((T - tFall) * 5)} />;
						})}
						<Txt x={W / 2} y={430} s={330} fill={pos > 10 ? '#ff4a4a' : '#ffd23f'}>{pos}</Txt>
						<Txt x={W / 2} y={530} s={64}>{pos === 1 ? 'CHAMPIONS' : pos <= 4 ? 'TOP FOUR' : pos <= 10 ? 'MID-TABLE' : pos <= 17 ? 'IN TROUBLE' : 'RELEGATION'}</Txt>
					</g>
				);
			})()}
			{/* rewind: tape look */}
			{rew && (
				<g>
					{new Array(9).fill(0).map((_, k) => <rect key={k} x={0} y={((random(`v${k}`) * H + T * (900 + k * 160)) % (H + 80)) - 40} width={W} height={4 + random(`w${k}`) * 26} fill="#fff" opacity={0.10 + 0.12 * random(`q${k}-${Math.floor(T * 15)}`)} />)}
					<Txt x={W / 2} y={360} s={250} fill="#ffd23f">{yearNow}</Txt>
					{(() => {
						const iC = c.x / SX;
						const n = MANAGERS.reduce((b, m, q) => (Math.abs(m.i - iC) < Math.abs(MANAGERS[b].i - iC) ? q : b), 0);
						const nm = ['POCHETTINO', 'CARRICK', 'AMORIM', 'TEN HAG', 'SOLSKJÆR', 'MOURINHO', 'VAN GAAL', 'MOYES'][n];
						return iC > 0.4 ? <g><Txt x={W / 2} y={475} s={104}>{nm}</Txt><path d={`M${W / 2 - nm.length * 31},442 h${nm.length * 62}`} stroke="#ff2a2a" strokeWidth={16} strokeLinecap="round" /></g> : null;
					})()}
					<g transform={`translate(${W / 2 - 80},60)`}>{[0, 1].map((k) => <path key={k} d={`M${70 + k * 80},0 L${k * 80},45 L${70 + k * 80},90 Z`} fill="#fff" stroke={INK} strokeWidth={8} opacity={Math.sin(T * 14 - k) > -0.3 ? 1 : 0.35} />)}</g>
				</g>
			)}
			{/* running year of the alternate timeline, and his age */}
			{T > T21 - 0.35 && T < tFall && (
				<g>
					<Txt x={W / 2} y={300} s={150} fill="#fff">{Math.min(2024, 2013 + Math.floor(iF + 0.15))}</Txt>
					<g transform={`translate(${W / 2},390)`}>
						<rect x={-150} y={-50} width={300} height={86} rx={43} fill="#ffd23f" stroke={INK} strokeWidth={9} />
						<text y={16} textAnchor="middle" fontFamily={F} fontSize={56} fill="#14110a">AGE {Math.min(82, 71 + Math.floor(iF + 0.15))}</text>
					</g>
				</g>
			)}
			{T >= L(2) && T < tRew + 0.1 && (
				<g transform={`translate(${W / 2},330) scale(${ease('back', clamp((T - L(2)) / 0.22))})`}>
					<Txt x={0} y={-20} s={150} fill="#ffd23f">WHAT IF</Txt>
					<Txt x={0} y={100} s={100}>FERGIE STAYED?</Txt>
				</g>
			)}
			{T >= tDead && T < tDead + 0.35 && <rect width={W} height={H} fill="#ff2a2a" opacity={0.35 * (1 - (T - tDead) / 0.35)} />}
			{T >= tLand && <rect width={W} height={H} fill="#ff2a2a" opacity={0.35 * (1 - clamp((T - tLand) / 0.35))} />}
			{walking ? null : null}
		</g>
	);
};
