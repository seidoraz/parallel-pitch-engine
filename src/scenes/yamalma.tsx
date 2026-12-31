/** YamalMorocco: one phone-call decision on a map, then two finals turn over. */
import React from 'react';
import VO from '../episodes/vo/YamalMorocco.json';
import {Paint} from '../engine/stage';
import {Lift} from './goat/common';
import {Confetti, lineStart, wordClock, type SceneProps, type Vo} from './kit';
import {CR, Cam, DAY, F, Flash, INK, NIGHT, P, Plate, Slam, Stadium, Strike, VRays, clamp, inside, lerp, pop, seg} from './v';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const tSw = at('Morocco') - 0.12;
const tMap = L(1);
const tNo = at('no') - 0.05;
const tYes = L(2);
const tFin = L(3);
const tReal = L(4);
const tSm = L(5);
const tCh = L(6) + 0.32; // the net gets its moment before the cup
const tWc = L(7);
const tGap = at('But', 2) - 0.05;
const tMe = L(8);
const tPh = L(9);
const tJust = at('just') - 0.05;

const Star: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => <path d={new Array(5).fill(0).map((_, i) => { const a = ((i * 144 - 90) * Math.PI) / 180; return `${i ? 'L' : 'M'}${x + r * Math.cos(a)},${y + r * Math.sin(a)}`; }).join('') + 'Z'} fill="none" stroke="#0b6b3a" strokeWidth={r * 0.13} strokeLinejoin="round" />;

const Hook: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, tSw, tSw + 0.3, 'out');
	const y = lerp(-60, 2000, k);
	const who = (kit: string) => <P T={T + 0.3} a={{who: 'yamal', kit, number: kit === 'morocco' ? 10 : 19, x: 540, y: 2260, scale: 2.75, acts: [{t: 0, pose: 'crossed', expr: 'smug', snap: true}, {t: tSw + 0.36, pose: 'armsOut', expr: 'gasp', look: [0, 0.8]}, {t: tSw + 0.95, pose: 'thumbsUp', expr: 'grin'}]}} />;
	return (
		<Cam T={T} z={1.02 + 0.025 * T} hits={[[tSw + 0.2, 24]]}>
			<g><rect width={1080} height={1920} fill="#c60b1e" /><rect y={480} width={1080} height={960} fill="#ffc400" />{who('spain2026')}</g>
			<clipPath id="ymk"><path d={`M-100,-100 H1200 V${y - 60} L-100,${y + 60} Z`} /></clipPath>
			<g clipPath="url(#ymk)"><rect x={-50} y={-50} width={1200} height={2050} fill="#c1272d" /><Star x={540} y={560} r={430} />{who('morocco')}</g>
			{k > 0 && k < 1 && <path d={`M-100,${y + 60} L1200,${y - 60}`} stroke="#fff" strokeWidth={26} />}
			<Slam T={T} t0={tSw + 0.22} y={250} s={190} fill="#fff">MOROCCO?</Slam>
		</Cam>
	);
};

