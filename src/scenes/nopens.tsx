/** NoPenalties: everything from the spot is rubbed out. Two towers of goals, a scoreboard that loses its penalties, a final that never ended. */
import React from 'react';
import VO from '../episodes/vo/NoPenalties.json';
import {Erase, Football, GoalNet, Paint, WorldCup} from '../engine/stage';
import {lineStart, wordClock, type SceneProps, type Vo} from './kit';
import {Ball, CR, Cam, DAY, F, Flash, INK, Odo, P, Plate, Slam, Stadium, VRays, Wide, clamp, inside, lerp, pop, seg} from './v';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const tRub = at('never') - 0.12;
const tTow = L(1);
const t186 = at('186') - 0.05;
const tM = at('fewer') - 0.15;
const tMore = at('more') - 0.15;
const tFin = L(4);
const tEr = at('Erase');
const tWin = at('Argentina') - 0.05;
const t94 = L(5);
const tOld = L(6);
const tEng = L(7);
const tLose = L(8);
const tBonk = at('new') - 0.02;
const tQ = L(9);

/** 1. he runs up to a ball that is not there any more */
const Hook: React.FC<{T: number}> = ({T}) => {
	const kick = tRub + 0.46;
	const f = clamp(T / kick);
	const s = lerp(1.35, 1.7, f);
	const y = lerp(1500, 1690, f);
	const x = lerp(-40, 560, f);
	const air = T > kick + 0.12;
	return (
		<Cam T={T} z={1.02 + T * 0.02} hits={[[tRub + 0.1, 14], [kick + 0.5, 34]]}>
			<Stadium T={T} colors={CR.nassr} lines="none" k={1.7} oy={-60} hop={1.2} />
			<Erase id="npspot" T={T} t0={tRub} d={0.34} r={[600, 1500, 400, 290]}>
				<g><ellipse cx={800} cy={1722} rx={130} ry={30} fill="#fff" stroke="#dfe8dc" strokeWidth={6} /><Ball x={800} y={1632} r={92} rot={-8} /></g>
			</Erase>
			<P T={T + 0.4} a={{who: 'ronaldo', kit: 'nassr', number: 7, x: air ? 560 : x, y: air ? 1700 : y, scale: air ? 1.7 : s, glide: true, facing: 1, acts: [{t: 0, pose: 'run', expr: 'determined'}, {t: kick + 0.3, pose: 'highKick', expr: 'shout'}, {t: kick + 0.62, pose: 'fallBack', expr: 'shock'}]}} />
			<Slam T={T} t0={tRub + 0.3} y={270} s={150} fill="#ff4a3d">NO PENALTIES</Slam>
		</Cam>
	);
};

