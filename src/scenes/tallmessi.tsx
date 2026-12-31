/** TallMessi: the ruler film. Everything is told by height: the camera looks up, the frame is too low, and the ending measures him again. */
import React from 'react';
import VO from '../episodes/vo/TallMessi.json';
import {Football, GoldBall, Paint, WorldCup} from '../engine/stage';
import {lineStart, wordClock, type SceneProps, type Vo} from './kit';
import {Ball, CR, Cam, DAY, F, Flash, INK, NIGHT, P, Slam, Stadium, VRays, clamp, inside, lerp, pop, seg} from './v';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const tUp = at('tall') - 0.05;
const tKid = L(1);
const tNo = at('wouldnt') - 0.03;
const tBar = at('Barcelona') - 0.08;
const tNap = L(2);
const tTall = L(3);
const tNever = at('never') - 0.05;
const tArg = L(4);
const tLook = at('look') - 0.2;
const tDef = L(5);
const tGone = L(6);
const tBalls = at('Eight') - 0.05;
const tHd = L(7);
const tBest = L(8);
const tShort = L(9);

/** doctor's wall: m = metres; 1.87 m man at scale S stands on y0 */
const Wall: React.FC<{y0: number; ppm: number; c?: string; from?: number; to?: number}> = ({y0, ppm, c = '#ffe9c7', from = 0.4, to = 3}) => (
	<g>
		<rect x={-300} y={-2400} width={1700} height={y0 + 2400} fill={c} />
		{new Array(9).fill(0).map((_, i) => <rect key={i} x={-300 + i * 200} y={-2400} width={100} height={y0 + 2400} fill="#fff" opacity={0.22} />)}
		<rect x={-300} y={y0} width={1700} height={1200} fill="#8fb8c9" /><rect x={-300} y={y0 - 34} width={1700} height={40} fill="#fff" stroke={INK} strokeWidth={9} />
		<rect x={485} y={y0 - to * ppm} width={110} height={to * ppm - 34} fill="#ffd23f" stroke={INK} strokeWidth={10} />
		{new Array(Math.round((to - from) * 20) + 1).fill(0).map((_, i) => { const m = from + i * 0.05; const y = y0 - m * ppm; const big = Math.round(m * 100) % 10 === 0; return <g key={i}><path d={`M485,${y} h${big ? 52 : 30}`} stroke={INK} strokeWidth={big ? 9 : 6} />{big && <text x={588} y={y + 13} textAnchor="end" fontFamily={F} fontSize={34} fill={INK}>{m.toFixed(1)}</text>}</g>; })}
	</g>
);
const Mark: React.FC<{T: number; t0: number; y: number; x0: number; x1: number; text: string; c: string}> = ({T, t0, y, x0, x1, text, c}) => {
	const k = seg(T, t0, t0 + 0.25, 'out');
	if (!k) return null;
	const right = x1 > x0;
	return <g><path d={`M${x0},${y} H${lerp(x0, x1, k)}`} stroke={c} strokeWidth={12} strokeDasharray="34 20" /><g transform={`translate(${right ? x1 - 130 : x1 + 130},${y - 62}) scale(${pop(T, t0 + 0.1)})`}><rect x={-128} y={-46} width={256} height={92} rx={22} fill={c} stroke={INK} strokeWidth={9} /><text y={26} textAnchor="middle" fontFamily={F} fontSize={72} fill="#fff">{text}</text></g></g>;
};