const MapShot: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, tMap + 0.15, at('Barcelona') + 0.25);
	const A = [400, 1500];
	const B = [790, 640];
	const q = (t: number) => { const u = 1 - t; const C = [330, 820]; return [u * u * A[0] + 2 * u * t * C[0] + t * t * B[0], u * u * A[1] + 2 * u * t * C[1] + t * t * B[1]]; };
	const [px, py] = q(k);
	const [nx, ny] = q(Math.min(1, k + 0.02));
	const ang = (Math.atan2(ny - py, nx - px) * 180) / Math.PI;
	const no = T > at('Yamal', 2) - 0.15;
	return (
		<Cam T={T} z={lerp(1.02, 1.12, seg(T, tMap, tYes))} x={lerp(540, 600, k)} y={lerp(1000, 860, k)} hits={[[tNo + 0.1, 30]]}>
			<rect x={-100} y={-100} width={1300} height={2200} fill="#2f8fc4" />
			{new Array(22).fill(0).map((_, i) => <path key={i} d="M0,0 q18,-14 36,0 t36,0" transform={`translate(${(i * 331) % 1080 + Math.sin(T + i) * 10},${(i * 197) % 1900})`} fill="none" stroke="#7cc3ea" strokeWidth={7} strokeLinecap="round" />)}
			{/* Iberia and North Africa */}
			<path d="M90,520 Q240,430 430,450 L700,470 Q800,500 900,540 L860,650 Q800,760 730,860 Q720,980 660,1080 Q560,1130 440,1140 Q400,1190 340,1150 Q220,1160 180,1100 Q150,960 170,800 Q100,650 90,520Z" fill="#ffcf4a" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
			<path d="M90,520 Q130,500 170,484 Q190,640 210,800 Q200,960 240,1138 Q200,1130 180,1100 Q150,960 170,800 Q100,650 90,520Z" fill="#8fc98a" stroke={INK} strokeWidth={9} />
			<path d="M-120,2100 V1720 Q80,1620 210,1500 Q300,1360 420,1270 Q520,1300 640,1330 Q800,1310 1200,1290 V2100Z" fill="#d3483f" stroke={INK} strokeWidth={12} strokeLinejoin="round" />
			<path d="M700,1322 Q740,1500 640,1680 Q560,1820 600,2100 H1200 V1290 Q800,1310 700,1322Z" fill="#c9b37f" stroke={INK} strokeWidth={10} />
			<Star x={400} y={1700} r={74} />
			{/* route */}
			<path d={new Array(40).fill(0).map((_, i) => { const [x, y] = q((i / 39) * k); return `${i ? 'L' : 'M'}${x},${y}`; }).join('')} fill="none" stroke="#fff" strokeWidth={13} strokeDasharray="30 24" strokeLinecap="round" />
			{[[A, 'RABAT'], [B, 'BARCELONA']].map(([p, n], i) => <g key={i} transform={`translate(${(p as number[])[0]},${(p as number[])[1]})`}><circle r={20} fill="#fff" stroke={INK} strokeWidth={10} /><text x={i ? 0 : 40} y={i ? 74 : 26} textAnchor={i ? 'middle' : 'start'} fontFamily={F} fontSize={56} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke">{n as string}</text></g>)}
			{!no && <g transform={`translate(${px},${py}) rotate(${ang})`}><path d="M-120,0 Q-120,-30 -60,-32 H70 Q124,-26 134,0 Q124,26 70,30 H-60 Q-120,28 -120,0Z" fill="#fff" stroke={INK} strokeWidth={10} /><path d="M20,-20 L-50,-130 H-90 L-50,-20Z M20,20 L-50,130 H-90 L-50,20Z" fill="#c1272d" stroke={INK} strokeWidth={10} /><path d="M-90,-10 L-140,-66 H-166 L-130,0 L-166,66 H-140 L-90,10Z" fill="#0b6b3a" stroke={INK} strokeWidth={9} /></g>}
			{/* the coach, then the answer */}
			<g transform={`translate(${lerp(-400, 0, pop(T, tMap + 0.05, 0.35))},0)`}><P T={T} l={DAY} a={{who: 'regragui', kit: 'auto', x: 200, y: 1960, scale: 1.45, acts: [{t: 0, pose: 'pointUp', expr: 'determined'}, {t: at('convince') - 0.2, pose: 'pray', expr: 'worried', look: [0.5, -0.5]}, {t: tNo + 0.1, pose: 'handsOnHead', expr: 'sad'}]}} /></g>
			{no && <g><P T={T} l={DAY} a={{who: 'yamal', kit: 'spain2026', number: 19, x: 800, y: lerp(2700, 1960, pop(T, at('Yamal', 2) - 0.15)), scale: 1.5, glide: true, acts: [{t: 0, pose: 'crossed', expr: 'calm', look: [-0.6, 0]}, {t: tNo, pose: 'defiant', expr: 'smug', look: [-0.6, 0]}]}} /><Slam T={T} t0={tNo} x={760} y={990} s={300} fill="#ff4a3d" r={8}>NO</Slam></g>}
		</Cam>
	);
};

const Yes: React.FC<{T: number}> = ({T}) => (
	<Cam T={T} z={1 + 0.06 * (T - tYes)} hits={[[at('yes') - 0.05, 30]]}>
		<VRays T={T} c="#0b6b3a" y={860} />
		<P T={T} a={{who: 'regragui', kit: 'auto', x: 300, y: 1800, scale: 1.85, turn: 0.5, acts: [{t: 0, pose: 'pray', expr: 'worried', look: [0.7, 0]}, {t: at('yes') - 0.05, pose: 'armsUp', expr: 'shout'}]}} />
		<P T={T} a={{who: 'yamal', kit: T > at('yes') - 0.05 ? 'morocco' : 'spain2026', number: 10, x: 780, y: 1800, scale: 1.8, turn: -0.5, acts: [{t: 0, pose: 'thinking', expr: 'thinking', look: [-0.4, -0.5]}, {t: at('yes') - 0.05, pose: 'thumbsUp', expr: 'grin', look: [0, 0]}]}} />
		<Slam T={T} t0={at('yes') - 0.05} y={300} s={330} fill="#7dff8a">YES!</Slam>
	</Cam>
);

const Penalty: React.FC<{T: number}> = ({T}) => (
	<g>
		<Cam T={T} z={1 + 0.02 * (T - tFin) + 0.12 * seg(T, at('Last-minute') - 0.1, at('Last-minute') + 0.4)} y={lerp(960, 1040, seg(T, at('Last-minute') - 0.1, at('Last-minute') + 0.4))}>
			<Stadium T={T} colors={CR.morocco} hop={1.4} k={1.35} oy={200} lines="box" gx={960} gy={690} gw={700} bg="#3a1018" board="#7dff8a" />
			<P T={T} a={{who: 'mendy', kit: 'gkGreen', number: 16, x: 540, y: 1150, scale: 0.86, moves: [{t: 0, x: 540}, {t: tFin + 1.0, x: 540}, {t: tFin + 1.5, x: 400}, {t: tFin + 2.2, x: 680}, {t: tFin + 2.8, x: 540}], acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: tFin + 0.9, pose: 'clapOver', expr: 'shout'}, {t: tFin + 1.6, pose: 'armsOut', expr: 'laugh'}, {t: tFin + 2.7, pose: 'gk', expr: 'determined'}]}} />
			<g transform="translate(540,1131)"><path d="M-472,6 V-540 H472 V6" fill="none" stroke={INK} strokeWidth={32} strokeLinejoin="round" /><path d="M-472,6 V-540 H472 V6" fill="none" stroke="#fff" strokeWidth={20} strokeLinejoin="round" /></g>
			<P T={T} a={{who: 'yamal', kit: 'morocco', number: 10, x: 540, y: 1840, scale: 1.7, turn: 3.27, enter: {from: 'left', at: tFin + 0.7, dur: 0.8}, acts: [{t: 0, pose: 'hips', expr: 'determined'}]}} />
		</Cam>
		<Plate T={T} t0={tFin + 0.05} a="MOROCCO" b="SENEGAL" ca="#c1272d" cb="#ffffff" ib="#0b6b3a" s={[0, 0]} label="AFRICA CUP FINAL" y={210} />
		<Slam T={T} t0={at('Last-minute') - 0.05} y={450} s={125}>90+24' PENALTY</Slam>
	</g>
);
const RealTag: React.FC<{T: number; t0: number}> = ({T, t0}) => <g transform={`translate(540,230) scale(${pop(T, t0)})`}><rect x={-290} y={-70} width={580} height={136} rx={30} fill="#0b1022" stroke="#9fc4ff" strokeWidth={10} /><circle cx={-222} r={20} fill="#ff4a3d" opacity={Math.sin(T * 9) > 0 ? 1 : 0.25} /><text x={26} y={34} textAnchor="middle" fontFamily={F} fontSize={92} fill="#cfe2ff">REAL LIFE</text></g>;

