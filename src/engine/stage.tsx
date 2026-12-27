/** Painted sets for the 2D director scenes: supporters, stand, pitch, goal, sky, dining room, metal props. */
import React, {useState} from 'react';
import {continueRender, delayRender, random, staticFile} from 'remotion';
import {STYLE} from './style';
import {clamp, lerp} from './util';
import {CROWDS} from '../world/crowdIndex';

const INK = STYLE.outline;
const F = STYLE.titleFont;

/** a picture from public/ inside the SVG; the frame is not taken before it has loaded */
export const Raster: React.FC<{src: string; x: number; y: number; w: number; h: number; op?: number; flip?: boolean}> = (p) => <RasterOne key={p.src} {...p} />;
const RasterOne: React.FC<{src: string; x: number; y: number; w: number; h: number; op?: number; flip?: boolean}> = ({src, x, y, w, h, op = 1, flip}) => {
	const [hnd] = useState(() => delayRender(`raster ${src}`));
	const done = () => continueRender(hnd);
	return <image href={staticFile(src)} x={x} y={y} width={w} height={h} preserveAspectRatio="none" opacity={op} onLoad={done} onError={done} transform={flip ? `translate(${2 * x + w},0) scale(-1,1)` : undefined} />;
};

const crowdKey = (colors: string[]) => {
	const k = colors.map((c) => c.replace('#', '').toLowerCase()).join('');
	return CROWDS.includes(k) ? k : CROWDS[0];
};
const SW = 2700;
const SH = 300;
const BASE = 262;
const mixHex = (a: string, b: string, k: number) => {
	const n = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
	const [x, y] = [n(a), n(b)];
	return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`;
};

/** bank of floodlights with a soft glow and a cone of light */
const Bank: React.FC<{x: number; y: number; k: number; id: string; tilt?: number}> = ({x, y, k, id, tilt = 0}) => (
	<g transform={`translate(${x},${y}) rotate(${tilt})`}>
		<path d="M-70,20 L-420,980 H420 L70,20Z" fill={`url(#${id}cone)`} opacity={0.5 * k} />
		
		<rect x={-104} y={-40} width={208} height={80} rx={9} fill="#0b1124" stroke="#05070f" strokeWidth={6} />
		<ellipse rx={430} ry={270} fill={`url(#${id}glow)`} opacity={k} />
		{[0, 1].map((r) => [0, 1, 2, 3, 4].map((i) => <g key={`${r}${i}`}><circle cx={-78 + i * 39} cy={-18 + r * 36} r={14.5} fill="#ffffff" /><circle cx={-78 + i * 39} cy={-18 + r * 36} r={14.5} fill="none" stroke="#a9c8ff" strokeWidth={3} /></g>))}
	</g>
);

/** the stand behind the pitch. y = heads of the back row, floor = where the boards start. hop > 1.4: everybody is up */
export const Stand: React.FC<{T: number; colors: string[]; y: number; rows?: number; bg?: string; hop?: number; dim?: number; floor?: number; since?: number; calm?: number}> = ({T, colors, y, rows = 5, bg = '#101a3c', hop = 1, dim = 0.35, since, calm = 1e9}) => {
	const key = crowdKey(colors);
	const up = hop > 1.4;
	const id = `st${bg.slice(1)}`;
	const top = mixHex(bg, '#04060f', 0.62);
	const step = 68;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="0.45" stopColor={bg} /><stop offset="1" stopColor={mixHex(bg, '#000000', 0.35)} /></linearGradient>
				<radialGradient id={`${id}glow`}><stop offset="0" stopColor="#ffffff" stopOpacity="0.95" /><stop offset="0.22" stopColor="#dbe9ff" stopOpacity="0.5" /><stop offset="0.55" stopColor="#9fc2ff" stopOpacity="0.15" /><stop offset="1" stopColor="#9fc2ff" stopOpacity="0" /></radialGradient>
				<linearGradient id={`${id}cone`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6f0ff" stopOpacity="0.34" /><stop offset="1" stopColor="#e6f0ff" stopOpacity="0" /></linearGradient>
				<linearGradient id={`${id}far`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} stopOpacity="0.9" /><stop offset="1" stopColor={bg} stopOpacity="0.45" /></linearGradient>
				<linearGradient id={`${id}near`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(bg, '#04060f', 0.3)} stopOpacity="0" /><stop offset="0.2" stopColor={mixHex(bg, '#04060f', 0.3)} stopOpacity={Math.min(0.9, dim + 0.22)} /><stop offset="1" stopColor={mixHex(bg, '#04060f', 0.3)} stopOpacity={Math.max(0.02, dim - 0.16)} /></linearGradient>
			</defs>
			<rect x={-400} y={-400} width={2720} height={1900} fill={`url(#${id}sky)`} />
			{/* upper tier */}
			<Raster src={`crowd/${key}-far.webp`} x={-330} y={y - 178} w={2580} h={250} />
			<rect x={-400} y={y - 200} width={2720} height={262} fill={`url(#${id}far)`} />
			{/* roof edge with its girders */}
			<path d={`M-400,-400 H2320 V${y - 176} Q960,${y - 118} -400,${y - 176}Z`} fill={mixHex(bg, '#04060f', 0.72)} />
			<path d={`M-400,${y - 176} Q960,${y - 118} 2320,${y - 176}`} fill="none" stroke={mixHex(bg, '#ffffff', 0.34)} strokeWidth={5} />
			{new Array(15).fill(0).map((_, i) => <path key={i} d={`M${-260 + i * 176},-400 L${-215 + i * 170},${y - 150 - Math.abs(i - 7) * 3}`} stroke={mixHex(bg, '#ffffff', 0.13)} strokeWidth={6} />)}
			{[250, 700, 1220, 1670].map((x, i) => <Bank key={x} x={x} y={Math.max(20, y - 176)} k={0.9 + 0.1 * Math.sin(T * 9 + i * 2)} id={id} tilt={(960 - x) * 0.012} />)}
			{/* tier front with a light ribbon */}
			<rect x={-400} y={y + 36} width={2720} height={34} fill={mixHex(bg, '#04060f', 0.5)} />
			<rect x={-400} y={y + 36} width={2720} height={5} fill={mixHex(bg, '#ffffff', 0.5)} opacity={0.75} />
			{new Array(46).fill(0).map((_, i) => <rect key={i} x={-400 + i * 60} y={y + 50} width={38} height={9} rx={4} fill={colors[i % colors.length]} opacity={0.35 + 0.35 * Math.max(0, Math.sin(T * 3 - i * 0.5))} />)}
			{/* lower tier: rows of supporters, back to front */}
			{new Array(rows).fill(0).map((_, r) => {
				const s = lerp(0.84, 1.02, r / Math.max(1, rows - 1));
				const w = SW * s;
				const h = SH * s;
				const base = y + 96 + r * step + 34;
				return (
					<g key={r}>
						{[1, 0].map((g) => {
							const ph = r * 1.1 + g * 2.1;
							// the stand erupts from the front rows up, not all at once; the first jumps are the highest
							const d = since === undefined ? 9 : T - since - (rows - 1 - r) * 0.055 - g * 0.09;
							const on = up && d > 0 && T < calm + r * 0.07 + g * 0.13;
							const amp = 26 * Math.min(1.2, hop / 2) * (1 + 0.9 * Math.exp(-d * 1.5)) * (1 - 0.8 * clamp((T - calm + 0.15) / 0.3));
							const jump = Math.abs(Math.sin((since === undefined ? T : d) * 6.6 + (since === undefined ? ph : g * 0.7)));
							const dy = on ? -Math.pow(jump, 0.8) * amp : Math.sin(T * 2.1 + ph) * 4 * hop + Math.abs(Math.sin(T * 3.3 + ph * 1.7)) * -3 * hop;
							const dx = Math.sin(T * (on ? 3.2 : 1.2) + ph * 2) * (on ? 9 : 7);
							return <Raster key={g} src={`crowd/${key}-${r % 3}${g}${on ? 'c' : 's'}.webp`} x={960 - w / 2 + ((r * 83) % 120) - 60 + dx} y={base - BASE * s + dy} w={w} h={h} flip={r >= 3} />;
						})}
						<rect x={-400} y={y + 60} width={2720} height={r * step + 150} fill={bg} opacity={0.1} />
					</g>
				);
			})}
			<rect x={-400} y={y - 40} width={2720} height={620} fill={`url(#${id}near)`} />
			{/* phone and camera flashes */}
			{new Array(up ? 12 : 5).fill(0).map((_, i) => {
				const n = Math.floor(T * 2.6 + i * 0.37);
				const k = 1 - ((T * 2.6 + i * 0.37) % 1) * 3.4;
				if (k <= 0) return null;
				const x = random(`fx${i}${n}`) * 1960 - 20;
				const yy = y - 80 + random(`fy${i}${n}`) * 380;
				return <g key={i} transform={`translate(${x},${yy}) scale(${0.5 + 0.7 * random(`fs${i}${n}`)})`} opacity={k}><circle r={40} fill="#dff0ff" opacity={0.22} /><circle r={19} fill="#eef7ff" opacity={0.5} /><circle r={7} fill="#fff" /></g>;
			})}
		</g>
	);
};

/** perspective pitch with mowing bands, blades, chalk and the boards. lines: 'box' = penalty area round a goal at gx/gy, 'mid' = centre circle */
export const Grass: React.FC<{y: number; c?: string; T?: number; lines?: 'box' | 'mid' | 'none'; gx?: number; gy?: number; gw?: number; board?: string; night?: boolean}> = ({y, c = '#3b943d', T = 0, lines = 'mid', gx = 960, gy, gw = 720, board = '#ffd23f', night = true}) => {
	const h = 1400 - y;
	const id = `gr${c.slice(1)}${Math.round(y)}`;
	const bands = [0, 26, 62, 112, 182, 280, 420, 620, 900];
	const L = 'rgba(255,255,255,0.8)';
	const g0 = gy ?? y + 92;
	return (
		<g>
			<defs>
				<linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(c, '#07231a', 0.34)} /><stop offset="0.16" stopColor={mixHex(c, '#0a2a18', 0.08)} /><stop offset="0.45" stopColor={mixHex(c, '#d8ff8a', 0.1)} /><stop offset="1" stopColor={mixHex(c, '#06200f', 0.4)} /></linearGradient>
				<radialGradient id={`${id}p`}><stop offset="0" stopColor="#f4ffc9" stopOpacity="0.32" /><stop offset="0.6" stopColor="#e9ffb0" stopOpacity="0.1" /><stop offset="1" stopColor="#e9ffb0" stopOpacity="0" /></radialGradient>
				<linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={board} stopOpacity="0.3" /><stop offset="1" stopColor={board} stopOpacity="0" /></linearGradient>
			</defs>
			<rect x={-400} y={y} width={2720} height={h} fill={`url(#${id}g)`} />
			{bands.slice(0, -1).map((b, i) => i % 2 === 0 && <rect key={b} x={-400} y={y + b} width={2720} height={bands[i + 1] - b} fill="#e6ffb0" opacity={0.085} />)}
			<Raster src="crowd/grass.webp" x={-340} y={y} w={2600} h={560} />
			<ellipse cx={lines === 'box' ? gx : 960} cy={y + 190} rx={1100} ry={190} fill={`url(#${id}p)`} />
			{lines === 'mid' && (
				<g fill="none" stroke={L}>
					<path d={`M-400,${y + 34} H2320`} strokeWidth={6} />
					<path d={`M960,${y + 34} L952,${y + 420}`} strokeWidth={7} opacity={0.85} />
					<ellipse cx={956} cy={y + 205} rx={690} ry={104} strokeWidth={8} opacity={0.85} />
				</g>
			)}
			{lines === 'box' && (() => {
				const quad = (a: number, d: number, k: number, lw: number) => <path d={`M${gx - a},${g0} L${gx - a - k},${g0 + d} H${gx + a + k * 0.8} L${gx + a},${g0}`} strokeWidth={lw} />;
				return (
					<g fill="none" stroke={L} strokeLinejoin="round">
						<path d={`M-400,${g0} H2320`} strokeWidth={6} />
						{quad(gw * 0.72, 44, 60, 6)}
						{quad(gw * 1.25, 176, 300, 9)}
						<ellipse cx={gx - 20} cy={g0 + 108} rx={11} ry={5} fill={L} stroke="none" />
					</g>
				);
			})()}
			{/* LED boards */}
			<rect x={-400} y={y - 50} width={2720} height={54} fill="#0a0f20" />
			<rect x={-400} y={y - 46} width={2720} height={44} fill={mixHex(board, '#0a0f20', 0.82)} />
			<g opacity={0.8}>{new Array(7).fill(0).map((_, i) => <text key={i} x={-460 + i * 470 - ((T * 46) % 470)} y={y - 12} fontFamily={F} fontSize={33} letterSpacing={5} fill={i % 2 ? '#ffffff' : board} opacity={0.4}>{i % 2 ? 'WHAT IF…?' : 'PARALLEL PITCH'}</text>)}</g>
			<rect x={-400} y={y - 50} width={2720} height={5} fill="#5d6a8c" /><rect x={-400} y={y + 1} width={2720} height={5} fill="#050a14" />
			<rect x={-400} y={y + 6} width={2720} height={46} fill={`url(#${id}s)`} />
			{night && <rect x={-400} y={y} width={2720} height={h} fill="#0a1440" opacity={0.07} />}
		</g>
	);
};

