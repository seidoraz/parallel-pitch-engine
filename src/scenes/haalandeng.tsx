/** HaalandEngland: papers first (passport, birth certificate), then a robot is switched on. */
import React from 'react';
import VO from '../episodes/vo/HaalandEngland.json';
import {GoalNet, Paint} from '../engine/stage';
import {Lift} from './goat/common';
import {Confetti, Snow, lineStart, wordClock, type SceneProps, type Vo} from './kit';
import {Ball, CR, Cam, DAY, F, Flash, INK, NIGHT, P, Plate, Slam, Stadium, Strike, VRays, Wide, clamp, inside, lerp, pop, seg} from './v';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const tEng = at('England') - 0.06;
const tCert = L(1);
const tLeeds = at('Leeds') - 0.05;
const tSemi = L(2);
const tReal = L(3);
const tTwice = at('twice') - 0.35;
const tBot = L(4);
const tPass = L(5);
const tH = at('Haaland', 2);
const tNil = at('nil');
const tFinal = L(6) + 0.3; // the second goal gets its moment
const tCross = L(7);
const tHead = at('head') + 0.1;
const tCh = L(8);
const tNor = L(9);
const tHome = L(10);
const tTurn = at('Turns') - 0.05;

/** the passport: a photo, one word crossed out, one stamp */
const Passport: React.FC<{T: number}> = ({T}) => (
	<Cam T={T} z={1.03 + 0.04 * T} r={-1.5} hits={[[tEng + 0.12, 34]]}>
		<rect x={-200} y={-200} width={1500} height={2400} fill="#24407a" />{new Array(14).fill(0).map((_, i) => <path key={i} d={`M-200,${i * 170} q750,${i % 2 ? 60 : -60} 1500,0`} fill="none" stroke="#2f529b" strokeWidth={22} />)}
		<g transform="translate(540,960)">
			<rect x={-480} y={-830} width={960} height={1640} rx={46} fill="#7a1722" stroke={INK} strokeWidth={16} /><rect x={-446} y={-796} width={892} height={1572} rx={26} fill="#f6efdf" stroke={INK} strokeWidth={9} />
			{new Array(12).fill(0).map((_, i) => <circle key={i} cx={-200 + (i % 4) * 150} cy={-500 + Math.floor(i / 4) * 420} r={150} fill="none" stroke="#e8dcc0" strokeWidth={10} />)}
			<text y={-694} textAnchor="middle" fontFamily={F} fontSize={86} fill="#7a1722">PASSPORT</text>
			<svg x={-330} y={-650} width={660} height={640} viewBox="0 0 660 640"><rect width={660} height={760} fill="#cfe0ea" /><P T={T + 0.3} l={DAY} a={{who: 'haaland', kit: T > tEng + 0.1 ? 'england' : 'norway', number: 9, x: 330, y: 1350, scale: 2.05, acts: [{t: 0, pose: 'idle', expr: 'neutral', snap: true}, {t: tEng + 0.42, pose: 'idle', expr: 'grin'}]}} /></svg>
			<rect x={-330} y={-650} width={660} height={640} fill="none" stroke={INK} strokeWidth={13} />
			<text x={-400} y={72} fontFamily={F} fontSize={52} fill="#8d8570">NAME</text><text x={-400} y={156} fontFamily={F} fontSize={88} fill={INK}>ERLING HAALAND</text>
			<text x={-400} y={500} fontFamily={F} fontSize={52} fill="#8d8570">PLAYS FOR</text><text x={-400} y={592} fontFamily={F} fontSize={96} fill={INK}>NORWAY</text>
			<path d={`M-412,564 L${lerp(-412, 20, seg(T, tEng - 0.32, tEng - 0.1))},548`} stroke="#d3202f" strokeWidth={24} strokeLinecap="round" opacity={T > tEng - 0.32 ? 1 : 0} />
			{T > tEng && <g transform={`translate(170,640) rotate(-12) scale(${lerp(2.6, 1, seg(T, tEng, tEng + 0.12, 'in'))})`}><rect x={-270} y={-92} width={540} height={184} rx={26} fill="#fffaf0" stroke="#d3202f" strokeWidth={20} /><text y={46} textAnchor="middle" fontFamily={F} fontSize={128} fill="#d3202f">ENGLAND</text></g>}
		</g>
	</Cam>
);