const Champs: React.FC<{T: number}> = ({T}) => (
	<Cam T={T} z={1 + 0.05 * (T - tCh)} hits={[[tCh, 26]]}>
		<Stadium T={T} colors={CR.morocco} hop={2.6} since={tCh - 0.5} bg="#3a1018" board="#7dff8a" />
		{[[170, 'brahim', 1.2, 1500], [910, 'extra4', 1.2, 1500]].map(([x, w, s, y], i) => <P key={i} T={T} a={{who: w as string, kit: 'morocco', number: [11, 2][i], x: x as number, y: y as number, scale: s as number, acts: [{t: 0, pose: i ? 'armsUp' : 'pump', expr: 'joy'}, {t: tCh + 0.9, pose: i ? 'roar' : 'armsUp', expr: 'shout'}]}} />)}
		<Lift T={T} t0={tCh + 0.05} k="CUP" light={NIGHT} a={{who: 'yamal', kit: 'morocco', number: 10, x: 540, y: 1720, scale: 1.6}} before={[{t: tCh - 1, pose: 'pump', expr: 'joy'}]} />
		<Confetti T={T} t0={tCh} W={1080} H={1920} colors={['#c1272d', '#0b6b3a', '#fff', '#ffd23f']} n={110} />
		<Slam T={T} t0={at('Champions') - 0.05} y={250} s={110} fill="#fff">FIRST SINCE 1976</Slam>
	</Cam>
);

