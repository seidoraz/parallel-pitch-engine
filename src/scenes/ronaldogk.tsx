/** RonaldoKeeper: a rhythm gag. Save, SIU, save, SIU ... then he does the striker's job as well. */
import React from 'react';
import VO from '../episodes/vo/RonaldoKeeper.json';
import {GoalNet, GoldBall, Paint} from '../engine/stage';
import {Actor, Confetti, lineStart, wordClock, type SceneProps, type Vo} from './kit';
import {Ball, CR, Cam, F, Flash, INK, NIGHT, Odo, P, Pigeon, Plate, Slam, Stadium, Strike, VRays, Wide, clamp, inside, lerp, pop, seg} from './v';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const tJump = L(1);
const t256 = at('256') - 0.1;
const tBar = at('244') - 0.1;
const tChip = L(2);
const tS1 = L(3);
const tS2 = L(4);
const tS3 = L(5);
const siu = (n: number) => at('Siuuu', n) - 0.12;
const tCl = L(6);
const tPen = at('Penalty') - 0.05;
const tMes = at('Messi') - 0.1;
const tSave = L(7);
const tRun = at('And', 1) - 0.05;
const tGoal = L(8);
const tStat = L(9);
const tG = at('greatest') - 0.15;
const tBdo = L(10);
const tStill = at('Still') - 0.08;
const GK = 'gkGreen';
const CLR = CR.real;

/** the goal as a set: posts from x 540 +- 472, ground y 1131 */
const GoalSet: React.FC<React.PropsWithChildren<{T: number; hop?: number; since?: number; colors?: string[]; bulge?: number; bx?: number; by?: number}>> = ({T, hop = 1.3, since, colors = CLR, bulge = 0, bx, by, children}) => (
	<g>
		<Stadium T={T} colors={colors} hop={hop} since={since} k={1.35} oy={200} lines="box" gx={960} gy={690} gw={700} bg="#1c2250" />
		<Wide k={1.35} oy={200}><GoalNet x={960} y={690} w={700} h={400} bulge={bulge} bx={bx} by={by} /></Wide>
		{children}
	</g>
);

const Hook: React.FC<{T: number}> = ({T}) => {
	const f = clamp(T / 0.34);
	const got = T > 0.34;
	const up = T > 0.95;
	return (
		<Cam T={T} z={1.12 - 0.05 * T} y={1000} hits={[[0.34, 34]]}>
			<GoalSet T={T} hop={2.2}>
				{!up && <P T={T + 0.28} a={{who: 'ronaldo', kit: GK, number: 1, x: 430, y: 1190, scale: 1.5, glide: true, acts: [{t: 0, pose: 'diveR', expr: 'shout', snap: true}]}} />}
				{up && <P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 540, y: 1560, scale: 1.75, acts: [{t: 0.5, pose: 'crossed', expr: 'smug', snap: true}, {t: 1.35, pose: 'pointUp', expr: 'smug'}]}} />}
				{!up && <Ball x={got ? 860 + (T - 0.34) * 900 : lerp(560, 860, f)} y={got ? 760 - (T - 0.34) * 700 + (T - 0.34) ** 2 * 1200 : lerp(1700, 760, f)} r={got ? 52 : lerp(130, 48, f)} rot={T * 900} />}
			</GoalSet>
			{inside(T, 0.34, 0.62) && <g transform="translate(860,760)" opacity={1 - (T - 0.34) / 0.28}>{new Array(12).fill(0).map((_, i) => <path key={i} d={`M0,${-70 - (T - 0.34) * 400} V${-140 - (T - 0.34) * 700}`} stroke={i % 2 ? '#ffd23f' : '#fff'} strokeWidth={18} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}</g>}
			<Slam T={T} t0={at('goalkeeper') - 0.05} y={290} s={148}>GOALKEEPER?</Slam>
		</Cam>
	);
};