/** both men measured; grow = second at which Messi shoots up */
const Measure: React.FC<{T: number; end?: boolean}> = ({T, end}) => {
	const y0 = 1740;
	const ppm = 512; // Ronaldo (1.87 m) is about 955 px tall at scale 1.72
	const d = T - tUp;
	const k = end ? 0 : d < 0 ? 0 : 1 - Math.exp(-d * 7) * Math.cos(d * 17);
	return (
		<Cam T={T} z={end ? 1.02 + 0.03 * (T - tShort) : 1.0 + 0.015 * T} hits={end ? [[at('short') - 0.02, 26]] : [[tUp + 0.12, 24]]}>
			<Wall y0={y0} ppm={ppm} />
			<P T={T + 0.3} l={DAY} a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 790, y: y0 + 26, scale: 1.72, acts: end ? [{t: 0, pose: 'hips', expr: 'smug', look: [-0.8, 0.4]}, {t: at('short') + 0.3, pose: 'laugh', expr: 'laugh', look: [-0.8, 0.3]}] : [{t: 0, pose: 'hips', expr: 'smug', snap: true, look: [-0.8, 0.3]}, {t: tUp + 0.42, pose: 'armsOut', expr: 'gasp', look: [-0.9, 0]}]}} />
			<Mark T={T} t0={end ? tShort - 1 : -1} y={y0 - 1.87 * ppm} x0={600} x1={1060} text="1.87" c="#1d8a4a" />
			{end ? <Mark T={T} t0={tShort - 1} y={y0 - 1.7 * ppm} x0={480} x1={20} text="1.70" c="#2f6fd6" /> : <Mark T={T} t0={-1} y={y0 - lerp(1.7, 1.87, clamp(k)) * ppm} x0={480} x1={20} text={d > 0.05 ? '1.87' : '1.70'} c={d > 0.05 ? '#d3202f' : '#2f6fd6'} />}
			{/* he grows like a rubber band, then stands there in the tall body */}
			<g transform={`translate(270,${y0 + 26}) scale(${1 - 0.06 * (k > 1 ? k - 1 : 0) * 4},${1 + 0.115 * k})`}>
				<P T={T + 0.3} l={DAY} a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 0, y: 0, scale: 1.72, acts: end ? [{t: 0, pose: 'crossed', expr: 'smug'}, {t: at('short') + 0.25, pose: 'pointViewer', expr: 'grin'}] : [{t: 0, pose: 'crossed', expr: 'worried', snap: true, look: [0.8, -0.5]}, {t: tUp + 0.3, pose: 'armsOut', expr: 'shock', look: [0, 0.9]}, {t: tUp + 1.0, pose: 'hips', expr: 'smug', look: [0.8, 0]}]}} />
			</g>
			{end && <g transform={`translate(270,${y0 - 1.7 * ppm - 210 - 24 * Math.abs(Math.sin(T * 4))}) scale(1.5)`}><WorldCup /></g>}
			{end && T > at('short') - 0.03 && <Slam T={T} t0={at('short') - 0.03} y={260} s={260}>SHORT</Slam>}
		</Cam>
	);
};