/** baby Haaland, already with the bun */
const Baby: React.FC<{T: number}> = ({T}) => (
	<g>
		<path d="M-250,60 Q-280,-40 -120,-70 H150 Q300,-50 290,70 Q270,170 30,176 Q-220,176 -250,60Z" fill="#fff" stroke={INK} strokeWidth={13} /><path d="M-110,170 Q-60,40 60,-66" fill="none" stroke="#c9dcea" strokeWidth={12} />
		<g transform={`translate(-130,-60) rotate(${Math.sin(T * 5) * 3})`}>
			<circle cx={66} cy={-118} r={40} fill="#e2c072" stroke={INK} strokeWidth={11} />
			<circle r={122} fill="#f6d6bd" stroke={INK} strokeWidth={13} /><path d="M-112,-44 Q-96,-122 0,-124 Q100,-120 114,-40 Q30,-92 -112,-44Z" fill="#e2c072" stroke={INK} strokeWidth={10} />
			<path d="M-70,-26 L-26,-12 M30,-12 L74,-26" stroke="#b08a45" strokeWidth={11} strokeLinecap="round" /><circle cx={-42} cy={14} r={13} fill={INK} /><circle cx={46} cy={14} r={13} fill={INK} />
			<path d="M-34,62 Q4,38 42,62" fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" /><circle cx={-76} cy={44} r={18} fill="#ff9d8a" opacity={0.6} /><circle cx={80} cy={44} r={18} fill="#ff9d8a" opacity={0.6} />
		</g>
		<g transform={`translate(210,-70) rotate(${T * 40})`}><Ball x={0} y={0} r={62} /></g>
	</g>
);
const Certificate: React.FC<{T: number}> = ({T}) => (
	<Cam T={T} z={1.02 + 0.06 * (T - tCert)} hits={[[tLeeds + 0.1, 30]]}>
		<rect x={-200} y={-200} width={1500} height={2400} fill="#3a5a4a" />
		<g transform="translate(540,900) rotate(1.5)">
			<rect x={-460} y={-740} width={920} height={1400} rx={18} fill="#fffaf0" stroke={INK} strokeWidth={14} /><rect x={-420} y={-700} width={840} height={1320} fill="none" stroke="#b08a45" strokeWidth={10} />
			<text y={-580} textAnchor="middle" fontFamily={F} fontSize={84} fill="#7a5a24">BIRTH CERTIFICATE</text>
			<g transform={`translate(0,-310) scale(${1.02 * pop(T, tCert + 0.05)})`}><Baby T={T} /></g>
			<text y={-30} textAnchor="middle" fontFamily={F} fontSize={74} fill={INK}>21 JULY 2000</text>
			{T > tLeeds && <g transform={`translate(0,130) rotate(-5) scale(${lerp(2.4, 1, seg(T, tLeeds, tLeeds + 0.13, 'in'))})`}><rect x={-380} y={-96} width={760} height={190} rx={24} fill="#fff1d6" stroke="#d3202f" strokeWidth={18} /><text y={44} textAnchor="middle" fontFamily={F} fontSize={122} fill="#d3202f">LEEDS, ENG</text></g>}
		</g>
	</Cam>
);