/** head above the bar, held in the air */
const Jump: React.FC<{T: number}> = ({T}) => {
	const pp = 540 / 2.44; // px per metre on this goal
	const g = 1131;
	const s = 0.79; // 1.87 m
	const rise = seg(T, tJump + 0.75, tJump + 1.25, 'out');
	const y = g - rise * (2.56 - 1.8) * pp + 6 * Math.sin(T * 5) * rise;
	const dash = (m: number, t0: number, c: string, side: number) => <path d={`M${side > 0 ? 60 : 1020},${g - m * pp} h${side * 960 * seg(T, t0, t0 + 0.3, 'out')}`} stroke={c} strokeWidth={10} strokeDasharray="30 18" />;
	const line = (m: number, t0: number, c: string, txt: string, side: number) => {
		const k = seg(T, t0, t0 + 0.3, 'out');
		const yy = g - m * pp;
		return k > 0 && <g><g transform={`translate(${side > 0 ? 330 : 800},${yy + (side > 0 ? -58 : 70)}) scale(${pop(T, t0 + 0.1)})`}><rect x={-140} y={-46} width={280} height={92} rx={22} fill={c} stroke={INK} strokeWidth={9} /><text y={26} textAnchor="middle" fontFamily={F} fontSize={70} fill="#fff">{txt}</text></g></g>;
	};
	const z = lerp(1.02, 1.42, seg(T, tJump + 0.6, t256 + 0.3));
	return (
		<Cam T={T} z={z} y={lerp(960, 720, seg(T, tJump + 0.6, t256 + 0.3))} hits={[[tJump + 1.2, 16]]}>
			<GoalSet T={T * 0.6} hop={1}>
				{/* he hangs up there long enough for the airport */}
				{T > t256 + 0.5 && <g transform={`translate(${lerp(-200, 1300, (T - t256 - 0.5) / 1.5)},${470 - 60 * ((T - t256 - 0.5) / 1.5)}) rotate(-4) scale(0.62)`}><path d="M-120,0 Q-120,-30 -60,-32 H70 Q124,-26 134,0 Q124,26 70,30 H-60 Q-120,28 -120,0Z" fill="#fff" stroke={INK} strokeWidth={10} /><path d="M20,10 L-50,120 H-90 L-50,10Z" fill="#c1272d" stroke={INK} strokeWidth={10} /><path d="M-90,-10 L-140,-76 H-104 L-60,-24Z" fill="#c1272d" stroke={INK} strokeWidth={9} />{[-30, 10, 50, 90].map((x) => <circle key={x} cx={x} cy={-8} r={9} fill="#3a6ea5" />)}</g>}
				{[['extra2', 250, 4], ['extra6', 800, 6]].map(([w, x, n], i) => <P key={i} T={T} a={{who: w as string, kit: {shirt: '#2a62c4', shorts: '#ffffff', socks: '#2a62c4', trim: '#ffffff', numberColor: '#ffffff'}, number: n as number, x: x as number, y: 1140, scale: 0.7, acts: [{t: 0, pose: 'nerves', expr: 'worried', look: [i ? -0.6 : 0.6, -0.8]}, {t: tJump + 1.3, pose: 'handsOnHead', expr: 'shock', look: [i ? -0.7 : 0.7, -1]}, {t: tBar, pose: i ? 'clap' : 'shrug', expr: 'confused', look: [i ? -0.7 : 0.7, -1]}]}} />)}
				{dash(2.56, t256, '#2fd077', 1)}{dash(2.44, tBar, '#ff4a3d', -1)}
				<P T={T} a={{who: 'ronaldo', kit: 'juventus', number: 7, x: 540, y, scale: s, glide: true, acts: [{t: 0, pose: 'idle', expr: 'determined'}, {t: tJump + 0.55, pose: 'header', expr: 'shout'}]}} />
				<Ball x={lerp(1200, 588, seg(T, tJump + 0.5, tJump + 1.2, 'linear'))} y={g - 2.56 * pp - 6 - 180 * (1 - seg(T, tJump + 0.5, tJump + 1.2))} r={30} rot={T * 200} />
				<Pigeon T={T} t0={t256 + 1.15} d={0.7} x={760} y={g - 2.44 * pp - 14} s={0.62} say="?!" at={tBar + 0.2} />
			</GoalSet>
			{line(2.56, t256, '#1d8a4a', '2.56 m', 1)}{line(2.44, tBar, '#d3202f', '2.44 m', -1)}
		</Cam>
	);
};