/** kid between two desks */
const Desks: React.FC<{T: number}> = ({T}) => {
	const bar = T > tBar;
	const c = seg(T, tNo - 0.35, tNo) - 1;
	const pan = lerp(540, 330, seg(T, tNo - 0.4, tNo)) + 480 * seg(T, tBar - 0.2, tBar + 0.15, 'out');
	return (
		<Cam T={T} x={pan} y={1000} z={lerp(1.02, 1.16, clamp(c + 1))} hits={[[tNo + 0.1, 26], [tBar + 0.2, 20]]}>
			<rect x={-400} y={-100} width={940} height={2200} fill="#4a2a34" /><rect x={540} y={-100} width={1000} height={2200} fill="#1f2f6a" />
			<rect x={-400} y={1480} width={1900} height={700} fill="#7a5a44" stroke={INK} strokeWidth={10} />
			{[[120, '#d3202f', '#17151c', 'HIS CLUB'], [960, '#a50044', '#004d98', 'BARCELONA']].map(([x, a, b, n], i) => <g key={i} transform={`translate(${x},380)`}><rect x={-230} y={-70} width={460} height={130} rx={20} fill={a as string} stroke={INK} strokeWidth={11} /><rect x={0} y={-64} width={224} height={118} rx={14} fill={b as string} /><text y={24} textAnchor="middle" fontFamily={F} fontSize={74} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">{n as string}</text></g>)}
			<P T={T} l={DAY} a={{who: 'president', kit: 'auto', x: 110, y: 1560, scale: 1.45, turn: 0.3, acts: [{t: 0, pose: 'crossed', expr: 'bored', look: [0.7, 0.5]}, {t: tNo, pose: 'shrug', expr: 'worried', look: [0.7, 0.5]}]}} />
			<P T={T} l={DAY} a={{who: 'agent', kit: 'auto', x: 965, y: 1560, scale: 1.45, turn: -0.3, acts: [{t: 0, pose: 'hips', expr: 'thinking', look: [-0.7, 0.5]}, {t: tBar + 0.05, pose: 'thumbsUp', expr: 'grin', look: [-0.7, 0.5]}]}} />
			{[110, 965].map((x) => <g key={x}><rect x={x - 250} y={1360} width={500} height={52} rx={12} fill="#c98d4e" stroke={INK} strokeWidth={10} /><rect x={x - 224} y={1410} width={448} height={230} fill="#a86f38" stroke={INK} strokeWidth={10} /></g>)}
			{/* small Leo on a box */}
			<rect x={420} y={1494} width={240} height={330} fill="#d9a35c" stroke={INK} strokeWidth={11} /><path d="M420,1570 H660 M420,1740 H660" stroke={INK} strokeWidth={7} opacity={0.5} />
			<P T={T} l={DAY} a={{who: 'messi@2009', kit: 'newells', number: 10, x: 540, y: 1500, scale: 0.98, acts: [{t: 0, pose: 'nerves', expr: 'worried', look: [0, -0.6]}, {t: tNo - 0.35, pose: 'pray', expr: 'worried', look: [-0.8, -0.5], turn: -0.5}, {t: tNo + 0.3, pose: 'slump', expr: 'sad', turn: -0.4}, {t: tBar + 0.1, pose: 'armsUp', expr: 'joy', look: [0.8, -0.4], turn: 0.3}]}} />
			<g transform="translate(540,860)" opacity={T < at('growth') - 0.05 ? 1 : 0}><rect x={-190} y={-70} width={380} height={104} rx={24} fill="#fff" stroke={INK} strokeWidth={9} /><text y={12} textAnchor="middle" fontFamily={F} fontSize={66} fill={INK}>LITTLE LEO</text></g>
			{/* the bill */}
			{T > at('growth') - 0.1 && (() => { const k = pop(T, at('growth') - 0.1, 0.3); const away = seg(T, tBar + 0.1, tBar + 0.5, 'in'); return <g transform={`translate(${lerp(540, 960, away)},${lerp(-300, 640, clamp(k)) + Math.sin(T * 3) * 8 + away * 260}) rotate(${-4 + Math.sin(T * 2.2) * 3}) scale(${0.92 * (1 - 0.7 * away)})`} opacity={1 - clamp((away - 0.8) * 5)}><path d="M-190,-190 H190 V190 l-38,-26 l-38,26 l-38,-26 l-38,26 l-38,-26 l-38,26 l-38,-26 l-38,26 l-38,-26 l-38,26Z" fill="#fffaf0" stroke={INK} strokeWidth={11} strokeLinejoin="round" /><text y={-118} textAnchor="middle" fontFamily={F} fontSize={50} fill="#7a8196">TREATMENT</text><path d="M-150,-92 H150" stroke="#c9c2b2" strokeWidth={7} strokeDasharray="16 12" /><text y={24} textAnchor="middle" fontFamily={F} fontSize={124} fill="#d3202f">$900</text><text y={90} textAnchor="middle" fontFamily={F} fontSize={54} fill={INK}>A MONTH</text></g>; })()}
			<Slam T={T} t0={tNo} t1={tBar} x={130} y={640} s={260} fill="#ff4a3d">NO</Slam>
			<Slam T={T} t0={tBar + 0.05} x={950} y={640} s={250} fill="#7dff8a">YES</Slam>
		</Cam>
	);
};

/** the napkin of 2000 */
const Napkin: React.FC<{T: number}> = ({T}) => {
	const w = clamp((T - tNap - 0.25) / 1.1);
	return (
		<Cam T={T} z={1.04 + 0.05 * (T - tNap)} r={-3}>
			<rect x={-200} y={-200} width={1500} height={2400} fill="#8a5a34" />{new Array(9).fill(0).map((_, i) => <path key={i} d={`M-200,${120 + i * 230} q700,${i % 2 ? 40 : -40} 1500,0`} stroke="#6f4526" strokeWidth={10} fill="none" />)}
			<g transform="translate(540,830) rotate(2)">
				<path d="M-430,-420 Q0,-450 430,-415 Q455,0 425,430 Q0,455 -435,425 Q-455,0 -430,-420Z" fill="#fdfbf5" stroke={INK} strokeWidth={13} /><path d="M-430,0 H430 M0,-430 V440" stroke="#dcd7ca" strokeWidth={8} />
				{new Array(13).fill(0).map((_, i) => <circle key={i} cx={-384 + i * 64} cy={-384} r={9} fill="#e6dfce" />)}
				<text y={-190} textAnchor="middle" fontFamily={F} fontSize={104} fill="#a50044">FC BARCELONA</text><text y={-40} textAnchor="middle" fontFamily={F} fontSize={76} fill={INK}>signs LEO MESSI</text><text y={76} textAnchor="middle" fontFamily={F} fontSize={76} fill={INK}>age 13</text>
				<path d="M-280,300 H280" stroke={INK} strokeWidth={7} />
				<path d="M-230,280 q40,-120 80,-20 t70,-20 q20,-70 60,0 t70,0 q30,-90 60,-10 t90,-30" fill="none" stroke="#1f3a93" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - w} />
			</g>
			<g transform={`translate(${330 + 440 * w},${1110 + Math.sin(T * 34) * 26 * (w < 1 ? 1 : 0)}) rotate(32)`}><rect x={-20} y={-420} width={40} height={380} rx={14} fill="#1f3a93" stroke={INK} strokeWidth={11} /><path d="M-20,-44 L0,8 L20,-44Z" fill="#d9dfe8" stroke={INK} strokeWidth={9} /></g>
			<Slam T={T} t0={at('thirteen') - 0.03} y={260} s={260}>13</Slam>
		</Cam>
	);
};

/** the frame is too low for him: the camera has to climb */
const Climb: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, tTall + 0.45, tNever - 0.05);
	return (
		<Cam T={T} y={lerp(1360, 700, k)} z={1.02} hits={[[tNever + 0.1, 16]]}>
			<Wall y0={1960} ppm={750} c="#cfe6ff" to={3.6} />
			<g transform={`translate(${lerp(0, 700, seg(T, tNever, tNever + 0.6, 'in'))},${lerp(0, -500, seg(T, tNever, tNever + 0.6, 'out'))}) rotate(${T > tNever ? (T - tNever) * 240 : 0} 830 1240)`}><path d="M690,1130 Q830,1110 970,1132 Q984,1250 966,1370 Q830,1390 694,1368 Q680,1250 690,1130Z" fill="#fdfbf5" stroke={INK} strokeWidth={10} /><text x={830} y={1232} textAnchor="middle" fontFamily={F} fontSize={44} fill="#a50044">BARCELONA?</text><text x={830} y={1300} textAnchor="middle" fontFamily={F} fontSize={40} fill={INK}>sign here</text></g>
			<P T={T} l={DAY} a={{who: 'agent', kit: 'auto', x: 890, y: 1990, scale: 1.42, turn: -0.4, acts: [{t: 0, pose: 'presenting', expr: 'grin', look: [-0.6, -0.8]}, {t: tNever, pose: 'handsOnHead', expr: 'shock', look: [-0.5, -0.9]}]}} />
			<P T={T} l={DAY} a={{who: 'messi@tall9', kit: 'newells', number: 10, x: 330, y: 1990, scale: 2.35, acts: [{t: 0, pose: 'hips', expr: 'calm', look: [0.7, 0.8]}, {t: tNever - 0.1, pose: 'shrug', expr: 'smug', look: [0.6, 0.6]}]}} />
			<Mark T={T} t0={tNever - 0.4} y={1960 - 1.87 * 750} x0={600} x1={1060} text="1.87" c="#d3202f" />
		</Cam>
	);
};