const Semi: React.FC<{T: number}> = ({T}) => {
	const real = T >= tReal;
	const s2 = real ? (T > tTwice + 0.62 ? 2 : T > tTwice ? 1 : 0) : 0;
	return (
		<g>
			<Cam T={T} z={1 + 0.012 * (T - tSemi)} hits={[[tTwice, 22], [tTwice + 0.62, 30]]}>
				<Stadium T={T} colors={real ? CR.argentina : CR.england} hop={real && T > tTwice ? 2.5 : 1.3} since={tTwice} bg="#1a2158" lines="mid" />
				{real && [[140, 'extra2'], [950, 'extra7']].map(([x, w], i) => <P key={i} T={T} a={{who: w as string, kit: 'argentina2022', number: 5 + i, x: x as number, y: 1430, scale: 0.98, acts: [{t: 0, pose: 'clap', expr: 'determined'}, {t: tTwice + i * 0.15, pose: i ? 'roar' : 'armsUp', expr: 'shout'}]}} />)}
				<P T={T} a={{who: 'bellingham', kit: 'england', number: 10, x: 300, y: 1690, scale: 1.55, turn: 0.4, enter: {from: 'left', at: tSemi + 0.2, dur: 0.6}, acts: [{t: tSemi + 0.8, pose: 'clap', expr: 'determined', look: [0.6, 0]}, {t: at('minutes') - 0.2, pose: 'hips', expr: 'smug', look: [0.6, 0]}, {t: tTwice + 0.1, pose: 'handsOnHead', expr: 'shock'}, {t: tTwice + 0.8, pose: 'sink', expr: 'cry'}]}} />
				<P T={T} a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 790, y: 1690, scale: 1.55, turn: -0.4, enter: {from: 'right', at: at('Semi-final') - 0.4, dur: 0.55}, acts: [{t: at('Semi-final') + 0.2, pose: 'hips', expr: 'worried', look: [-0.6, 0]}, {t: tTwice, pose: 'pump', expr: 'shout'}, {t: tTwice + 0.62, pose: 'armsUp', expr: 'joy'}]}} />
			</Cam>
			<Plate T={T} t0={tSemi + 0.05} a="ENGLAND" b="ARG" ca="#ffffff" ia="#12275a" cb="#6fbff0" ib={INK} s={[1, s2]} label={real ? "90+2'" : 'SEMI-FINAL 2026'} y={real ? 440 : 210} />
			{!real && <Slam T={T} t0={at('five') - 0.05} y={460} s={200}>85'</Slam>}
			{real && <><rect width={1080} height={1920} fill="#16336e" opacity={0.2} /><g transform={`translate(540,230) scale(${pop(T, tReal + 0.03)})`}><rect x={-290} y={-70} width={580} height={136} rx={30} fill="#0b1022" stroke="#9fc4ff" strokeWidth={10} /><circle cx={-222} r={20} fill="#ff4a3d" opacity={Math.sin(T * 9) > 0 ? 1 : 0.25} /><text x={26} y={34} textAnchor="middle" fontFamily={F} fontSize={92} fill="#cfe2ff">REAL LIFE</text></g></>}
		</g>
	);
};

/** boot sequence */
const Robot: React.FC<{T: number}> = ({T}) => {
	const d = T - tBot;
	const on = T > at('robot') - 0.05;
	const load = Math.round(100 * seg(T, tBot + 0.1, at('robot'), 'linear'));
	const G = on ? '#ff3b2f' : '#59e0ff';
	return (
		<Cam T={T} z={1.02 + 0.05 * d} hits={[[at('robot'), 34]]}>
			<rect x={-100} y={-100} width={1300} height={2200} fill={on ? '#2a0a12' : '#07162b'} />
			{new Array(26).fill(0).map((_, i) => <path key={i} d={`M-100,${i * 80} H1200`} stroke={G} strokeWidth={3} opacity={0.18} />)}{new Array(16).fill(0).map((_, i) => <path key={i} d={`M${i * 80 - 60},-100 V2100`} stroke={G} strokeWidth={3} opacity={0.18} />)}
			<circle cx={540} cy={860} r={470 + 14 * Math.sin(T * 9)} fill="none" stroke={G} strokeWidth={8} strokeDasharray="60 26" transform={`rotate(${T * 50} 540 860)`} opacity={0.8} />
			<P T={T} a={{who: 'haaland', kit: 'england', number: 9, x: 540, y: 2300, scale: 2.75, acts: [{t: 0, pose: 'idle', expr: 'neutral'}, {t: at('robot') - 0.08, pose: 'defiant', expr: 'rage'}]}} />
			{/* steel plate and the eye */}
			<path d={`M0,${lerp(500, 1500, (d * 0.75) % 1)} H1080`} stroke={G} strokeWidth={14} opacity={0.65} />
			{on && <g opacity={0.85 + 0.15 * Math.sin(T * 40)}>{[482, 612].map((x) => <g key={x} transform={`translate(${x},900)`}><circle r={62} fill="#ff3b2f" opacity={0.25} /><circle r={30} fill="#ff3b2f" /><circle r={12} fill="#fff" /></g>)}</g>}
			{[[90, 560, 1, 1], [990, 560, -1, 1], [90, 1180, 1, -1], [990, 1180, -1, -1]].map(([x, y, a, b], i) => <path key={i} d={`M${x},${y + 110 * b} V${y} H${x + 110 * a}`} fill="none" stroke={G} strokeWidth={14} />)}
			<g transform="translate(540,270)"><rect x={-420} y={-90} width={840} height={180} rx={24} fill="#0b1022" stroke={G} strokeWidth={9} /><text y={-14} textAnchor="middle" fontFamily={F} fontSize={62} fill={G}>{on ? 'TARGET: GOAL' : 'HAALAND.EXE'}</text><rect x={-360} y={18} width={720} height={40} rx={12} fill="#1a2348" /><rect x={-360} y={18} width={7.2 * load} height={40} rx={12} fill={G} /></g>
		</Cam>
	);
};