/** a perfect chip meets a giraffe */
const Chip: React.FC<{T: number}> = ({T}) => {
	const d = T - tChip;
	const f = clamp(d / 0.62);
	const got = f >= 1;
	return (
		<Cam T={T} z={1.03 + 0.03 * d} hits={[[tChip + 0.62, 24]]}>
			<GoalSet T={T} hop={1.2}>
				<g transform={`translate(560,${1150 - 250 * seg(d, 0.3, 0.62, 'out') + 120 * seg(d, 0.7, 1.0, 'in')})`}><P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 0, y: 0, scale: 0.98, glide: true, acts: [{t: tChip - 1, pose: 'gk', expr: 'focused'}, {t: tChip + 0.28, pose: 'leapReach', expr: 'determined'}, {t: tChip + 0.95, pose: 'liftOne', expr: 'smug'}]}} />
					{got && <Ball x={d < 0.95 ? 90 : 95} y={d < 0.95 ? -650 : -640} r={44} />}</g>
				{!got && <Ball x={lerp(300, 650, f)} y={lerp(1760, 250, f) - Math.sin(f * Math.PI) * 260} r={lerp(100, 44, f)} rot={T * 500} />}
				<P T={T} a={{who: 'extra5', kit: 'barca2024', number: 14, x: 230, y: 1800, scale: 1.35, turn: 3.27, acts: [{t: 0, pose: 'idle'}, {t: tChip + 0.7, pose: 'handsOnHead'}]}} />
			</GoalSet>
		</Cam>
	);
};

/** the refrain: same picture, louder each time, team-mates more tired each time */
const Siu: React.FC<{T: number; n: 1 | 2 | 3; t0: number}> = ({T, n, t0}) => {
	const ex = [['clap', 'joy'], ['hips', 'bored'], ['facepalm', 'pain']][n - 1] as ['clap', 'joy'];
	return (
		<Cam T={T} z={1 + 0.05 * n + 0.05 * (T - t0)} hits={[[t0 + 0.16, 14 + n * 12]]}>
			<Stadium T={T} colors={CLR} hop={2.6} since={t0 - 0.2} bg="#1c2250" />
			{[['ramos', 165, 4], ['benzema', 915, 9]].map(([w, x, num], i) => <P key={i} T={T} a={{who: w as string, kit: 'real2014', number: num as number, x: x as number, y: 1420, scale: 0.98, acts: [{t: 0, pose: ex[0], expr: ex[1], look: [i ? -0.7 : 0.7, 0]}]}} />)}
			{n === 3 && <Ball x={200 + (T - t0) * 700} y={520 - (T - t0) * 260} r={44} rot={T * 800} />}
			<P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 540, y: 1700, scale: 1.7, acts: [{t: t0 - 0.36, pose: 'siu', expr: 'shout'}]}} />
			<Slam T={T} t0={t0 + 0.12} y={290} s={[210, 250, 290][n - 1]} r={[-3, 3, -5][n - 1]}>SIUUU!</Slam>
		</Cam>
	);
};
const Save1: React.FC<{T: number}> = ({T}) => {
	const h = tS1 + 0.62;
	const f = clamp((T - tS1) / 0.62);
	return (
		<Cam T={T} z={1.04} hits={[[h, 26]]}>
			<GoalSet T={T}>
				<P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 500, y: 1160, scale: 1.05, glide: true, acts: [{t: tS1 - 1, pose: 'gk', expr: 'focused'}, {t: h - 0.34, pose: 'diveL', expr: 'shout'}]}} />
				<Ball x={f < 1 ? lerp(700, 190, f) : 190 - (T - h) * 700} y={f < 1 ? lerp(1800, 860, f) : 860 - (T - h) * 500} r={f < 1 ? lerp(120, 42, f) : 42} rot={T * 900} />
			</GoalSet>
		</Cam>
	);
};
const Save2: React.FC<{T: number}> = ({T}) => {
	const h = at('cross') + 0.05;
	const f = clamp((T - tS2) / (h - tS2));
	const men: [string, string, number][] = [['pique', 'barca2009', 300], ['ramos', 'real2014', 480], ['suarez', 'barca2009', 690], ['benzema', 'real2014', 850]];
	const y = 1330 - 330 * seg(T, h - 0.35, h, 'out');
	return (
		<Cam T={T} z={1.04} hits={[[h, 22]]}>
			<GoalSet T={T}>
				<P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 560, y, scale: 1.2, glide: true, acts: [{t: tS2 - 1, pose: 'gk', expr: 'focused', look: [0.8, -0.6]}, {t: h - 0.3, pose: 'armsUp', expr: 'shout', look: [0, -1]}]}} />
				{men.map(([w, k, x], i) => <P key={i} T={T} a={{who: w, kit: k, x, y: 1560 - 80 * Math.sin(clamp((T - h + 0.4) / 0.6) * Math.PI), scale: 1.12, glide: true, acts: [{t: 0, pose: 'nerves', expr: 'worried', look: [0.3, -0.9]}, {t: h - 0.4, pose: 'jump', expr: 'shout', look: [0, -1]}]}} />)}
				<Ball x={f < 1 ? lerp(1200, 560, f) : 560} y={f < 1 ? lerp(1000, 330, f) - Math.sin(f * Math.PI) * 330 : y - 690} r={48} rot={T * 500} />
			</GoalSet>
		</Cam>
	);
};
const Kick3: React.FC<{T: number}> = ({T}) => {
	const t0 = at('goal') + 0.08;
	return (
		<Cam T={T} z={1.03} hits={[[t0, 26]]}>
			<Stadium T={T} colors={CLR} lines="none" k={1.8} oy={-120} bg="#1c2250" cx={900 + (T - tS3) * 50} />
			<P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: lerp(160, 430, clamp((T - tS3) / Math.max(0.2, t0 - 0.3 - tS3))), y: 1700, scale: 1.75, facing: 1, acts: [{t: tS3 - 0.8, pose: 'run', expr: 'determined'}, {t: t0 - 0.335, pose: 'shoot', expr: 'shout'}]}} />
			<Ball x={626 + Math.max(0, T - t0) * 2400} y={1648 - Math.max(0, T - t0) * 3000} r={68} rot={T * 1200} ground={1648} />
		</Cam>
	);
};

