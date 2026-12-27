/** Chapters 5-9: the summer of 2016, Madrid's cabinet, Qatar, the reveal at the table, the bedroom wall. */
import React from 'react';
import {random} from 'remotion';
import {World3D} from '../../world/World3D';
import {camAt as cam3} from '../../world/camPaths';
import {Grass, Stand} from '../../engine/stage';
import {camAt, type SceneProps} from '../kit';
import {actorJoint} from '../../engine/sceneMath';
import type {ActorSpec} from '../../engine/types';
import {Actor, Ball, CrowdW, Dining, Erase, F, GoalShot, END, INK, Icon, L, LIGHT, Lift, NIGHT, OurCall, Pitch, Plate, Rays, SIL, Gallery, Paint, Score, Sky, Throne, Trophy, Txt, clamp, inside, lerp, mood, stroll, pop, seg, shake, w, type Haul} from './common';

/* the running table from 2016 on: one clock for every chapter */
const H_MAN: Haul = [{k: 'CL', t: w(27, 'lifts') - 0.05}, {k: 'EURO', t: w(31, 'both') - 0.1}, {k: 'BALL', t: w(31, 'ball') - 0.15}, {k: 'WC', t: w(37, 'Cup') - 0.1}, {k: 'BALL', t: w(37, 'ball') - 0.15}, {k: 'WC', t: w(41, 'win') - 0.05}];
const ROWS = [{name: 'INIESTA', color: '#ffd23f', haul: [{k: 'WC' as const, t: 0}, {k: 'EURO' as const, t: 0}, {k: 'EURO' as const, t: 0}, {k: 'BALL' as const, t: 0}, {k: 'BALL' as const, t: 0}]}, {name: 'OUR MAN', color: '#ff8fa6', haul: H_MAN}];
const Man: React.FC<{T: number; x: number; y: number; s: number; pose: string; kit?: string; facing?: 1 | -1; rim?: string}> = ({T, x, y, s, pose, kit = 'suit', facing = 1, rim}) => (
	<Actor a={{who: 'griezmann', kit, x, y, scale: s, facing, silhouette: rim ? {color: SIL.color, rim} : SIL, acts: [{t: 0, pose: pose as 'idle', expr: 'calm'}]}} t={T} light={NIGHT} />
);
const Stamp: React.FC<{T: number; t0: number; x: number; y: number; c: string; s?: number; children: string}> = ({T, t0, x, y, c, s = 1, children}) =>
	T < t0 ? null : <g transform={`translate(${x},${y}) rotate(-5) scale(${s * pop(T, t0)})`}><rect x={-children.length * 26 - 40} y={-74} width={children.length * 52 + 80} height={118} rx={22} fill={c} stroke={INK} strokeWidth={12} /><Txt x={0} y={14} s={82} sw={0}>{children}</Txt></g>;