/** pile of footballs; h = height in px, lost = balls flying off */
const Tower: React.FC<{T: number; x: number; base: number; h: number; c: string; id: string}> = ({x, base, h, c, id}) => {
	const R = 62;
	const rows = Math.ceil(h / (R * 1.56)) + 1;
	return (
		<g>
			<clipPath id={`tw${id}`}><rect x={x - 230} y={base - h} width={460} height={h + 40} /></clipPath>
			<g clipPath={`url(#tw${id})`}>
				<rect x={x - 190} y={base - h} width={380} height={h + 40} fill={c} opacity={0.35} />
				{new Array(rows).fill(0).map((_, r) => new Array(r % 2 ? 3 : 2).fill(0).map((__, i) => <g key={`${r}${i}`} transform={`translate(${x + (i - (r % 2 ? 1 : 0.5)) * R * 1.96},${base - h + R * 0.9 + r * R * 1.56})`}><Football r={R} rot={r * 40 + i * 70} /></g>))}
			</g>
			<rect x={x - 206} y={base - h - 26} width={412} height={40} rx={14} fill={c} stroke={INK} strokeWidth={11} />
		</g>
	);
};
const Goat: React.FC<{T: number}> = ({T}) => (
	<g>
		<ellipse cx={6} cy={8} rx={150} ry={20} fill="#04110a" opacity={0.3} />
		{[-80, -44, 52, 88].map((x, i) => <rect key={x} x={x} y={-110} width={26} height={112} rx={9} fill={i % 2 ? '#e8e2d6' : '#cfc7b8'} stroke={INK} strokeWidth={8} />)}
		<path d="M-122,-190 Q-120,-240 -40,-236 H70 Q134,-232 130,-170 Q126,-92 40,-92 H-60 Q-122,-96 -122,-190Z" fill="#f6f1e7" stroke={INK} strokeWidth={10} />
		<path d={`M-118,-214 q-46,${-30 + Math.sin(T * 12) * 12} -30,-58`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d={`M-118,-214 q-46,${-30 + Math.sin(T * 12) * 12} -30,-58`} fill="none" stroke="#f6f1e7" strokeWidth={12} strokeLinecap="round" />
		<g transform={`translate(128,-226) rotate(${Math.sin(T * 5) * 4})`}>
			<path d="M-20,-70 Q-54,-150 -100,-150 Q-60,-120 -46,-58Z" fill="#b59a6a" stroke={INK} strokeWidth={8} /><path d="M16,-74 Q0,-160 -44,-172 Q-14,-126 -14,-62Z" fill="#c9ae7c" stroke={INK} strokeWidth={8} />
			<path d="M-46,40 Q-60,-70 10,-78 Q58,-78 84,-10 Q104,40 74,56 Q30,66 6,36Z" fill="#fffaf0" stroke={INK} strokeWidth={10} />
			<path d="M-40,-40 Q-100,-44 -104,-6 Q-66,10 -36,-12Z" fill="#e3b9a5" stroke={INK} strokeWidth={8} />
			<ellipse cx={26} cy={-26} rx={15} ry={12} fill="#ffd23f" stroke={INK} strokeWidth={6} /><rect x={16} y={-29} width={20} height={7} rx={3} fill={INK} />
			<path d={`M46,${36 + Math.sin(T * 14) * 3} q18,8 34,-4`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
			<path d="M30,56 q6,54 26,66 q4,-40 6,-64Z" fill="#fff" stroke={INK} strokeWidth={8} />
		</g>
		<path d="M66,-196 Q104,-120 150,-176" fill="none" stroke="#c8202f" strokeWidth={16} /><circle cx={112} cy={-128} r={34} fill="#ffd23f" stroke={INK} strokeWidth={8} /><text x={112} y={-114} textAnchor="middle" fontFamily={F} fontSize={40} fill={INK}>1</text>
	</g>
);

/** 2 + 5. the towers */
const Towers: React.FC<{T: number; end?: boolean}> = ({T, end}) => {
	const B = 1660;
	const kR = end ? 1 : seg(T, t186, t186 + 0.55, 'in');
	const kM = end ? 1 : seg(T, tM, tM + 0.4, 'in');
	const hR = lerp(790, 430, kR);
	const hM = lerp(700, 580, kM);
	const z = end ? 1.02 : lerp(1, 1.06, seg(T, tMore - 0.3, tMore + 0.4));
	return (
		<g>
			<VRays T={T} c={T > tMore || end ? '#2f6fb8' : '#3a2f7a'} y={900} />
			<Cam T={T} z={z} hits={end ? [] : [[t186 + 0.5, 34], [tM + 0.38, 14], [tMore, 18]]}>
				<rect x={-100} y={B} width={1280} height={500} fill="#1b2350" stroke={INK} strokeWidth={12} />
				<Tower T={T} x={285} base={B} h={hR} c="#ffde00" id="r" /><Tower T={T} x={795} base={B} h={hM} c="#f7b5cd" id="m" />
				{/* penalties leave the tower */}
				{!end && [[t186, 285, 790, 22, 1], [tM, 795, 700, 8, -1]].map(([t0, x, h, n, dir], j) => T > (t0 as number) && T < (t0 as number) + 1.4 && new Array(n as number).fill(0).map((_, i) => {
					const d = T - (t0 as number) - (i % 6) * 0.03;
					if (d < 0) return null;
					const vx = ((i * 137) % 900 - 330) * (dir as number);
					const X = (x as number) + vx * d;
					const Y = B - (h as number) + (i % 7) * 60 - (300 + ((i * 71) % 500)) * d + 2100 * d * d;
					return <g key={`${j}${i}`} transform={`translate(${X},${Y})`}><Football r={54} rot={T * 500 + i * 40} /></g>;
				}))}
				<P T={T} a={{who: 'ronaldo', kit: 'nassr', number: 7, x: 285, y: B - hR - 24, scale: 0.98, glide: true, turn: end ? 0.4 : 0, acts: end ? [{t: tQ - 1, pose: 'point', expr: 'angry', look: [0.8, 0]}, {t: tQ + 1.1, pose: 'armsOut', expr: 'shout', look: [0, 0]}] : [{t: tTow - 1, pose: 'crossed', expr: 'smug'}, {t: t186 - 0.05, pose: 'armsOut', expr: 'scared', look: [0, 0.8]}, {t: t186 + 0.75, pose: 'handsOnHead', expr: 'shock'}, {t: tMore, pose: 'hips', expr: 'furious', look: [0.9, -0.5]}]}} />
				<P T={T} a={{who: 'messi@2022', kit: 'miami', number: 10, x: 795, y: B - hM - 24, scale: 0.98, glide: true, turn: end ? -0.4 : 0, acts: end ? [{t: tQ - 1, pose: 'crossed', expr: 'smug', look: [-0.6, 0]}, {t: tQ + 1.2, pose: 'shrug', expr: 'grin', look: [0, 0]}] : [{t: tTow - 1, pose: 'hips', expr: 'calm', look: [-0.8, 0]}, {t: t186 + 0.3, pose: 'laugh', expr: 'laugh', look: [-0.8, 0]}, {t: tM - 0.02, pose: 'armsOut', expr: 'shock', look: [0, 0.8]}, {t: tM + 0.75, pose: 'shrug', expr: 'calm', look: [-0.7, 0.4]}, {t: tMore, pose: 'crossed', expr: 'smug', look: [-0.8, 0.6]}]}} />
				<g transform={`translate(285,${B + 116}) scale(0.62)`}><Odo T={T} x={0} y={0} keys={end ? [[0, 806]] : [[0, 992], [t186, 806]]} d={0.55} ink={kR >= 1 && !end ? '#ff5a4a' : '#ffd23f'} /></g>
				<g transform={`translate(795,${B + 116}) scale(0.62)`}><Odo T={T} x={0} y={0} keys={end ? [[0, 820]] : [[0, 937], [tM, 820]]} d={0.4} />{kM >= 1 && <text x={330} y={76} textAnchor="middle" fontFamily={F} fontSize={210} fill="#ffd23f" stroke={INK} strokeWidth={26} paintOrder="stroke">+</text>}</g>
				{end && <g transform={`translate(0,${lerp(700, 0, seg(T, tQ, tQ + 0.35, 'back'))})`}><rect x={420} y={1120} width={240} height={560} rx={12} fill="#ffd23f" stroke={INK} strokeWidth={12} /><rect x={392} y={1090} width={296} height={48} rx={14} fill="#ffe489" stroke={INK} strokeWidth={12} /><g transform="translate(528,1090) scale(0.92)"><Goat T={T} /></g></g>}
			</Cam>
			{!end && T < t186 + 0.1 && <Slam T={T} t0={tTow + 0.05} y={150} s={120} fill="#fff">CAREER GOALS</Slam>}
			{!end && <Slam T={T} t0={t186 + 0.34} t1={tM - 0.05} x={330} y={330} s={230} fill="#ff4a3d">-186</Slam>}
			{!end && <Slam T={T} t0={tMore} y={230} s={165} fill="#fff">MESSI LEADS</Slam>}
			{end && <Slam T={T} t0={at('GOAT') - 0.04} y={230} s={270}>GOAT?</Slam>}
		</g>
	);
};

/** 3. the 2022 final without its penalties */
const Final: React.FC<{T: number}> = ({T}) => {
	const rows: [number, number, string, string, number?][] = [[0, 0, "23'", 'MESSI', 0], [0, 1, "36'", 'DI MARÍA'], [0, 2, "108'", 'MESSI'], [1, 0, "80'", 'MBAPPÉ', 1], [1, 1, "81'", 'MBAPPÉ'], [1, 2, "118'", 'MBAPPÉ', 2]];
	const te = (k: number) => tEr + 0.12 + k * 0.42;
	const a = 3 - (T > te(0) + 0.3 ? 1 : 0);
	const b = 3 - (T > te(1) + 0.3 ? 1 : 0) - (T > te(2) + 0.3 ? 1 : 0);
	const won = T > tWin;
	return (
		<g>
			<Cam T={T} z={1 + 0.012 * (T - tFin)} hits={[[tWin, 26]]}>
				<Stadium T={T} colors={CR.argentina} hop={won ? 2.4 : 1.1} since={tWin} lines="mid" oy={260} bg="#1a2158" />
				<P T={T} a={{who: 'mbappe@2022', kit: 'france2022', number: 10, x: 800, y: 1700, scale: 1.34, acts: [{t: 0, pose: 'hips', expr: 'determined', look: [-0.6, 0]}, {t: te(1) + 0.2, pose: 'armsOut', expr: 'shock', look: [0, -0.8]}, {t: tWin, pose: 'handsOnHead', expr: 'sad'}]}} />
				<P T={T} a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 330, y: 1720, scale: 1.44, acts: [{t: 0, pose: 'hips', expr: 'calm', look: [0.6, 0]}, {t: te(0) + 0.2, pose: 'armsOut', expr: 'worried', look: [0, -0.8]}, {t: tWin, pose: 'armsUp', expr: 'shout'}, {t: at('win'), pose: 'pump', expr: 'joy'}]}} />
				{won && <g transform={`translate(560,1690) scale(${2.1 * pop(T, tWin + 0.1)})`}><WorldCup /></g>}
			</Cam>
			<Plate T={T} t0={tFin + 0.02} a="ARG" b="FRA" ca="#6fbff0" cb="#1b2a6b" ia={INK} s={[a, b]} y={200} label={won ? 'NO PENALTIES' : 'WORLD CUP 2022'} />
			{rows.map(([c, r, m, n, pen], i) => {
				const k = pop(T, tFin + 0.35 + i * 0.13);
				if (!k) return null;
				const x = c ? 800 : 280;
				const y = 440 + r * 132;
				const t0 = pen === undefined ? 1e9 : te(pen);
				const card = <g transform={`translate(${x},${y}) scale(${k})`}><rect x={-242} y={-54} width={484} height={108} rx={22} fill={pen !== undefined ? '#fff1d6' : '#ffffff'} stroke={pen !== undefined ? '#d3202f' : INK} strokeWidth={10} /><text x={-218} y={22} fontFamily={F} fontSize={58} fill="#7a8196">{m}</text><text x={-88} y={22} fontFamily={F} fontSize={n.length > 7 ? 54 : 60} fill={INK}>{n}</text>{pen !== undefined && <g transform="translate(198,-50) rotate(8)"><rect x={-54} y={-28} width={108} height={56} rx={14} fill="#d3202f" stroke={INK} strokeWidth={7} /><text y={18} textAnchor="middle" fontFamily={F} fontSize={46} fill="#fff">PEN</text></g>}</g>;
				return pen === undefined ? <g key={i}>{card}</g> : <g key={i}><Erase id={`np${i}`} T={T} t0={t0} d={0.32} r={[x - 270, y - 100, 540, 190]}>{card}</Erase></g>;
			})}
		</g>
	);
};