const Pass: React.FC<{T: number}> = ({T}) => {
	const t0 = at('finds') + 0.1;
	return (
		<Cam T={T} z={1.04} hits={[[t0, 14]]}>
			<Stadium T={T} colors={CR.england} lines="none" k={1.8} oy={-120} cx={860 + (T - tPass) * 90} bg="#1a2158" />
			<P T={T} a={{who: 'bellingham', kit: 'england', number: 10, x: lerp(180, 440, clamp((T - tPass) / Math.max(0.1, t0 - 0.3 - tPass))), y: 1700, scale: 1.7, facing: 1, acts: [{t: tPass - 0.8, pose: 'run', expr: 'determined'}, {t: t0 - 0.335, pose: 'shoot', expr: 'shout'}]}} />
			<Ball x={640 + Math.max(0, T - t0) * 2600} y={1650 - Math.max(0, T - t0) * 700} r={64} rot={T * 1100} ground={1650} />
		</Cam>
	);
};

/** the head rises over the defenders like the sun */
const Giant: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, at('giant') - 0.25, tHead, 'out');
	const b = clamp((T - tCross) / (tHead - tCross));
	const bx = T < tHead ? lerp(1250, 700, b) : 700 - (T - tHead) * 3600;
	const by = T < tHead ? lerp(900, 560, b) - Math.sin(b * Math.PI) * 420 : 560 + (T - tHead) * 700;
	const men: [string, string, number, number][] = [['pedri', 'spain2026', 200, 20], ['extra1', 'spain2026', 470, 5], ['extra7', 'spain2026', 760, 14], ['extra4', 'spain2026', 960, 3]];
	return (
		<Cam T={T} z={1.02 + 0.04 * k} hits={[[tHead, 40]]}>
			<Stadium T={T} colors={CR.spain} hop={1.4} bg="#2a1030" lines="none" k={1.6} oy={60} />
			<g transform={`translate(0,${lerp(900, 0, k)})`}><P T={T} a={{who: 'haaland', kit: 'england', number: 9, x: 520, y: 2700, scale: 3.6, glide: true, acts: [{t: 0, pose: 'idle', expr: 'determined', look: [0.6, -0.8]}, {t: tHead - 0.1, pose: 'idle', expr: 'rage', look: [0.2, 0]}]}} /></g>
			{men.map(([w, kit, x, n], i) => <P key={i} T={T} a={{who: w, kit, number: n, x, y: 1800 - Math.max(0, Math.sin(clamp((T - tHead + 0.4) / 0.7) * Math.PI)) * 90, scale: 1.1, glide: true, acts: [{t: 0, pose: 'nerves', expr: 'worried', look: [0.4, -0.8]}, {t: at('giant') + i * 0.08, pose: i % 2 ? 'handsOnHead' : 'armsUp', expr: 'scared', look: [0, -1]}]}} />)}
			<Ball x={bx} y={by} r={74} rot={T * 900} />
			{inside(T, tHead, tHead + 0.3) && <g transform="translate(660,600)" opacity={1 - (T - tHead) / 0.3}>{new Array(14).fill(0).map((_, i) => <path key={i} d={`M0,${-100 - (T - tHead) * 500} V${-190 - (T - tHead) * 900}`} stroke={i % 2 ? '#ffd23f' : '#fff'} strokeWidth={24} strokeLinecap="round" transform={`rotate(${i * 25.7})`} />)}</g>}
		</Cam>
	);
};
const Net: React.FC<{T: number; t0: number}> = ({T, t0}) => {
	const d = T - t0;
	const f = clamp(d / 0.2);
	const hit = d - 0.2;
	return (
		<Cam T={T} z={1.04} hits={[[t0 + 0.2, 36]]}>
			<Stadium T={T} colors={CR.england} hop={2.4} since={t0 + 0.2} k={1.35} oy={200} lines="box" gx={960} gy={690} gw={700} bg="#1a2158" />
			<Wide k={1.35} oy={200}><GoalNet x={960} y={690} w={700} h={400} bulge={hit > 0 ? Math.exp(-hit * 3) * Math.cos(hit * 14) * 1.4 + 0.25 : 0} bx={-190} by={-290} /></Wide>
			<P T={T} a={{who: 'keeper', kit: 'gkNeon', x: 620, y: 1160, scale: 1.05, acts: [{t: t0 - 1, pose: 'gk'}, {t: t0 - 0.15, pose: 'diveR', expr: 'shout'}]}} />
			<Ball x={lerp(1000, 285, f)} y={hit < 0 ? lerp(300, 735, f) : Math.min(1090, 735 + hit * hit * 1300)} r={lerp(80, 36, f)} rot={T * 800} />
		</Cam>
	);
};

