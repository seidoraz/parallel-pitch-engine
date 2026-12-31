/** GoalThousand: a countdown thriller with a punchline. The mechanical counter is the hero, the free kick is one continuous moment. */
import React from 'react';
import VO from '../episodes/vo/GoalThousand.json';
import {GoalNet} from '../engine/stage';
import {RIG_SCALE} from '../rig/adapter';
import {Confetti, Actor, camAt, lineStart, wordClock, type SceneProps, type Vo} from './kit';
import {Ball, CR, Cam, F, Flash, INK, NIGHT, Odo, P, Plate, Slam, Stadium, Txt, VRays, Wide, clamp, inside, lerp, pop, seg} from './v';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const NAS = CR.nassr;

const tK = at('1000');
const tVs = at('against') - 0.08;
const tStairs = L(1);
const tNobody = at('Nobody') - 0.1;
const tFace = L(2);
const t999 = at('999') - 0.12;
const tFk = L(3);
const tLie = L(4);
const tParis = at('Paris') - 0.15;
const tHit = L(5);
const tBoot = at('hits') + 0.12;
const tWide = at('wide') - 0.05;
const tClip = L(6);
const tTouch = at('clips') + 0.12;
const tIn = at('in', 2) - 0.05;
const tK2 = L(7);
const tRef = L(8);
const tOwn = at('Own') - 0.08;
const tEnd = L(9);
const tDrop = at('Still') - 0.05;

/** 1. the promise: his thousandth ... and who is standing there */
const Hook: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, tVs, tVs + 0.22, 'out');
	const X = -1080 * k;
	return (
		<Cam T={T} z={1.02 + 0.02 * T} hits={[[tK + 0.2, 26], [tVs + 0.2, 20]]}>
			<g transform={`translate(${X},0)`}>
				<clipPath id="hk1"><rect width={1080} height={1920} /></clipPath>
				<g clipPath="url(#hk1)"><VRays T={T} c="#1f3a93" y={900} /></g>
				<P T={T + 0.25} a={{who: 'ronaldo', kit: 'nassr', number: 7, x: 540, y: 2240, scale: 2.55, acts: [{t: 0, pose: 'pointViewer', expr: 'shout', snap: true}, {t: 1.05, pose: 'chestBeat', expr: 'determined'}, {t: tK + 0.25, pose: 'armsUp', expr: 'joy', look: [0, -0.6]}, {t: tK + 1, pose: 'pointUp', expr: 'smug'}]}} />
				<Odo T={T} x={540} y={300} keys={[[0, 999], [tK, 1000]]} comma s={1.12} c="#0b1022" />
				<g transform="translate(1080,0)">
					<clipPath id="hk2"><rect width={1080} height={1920} /></clipPath>
					<g clipPath="url(#hk2)"><VRays T={T} c="#d9628f" y={900} /></g>
					<P T={T} a={{who: 'messi@2022', kit: 'miami', number: 10, x: 540, y: 2180, scale: 2.6, acts: [{t: 0, pose: 'crossed', expr: 'calm', look: [-0.8, 0]}, {t: at('Messi') - 0.05, pose: 'crossed', expr: 'smug', look: [0, 0]}]}} />
					<Slam T={T} t0={at('Messi')} y={300} s={250} fill="#fff">MESSI</Slam>
				</g>
			</g>
		</Cam>
	);
};