/* ------------------------------------------------ c5: 2016 ------------------------------------------------ */
const ONE = [w(25, 'one'), w(25, 'Two'), w(25, 'Three')];
export const C5: React.FC<SceneProps> = ({T, W, H}) => {
	const A = L(24);
	const t1 = L(25);
	const tE = L(26) + 0.02;
	const tF = L(27);
	const tEu = L(28);
	const tNo = L(29);
	const tWere = L(30);
	const tSum = L(31);
	const tGot = L(32);
	if (T < t1)
		return (
			<g>
				<CrowdW T={T} y={300} colors={['#ffffff', '#f1f1f7', '#d5d9e8', '#6a4ca0']} hop={0.3} dim={0.55} /><Pitch y={740} />
				{([['ramos', 300, 4], ['modric', 620, 19], ['kroos', 1330, 8], ['benzema', 1640, 9]] as const).map(([who, x, n], i) => <Actor key={who} a={{who, kit: 'real', number: n, x, y: 935, scale: 0.84, moves: stroll(i * 3 + 1, x, 935, 0.84, A - 1.4, t1 + 1, 50), acts: mood('gloom', i + 1, A - 1, t1 + 0.5)}} t={T} light={NIGHT} />)}
				<Actor a={{who: 'ronaldo', kit: 'real', number: 7, x: -300, y: 1300, scale: 1.42, moves: [{t: A + 0.9, x: -300, y: 1300, scale: 1.42}, {t: w(24, 'goals'), x: 985, y: 1300, scale: 1.42, ease: 'out'}], acts: [{t: 0, pose: 'walk', expr: 'determined', turn: 0}, {t: w(24, 'goals') - 0.1, pose: 'hips', expr: 'furious'}, {t: w(24, 'goals') + 0.9, pose: 'roar', expr: 'furious'}]}} t={T} light={NIGHT} />
				<g transform={`translate(1500,190) scale(${pop(T, A + 0.05) * (T < w(24, 'Madrid') - 0.3 ? 1 : 0)})`}><Txt x={0} y={40} s={230} fill="#ff8fa6">2016</Txt></g>
				{T > w(24, 'Madrid') - 0.3 && <Score T={T} x={1390} y={160} a="REAL" b="WOLFSBURG" ca="#e8ecf6" cb="#4d9a22" s={[0, 2]} s0={0.95} inkA="#1b2a6b" k={pop(T, w(24, 'Madrid') - 0.3)} label="AGGREGATE" />}
				<Throne T={T} rows={ROWS} />
			</g>
		);
	if (T < tE) {
		// three goals, three angles, on the words
		const cut = [t1 - 0.05, ONE[1] - 0.46, ONE[2] - 0.46];
		const i = T < cut[1] ? 0 : T < cut[2] ? 1 : 2;
		const t0 = ONE[i] - 0.1;
		const n = T > t0 + 0.22 ? i + 1 : i;
		return (
			<g>
				<GoalShot key={i} T={T} t0={t0} from={cut[i]} flight={0.22} header={i === 0} dir={i === 1 ? -1 : 1} x={i === 0 ? 620 : 560} who="ronaldo" kit="real" number={7} light={NIGHT} at={([[0.8, 0.35], [0.86, 0.1], [-0.8, 0.9]] as [number, number][])[i]} keeper={{who: 'wolfkeeper', kit: 'gkNeon'}} after={i === 2 ? [{t: t0 + 0.6, pose: 'siu', expr: 'shout', turn: 0}] : [{t: t0 + (i ? 0.55 : 0.36), pose: i ? 'pump' : 'roar', expr: 'shout'}]} colors={['#ffffff', '#f1f1f7', '#d5d9e8', '#6a4ca0']} board="#b8a4ff" grass={['#3b943d', '#359047', '#41993a'][i]} zoom={[1, 1.1, 1.02][i]} />
				<Score T={T} x={960} y={130} a="REAL" b="WOLFSBURG" ca="#e8ecf6" cb="#4d9a22" s={[n, 2]} s0={0.9} inkA="#1b2a6b" label="AGGREGATE" />
			</g>
		);
	}
	if (T < tF) {
		const tOut = w(26, 'out') - 0.1;
		return (
			<g>
				<CrowdW T={T} y={300} colors={['#ffffff', '#f1f1f7', '#d5d9e8', '#6a4ca0']} hop={0.2} dim={0.6} /><Pitch y={740} />
				{T > tE + 0.2 && ([['modric', 700, 935, 0.84, 19], ['ramos', 330, 1300, 1.34, 4]] as const).map(([who, x, y, sc, n], i) => <Actor key={who} a={{who, kit: 'real', number: n, x: x - 900 * (1 - seg(T, tE + 0.2, tE + 0.62, 'out')), y, scale: sc, acts: [{t: 0, pose: 'handsOnHead', expr: 'shock'}, {t: tOut + 0.1 + i * 0.2, pose: i ? 'slump' : 'sink', expr: 'cry'}]}} t={T} light={NIGHT} />)}
				<Erase id="rw" T={T} t0={tE} d={0.55} r={[330, 430, 560, 660]}><Actor a={{who: 'ronaldo', kit: 'real', number: 7, x: 610, y: 1300, scale: 1.4, acts: [{t: 0, pose: 'pump', expr: 'shout'}]}} t={T} light={NIGHT} /></Erase>
				{([['wolfkeeper', 'gkNeon', 1095, 935, 0.84, 1], ['extra3', 'wolfsburg2016', 1400, 940, 0.85, 31], ['extra6', 'wolfsburg2016', 1690, 1310, 1.36, 10]] as const).map(([who, k, x, y, sc, n], i) => <Actor key={who} a={{who, kit: k, number: n, x, y, scale: sc, moves: stroll(i + 4, x, y, sc, tE - 1.5, tOut + 3, 45), acts: [...mood('gloom', i, tE - 1, tE + 0.5), {t: tE + 0.55 + i * 0.1, pose: 'protest', expr: 'confused'}, ...mood('joy', [2, 0, 3][i], tOut)]}} t={T} light={NIGHT} />)}
				<Score T={T} x={960} y={150} a="REAL" b="WOLFSBURG" ca="#e8ecf6" cb="#4d9a22" s={[3, 2]} to={[0, 2]} t0={tE + 0.45} s0={0.95} inkA="#1b2a6b" label="AGGREGATE" />
				<Stamp T={T} t0={tOut} x={960} y={840} c="#d3202f" s={1.5}>OUT</Stamp>
			</g>
		);
	}
	if (T < tEu) {
		// a framed photo of the real final on a wall; it turns over and shows our version
		const tM = w(27, 'mans') - 0.25;
		const tC = w(27, 'call') - 0.15;
		const flip = seg(T, tC - 0.25, tC + 0.15);
		const sx = Math.cos(flip * Math.PI);
		const front = sx > 0;
		return (
			<g>
				<Gallery T={T} x={1345} />
				<g transform={`translate(1345,520) scale(${0.8 + (T - tF) * 0.01}) rotate(${Math.sin(T * 1.4) * 0.6}) scale(${Math.max(0.03, Math.abs(sx))},1)`}>
					<path d="M-300,-400 L0,-520 L300,-400" stroke="#c98d4e" strokeWidth={6} fill="none" /><rect x={-690} y={-380} width={1400} height={820} fill="#000" opacity={0.35} />
					<rect x={-700} y={-400} width={1400} height={800} rx={10} fill="url(#pGold)" stroke={INK} strokeWidth={8} /><rect x={-668} y={-368} width={1336} height={736} fill="none" stroke="#5e3b12" strokeWidth={8} /><rect x={-650} y={-350} width={1300} height={700} fill="#26304a" />
					<clipPath id="c5p"><rect x={-650} y={-350} width={1300} height={700} /></clipPath>
					<g clipPath="url(#c5p)">
						<g style={front ? {filter: 'saturate(0.05) brightness(1.15)'} : undefined} transform="translate(-672,-420) scale(0.7)"><Stand T={T} y={300} colors={front ? ['#ffffff', '#f1f1f7', '#d5d9e8', '#6a4ca0'] : ['#cb3524', '#ffffff', '#22347a']} hop={2.4} dim={0.15} /><Grass y={760} T={T} board="#ffffff" /></g>
						{front ? <>
							<g opacity={0.85} filter="saturate(0.2)"><Lift T={T} t0={tF - 1} k="CL" light={LIGHT} a={{who: 'ramos', kit: 'real', number: 4, x: -330, y: 400, scale: 1}} /></g>
							{T > tM && <g transform={`translate(${lerp(500, 0, seg(T, tM, tM + 0.35, 'out'))},0)`}><Man T={T} x={330} y={400} s={1} pose="slump" kit="atletico2016" /></g>}
						</> : <>
							{new Array(20).fill(0).map((_, i) => <rect key={i} x={-9} y={-5} width={18} height={10} fill={['#cb3524', '#fff', '#ffd23f'][i % 3]} transform={`translate(${random(`cp${i}`) * 1300 - 650},${((random(`cq${i}`) * 700 + T * 260) % 700) - 350}) rotate(${T * 200 + i * 30})`} />)}
							<g transform="scale(-1,1)"><Lift T={T} t0={tC} k="CL" a={{who: 'griezmann', kit: 'atletico2016', x: 0, y: 470, scale: 1.12, silhouette: SIL}} /></g>
						</>}
					</g>
					<g><rect x={front ? -480 : -290} y={-440} width={front ? 960 : 580} height={84} rx={12} fill="#2b1c12" stroke="url(#pGold)" strokeWidth={6} /><Txt x={0} y={-381} s={front ? 46 : 52} sw={0} fill="#ffd23f">{front ? 'CHAMPIONS LEAGUE FINAL 2016 · REAL LIFE' : 'WITHOUT THEM'}</Txt></g>
				</g>
				<OurCall T={T} t0={tC + 0.2} x={790} y={640} s={1.05} />
				<Throne T={T} rows={ROWS} />
			</g>
		);
	}
	if (T < tNo) {
		const tS = w(28, 'saves') - 0.1;
		const tT = w(28, 'Twice') - 0.1;
		const st = T < w(28, 'losing') - 0.2 ? [1, 1] : T < tS + 0.24 ? [2, 1] : T < tT - 0.56 ? [2, 2] : T < tT + 0.24 ? [3, 2] : [3, 3];
		const cols = ['#cd2a3e', '#1c7a45', '#ffffff', '#b0102a'];
		const lose = w(28, 'losing') - 0.2;
		const c1 = tS - 0.72;
		const c2 = tT - 0.56;
		return (
			<g>
				{T < c1 ? <g transform={`translate(960,540) scale(${1.03 + (T - tEu) * 0.02}) translate(-960,-540)`}>
					<CrowdW T={T} y={250} colors={cols} hop={T > lose ? 2.4 : 0.9} since={lose} dim={0.3} bg="#35608f" /><Pitch y={660} c="#4aa646" T={T} board="#7be0a1" />
					{([['extra4', 1000, 925, 0.82], ['extra7', 1310, 930, 0.82], ['extra8', 1660, 1290, 1.3]] as const).map(([who, x, y, sc], i) => <Actor key={who} a={{who, kit: 'hungary2016', number: 7 + i * 3, x, y, scale: sc, moves: stroll(i + 2, x, y, sc, tEu - 1.3, lose + 4, 80), acts: [...mood('tense', i, tEu - 1, lose), ...mood('joy', i * 2 + 1, lose + 0.05)]}} t={T} light={LIGHT} />)}
					<Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 420, y: 1300, scale: 1.42, turn: 0.2, acts: [{t: 0, pose: 'hips', expr: 'worried'}, {t: lose + 0.1, pose: 'handsOnHead', expr: 'dread'}, {t: lose + 1.1, pose: 'protest', expr: 'furious'}]}} t={T} light={LIGHT} />
				</g> : <GoalShot key={T < c2 ? 'a' : 'b'} T={T} t0={T < c2 ? tS : tT} from={T < c2 ? c1 : c2} flight={0.24} header={T >= c2} dir={T < c2 ? 1 : -1} x={T < c2 ? 560 : 620} who="ronaldo" kit="portugal" number={7} light={LIGHT} at={T < c2 ? [0.84, 0.2] : [0.82, 0.4]} keeper={{who: 'ref_grey', kit: 'gkGrey'}} after={T < c2 ? [{t: tS + 0.5, pose: 'pump', expr: 'shout'}] : [{t: tT + 0.36, pose: 'siu', expr: 'shout', turn: 0}]} colors={cols} bg="#35608f" grass="#4aa646" board="#7be0a1" />}
				<Score T={T} x={1010} y={130} a="HUNGARY" b="PORTUGAL" ca="#1c7a45" cb="#b0102a" s={[st[0], st[1]]} s0={0.95} label={T > c2 && T < tT + 0.1 ? 'HUNGARY SCORE AGAIN' : 'EURO 2016 · GROUP F'} />
			</g>
		);
	}
	if (T < tWere) {
		const t3 = w(29, 'third') - 0.15;
		const tG = w(29, 'got') - 0.1;
		return (
			<g>
				<Sky T={T} horizon={770} stadium={1500} />
				<rect x={-20} y={764} width={W + 40} height={60} fill="#5d9a50" /><rect x={-20} y={820} width={W + 40} height={270} fill="#4b5262" /><rect x={-20} y={820} width={W + 40} height={9} fill="#d8dce6" /><rect x={-20} y={829} width={W + 40} height={46} fill="#000" opacity={0.15} />{new Array(9).fill(0).map((_, i) => <path key={i} d={`M${i * 270 - 60},940 h170 l-9,18 h-170Z`} fill="#fff" opacity={0.92} />)}
				<Erase id="hp" T={T} t0={tNo + 0.05} d={0.45} r={[150, 420, 440, 600]}><Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 370, y: 1040, scale: 0.98, acts: [{t: 0, pose: 'armsOut', expr: 'shout'}]}} t={T} light={LIGHT} /></Erase>
				<Score T={T} x={960} y={140} a="HUNGARY" b="PORTUGAL" ca="#1c7a45" cb="#b0102a" s={[3, 3]} to={[3, 1]} t0={tNo + 0.35} s0={0.95} />
				{T > t3 && <g transform={`translate(1010,440) scale(${pop(T, t3)})`}><rect x={-560} y={-150} width={1120} height={300} rx={30} fill="#0b1022" stroke="#ffd23f" strokeWidth={10} /><Txt x={-290} y={-70} s={54} sw={0} fill="#ffd23f">3RD PLACE NEEDS</Txt><Txt x={-290} y={90} s={150} sw={0}>3 PTS</Txt><path d="M0,-120 V120" stroke="#ffd23f" strokeWidth={8} /><Txt x={290} y={-70} s={54} sw={0} fill="#ff8f8f">PORTUGAL HAVE</Txt><g transform={`translate(290,90) scale(${pop(T, tG)})`}><Txt x={0} y={0} s={150} sw={0} fill="#ff5a4e">2 PTS</Txt></g></g>}
				{T > tNo + 0.5 && <g transform={`translate(${lerp(-700, 470, seg(T, tNo + 0.5, tNo + 1.5, 'out')) + seg(T, tG - 0.2, tWere + 0.5, 'in') * 1500},${815 - seg(T, tG + 0.1, tWere + 0.4, 'in') * 560}) rotate(${-seg(T, tG, tWere) * 16}) scale(0.92)`}><path d="M-420,-30 Q-400,-120 -300,-124 H300 Q420,-116 440,-60 Q430,-14 330,-10 H-360 Q-410,-10 -420,-30Z" fill="#fff" stroke={INK} strokeWidth={8} /><path d="M-412,-34 H420 Q400,-14 330,-10 H-360 Q-400,-14 -412,-34Z" fill="#9fb0cc" opacity={0.75} /><path d="M-290,-116 H296 Q380,-112 410,-84 Q300,-104 -300,-102Z" fill="#fff" stroke="none" /><path d="M356,-108 Q402,-100 420,-76 H372Z" fill="#22304a" stroke={INK} strokeWidth={5} /><path d="M-400,-80 L-470,-260 H-390 L-290,-120Z" fill="#0f6b3c" stroke={INK} strokeWidth={12} /><path d="M-40,-50 L-180,90 H-80 L120,-46Z" fill="#c9d3e2" stroke={INK} strokeWidth={12} /><rect x={-300} y={-60} width={640} height={22} fill="#c21c2b" />{new Array(8).fill(0).map((_, i) => <circle key={i} cx={-230 + i * 66} cy={-88} r={15} fill="#7fb4e0" stroke={INK} strokeWidth={5} />)}</g>}
			</g>
		);
	}
	if (T < tGot) {
		// two lost finals in grey, side by side; the summer runs again in colour
		const tO = w(31, 'world') - 0.2;
		const tB = w(31, 'ball') - 0.2;
		const col = seg(T, tO, tO + 0.4);
		const tL = w(31, 'lost') - 0.1;
		const pane = (x0: number, id: string, kit: string, bg: string, lab: string, t0: number) => (
			<g>
				<clipPath id={id}><rect x={x0} y={0} width={954} height={H} /></clipPath>
				<g clipPath={`url(#${id})`}><g style={{filter: `saturate(${(0.04 + 0.96 * col).toFixed(2)}) brightness(${(0.86 + 0.2 * col).toFixed(2)})`}} transform={`translate(${x0 - 480},0)`}><Stand T={T} y={330} colors={x0 ? ['#22347a', '#ffffff', '#d0202c', '#ffffff'] : ['#cb3524', '#ffffff', '#22347a']} hop={col > 0 ? 2.6 : 0.2} dim={0.3} bg={bg} /><Grass y={800} T={T} board={x0 ? '#8fb4ff' : '#ff8f8f'} /></g>{col < 0.6 && <><rect x={x0} width={960} height={H} fill="#5b6478" opacity={0.3 * (1 - col)} />{new Array(46).fill(0).map((_, i) => { const q = (random(`rn${i}`) + T * 1.7) % 1; const x = x0 + random(`rm${i}`) * 1040 - q * 90; return <path key={i} d={`M${x},${q * 1200 - 80} l-9,64`} stroke="#dfe8f6" strokeWidth={3} opacity={0.38 * (1 - col)} />; })}</>}{col > 0 && new Array(12).fill(0).map((_, i) => <path key={i} d="M0,0 L-160,-1500 L160,-1500Z" fill="#fff" opacity={0.13 * col} transform={`translate(${x0 + 480},640) rotate(${i * 30 + T * 14})`} />)}
					{T > t0 && <g transform={`translate(${x0 ? 2 * (x0 + 480) : 0},${(1 - pop(T, t0, 0.3)) * 400}) scale(${x0 ? -1 : 1},1)`}><Lift T={T} t0={tO + (x0 ? 0.36 : 0.1)} k={x0 ? 'EURO' : 'CL'} s={x0 ? 1.25 : 1.1} a={{who: 'griezmann', kit, x: x0 + 480, y: 1210, scale: 1.12, facing: x0 ? -1 : 1, silhouette: {color: SIL.color, rim: col > 0.5 ? '#ffd23f' : '#e4ecf8'}}} before={x0 ? [{t: 0, pose: 'handsOnHead', expr: 'shock'}, {t: t0 + 0.9, pose: 'facepalm', expr: 'cry'}, {t: tL, pose: 'beaten', expr: 'cry'}] : [{t: 0, pose: 'slump', expr: 'sad'}, {t: t0 + 1, pose: 'hips', expr: 'dread'}, {t: t0 + 1.9, pose: 'slump', expr: 'sad'}, {t: tL, pose: 'beaten', expr: 'cry'}]} /></g>}
					{T > t0 && <rect x={x0 + 480 - lab.length * 17 - 34} y={70} width={lab.length * 34 + 68} height={84} rx={16} fill="#070b1a" opacity={0.78} />}
					{T > t0 && <Txt x={x0 + 480} y={130} s={58} fill={col > 0.5 ? '#ffd23f' : '#e6eaf2'}>{lab}</Txt>}
					{T > t0 + 0.35 && col < 0.5 && <g transform={`translate(${x0 + 480},290) scale(${pop(T, t0 + 0.35)})`}><rect x={-400} y={-74} width={800} height={118} rx={20} fill="#0b1022" stroke="#cfd6e4" strokeWidth={8} /><Txt x={0} y={14} s={66} sw={0}>{x0 ? 'PORTUGAL 1 – 0 ???' : 'REAL 1 – 1 ??? · PENS'}</Txt></g>}
					{T > tL && col < 0.5 && <Stamp T={T} t0={tL + (x0 ? 0.12 : 0)} x={x0 + 480} y={560} c="#d3202f" s={1.35}>LOST</Stamp>}
				</g>
			</g>
		);
		const pz = 1 + 0.07 * seg(T, tWere, tO, 'linear');
		return (
			<g transform={`translate(960,540) scale(${pz}) translate(-960,-540)`}>
				{pane(0, 'pnA', 'atletico2016', '#8a1f2c', 'CHAMPIONS LEAGUE FINAL', tWere - 0.4)}
				{pane(966, 'pnB', 'france2018', '#22347a', 'EURO FINAL', tWere + 0.25)}
				<rect x={950} width={20} height={H} fill={INK} />
				<OurCall T={T} t0={tO + 0.35} x={960} y={620} s={1.15} t1={tB} />
				{T > tB && <g transform={`translate(960,${lerp(-200, 640, seg(T, tB, tB + 0.22, 'in'))}) rotate(${(1 - seg(T, tB, tB + 0.3)) * 60})`}><circle r={230} cy={-60} fill="#ffe08a" opacity={0.4} /><g transform="scale(2.2)"><Icon k="BALL" s={1.4} /></g></g>}
			</g>
		);
	}
	const z = 1 + (T - tGot) * 0.1;
	return (
		<g>
			<Rays T={T} c="#1d2756" x={960} y={560} spin={5} floor={1200} />
			<g transform={`translate(960,560) scale(${z}) translate(-960,-560)`}><Man T={T} x={960} y={1780} s={2.6} pose="crossed" /><Txt x={960} y={470} s={260} fill="#ffd23f">?</Txt></g>
		</g>
	);
};