/** Rosario: the coach looks up ... and up */
const Coach: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, tLook, tLook + 0.75);
	return (
		<Cam T={T} y={lerp(1150, 860, k)} z={lerp(1.06, 1.14, k)}>
			<rect x={-200} y={-500} width={1500} height={2000} fill="#7fc8f2" /><circle cx={840} cy={300} r={120} fill="#fff3b8" /><circle cx={840} cy={300} r={210} fill="#fff3b8" opacity={0.3} />
			{[0, 1, 2].map((i) => <ellipse key={i} cx={(150 + i * 430 + T * 20) % 1400 - 100} cy={240 + i * 150} rx={140} ry={36} fill="#fff" opacity={0.85} />)}
			{['#f29a8e', '#ffd27a', '#9fd3c7', '#f4f0e2', '#c9a4d6'].map((c, i) => <g key={i} transform={`translate(${-120 + i * 260},${800 + (i % 2) * 60})`}><rect width={256} height={620} fill={c} stroke={INK} strokeWidth={9} /><rect x={40} y={80} width={66} height={100} fill="#2f5d73" stroke={INK} strokeWidth={8} /><rect x={150} y={80} width={66} height={100} fill="#2f5d73" stroke={INK} strokeWidth={8} /><rect x={-10} y={-26} width={276} height={36} fill="#b5533c" stroke={INK} strokeWidth={8} /></g>)}
			<rect x={-200} y={1390} width={1500} height={900} fill="#5fae4c" stroke={INK} strokeWidth={9} /><path d="M-200,1500 H1300" stroke="#fff" strokeWidth={10} opacity={0.8} />
			{[[120, 'extra1'], [950, 'extra6']].map(([x, w], i) => <P key={i} T={T} l={DAY} a={{who: w as string, kit: 'newells', number: 4 + i, x: x as number, y: 1560, scale: 0.98, acts: [{t: 0, pose: i ? 'clap' : 'hips', expr: 'shock', look: [i ? -0.7 : 0.7, -0.8]}]}} />)}
			<P T={T} l={DAY} a={{who: 'messi@tall9', kit: 'newells', number: 10, x: 680, y: 1740, scale: 1.95, turn: -0.3, acts: [{t: 0, pose: 'hips', expr: 'calm', look: [-0.6, 0.7]}, {t: tLook + 0.4, pose: 'shrug', expr: 'confused', look: [-0.6, 0.6]}]}} />
			<P T={T} l={DAY} a={{who: 'sacchi', kit: 'tracksuit', x: 270, y: 1780, scale: 1.3, turn: 0.5, acts: [{t: 0, pose: 'hips', expr: 'determined', look: [0.6, 0]}, {t: tLook, pose: 'thinking', expr: 'shock', look: [0.7, -1]}, {t: tLook + 0.8, pose: 'pointUp', expr: 'joy', look: [0.7, -0.9]}]}} />
		</Cam>
	);
};