/** 2. a staircase of goals into the sky: he sits on 992, the summit is empty */
const Stairs: React.FC<{T: number}> = ({T}) => {
	const SX = 230;
	const SY = 176;
	const N0 = 986;
	const step = (n: number) => [(n - N0) * SX, -(n - N0) * SY] as const;
	const walk = clamp((T - tStairs) / (at('992') - tStairs + 0.1));
	const p = 988 + 4 * walk;
	const i = Math.floor(p);
	const f = seg(p - i, 0.25, 0.95);
	const [ax, ay] = step(i);
	const px = ax + f * SX;
	const py = ay - f * SY - Math.sin(f * Math.PI) * 60;
	const cam = camAt([{t: tStairs, x: 480, y: -640, z: 0.95}, {t: at('992'), x: px, y: step(992)[1] - 330, z: 1}, {t: tNobody, x: step(992)[0] + 40, y: step(992)[1] - 330, z: 1.02}, {t: tNobody + 0.9, x: step(1000)[0] - 60, y: step(1000)[1] - 260, z: 0.92}, {t: tFace, x: step(1000)[0] - 20, y: step(1000)[1] - 290, z: 1.02}], T);
	const on = T > at('992') + 0.05;
	return (
		<g>
			<defs><linearGradient id="g1sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141b4d" /><stop offset="0.55" stopColor="#5a3f97" /><stop offset="1" stopColor="#f08a5d" /></linearGradient></defs>
			<rect width={1080} height={1920} fill="url(#g1sky)" />
			{new Array(40).fill(0).map((_, k) => <circle key={k} cx={(k * 277) % 1080} cy={(k * 173) % 900} r={2 + (k % 3)} fill="#fff" opacity={0.3 + 0.4 * Math.abs(Math.sin(T * 2 + k))} />)}
			<g transform={`translate(540,960) scale(${cam.z}) translate(${-cam.x},${-cam.y})`}>
				{new Array(9).fill(0).map((_, k) => <g key={k} transform={`translate(${-500 + k * 520 + T * 20},${200 - k * 260})`} opacity={0.35}><ellipse rx={220} ry={54} fill="#fff" /><ellipse cx={-70} cy={-40} rx={110} ry={60} fill="#fff" /><ellipse cx={80} cy={-34} rx={90} ry={50} fill="#fff" /></g>)}
				{/* glow over the summit */}
				<circle cx={step(1000)[0]} cy={step(1000)[1] - 260} r={430} fill="#ffe27a" opacity={0.16 + 0.05 * Math.sin(T * 5)} /><circle cx={step(1000)[0]} cy={step(1000)[1] - 260} r={270} fill="#ffe27a" opacity={0.2} />
				{new Array(17).fill(0).map((_, k) => {
					const n = N0 + k;
					const [x, y] = step(n);
					const top = n === 1000;
					if (n > 1000) return null;
					const lit = n <= Math.round(p);
					return (
						<g key={n}>
							<rect x={x - SX / 2} y={y} width={SX + 6} height={2600} fill={top ? '#ffd23f' : lit ? '#ffde00' : '#33407c'} stroke={INK} strokeWidth={10} />
							<rect x={x - SX / 2 + 8} y={y + 6} width={SX - 10} height={20} fill="#fff" opacity={0.35} />
							<text x={x + 2} y={y + 112} textAnchor="middle" fontFamily={F} fontSize={top ? 86 : 92} fill={lit || top ? '#17151c' : '#aab4e6'}>{top ? '1,000' : n}</text>
						</g>
					);
				})}
				{/* nobody up there: an empty pedestal and a cobweb */}
				<g transform={`translate(${step(1000)[0]},${step(1000)[1]})`}>
					<rect x={-9} y={-420} width={18} height={420} fill="#c9d2ea" stroke={INK} strokeWidth={8} />
					<path d={`M8,-414 Q90,${-430 + Math.sin(T * 6) * 14} 190,${-396 + Math.sin(T * 6 + 1) * 16} L190,${-282 + Math.sin(T * 6 + 1) * 16} Q90,${-316 + Math.sin(T * 6) * 14} 8,-296 Z`} fill="#fff" stroke={INK} strokeWidth={8} />
					{T > tNobody + 0.9 && (() => { const k = seg(T, tNobody + 0.9, tNobody + 1.7, 'out'); const fly = k < 1; const x = lerp(620, 0, k); const y = -432 - 260 * (1 - k); const w = Math.sin(T * 38); return <g transform={`translate(${x},${y}) scale(-1,1)`}><path d="M-60,-34 Q-20,-84 40,-60 Q66,-54 62,-30 Q40,4 -10,0 Q-70,2 -112,-14Z" fill="#aab4c8" stroke={INK} strokeWidth={8} /><circle cx={56} cy={-70} r={27} fill="#8d98b0" stroke={INK} strokeWidth={8} /><path d="M80,-74 L108,-64 L80,-56Z" fill="#ffb13b" stroke={INK} strokeWidth={6} /><circle cx={62} cy={-76} r={6} fill={INK} />{fly ? <path d={`M-10,-44 Q${-30},${-130 * w - 40} ${-70},${-170 * w - 40} Q-60,-60 -50,-30Z`} fill="#c6cede" stroke={INK} strokeWidth={8} /> : <path d="M-46,-34 Q0,-62 30,-34 Q-10,-4 -76,-14Z" fill="#c6cede" stroke={INK} strokeWidth={7} />}{!fly && T > at('reached') && <text x={-120} y={-120} textAnchor="middle" fontFamily={F} fontSize={62} fill="#fff" stroke={INK} strokeWidth={14} paintOrder="stroke" transform="scale(-1,1)">COO?</text>}</g>; })()}
					<text x={98} y={-316} textAnchor="middle" fontFamily={F} fontSize={104} fill="#d3202f">?</text>
				</g>
				<P T={T} a={{who: 'ronaldo', kit: 'nassr', number: 7, x: px, y: py, scale: 0.86, glide: true, facing: 1, turn: on ? 0.2 : 0.9, acts: [{t: 0, pose: 'walk', expr: 'determined', look: [0.4, -0.4]}, {t: at('992') + 0.05, pose: 'kneesRest', expr: 'worried', look: [0.6, -0.8]}, {t: tNobody - 0.1, pose: 'hips', expr: 'determined', look: [0.8, -0.9]}]}} />
			</g>
			{T < tNobody + 0.5 && <g opacity={1 - seg(T, tNobody + 0.2, tNobody + 0.5)}><Odo T={T} x={540} y={250} s={0.92} keys={[[0, 985], [tStairs + 0.2, 988], [at('992') - 0.15, 992]]} label="GOALS" d={0.5} /></g>}
			<Slam T={T} t0={tNobody + 0.75} y={330} s={170} fill="#fff">NOBODY</Slam>
		</g>
	);
};