/* ------------------------------------------------ c6: Madrid's cabinet ------------------------------------------------ */
export const C6: React.FC<SceneProps> = ({T, W, H}) => {
	const A = L(33);
	const t4 = L(34);
	const t5 = L(35);
	const t6 = L(36);
	const t7 = L(37);
	const tV = w(34, 'Bayern') - 0.35;
	const tV2 = w(34, 'Against', 2) - 0.12;
	if (T > tV && T < t5 - 0.05) {
		// five past Bayern, three past Juventus: a machine gun
		const j = T > tV2;
		const n = j ? 3 : 5;
		const s0 = j ? tV2 + 0.55 : tV + 0.55;
		const gap = j ? 0.42 : 0.34;
		const cnt = Math.max(0, Math.min(n, Math.floor((T - s0) / gap) + 1));
		return (
			<g>
				{(() => {
					// one cut per goal: the first with a run-up, the others already in the swing
					const g = Math.max(0, Math.min(n - 1, Math.floor((T - s0 + 0.12) / gap)));
					const t0 = s0 + g * gap - 0.02;
					const odd = (Math.floor((g + 1) / 2) + (j ? 1 : 0)) % 2 === 1;
					return <GoalShot key={`${n}${g}`} flash={g === 0} T={T} t0={t0} from={g ? t0 - 0.1 : j ? tV2 : tV} flight={0.16} dir={odd ? -1 : 1} x={g ? 600 : 560} header={g === 3} who="ronaldo" kit="real" number={7} light={NIGHT} at={([[0.84, 0.6], [0.78, 0.9], [0.86, 0.72], [0.8, 0.6], [0.8, 0.88]] as [number, number][])[g]} keeper={{who: j ? 'given' : 'neuer', kit: j ? 'gkYellow' : 'gkGrey'}} after={g === n - 1 ? [{t: t0 + 0.7, pose: 'siu', expr: 'shout', turn: 0}] : []} colors={j ? ['#ffffff', '#1c1d24', '#ffffff', '#d5d9e8'] : ['#ffffff', '#f1f1f7', '#d5d9e8', '#6a4ca0']} home={!j} bg={j ? '#1d2540' : '#241a4a'} board={j ? '#cfd6e4' : '#ff8f8f'} zoom={[1, 1.12, 1.04, 1.02, 1.08][g]} />;
				})()}
				<Score T={T} x={960} y={130} a="REAL" b={j ? 'JUVENTUS' : 'BAYERN'} ca="#e8ecf6" cb={j ? '#2a2d38' : '#dc052d'} s={[j ? 4 : 6, 3]} s0={0.92} inkA="#1b2a6b" label={j ? '2018 · QUARTER-FINAL' : '2017 · QUARTER-FINAL'} />
				{cnt > 0 && <g transform={`translate(${j ? 262 : 1658},905) scale(${0.86 + 0.3 * Math.exp(-((T - s0) % gap) * 9)})`}><Txt x={0} y={0} s={250} fill="#ffd23f">{cnt}</Txt><Txt x={0} y={74} s={54}>{`OF REAL'S ${j ? 4 : 6}`}</Txt></g>}
			</g>
		);
	}
	if (T < t6) {
		const tB = tV - 9 + 9;
		const tJ = tV2;
		const tEa = w(35, 'him') - 0.35;
		const fallT = [w(35, 'quarter-finals') - 0.2, w(35, 'Three') - 0.1, w(35, 'running') - 0.25];
		const c = camAt([{t: A, x: 960, y: 520, z: 1.02}, {t: t4, x: 960, y: 520, z: 1.08, e: 'linear'}, {t: t4 + 0.4, x: 960, y: 560, z: 1, e: 'inOut'}, {t: t6, x: 960, y: 560, z: 1.05, e: 'linear'}], T);
		const sh = shake(T, fallT.map((t) => [t + 0.42, 20] as [number, number]));
		return (
			<g transform={`translate(${960 + sh},${540 + sh}) scale(${c.z}) translate(${-c.x},${-c.y})`}>
				<Gallery T={T} x={960} c="#3a3f63" /><rect x={186} y={50} width={1600} height={1300} rx={14} fill="#000" opacity={0.4} /><rect x={160} y={30} width={1600} height={1300} rx={14} fill="url(#pWood)" stroke={INK} strokeWidth={9} /><rect x={160} y={30} width={1600} height={1300} rx={14} fill="url(#pGrain)" /><rect x={210} y={80} width={1500} height={1240} fill="url(#pDark)" /><path d="M210,1320 V80 H1710" stroke="#000" strokeWidth={26} opacity={0.35} fill="none" />{[510, 960, 1410].map((x) => <g key={x}><path d={`M${x - 40},176 L${x - 190},492 H${x + 190} L${x + 40},176Z`} fill="url(#pCone)" /><ellipse cx={x} cy={488} rx={170} ry={16} fill="#ffe9ae" opacity={0.35} /><rect x={x - 46} y={168} width={92} height={13} rx={6} fill="#fff6d8" /></g>)}
				
				<rect x={190} y={492} width={1540} height={40} fill="url(#pWood)" stroke={INK} strokeWidth={7} /><rect x={194} y={495} width={1532} height={7} fill="#e0a868" opacity={0.7} />
				<rect x={500} y={88} width={920} height={66} rx={8} fill="#140a06" stroke="url(#pGold)" strokeWidth={5} /><Txt x={960} y={140} s={50} fill="#fff" sw={10}>REAL MADRID · CHAMPIONS LEAGUES</Txt>
				{['2016', '2017', '2018'].map((y, i) => {
					const x = 510 + i * 450;
					const in0 = i === 0 ? A - 1 : A + 0.5 + i * 0.35;
					const d = i === 0 ? 0 : Math.max(0, T - fallT[i]);
					const tip = Math.min(1, d / 0.25);
					return <g key={y}><g transform={`translate(${x + tip * 40},${490 + (d > 0.2 ? (d - 0.2) ** 2 * 3600 : 0)}) rotate(${tip * 28 + Math.max(0, d - 0.2) * 260}) scale(${pop(T, in0) * 1.5})`} opacity={i === 0 ? 0.42 : 1}><Trophy color="#dfe6f0" /></g><rect x={x - 90} y={498} width={180} height={56} rx={8} fill="url(#pGold)" stroke={INK} strokeWidth={6} /><Txt x={x} y={542} s={46} sw={0} fill={INK}>{y}</Txt>{(d > 0.3 || (i === 0 && T > fallT[0])) && <path d={`M${x - 70},330 L${x + 70},460 M${x + 70},330 L${x - 70},460`} stroke="#ff3b2f" strokeWidth={24} strokeLinecap="round" />}</g>;
				})}
				{T > tB && <g transform={`scale(1)`}><Score T={T} x={610} y={700} a="REAL" b="BAYERN" ca="#e8ecf6" cb="#dc052d" s={[6, 3]} to={[1, 3]} t0={tEa} s0={0.8} inkA="#1b2a6b" k={pop(T, tB)} label="2017 · QUARTER-FINAL" /></g>}
				{T > tJ && <Score T={T} x={1330} y={700} a="REAL" b="JUVENTUS" ca="#e8ecf6" cb="#2a2d38" s={[4, 3]} to={[1, 3]} t0={tEa + 0.35} s0={0.8} inkA="#1b2a6b" k={pop(T, tJ)} label="2018 · QUARTER-FINAL" />}
				{[[610, w(34, 'five') - 0.1, 5, tEa], [1330, w(34, 'three') - 0.1, 3, tEa + 0.35]].map(([x, t0, n, te], i) => T > t0 && T > t5 && T < te + 0.3 && <g key={i} transform={`translate(${x},850) scale(${0.85*pop(T, t0)})`} opacity={T > te ? 1 - (T - te) / 0.3 : 1}>{new Array(n).fill(0).map((_, j) => <g key={j} transform={`translate(${(j - (n - 1) / 2) * 70 - 0},0)`}><Ball r={27} rot={j * 40} /></g>)}<g transform={`translate(${-(n / 2) * 70 - 90},0)`}><circle r={42} fill="#fff" stroke={INK} strokeWidth={8} /><Txt x={0} y={20} s={56} sw={0} fill="#1b2a6b">7</Txt></g></g>)}
			</g>
		);
	}
	if (T < t7) {
		const tL = w(36, 'loses') - 0.05;
		const d = seg(T, tL, tL + 0.55, 'in');
		return (
			<g>
				<Rays T={T} c="#1b2a6b" x={960} y={640} spin={8} />
				{T < tL ? <Lift T={T} t0={t6 - 1} k="CL" light={LIGHT} a={{who: 'modric', kit: 'real', number: 10, x: 960, y: 1190, scale: 1.3}} /> : <>
					<Actor a={{who: 'modric', kit: 'real', number: 10, x: 960, y: 1190, scale: 1.3, acts: [{t: 0, pose: 'lift', expr: 'joy'}, {t: tL, pose: 'handsOnHead', expr: 'shock', look: [0.6, -0.8]}, {t: tL + 1.1, pose: 'shrug', expr: 'sad'}, {t: tL + 2.1, pose: 'facepalm', expr: 'dread'}]}} t={T} light={LIGHT} />
					<g transform={`translate(${960 + d * 800},${450 - d * 1000}) rotate(${d * 90}) scale(3)`}><Icon k="CL" /></g>
				</>}
				{T > w(36, 'best') - 0.2 && <g transform={`translate(1480,560) scale(${pop(T, w(36, 'best') - 0.2)})`}><Icon k="BALL" s={3} /><Txt x={0} y={90} s={84} fill="#ffd23f">2018</Txt><g transform={`translate(110,-190) scale(${pop(T, w(36, 'world') - 0.1)})`}><Txt x={0} y={0} s={200} fill="#ff5a4e">?</Txt></g></g>}
			</g>
		);
	}
	// the 2018 final: a silhouette from the spot
	const tK = w(37, 'scored') - 0.05;
	const tB = w(37, 'giving') - 0.1;
	const f = clamp((T - tK) / 0.3);
	const sh = shake(T, [[tK + 0.3, 24], [tB + 0.6, 16]]);
	if (T < tB)
		return (
			<g>
				<GoalShot T={T} t0={tK} from={tK - 0.8} wait="hips" pace={330} who="griezmann" kit="france2018" number={7} silhouette={SIL} light={LIGHT} at={[-0.84, 0.16]} keeper={{who: 'wolfkeeper', kit: 'gkGreen'}} after={[{t: tK + 0.8, pose: 'armsUp', expr: 'joy'}]} colors={['#22347a', '#ffffff', '#d0202c', '#ffffff']} bg="#27457f" grass="#4aa646" board="#8fb4ff" standY={225} pitchY={600} gy={716} />
				<Throne T={T} rows={ROWS} />
				<g transform={`translate(1470,150) scale(${pop(T, w(37, 'World') - 0.2)})`}><rect x={-390} y={-76} width={780} height={120} rx={24} fill="#0b1022" stroke="#ffd23f" strokeWidth={9} /><Txt x={0} y={10} s={66} sw={0} fill="#ffd23f">WORLD CUP FINAL 2018</Txt></g>
				<g transform={`translate(1470,270) scale(${pop(T, w(37, 'World'))})`}><Txt x={0} y={0} s={48} fill="#7bed9f">THIS ONE REALLY HAPPENED</Txt></g>
			</g>
		);
	const g = seg(T, tB + 0.2, tB + 0.65, 'inOut');
	return (
		<g transform={`translate(${sh},${sh})`}>
			<Rays T={T} c="#191344" x={960} y={640} spin={10} />
			<Actor a={{who: 'modric', kit: 'real', number: 10, x: 470, y: 1110, scale: 1.1, acts: [{t: 0, pose: 'presenting', expr: 'sad'}, {t: tB + 0.5, pose: 'shrug', expr: 'worried'}]}} t={T} light={LIGHT} />
			{g < 1 ? <Man T={T} x={1420} y={1190} s={1.24} pose={g > 0.5 ? 'armsUp' : 'idle'} /> : <Lift T={T} t0={tB + 0.4} k="BALL" a={{who: 'griezmann', kit: 'suit', x: 1420, y: 1190, scale: 1.24, silhouette: SIL}} />}
			{g < 1 && <g transform={`translate(${lerp(640, 1420, g)},${lerp(560, 400, g) - Math.sin(g * 3.14) * 240}) rotate(${g * 360})`}><Icon k="BALL" s={2.85} /></g>}
			<OurCall T={T} t0={tB + 0.65} x={960} y={720} s={1.05} />
			<Throne T={T} rows={ROWS} />
		</g>
	);
};