const Champs: React.FC<{T: number}> = ({T}) => (
	<Cam T={T} z={1 + 0.035 * (T - tCh)} hits={[[tCh + 0.05, 26]]}>
		<Stadium T={T} colors={CR.england} hop={2.6} since={tCh - 0.5} bg="#1a2158" />
		<P T={T} a={{who: 'bellingham', kit: 'england', number: 10, x: 170, y: 1540, scale: 1.24, acts: [{t: 0, pose: 'pump', expr: 'joy'}, {t: tCh + 0.8, pose: 'armsUp', expr: 'shout'}, {t: tCh + 2, pose: 'roar', expr: 'shout'}]}} />
		<P T={T} a={{who: 'kane', kit: 'england', number: 7, x: 915, y: 1540, scale: 1.24, acts: [{t: 0, pose: 'armsUp', expr: 'cry'}, {t: tCh + 1, pose: 'pray', expr: 'joy'}, {t: tCh + 2.1, pose: 'armsUp', expr: 'joy'}]}} />
		<Lift T={T} t0={tCh + 0.1} k="WC" light={NIGHT} a={{who: 'haaland', kit: 'england', number: 9, x: 540, y: 1740, scale: 1.62}} before={[{t: tCh - 1, pose: 'roar', expr: 'shout'}]} />
		<Confetti T={T} t0={tCh} W={1080} H={1920} colors={['#fff', '#d8202f', '#12275a', '#ffd23f']} n={120} />
		<Slam T={T} t0={at('sixty') - 0.05} y={230} s={138} fill="#fff">1966 → 2026</Slam>
	</Cam>
);