/** 3. the stage is set */
const Face: React.FC<{T: number}> = ({T}) => {
	const z = 1 + 0.05 * (T - tFace);
	return (
		<g>
		<Cam T={T} z={z} y={1100} hits={[[t999 + 0.2, 16]]}>
			<Stadium T={T} colors={NAS} hop={1.2} board="#ffd23f" />
			{[[180, 'extra2', 'nassr'], [910, 'suarez', 'miami']].map(([x, w, k], i) => <P key={i} T={T} a={{who: w as string, kit: k as string, x: x as number, y: 1360, scale: 0.92, acts: [{t: 0, pose: i ? 'nerves' : 'clap', expr: 'determined'}]}} />)}
			<P T={T} a={{who: 'ronaldo', kit: 'nassr', number: 7, x: 290, y: 1690, scale: 1.62, facing: 1, turn: 0.55, enter: {from: 'left', at: tFace - 0.25, dur: 0.6}, acts: [{t: tFace + 0.35, pose: 'hips', expr: 'determined', look: [0.9, 0]}, {t: t999, pose: 'crossed', expr: 'smug', look: [0.9, 0]}]}} />
			<P T={T} a={{who: 'messi@2022', kit: 'miami', number: 10, x: 800, y: 1690, scale: 1.62, facing: 1, turn: -0.55, enter: {from: 'right', at: at('Inter') - 0.25, dur: 0.55}, acts: [{t: at('Inter') + 0.3, pose: 'hips', expr: 'calm', look: [-0.9, 0]}, {t: t999 + 0.2, pose: 'nerves', expr: 'worried', look: [-0.9, 0]}]}} />
		</Cam>
			<Plate T={T} t0={tFace + 0.1} a="NASSR" b="MIAMI" ca="#1f3a93" cb="#d9628f" s={[1, 1]} label="90+4'" y={230} />
			{T > t999 - 0.05 && <g transform={`translate(540,560) scale(${pop(T, t999 - 0.05)})`}><Odo T={T} x={0} y={0} s={0.78} keys={[[0, 998], [t999, 999]]} /></g>}
		</g>
	);
};

