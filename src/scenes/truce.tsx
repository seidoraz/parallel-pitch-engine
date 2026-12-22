/** TruceMatch: a quiet mini-film. Winter dusk 1914, one slow lateral camera, falling snow, no graphics except the date. */
import React from 'react';
import {random} from 'remotion';
import VO from '../episodes/vo/TruceMatch.json';
import {clamp, lerp} from '../engine/util';
import {Actor, Snow, Txt, World, camAt, lineStart, seg, wordClock, type CamK, type SceneProps, type Vo} from './kit';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const INK = '#1b1a26';
const G = 1500; // ground line
const LIGHT = {dir: [0.55, -0.5, 0.6] as [number, number, number], rim: '#ffcf9a', rimAlpha: 0.75, shadow: '#1a2340', shadowAlpha: 0.38};

const tThrow = at('throws') - 0.1;
const tLand = at('land') + 0.1;
const tDark = L(4);
const tWhatIf = L(5);
const tKept = L(6);
const tSpread = at('spreads') - 0.2;
const tOut = L(8);
const tLast = L(9);

const K: CamK[] = [
	{t: 0, x: -520, y: G - 330, z: 1.25},
	{t: L(1), x: -430, y: G - 340, z: 1.22, e: 'linear'},
	{t: tThrow, x: -330, y: G - 380, z: 1.12},
	{t: tLand + 0.2, x: 580, y: G - 400, z: 1.02},
	{t: L(4) - 0.2, x: 655, y: G - 400, z: 1.0, e: 'linear'},
	{t: L(5) - 0.1, x: 660, y: G - 400, z: 0.95, e: 'linear'},
	{t: tKept, x: 620, y: G - 390, z: 1.06},
	{t: tSpread, x: 680, y: G - 400, z: 0.98, e: 'linear'},
	{t: tOut - 0.4, x: 5200, y: G - 900, z: 0.3, e: 'inOut'},
	{t: tOut + 0.3, x: 6500, y: G - 700, z: 0.42, e: 'inOut'},
	{t: tLast - 0.3, x: 8900, y: G - 330, z: 1.1, e: 'inOut'},
	{t: tLast + 1.2, x: 9500, y: G - 250, z: 1.3, e: 'out'},
	{t: 30, x: 9560, y: G - 240, z: 1.45, e: 'linear'},
];