/** Oslo, a sofa, snow */
const Norway: React.FC<{T: number}> = ({T}) => (
	<Cam T={T} z={1.02 + 0.04 * (T - tNor)}>
		<rect x={-100} y={-100} width={1300} height={2200} fill="#5a3a2e" />{new Array(9).fill(0).map((_, i) => <path key={i} d={`M-100,${60 + i * 160} H1200`} stroke="#482c22" strokeWidth={12} />)}
		<g transform="translate(540,470) scale(0.84)"><rect x={-300} y={-230} width={600} height={470} fill="#17254f" stroke={INK} strokeWidth={22} /><svg x={-290} y={-220} width={580} height={450} viewBox="0 0 580 450"><path d="M0,450 V320 L120,200 L220,300 L340,140 L470,300 L580,230 V450Z" fill="#e8f1ff" /><Snow T={T} W={580} H={450} n={60} /></svg><path d="M0,-230 V240 M-300,0 H300" stroke={INK} strokeWidth={18} /><rect x={-320} y={236} width={640} height={36} rx={8} fill="#8a5a34" stroke={INK} strokeWidth={9} /></g>
		<rect x={-100} y={1400} width={1300} height={760} fill="#7a5038" stroke={INK} strokeWidth={10} />
		<ellipse cx={540} cy={1760} rx={620} ry={120} fill="#b5402f" stroke={INK} strokeWidth={10} />
		<g transform="translate(0,-210)"><rect x={60} y={1080} width={960} height={420} rx={70} fill="#2f5d73" stroke={INK} strokeWidth={14} />
		{[['odegaard', 280, 0], ['extra2', 545, 1], ['extra4', 810, 2]].map(([w, x, i]) => <P key={i} T={T} a={{who: w as string, kit: 'norway', number: [10, 8, 6][i as number], x: x as number, y: 1880, scale: 1.3, glide: true, acts: [{t: 0, pose: i === 1 ? 'facepalm' : i === 2 ? 'crossed' : 'slump', expr: 'sad', look: [0, 0.2]}, {t: tNor + 0.9, pose: i === 1 ? 'crossed' : i === 2 ? 'facepalm' : 'crossed', expr: 'bored', look: [0, 0.2]}]}} />)}
		<rect x={30} y={1430} width={1020} height={240} rx={60} fill="#3d7590" stroke={INK} strokeWidth={14} /><path d="M370,1440 V1660 M710,1440 V1660" stroke={INK} strokeWidth={10} opacity={0.6} /></g>
		{/* light of the screen */}
		<rect width={1080} height={1920} fill={Math.sin(T * 17) > 0.2 ? '#7fb6ff' : '#ffb0a0'} opacity={0.14 + 0.06 * Math.sin(T * 23)} />
		<g transform="translate(540,1880)"><rect x={-360} y={-110} width={720} height={260} rx={24} fill="#14161f" stroke={INK} strokeWidth={14} /><rect x={-60} y={-150} width={120} height={50} fill="#14161f" /></g>
		<Slam T={T} t0={at('Norway') - 0.05} y={170} s={170} fill="#fff">NORWAY</Slam>
	</Cam>
);

/** a terrace in Leeds, in the rain */
const Home: React.FC<{T: number}> = ({T}) => {
	const sign = pop(T, at('Leeds', 2) - 0.08, 0.3);
	const z = lerp(1.35, 1, seg(T, tTurn, at('Leeds', 2) - 0.05));
	return (
		<Cam T={T} x={540} y={lerp(1180, 960, seg(T, tTurn, at('Leeds', 2) - 0.05))} z={z + 0.03 * (T - tHome)} hits={[[at('Leeds', 2), 26]]}>
			<rect x={-300} y={-300} width={1700} height={2500} fill="#8d9db3" />
			{[0, 1, 2].map((i) => <ellipse key={i} cx={(i * 470 + T * 30) % 1500 - 200} cy={150 + i * 90} rx={260} ry={70} fill="#6f7f96" opacity={0.8} />)}
			{[-1, 0, 1].map((h) => <g key={h} transform={`translate(${540 + h * 640},0)`}>
				<path d="M-330,560 L0,330 L330,560Z" fill="#3d4250" stroke={INK} strokeWidth={13} /><rect x={190} y={330} width={80} height={170} fill="#8f3f30" stroke={INK} strokeWidth={10} />
				<rect x={-320} y={555} width={640} height={1010} fill="#b04f3b" stroke={INK} strokeWidth={13} />
				{new Array(16).fill(0).map((_, r) => new Array(5).fill(0).map((__, c) => <rect key={`${r}${c}`} x={-300 + c * 124 + (r % 2) * 50} y={580 + r * 62} width={84} height={22} rx={4} fill="#8f3d2d" opacity={0.55} />))}
				{[-190, 60].map((x) => <g key={x}><rect x={x} y={660} width={140} height={190} fill="#ffe9a8" stroke="#fff" strokeWidth={16} /><path d={`M${x + 70},660 V850 M${x},755 H${x + 140}`} stroke="#fff" strokeWidth={11} /></g>)}
				<rect x={-110} y={1010} width={220} height={550} rx={10} fill={h ? '#1f4a7a' : '#ffd23f'} stroke="#fff" strokeWidth={18} /><circle cx={74} cy={1300} r={14} fill={INK} />
			</g>)}
			<rect x={-300} y={1560} width={1700} height={700} fill="#6b7280" stroke={INK} strokeWidth={10} /><rect x={-300} y={1560} width={1700} height={50} fill="#9aa3b2" />
			<Lift T={T} t0={tHome - 1} k="WC" light={DAY as never} a={{who: 'haaland', kit: 'england', number: 9, x: 540, y: 1770, scale: 1.42}} before={[]} />
			{new Array(60).fill(0).map((_, i) => { const x = (i * 211 + T * 130) % 1500 - 200; const y = ((i * 367 + T * 2100) % 2300) - 150; return <path key={i} d={`M${x},${y} l-14,64`} stroke="#dfe9f7" strokeWidth={6} strokeLinecap="round" opacity={0.55} />; })}
			{sign > 0 && <g transform={`translate(540,${lerp(-200, 265, clamp(sign))}) scale(${sign})`}><path d="M-250,-400 V-90 M250,-400 V-90" stroke={INK} strokeWidth={16} /><rect x={-400} y={-120} width={800} height={240} rx={28} fill="#1d6b3f" stroke="#fff" strokeWidth={14} /><text y={66} textAnchor="middle" fontFamily={F} fontSize={200} fill="#fff">LEEDS</text></g>}
		</Cam>
	);
};