/** 4. that stance */
const Stance: React.FC<{T: number}> = ({T}) => {
	const d = T - tFk;
	return (
		<Cam T={T} z={1.0 + d * 0.09} y={1000} hits={[[tFk, 20]]}>
			<Stadium T={T} colors={NAS} hop={1} k={1.9} oy={-180} lines="none" bg="#0f1a40" />
			<P T={T} a={{who: 'ronaldo', kit: 'nassr', number: 7, x: 540, y: 1560, scale: 1.85, acts: [{t: 0, pose: 'defiant', expr: 'determined', snap: true}, {t: at('Free'), pose: 'defiant', expr: 'focused'}]}} />
			<Ball x={540} y={1690} r={110} rot={-12} ground={1690} />
			{[0, 1].map((i) => <path key={i} d={`M${430 - i * 60},${520 + i * 20} q-60,-34 -120,0`} fill="none" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={clamp(1 - Math.abs(d - 0.7 - i * 0.15) * 3)} />)}
			<Slam T={T} t0={at('Last') - 0.02} t1={at('Free') - 0.05} y={270} s={135} fill="#fff">LAST MINUTE</Slam>
			<Slam T={T} t0={at('Free') - 0.03} y={270} s={170}>FREE KICK</Slam>
		</Cam>
	);
};

/** Messi stretched out on the grass, seen from the goal; bump = he gets hit */
const Lying: React.FC<{T: number; x: number; y: number; s: number; hit?: number; expr?: 'bored' | 'shock' | 'annoyed'}> = ({T, x, y, s, hit = 1e9}) => {
	const d = T - hit;
	const j = d > 0 ? Math.exp(-d * 5) * Math.sin(d * 26) : 0;
	return (
		<g transform={`translate(${x},${y - 60 * Math.max(0, j) * s}) rotate(${90 + j * 6}) scale(${1 + j * 0.05},1)`}>
			<ellipse cx={72 * s} cy={-300 * s} rx={26 * s} ry={330 * s} fill="#04110a" opacity={0.28} />
			<P T={T} a={{who: 'messi@2022', kit: 'miami', number: 10, x: 0, y: 0, scale: s, turn: 0.15, acts: [{t: 0, pose: 'crossed', expr: 'bored', look: [0.7, 0]}, {t: tLie + 1.1, pose: 'crossed', expr: 'angry', look: [0, 0]}, {t: hit - 0.02, pose: 'armsOut', expr: 'gasp', look: [0, 0.8]}]}} />
		</g>
	);
};
/** backs of the wall; jump = second they leave the ground */
const WallMen: React.FC<{T: number; y: number; s: number; jump?: number}> = ({T, y, s, jump = 1e9}) => {
	const W: [string, number][] = [['extra5', 150], ['suarez', 390], ['extra3', 640], ['extra6', 890]];
	const d = T - jump;
	const up = d > 0 && d < 0.75 ? Math.sin((d / 0.75) * Math.PI) * 250 : 0;
	return <g>{W.map(([w, x], i) => <g key={i}><ellipse cx={x} cy={y + 8} rx={(110 - up * 0.12) * s} ry={18 * s} fill="#04110a" opacity={0.28} /><P T={T} a={{who: w, kit: 'miami', number: [5, 9, 3, 6][i], x, y: y - up * (0.9 + 0.12 * (i % 2)), scale: s, turn: 3.27, glide: true, acts: [{t: 0, pose: 'nerves', expr: 'worried'}, {t: jump - 0.08, pose: 'jump', expr: 'scared'}]}} /></g>)}</g>;
};