/** goal with depth: back net, side nets, round posts. bulge 0..1 pushes the net at (bx, by) given in goal space */
export const GoalNet: React.FC<{x: number; y: number; w?: number; h?: number; bulge?: number; bx?: number; by?: number}> = ({x, y, w: gw = 720, h = 330, bulge = 0, bx, by}) => {
	const L = -gw / 2;
	const R = gw / 2;
	const k = gw / 720;
	const bt = -h + 40 * k; // back top
	const bb = -30 * k; // back foot
	const bl = L + 46 * k;
	const br = R - 46 * k;
	const px = bx ?? 0;
	const py = by ?? -h * 0.5;
	const push = (X: number, Y: number): [number, number] => {
		if (!bulge) return [X, Y];
		const d = Math.hypot((X - px) / (gw * 0.2), (Y - py) / (h * 0.36));
		const f = bulge * Math.exp(-d * d) * 46 * k;
		return [X + f * 0.55 * Math.sign(X - px || 1) * Math.min(1, d), Y - f * 0.55 + f * 0.2];
	};
	const line = (pts: [number, number][]) => pts.map((p, i) => { const [a, b] = push(...p); return `${i ? 'L' : 'M'}${a.toFixed(1)},${b.toFixed(1)}`; }).join('');
	const nx = Math.round(gw / 34);
	const ny = Math.round(h / 32);
	const d: string[] = [];
	for (let i = 0; i <= nx; i++) { const X = lerp(bl, br, i / nx); d.push(line(new Array(9).fill(0).map((_, j) => [X, lerp(bt, bb, j / 8)] as [number, number]))); d.push(`M${lerp(L, R, i / nx).toFixed(1)},${-h}L${X.toFixed(1)},${bt.toFixed(1)}`); }
	for (let j = 0; j <= ny; j++) { const Y = lerp(bt, bb, j / ny); d.push(line(new Array(17).fill(0).map((_, i) => [lerp(bl, br, i / 16), Y] as [number, number]))); const Y0 = lerp(-h, 0, j / ny); d.push(`M${L},${Y0.toFixed(1)}L${bl},${Y.toFixed(1)}M${R},${Y0.toFixed(1)}L${br},${Y.toFixed(1)}`); }
	for (const q of [0.33, 0.66]) d.push(`M${lerp(L, bl, q)},${lerp(-h, bt, q)}L${lerp(L, bl, q)},${lerp(0, bb, q)}M${lerp(R, br, q)},${lerp(-h, bt, q)}L${lerp(R, br, q)},${lerp(0, bb, q)}M${lerp(L, bl, q)},${lerp(-h, bt, q)}H${lerp(R, br, q)}`);
	const post = `M${L},4 V${-h} H${R} V4`;
	return (
		<g transform={`translate(${x},${y})`}>
			<path d={`M${L - 10},6 L${bl},${bb} H${br} L${R + 10},6Z`} fill="#04110a" opacity={0.28} />
			<path d={`M${L},0 V${-h} H${R} V0 L${br},${bb} H${bl}Z`} fill="#dfeaff" opacity={0.07} />
			<path d={d.join('')} fill="none" stroke="#f2f7ff" strokeWidth={2.4} opacity={0.62} />
			<path d={`M${bl},${bb} V${bt} H${br} V${bb}`} fill="none" stroke="#9fb0cc" strokeWidth={6} opacity={0.8} />
			<path d={`M${bl},${bb} H${br}`} stroke="#9fb0cc" strokeWidth={5} opacity={0.6} />
			<path d={`M${L},8 l150,26 M${R},8 l150,26`} stroke="#04110a" strokeWidth={13} opacity={0.22} strokeLinecap="round" />
			<path d={post} fill="none" stroke={INK} strokeWidth={25} strokeLinejoin="round" strokeLinecap="round" />
			<path d={post} fill="none" stroke="#c4cfe2" strokeWidth={17} strokeLinejoin="round" strokeLinecap="round" />
			<path d={`M${L - 3},4 V${-h - 3} H${R - 3} V4`} fill="none" stroke="#ffffff" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round" />
		</g>
	);
};

