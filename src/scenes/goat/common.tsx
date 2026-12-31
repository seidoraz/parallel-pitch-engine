/** Shared pieces of the long film "What If Messi AND Ronaldo Never Existed?" (16:9). */
import React from 'react';
import {random} from 'remotion';
import {GoalShot, mood, stroll} from '../../engine/action';
import {STYLE} from '../../engine/style';
import {clamp, lerp} from '../../engine/util';
import {Cup as Trophy, EuroCup, Football as Ball, GoalNet, GoldBall as GoldenBall, Erase, Gallery, Grass, Paint, Rays, Rubber, Sky, ThroneRoom, Stand, WorldCup} from '../../engine/stage';
import {RIG_SCALE} from '../../rig/adapter';
import {actorJoint} from '../../engine/sceneMath';
import type {ActorSpec} from '../../engine/types';
import {Actor, Txt, inside, pop, seg} from '../kit';

export * from './words';
export const INK = STYLE.outline;
export const F = STYLE.titleFont;
export const LIGHT = {dir: [-0.55, -0.6, 0.6] as [number, number, number], rim: '#fff0c8', rimAlpha: 0.8, shadow: '#2a1530', shadowAlpha: 0.3, cast: {dx: 0.42, dy: 0.12, a: 0.26}};
export const NIGHT = {dir: [-0.5, -0.65, 0.6] as [number, number, number], rim: '#f2f8ff', rimAlpha: 0.95, shadow: '#141338', shadowAlpha: 0.4, rim2: '#7fb6ff', cast: {dx: 0.5, dy: 0.13, a: 0.34}};
export const SIL = {color: '#0b0d18', rim: '#ffd23f'};
export const shake = (T: number, hits: [number, number][]) => hits.reduce((a, [t0, amp]) => (inside(T, t0, t0 + 0.45) ? a + Math.sin(T * 105) * amp * (1 - (T - t0) / 0.45) : a), 0);

export const CrowdW = Stand;
/** pitch of the flat stadium shots; with gx it carries the penalty area of the goal standing there */
export const Pitch: React.FC<{y: number; c?: string; T?: number; gx?: number; gy?: number; gw?: number; board?: string}> = ({y, c, T, gx, gy, gw, board}) => <Grass y={y} c={c} T={T} lines={gx === undefined ? 'mid' : 'box'} gx={gx} gy={gy} gw={gw} board={board} />;
export const Goal = GoalNet;

/** score plate: a digit can be rubbed out and rewritten */
export const Score: React.FC<{T: number; x: number; y: number; a: string; b: string; ca: string; cb: string; s: [string | number, string | number]; to?: [string | number, string | number]; t0?: number; s0?: number; label?: string; k?: number; inkA?: string; inkB?: string}> = ({T, x, y, a, b, ca, cb, s, to, t0 = 1e9, s0 = 1, label, k = 1, inkA = '#fff', inkB = '#fff'}) => {
	const dig = (v: string | number, v2: string | number | undefined, dx: number, id: string, ink: string) => (
		<g>
			{v2 === undefined || v2 === v ? <Txt x={dx} y={36} s={130} fill={ink} stroke={ink === '#fff' ? INK : '#fff'} sw={16}>{v}</Txt> : <><Erase id={`${id}${x}${y}`} T={T} t0={t0} d={0.4} r={[dx - 60, -80, 120, 140]}><Txt x={dx} y={36} s={130} fill={ink} stroke={ink === '#fff' ? INK : '#fff'} sw={16}>{v}</Txt></Erase>{T > t0 + 0.42 && <g transform={`translate(${dx},0) scale(${pop(T, t0 + 0.42)})`}><Txt x={0} y={36} s={130} fill="#ffd23f" sw={16}>{v2}</Txt></g>}</>}
		</g>
	);
	return (
		<g transform={`translate(${x},${y}) scale(${s0 * k})`}>
			<rect x={-430} y={-90} width={430} height={156} fill={ca} stroke={INK} strokeWidth={12} /><rect x={0} y={-90} width={430} height={156} fill={cb} stroke={INK} strokeWidth={12} />
			<Txt x={a.length > 6 ? -292 : -265} y={16} s={a.length > 7 ? 48 : a.length > 6 ? 54 : a.length > 4 ? 66 : 84} fill={inkA} stroke={inkA === '#fff' ? INK : '#fff'} sw={12}>{a}</Txt><Txt x={b.length > 7 ? 285 : 265} y={16} s={b.length > 7 ? 48 : b.length > 4 ? 66 : 84} fill={inkB} sw={12}>{b}</Txt>
			{dig(s[0], to?.[0], -78, 'sa', inkA)}{dig(s[1], to?.[1], 78, 'sb', inkB)}
			{label && <g><rect x={-label.length * 15 - 26} y={62} width={label.length * 30 + 52} height={56} rx={14} fill="#0b1022" stroke={INK} strokeWidth={8} /><Txt x={0} y={104} s={42} sw={0} fill="#ffd23f">{label}</Txt></g>}
		</g>
	);
};
export const OurCall: React.FC<{T: number; t0: number; x: number; y: number; s?: number; t1?: number}> = ({T, t0, x, y, s = 1, t1 = 1e9}) =>
	T < t0 || T > t1 ? null : (
		<g transform={`translate(${x},${y}) rotate(-9) scale(${s * lerp(2.3, 1, seg(T, t0, t0 + 0.12, 'in'))})`}><rect x={-235} y={-78} width={470} height={146} rx={22} fill="#fff7e2" stroke="#d3202f" strokeWidth={18} /><text y={38} textAnchor="middle" fontFamily={F} fontSize={108} fill="#d3202f">OUR CALL</text></g>
	);