/** 5-6. behind the wall, one camera for the lying, the strike and the roll */
const Behind: React.FC<{T: number}> = ({T}) => {
	const shot = T >= tHit;
	const fly = clamp((T - tBoot) / (tTouch - tBoot));
	const c = camAt([{t: tLie, x: 540, y: 960, z: 1}, {t: tLie + 0.5, x: 540, y: 1010, z: 1.06}, {t: tParis - 0.1, x: 540, y: 1050, z: 1.12}, {t: tHit, x: 540, y: 1000, z: 1.05}, {t: tWide, x: 600, y: 1060, z: 1.12}, {t: tClip, x: 640, y: 1120, z: 1.2}], T);
	const bx = lerp(420, 900, fly);
	const by = lerp(1130, 1560, fly);
	const br = lerp(20, 56, fly);
	return (
		<Cam T={T} x={c.x} y={c.y} z={c.z}>
			<Stadium T={T} colors={NAS} hop={shot ? 1.3 : 1} k={1.5} oy={60} lines="none" />
			{/* the striker far away, between the shoulders */}
			<P T={T} a={{who: 'ronaldo', kit: 'nassr', number: 7, x: 330, y: 1120, scale: 0.46, facing: 1, turn: 0.5, moves: [{t: tHit - 0.2, x: 330}, {t: tBoot - 0.05, x: 400}], acts: [{t: 0, pose: 'defiant', expr: 'determined'}, {t: tBoot - 0.34, pose: 'shoot', expr: 'shout'}]}} />
			{T < tBoot && <Ball x={430} y={1112} r={18} ground={1112} />}
			<WallMen T={T} y={1440} s={1.12} jump={tBoot + 0.04} />
			{/* where it is going: past the post */}
			{T > tWide - 0.25 && <g opacity={seg(T, tWide - 0.25, tWide)}><path d={`M${bx},${by} L1130,1700`} stroke="#ff3b2f" strokeWidth={14} strokeDasharray="34 26" strokeDashoffset={-T * 300} opacity={0.9} /></g>}
			<Lying T={T} x={150} y={1700} s={1.36} />
			{T >= tBoot && <Ball x={bx} y={by} r={br} rot={T * 1500} ground={by} />}
			{T > tParis && T < tHit && (
				<g transform={`translate(690,480) rotate(${lerp(20, 6, pop(T, tParis))}) scale(${pop(T, tParis)})`}>
					<rect x={-330} y={-250} width={660} height={520} rx={12} fill="#fffaf0" stroke={INK} strokeWidth={10} />
					<svg x={-300} y={-220} width={600} height={370} viewBox="0 0 600 370"><rect width={600} height={370} fill="#17324f" /><rect y={210} width={600} height={160} fill="#3b943d" />{[90, 230, 370, 510].map((x, i) => <P key={i} T={0} a={{who: ['extra5', 'neymar', 'extra3', 'extra6'][i], kit: 'psg', x, y: 262, scale: 0.42, turn: 3.27, acts: [{t: -1, pose: 'nerves'}]}} />)}<g transform="translate(70,325) rotate(90)"><P T={0} a={{who: 'messi@2022', kit: 'psg', number: 30, x: 0, y: 0, scale: 0.72, acts: [{t: -1, pose: 'crossed', expr: 'bored'}]}} /></g></svg>
					<text y={226} textAnchor="middle" fontFamily={F} fontSize={58} fill={INK}>PARIS, 2021</text>
				</g>
			)}
			<Slam T={T} t0={tWide} y={400} s={190} fill="#ff4a3d">WIDE!</Slam>
		</Cam>
	);
};

/** 7. the touch, then the net */
const Touch: React.FC<{T: number}> = ({T}) => {
	if (T < tIn - 0.42) {
		const d = T - tTouch;
		const f = clamp((T - tClip) / (tTouch - tClip));
		const slow = d > 0 ? d * 0.9 : 0;
		const bx = d < 0 ? lerp(1180, 760, f) : 760 - slow * 900;
		const by = d < 0 ? lerp(1000, 1190, f) : 1190 - slow * 1300;
		return (
			<Cam T={T} z={1.08 + 0.05 * clamp(d * 3)} hits={[[tTouch, 46]]}>
				<rect width={1080} height={1920} fill="#3b943d" /><Stadium T={T} colors={NAS} k={2.6} oy={-900} lines="none" />
				<Lying T={T} x={-560} y={1560} s={2.5} hit={tTouch} />
				<Ball x={bx} y={by} r={118} rot={-T * 1300} />
				{d > 0 && d < 0.4 && <g transform="translate(760,1230)" opacity={1 - d / 0.4}>{new Array(14).fill(0).map((_, i) => <path key={i} d={`M0,${-120 - d * 300} V${-210 - d * 620}`} stroke={i % 2 ? '#ffd23f' : '#fff'} strokeWidth={22} strokeLinecap="round" transform={`rotate(${i * 25.7})`} />)}</g>}
			</Cam>
		);
	}
	const f = clamp((T - (tIn - 0.42)) / 0.42);
	const hit = T - tIn;
	const bx = lerp(980, 1130, f);
	const by = lerp(900, 430, f);
	return (
		<Cam T={T} z={1.05} hits={[[tIn, 34]]}>
			<Wide k={1.5} oy={120}>
				<g transform="translate(0,0)" />
			</Wide>
			<Stadium T={T} colors={NAS} hop={hit > 0 ? 2.4 : 1.2} since={tIn + 0.05} k={1.35} oy={200} lines="box" gx={960} gy={690} gw={700} />
			<Wide k={1.35} oy={200}>
				<GoalNet x={960} y={690} w={700} h={400} bulge={hit > 0 ? Math.exp(-hit * 3) * Math.cos(hit * 14) * 1.3 + 0.2 : 0} bx={200} by={-270} />
				<g>
					<Actor a={{who: 'keeper', kit: 'gkNeon', x: 860, y: 720, scale: 0.8, acts: [{t: tClip - 1, pose: 'gk', expr: 'focused'}, {t: tIn - 0.5, pose: 'diveL', expr: 'shout'}]}} t={T} light={NIGHT} />
				</g>
				<Ball x={hit < 0 ? bx : 1150} y={hit < 0 ? by : lerp(430, 660, clamp(hit * 2.2) ** 2)} r={hit < 0 ? lerp(66, 25, f) : 25} rot={-T * 900} />
			</Wide>
			<Slam T={T} t0={tIn} y={330} s={215}>IT'S IN!</Slam>
		</Cam>
	);
};