/** puffy cloud: lit top, shaded belly */
const Cloud: React.FC<{x: number; y: number; s: number; id: string; c?: string; shade?: string}> = ({x, y, s, id, c = '#ffffff', shade = '#b9d3ee'}) => {
	const b = [[-120, 6, 46], [-70, -26, 60], [-4, -48, 76], [72, -24, 62], [128, 8, 44], [20, 4, 64], [-40, 10, 56]];
	return (
		<g transform={`translate(${x},${y}) scale(${s})`}>
			<clipPath id={id}><rect x={-240} y={-200} width={480} height={236} /></clipPath>
			<g clipPath={`url(#${id})`}>{b.map(([a, d, r], i) => <circle key={i} cx={a} cy={d + 12} r={r} fill={shade} />)}{b.map(([a, d, r], i) => <circle key={`t${i}`} cx={a - 7} cy={d - 5} r={r * 0.9} fill={c} />)}</g>
		</g>
	);
};
/** open-air backdrop: gradient sky, sun glow, clouds, hills and a stadium on the horizon */
export const Sky: React.FC<{T: number; horizon: number; mood?: 'day' | 'dusk'; stadium?: number}> = ({T, horizon, mood = 'day', stadium = 1440}) => {
	const P = mood === 'day' ? {a: '#2f86d6', b: '#8fd0f6', c: '#e6f7ff', sun: '#fff7d0', h1: '#7fb7cf', h2: '#5e9f7c', h3: '#3f8a52', cl: '#ffffff', sh: '#bcd6ef'} : {a: '#4b3b8f', b: '#ee8a5b', c: '#ffd691', sun: '#fff0b8', h1: '#a56a80', h2: '#7a5270', h3: '#4e4a55', cl: '#ffe2c4', sh: '#d8907f'};
	const id = `sk${mood}`;
	return (
		<g>
			<defs><linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={P.a} /><stop offset="0.6" stopColor={P.b} /><stop offset="1" stopColor={P.c} /></linearGradient><radialGradient id={`${id}s`}><stop offset="0" stopColor={P.sun} stopOpacity="1" /><stop offset="0.14" stopColor={P.sun} stopOpacity="0.95" /><stop offset="0.2" stopColor={P.sun} stopOpacity="0.4" /><stop offset="1" stopColor={P.sun} stopOpacity="0" /></radialGradient></defs>
			<rect x={-400} y={-400} width={2720} height={horizon + 420} fill={`url(#${id}a)`} />
			<circle cx={mood === 'day' ? 1640 : 1180} cy={mood === 'day' ? 150 : horizon - 120} r={460} fill={`url(#${id}s)`} />
			{[0, 1, 2, 3, 4].map((i) => <Cloud key={i} id={`${id}c${i}`} x={((i * 560 + T * (10 + i * 3) + 180) % 2700) - 380} y={horizon * (0.12 + 0.15 * ((i * 2) % 4))} s={0.75 + 0.3 * ((i * 3) % 3)} c={P.cl} shade={P.sh} />)}
			<path d={`M-400,${horizon + 6} V${horizon - 90} Q-100,${horizon - 190} 260,${horizon - 96} T900,${horizon - 110} T1560,${horizon - 90} T2320,${horizon - 130} V${horizon + 6}Z`} fill={P.h1} />
			<g transform={`translate(${stadium},${horizon - 34})`}><path d="M-250,20 L-222,-84 Q0,-138 222,-84 L250,20Z" fill={mixHex(P.h1, '#ffffff', 0.45)} /><path d="M-222,-84 Q0,-138 222,-84 Q0,-46 -222,-84Z" fill={mixHex(P.h1, '#22304a', 0.4)} />{new Array(13).fill(0).map((_, i) => <path key={i} d={`M${-210 + i * 35},${-78 - 26 * Math.sin((i / 12) * 3.14)} L${-236 + i * 39},18`} stroke={mixHex(P.h1, '#22304a', 0.25)} strokeWidth={5} />)}{[-250, 250].map((x) => <g key={x}><path d={`M${x},20 V-190`} stroke={mixHex(P.h1, '#22304a', 0.45)} strokeWidth={7} /><rect x={x - 30} y={-214} width={60} height={34} rx={5} fill={mixHex(P.h1, '#ffffff', 0.7)} /></g>)}</g>
			<path d={`M-400,${horizon + 6} V${horizon - 40} Q0,${horizon - 96} 420,${horizon - 34} T1240,${horizon - 44} T2320,${horizon - 60} V${horizon + 6}Z`} fill={P.h2} />
			{new Array(34).fill(0).map((_, i) => { const x = -300 + i * 78 + random(`tr${i}`) * 40; const s = 0.6 + random(`ts${i}`) * 0.7; return <g key={i} transform={`translate(${x},${horizon + 2}) scale(${s})`}><circle cy={-30} r={26} fill={P.h3} /><circle cx={16} cy={-20} r={20} fill={P.h3} /><circle cx={-8} cy={-38} r={14} fill="#ffffff" opacity={0.12} /></g>; })}
		</g>
	);
};