/** 4. 1994 */
const Old: React.FC<{T: number}> = ({T}) => {
	const old = T >= tOld;
	const d = T - tOld;
	const min = old ? Math.round(lerp(120, 17070000, seg(T, tOld, tOld + 0.7, 'in'))) : 120;
	const sway = Math.sin(T * 3.2) * 5;
	const Stick: React.FC<{x: number; y: number; c?: string}> = ({x, y}) => <g transform={`translate(${x},${y}) rotate(${sway})`}><path d="M0,0 V-330 Q0,-384 -52,-376" fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M0,0 V-330 Q0,-384 -52,-376" fill="none" stroke="#a8763c" strokeWidth={17} strokeLinecap="round" /></g>;
	return (
		<g>
			<Cam T={T} z={old ? 1.04 + 0.03 * d : 1 + 0.02 * (T - t94)} hits={[[tOld, 20]]}>
				<Stadium T={old ? T * 0.4 : T} colors={['#ffd23f', '#1a9b4b', '#2f5fd0', '#ffffff']} hop={old ? 0.3 : 1.2} lines="mid" oy={120} bg="#4a3b2a" grass={old ? '#7f8a3a' : '#5b9a3d'} />
				{old && [130, 420, 760, 980].map((x, i) => <path key={x} d={`M${x},${1500 + (i % 2) * 160} q-14,-70 -36,-90 M${x},${1500 + (i % 2) * 160} q0,-80 8,-110 M${x},${1500 + (i % 2) * 160} q16,-60 42,-76`} fill="none" stroke="#4f6a24" strokeWidth={11} strokeLinecap="round" />)}
				<P T={old ? T * 0.7 : T} a={{who: old ? 'romario@old' : 'romario', kit: 'brazil1994', number: 11, x: 770, y: 1690, scale: 1.46, turn: -0.35, acts: old ? [{t: 0, pose: 'slump', expr: 'dazed'}] : [{t: 0, pose: 'hips', expr: 'worried', look: [-0.7, 0]}]}} />
				<P T={old ? T * 0.7 : T} a={{who: old ? 'baggio@old' : 'baggio@1994', kit: 'italy1994', number: 10, x: 310, y: 1700, scale: 1.52, turn: 0.35, acts: old ? [{t: 0, pose: 'slump', expr: 'dazed'}] : [{t: 0, pose: 'kneesRest', expr: 'worried'}, {t: t94 + 1.2, pose: 'wipe', expr: 'bored'}]}} />
				{old && <><Stick x={470} y={1730} /><Stick x={620} y={1720} /></>}
				<Ball x={540 + (old ? d * 22 : 0)} y={1600} r={48} rot={T * 40} ground={1600} />
			</Cam>
			<Plate T={T} t0={t94 + 0.02} a="BRAZIL" b="ITALY" ca="#1a9b4b" cb="#2f5fd0" s={[0, 0]} y={210} label="1994 FINAL" />
			<g transform={`translate(540,480) scale(${pop(T, t94 + 0.3) * (old ? 1.12 : 1)})`}><rect x={old ? -370 : -170} y={-84} width={old ? 740 : 340} height={168} rx={34} fill="#0b1022" stroke="#ffd23f" strokeWidth={10} /><text y={50} textAnchor="middle" fontFamily={F} fontSize={old ? 128 : 140} fill={old ? '#ff5a4a' : '#ffd23f'}>{min.toLocaleString('en-US')}'</text></g>
		</g>
	);
};