/** 8. history ... for a second. 9b: the same picture, frozen, then the counter falls back */
const Siu: React.FC<{T: number; back?: boolean}> = ({T, back}) => {
	const FT = tRef - 0.05;
	const t = back ? FT : T;
	const d = T - tEnd;
	return (
		<Cam T={T} z={back ? 1.06 + 0.03 * d : 1 + 0.08 * (T - tK2)} hits={back ? [[tDrop + 0.18, 40]] : [[tK2, 24]]}>
			<g opacity={1}><Stadium T={t} colors={NAS} hop={back ? 1 : 2.6} since={tK2 - 0.6} calm={back ? tEnd - 9 : undefined} lines="mid" /></g>
			{back && <rect width={1080} height={1920} fill="#0b1238" opacity={0.42} />}
			{back && <P T={T} a={{who: 'messi@2022', kit: 'miami', number: 10, x: 860, y: 1430, scale: 0.98, turn: -0.2, acts: [{t: tEnd - 1, pose: 'shrug', expr: 'smug', look: [-0.8, 0]}, {t: tDrop + 0.35, pose: 'laugh', expr: 'laugh', look: [-0.8, 0]}]}} />}
			<P T={T} a={{who: 'ronaldo', kit: 'nassr', number: 7, x: back ? 430 : 540, y: 1700, scale: 1.72, acts: back ? [{t: tEnd - 2, pose: 'armsOut', expr: 'joy'}, {t: tEnd + 0.12, pose: 'armsOut', expr: 'shock', look: [0, -0.9]}, {t: tDrop + 0.18, pose: 'handsOnHead', expr: 'rage', look: [0, 0]}, {t: tDrop + 1.15, pose: 'sink', expr: 'cry'}] : [{t: tK2 - 0.32, pose: 'siu', expr: 'shout'}]}} />
			{!back && <Confetti T={T} t0={tK2 - 0.1} W={1080} H={1920} colors={['#ffde00', '#1f3a93', '#fff']} n={110} />}
			{back && new Array(46).fill(0).map((_, i) => <rect key={i} x={(i * 233) % 1080} y={((i * 397) % 1920) + d * 34} width={20} height={13} fill={['#ffde00', '#5f7be0', '#fff'][i % 3]} transform={`rotate(${i * 37} ${(i * 233) % 1080} ${(i * 397) % 1920})`} opacity={0.5} />)}
			<Odo T={T} x={540} y={330} comma s={1.1} keys={back ? [[0, 1000], [tDrop, 999]] : [[0, 999], [tK2 + 0.02, 1000]]} d={0.24} c={back && T > tDrop + 0.15 ? '#3a0d18' : '#0b1022'} ink={back && T > tDrop + 0.15 ? '#ff5a4a' : '#ffd23f'} />
		</Cam>
	);
};