/** Spain line up with a hole where he should be */
const Gap: React.FC<{T: number}> = ({T}) => {
	const g = T > tGap;
	const X = [[150, 'pedri', 20], [930, 'extra1', 9], [735, 'extra7', 16]] as const;
	return (
		<g>
			<Cam T={T} z={g ? lerp(1.0, 1.16, seg(T, tGap, tGap + 0.5)) : 1 + 0.02 * (T - tWc)} x={g ? 480 : 540} y={g ? 1080 : 960}>
				<Stadium T={T} colors={g ? CR.spain : CR.argentina} hop={1.2} bg="#1a1a4a" />
				{!g && <><P T={T} a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 300, y: 1700, scale: 1.62, turn: 0.4, enter: {from: 'left', at: tWc - 0.1, dur: 0.5}, acts: [{t: tWc + 0.4, pose: 'hips', expr: 'determined', look: [0.7, 0]}]}} /><P T={T} a={{who: 'pedri', kit: 'spain2026', number: 20, x: 790, y: 1700, scale: 1.62, turn: -0.4, enter: {from: 'right', at: tWc + 0.75, dur: 0.5}, acts: [{t: tWc + 1.3, pose: 'hips', expr: 'worried', look: [-0.7, 0]}]}} /></>}
				{g && X.map(([x, w, n], i) => <P key={i} T={T} a={{who: w, kit: 'spain2026', number: n, x, y: 1640, scale: 1.42, acts: [{t: 0, pose: i === 0 ? 'shrug' : 'nerves', expr: 'worried', look: [i === 0 ? 0.8 : -0.8, 0]}, {t: tGap + 0.9, pose: i === 1 ? 'facepalm' : 'hips', expr: 'sad', look: [i === 0 ? 0.8 : -0.8, 0]}]}} />)}
				{g && <g opacity={0.72 + 0.28 * Math.sin(T * 8)}><P T={0} a={{who: 'yamal', kit: 'spain2026', x: 445, y: 1650, scale: 1.45, silhouette: {color: '#1c2458', rim: '#9fc4ff'}, acts: [{t: 0, pose: 'hips'}]}} /></g>}
				{g && <g transform={`translate(445,1120) scale(${pop(T, tGap + 0.15)})`}><text y={70} textAnchor="middle" fontFamily={F} fontSize={260} fill="#ffd23f" stroke={INK} strokeWidth={30} paintOrder="stroke">?</text></g>}
			</Cam>
			<Plate T={T} t0={tWc + 0.02} a="ARG" b="SPAIN" ca="#6fbff0" ia={INK} cb="#c60b1e" ib="#ffc400" s={[0, 0]} label="WORLD CUP 2026 FINAL" y={210} />
		</g>
	);
};

const Again: React.FC<{T: number}> = ({T}) => (
	<Cam T={T} z={1 + 0.05 * (T - tMe)} hits={[[tMe + 0.2, 24]]}>
		<Stadium T={T} colors={CR.argentina} hop={2.6} since={tMe - 0.5} bg="#14245c" />
		<Lift T={T} t0={tMe + 0.12} k="WC" light={NIGHT} a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 540, y: 1740, scale: 1.85}} before={[{t: tMe - 1, pose: 'pump', expr: 'joy'}]} />
		<Confetti T={T} t0={tMe} W={1080} H={1920} colors={['#8fd0ff', '#fff', '#ffd23f']} n={120} />
		<g transform={`translate(860,1050) rotate(8) scale(${pop(T, at('again') - 0.05)})`}><circle r={130} fill="#ffd23f" stroke={INK} strokeWidth={14} /><text y={48} textAnchor="middle" fontFamily={F} fontSize={140} fill={INK}>x2</text></g>
	</Cam>
);