/** 4b. England */
const England: React.FC<{T: number}> = ({T}) => {
	const d = T - tBonk;
	const by = d < 0 ? lerp(-200, 560, clamp((T - tLose) / (tBonk - tLose)) ** 2) : 0;
	const f = clamp(d / 0.34);
	return (
		<Cam T={T} z={d > 0 ? 1.04 : 1} hits={[[tBonk, 30], [tBonk + 0.34, 26]]}>
			<Stadium T={T} colors={CR.england} hop={T < tBonk ? 2.2 : 1} since={tEng} calm={tBonk} k={1.35} oy={150} lines="box" gx={960} gy={690} gw={760} bg="#1a2158" />
			<Wide k={1.35} oy={150}><GoalNet x={960} y={690} w={760} h={420} bulge={d > 0.34 ? Math.exp(-(d - 0.34) * 3) * Math.cos((d - 0.34) * 14) * 1.2 + 0.2 : 0} bx={140} by={-240} /></Wide>
			{d >= 0.3 && <Ball x={735} y={d < 0.4 ? 760 : Math.min(1060, 760 + (d - 0.4) * 900)} r={34} rot={T * 300} />}
			<P T={T} l={DAY} a={{who: 'bellingham', kit: 'england', number: 10, x: 210, y: 1690, scale: 1.4, acts: [{t: 0, pose: 'armsUp', expr: 'joy'}, {t: at('never', 2) + 0.4, pose: 'pump', expr: 'shout'}, {t: tBonk + 0.42, pose: 'handsOnHead', expr: 'shock', look: [0.5, -0.4]}]}} />
			<P T={T} l={DAY} a={{who: 'keeper', kit: 'gkPurple', x: 890, y: 1690, scale: 1.36, acts: [{t: 0, pose: 'twirl', expr: 'joy'}, {t: at('penalties', 2), pose: 'armsUp', expr: 'joy'}, {t: tBonk + 0.42, pose: 'facepalm', expr: 'pain'}]}} />
			<P T={T} l={DAY} a={{who: 'kane', kit: 'england', number: 9, x: 560, y: 1750, scale: 1.62, acts: [{t: 0, pose: 'roar', expr: 'joy'}, {t: at('never', 2), pose: 'armsUp', expr: 'laugh'}, {t: tBonk, pose: 'slump', expr: 'pain'}, {t: tBonk + 0.42, pose: 'armsOut', expr: 'dread', look: [0, 0]}]}} />
			{T > tLose && d < 0 && <Ball x={560} y={by} r={78} rot={T * 400} />}
			{d >= 0 && d < 0.3 && <Ball x={lerp(560, 735, f)} y={lerp(560, 760, f) - Math.sin(f * Math.PI) * 170} r={lerp(78, 36, f)} rot={T * 900} />}
			{d > 0 && d < 0.35 && <g transform="translate(560,640)" opacity={1 - d / 0.35}>{new Array(12).fill(0).map((_, i) => <path key={i} d={`M0,${-70 - d * 260} V${-140 - d * 520}`} stroke={i % 2 ? '#ffd23f' : '#fff'} strokeWidth={18} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}</g>}
			{T < tLose && <Slam T={T} t0={at('never', 2) - 0.05} y={250} s={118} fill="#fff">NO MORE SHOOTOUTS</Slam>}
			<Slam T={T} t0={tBonk + 0.36} y={260} s={165} fill="#ff4a3d">OWN GOAL</Slam>
		</Cam>
	);
};

export const NoPensScene: React.FC<SceneProps> = ({T}) => (
	<g>
		<Paint />
		{T < tTow && <Hook T={T} />}
		{inside(T, tTow, tFin) && <Towers T={T} />}
		{inside(T, tFin, t94) && <Final T={T} />}
		{inside(T, t94, tEng) && <Old T={T} />}
		{inside(T, tEng, tQ) && <England T={T} />}
		{T >= tQ && <Towers T={T} end />}
		<Flash T={T} at={[tTow, tFin, t94, tOld, tEng, tQ]} a={0.4} d={0.1} />
	</g>
);