/** show backdrop: glowing centre, soft turning beams, dot screen, floating dust and a lit floor */
export const Rays: React.FC<{T: number; c: string; x?: number; y?: number; spin?: number; floor?: number; n?: number}> = ({T, c, x = 960, y = 600, spin = 8, floor = 960, n = 12}) => {
	const id = `ry${c.slice(1)}`;
	return (
		<g>
			<defs>
				<radialGradient id={`${id}b`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={1250}><stop offset="0" stopColor={mixHex(c, '#ffffff', 0.38)} /><stop offset="0.35" stopColor={mixHex(c, '#ffffff', 0.08)} /><stop offset="1" stopColor={mixHex(c, '#04040f', 0.62)} /></radialGradient>
				<linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.2" /></linearGradient>
				<radialGradient id={`${id}f`}><stop offset="0" stopColor={mixHex(c, '#ffffff', 0.55)} stopOpacity="0.85" /><stop offset="1" stopColor={mixHex(c, '#ffffff', 0.4)} stopOpacity="0" /></radialGradient>
				<pattern id={`${id}d`} width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><circle cx="17" cy="17" r="4.6" fill="#fff" /></pattern>
				<linearGradient id={`${id}m`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.8" /><stop offset="0.45" stopColor="#fff" stopOpacity="0" /><stop offset="0.65" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#fff" stopOpacity="0.8" /></linearGradient>
				<mask id={`${id}k`}><rect x={-200} y={-200} width={2320} height={1480} fill={`url(#${id}m)`} /></mask>
			</defs>
			<rect x={-300} y={-300} width={2520} height={1700} fill={`url(#${id}b)`} />
			{new Array(n).fill(0).map((_, i) => <path key={i} d="M0,0 L-210,-1700 L210,-1700Z" fill={`url(#${id}r)`} transform={`translate(${x},${y}) rotate(${(i * 360) / n + T * spin})`} />)}
			<rect x={-200} y={-200} width={2320} height={1480} fill={`url(#${id}d)`} mask={`url(#${id}k)`} opacity={0.1} />
			<rect x={-300} y={floor} width={2520} height={500} fill={mixHex(c, '#04040f', 0.55)} opacity={0.85} /><rect x={-300} y={floor} width={2520} height={5} fill={mixHex(c, '#ffffff', 0.5)} opacity={0.6} />
			<ellipse cx={x} cy={floor + 70} rx={760} ry={90} fill={`url(#${id}f)`} opacity={0.7} />
			{new Array(26).fill(0).map((_, i) => { const q = (random(`ryq${i}`) + T * (0.04 + 0.05 * random(`ryv${i}`))) % 1; return <circle key={i} cx={random(`ryx${i}`) * 1960 - 20 + Math.sin(T * 0.7 + i) * 24} cy={1100 - q * 1150} r={2.5 + 6 * random(`ryr${i}`)} fill="#fff" opacity={0.36 * Math.sin(q * Math.PI)} />; })}
		</g>
	);
};

/** wood, gold, stone and light used by the indoor sets */
export const Paint: React.FC = () => (
	<defs>
		<linearGradient id="pGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9a6" /><stop offset="0.3" stopColor="#d79a34" /><stop offset="0.65" stopColor="#8f5d17" /><stop offset="1" stopColor="#edc062" /></linearGradient>
		<linearGradient id="pWood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a5530" /><stop offset="0.5" stopColor="#6a3d20" /><stop offset="1" stopColor="#42230f" /></linearGradient>
		<linearGradient id="pDark" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3a2115" /><stop offset="1" stopColor="#170b07" /></linearGradient>
		<radialGradient id="pLamp"><stop offset="0" stopColor="#fff2c9" stopOpacity="0.95" /><stop offset="0.3" stopColor="#ffd98c" stopOpacity="0.42" /><stop offset="1" stopColor="#ffc566" stopOpacity="0" /></radialGradient>
		<linearGradient id="pCone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff1c4" stopOpacity="0.62" /><stop offset="1" stopColor="#fff1c4" stopOpacity="0" /></linearGradient>
		<linearGradient id="pRed" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#d8424d" /><stop offset="0.4" stopColor="#b3222f" /><stop offset="1" stopColor="#6d0f1d" /></linearGradient>
		<linearGradient id="pStone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#f3e3cc" /><stop offset="0.35" stopColor="#d9bf9e" /><stop offset="1" stopColor="#7e5f4b" /></linearGradient>
		<radialGradient id="pVig" cx="0.5" cy="0.48" r="0.72"><stop offset="0.45" stopColor="#05040c" stopOpacity="0" /><stop offset="1" stopColor="#05040c" stopOpacity="0.7" /></radialGradient>
		<pattern id="pGrain" width="260" height="38" patternUnits="userSpaceOnUse"><path d="M0,8 Q70,2 130,9 T260,8 M0,20 Q50,27 120,19 T260,21 M0,31 Q90,26 150,33 T260,31" fill="none" stroke="#1d0d06" strokeWidth="2" opacity="0.4" /></pattern>
	</defs>
);
/** throne hall: columns, banners, marble steps, a carpet and the empty throne */
export const ThroneRoom: React.FC<{T: number}> = ({T}) => (
	<g>
		<Paint />
		<defs><linearGradient id="trW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2a0a16" /><stop offset="0.6" stopColor="#6b1725" /><stop offset="1" stopColor="#8c2a2c" /></linearGradient></defs>
		<rect x={-400} y={-400} width={2720} height={1900} fill="url(#trW)" />
		{new Array(9).fill(0).map((_, i) => <path key={i} d={`M${-250 + i * 300},1000 V240 Q${-160 + i * 300},90 ${-70 + i * 300},240 V1000Z`} fill="#1b0610" opacity={0.42} />)}
		<circle cx={960} cy={470} r={860} fill="url(#pLamp)" opacity={0.62} />
		{[-1, 1].map((q) => [430, 790].map((d, i) => <g key={`${q}${d}`} transform={`translate(${960 + q * d},0)`}><rect x={-52} y={-60} width={104} height={960} fill="url(#pStone)" stroke={INK} strokeWidth={6} />{[-28, -4, 20].map((x) => <path key={x} d={`M${x},-60 V900`} stroke="#6b4c3a" strokeWidth={5} opacity={0.45} />)}<rect x={-74} y={862} width={148} height={56} rx={6} fill="url(#pStone)" stroke={INK} strokeWidth={6} /><rect x={-72} y={70} width={144} height={34} rx={6} fill="url(#pGold)" stroke={INK} strokeWidth={6} />{i === 0 && <g transform={`translate(${q * -2},150)`}><path d="M-46,0 H46 V300 L0,262 L-46,300Z" fill="url(#pRed)" stroke={INK} strokeWidth={6} /><path d="M-46,0 H46" stroke="url(#pGold)" strokeWidth={16} /><path d="M-26,140 L-32,104 L-14,120 L0,96 L14,120 L32,104 L26,140Z" fill="#ffd23f" /></g>}</g>))}
		<rect x={-400} y={900} width={2720} height={500} fill="#4a1a1e" />{new Array(13).fill(0).map((_, i) => <path key={i} d={`M960,700 L${-1500 + i * 410},1400`} stroke="#e8c9a0" strokeWidth={4} opacity={0.12} />)}
		<path d="M430,1140 L500,1010 H1420 L1490,1140Z" fill="url(#pStone)" stroke={INK} strokeWidth={7} /><path d="M520,1012 L580,920 H1340 L1400,1012Z" fill="#ead6ba" stroke={INK} strokeWidth={7} />
		<path d="M770,1200 L800,920 H1120 L1150,1200Z" fill="url(#pRed)" /><path d="M770,1200 L800,920 M1150,1200 L1120,920" stroke="url(#pGold)" strokeWidth={12} />
		{/* throne */}
		<path d="M706,944 V330 Q706,214 830,206 Q960,120 1090,206 Q1214,214 1214,330 V944Z" fill="#000" opacity={0.3} transform="translate(22,14)" />
		<path d="M700,944 V330 Q700,214 826,204 Q960,112 1094,204 Q1220,214 1220,330 V944Z" fill="url(#pGold)" stroke={INK} strokeWidth={8} />
		<path d="M744,944 V350 Q746,262 850,250 Q960,180 1070,250 Q1174,262 1176,350 V944Z" fill="url(#pRed)" stroke="#4a0812" strokeWidth={6} />
		{[[960, 330], [860, 400], [1060, 400], [960, 470], [860, 540], [1060, 540], [960, 610], [860, 680], [1060, 680]].map(([a, b], i) => <g key={i}><path d={`M${a},${b} l-94,66 M${a},${b} l94,66`} stroke="#5d0a17" strokeWidth={4} opacity={0.55} /><circle cx={a} cy={b} r={9} fill="#f0747c" stroke="#5d0a17" strokeWidth={4} /></g>)}
		{[-1, 1].map((q) => <g key={q} transform={`translate(${960 + q * 258},0)`}><circle cy={300} r={30} fill="url(#mBal)" stroke={INK} strokeWidth={6} /><rect x={-34} y={690} width={68} height={250} rx={12} fill="url(#pGold)" stroke={INK} strokeWidth={7} /><circle cy={690} r={40} fill="url(#mBal)" stroke={INK} strokeWidth={7} /></g>)}
		<Metal /><circle cx={960} cy={150} r={38} fill="url(#mBal)" stroke={INK} strokeWidth={7} />
		{[-1, 1].map((q) => { const fl = 1 + 0.13 * Math.sin(T * 12 + q) + 0.07 * Math.sin(T * 31); return <g key={q} transform={`translate(${960 + q * 610},560)`}><circle cy={-60} r={250} fill="url(#pLamp)" opacity={0.8 * fl} /><path d="M-36,-20 H36 L18,40 H-18Z M-7,40 H7 V360 H-7Z" fill="url(#pGold)" stroke={INK} strokeWidth={6} /><path d={`M0,${-96 * fl} Q46,-46 0,-18 Q-46,-46 0,${-96 * fl}Z`} fill="#ff9d2e" /><path d={`M0,${-66 * fl} Q22,-38 0,-20 Q-22,-38 0,${-66 * fl}Z`} fill="#fff3b0" /></g>; })}
		{new Array(18).fill(0).map((_, i) => { const q = (random(`tq${i}`) + T * 0.07) % 1; return <circle key={i} cx={360 + random(`tx${i}`) * 1200} cy={1000 - q * 900} r={2 + 4 * random(`tz${i}`)} fill="#ffe9ae" opacity={0.55 * Math.sin(q * Math.PI)} />; })}
		<rect x={-400} y={-400} width={2720} height={1900} fill="url(#pVig)" />
	</g>
);
/** gallery wall with a picture light; children = the picture (drawn in its own 1300x700 frame outside) */
export const Gallery: React.FC<{T: number; x: number; c?: string}> = ({x, c = '#25365f'}) => (
	<g>
		<Paint />
		<defs><linearGradient id="gaW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex(c, '#05070f', 0.5)} /><stop offset="1" stopColor={mixHex(c, '#ffffff', 0.06)} /></linearGradient><pattern id="gaP" width="120" height="150" patternUnits="userSpaceOnUse"><path d="M60,10 Q92,46 60,82 Q28,46 60,10Z M60,30 Q76,46 60,62 Q44,46 60,30Z M0,85 Q32,121 0,157 M120,85 Q88,121 120,157" fill="none" stroke="#a9c0ff" strokeWidth="3" opacity="0.14" /></pattern></defs>
		<rect x={-400} y={-400} width={2720} height={1900} fill="url(#gaW)" /><rect x={-400} y={-400} width={2720} height={1900} fill="url(#gaP)" />
		<path d={`M${x - 120},-60 L${x - 900},1100 H${x + 900} L${x + 120},-60Z`} fill="url(#pCone)" opacity={0.55} />
		<rect x={-400} y={910} width={2720} height={400} fill="url(#pWood)" /><rect x={-400} y={910} width={2720} height={400} fill="url(#pGrain)" /><rect x={-400} y={896} width={2720} height={22} fill="#a56b3d" stroke={INK} strokeWidth={5} />
		{new Array(9).fill(0).map((_, i) => <rect key={i} x={-330 + i * 300} y={950} width={250} height={240} rx={5} fill="none" stroke="#2b1409" strokeWidth={8} opacity={0.7} />)}
		<ellipse cx={x} cy={1000} rx={620} ry={110} fill="url(#pLamp)" opacity={0.4} />
	</g>
);

/* ---------------------------------------------- metal ---------------------------------------------- */
export const Metal: React.FC = () => (
	<defs>
		<linearGradient id="mSil" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8d9ab4" /><stop offset="0.2" stopColor="#f7fbff" /><stop offset="0.42" stopColor="#c3cee0" /><stop offset="0.62" stopColor="#7f8ca8" /><stop offset="0.82" stopColor="#dde6f4" /><stop offset="1" stopColor="#6d7994" /></linearGradient>
		<linearGradient id="mGol" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#b8780f" /><stop offset="0.22" stopColor="#fff0a0" /><stop offset="0.45" stopColor="#f3b62a" /><stop offset="0.66" stopColor="#b87410" /><stop offset="0.84" stopColor="#ffd75a" /><stop offset="1" stopColor="#8f5a0a" /></linearGradient>
		<radialGradient id="mBal" cx="0.34" cy="0.28" r="0.85"><stop offset="0" stopColor="#fffbe0" /><stop offset="0.2" stopColor="#ffe27a" /><stop offset="0.55" stopColor="#f0ac1f" /><stop offset="0.85" stopColor="#a9640b" /><stop offset="1" stopColor="#7c4506" /></radialGradient>
		<radialGradient id="mWhi" cx="0.36" cy="0.3" r="0.8"><stop offset="0.35" stopColor="#ffffff" stopOpacity="0" /><stop offset="0.75" stopColor="#4a4f78" stopOpacity="0.22" /><stop offset="1" stopColor="#1c1e3c" stopOpacity="0.55" /></radialGradient>
	</defs>
);
const Glint: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => <path d="M0,-22 L3.4,-3.4 L22,0 L3.4,3.4 L0,22 L-3.4,3.4 L-22,0 L-3.4,-3.4Z" fill="#fff" transform={`translate(${x},${y}) scale(${s})`} />;
/** golden ball on its rock: panels, reflections, sparkle */
export const GoldBall: React.FC = () => (
	<g>
		<Metal />
		<path d="M-40,28 L-34,-8 Q-10,-20 6,-13 Q26,-20 36,-6 L42,28Z" fill="#3a3340" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d="M-30,24 L-26,-2 L-8,-10 L-14,24Z" fill="#5d5366" /><path d="M14,24 L20,-8 L32,0 L36,24Z" fill="#241f2b" />
		<circle cy={-62} r={52} fill="url(#mBal)" stroke={INK} strokeWidth={6.5} />
		<g fill="none" stroke="#8a5206" strokeWidth={3.4} opacity={0.85}><path d="M0,-84 L20,-69 L12,-46 L-12,-46 L-20,-69Z" fill="#c07d12" fillOpacity={0.55} /><path d="M0,-84 V-113 M20,-69 L48,-78 M12,-46 L30,-22 M-12,-46 L-30,-22 M-20,-69 L-48,-78" /><path d="M-26,-106 Q0,-96 26,-106 M46,-86 Q40,-60 48,-44 M-46,-86 Q-40,-60 -48,-44 M-24,-17 Q0,-30 24,-17" /></g>
		<path d="M-34,-92 Q-22,-106 -6,-108" stroke="#fffdf0" strokeWidth={8} strokeLinecap="round" fill="none" opacity={0.95} /><path d="M36,-34 Q26,-22 12,-17" stroke="#ffdf8a" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7} />
		<Glint x={-26} y={-88} s={0.8} />
	</g>
);
/** big-eared cup */
export const Cup: React.FC<{color?: string}> = ({color = '#ffc531'}) => {
	const silver = parseInt(color.slice(5, 7), 16) > 150;
	const g = silver ? 'url(#mSil)' : 'url(#mGol)';
	const ear = 'M-58,-168 Q-112,-176 -104,-126 Q-96,-86 -46,-84';
	return (
		<g>
			<Metal />
			{[1, -1].map((q) => <g key={q} transform={`scale(${q},1)`}><path d={ear} fill="none" stroke={INK} strokeWidth={21} strokeLinecap="round" /><path d={ear} fill="none" stroke={silver ? '#b9c5d9' : '#e8a821'} strokeWidth={11} strokeLinecap="round" /><path d="M-66,-167 Q-106,-168 -100,-128" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" opacity={0.9} /></g>)}
			<path d="M-66,-182 H66 Q66,-94 15,-66 L13,-36 Q38,-28 42,0 H-42 Q-38,-28 -13,-36 L-15,-66 Q-66,-94 -66,-182Z" fill={g} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
			<ellipse cy={-181} rx={65} ry={11} fill={silver ? '#5f6b85' : '#8f5a0a'} stroke={INK} strokeWidth={5} /><path d="M-62,-184 Q0,-196 62,-184" stroke="#fff" strokeWidth={4} fill="none" opacity={0.9} />
			<path d="M-42,-164 Q-42,-112 -14,-84" fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.92} />
			<path d="M-22,-66 H22 M-17,-37 H17" stroke={INK} strokeWidth={4} opacity={0.55} />
			<rect x={-52} y={0} width={104} height={28} rx={5} fill="#2b1f2e" stroke={INK} strokeWidth={6} /><rect x={-32} y={7} width={64} height={12} rx={3} fill={g} />
			<Glint x={-36} y={-150} s={1.1} />
		</g>
	);
};
/** gold statue with a globe on top (invented shape, not the real trophy) */
export const WorldCup: React.FC = () => (
	<g>
		<Metal />
		<path d="M-20,-2 Q-30,-18 -16,-36 Q-6,-50 -22,-66 H22 Q8,-48 18,-34 Q30,-18 20,-2Z" fill="url(#mGol)" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M-8,-10 Q-14,-28 0,-44 Q8,-54 2,-64 M10,-10 Q16,-26 6,-40" stroke="#8a5206" strokeWidth={2.6} fill="none" />
		<circle cy={-80} r={25} fill="url(#mBal)" stroke={INK} strokeWidth={5} /><path d="M-24,-80 Q0,-68 24,-80 M0,-105 Q-13,-80 0,-55 M0,-105 Q13,-80 0,-55" stroke="#8a5206" strokeWidth={2.4} fill="none" opacity={0.8} />
		<path d="M-16,-93 Q-9,-101 0,-101" stroke="#fff" strokeWidth={4.5} strokeLinecap="round" fill="none" />
		<rect x={-24} y={-14} width={48} height={14} rx={3} fill="#1f8a4c" stroke={INK} strokeWidth={4.4} /><rect x={-22} y={-9} width={44} height={3} fill="#7be0a1" opacity={0.7} />
	</g>
);
export const EuroCup: React.FC = () => (
	<g>
		<Metal />
		<path d="M-31,-98 H31 Q37,-44 9,-34 L8,-20 Q24,-18 26,-2 H-26 Q-24,-18 -8,-20 L-9,-34 Q-37,-44 -31,-98Z" fill="url(#mSil)" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
		<ellipse cy={-98} rx={31} ry={6} fill="#5f6b85" stroke={INK} strokeWidth={3.6} /><path d="M-20,-88 Q-22,-56 -8,-44" stroke="#fff" strokeWidth={5} strokeLinecap="round" fill="none" /><path d="M-29,-66 H29" stroke="#5f6b85" strokeWidth={2.6} opacity={0.7} />
		<rect x={-28} y={-10} width={56} height={12} rx={3} fill="#3c465c" stroke={INK} strokeWidth={4.4} />
	</g>
);
/** real panelled ball: the pattern rolls with `rot` (degrees), the light stays where it is */
export const Football: React.FC<{r?: number; rot?: number}> = ({r = 26, rot = 0}) => {
	const a = (rot * Math.PI) / 180;
	const phi = (1 + Math.sqrt(5)) / 2;
	const V: [number, number, number][] = [];
	for (const s of [1, -1]) for (const q of [1, -1]) V.push([0, s, q * phi], [s, q * phi, 0], [q * phi, 0, s]);
	const n = Math.hypot(1, phi);
	const tilt = 0.5;
	const turn = (v: [number, number, number]): [number, number, number] => {
		const [x, y, z] = v.map((c) => c / n);
		// spin about the axis pointing at the camera-right-up, so panels travel over the face of the ball
		const y1 = y * Math.cos(tilt) - z * Math.sin(tilt);
		const z1 = y * Math.sin(tilt) + z * Math.cos(tilt);
		const x2 = x * Math.cos(a) + z1 * Math.sin(a);
		const z2 = -x * Math.sin(a) + z1 * Math.cos(a);
		return [x2, y1, z2];
	};
	const id = `fb${Math.round(r * 10)}`;
	return (
		<g>
			<Metal />
			<clipPath id={id}><circle r={r} /></clipPath>
			<circle r={r} fill="#ffffff" />
			<g clipPath={`url(#${id})`}>
				{V.map((v0, i) => {
					const c = turn(v0);
					if (c[2] < -0.25) return null;
					// five corners of the pentagon round the axis c
					const up: [number, number, number] = Math.abs(c[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
					let e: [number, number, number] = [up[1] * c[2] - up[2] * c[1], up[2] * c[0] - up[0] * c[2], up[0] * c[1] - up[1] * c[0]];
					const el = Math.hypot(...e); e = [e[0] / el, e[1] / el, e[2] / el];
					const f = [c[1] * e[2] - c[2] * e[1], c[2] * e[0] - c[0] * e[2], c[0] * e[1] - c[1] * e[0]];
					const at = (q: number, R: number) => { const w = (q * Math.PI * 2) / 5 + i; const p = [0, 1, 2].map((k) => c[k] * Math.cos(R) + (e[k] * Math.cos(w) + f[k] * Math.sin(w)) * Math.sin(R)); return [p[0] * r, p[1] * r]; };
					return <g key={i}><path d={[0, 1, 2, 3, 4].map((q) => `${q ? 'L' : 'M'}${at(q, 0.36).map((z) => z.toFixed(1)).join(',')}`).join('') + 'Z'} fill="#1b1722" />{[0, 1, 2, 3, 4].map((q) => <path key={q} d={`M${at(q, 0.36).map((z) => z.toFixed(1)).join(',')}L${at(q, 0.66).map((z) => z.toFixed(1)).join(',')}`} stroke="#8c8aa0" strokeWidth={r * 0.05} />)}</g>;
				})}
				<circle r={r} fill="url(#mWhi)" />
				<ellipse cx={-r * 0.34} cy={-r * 0.44} rx={r * 0.3} ry={r * 0.16} fill="#fff" opacity={0.75} transform={`rotate(-32 ${-r * 0.34} ${-r * 0.44})`} />
			</g>
			<circle r={r} fill="none" stroke={INK} strokeWidth={Math.max(2.4, r * 0.13)} />
		</g>
	);
};
/** wipes its children away under a big rubber: `r` = box, from t0 for d seconds */
export const Erase: React.FC<React.PropsWithChildren<{id: string; T: number; t0: number; d?: number; r: [number, number, number, number]}>> = ({id, T, t0, d = 0.5, r, children}) => {
	const [x, y, ww, h] = r;
	const k = clamp((T - t0) / d);
	if (k <= 0) return <g>{children}</g>;
	const ex = x + ww * k;
	const ey = y + h / 2 + Math.sin(k * Math.PI * 5) * h * 0.42;
	return (
		<g>
			{k < 1 && <><clipPath id={`er${id}`}><path d={`M${ex + 40},${y - 900} L${ex - 30},${y + h * 0.3} L${ex + 50},${y + h * 0.6} L${ex - 10},${y + h + 900} H${x + ww + 2400} V${y - 900} Z`} /></clipPath><g clipPath={`url(#er${id})`} opacity={k > 0.62 ? 1 - clamp((k - 0.62) / 0.24) : 1}>{children}</g></>}
			{k < 1 && <Rubber x={ex} y={ey} a={-24 + Math.sin(k * 16) * 14} />}
			{T < t0 + d + 0.6 && new Array(16).fill(0).map((_, i) => { const q = clamp((T - t0 - random(`eq${id}${i}`) * d) / 0.6); return q > 0 && q < 1 ? <rect key={i} x={-9} y={-4} width={18} height={8} rx={4} fill="#ff9db0" opacity={1 - q} transform={`translate(${x + ww * random(`ex${id}${i}`) + q * 30},${y + h * (0.3 + 0.6 * random(`ey${id}${i}`)) + q * q * 190}) rotate(${i * 40 + q * 200})`} /> : null; })}
		</g>
	);
};
export const Rubber: React.FC<{x: number; y: number; a?: number; s?: number}> = ({x, y, a = -20, s = 1}) => (
	<g transform={`translate(${x},${y}) rotate(${a}) scale(${s})`}><rect x={-90} y={-46} width={180} height={92} rx={20} fill="#ff8fa6" stroke={INK} strokeWidth={11} /><path d="M-10,-46 H70 a20,20 0 0 1 20,20 V26 a20,20 0 0 1 -20,20 H-10 Z" fill="#3f7fd8" stroke={INK} strokeWidth={11} /><rect x={-78} y={-34} width={52} height={14} rx={7} fill="#fff" opacity={0.6} /></g>
);


export {clamp};
