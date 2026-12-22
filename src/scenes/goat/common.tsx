/** Shared pieces of the long film "What If Messi AND Ronaldo Never Existed?" (16:9). */
import React from 'react';
import {random} from 'remotion';
import {STYLE} from '../../engine/style';
import {clamp, lerp} from '../../engine/util';
import {Ball, GoldenBall, Trophy} from '../../engine/props';
import {Actor, Txt, inside, pop, seg} from '../kit';

export * from './words';
export const INK = STYLE.outline;
export const F = STYLE.titleFont;
export const LIGHT = {dir: [-0.55, -0.6, 0.6] as [number, number, number], rim: '#fff0c8', rimAlpha: 0.7, shadow: '#2a1530', shadowAlpha: 0.24};
export const NIGHT = {dir: [-0.5, -0.65, 0.6] as [number, number, number], rim: '#cfe6ff', rimAlpha: 0.8, shadow: '#1a1530', shadowAlpha: 0.3};
export const SIL = {color: '#0b0d18', rim: '#ffd23f'};
export const shake = (T: number, hits: [number, number][]) => hits.reduce((a, [t0, amp]) => (inside(T, t0, t0 + 0.45) ? a + Math.sin(T * 105) * amp * (1 - (T - t0) / 0.45) : a), 0);

export const CrowdW: React.FC<{T: number; colors: string[]; y: number; rows?: number; bg?: string; hop?: number; dim?: number}> = ({T, colors, y, rows = 5, bg = '#101a3c', hop = 1, dim = 0.35}) => (
	<g>
		<rect width={1920} height={1080} fill={bg} />
		{[200, 700, 1220, 1720].map((x) => <g key={x}><circle cx={x} cy={y - 150} r={190} fill="#dfeaff" opacity={0.10} /><rect x={x - 70} y={y - 180} width={140} height={44} rx={10} fill="#f1f6ff" opacity={0.95} /></g>)}
		{new Array(rows).fill(0).map((_, r) => new Array(33).fill(0).map((__, i) => {
			const k = `${r}-${i}`;
			return <g key={k} transform={`translate(${i * 62 - 20 + (r % 2) * 31},${y + r * 66 - Math.abs(Math.sin(T * 5 + random(k) * 6)) * 11 * hop})`}><rect x={-23} y={9} width={46} height={60} rx={17} fill={colors[Math.floor(random(`c${k}`) * colors.length)]} /><circle r={18.5} fill={['#f0c6ac', '#c98d63', '#8a5a3c', '#e2b08c'][Math.floor(random(`h${k}`) * 4)]} /></g>;
		}))}
		<rect y={y - 60} width={1920} height={1080} fill={bg} opacity={dim} />
	</g>
);
export const Pitch: React.FC<{y: number; c?: string}> = ({y, c = '#3b943d'}) => (
	<g><rect x={-300} y={y} width={2520} height={1100} fill={c} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-300} y={y + 30 + i * 150} width={2520} height={75 + i * 8} fill="#fff" opacity={0.06} />)}<rect x={-300} y={y - 40} width={2520} height={46} fill="#0f1730" stroke={INK} strokeWidth={7} /></g>
);
export const Goal: React.FC<{x: number; y: number; w?: number; h?: number; bulge?: number}> = ({x, y, w: gw = 720, h = 330, bulge = 0}) => (
	<g transform={`translate(${x},${y})`}>
		<g stroke="#fff" strokeWidth={3} opacity={0.55} fill="none">{new Array(Math.round(gw / 40)).fill(0).map((_, i) => <path key={i} d={`M${-gw / 2 + i * 40},${-h} q${bulge * 26 * Math.sin((i / (gw / 40)) * 3.14)},${h / 2} 0,${h}`} />)}{new Array(Math.round(h / 40)).fill(0).map((_, i) => <path key={i} d={`M${-gw / 2},${-h + i * 40} H${gw / 2}`} />)}</g>
		<path d={`M${-gw / 2},6 V${-h} H${gw / 2} V6`} fill="none" stroke={INK} strokeWidth={28} strokeLinejoin="round" /><path d={`M${-gw / 2},6 V${-h} H${gw / 2} V6`} fill="none" stroke="#fff" strokeWidth={17} strokeLinejoin="round" />
	</g>
);