/** trophy icons for the running shelf */
export const Icon: React.FC<{k: 'WC' | 'EURO' | 'CL' | 'BALL' | 'CUP'; s?: number}> = ({k, s = 1}) => (
	<g transform={`scale(${s})`}>
		{k === 'BALL' ? <g transform="translate(0,-34) scale(0.6)"><GoldenBall /></g> : k === 'CL' || k === 'CUP' ? <g transform="scale(0.4)"><Trophy color={k === 'CUP' ? '#ffc531' : '#dfe6f0'} /></g> : k === 'EURO' ? <EuroCup /> : <WorldCup />}
	</g>
);

/** a player holding a trophy over his head: the cup sits exactly in his hands */
export const Lift: React.FC<{T: number; t0: number; a: ActorSpec; k: 'WC' | 'EURO' | 'CL' | 'BALL' | 'CUP'; before?: ActorSpec['acts']; light?: typeof LIGHT; s?: number; k2?: 'WC' | 'EURO' | 'CL' | 'BALL'; t2?: number}> = ({T, t0, a, k: k1, before = [], light = NIGHT, s: ks = 1, k2, t2 = 1e9}) => {
	const k = k2 && T >= t2 ? k2 : k1;
	const sc = a.scale ?? 1;
	// a silhouette lifts with one hand, away from the head, or arms, cup and head melt into one black block
	const one = !!a.silhouette;
	const act: ActorSpec = {...a, acts: [...before, {t: t0, pose: one ? 'liftOne' : 'lift', expr: 'joy'}]};
	const size = {WC: 2.1, EURO: 2.1, CL: 2.3, CUP: 2.3, BALL: 2.3}[k] * sc * ks;
	const hand = (j: 'handL' | 'handR') => actorJoint(act, j, T, 1080, 1920, 1640);
	const R = hand('handR');
	const L = one ? R : hand('handL');
	// the cup sits in the hands wherever they go; it tilts with them
	const tilt = one ? (R[0] - a.x) / (sc * RIG_SCALE) * 0.05 - 5 : (Math.atan2(R[1] - L[1], Math.max(20, R[0] - L[0])) * 180) / Math.PI * 0.6;
	const cy = (L[1] + R[1]) / 2 + (one ? -14 : 34) * RIG_SCALE * sc + (k === 'BALL' ? 17 * size : 0);
	// one prize goes, the next one pops into the same hands
	const up = k2 ? (T < t2 ? seg(T, t0 + 0.16, t0 + 0.34, 'back') - 1.5 * seg(T, t2 - 0.13, t2, 'in') : 0.1 + 0.9 * seg(T, t2, t2 + 0.26, 'back')) : seg(T, t0 + (one ? 0.13 : 0.16), t0 + (one ? 0.3 : 0.34), 'back');
	const q2 = T - t2;
	return (
		<g>
			{up > 0.004 && <g transform={`translate(${(L[0] + R[0]) / 2},${cy}) rotate(${tilt}) scale(${Math.max(0, size * (0.35 + 0.65 * up))})`}><Icon k={k} /></g>}
			{q2 > -0.03 && q2 < 0.32 && <g transform={`translate(${(L[0] + R[0]) / 2},${cy - 90 * sc})`} opacity={1 - clamp(q2 / 0.32)}><circle r={70 * sc + q2 * 620} fill="none" stroke="#fff3c9" strokeWidth={16} /><circle r={Math.max(0, 120 * sc * (1 - q2 * 5))} fill="#fff8e0" />{new Array(12).fill(0).map((_, i) => <path key={i} d="M0,-70 V-128" stroke="#ffd23f" strokeWidth={13} strokeLinecap="round" transform={`rotate(${i * 30}) translate(0,${-q2 * 520})`} />)}</g>}
			<Actor a={act} t={T} light={light} />
		</g>
	);
};
export type Haul = {k: 'WC' | 'EURO' | 'CL' | 'BALL'; t: number; call?: boolean; off?: number}[];
/** the running table of contenders, top left */
export const Throne: React.FC<{T: number; rows: {name: string; color: string; haul: Haul; t0?: number; out?: number}[]; x?: number; y?: number}> = ({T, rows, x = 44, y = 36}) => (
	<g transform={`translate(${x},${y}) scale(1.16)`}>
		{rows.map((r, i) => {
			const k = r.t0 === undefined ? 1 : pop(T, r.t0);
			if (!k) return null;
			const gone = r.out !== undefined && T > r.out;
			return (
				<g key={r.name} transform={`translate(0,${i * 104}) scale(${k})`} opacity={gone ? 0.45 : 1}>
					<rect width={620} height={92} rx={22} fill="#0b1022" stroke={r.color} strokeWidth={6} /><text x={22} y={60} fontFamily={F} fontSize={r.name.length > 8 ? 40 : 46} fill={r.color}>{r.name}</text>
					{r.haul.filter((h) => T >= h.t).map((h, j) => {
						const off = h.off !== undefined && T > h.off;
						return <g key={j} transform={`translate(${290 + j * 58},${off ? 84 + (T - h.off!) ** 2 * 1500 : 82}) rotate(${off ? (T - h.off!) * 300 : 0}) scale(${(h.t < T - 0.4 ? 1 : pop(T, h.t, 0.3)) * 0.72})`}><Icon k={h.k} /></g>;
					})}
					{gone && <path d="M16,48 H604" stroke="#ff3b2f" strokeWidth={9} strokeLinecap="round" />}
				</g>
			);
		})}
	</g>
);