/** magnet moves from the ten to the centre-back */
const Board: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, tDef + 0.12, at('defence') + 0.05, 'in');
	const dots: [number, number][] = [[540, 1480], [240, 1240], [840, 1240], [700, 1290], [360, 960], [720, 960], [220, 640], [860, 640], [540, 480]];
	const x = lerp(540, 400, k);
	const y = lerp(740, 1290, k) - Math.sin(k * Math.PI) * 60;
	return (
		<Cam T={T} z={1.03} hits={[[at('defence') + 0.05, 40]]}>
			<rect x={-100} y={-100} width={1300} height={2200} fill="#6b4a30" /><rect x={70} y={250} width={940} height={1400} rx={26} fill="#2f8f46" stroke="#fff" strokeWidth={18} />
			<g fill="none" stroke="#fff" strokeWidth={9} opacity={0.85}><path d="M70,950 H1010" /><circle cx={540} cy={950} r={130} /><path d="M290,1650 V1430 H790 V1650 M290,250 V470 H790 V250" /></g>
			{dots.map(([a, b], i) => <circle key={i} cx={a} cy={b} r={46} fill="#fff" stroke={INK} strokeWidth={10} />)}
			<path d={`M540,740 Q700,1040 ${x},${y}`} fill="none" stroke="#ffd23f" strokeWidth={16} strokeDasharray="36 24" />
			<g transform={`translate(${x},${y}) scale(${1 + 0.35 * Math.sin(k * Math.PI)})`}><circle r={86} fill="#d3202f" stroke={INK} strokeWidth={13} /><circle r={70} fill="none" stroke="#fff" strokeWidth={6} /><text y={16} textAnchor="middle" fontFamily={F} fontSize={48} fill="#fff">MESSI</text></g>
			<Slam T={T} t0={at('defence') + 0.05} y={150} s={118}>CENTRE-BACK</Slam>
		</Cam>
	);
};