/** the calendar photo of 2007, then the two of them today */
const Photo: React.FC<{T: number}> = ({T}) => {
	const out = seg(T, tJust - 0.1, tJust + 0.35);
	const s = lerp(1.24, 0.62, out);
	const x = 540;
	const y = lerp(745, 420, out);
	return (
		<g>
			<VRays T={T} c={T > tJust ? '#2f6fb8' : '#7a5a3a'} y={820} />
			{T > tJust - 0.1 && <Cam T={T} z={1.02} hits={[[tJust + 0.35, 14]]}>
				<P T={T} a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 300, y: lerp(2600, 1760, out), scale: 1.55, glide: true, turn: 0.4, acts: [{t: 0, pose: 'heart', expr: 'love', look: [0.8, 0]}, {t: at('World', 2), pose: 'thumbsUp', expr: 'laugh', look: [0, 0]}]}} />
				<P T={T} a={{who: 'yamal', kit: 'morocco', number: 10, x: 790, y: lerp(2600, 1760, out), scale: 1.62, glide: true, turn: -0.4, acts: [{t: 0, pose: 'shrug', expr: 'smug', look: [-0.8, 0]}, {t: at('World', 2), pose: 'facepalm', expr: 'embarrassed', look: [0, 0]}]}} />
			</Cam>}
			<g transform={`translate(${x},${y}) rotate(${lerp(-3, 4, out) + Math.sin(T * 2) * 0.8}) scale(${s * pop(T, tPh - 0.05, 0.3)})`}>
				<rect x={-350} y={-390} width={700} height={800} rx={14} fill="#fffaf0" stroke={INK} strokeWidth={11} />
				<svg x={-310} y={-350} width={620} height={600} viewBox="0 0 620 600">
					<rect width={620} height={600} fill="#7fd0e6" />{new Array(7).fill(0).map((_, i) => <rect key={i} x={i * 100 - 10} width={6} height={600} fill="#fff" opacity={0.45} />)}{new Array(6).fill(0).map((_, i) => <rect key={i} y={i * 110} width={620} height={6} fill="#fff" opacity={0.45} />)}
					<P T={0} l={DAY} a={{who: 'messi@2009', kit: 'barca2009', number: 19, x: 300, y: 1010, scale: 1.55, acts: [{t: 0, pose: 'hug', expr: 'happy', look: [0.2, 0.7]}]}} />
					{/* the baby, wrapped in a towel */}
					<g transform="translate(330,452) rotate(-16)"><path d="M-130,10 Q-150,-70 -40,-84 H70 Q160,-70 150,20 Q140,96 20,100 Q-110,100 -130,10Z" fill="#fff" stroke={INK} strokeWidth={10} /><path d="M-60,96 Q-30,20 40,-82" fill="none" stroke="#c9dcea" strokeWidth={9} /><circle cx={-92} cy={-34} r={66} fill="#c98f66" stroke={INK} strokeWidth={10} /><path d="M-150,-52 Q-140,-112 -84,-104 Q-34,-98 -32,-58 Q-90,-92 -150,-52Z" fill="#2a1b14" /><circle cx={-116} cy={-28} r={7} fill={INK} /><circle cx={-70} cy={-28} r={7} fill={INK} /><path d="M-110,0 q18,16 36,0" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" /><circle cx={-128} cy={-8} r={10} fill="#ff9d8a" opacity={0.7} /><circle cx={-54} cy={-8} r={10} fill="#ff9d8a" opacity={0.7} /></g>
				</svg>
				<text y={350} textAnchor="middle" fontFamily={F} fontSize={58} fill={INK}>MESSI + YAMAL, 2007</text>
			</g>
		</g>
	);
};

export const YamalMoroccoScene: React.FC<SceneProps> = ({T}) => (
	<g>
		<Paint />
		{T < tMap && <Hook T={T} />}
		{inside(T, tMap, tYes) && <MapShot T={T} />}
		{inside(T, tYes, tFin) && <Yes T={T} />}
		{inside(T, tFin, tReal) && <Penalty T={T} />}
		{inside(T, tReal, tSm) && <g><g><Strike T={T} from={tReal} t0={at('chipped') + 0.05} who="brahim" kit="morocco" number={11} colors={CR.morocco} bg="#3a1018" keeper={{who: 'mendy', kit: 'gkGreen', number: 16, s: 0.72}} at={[0, 0.52]} result="catch" flight={0.85} s={1.75} hold={0.16}><P T={T} a={{who: 'brahim', kit: 'morocco', number: 11, x: 300, y: 1800, scale: 1.5, turn: 3.27, acts: [{t: 0, pose: 'idle'}, {t: at('straight') + 0.2, pose: 'handsOnHead', expr: 'shock'}]}} /></Strike></g><rect width={1080} height={1920} fill="#16336e" opacity={0.24} /><RealTag T={T} t0={tReal + 0.05} /></g>}
		{inside(T, tSm, tCh) && <Strike T={T} from={tSm} t0={at('smashes') - 0.05} hold={0.06} who="yamal" kit="morocco" number={10} colors={CR.morocco} bg="#3a1018" keeper={{who: 'mendy', kit: 'gkGreen', number: 16, s: 0.72}} at={[0.82, 0.86]} dive="diveL" flight={0.24} fire><Slam T={T} t0={at('smashes') + 0.24} y={330} s={280}>GOAL!</Slam></Strike>}
		{inside(T, tCh, tWc) && <Champs T={T} />}
		{inside(T, tWc, tMe) && <Gap T={T} />}
		{inside(T, tMe, tPh) && <Again T={T} />}
		{T >= tPh && <Photo T={T} />}
		<Flash T={T} at={[tMap, tYes, tFin, tReal, tSm, tCh, tWc, tGap, tMe, tPh]} a={0.38} d={0.1} />
	</g>
);