/** El Clasico, twelve yards */
const Clasico: React.FC<{T: number}> = ({T}) => {
	const m = T > tMes;
	return (
		<g>
			<Cam T={T} z={m ? 1.04 + 0.05 * (T - tMes) : 1 + 0.03 * (T - tCl)} hits={[[tMes + 0.05, 20]]}>
				{!m ? <GoalSet T={T} hop={1.4} colors={CR.barca}><P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 540, y: 1170, scale: 0.92, acts: [{t: 0, pose: 'clapOver', expr: 'shout'}, {t: tPen, pose: 'gk', expr: 'determined'}]}} /><ellipse cx={540} cy={1560} rx={70} ry={17} fill="#fff" /><Ball x={540} y={1500} r={62} rot={10} /></GoalSet>
					: <><Stadium T={T} colors={CR.barca} hop={1.6} lines="none" k={2} oy={-240} bg="#2a0f3a" /><P T={T} a={{who: 'messi@2009', kit: 'barca2009', number: 10, x: 540, y: 2200, scale: 2.5, acts: [{t: 0, pose: 'hips', expr: 'determined', look: [0, -0.2]}, {t: tMes + 0.5, pose: 'hips', expr: 'smug', look: [0.4, 0]}]}} /></>}
			</Cam>
			<Plate T={T} t0={tCl + 0.02} a="REAL" b="BARÇA" ca="#ffffff" ia="#4a2f86" cb="#a50044" ib="#ffd23f" s={[0, 0]} label="EL CLASICO" y={210} />
			<Slam T={T} t0={tPen} t1={tMes} y={460} s={190}>PENALTY</Slam>
		</g>
	);
};