/* ------------------------------------------------ c7: Qatar ------------------------------------------------ */
const FlapRow: React.FC<{T: number; t0: number; x: number; y: number; txt: string; n: number; c?: string}> = ({T, t0, x, y, txt, n, c = '#ffd23f'}) => (
	<g>{new Array(n).fill(0).map((_, i) => {
		const done = T > t0 + 0.25 + i * 0.035;
		const ch = done ? txt[i] ?? ' ' : T > t0 ? 'ABCDEFGHKLMNPRSTUVXZ'[Math.floor(random(`fl${i}${Math.floor(T * 15)}`) * 20)] : ' ';
		return <g key={i} transform={`translate(${x + i * 66},${y})`}><rect x={-30} y={-48} width={60} height={86} rx={8} fill="#15181f" stroke="#000" strokeWidth={5} /><path d="M-30,-5 H30" stroke="#000" strokeWidth={4} /><text y={24} textAnchor="middle" fontFamily={F} fontSize={66} fill={c}>{ch}</text></g>;
	})}</g>
);
export const C7: React.FC<SceneProps> = ({T, W, H}) => {
	const A = L(38);
	const tA = L(39);
	const tN = L(40);
	const tF = L(41);
	if (T < tA)
		return (
			<g>
				<World3D stadium="lusail" time="dusk" crowd={0.8} cam={cam3({type: 'orbit', radius: 190, height: 95, from: -40, to: 25, pace: 'linear'}, T - A, tA - A, {pos: [0, 0, 0], heading: 0})} W={W} H={H} t={T} />
				<g transform={`translate(960,330) scale(${pop(T, w(38, 'Qatar') - 0.1)})`}><Txt x={0} y={0} s={250} fill="#ffd23f">QATAR 2022</Txt></g>
			</g>
		);
	if (T < tN)
		return (
			<g>
				<CrowdW T={T} y={330} colors={['#8fd0ff', '#ffffff', '#ffd23f', '#8fd0ff']} hop={0.6} dim={0.5} bg="#5a1236" /><Pitch y={740} />
				<Actor a={{who: 'emimartinez', kit: 'gkGreen', number: 23, x: 790, y: 935, scale: 0.86, acts: [...mood('joy', 1, tA - 1, tA + 0.6), {t: tA + 0.7, pose: 'handsOnHead', expr: 'shock'}, {t: tA + 1.7, pose: 'protest', expr: 'worried'}]}} t={T} light={NIGHT} />
				{[1180, 1650].map((x, i) => <Actor key={x} a={{who: `extra${i + 3}`, kit: {shirt: '#ffcd00', shorts: '#0b5c3c', socks: '#ffffff', trim: '#0b5c3c', numberColor: '#0b5c3c'}, number: 7 + i, x, y: i ? 1310 : 935, scale: i ? 1.36 : 0.86, moves: stroll(i + 6, x, i ? 1310 : 935, i ? 1.36 : 0.86, tA - 1.2, tA + 5, 90), acts: [...mood('gloom', i + 1, tA - 1, tA + 0.1), {t: tA + 0.25 + i * 0.12, pose: 'shrug', expr: 'shock'}, ...mood('joy', i * 3, tA + 1)]}} t={T} light={NIGHT} />)}
				<Erase id="q1" T={T} t0={tA + 0.2} d={0.5} r={[90, 420, 540, 700]}><Actor a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 350, y: 1300, scale: 1.36, acts: [{t: 0, pose: 'pointSky', expr: 'joy'}]}} t={T} light={NIGHT} /></Erase>
				<Score T={T} x={960} y={160} a="ARGENTINA" b="AUSTRALIA" ca="#4d9fd6" cb="#0b5c3c" s={[2, 1]} to={[1, 1]} t0={tA + 0.55} s0={1} label="LAST 16 · 90 MINUTES" />
				<Stamp T={T} t0={w(39, 'ninety') - 0.2} x={960} y={838} c="#c77a12" s={1.1}>EXTRA TIME</Stamp>
			</g>
		);
	if (T < tF) {
		const tD = w(40, 'Dutch') - 0.25;
		const tH = w(40, 'home') - 0.75;
		if (T < tH)
			return (
				<g>
					<CrowdW T={T} y={330} colors={['#ff7a00', '#8fd0ff', '#ffffff', '#ff7a00']} hop={1.2} dim={0.45} bg="#2a1a4a" /><Pitch y={740} />
					{([['extra6', 1120, 935, 0.86, 19], ['vandijk', 1640, 1320, 1.4, 4]] as const).map(([who, x, y, sc, n], i) => <Actor key={who} a={{who, kit: 'netherlands', number: n, x, y, scale: sc, turn: -0.2, moves: stroll(i + 8, x, y, sc, tN - 1.2, tD + 5, 60), acts: [...mood('tense', i + 1, tN - 1, tD + 0.8), ...mood('joy', i * 3 + 1, tD + 0.9)]}} t={T} light={NIGHT} />)}
					<Actor a={{who: 'emimartinez', kit: 'gkGreen', number: 23, x: 390, y: 1320, scale: 1.4, turn: 0.2, acts: [{t: 0, pose: 'hips', expr: 'worried'}, {t: tN + 0.8, pose: 'nerves', expr: 'worried'}, {t: tD + 0.9, pose: 'handsOnHead', expr: 'shock'}, {t: tD + 1.7, pose: 'sink', expr: 'cry'}]}} t={T} light={NIGHT} />
					{T > tD - 0.3 && <Score T={T} x={960} y={180} a="DUTCH" b="ARGENTINA" ca="#ff7a00" cb="#4d9fd6" s={[2, 2]} to={[2, 1]} t0={tD + 0.35} s0={1.08} k={pop(T, tD - 0.3)} label="QUARTER-FINAL" />}
				</g>
			);
		return (
			<g>
				<Paint /><Sky T={T} horizon={700} mood="dusk" stadium={400} /><rect width={W} height={H} fill="#141a33" opacity={0.62} />{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={i * 384 - 14} y={-20} width={26} height={850} fill="#1b2136" />)}<rect y={420} width={W} height={18} fill="#1b2136" /><rect y={820} width={W} height={270} fill="#232a40" /><rect y={820} width={W} height={7} fill="#7d8cb8" opacity={0.6} />{new Array(12).fill(0).map((_, i) => <path key={i} d={`M960,640 L${-1400 + i * 430},1100`} stroke="#8fa2dc" strokeWidth={4} opacity={0.13} />)}<ellipse cx={960} cy={900} rx={820} ry={70} fill="#ffb27a" opacity={0.14} />
				<rect x={170} y={110} width={1580} height={640} rx={26} fill="#0a0c12" stroke={INK} strokeWidth={16} /><Txt x={520} y={210} s={70} sw={0} fill="#fff">DEPARTURES</Txt><g transform="translate(250,186) scale(0.36) rotate(-20)"><path d="M-90,0 Q0,-34 96,-6 Q104,6 80,12 L-70,14Z M10,2 L-40,74 L-14,74 L44,6Z M-84,0 L-110,-46 L-84,-46 L-54,-4Z" fill="#ffd23f" transform="scale(1.6)" /></g>
				<FlapRow T={T} t0={tH - 0.4} x={250} y={330} txt="ARGENTINA" n={11} c="#8fd0ff" /><FlapRow T={T} t0={tH - 0.2} x={1080} y={330} txt="BOARDING" n={9} c="#ff5a4e" />
				{[['SPAIN', 'GONE'], ['BRAZIL', 'GONE'], ['GERMANY', 'GONE']].map(([a, b], i) => <g key={a} opacity={0.4}><FlapRow T={99} t0={0} x={250} y={450 + i * 112} txt={a} n={11} c="#c9d0de" /><FlapRow T={99} t0={0} x={1080} y={450 + i * 112} txt={b} n={9} c="#c9d0de" /></g>)}
				{(() => {
					const em: ActorSpec = {who: 'emimartinez', kit: 'gkGreen', number: 23, x: 240, y: 945, scale: 0.94, carry: 'l', moves: [{t: tH - 0.4, x: 240}, {t: tF, x: 660, ease: 'linear'}], acts: [{t: 0, pose: 'walk', expr: 'cry', turn: 0}]};
					const x = lerp(240, 660, seg(T, tH - 0.4, tF, 'linear'));
					const hd = actorJoint(em, 'handL', T, 1080, 1920, 1640);
					// the case is towed by the hand: it hangs on the end of the handle and wobbles on its wheels
					return <g><circle cx={x} cy={760} r={420} fill="url(#pLamp)" opacity={0.3} /><path d={`M${x - 118},777 L${hd[0]},${hd[1] + 14}`} stroke="#8b96aa" strokeWidth={9} strokeLinecap="round" /><g transform={`translate(${x - 170},925) rotate(${-7 + Math.sin(T * 11) * 1.2})`}><rect x={-70} y={-170} width={150} height={170} rx={16} fill="#4d9fd6" stroke={INK} strokeWidth={7} /><path d="M-40,-166 V-4 M0,-166 V-4 M42,-166 V-4" stroke="#2c6d9c" strokeWidth={7} /><circle cx={-46} cy={6} r={13} fill="#22242c" /><circle cx={56} cy={6} r={13} fill="#22242c" /></g><Actor a={em} t={T} light={LIGHT} /></g>; })()}
			</g>
		);
	}
	const tC = w(41, 'call') - 0.15;
	const tW = w(41, 'win') - 0.1;
	return (
		<g>
			<CrowdW T={T} y={280} colors={['#22347a', '#ffffff', '#d0202c', '#ffd23f']} hop={T > tW ? 3 : 0.8} since={tW} dim={0.35} bg="#1a2452" /><Pitch y={740} />
			{T > tW && new Array(12).fill(0).map((_, i) => <path key={i} d="M0,0 L-110,-1500 L110,-1500Z" fill="#ffe08a" opacity={0.16} transform={`translate(960,640) rotate(${i * 30 + T * 16})`} />)}
			{[300, 620, 1300, 1620].map((x, i) => <Actor key={x} a={{who: ['extra5', 'extra1', 'extra2', 'extra8'][i], kit: 'france2018', x, y: 935, scale: 0.84, silhouette: {color: '#141a36', rim: '#7f95d8'}, acts: [...mood('tense', i, tF - 1, tW), ...mood('joy', i * 2, tW)]}} t={T} light={NIGHT} />)}
			<Lift T={T} t0={tW} k="WC" s={1.15} a={{who: 'griezmann', kit: 'france2018', x: 960, y: 1290, scale: 1.38, silhouette: SIL}} before={[{t: 0, pose: 'hips', expr: 'calm'}]} />
			{T < tC && <g transform={`translate(1390,190) scale(${pop(T, tF + 0.1)})`}><rect x={-400} y={-80} width={800} height={130} rx={24} fill="#0b1022" stroke="#ffd23f" strokeWidth={9} /><Txt x={0} y={14} s={70} sw={0} fill="#ffd23f">FINAL: NO ARGENTINA</Txt></g>}
			<OurCall T={T} t0={tC} x={1440} y={210} s={1.2} />
			<Throne T={T} rows={ROWS} />
		</g>
	);
};