/** candlelit restaurant with THE table; people sit behind it */
const Frame: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
	<g transform={`translate(${x},${y})`}>
		<rect x={-84} y={-104} width={168} height={208} fill="#000" opacity={0.3} transform="translate(12,16)" />
		<rect x={-88} y={-108} width={176} height={216} rx={5} fill="url(#dnG)" stroke={INK} strokeWidth={6} /><rect x={-66} y={-86} width={132} height={172} fill={['#24452f', '#223358', '#4a2a4a'][k]} stroke="#5e3b12" strokeWidth={5} />
		<clipPath id={`dnF${k}`}><rect x={-64} y={-84} width={128} height={168} /></clipPath>
		<g clipPath={`url(#dnF${k})`}>{k === 0 ? <><rect x={-70} y={20} width={140} height={80} fill="#3c7a3f" /><path d="M-52,20 V-26 H52 V20" fill="none" stroke="#e9e2cf" strokeWidth={6} /><circle cx={10} cy={44} r={11} fill="#efe9da" /></> : k === 1 ? <><circle cy={-24} r={24} fill="#caa27e" /><path d="M-46,90 Q-44,10 0,8 Q44,10 46,90Z" fill="#8e2a35" /><path d="M-24,-30 Q0,-62 24,-30 Q10,-40 -24,-30Z" fill="#2b1a12" /></> : <g transform="translate(0,66) scale(0.62)"><Trophy color="#dfe6f0" /></g>}<path d="M-64,-84 L10,-84 L-64,30Z" fill="#fff" opacity={0.10} /></g>
	</g>
);
export const Dining: React.FC<React.PropsWithChildren<{T: number; front?: React.ReactNode; dark?: number; chairs?: number[]}>> = ({T, children, front, dark = 0, chairs = [480, 960, 1440]}) => (
	<g>
		<defs>
			<linearGradient id="dnW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#35101f" /><stop offset="0.5" stopColor="#6d2431" /><stop offset="1" stopColor="#8a3a34" /></linearGradient>
			<radialGradient id="dnL"><stop offset="0" stopColor="#ffe9ae" stopOpacity="0.95" /><stop offset="0.35" stopColor="#ffc873" stopOpacity="0.42" /><stop offset="1" stopColor="#ffb14d" stopOpacity="0" /></radialGradient>
			<radialGradient id="dnV" cx="0.5" cy="0.46" r="0.72"><stop offset="0.45" stopColor="#12030c" stopOpacity="0" /><stop offset="1" stopColor="#12030c" stopOpacity="0.72" /></radialGradient>
			<linearGradient id="dnG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe39a" /><stop offset="0.35" stopColor="#c98d2e" /><stop offset="0.7" stopColor="#8a5a16" /><stop offset="1" stopColor="#e7b552" /></linearGradient>
			<linearGradient id="dnC" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d8424d" /><stop offset="0.35" stopColor="#b3222f" /><stop offset="1" stopColor="#6d0f1d" /></linearGradient>
			<linearGradient id="dnT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fffdf6" /><stop offset="1" stopColor="#e7dac4" /></linearGradient>
			<linearGradient id="dnD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9ddc8" /><stop offset="0.35" stopColor="#f6eedf" /><stop offset="1" stopColor="#a48f7c" /></linearGradient>
			<linearGradient id="dnN" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#071033" /><stop offset="1" stopColor="#2a4a94" /></linearGradient>
			<linearGradient id="dnP" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b3320" /><stop offset="1" stopColor="#2e170f" /></linearGradient>
			<pattern id="dnQ" width="96" height="120" patternUnits="userSpaceOnUse"><path d="M48,8 Q74,34 48,60 Q22,34 48,8Z M48,22 Q60,34 48,46 Q36,34 48,22Z M0,68 Q26,94 0,120 M96,68 Q70,94 96,120 M48,60 V74 M40,72 Q48,82 56,72" fill="none" stroke="#ffb48a" strokeWidth="2.6" opacity="0.17" /></pattern>
		</defs>
		<rect x={-300} y={-200} width={2520} height={1480} fill="url(#dnW)" /><rect x={-300} y={-200} width={2520} height={1480} fill="url(#dnQ)" />
		{/* wood panelling behind the table */}
		<rect x={-300} y={560} width={2520} height={260} fill="url(#dnP)" /><rect x={-300} y={548} width={2520} height={20} fill="#8a5a34" /><rect x={-300} y={548} width={2520} height={5} fill="#e0a868" opacity={0.7} />
		{new Array(14).fill(0).map((_, i) => <g key={i} transform={`translate(${-270 + i * 182},590)`}><rect width={150} height={190} rx={4} fill="#4a2818" stroke="#1d0d08" strokeWidth={5} /><path d="M6,184 V6 H144" stroke="#a86c40" strokeWidth={4} fill="none" opacity={0.6} /></g>)}
		<Frame x={262} y={310} k={0} /><Frame x={1658} y={310} k={1} /><Frame x={-60} y={330} k={2} /><Frame x={1980} y={330} k={2} />
		{/* window: a floodlit stadium outside */}
		<g transform="translate(960,250)">
			<rect x={-300} y={-210} width={600} height={360} fill="url(#dnN)" />
			{new Array(20).fill(0).map((_, i) => <circle key={i} cx={-280 + random(`sx${i}`) * 560} cy={-200 + random(`sy${i}`) * 110} r={1.6 + 1.6 * random(`sr${i}`)} fill="#fff" opacity={0.35 + 0.5 * Math.abs(Math.sin(T * 1.4 + i))} />)}
			<rect x={-300} y={-60} width={600} height={210} fill="#cfe2ff" opacity={0.2} />
			<path d="M-264,150 V62 Q-240,6 -160,-6 Q0,-34 160,-6 Q240,6 264,62 V150Z" fill="#3a4f92" stroke="#0a1230" strokeWidth={6} /><path d="M-160,-6 Q0,-34 160,-6 Q0,34 -160,-6Z" fill="#9fc2ff" opacity={0.75} />{new Array(11).fill(0).map((_, i) => <path key={i} d={`M${-230 + i * 46},${20 - 22 * Math.sin((i / 10) * 3.14)} V150`} stroke="#22346e" strokeWidth={5} />)}
			{[-236, -96, 96, 236].map((x, i) => <g key={x}><path d={`M${x},40 V-88`} stroke="#0c1536" strokeWidth={8} /><ellipse cx={x} cy={-98} rx={92} ry={70} fill="url(#dnL)" opacity={0.8} /><rect x={x - 30} y={-114} width={60} height={30} rx={4} fill="#fffbe6" />{[0, 1, 2].map((q) => <circle key={q} cx={x - 18 + q * 18} cy={-99} r={6} fill="#ffffff" />)}<path d={`M${x},-90 L${x - 90 + i * 50},150 L${x + 70 - i * 30},150Z`} fill="#fff8dc" opacity={0.10} /></g>)}
			<path d="M-300,-210 H-40 L-190,150 H-300Z" fill="#fff" opacity={0.06} />
			<path d="M0,-210 V150 M-300,-40 H300" stroke={INK} strokeWidth={17} /><path d="M0,-210 V150 M-300,-40 H300" stroke="#b9793f" strokeWidth={10} />
			<rect x={-304} y={-214} width={608} height={368} fill="none" stroke={INK} strokeWidth={28} /><rect x={-304} y={-214} width={608} height={368} fill="none" stroke="url(#dnG)" strokeWidth={18} />
			{[-1, 1].map((q) => <g key={q} transform={`scale(${q},1)`}><path d="M268,-250 Q320,-60 292,70 Q360,40 392,190 L470,190 L470,-250Z" fill="#6b1322" stroke={INK} strokeWidth={6} /><path d="M318,-240 Q352,-60 330,40 M374,-240 Q398,-40 392,90 M430,-240 V170" stroke="#a52a3a" strokeWidth={9} fill="none" opacity={0.75} /><path d="M276,60 Q340,44 470,70" stroke="url(#dnG)" strokeWidth={14} fill="none" /></g>)}
			<rect x={-480} y={-262} width={960} height={26} rx={13} fill="url(#dnG)" stroke={INK} strokeWidth={6} />
		</g>
		{/* wall lamps */}
		{[96, 1824].map((x) => <g key={x}><circle cx={x} cy={236} r={360} fill="url(#dnL)" opacity={0.62 + 0.05 * Math.sin(T * 7 + x)} /><path d={`M${x},330 V286`} stroke="#c98d2e" strokeWidth={9} /><path d={`M${x - 50},262 L${x - 30},186 H${x + 30} L${x + 50},262Z`} fill="#fff1c4" stroke={INK} strokeWidth={6} /><path d={`M${x - 34},254 L${x - 18},194 H${x - 6} L${x - 12},254Z`} fill="#fff" opacity={0.7} /><circle cx={x} cy={334} r={11} fill="#e7b552" stroke={INK} strokeWidth={5} /></g>)}
		{chairs.map((x) => <g key={x}>
			<path d={`M${x - 124},840 V452 Q${x - 124},392 ${x - 66},386 Q${x},352 ${x + 66},386 Q${x + 124},392 ${x + 124},452 V840Z`} fill="#000" opacity={0.28} transform="translate(16,12)" />
			<path d={`M${x - 118},840 V452 Q${x - 118},396 ${x - 64},388 Q${x},356 ${x + 64},388 Q${x + 118},396 ${x + 118},452 V840Z`} fill="url(#dnG)" stroke={INK} strokeWidth={7} />
			<path d={`M${x - 94},840 V470 Q${x - 92},420 ${x},410 Q${x + 92},420 ${x + 94},470 V840Z`} fill="url(#dnC)" stroke="#4a0812" strokeWidth={5} />
			{[[0, 470], [-48, 520], [48, 520], [0, 570], [-48, 620], [48, 620], [0, 670]].map(([a, b], i) => <g key={i}><path d={`M${x + a},${b} l-46,48 M${x + a},${b} l46,48`} stroke="#5d0a17" strokeWidth={3.4} opacity={0.6} /><circle cx={x + a} cy={b} r={6.5} fill="#f0747c" stroke="#5d0a17" strokeWidth={3} /></g>)}
		</g>)}
		{[262, 1658].map((x, i) => <circle key={x} cx={x} cy={610} r={210} fill="url(#dnL)" opacity={0.5 + 0.06 * Math.sin(T * 13 + i * 3)} />)}
		{children}
		{/* table: a closed cloth with folds */}
		<path d="M-300,836 V1300 H2220 V836Z" fill="url(#dnD)" />
		{new Array(24).fill(0).map((_, i) => <path key={i} d={`M${-290 + i * 108},838 Q${-262 + i * 108},1000 ${-300 + i * 108},1300 H${-236 + i * 108} Q${-216 + i * 108},1000 ${-240 + i * 108},838Z`} fill="#7d6650" opacity={0.12} />)}
		<path d="M-300,770 H2220 V838 H-300Z" fill="url(#dnT)" /><path d="M-300,770 H2220" stroke={INK} strokeWidth={7} /><path d="M-300,838 H2220" stroke="#7a6248" strokeWidth={6} /><rect x={-300} y={840} width={2520} height={26} fill="#5b452f" opacity={0.28} />
		<path d={`M-300,852 ${new Array(42).fill(0).map(() => 'q30,26 60,0').join(' ')}`} fill="none" stroke="#c9973a" strokeWidth={6} opacity={0.75} />
		{chairs.map((x) => <ellipse key={x} cx={x} cy={800} rx={210} ry={26} fill="#6b4a30" opacity={0.16} />)}
		{/* candles */}
		{[262, 1658].map((x, i) => { const fl = 1 + 0.12 * Math.sin(T * 13 + i * 3) + 0.06 * Math.sin(T * 29 + i); return <g key={x} transform={`translate(${x},806)`}><ellipse cy={6} rx={52} ry={12} fill="#6b4a30" opacity={0.35} /><path d="M-40,4 Q0,-16 40,4 L30,12 H-30Z" fill="url(#dnG)" stroke={INK} strokeWidth={5} /><rect x={-7} y={-64} width={14} height={64} fill="url(#dnG)" stroke={INK} strokeWidth={5} /><rect x={-13} y={-160} width={26} height={100} rx={4} fill="#fff6e0" stroke={INK} strokeWidth={5} /><path d={`M0,${-160 - 46 * fl} Q17,-184 0,-164 Q-17,-184 0,${-160 - 46 * fl}Z`} fill="#ffb02e" /><path d={`M0,${-160 - 28 * fl} Q8,-176 0,-165 Q-8,-176 0,${-160 - 28 * fl}Z`} fill="#fffbe0" /></g>; })}
		{front}
		<rect x={-300} y={-200} width={2520} height={1480} fill="url(#dnV)" />
		{dark > 0 && <rect x={-300} y={-200} width={2520} height={1480} fill="#070914" opacity={dark} />}
	</g>
);
export const Plate: React.FC<{x: number; y?: number}> = ({x, y = 802}) => <g transform={`translate(${x},${y})`}><ellipse cy={7} rx={104} ry={21} fill="#6b4a30" opacity={0.3} /><ellipse rx={96} ry={20} fill="#ffffff" stroke="#8d7c70" strokeWidth={4.5} /><ellipse rx={80} ry={15} fill="none" stroke="#d9a83c" strokeWidth={3} /><ellipse cy={1} rx={58} ry={10} fill="#dfe4ee" /><path d="M-128,18 V-14 M-134,-30 V-16 Q-128,-8 -122,-16 V-30 M-128,-30 V-14" stroke="#8b96aa" strokeWidth={5} fill="none" strokeLinecap="round" /><path d="M124,18 V-30 Q136,-16 128,0" stroke="#8b96aa" strokeWidth={6} fill="#b9c2d2" strokeLinecap="round" /></g>;
export const GBall: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 0.6, r = 0}) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><GoldenBall /></g>;
export {GoalShot, Gallery, Paint, ThroneRoom, mood, stroll, Erase, Rays, Rubber, Sky, Actor, Ball, Trophy, GoldenBall, Txt, clamp, lerp, inside, pop, seg};