export const HaalandEnglandScene: React.FC<SceneProps> = ({T}) => {
	const tPost = tCh - 0.42;
	return (
		<g>
			<Paint />
			{T < tCert && <Passport T={T} />}
			{inside(T, tCert, tSemi) && <Certificate T={T} />}
			{inside(T, tSemi, tBot) && <Semi T={T} />}
			{inside(T, tBot, tPass) && <Robot T={T} />}
			{inside(T, tPass, tH - 0.12) && <Pass T={T} />}
			{inside(T, tH - 0.12, tFinal) && <Strike T={T} from={tH - 0.12} t0={tH + 0.42} run={0.3} who="haaland" kit="england" number={9} colors={CR.england} bg="#1a2158" keeper={{who: 'emimartinez', kit: 'gkPurple', number: 23, s: 0.78}} at={[0.8, 0.5]} dive="diveL" flight={0.24} fire><Slam T={T} t0={tH + 0.72} y={330} s={330}>2 - 0</Slam></Strike>}
			{inside(T, tFinal, tCross) && <Face T={T} />}
			{inside(T, tCross, tPost) && <Giant T={T} />}
			{inside(T, tPost, tCh) && <Net T={T} t0={tPost} />}
			{inside(T, tCh, tNor) && <Champs T={T} />}
			{inside(T, tNor, tHome) && <Norway T={T} />}
			{T >= tHome && <Home T={T} />}
			<Flash T={T} at={[tCert, tSemi, tReal, tBot, tPass, tH - 0.12, tFinal, tCross, tPost, tCh, tNor, tHome]} a={0.36} d={0.1} />
		</g>
	);
};

const Face: React.FC<{T: number}> = ({T}) => (
	<g>
		<Cam T={T} z={1 + 0.03 * (T - tFinal)}>
			<Stadium T={T} colors={CR.spain} hop={1.5} bg="#2a1030" />
			<P T={T} a={{who: 'haaland', kit: 'england', number: 9, x: 300, y: 1700, scale: 1.55, turn: 0.5, acts: [{t: tFinal - 1, pose: 'hips', expr: 'determined', look: [0.7, 0]}, {t: at('Extra') + 0.1, pose: 'kneesRest', expr: 'determined'}]}} />
			<P T={T} a={{who: 'yamal', kit: 'spain2026', number: 19, x: 800, y: 1700, scale: 1.5, turn: -0.5, acts: [{t: tFinal - 1, pose: 'crossed', expr: 'smug', look: [-0.7, -0.3]}, {t: at('Spain') - 0.1, pose: 'shrug', expr: 'smug', look: [-0.7, -0.3]}]}} />
		</Cam>
		<Plate T={T} t0={tFinal + 0.02} a="ENGLAND" b="SPAIN" ca="#ffffff" ia="#12275a" cb="#c60b1e" ib="#ffc400" s={[0, 0]} label="WORLD CUP FINAL" y={210} />
		<Slam T={T} t0={at('Extra') - 0.05} y={460} s={170}>118'</Slam>
	</g>
);
void VRays;