const Trench: React.FC<{x: number; w: number; wire?: 1 | -1}> = ({x, w, wire = 1}) => (
	<g transform={`translate(${x},${G})`}>
		<path d={`M-20,6 L30,420 H${w - 30} L${w + 20},6 Z`} fill="#2a2430" />
		{new Array(Math.floor(w / 90)).fill(0).map((_, i) => <rect key={i} x={26 + i * 90} y={24} width={84} height={300} fill={i % 2 ? '#4a3c36' : '#54443c'} stroke={INK} strokeWidth={6} />)}
		{[0, 1].map((s) => new Array(4).fill(0).map((_, i) => <g key={`${s}${i}`} transform={`translate(${s ? w - 10 + i * 34 : -120 + i * 34},${-18 - (i % 2) * 34})`}><rect x={-46} y={-22} width={92} height={44} rx={20} fill="#9c8a68" stroke={INK} strokeWidth={7} /><path d="M-44,-14 Q0,-34 44,-14 Q20,-2 0,-8 T-44,-14Z" fill="#eef3fb" /></g>))}
		<g transform={`translate(${wire > 0 ? w + 240 : -240},0)`}>
			{[-90, 0, 90].map((p) => <path key={p} d={`M${p - 22},8 L${p + 22},-120 M${p + 22},8 L${p - 22},-120`} stroke="#4a3a34" strokeWidth={12} />)}
			{[-30, -66, -100].map((y, i) => <path key={y} d={`M-120,${y} ${new Array(9).fill(0).map((_, k) => `q14,${k % 2 ? -20 : 20} 28,0`).join(' ')}`} fill="none" stroke="#2b2530" strokeWidth={5} opacity={0.9 - i * 0.1} />)}
		</g>
	</g>
);
const Cap: React.FC<{x: number; de?: boolean; s?: number}> = ({x, de, s = 1}) => (
	<g transform={`translate(${x},${G - 6}) scale(${s})`}>
		<ellipse cx={0} cy={8} rx={64} ry={10} fill="#1a2340" opacity={0.3} />
		<path d="M-52,0 Q-62,-46 0,-52 Q62,-46 52,0 Z" fill={de ? '#6f7d78' : '#8a7a4e'} stroke={INK} strokeWidth={7} />
		<rect x={-54} y={-16} width={108} height={18} rx={6} fill={de ? '#a8322e' : '#5f5436'} stroke={INK} strokeWidth={6} />
		{!de && <path d="M-20,2 Q30,18 60,4 L50,-4 Z" fill="#3a3324" stroke={INK} strokeWidth={5} />}
		<circle cx={0} cy={-26} r={7} fill="#d8b45a" />
	</g>
);
const OldBall: React.FC<{r?: number; rot?: number}> = ({r = 30, rot = 0}) => (
	<g transform={`rotate(${rot})`}><circle r={r} fill="#8a5a34" stroke={INK} strokeWidth={r * 0.22} /><path d={`M${-r},0 H${r} M0,${-r} V${r} M${-r * 0.7},${-r * 0.7} Q0,${-r * 0.2} ${r * 0.7},${-r * 0.7} M${-r * 0.7},${r * 0.7} Q0,${r * 0.2} ${r * 0.7},${r * 0.7}`} stroke="#5a3820" strokeWidth={r * 0.13} fill="none" /><ellipse cx={-r * 0.3} cy={-r * 0.4} rx={r * 0.24} ry={r * 0.13} fill="#e0b080" opacity={0.7} /></g>
);
const Tree: React.FC<{x: number; s: number; k: number}> = ({x, s, k}) => (
	<g transform={`translate(${x},${G}) scale(${s})`}>
		<path d={`M-16,10 L-10,-300 L-60,-420 L-4,-340 L10,-520 L22,-350 L80,-450 L26,-290 L20,10 Z`} fill="#2d2836" transform={`skewX(${(random(`t${k}`) - 0.5) * 14})`} />
		<path d="M-58,-416 L-6,-342 M78,-446 L24,-342" stroke="#eef3fb" strokeWidth={7} opacity={0.7} />
	</g>
);
/** small soldiers for the long pull-out: simple shapes, both coats, always in motion */
const Mini: React.FC<{x: number; y: number; de: boolean; T: number; k: number}> = ({x, y, de, T, k}) => {
	const st = Math.sin(T * 7 + k * 2.1);
	const px = x + Math.sin(T * 1.1 + k) * 130;
	const dir = Math.cos(T * 1.1 + k) > 0 ? 1 : -1;
	return (
		<g transform={`translate(${px},${y - Math.abs(st) * 14}) scale(${dir * 1.5},1.5)`}>
			<path d={`M0,-70 L${st * 40},0 M0,-70 L${-st * 40},-4`} stroke="#2f2c36" strokeWidth={22} strokeLinecap="round" />
			<path d={`M-34,-180 Q0,-200 34,-180 L44,-52 H-44 Z`} fill={de ? '#6f7d78' : '#8a7a4e'} stroke={INK} strokeWidth={8} />
			<path d={`M-28,-160 L${-50 - st * 20},-100 M28,-160 L${50 - st * 20},-104`} stroke={de ? '#54605c' : '#6f623d'} strokeWidth={20} strokeLinecap="round" />
			<circle cy={-218} r={34} fill={random(`mk${k}`) > 0.2 ? '#efc3a6' : '#c98d63'} stroke={INK} strokeWidth={8} />
			<path d="M-36,-226 Q0,-276 36,-226 Z" fill={de ? '#54605c' : '#6f623d'} stroke={INK} strokeWidth={7} />
		</g>
	);
};
const Rifle: React.FC<{x: number; a: number}> = ({x, a}) => (
	<g transform={`translate(${x},${G + 14}) rotate(${a})`}>
		<path d="M-12,0 L-20,-120 L-8,-190 L8,-190 L14,-120 L18,0 Z" fill="#6b4426" stroke={INK} strokeWidth={8} />
		<rect x={-7} y={-460} width={14} height={300} rx={6} fill="#4b4f5c" stroke={INK} strokeWidth={7} />
		<rect x={-12} y={-330} width={24} height={150} rx={8} fill="#6b4426" stroke={INK} strokeWidth={7} />
		<path d="M-22,-4 q24,-26 48,0 l14,16 h-76z" fill="#f6f9ff" />
	</g>
);