const Shelf: React.FC<{T: number}> = ({T}) => {
	const gone = at('gone') - 0.05;
	const show = T > tBalls - 0.1;
	const Row: React.FC<{t: number; y: number; w: string}> = ({t, y, w}) => (T < t ? null : <g transform={`translate(540,${y}) scale(${pop(T, t)})`}><text textAnchor="middle" fontFamily={F} fontSize={120} fill="#fff" stroke={INK} strokeWidth={22} paintOrder="stroke">{w}</text><path d={`M${-w.length * 34},-40 L${-w.length * 34 + w.length * 68 * seg(T, t + 0.3, t + 0.5)},-46`} stroke="#ff4a3d" strokeWidth={26} strokeLinecap="round" /></g>);
	return (
		<Cam T={T} z={1.02} hits={show ? new Array(8).fill(0).map((_, i) => [gone + i * 0.07, 8] as [number, number]) : []}>
			<VRays T={T} c={show ? '#2a2350' : '#3a4a7a'} y={760} />
			{!show && <><Row t={tGone + 0.05} y={560} w="DRIBBLES" /><Row t={at('Barça') - 0.1} y={800} w="BARÇA" /></>}
			{show && [0, 1].map((r) => <rect key={r} x={60} y={640 + r * 380} width={960} height={46} rx={10} fill="#a86f38" stroke={INK} strokeWidth={11} />)}
			{show && new Array(8).fill(0).map((_, i) => {
				const t0 = gone + i * 0.07;
				const d = Math.max(0, T - t0);
				const x = 190 + (i % 4) * 232;
				const y = 640 + Math.floor(i / 4) * 380;
				return <g key={i} transform={`translate(${x + d * (i % 2 ? 300 : -260)},${y - 90 - d * 700 + d * d * 2900}) rotate(${d * 400 * (i % 2 ? 1 : -1)}) scale(${1.5 * pop(T, tBalls - 0.05 + i * 0.03)})`}><GoldBall /></g>;
			})}
			<P T={T} a={{who: 'messi@tall', kit: 'newells', number: 2, x: 540, y: 2120, scale: 1.5, acts: [{t: 0, pose: 'shrug', expr: 'confused', look: [0, -0.8]}, {t: gone, pose: 'handsOnHead', expr: 'shock', look: [0, -0.9]}]}} />
		</Cam>
	);
};