/* ------------------------------------------------ c8: the reveal ------------------------------------------------ */
const SEAT = 1075;
const Bubble: React.FC<{T: number; t0: number; x: number; y: number; ww: number; tail?: number; children: React.ReactNode; h?: number}> = ({T, t0, x, y, ww, tail = 0, children, h = 150}) => T < t0 ? null : <g transform={`translate(${x},${y}) scale(${pop(T, t0)})`}><path d={`M${tail - 30},${h / 2 - 8} L${tail + (tail > 0 ? 46 : -46)},${h / 2 + 74} L${tail + 40},${h / 2 - 8}Z`} fill="#fff" stroke={INK} strokeWidth={12} strokeLinejoin="round" /><rect x={-ww / 2} y={-h / 2} width={ww} height={h} rx={48} fill="#fff" stroke={INK} strokeWidth={12} /><path d={`M${tail - 24},${h / 2 - 12} H${tail + 34}`} stroke="#fff" strokeWidth={16} />{children}</g>;
export const C8: React.FC<SceneProps> = ({T}) => {
	const A = L(42);
	const tB = L(43);
	const tR = L(44) - 0.02;
	const tM = L(45) - 0.05;
	const tQ = L(46);
	const tY = w(46, 'Yes') - 0.05;
	const tS = L(47);
	const tI = w(47, 'ignorance') - 0.1;
	const tEnd = L(48);
	const lands: ['WC' | 'EURO' | 'CL' | 'BALL', number, number][] = [['WC', w(42, 'World') - 0.1, 390], ['WC', w(42, 'Cups') - 0.1, 510], ['EURO', w(42, 'Euro') - 0.1, 640], ['CL', w(42, 'Champions') - 0.1, 790], ['BALL', w(42, 'golden') - 0.15, 1130], ['BALL', w(42, 'balls') - 0.05, 1245]];
	const c = camAt([{t: A, x: 960, y: 580, z: 1.05}, {t: tB, x: 960, y: 570, z: 1.15, e: 'linear'}, {t: tR, x: 960, y: 560, z: 1.55, e: 'in'}, {t: tR + 0.2, x: 960, y: 520, z: 2.15, e: 'out'}, {t: tR + 1.35, x: 960, y: 525, z: 2.3, e: 'linear'}, {t: tR + 1.8, x: 960, y: 560, z: 1.12, e: 'inOut'}, {t: tM, x: 960, y: 560, z: 1.22, e: 'linear'}, {t: tM + 0.4, x: 1160, y: 560, z: 1.12, e: 'inOut'}, {t: tS - 0.06, x: 1160, y: 560, z: 1.16, e: 'linear'}, {t: tS - 0.05, x: 960, y: 550, z: 1.04}, {t: tS + 0.35, x: 1150, y: 550, z: 1.12, e: 'inOut'}, {t: tEnd - 0.05, x: 1150, y: 550, z: 1.18, e: 'linear'}, {t: tEnd + 0.7, x: 960, y: 540, z: 1.0, e: 'inOut'}, {t: tEnd + 5, x: 960, y: 540, z: 1.06, e: 'linear'}], T);
	const sh = shake(T, [...lands.map((l) => [l[1] + 0.12, 9] as [number, number]), [tR, 38]]);
	const rev = T >= tR;
	if (T > tQ - 0.05 && T < tS - 0.05) {
		const fl = [tQ + 0.3, tQ + 1.1, w(46, 'Messi'), tY + 0.1, tY + 0.5];
		const z = camAt([{t: tQ, x: 0, y: 0, z: 1}, {t: tY - 0.1, x: 0, y: 0, z: 1.1, e: 'linear'}, {t: tY + 0.2, x: 0, y: 0, z: 1.32, e: 'out'}, {t: tS, x: 0, y: 0, z: 1.36, e: 'linear'}], T).z;
		return (
			<g>
				<g transform={`translate(960,520) scale(${z}) translate(-960,-520)`}>
					<Paint /><rect x={-300} y={-200} width={2520} height={1500} fill="#1b3a86" />
					{new Array(40).fill(0).map((_, i) => <g key={i} transform={`translate(${(i % 8) * 280 + (Math.floor(i / 8) % 2) * 140 - 60},${Math.floor(i / 8) * 170 + 40})`} opacity={0.4}>{i % 2 ? <Ball r={34} /> : <Txt x={0} y={18} s={52} sw={0} fill="#8fb0ff">SEPT 2018</Txt>}</g>)}
					<circle cx={960} cy={420} r={900} fill="url(#pLamp)" opacity={0.34} /><rect x={-300} y={-200} width={2520} height={1500} fill="url(#pVig)" />
					<Actor a={{who: 'griezmann', kit: 'atletico2016', number: 7, x: 960, y: 1130, scale: 1.35, acts: [{t: 0, pose: 'crossed', expr: 'calm', look: [-0.5, 0]}, {t: w(46, 'asked') + 0.2, pose: 'idle', expr: 'calm', look: [-0.7, 0]}, {t: w(46, 'table') - 0.1, pose: 'thinking', expr: 'thinking', look: [-0.6, -0.4]}, {t: tY, pose: 'thumbsUp', expr: 'grin', look: [0, 0]}]}} t={T} light={LIGHT} />
					<rect x={-300} y={820} width={2520} height={500} fill="#0d1d47" stroke={INK} strokeWidth={7} /><rect x={-300} y={823} width={2520} height={20} fill="#4a6fd0" opacity={0.6} /><rect x={-300} y={900} width={2520} height={5} fill="#4a6fd0" opacity={0.5} />
					{[-300, -190, -90, 90, 200, 310].map((dx, i) => <g key={dx} transform={`translate(${960 + dx},${826}) rotate(${dx * 0.07})`}><rect x={-7} y={-100} width={14} height={110} fill="#2b2f3a" stroke={INK} strokeWidth={5} /><rect x={-24} y={-168} width={48} height={78} rx={22} fill={['#d3202f', '#2f7dff', '#1f9d55', '#ffb020', '#8a4dff', '#e8ecf6'][i]} stroke={INK} strokeWidth={8} /></g>)}
				</g>
				{[['journalist', 190, 1], ['extra2', 1740, -1]].map(([who, x, f]) => <Actor key={who as string} a={{who: who as string, kit: 'suitGrey', x: x as number, y: 1330, scale: 1.2, facing: f as 1, silhouette: {color: '#0a1024', rim: '#5a78c8'}, acts: [{t: 0, pose: 'presenting', expr: 'neutral'}]}} t={T} light={NIGHT} />)}
				<Bubble T={T} t0={w(46, 'asked') - 0.1} x={520} y={200} ww={800} tail={-200}><Txt x={0} y={-10} s={56} sw={0} fill={INK}>SAME TABLE AS</Txt><Txt x={0} y={50} s={56} sw={0} fill={INK}>MESSI AND RONALDO?</Txt></Bubble>
				<Bubble T={T} t0={tY} x={1420} y={260} ww={560} tail={-170} h={140}><Txt x={0} y={26} s={78} sw={0} fill="#1f6fd1">I THINK SO.</Txt></Bubble>
				{fl.map((t0) => inside(T, t0, t0 + 0.14) && <rect key={t0} width={1920} height={1080} fill="#fff" opacity={0.75 * (1 - (T - t0) / 0.14)} />)}
			</g>
		);
	}
	return (
		<g>
		<g transform={`translate(${960 + sh},${540 + sh * 0.6}) scale(${c.z}) translate(${-c.x},${-c.y})`}>
			<Dining T={T} dark={rev ? 0 : 0} front={<>
				<Plate x={960} />
				{lands.map(([k, t0, x], i) => T > t0 && <g key={i} transform={`translate(${x},${lerp(300, 832, seg(T, t0, t0 + 0.14, 'in'))}) scale(1.55)`}><Icon k={k} /></g>)}
				{!rev && <rect x={-300} y={-200} width={2520} height={1480} fill="#05070f" opacity={0.45 + 0.25 * seg(T, tB, tR)} />}
				{!rev && lands.map(([k, t0, x], i) => T > t0 && <g key={i} transform={`translate(${x},${lerp(300, 832, seg(T, t0, t0 + 0.14, 'in'))}) scale(1.55)`}><Icon k={k} /></g>)}
			</>}>
				{!rev ? <Man T={T} x={960} y={SEAT} s={1.18} pose="crossed" /> : <>
					{T < tM && new Array(16).fill(0).map((_, i) => <path key={i} d="M0,0 L-60,-1500 L60,-1500Z" fill="#ffe08a" opacity={0.4} transform={`translate(960,600) rotate(${i * 22.5 + T * 26})`} />)}
					<Actor a={{who: 'griezmann', kit: 'suit', x: 960, y: SEAT, scale: 1.18, acts: [{t: 0, pose: 'crossed', expr: 'smug'}, {t: tR, pose: 'armsOut', expr: 'grin'}, {t: tM + 0.1, pose: 'crossed', expr: 'smug', look: [0.8, 0]}, {t: tQ, pose: 'thinking', expr: 'thinking', look: [-0.8, 0]}, {t: tY, pose: 'thumbsUp', expr: 'grin', look: [-0.4, 0]}, {t: tS, pose: 'idle', expr: 'worried', look: [0.8, 0]}, {t: tEnd + 0.2, pose: 'crossed', expr: 'calm', look: [0, 0]}, {t: w(48, 'chairs') - 0.2, pose: 'crossed', expr: 'grin', look: [0, 0]}]}} t={T} light={LIGHT} />
				</>}
				{inside(T, tM, tQ + 0.15) && <g><Actor a={{who: 'mbappe', kit: 'suitNavy', x: 2080, y: SEAT - 74, scale: 1.18, moves: [{t: tM, x: 2080, y: SEAT - 74, scale: 1.18}, {t: tM + 0.72, x: 1450, y: SEAT - 74, scale: 1.18, ease: 'linear'}, {t: tM + 0.95, x: 1450, y: SEAT, scale: 1.18, ease: 'inOut'}], acts: [{t: 0, pose: 'presenting', expr: 'grin'}, {t: w(45, 'But'), pose: 'crossed', expr: 'confused', look: [-0.8, 0.2]}, {t: w(45, 'no') - 0.1, pose: 'shrug', expr: 'sad'}]}} t={T} light={LIGHT} /></g>}
				{inside(T, tS - 0.05, tEnd + 1) && <g><Actor a={{who: 'ramos', kit: 'suit', x: 1450, y: SEAT, scale: 1.18, turn: -0.3, moves: [{t: tEnd - 0.3, x: 1450, y: SEAT, scale: 1.18}, {t: tEnd - 0.05, x: 1450, y: SEAT - 74, scale: 1.18, ease: 'inOut'}, {t: tEnd + 0.85, x: 2140, y: SEAT - 74, scale: 1.18, ease: 'in'}], acts: [{t: 0, pose: 'laugh', expr: 'laugh', look: [-0.8, 0]}, {t: tI, pose: 'point', expr: 'smug', look: [-0.8, 0]}, {t: tI + 1.2, pose: 'laugh', expr: 'laugh'}], facing: -1}} t={T} light={LIGHT} /></g>}
			</Dining>
			{inside(T, tR, tM) && <g transform={`translate(960,${lerp(372, 330, seg(T, tR + 1.35, tR + 1.8))}) scale(${lerp(2, 1, seg(T, tR, tR + 0.14, 'in')) / c.z})`}><Txt x={0} y={0} s={210} fill="#ffd23f">GRIEZMANN</Txt></g>}
			{inside(T, tM + 0.3, tQ - 0.05) && <g transform="translate(1400,300)"><g transform={`translate(-100,60) scale(${pop(T, w(45, 'two') - 0.1) * 1.9})`}><Icon k="WC" /></g><g transform={`translate(0,60) scale(${pop(T, w(45, 'two')) * 1.9})`}><Icon k="WC" /></g>{T > w(45, 'no') - 0.15 && <g transform={`translate(120,60) scale(${pop(T, w(45, 'no') - 0.15) * 1.9})`}><Icon k="BALL" /><path d="M-32,-78 L32,-6 M32,-78 L-32,-6" stroke="#ff3b2f" strokeWidth={13} strokeLinecap="round" /></g>}</g>}
			{inside(T, tI, tEnd) && <Bubble T={T} t0={tI} x={1290} y={215} ww={820} tail={90}><Txt x={0} y={22} s={60} sw={0} fill="#c21c2b">IGNORANCE IS VERY BOLD</Txt></Bubble>}
			{inside(T, tR, tR + 0.25) && <rect x={-300} y={-300} width={2600} height={1700} fill="#fff" opacity={0.9 * (1 - (T - tR) / 0.25)} />}
			{T > w(48, 'chairs') - 0.2 && [480, 1440].map((x) => <g key={x} opacity={seg(T, w(48, 'chairs') - 0.2, w(48, 'chairs') + 0.2)}><rect x={x - 128} y={372} width={256} height={410} rx={52} fill="none" stroke="#ffd23f" strokeWidth={12} strokeDasharray="34 20" strokeDashoffset={-T * 60} /></g>)}
		</g>
		{inside(T, tR, tM) && <><defs><linearGradient id="c8b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#14040c" stopOpacity="0" /><stop offset="0.55" stopColor="#14040c" stopOpacity="0.88" /><stop offset="1" stopColor="#14040c" stopOpacity="0.95" /></linearGradient></defs><rect x={-10} y={850} width={1940} height={240} fill="url(#c8b)" /></>}
		</g>
	);
};