/** 9. the report */
const Report: React.FC<{T: number}> = ({T}) => {
	if (T < tOwn - 0.12)
		return (
			<Cam T={T} z={1.02 + 0.04 * (T - tRef)}>
				<Stadium T={T} colors={NAS} hop={1} lines="none" k={2.1} oy={-260} bg="#101a3c" />
				<P T={T} a={{who: 'referee', kit: 'ref', x: 540, y: 2050, scale: 2.25, acts: [{t: tRef - 1, pose: 'idle', expr: 'neutral'}, {t: tRef + 0.05, pose: 'thinking', expr: 'confused', look: [0.2, 0.9]}, {t: at('report') - 0.1, pose: 'pointUp', expr: 'determined', look: [0, 0]}]}} />
				<g transform={`translate(780,1130) rotate(${8 + Math.sin(T * 9) * 1.5})`}><rect x={-120} y={-160} width={240} height={320} rx={16} fill="#fffaf0" stroke={INK} strokeWidth={11} /><rect x={-120} y={-160} width={240} height={52} fill="#d3202f" stroke={INK} strokeWidth={11} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-88} y={-76 + i * 52} width={i === 3 ? 90 : 176} height={12} rx={6} fill="#8d93a8" />)}</g>
			</Cam>
		);
	const d = T - tOwn;
	const w1 = clamp((T - at('Own')) / 0.62);
	const w2 = clamp((T - at('Messi', 4)) / 0.3);
	return (
		<Cam T={T} z={1.05 + 0.05 * d} r={-2} hits={[[at('Messi', 4) + 0.1, 30]]}>
			<rect x={-200} y={-200} width={1500} height={2400} fill="#5a3a26" />
			<g transform="translate(540,900)">
				<rect x={-430} y={-640} width={860} height={1300} rx={26} fill="#fffaf0" stroke={INK} strokeWidth={16} /><rect x={-430} y={-640} width={860} height={150} rx={26} fill="#d3202f" stroke={INK} strokeWidth={16} />
				<text y={-532} textAnchor="middle" fontFamily={F} fontSize={86} fill="#fff">MATCH REPORT</text>
				{[-360, -210, -60, 90, 240, 390].map((y) => <rect key={y} x={-380} y={y + 34} width={760} height={6} fill="#b9c4dc" />)}
				<text x={-370} y={-346} fontFamily={F} fontSize={70} fill="#8d93a8">GOAL  90+4'</text>
				<clipPath id="wr1"><rect x={-400} y={-260} width={820 * w1} height={220} /></clipPath><g clipPath="url(#wr1)"><text y={-90} textAnchor="middle" fontFamily={F} fontSize={156} fill="#17151c">OWN GOAL</text></g>
				{T > at('Messi', 4) && <g transform={`rotate(-6) scale(${lerp(2, 1, w2)})`}><text y={150} textAnchor="middle" fontFamily={F} fontSize={230} fill="#d3202f">MESSI</text></g>}
				{T < at('Messi', 4) && <g transform={`translate(${-330 + 700 * w1},${-100 + Math.sin(T * 40) * 12}) rotate(28)`}><rect x={-15} y={-330} width={30} height={300} rx={8} fill="#1f3a93" stroke={INK} strokeWidth={9} /><path d="M-15,-34 L0,4 L15,-34Z" fill="#f0c38e" stroke={INK} strokeWidth={8} /></g>}
			</g>
		</Cam>
	);
};

export const Goal1000Scene: React.FC<SceneProps> = ({T}) => (
	<g>
		{T < tStairs && <Hook T={T} />}
		{inside(T, tStairs, tFace) && <Stairs T={T} />}
		{inside(T, tFace, tFk) && <Face T={T} />}
		{inside(T, tFk, tLie) && <Stance T={T} />}
		{inside(T, tLie, tClip) && <Behind T={T} />}
		{inside(T, tClip, tK2) && <Touch T={T} />}
		{inside(T, tK2, tRef) && <Siu T={T} />}
		{inside(T, tRef, tEnd) && <Report T={T} />}
		{T >= tEnd && <Siu T={T} back />}
		<Flash T={T} at={[tStairs, tFace, tFk, tLie, tClip, tIn, tK2, tRef, tOwn - 0.12, tEnd]} a={0.4} d={0.1} />
	</g>
);
void RIG_SCALE; void Txt;