/** wipes its children away under a big rubber: `r` = box, from t0 for d seconds */
export const Erase: React.FC<React.PropsWithChildren<{id: string; T: number; t0: number; d?: number; r: [number, number, number, number]}>> = ({id, T, t0, d = 0.5, r, children}) => {
	const [x, y, ww, h] = r;
	const k = clamp((T - t0) / d);
	if (k <= 0) return <g>{children}</g>;
	const ex = x + ww * k;
	const ey = y + h / 2 + Math.sin(k * Math.PI * 5) * h * 0.42;
	return (
		<g>
			{k < 1 && <><clipPath id={`er${id}`}><path d={`M${ex + 40},${y - 900} L${ex - 30},${y + h * 0.3} L${ex + 50},${y + h * 0.6} L${ex - 10},${y + h + 900} H${x + ww + 2400} V${y - 900} Z`} /></clipPath><g clipPath={`url(#er${id})`}>{children}</g></>}
			{k < 1 && <Rubber x={ex} y={ey} a={-24 + Math.sin(k * 16) * 14} />}
			{T < t0 + d + 0.6 && new Array(16).fill(0).map((_, i) => { const q = clamp((T - t0 - random(`eq${id}${i}`) * d) / 0.6); return q > 0 && q < 1 ? <rect key={i} x={-9} y={-4} width={18} height={8} rx={4} fill="#ff9db0" opacity={1 - q} transform={`translate(${x + ww * random(`ex${id}${i}`) + q * 30},${y + h * (0.3 + 0.6 * random(`ey${id}${i}`)) + q * q * 190}) rotate(${i * 40 + q * 200})`} /> : null; })}
		</g>
	);
};
export const Rubber: React.FC<{x: number; y: number; a?: number; s?: number}> = ({x, y, a = -20, s = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${a}) scale(${s})`}><rect x={-90} y={-46} width={180} height={92} rx={20} fill="#ff8fa6" stroke={INK} strokeWidth={11} /><path d="M-10,-46 H70 a20,20 0 0 1 20,20 V26 a20,20 0 0 1 -20,20 H-10 Z" fill="#3f7fd8" stroke={INK} strokeWidth={11} /><rect x={-78} y={-34} width={52} height={14} rx={7} fill="#fff" opacity={0.6} /></g>
);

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
			<Txt x={a.length > 7 ? -285 : -265} y={16} s={a.length > 7 ? 48 : a.length > 4 ? 66 : 84} fill={inkA} stroke={inkA === '#fff' ? INK : '#fff'} sw={12}>{a}</Txt><Txt x={b.length > 7 ? 285 : 265} y={16} s={b.length > 7 ? 48 : b.length > 4 ? 66 : 84} fill={inkB} sw={12}>{b}</Txt>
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
export const Icon: React.FC<{k: 'WC' | 'EURO' | 'CL' | 'BALL'; s?: number}> = ({k, s = 1}) => (
	<g transform={`scale(${s})`}>
		{k === 'BALL' ? <g transform="translate(0,-34) scale(0.6)"><GoldenBall /></g> : k === 'CL' ? <g transform="scale(0.52)"><Trophy color="#dfe6f0" /></g> : k === 'EURO' ? <g><path d="M-30,-96 H30 Q34,-44 0,-34 Q-34,-44 -30,-96Z" fill="#c9d3e2" stroke={INK} strokeWidth={8} /><rect x={-8} y={-38} width={16} height={24} fill="#c9d3e2" stroke={INK} strokeWidth={6} /><rect x={-26} y={-16} width={52} height={16} rx={4} fill="#5b6478" stroke={INK} strokeWidth={6} /></g> : <g><path d="M-16,0 L-22,-14 Q-10,-40 -20,-60 L20,-60 Q10,-40 22,-14 L16,0Z" fill="#e8a91f" stroke={INK} strokeWidth={7} /><circle cy={-74} r={25} fill="#ffd23f" stroke={INK} strokeWidth={8} /><rect x={-20} y={-14} width={40} height={14} fill="#1f8a4c" stroke={INK} strokeWidth={5} /></g>}
	</g>
);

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
						return <g key={j} transform={`translate(${268 + j * 58},${off ? 84 + (T - h.off!) ** 2 * 1500 : 82}) rotate(${off ? (T - h.off!) * 300 : 0}) scale(${(h.t < T - 0.4 ? 1 : pop(T, h.t, 0.3)) * 0.72})`}><Icon k={h.k} /></g>;
					})}
					{gone && <path d="M16,48 H604" stroke="#ff3b2f" strokeWidth={9} strokeLinecap="round" />}
				</g>
			);
		})}
	</g>
);

/** candlelit restaurant with THE table; people sit behind it */
export const Dining: React.FC<React.PropsWithChildren<{T: number; front?: React.ReactNode; dark?: number; chairs?: number[]}>> = ({T, children, front, dark = 0, chairs = [560, 960, 1360]}) => (
	<g>
		<defs>
			<linearGradient id="dnW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5a1f2e" /><stop offset="1" stopColor="#8a3a34" /></linearGradient>
			<radialGradient id="dnL"><stop offset="0" stopColor="#ffdf9a" stopOpacity="0.75" /><stop offset="1" stopColor="#ffdf9a" stopOpacity="0" /></radialGradient>
		</defs>
		<rect x={-300} y={-200} width={2520} height={1480} fill="url(#dnW)" />
		{new Array(19).fill(0).map((_, i) => <rect key={i} x={-300 + i * 140} y={-200} width={8} height={1100} fill="#3a1220" opacity={0.35} />)}
		{/* window: a floodlit stadium outside */}
		<g transform="translate(960,250)"><rect x={-300} y={-210} width={600} height={360} rx={14} fill="#0e1a48" stroke={INK} strokeWidth={16} /><path d="M-260,140 V60 Q-240,0 -180,-10 H180 Q240,0 260,60 V140Z" fill="#26356f" stroke={INK} strokeWidth={9} />{[-190, -70, 70, 190].map((x) => <g key={x}><rect x={x - 5} y={-90} width={10} height={90} fill="#141c40" /><circle cx={x} cy={-96} r={17} fill="#fff7d0" /><circle cx={x} cy={-96} r={46} fill="#fff7d0" opacity={0.2} /></g>)}<path d="M0,-210 V150 M-300,-30 H300" stroke="#c98d4e" strokeWidth={13} /><rect x={-306} y={-216} width={612} height={372} rx={14} fill="none" stroke="#c98d4e" strokeWidth={16} /></g>
		{[260, 1660].map((x) => <g key={x}><circle cx={x} cy={230} r={300} fill="url(#dnL)" opacity={0.7 + 0.1 * Math.sin(T * 3 + x)} /><path d={`M${x - 46},260 L${x - 28},190 H${x + 28} L${x + 46},260Z`} fill="#ffe7b0" stroke={INK} strokeWidth={9} /><rect x={x - 9} y={260} width={18} height={50} fill="#c98d4e" stroke={INK} strokeWidth={7} /></g>)}
		{chairs.map((x) => <g key={x}><rect x={x - 110} y={400} width={220} height={420} rx={46} fill="#a3202c" stroke={INK} strokeWidth={13} /><rect x={x - 80} y={432} width={160} height={250} rx={34} fill="#c5303b" /></g>)}
		{children}
		<path d="M-300,770 H2220 V840 H-300Z" fill="#fffaf0" stroke={INK} strokeWidth={11} /><path d={`M-300,836 ${new Array(18).fill(0).map(() => 'q70,46 140,0').join(' ')} V1280 H-300Z`} fill="#efe4d2" stroke={INK} strokeWidth={9} />
		{front}
		{dark > 0 && <rect x={-300} y={-200} width={2520} height={1480} fill="#070914" opacity={dark} />}
	</g>
);
export const Plate: React.FC<{x: number; y?: number}> = ({x, y = 800}) => <g transform={`translate(${x},${y})`}><ellipse rx={92} ry={20} fill="#fff" stroke={INK} strokeWidth={7} /><ellipse rx={56} ry={11} fill="#dfe4ee" /><rect x={-128} y={-6} width={12} height={34} rx={5} fill="#b9c2d2" stroke={INK} strokeWidth={4} /><rect x={116} y={-6} width={12} height={34} rx={5} fill="#b9c2d2" stroke={INK} strokeWidth={4} /></g>;
export const GBall: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 0.6, r = 0}) => <g transform={`translate(${x},${y}) rotate(${r}) scale(${s})`}><GoldenBall /></g>;
export {Actor, Ball, Trophy, GoldenBall, Txt, clamp, lerp, inside, pop, seg};