const ball = (t: number) => {
	if (t < tLand) {
		const k = clamp((t - tThrow) / (tLand - tThrow));
		return {x: lerp(-560, 620, k), y: lerp(G - 560, G - 34, k) - Math.sin(k * Math.PI) * 420, r: k * 600};
	}
	const u = t - tLand;
	if (t < L(4) - 0.1) return {x: 620 + Math.sin(u * 1.7) * 330, y: G - 32 - Math.abs(Math.sin(u * 5)) * 60, r: Math.sin(u * 1.7) * 700};
	const v = t - L(4) + 0.1;
	const x0 = 620 + Math.sin((L(4) - 0.1 - tLand) * 1.7) * 330;
	if (t < tKept) return {x: lerp(x0, 640, clamp(v / 0.6)), y: G - 32, r: 90};
	return {x: 640 + Math.sin((t - tKept) * 1.9) * 420, y: G - 32 - Math.abs(Math.sin((t - tKept) * 5.2)) * 90, r: Math.sin((t - tKept) * 1.9) * 800};
};

export const TruceScene: React.FC<SceneProps> = ({T, W, H}) => {
	const cam = (t: number) => camAt(K, t);
	const c = cam(T);
	// colour of the whole film: grey-blue war light, warm while they play, dark at "back to the trenches"
	const warm = seg(T, L(2), L(3) + 1) * (1 - seg(T, tDark, tDark + 0.8)) + seg(T, tWhatIf + 0.4, tKept + 1);
	const dark = seg(T, tDark + 0.2, tDark + 1.4) * (1 - seg(T, tWhatIf + 0.2, tKept + 0.4));
	const b = ball(T);
	const back = T > at('went') - 0.2 && T < tWhatIf + 0.25;
	const walk = seg(T, at('went') - 0.2, tWhatIf - 0.1, 'linear');
	const play = (T > L(3) - 0.3 && T < tDark + 0.2) || T > tKept - 0.1;
	const men: {who: string; de: boolean; x: number; s: number; ph: number}[] = [
		{who: 'ref_moustache', de: false, x: 250, s: 1.18, ph: 0}, {who: 'extra4', de: false, x: 480, s: 1.1, ph: 1.4},
		{who: 'ref_grey', de: true, x: 830, s: 1.16, ph: 2.1}, {who: 'ref_hair_dark', de: true, x: 1060, s: 1.2, ph: 3.3},
	];
	return (
		<g>
			<defs>
				<linearGradient id="trSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#38466e" /><stop offset="0.5" stopColor="#8a93b4" /><stop offset="0.8" stopColor="#d9d3d6" /></linearGradient>
				<linearGradient id="trWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3b3566" /><stop offset="0.45" stopColor="#c4718a" /><stop offset="0.78" stopColor="#ffc58a" /></linearGradient>
				<radialGradient id="trSun"><stop offset="0" stopColor="#fff2cf" /><stop offset="0.3" stopColor="#ffd9a0" stopOpacity="0.8" /><stop offset="1" stopColor="#ffb98a" stopOpacity="0" /></radialGradient>
				<linearGradient id="trGround" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f4f7ff" /><stop offset="1" stopColor="#aab6d6" /></linearGradient>
			</defs>
			<rect width={W} height={H} fill="url(#trSky)" />
			<rect width={W} height={H} fill="url(#trWarm)" opacity={warm} />
			<circle cx={W * 0.64} cy={H * 0.42} r={460} fill="url(#trSun)" opacity={0.25 + 0.75 * warm} />
			<World cam={cam} T={T} W={W} H={H} depth={0.25} blur={false}>
				{new Array(26).fill(0).map((_, i) => <g key={i} transform={`translate(${-900 + i * 210},0)`} opacity={0.55}><path d={`M-200,${G * 0.25 + 420} Q0,${G * 0.25 - 60 - random(`hh${i}`) * 90} 200,${G * 0.25 + 420} Z`} fill="#6f7aa0" /></g>)}
			</World>
			<World cam={cam} T={T} W={W} H={H} depth={0.55} blur={false}>
				<g transform={`translate(0,${-G * 0.45 + 30})`} opacity={0.8}>{new Array(34).fill(0).map((_, i) => <Tree key={i} k={i} x={-900 + i * 260 + random(`tx${i}`) * 120} s={0.5 + random(`ts${i}`) * 0.4} />)}</g>
				<rect x={-3000} y={G * 0.55 + 20} width={12000} height={1500} fill="#cfd8ee" />
			</World>
			<World cam={cam} T={T} W={W} H={H} drift={0.7}>
				<rect x={-3000} y={G} width={15000} height={3200} fill="url(#trGround)" />
				<path d={`M-3000,${G + 8} ${new Array(60).fill(0).map((_, i) => `q125,${i % 2 ? 26 : -30} 250,0`).join(' ')}`} fill="none" stroke="#fff" strokeWidth={30} strokeLinecap="round" />
				{new Array(40).fill(0).map((_, i) => <ellipse key={i} cx={-700 + i * 270} cy={G + 120 + random(`e${i}`) * 700} rx={90 + random(`ew${i}`) * 90} ry={16} fill="#8e9cc4" opacity={0.35} />)}
				<Trench x={-1010} w={560} /><Trench x={1720} w={560} wire={-1} />
				{/* the lone sentry in the British trench, then the throw */}
				{T < tLand + 0.8 && <Actor a={{who: 'ref_moustache', kit: 'ukCoat1914', x: -600, y: G + 40, scale: 1.2, acts: [{t: 0, pose: 'crossed', expr: 'sad', look: [0.3, 0.4]}, {t: at('guns') + 0.15, pose: 'idle', expr: 'confused', look: [0.6, -0.5]}, {t: tThrow - 0.25, pose: 'pointUp', expr: 'determined', look: [0.6, -0.4]}, {t: tThrow + 0.1, pose: 'point', expr: 'joy', look: [0.7, 0]}]}} t={T} light={LIGHT} />}
				{T < tLand + 0.8 && <Actor a={{who: 'extra4', kit: 'ukCoat1914', x: -790, y: G + 60, scale: 1.12, acts: [{t: 0, pose: 'hips', expr: 'worried', look: [0.4, 0.2]}, {t: tThrow, pose: 'idle', expr: 'shock', look: [0.7, -0.4]}]}} t={T} light={LIGHT} />}
				{/* shell flashes behind the hills before "the guns stop" */}
				{T > L(2) - 0.2 && T < tOut && (
					<g>
						<g opacity={seg(T, L(3) + 0.9, at('Caps') + 0.2)}><Cap x={40} /><Cap x={170} /><Cap x={1150} de /><Cap x={1280} de /></g>
						{men.map((m, i) => {
							const side = m.de ? 1 : -1;
							const xPlay = m.x + (play ? Math.sin(T * 1.8 + m.ph) * 90 : 0);
							const x = back ? m.x + side * walk * 620 : lerp(m.x + side * 1150, xPlay, seg(T, L(2) + 0.1, L(3) + 0.3));
							const run = play && Math.abs(Math.cos(T * 1.8 + m.ph)) > 0.25;
							return (
								<Actor key={i} a={{who: m.who, kit: m.de ? 'deCoat1914' : 'ukCoat1914', x, y: G + 20 + (i % 2) * 60, scale: m.s, facing: back ? (m.de ? 1 : -1) : play ? (Math.cos(T * 1.8 + m.ph) > 0 ? 1 : -1) : m.de ? -1 : 1,
									acts: [{t: 0, pose: back ? 'walk' : run ? 'run' : T > tDark ? 'idle' : 'walk', expr: back || (T > tDark && T < tKept) ? 'sad' : i % 2 ? 'joy' : 'happy', turn: back || run ? 0.1 : 0.2}]} as never} t={T} light={LIGHT} />
							);
						})}
					</g>
				)}
				{T > tThrow && T < tOut && <g transform={`translate(${b.x},${b.y})`}><ellipse cx={0} cy={G - b.y - 2} rx={34} ry={7} fill="#1a2340" opacity={0.25} /><OldBall rot={b.r} /></g>}
				{/* the game spreads: match after match along the whole front, lanterns lit */}
				{T > tSpread - 0.3 && new Array(13).fill(0).map((_, g) => {
					const gx = 2300 + g * 560;
					if (Math.abs(gx - c.x) > 1000 / c.z + 600) return null;
					const on = seg(T, tSpread + g * 0.24, tSpread + g * 0.24 + 0.7);
					const gone = g > 9 ? 1 - seg(T, tOut + 0.2, tOut + 0.8) : 1;
					return (
						<g key={g} opacity={on * gone}>
							{[0, 1, 2].map((r) => (
								<g key={r} transform={`translate(${r * 90},${r * 340 - 40})`}>
									<circle cx={gx} cy={G - 130} r={230} fill="#ffcf8a" opacity={0.28} />
									{new Array(5).fill(0).map((__, i) => <Mini key={i} x={gx - 220 + i * 115} y={G + (i % 2) * 50} de={(i + g) % 2 === 0} T={T} k={g * 11 + r * 5 + i} />)}
									<g transform={`translate(${gx + Math.sin(T * 1.9 + g + r) * 200},${G - 30 - Math.abs(Math.sin(T * 5 + g)) * 160})`}><OldBall r={28} rot={T * 300} /></g>
								</g>
							))}
						</g>
					);
				})}
				{/* the war runs out of players: rifles left standing in the snow */}
				{T > tOut - 0.6 && new Array(9).fill(0).map((_, i) => <Rifle key={i} x={8050 + i * 210 + (i > 5 ? 420 : 0)} a={(random(`ra${i}`) - 0.5) * 22} />)}
				{T > tOut - 0.6 && <><Cap x={9330} s={1.1} /><Cap x={9740} de s={1.1} /><g transform={`translate(9530,${G - 36})`}><ellipse cy={34} rx={48} ry={9} fill="#1a2340" opacity={0.3} /><OldBall r={40} rot={24} /><path d="M-34,-24 Q0,-58 34,-24 Q10,-16 0,-20 T-34,-24Z" fill="#fff" /></g></>}
			</World>
			{/* distant guns: only until the second line */}
			{T < at('guns') && [0.15, 0.55, 0.95, 1.5, 1.95].map((t0, i) => T >= t0 && T < t0 + 0.32 ? <circle key={i} cx={random(`fl${i}`) * W} cy={H * 0.48} r={420} fill="#ffe2ae" opacity={0.55 * (1 - (T - t0) / 0.32)} /> : null)}
			<rect width={W} height={H} fill="#0c1230" opacity={0.62 * dark} />
			<Snow T={T} W={W} H={H} n={90} op={0.95} wind={26} vx={-c.x * 0.35} />
			{T > 0.05 && T < L(1) + 0.3 && <g opacity={seg(T, 0.05, 0.35) * (1 - seg(T, L(1) - 0.1, L(1) + 0.3))}><Txt x={W / 2} y={420} s={230} fill="#fff" stroke="#1b1a26">1914</Txt><Txt x={W / 2} y={515} s={62} fill="#e9eefc">THE WESTERN FRONT</Txt></g>}
			{T > at('Three') - 0.1 && <g opacity={seg(T, at('Three') - 0.1, at('two') + 0.2)}><Txt x={W / 2} y={440} s={260}>3 – 2</Txt></g>}
			<rect width={W} height={H} fill="#0b0e1f" opacity={seg(T, 27.5, 28.1) * 0.8} />
		</g>
	);
};