/* ------------------------------------------------ c9: the wall ------------------------------------------------ */
const POSTERS: [number, number, number, string, string][] = [[330, 210, -4, 'armsOut', 'real'], [610, 180, 3, 'kick', 'united'], [880, 220, -2, 'pointSky', 'portugal'], [470, 470, 4, 'run', 'real'], [760, 490, -3, 'fistPump', 'united'], [1040, 470, 3, 'hips', 'portugal']];
export const C9: React.FC<SceneProps> = ({T}) => {
	const A = L(49);
	const tW = L(50);
	const tD = L(51) + 0.05;
	const tM = L(52);
	const tN = w(52, 'never') - 0.1;
	const tAsk = L(53);
	const c = camAt([{t: A, x: 1180, y: 640, z: 1.5}, {t: tW, x: 1160, y: 630, z: 1.42, e: 'linear'}, {t: tW + 1.3, x: 860, y: 520, z: 1.0, e: 'inOut'}, {t: tD, x: 860, y: 510, z: 1.05, e: 'linear'}, {t: tM, x: 760, y: 440, z: 1.2, e: 'inOut'}, {t: tN, x: 900, y: 560, z: 1.02, e: 'inOut'}, {t: tAsk - 0.05, x: 940, y: 580, z: 1.06, e: 'linear'}, {t: tAsk + 0.5, x: 720, y: 430, z: 1.16, e: 'inOut'}, {t: END, x: 720, y: 430, z: 1.24, e: 'linear'}], T);
	const dusk = seg(T, tD, tN + 1) * (1 - 0.9 * seg(T, tAsk - 0.1, tAsk + 0.4));
	const gone = seg(T, tN, tN + 0.9);
	return (
		<g transform={`translate(960,540) scale(${c.z}) translate(${-c.x},${-c.y})`}>
			<Paint />
			<defs>
				<linearGradient id="bdW" x1="0" y1="0" x2="1" y2="0.4"><stop offset="0" stopColor="#3f679c" /><stop offset="0.6" stopColor="#6f98c8" /><stop offset="1" stopColor="#a5bfd8" /></linearGradient>
				<pattern id="bdP" width="140" height="140" patternUnits="userSpaceOnUse"><rect width="70" height="140" fill="#fff" opacity="0.05" /><path d="M105,40 l5,11 12,1 -9,8 3,12 -11,-6 -11,6 3,-12 -9,-8 12,-1Z M35,110 l4,8 9,1 -7,6 2,9 -8,-5 -8,5 2,-9 -7,-6 9,-1Z" fill="#fff" opacity="0.13" /></pattern>
				<linearGradient id="bdS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7d5fb0" /><stop offset="0.45" stopColor="#ff9d6b" /><stop offset="1" stopColor="#ffe3a0" /></linearGradient>
				<linearGradient id="bdR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9b0" stopOpacity="0.55" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" /></linearGradient>
			</defs>
			<rect x={-400} y={-300} width={2700} height={1600} fill="url(#bdW)" /><rect x={-400} y={-300} width={2700} height={1600} fill="url(#bdP)" />
			<rect x={-400} y={820} width={2700} height={46} fill="#e9eef6" stroke="#5f7390" strokeWidth={5} />
			<rect x={-400} y={862} width={2700} height={500} fill="#a8703a" /><rect x={-400} y={862} width={2700} height={500} fill="url(#pGrain)" />{[0, 1, 2, 3].map((i) => <path key={i} d={`M-400,${905 + i * i * 14 + i * 36} H2300`} stroke="#6d4320" strokeWidth={5} opacity={0.7} />)}{new Array(12).fill(0).map((_, i) => <path key={i} d={`M${-300 + i * 230},${i % 2 ? 905 : 955} v${i % 2 ? 50 : 64}`} stroke="#6d4320" strokeWidth={5} opacity={0.7} />)}
			<ellipse cx={1230} cy={990} rx={430} ry={62} fill="#c8374a" stroke="#6d1424" strokeWidth={6} /><ellipse cx={1230} cy={988} rx={350} ry={46} fill="none" stroke="#ffd9a8" strokeWidth={7} strokeDasharray="22 14" opacity={0.8} />
			{/* shelf with his own first cups */}
			<g transform="translate(44,330)"><rect x={-130} y={0} width={260} height={18} rx={4} fill="url(#pWood)" stroke={INK} strokeWidth={5} /><g transform="translate(-66,-2) scale(0.5)"><Trophy color="#ffc531" /></g><g transform="translate(6,-26)"><Ball r={26} rot={30} /></g>{[0, 1, 2].map((i) => <rect key={i} x={48 + i * 22} y={-74 + i * 6} width={20} height={74 - i * 6} rx={2} fill={['#d3202f', '#f0b429', '#2f9d62'][i]} stroke={INK} strokeWidth={4} />)}</g>
			{/* window */}
			<g transform="translate(1540,330)"><rect x={-170} y={-190} width={340} height={380} fill="url(#bdS)" /><circle cx={60} cy={60} r={62} fill="#fff3c4" opacity={1 - dusk} /><rect x={-170} y={-190} width={340} height={380} fill="#101a3c" opacity={dusk * 0.88} />{dusk > 0.4 && new Array(16).fill(0).map((_, i) => <circle key={i} cx={-155 + random(`bs${i}`) * 310} cy={-175 + random(`bt${i}`) * 210} r={2 + 2 * random(`bu${i}`)} fill="#fff" opacity={(dusk - 0.4) * (0.9 + 0.5 * Math.sin(T * 3 + i))} />)}<path d="M-170,190 V80 h70 v-60 h80 v90 h60 v-50 h90 v60 h40 V190Z" fill="#27325a" />{[[-85, 40], [-60, 40], [-85, 70], [-60, 100], [60, 80], [90, 80], [60, 110], [-140, 110]].map(([a, b], i) => <rect key={i} x={a} y={b} width={13} height={16} fill="#ffd98c" opacity={0.25 + 0.7 * dusk} />)}<path d="M0,-190 V190 M-170,0 H170" stroke="#f4efe2" strokeWidth={14} /><rect x={-170} y={-190} width={340} height={380} fill="none" stroke={INK} strokeWidth={32} /><rect x={-170} y={-190} width={340} height={380} fill="none" stroke="#f4efe2" strokeWidth={22} /><rect x={-205} y={194} width={410} height={24} rx={5} fill="#f4efe2" stroke={INK} strokeWidth={5} />{[-1, 1].map((q) => <g key={q} transform={`scale(${q},1)`}><path d="M150,-230 Q200,0 170,226 H280 V-230Z" fill="#d3483f" stroke={INK} strokeWidth={6} /><path d="M190,-225 Q222,0 200,222 M234,-225 Q250,0 240,222" stroke="#8f2622" strokeWidth={8} fill="none" opacity={0.65} /></g>)}<rect x={-300} y={-246} width={600} height={20} rx={10} fill="url(#pWood)" stroke={INK} strokeWidth={5} /></g>
			<path d="M1380,160 L1700,160 L1180,1200 L380,1200Z" fill="url(#bdR)" opacity={0.75 * (1 - dusk)} />
			<rect x={-400} y={-300} width={2700} height={1600} fill="#141d3e" opacity={0.62 * dusk} />
			{/* the posters, and the pale marks they leave */}
			{POSTERS.map(([x, y, r, pose, kit], i) => {
				const t0 = tD + 0.15 + i * 0.22;
				const d = Math.max(0, T - t0);
				return (
					<g key={i}>
						{d > 0 && <rect x={x - 118} y={y - 140} width={236} height={280} fill="#fff" opacity={0.10} transform={`rotate(${r} ${x} ${y})`} />}
						{d < 1.6 && <g transform={`translate(${x + Math.sin(d * 5) * 70 * d},${y + d * d * 420}) rotate(${r + Math.sin(d * 4 + i) * 34 * Math.min(1, d * 2)}) scale(1,${d > 0 ? 1 - 0.35 * Math.abs(Math.sin(d * 6)) : 1})`}>
							<rect x={-120} y={-142} width={240} height={284} fill={['#e8ecf6', '#c8102e', '#0f6b3c'][i % 3]} stroke={INK} strokeWidth={9} /><clipPath id={`po${i}`}><rect x={-112} y={-134} width={224} height={268} /></clipPath>
							<g clipPath={`url(#po${i})`}><Actor a={{who: i % 3 === 1 ? 'ronaldo@2003' : 'ronaldo@2009', kit, number: 7, x: 0, y: 190, scale: 0.46, acts: [{t: 0, pose: pose as 'run', expr: i % 2 ? 'shout' : 'smug'}]}} t={0.3} light={LIGHT} /></g>
							{[-1, 1].map((q) => <rect key={q} x={q * 96 - 22} y={-152} width={44} height={20} fill="#ffe9a8" opacity={0.85} transform={`rotate(${q * 30} ${q * 96} -142)`} />)}
						</g>}
					</g>
				);
			})}
			{T > w(51, 'what') && T < tN && <g transform={`translate(690,350) scale(${pop(T, w(51, 'what'))})`} opacity={1 - seg(T, tM, tM + 0.4)}><Txt x={0} y={60} s={260} fill="#fff" op={0.9}>?</Txt></g>}
			{T > tAsk && <g transform={`translate(690,${330}) scale(${pop(T, tAsk + 0.05)})`}><Txt x={0} y={-60} s={110} fill="#ffd23f">WHO'S YOUR GOAT?</Txt><rect x={-420} y={10} width={840} height={150} rx={40} fill="#fff" stroke={INK} strokeWidth={13} /><text x={-370} y={112} fontFamily="Arial" fontWeight={700} fontSize={56} fill="#6a7184">{'Add a comment…'.slice(0, Math.max(0, Math.floor((T - tAsk - 0.3) * 14)))}</text><g transform={`scale(${1 + 0.06 * Math.max(0, Math.sin(T * 5))})`}><rect x={250} y={36} width={140} height={98} rx={24} fill="#2f7dff" /><path d="M292,58 L352,86 L292,114Z" fill="#fff" /></g></g>}
			{/* bed, the boy, the ball */}
			<g transform="translate(560,850)"><ellipse cx={40} cy={74} rx={520} ry={30} fill="#1d0d06" opacity={0.45} /><rect x={-430} y={-190} width={44} height={256} rx={12} fill="url(#pWood)" stroke={INK} strokeWidth={7} /><circle cx={-408} cy={-196} r={22} fill="url(#pWood)" stroke={INK} strokeWidth={6} /><rect x={478} y={-130} width={40} height={196} rx={12} fill="url(#pWood)" stroke={INK} strokeWidth={7} /><rect x={-400} y={10} width={890} height={36} fill="url(#pWood)" stroke={INK} strokeWidth={6} /><rect x={-400} y={-86} width={890} height={108} rx={24} fill="#f4efe2" stroke={INK} strokeWidth={7} /><path d="M-190,-96 H470 Q492,-94 492,-66 V32 Q400,46 300,30 T90,34 T-110,30 L-196,36Z" fill="#22347a" stroke={INK} strokeWidth={7} /><path d="M-190,-96 H-110 V32 L-196,36Z" fill="#e8ecf6" stroke={INK} strokeWidth={6} />{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${-40 + i * 110},-88 Q${-10 + i * 110},-30 ${-50 + i * 112},28`} stroke="#101d4d" strokeWidth={7} fill="none" opacity={0.7} />)}{[60, 280].map((x) => <path key={x} d={`M${x},-52 l8,17 19,2 -14,13 4,19 -17,-10 -17,10 4,-19 -14,-13 19,-2Z`} fill="#ffd23f" opacity={0.85} />)}<path d="M-376,-96 Q-380,-150 -330,-146 H-240 Q-196,-150 -200,-100 Q-198,-62 -240,-66 H-334 Q-376,-60 -376,-96Z" fill="#fff" stroke={INK} strokeWidth={6} /><path d="M-350,-84 Q-290,-68 -226,-84" stroke="#b9c5d9" strokeWidth={6} fill="none" /></g>
			<g opacity={1 - gone} transform={`translate(${gone * 40},0)`}><Actor a={{who: 'mbappe@2017', kit: 'hoodie', x: 1200, y: 965, scale: 0.68, acts: [{t: 0, pose: 'idle', expr: 'happy', look: [-0.9, -0.6], turn: -0.5}, {t: tW + 1.2, pose: 'badgeKiss', expr: 'joy', look: [-0.9, -0.6], turn: -0.4}, {t: tW + 2.4, pose: 'pump', expr: 'joy', look: [-0.9, -0.6], turn: -0.4}, {t: tD + 0.25, pose: 'handsOnHead', expr: 'shock', look: [-0.9, -0.5], turn: -0.4}, {t: tD + 1.9, pose: 'shrug', expr: 'sad', look: [-0.9, -0.4], turn: -0.4}, {t: tM, pose: 'slump', expr: 'sad', look: [0, 0.5], turn: 0}]}} t={T} light={LIGHT} /></g>
			<g transform={`translate(${1490 + seg(T, tN, tN + 2.4, 'out') * 120},930)`}><ellipse cy={34} rx={40} ry={9} fill="#000" opacity={0.3} /><Ball r={36} rot={seg(T, tN, tN + 2.4, 'out') * 300} /></g>
			<rect x={-400} y={-300} width={2700} height={1600} fill="#05070f" opacity={0.42 * dusk + 0.58 * seg(T, END - 0.4, END - 0.03)} />
		</g>
	);
};