/** the ball never stops coming; the day passes */
const Headers: React.FC<{T: number}> = ({T}) => {
	const hits = [at('headers') + 0.1, at('All') + 0.15, at('day') + 0.2, at('Headers', 2) + 0.15];
	const night = seg(T, at('All'), at('Headers', 2) - 0.1);
	let i = 0;
	while (i < hits.length - 1 && T > hits[i]) i++;
	const next = hits[i];
	const prev = i ? hits[i - 1] : tHd - 0.5;
	const k = clamp((T - prev) / (next - prev));
	const bump = hits.reduce((a, t0) => (inside(T, t0, t0 + 0.25) ? Math.sin(((T - t0) / 0.25) * Math.PI) : a), 0);
	const hx = 545;
	const hy = 690;
	const last = T > hits[3];
	const bx = last ? hx + (T - hits[3]) * 1200 : k < 0.5 ? hx + 900 * k * 2 : hx + 900 * (1 - k) * 2;
	const by = last ? hy - (T - hits[3]) * 900 : hy - Math.sin(k * Math.PI) * 420;
	const mix = (a: number[], b: number[]) => `rgb(${a.map((v, j) => Math.round(lerp(v, b[j], night))).join(',')})`;
	return (
		<Cam T={T} z={1.03} hits={hits.map((h) => [h, 14] as [number, number])}>
			<rect x={-100} y={-100} width={1300} height={2200} fill={mix([127, 200, 242], [22, 26, 74])} />
			<circle cx={lerp(200, 1300, night)} cy={lerp(260, 700, night * night)} r={110} fill="#fff3b8" /><circle cx={lerp(-300, 240, night)} cy={lerp(700, 280, night)} r={90} fill="#e9efff" />
			{new Array(26).fill(0).map((_, j) => <circle key={j} cx={(j * 313) % 1080} cy={(j * 137) % 800} r={3 + (j % 3)} fill="#fff" opacity={night * 0.8} />)}
			<rect x={-100} y={1180} width={1300} height={70} fill={mix([90, 120, 90], [24, 30, 50])} /><rect x={-100} y={1240} width={1300} height={900} fill={mix([95, 174, 76], [36, 78, 60])} stroke={INK} strokeWidth={9} />
			<P T={T} l={night > 0.5 ? NIGHT : DAY} a={{who: 'messi@tall', kit: 'newells', number: 2, x: 540, y: 1760 + bump * 26, scale: 1.72, acts: [{t: 0, pose: 'hips', expr: 'bored', look: [0.4, -0.7]}, {t: hits[1], pose: 'slump', expr: 'bored'}, {t: hits[2] + 0.1, pose: 'crossed', expr: 'worried'}, {t: hits[3], pose: 'slump', expr: 'dazed'}]}} />
			<Ball x={bx} y={by} r={78} rot={T * 500} />
			{hits.map((h, j) => inside(T, h, h + 0.3) && <g key={j} transform={`translate(${hx},${hy + 70})`} opacity={1 - (T - h) / 0.3}>{new Array(10).fill(0).map((_, q) => <path key={q} d={`M0,${-90 - (T - h) * 300} V${-150 - (T - h) * 420}`} stroke="#fff" strokeWidth={14} strokeLinecap="round" transform={`rotate(${q * 36})`} />)}</g>)}
			<g transform="translate(540,250)"><rect x={-430} y={-84} width={860} height={160} rx={34} fill="#0b1022" stroke="#ffd23f" strokeWidth={10} /><text y={40} textAnchor="middle" fontFamily={F} fontSize={104} fill="#ffd23f">HEADERS: {Math.round(lerp(1, 9000, seg(T, tHd, at('Headers', 2), 'in'))).toLocaleString('en-US')}</text></g>
		</Cam>
	);
};

const Best: React.FC<{T: number}> = ({T}) => (
	<Cam T={T} z={1 + 0.09 * (T - tBest)}>
		<Stadium T={T} colors={CR.argentina} hop={1.6} bg="#14245c" />
		{new Array(8).fill(0).map((_, i) => { const a = (i / 8) * Math.PI * 2 + T * 0.7; const z = Math.sin(a); return z < 0 ? <g key={i} transform={`translate(${540 + Math.cos(a) * 430},${1010 + z * 90}) scale(${1.05 * pop(T, tBest + 0.15 + i * 0.09)})`}><GoldBall /></g> : null; })}
		<P T={T} a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 540, y: 1720, scale: 1.62, acts: [{t: 0, pose: 'pointSky', expr: 'calm'}, {t: tBest + 1.2, pose: 'heart', expr: 'happy'}]}} />
		{new Array(8).fill(0).map((_, i) => { const a = (i / 8) * Math.PI * 2 + T * 0.7; const z = Math.sin(a); return z >= 0 ? <g key={i} transform={`translate(${540 + Math.cos(a) * 430},${1010 + z * 250}) scale(${1.25 * pop(T, tBest + 0.15 + i * 0.09)})`}><GoldBall /></g> : null; })}
	</Cam>
);

export const TallMessiScene: React.FC<SceneProps> = ({T}) => (
	<g>
		<Paint />
		{T < tKid && <Measure T={T} />}
		{inside(T, tKid, tNap) && <Desks T={T} />}
		{inside(T, tNap, tTall) && <Napkin T={T} />}
		{inside(T, tTall, tArg) && <Climb T={T} />}
		{inside(T, tArg, tDef) && <Coach T={T} />}
		{inside(T, tDef, tGone) && <Board T={T} />}
		{inside(T, tGone, tHd) && <Shelf T={T} />}
		{inside(T, tHd, tBest) && <Headers T={T} />}
		{inside(T, tBest, tShort) && <Best T={T} />}
		{T >= tShort && <Measure T={T} end />}
		<Flash T={T} at={[tKid, tNap, tTall, tArg, tDef, tGone, tHd, tBest, tShort]} a={0.38} d={0.1} />
	</g>
);
void Football;