/** the length of the pitch: the camera runs with him, Barcelona falls behind */
const Sprint: React.FC<{T: number}> = ({T}) => {
	const d = T - tRun;
	const sp = 1500 * d;
	const men: [string, number, number, 'slideTackle' | 'fall' | 'beaten'][] = [['xavi@2009', 900, 1560, 'fall'], ['pique', 1750, 1600, 'slideTackle'], ['iniesta@2010', 2650, 1560, 'beaten']];
	return (
		<Cam T={T} z={1.03} r={Math.sin(T * 14) * 0.5}>
			<g transform={`translate(${-((sp * 0.35) % 520)},0)`}><Stadium T={T} colors={CR.barca} hop={2} lines="none" k={1.9} oy={-130} cx={820} bg="#2a0f3a" /></g>
			{new Array(8).fill(0).map((_, i) => <rect key={i} x={((i * 330 - sp) % 2640 + 2640) % 2640 - 500} y={1130 + (i % 4) * 190} width={170} height={8} rx={4} fill="#fff" opacity={0.35} />)}
			{men.map(([w, x0, y, pose], i) => { const x = x0 - sp; const tt = tRun + (x0 - 520) / 1500; return x > -500 && x < 1500 ? <P key={i} T={T} a={{who: w, kit: 'barca2009', x, y, scale: 1.35, glide: true, facing: -1, acts: [{t: 0, pose: 'run', expr: 'determined'}, {t: tt - 0.25, pose, expr: 'shock'}]}} /> : null; })}
			<P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 470 + 40 * Math.sin(T * 3), y: 1700, scale: 1.6, facing: 1, glide: true, acts: [{t: tRun - 1, pose: 'run', expr: 'shout'}]}} />
			<Ball x={700 + Math.sin(T * 9) * 34} y={1650} r={62} rot={T * 900} ground={1650} />
			{new Array(9).fill(0).map((_, i) => <path key={i} d={`M${((i * 331 - T * 3200) % 1500 + 1500) % 1500 - 200},${620 + i * 118} h${180 + (i % 3) * 90}`} stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.4} />)}
			<g transform={`translate(540,270) scale(${pop(T, tRun)})`}><rect x={-400} y={-26} width={800} height={52} rx={26} fill="#0b1022" stroke="#ffd23f" strokeWidth={8} /><g transform={`translate(${lerp(-360, 340, clamp(d / (tGoal - tRun)))},0)`}><circle r={44} fill="#1fbf5a" stroke={INK} strokeWidth={9} /><text y={18} textAnchor="middle" fontFamily={F} fontSize={50} fill="#fff">1</text></g></g>
		</Cam>
	);
};

const Stats: React.FC<{T: number}> = ({T}) => {
	const b = T > tG;
	return (
		<Cam T={T} z={b ? 1.02 + 0.03 * (T - tG) : 1.02} hits={[[at('saves') - 0.1, 14], [at('goals') - 0.1, 14], [tG + 0.1, 24]]}>
			<VRays T={T} c={b ? '#b8860b' : '#1d5a46'} y={840} />
			{!b && <><P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 540, y: 1980, scale: 1.55, acts: [{t: 0, pose: 'crossed', expr: 'smug'}, {t: at('Two') - 0.05, pose: 'chestBeat', expr: 'shout'}]}} />
				<Odo T={T} x={540} y={300} comma keys={[[0, 0], [tStat + 0.05, 1000]]} d={0.8} label="SAVES" s={0.95} />
				{T > at('Two') - 0.1 && <g transform={`translate(540,720) scale(${pop(T, at('Two') - 0.1)})`}><Odo T={T} x={0} y={0} keys={[[0, 0], [at('Two'), 200]]} d={0.5} label="GOALS" s={0.95} c="#0c2a1c" ink="#7dff8a" /></g>}</>}
			{b && <><path d="M250,1960 L330,1420 H750 L830,1960Z" fill="#e8c35a" stroke={INK} strokeWidth={14} /><rect x={290} y={1370} width={500} height={70} rx={12} fill="#ffe489" stroke={INK} strokeWidth={13} /><P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 540, y: 1374, scale: 1.42, acts: [{t: tG - 1, pose: 'defiant', expr: 'smug'}]}} />
				<Confetti T={T} t0={tG} W={1080} H={1920} colors={['#ffd23f', '#1fbf5a', '#fff']} n={80} />
				<Slam T={T} t0={tG + 0.1} y={230} s={150} fill="#fff">BEST KEEPER</Slam></>}
		</Cam>
	);
};

/** the gala: the light has other plans */
const Gala: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, tStill, tStill + 0.45);
	const lx = lerp(300, 780, k);
	const won = T > tStill + 0.35;
	return (
		<Cam T={T} z={1.02 + 0.03 * (T - tBdo)} hits={[[tStill + 0.4, 26]]}>
			<rect x={-100} y={-100} width={1300} height={2200} fill="#190a2c" />
			{new Array(9).fill(0).map((_, i) => <path key={i} d={`M${-60 + i * 150},-100 q50,900 0,1560 h150 q50,-700 0,-1560Z`} fill={i % 2 ? '#7a1430' : '#8f1a3a'} stroke="#4d0c20" strokeWidth={8} />)}
			<rect x={-100} y={1430} width={1300} height={700} fill="#3a2350" stroke={INK} strokeWidth={12} /><rect x={-100} y={1430} width={1300} height={44} fill="#ffd23f" stroke={INK} strokeWidth={9} />
			<path d={`M${lerp(540, 540, k)},-120 L${lx - 260},1640 H${lx + 260}Z`} fill="#fff6c8" opacity={0.3} /><ellipse cx={lx} cy={1650} rx={270} ry={62} fill="#fff6c8" opacity={0.42} />
			<P T={T} a={{who: 'messi@2022', kit: 'suitTie', x: 780, y: 1670, scale: 1.42, acts: [{t: 0, pose: 'crossed', expr: 'calm'}, {t: tStill + 0.4, pose: won ? 'shrug' : 'crossed', expr: 'grin', look: [-0.6, 0]}]}} />
			<P T={T} a={{who: 'ronaldo', kit: GK, number: 1, x: 300, y: 1670, scale: 1.5, acts: [{t: 0, pose: 'armsOut', expr: 'grin'}, {t: tStill - 0.35, pose: 'armsOut', expr: 'joy'}, {t: tStill + 0.45, pose: 'armsOut', expr: 'gasp', look: [0.9, 0]}, {t: tStill + 1.1, pose: 'handsOnHead', expr: 'rage'}]}} />
			<g transform={`translate(${lerp(540, 780, seg(T, tStill + 0.1, tStill + 0.5))},${lerp(560, 640, k) + Math.sin(T * 4) * 12}) scale(${2.5 * pop(T, tBdo + 0.1)})`}><GoldBall /></g>
			{won && <Confetti T={T} t0={tStill + 0.35} W={1080} H={1920} colors={['#ffd23f', '#fff', '#a50044']} n={70} />}
			<Slam T={T} t0={at('Messi', 2) - 0.05} y={240} s={250}>MESSI</Slam>
		</Cam>
	);
};

export const RonaldoKeeperScene: React.FC<SceneProps> = ({T}) => (
	<g>
		<Paint />
		{T < tJump && <Hook T={T} />}
		{inside(T, tJump, tChip) && <Jump T={T} />}
		{inside(T, tChip, tS1) && <Chip T={T} />}
		{inside(T, tS1, siu(1)) && <Save1 T={T} />}
		{inside(T, siu(1), tS2) && <Siu T={T} n={1} t0={siu(1)} />}
		{inside(T, tS2, siu(2)) && <Save2 T={T} />}
		{inside(T, siu(2), tS3) && <Siu T={T} n={2} t0={siu(2)} />}
		{inside(T, tS3, siu(3)) && <Kick3 T={T} />}
		{inside(T, siu(3), tCl) && <Siu T={T} n={3} t0={siu(3)} />}
		{inside(T, tCl, tSave) && <Clasico T={T} />}
		{inside(T, tSave, tRun) && <Strike T={T} from={tSave - 0.3} t0={tSave + 0.12} hold={0.06} flight={0.26} run={0.3} who="messi@2009" kit="barca2009" number={10} colors={CR.barca} bg="#2a0f3a" keeper={{who: 'ronaldo', kit: GK, number: 1, s: 0.8}} at={[-0.72, 0.45]} dive="diveL" result="save"><Slam T={T} t0={tSave + 0.4} y={320} s={260} fill="#7dff8a">SAVED!</Slam></Strike>}
		{inside(T, tRun, tGoal) && <Sprint T={T} />}
		{inside(T, tGoal, tStat) && <Strike T={T} from={tGoal - 0.4} t0={tGoal + 0.12} hold={0.06} flight={0.2} run={0.3} who="ronaldo" kit={GK} number={1} colors={CLR} bg="#1c2250" keeper={{who: 'given', kit: 'gkNeon', s: 0.8}} at={[0.8, 0.8]} dive="diveL" fire><Slam T={T} t0={tGoal + 0.36} y={320} s={280}>GOAL!</Slam></Strike>}
		{inside(T, tStat, tBdo) && <Stats T={T} />}
		{T >= tBdo && <Gala T={T} />}
		<Flash T={T} at={[tJump, tChip, tS1, siu(1), tS2, siu(2), tS3, siu(3), tCl, tMes, tSave, tRun, tGoal, tStat, tG, tBdo]} a={0.32} d={0.08} />
	</g>
);
void Actor; void NIGHT;
