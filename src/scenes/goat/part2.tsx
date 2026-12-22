/** Chapters 5-9: the summer of 2016, Madrid's cabinet, Qatar, the reveal at the table, the bedroom wall. */
import React from 'react';
import {random} from 'remotion';
import {World3D} from '../../world/World3D';
import {camAt as cam3} from '../../world/camPaths';
import {camAt, type SceneProps} from '../kit';
import {Actor, Ball, CrowdW, Dining, Erase, F, Goal, END, INK, Icon, L, LIGHT, NIGHT, OurCall, Pitch, Plate, SIL, Score, Throne, Trophy, Txt, clamp, inside, lerp, pop, seg, shake, w, type Haul} from './common';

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
				{[['ramos', 330, 4], ['modric', 640, 19], ['kroos', 1330, 8], ['benzema', 1620, 9]].map(([who, x, n], i) => <Actor key={i} a={{who: who as string, kit: 'real', number: n as number, x: x as number, y: 1060, scale: 0.88, acts: [{t: 0, pose: i % 2 ? 'handsOnHead' : 'slump', expr: 'dread'}]}} t={T + i * 0.3} light={NIGHT} />)}
				<g transform={`translate(${lerp(-500, 985, seg(T, A + 1.6, w(24, 'goals'), 'out'))},0)`}><Actor a={{who: 'ronaldo', kit: 'real', number: 7, x: 0, y: 1090, scale: 1.12, acts: [{t: 0, pose: 'walk', expr: 'determined', turn: 0}, {t: w(24, 'goals'), pose: 'hips', expr: 'furious'}]}} t={T} light={NIGHT} /></g>
				<g transform={`translate(1500,190) scale(${pop(T, A + 0.05) * (T < w(24, 'Madrid') - 0.3 ? 1 : 0)})`}><Txt x={0} y={40} s={230} fill="#ff8fa6">2016</Txt></g>
				{T > w(24, 'Madrid') - 0.3 && <Score T={T} x={1390} y={160} a="REAL" b="WOLFSBURG" ca="#e8ecf6" cb="#4d9a22" s={[0, 2]} s0={0.95} inkA="#1b2a6b" k={pop(T, w(24, 'Madrid') - 0.3)} label="AGGREGATE" />}
				<Throne T={T} rows={ROWS} />
			</g>
		);
	if (T < tE) {
		// three goals, three angles, on the words
		const i = T < ONE[1] - 0.16 ? 0 : T < ONE[2] - 0.16 ? 1 : 2;
		const t0 = ONE[i];
		const pose = ['leapArm', 'kick', 'kick'][i];
		const f = clamp((T - t0 + 0.1) / 0.2);
		const from: [number, number] = [[640, 380], [700, 890], [620, 920]][i] as [number, number];
		const to: [number, number] = [[1190, 560], [1510, 640], [1080, 420]][i] as [number, number];
		const flip = i === 1 ? -1 : 1;
		const n = T > t0 + 0.08 ? i + 1 : i;
		const sh = shake(T, ONE.map((t) => [t + 0.1, 26] as [number, number]));
		return (
			<g>
				<g transform={`translate(${960 + sh},${540 + sh}) scale(${1.05 + (T - t0) * 0.08}) translate(-960,-540)`}>
					<g transform={flip < 0 ? 'translate(1920,0) scale(-1,1)' : undefined}>
						<CrowdW T={T} y={220} colors={['#ffffff', '#f1f1f7', '#d5d9e8', '#6a4ca0']} hop={2.2} dim={0.3} /><Pitch y={600} c={['#3b943d', '#359047', '#41993a'][i]} />
						<Goal x={1300} y={720} w={720} h={360} bulge={f >= 1 ? Math.exp(-(T - t0 - 0.1) * 5) : 0} />
						<Actor a={{who: 'wolfkeeper', kit: 'gkNeon', x: 1290, y: 730, scale: 0.55, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: t0 - 0.05, pose: 'leapReach', expr: 'shock'}]}} t={T} light={NIGHT} />
						<Actor a={{who: 'ronaldo', kit: 'real', number: 7, x: 520, y: i === 0 ? 860 : 1020, scale: 1.12, acts: [{t: 0, pose: 'run', expr: 'determined', turn: 0}, {t: t0 - 0.16, pose: pose as 'kick', expr: 'shout', turn: 0}, ...(i === 2 ? [{t: t0 + 0.4, pose: 'armsOut' as const, expr: 'shout' as const, turn: 0.2}] : [])]}} t={T} light={NIGHT} />
						<g transform={`translate(${lerp(from[0], to[0], f)},${lerp(from[1], to[1], f)}) scale(${lerp(1, 0.6, f)})`}><Ball r={42} rot={T * 900} /></g>
					</g>
				</g>
				<Score T={T} x={960} y={130} a="REAL" b="WOLFSBURG" ca="#e8ecf6" cb="#4d9a22" s={[n, 2]} s0={0.9} inkA="#1b2a6b" label="AGGREGATE" />
				{T > t0 + 0.05 && T < t0 + 0.2 && <rect width={W} height={H} fill="#fff" opacity={0.5 * (1 - (T - t0 - 0.05) / 0.15)} />}
			</g>
		);
	}
	if (T < tF) {
		const tOut = w(26, 'out') - 0.1;
		return (
			<g>
				<CrowdW T={T} y={300} colors={['#ffffff', '#f1f1f7', '#d5d9e8', '#6a4ca0']} hop={0.2} dim={0.6} /><Pitch y={740} />
				<Erase id="rw" T={T} t0={tE} d={0.55} r={[360, 380, 460, 640]}><Actor a={{who: 'ronaldo', kit: 'real', number: 7, x: 590, y: 1080, scale: 1.12, acts: [{t: 0, pose: 'armsOut', expr: 'shout'}]}} t={T} light={NIGHT} /></Erase>
				{T > tE + 0.55 && [['ramos', 380, 4], ['modric', 700, 19]].map(([who, x, n], i) => <Actor key={i} a={{who: who as string, kit: 'real', number: n as number, x: x as number, y: 1070, scale: 0.95, acts: [{t: 0, pose: i ? 'slump' : 'handsOnHead', expr: 'cry'}]}} t={T} light={NIGHT} />)}
				{[['wolfkeeper', 'gkNeon', 1180, 1], ['extra6', 'wolfsburg2016', 1440, 10], ['extra3', 'wolfsburg2016', 1700, 31]].map(([who, k, x, n], i) => <Actor key={who} a={{who: who as string, kit: k as string, number: n as number, x: x as number, y: 1080, scale: 0.98, acts: [{t: 0, pose: 'hips', expr: 'confused'}, {t: tOut, pose: i === 1 ? 'jump' : 'armsUp', expr: 'joy'}]}} t={T + i * 0.2} light={NIGHT} />)}
				<Score T={T} x={960} y={150} a="REAL" b="WOLFSBURG" ca="#e8ecf6" cb="#4d9a22" s={[3, 2]} to={[0, 2]} t0={tE + 0.45} s0={0.95} inkA="#1b2a6b" label="AGGREGATE" />
				<Stamp T={T} t0={tOut} x={540} y={430} c="#d3202f">OUT</Stamp>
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
				<rect width={W} height={H} fill="#22304f" />{new Array(14).fill(0).map((_, i) => <rect key={i} x={i * 150} width={70} height={H} fill="#1c2944" />)}<rect y={960} width={W} height={130} fill="#141d33" />
				<g transform={`translate(1345,520) scale(${0.8 + (T - tF) * 0.01}) rotate(${Math.sin(T * 1.4) * 0.6}) scale(${Math.max(0.03, Math.abs(sx))},1)`}>
					<path d="M-300,-400 L0,-520 L300,-400" stroke="#c98d4e" strokeWidth={9} fill="none" />
					<rect x={-700} y={-400} width={1400} height={800} rx={14} fill="#c9973a" stroke={INK} strokeWidth={14} /><rect x={-650} y={-350} width={1300} height={700} fill={front ? '#9aa3b5' : '#2a3f86'} />
					<clipPath id="c5p"><rect x={-650} y={-350} width={1300} height={700} /></clipPath>
					<g clipPath="url(#c5p)">
						<rect x={-650} y={130} width={1300} height={240} fill={front ? '#6d7686' : '#3b943d'} />
						{front ? <>
							<g opacity={0.85} filter="saturate(0.2)"><Actor a={{who: 'ramos', kit: 'real', number: 4, x: -330, y: 420, scale: 0.95, acts: [{t: 0, pose: 'armsUp', expr: 'joy'}]}} t={T} light={LIGHT} /><g transform="translate(-330,-150) scale(0.95)"><Trophy color="#dfe6f0" /></g></g>
							{T > tM && <g transform={`translate(${lerp(500, 0, seg(T, tM, tM + 0.35, 'out'))},0)`}><Man T={T} x={330} y={420} s={0.95} pose="slump" kit="atletico2016" /></g>}
						</> : <>
							{new Array(20).fill(0).map((_, i) => <rect key={i} x={-9} y={-5} width={18} height={10} fill={['#cb3524', '#fff', '#ffd23f'][i % 3]} transform={`translate(${random(`cp${i}`) * 1300 - 650},${((random(`cq${i}`) * 700 + T * 260) % 700) - 350}) rotate(${T * 200 + i * 30})`} />)}
							<g transform="scale(-1,1)"><Man T={T} x={0} y={520} s={1.08} pose="armsUp" kit="atletico2016" /><g transform="translate(0,-105) scale(1.05)"><Trophy color="#dfe6f0" /></g></g>
						</>}
					</g>
					<g><rect x={-250} y={-440} width={500} height={84} rx={12} fill="#2b1c12" stroke={INK} strokeWidth={9} /><Txt x={0} y={-380} s={52} sw={0} fill="#ffd23f">{front ? 'REAL LIFE' : 'WITHOUT THEM'}</Txt></g>
				</g>
				<OurCall T={T} t0={tC + 0.2} x={790} y={640} s={1.05} />
				<Throne T={T} rows={ROWS} />
			</g>
		);
	}
	if (T < tNo) {
		const tS = w(28, 'saves') - 0.1;
		const tT = w(28, 'Twice') - 0.1;
		const st = T < w(28, 'losing') - 0.2 ? [1, 1] : T < tS ? [2, 1] : T < tT - 0.35 ? [2, 2] : T < tT ? [3, 2] : [3, 3];
		const k2 = T > tT - 0.4;
		const t0 = k2 ? tT : tS;
		const f = clamp((T - t0 + 0.15) / 0.22);
		const sh = shake(T, [[tS + 0.05, 20], [tT + 0.05, 26]]);
		return (
			<g>
				<g transform={`translate(${960 + sh},${540 + sh}) scale(${1.03 + (T - tEu) * 0.008}) translate(-960,-540)`}>
					<CrowdW T={T} y={220} colors={['#cd2a3e', '#1c7a45', '#ffffff', '#b0102a']} hop={1.6} dim={0.3} bg="#35608f" /><Pitch y={600} c="#4aa646" />
					<Goal x={1320} y={720} w={700} h={350} bulge={T > t0 && T < t0 + 1 ? Math.exp(-(T - t0) * 5) : 0} />
					<Actor a={{who: 'ref_grey', kit: 'gkGrey', x: 1320, y: 730, scale: 0.54, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: t0 - 0.1, pose: 'leapReach', expr: 'shock'}]}} t={T} light={LIGHT} />
					{T < tS - 0.5 && [['extra4', 760], ['extra7', 980]].map(([who, x], i) => <Actor key={who} a={{who: who as string, kit: 'hungary2016', number: 7 + i * 3, x: x as number, y: 960, scale: 0.82, acts: [{t: 0, pose: 'armsUp', expr: 'joy'}]}} t={T + i * 0.3} light={LIGHT} />)}
					<Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 520, y: k2 ? 890 : 1020, scale: 1.1, acts: [{t: 0, pose: 'handsOnHead', expr: 'dread'}, {t: tS - 0.75, pose: 'run', expr: 'determined', turn: 0}, {t: tS - 0.2, pose: 'kick', expr: 'determined', turn: 0}, {t: tS + 0.35, pose: 'fistPump', expr: 'shout'}, {t: tT - 0.4, pose: 'leapArm', expr: 'shout', turn: 0}]}} t={T} light={LIGHT} />
					{T > tS - 0.75 && <g transform={`translate(${lerp(k2 ? 640 : 700, k2 ? 1180 : 1500, f)},${lerp(k2 ? 400 : 890, k2 ? 520 : 600, f)}) scale(${lerp(1, 0.6, f)})`}><Ball r={42} rot={T * 900} /></g>}
				</g>
				<Score T={T} x={1010} y={130} a="HUNGARY" b="PORTUGAL" ca="#1c7a45" cb="#b0102a" s={[st[0], st[1]]} s0={0.95} label="EURO 2016 · GROUP F" />
			</g>
		);
	}
	if (T < tWere) {
		const t3 = w(29, 'third') - 0.15;
		const tG = w(29, 'got') - 0.1;
		return (
			<g>
				<rect width={W} height={H} fill="#8cc4ea" /><rect y={820} width={W} height={270} fill="#5d6675" stroke={INK} strokeWidth={9} />{new Array(8).fill(0).map((_, i) => <rect key={i} x={i * 270 + 20} y={940} width={150} height={16} fill="#fff" />)}
				<Erase id="hp" T={T} t0={tNo + 0.05} d={0.45} r={[150, 420, 440, 600]}><Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 370, y: 1040, scale: 0.98, acts: [{t: 0, pose: 'armsOut', expr: 'shout'}]}} t={T} light={LIGHT} /></Erase>
				<Score T={T} x={960} y={140} a="HUNGARY" b="PORTUGAL" ca="#1c7a45" cb="#b0102a" s={[3, 3]} to={[3, 1]} t0={tNo + 0.35} s0={0.95} />
				{T > t3 && <g transform={`translate(1010,440) scale(${pop(T, t3)})`}><rect x={-560} y={-150} width={1120} height={300} rx={30} fill="#0b1022" stroke="#ffd23f" strokeWidth={10} /><Txt x={-290} y={-70} s={54} sw={0} fill="#ffd23f">3RD PLACE NEEDS</Txt><Txt x={-290} y={90} s={150} sw={0}>3 PTS</Txt><path d="M0,-120 V120" stroke="#ffd23f" strokeWidth={8} /><Txt x={290} y={-70} s={54} sw={0} fill="#ff8f8f">PORTUGAL HAVE</Txt><g transform={`translate(290,90) scale(${pop(T, tG)})`}><Txt x={0} y={0} s={150} sw={0} fill="#ff5a4e">2 PTS</Txt></g></g>}
				{T > tNo + 0.5 && <g transform={`translate(${lerp(-700, 470, seg(T, tNo + 0.5, tNo + 1.5, 'out')) + seg(T, tG - 0.2, tWere + 0.5, 'in') * 1500},${815 - seg(T, tG + 0.1, tWere + 0.4, 'in') * 560}) rotate(${-seg(T, tG, tWere) * 16}) scale(0.92)`}><path d="M-420,-30 Q-400,-120 -300,-124 H300 Q420,-116 440,-60 Q430,-14 330,-10 H-360 Q-410,-10 -420,-30Z" fill="#fff" stroke={INK} strokeWidth={13} /><path d="M-400,-80 L-470,-260 H-390 L-290,-120Z" fill="#0f6b3c" stroke={INK} strokeWidth={12} /><path d="M-40,-50 L-180,90 H-80 L120,-46Z" fill="#c9d3e2" stroke={INK} strokeWidth={12} /><rect x={-300} y={-60} width={640} height={22} fill="#c21c2b" />{new Array(8).fill(0).map((_, i) => <circle key={i} cx={-230 + i * 66} cy={-88} r={15} fill="#7fb4e0" stroke={INK} strokeWidth={5} />)}</g>}
			</g>
		);
	}
	if (T < tGot) {
		// two lost finals in grey, side by side; the summer runs again in colour
		const tO = w(31, 'world') - 0.2;
		const tB = w(31, 'ball') - 0.2;
		const col = seg(T, tO, tO + 0.4);
		const tL = w(31, 'lost') - 0.1;
		const pane = (x0: number, id: string, kit: string, bg: string, lab: string, t0: number, tr: React.ReactNode) => (
			<g>
				<clipPath id={id}><rect x={x0} y={0} width={954} height={H} /></clipPath>
				<g clipPath={`url(#${id})`}><rect x={x0} width={960} height={H} fill="#6d7484" /><rect x={x0} width={960} height={H} fill={bg} opacity={col} />{col > 0 && new Array(12).fill(0).map((_, i) => <path key={i} d="M0,0 L-160,-1500 L160,-1500Z" fill="#fff" opacity={0.10 * col} transform={`translate(${x0 + 480},640) rotate(${i * 30 + T * 14})`} />)}<rect x={x0} y={900} width={960} height={200} fill={col > 0.5 ? '#3b943d' : '#4d5462'} />
					{T > t0 && <g transform={`translate(0,${(1 - pop(T, t0, 0.3)) * 400})`}><Actor a={{who: 'griezmann', kit, x: x0 + 480, y: 1090, scale: 1.12, silhouette: {color: SIL.color, rim: col > 0.5 ? '#ffd23f' : '#cfd6e4'}, acts: [{t: 0, pose: 'slump', expr: 'sad'}, {t: tO + 0.1, pose: 'armsUp', expr: 'joy'}]}} t={T} light={NIGHT} /></g>}
					{T > tO + 0.2 && <g transform={`translate(${x0 + 480},440) scale(${pop(T, tO + 0.25)})`}>{tr}</g>}
					{T > t0 && <Txt x={x0 + 480} y={130} s={58} fill={col > 0.5 ? '#ffd23f' : '#e6eaf2'}>{lab}</Txt>}
					{T > t0 + 0.35 && col < 0.5 && <g transform={`translate(${x0 + 480},290) scale(${pop(T, t0 + 0.35)})`}><rect x={-400} y={-74} width={800} height={118} rx={20} fill="#0b1022" stroke="#cfd6e4" strokeWidth={8} /><Txt x={0} y={14} s={66} sw={0}>{x0 ? 'PORTUGAL 1 – 0 ???' : 'REAL 1 – 1 ??? · PENS'}</Txt></g>}
					{T > tL && col < 0.5 && <Stamp T={T} t0={tL + (x0 ? 0.12 : 0)} x={x0 + 480} y={800} c="#d3202f" s={1.35}>LOST</Stamp>}
				</g>
			</g>
		);
		const pz = 1 + 0.07 * seg(T, tWere, tO, 'linear');
		return (
			<g transform={`translate(960,540) scale(${pz}) translate(-960,-540)`}>
				{pane(0, 'pnA', 'atletico2016', '#8a1f2c', 'CHAMPIONS LEAGUE FINAL', tWere - 0.4, <g transform="scale(1.4)"><Trophy color="#dfe6f0" /></g>)}
				{pane(966, 'pnB', 'france2018', '#22347a', 'EURO FINAL', tWere + 0.25, <g transform="translate(0,20) scale(2.9)"><Icon k="EURO" /></g>)}
				<rect x={950} width={20} height={H} fill={INK} />
				<OurCall T={T} t0={tO + 0.35} x={960} y={620} s={1.15} t1={tB} />
				{T > tB && <g transform={`translate(960,${lerp(-200, 640, seg(T, tB, tB + 0.22, 'in'))}) rotate(${(1 - seg(T, tB, tB + 0.3)) * 60})`}><circle r={230} cy={-60} fill="#ffe08a" opacity={0.4} /><g transform="scale(2.2)"><Icon k="BALL" s={1.4} /></g></g>}
			</g>
		);
	}
	const z = 1 + (T - tGot) * 0.1;
	return (
		<g>
			<rect width={W} height={H} fill="#0c1024" /><circle cx={960} cy={560} r={620} fill="#2a3566" opacity={0.7} />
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
		const sh = shake(T, new Array(n).fill(0).map((_, q) => [s0 + q * gap + 0.22, 15] as [number, number]));
		return (
			<g>
				<g transform={`translate(${960 + sh},${540 + sh}) scale(${1.03 + (T - (j ? tV2 : tV)) * 0.03}) translate(-960,-540)`}><g transform={j ? 'translate(1920,0) scale(-1,1)' : undefined}>
					<CrowdW T={T} y={220} colors={j ? ['#ffffff', '#1c1d24', '#ffffff', '#d5d9e8'] : ['#ffffff', '#dc052d', '#f1f1f7', '#d5d9e8']} hop={2} dim={0.32} bg={j ? '#1d2540' : '#3a1022'} /><Pitch y={600} />
					<Goal x={1300} y={720} w={760} h={380} bulge={cnt > 0 ? Math.exp(-((T - s0) % gap) * 5) : 0} />
					<Actor a={{who: j ? 'given' : 'neuer', kit: j ? 'gkYellow' : 'gkGrey', x: 1290, y: 732, scale: 0.58, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: s0, pose: 'leapReach', expr: 'shock'}, {t: s0 + gap * (n - 1) + 0.3, pose: 'slump', expr: 'cry'}]}} t={T} light={NIGHT} />
					<Actor a={{who: 'ronaldo', kit: 'real', number: 7, x: 520, y: 1020, scale: 1.12, acts: [{t: 0, pose: 'run', expr: 'determined', turn: 0}, ...new Array(n).fill(0).map((_, q) => ({t: s0 + q * gap - 0.1, pose: 'kick' as const, expr: 'shout' as const, turn: 0})), {t: s0 + n * gap + 0.05, pose: 'armsOut' as const, expr: 'shout' as const, turn: 0.2}]}} t={T} light={NIGHT} />
					{new Array(n).fill(0).map((_, q) => { const f = clamp((T - s0 - q * gap) / 0.22); if (f <= 0) return null; const tx = 1010 + random(`vx${n}${q}`) * 570; const ty = 400 + random(`vy${n}${q}`) * 250; return <g key={q} transform={`translate(${lerp(690, tx, f)},${lerp(890, ty, f)}) scale(${lerp(1, 0.58, f)})`}><Ball r={42} rot={q * 50 + f * 600} /></g>; })}
				</g></g>
				<Score T={T} x={960} y={130} a="REAL" b={j ? 'JUVENTUS' : 'BAYERN'} ca="#e8ecf6" cb={j ? '#2a2d38' : '#dc052d'} s={[j ? 4 : 6, 3]} s0={0.92} inkA="#1b2a6b" label={j ? '2018 · QUARTER-FINAL' : '2017 · QUARTER-FINAL'} />
				{cnt > 0 && <g transform={`translate(${j ? 1085 : 835},500) scale(${1 + 0.35 * Math.exp(-((T - s0) % gap) * 9)})`}><Txt x={0} y={0} s={250} fill="#ffd23f">{cnt}</Txt><Txt x={0} y={74} s={54}>{`OF REAL'S ${j ? 4 : 6}`}</Txt></g>}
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
				<rect x={-200} y={-200} width={2400} height={1500} fill="#3a3f63" /><rect x={160} y={30} width={1600} height={1300} rx={20} fill="#6b4426" stroke={INK} strokeWidth={16} /><rect x={210} y={80} width={1500} height={1240} fill="#2a1a12" />
				<rect x={210} y={80} width={1500} height={420} fill="#ffdf9a" opacity={0.10} />
				<rect x={190} y={492} width={1540} height={40} fill="#8a5a34" stroke={INK} strokeWidth={11} />
				<Txt x={960} y={-0 + 142} s={58} fill="#fff" sw={10}>REAL MADRID · CHAMPIONS LEAGUES</Txt>
				{['2016', '2017', '2018'].map((y, i) => {
					const x = 510 + i * 450;
					const in0 = i === 0 ? A - 1 : A + 0.5 + i * 0.35;
					const d = i === 0 ? 0 : Math.max(0, T - fallT[i]);
					const tip = Math.min(1, d / 0.25);
					return <g key={y}><g transform={`translate(${x + tip * 40},${490 + (d > 0.2 ? (d - 0.2) ** 2 * 3600 : 0)}) rotate(${tip * 28 + Math.max(0, d - 0.2) * 260}) scale(${pop(T, in0) * 1.5})`} opacity={i === 0 ? 0.42 : 1}><Trophy color="#dfe6f0" /></g><rect x={x - 90} y={498} width={180} height={56} rx={10} fill="#c9973a" stroke={INK} strokeWidth={8} /><Txt x={x} y={542} s={46} sw={0} fill={INK}>{y}</Txt>{(d > 0.3 || (i === 0 && T > fallT[0])) && <path d={`M${x - 70},330 L${x + 70},460 M${x + 70},330 L${x - 70},460`} stroke="#ff3b2f" strokeWidth={24} strokeLinecap="round" />}</g>;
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
				<rect width={W} height={H} fill="#1b2a6b" />{new Array(12).fill(0).map((_, i) => <path key={i} d="M0,0 L-230,-1700 L230,-1700Z" fill="#22357f" transform={`translate(960,640) rotate(${i * 30 + T * 8})`} />)}
				<Actor a={{who: 'modric', kit: 'real', number: 10, x: 960, y: 1150, scale: 1.3, acts: [{t: 0, pose: 'armsUp', expr: 'joy'}, {t: tL, pose: 'handsOnHead', expr: 'shock', look: [0.6, -0.8]}, {t: tL + 1.1, pose: 'shrug', expr: 'sad'}]}} t={T} light={LIGHT} />
				<g transform={`translate(${960 + d * 700},${330 - d * 900}) rotate(${d * 90}) scale(1.6)`}><Trophy color="#dfe6f0" /></g>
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
			<g transform={`translate(${960 + sh},${540 + sh}) scale(${1 + (T - t7) * 0.025}) translate(-960,-540)`}>
				<CrowdW T={T} y={230} colors={['#22347a', '#ffffff', '#d0202c', '#ffffff']} hop={T > tK + 0.3 ? 2.6 : 0.8} dim={0.3} bg="#27457f" /><Pitch y={610} c="#4aa646" />
				<Goal x={1280} y={730} w={740} h={370} bulge={f >= 1 ? Math.exp(-(T - tK - 0.3) * 4) : 0} />
				<Actor a={{who: 'wolfkeeper', kit: 'gkGreen', x: 1280, y: 742, scale: 0.56, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: tK, pose: 'leapReach', expr: 'shock'}]}} t={T} light={LIGHT} />
				<Actor a={{who: 'griezmann', kit: 'france2018', x: 520, y: 1040, scale: 1.12, silhouette: SIL, moves: [{t: 0, x: 380}, {t: tK - 0.7, x: 380}, {t: tK - 0.05, x: 540}], acts: [{t: 0, pose: 'hips', expr: 'focused'}, {t: tK - 0.7, pose: 'run', expr: 'determined', turn: 0}, {t: tK - 0.08, pose: 'kick', expr: 'determined', turn: 0}, {t: tK + 0.5, pose: 'armsUp', expr: 'joy'}]}} t={T} light={NIGHT} />
				<g transform={`translate(${lerp(680, 1490, f)},${lerp(960, 600, f)}) scale(${lerp(1, 0.6, f)})`}><Ball r={42} rot={f * 900} /></g>
			</g>
				<Throne T={T} rows={ROWS} />
				<g transform={`translate(1470,150) scale(${pop(T, w(37, 'World') - 0.2)})`}><rect x={-390} y={-76} width={780} height={120} rx={24} fill="#0b1022" stroke="#ffd23f" strokeWidth={9} /><Txt x={0} y={10} s={66} sw={0} fill="#ffd23f">WORLD CUP FINAL 2018</Txt></g>
				<g transform={`translate(1470,270) scale(${pop(T, w(37, 'World'))})`}><Txt x={0} y={0} s={48} fill="#7bed9f">THIS ONE REALLY HAPPENED</Txt></g>
			</g>
		);
	const g = seg(T, tB + 0.2, tB + 0.65, 'inOut');
	return (
		<g transform={`translate(${sh},${sh})`}>
			<rect width={W} height={H} fill="#191344" />{new Array(14).fill(0).map((_, i) => <path key={i} d="M0,0 L-200,-1800 L200,-1800Z" fill="#241b5c" transform={`translate(960,640) rotate(${i * 25.7 + T * 10})`} />)}
			<Actor a={{who: 'modric', kit: 'real', number: 10, x: 470, y: 1110, scale: 1.1, acts: [{t: 0, pose: 'presenting', expr: 'sad'}, {t: tB + 0.5, pose: 'shrug', expr: 'worried'}]}} t={T} light={LIGHT} />
			<Man T={T} x={1420} y={1120} s={1.2} pose={g > 0.9 ? 'armsUp' : 'idle'} />
			<g transform={`translate(${lerp(640, 1420, g)},${lerp(560, 330, g) - Math.sin(g * 3.14) * 240}) rotate(${g * 360})`}><Icon k="BALL" s={3} /></g>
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
				<Erase id="q1" T={T} t0={tA + 0.2} d={0.5} r={[240, 380, 440, 640]}><Actor a={{who: 'messi@2022', kit: 'argentina2022', number: 10, x: 460, y: 1080, scale: 1.0, acts: [{t: 0, pose: 'pointSky', expr: 'joy'}]}} t={T} light={NIGHT} /></Erase>
				<Actor a={{who: 'emimartinez', kit: 'gkGreen', number: 23, x: 820, y: 1080, scale: 1.0, acts: [{t: 0, pose: 'armsUp', expr: 'joy'}, {t: tA + 0.7, pose: 'handsOnHead', expr: 'shock'}]}} t={T} light={NIGHT} />
				{[1200, 1520].map((x, i) => <Actor key={x} a={{who: `extra${i + 3}`, kit: {shirt: '#ffcd00', shorts: '#0b5c3c', socks: '#ffffff', trim: '#0b5c3c', numberColor: '#0b5c3c'}, number: 7 + i, x, y: 1080, scale: 1.0, acts: [{t: 0, pose: 'slump', expr: 'sad'}, {t: tA + 1, pose: 'fistPump', expr: 'shout'}]}} t={T} light={NIGHT} />)}
				<Score T={T} x={960} y={160} a="ARGENTINA" b="AUSTRALIA" ca="#4d9fd6" cb="#0b5c3c" s={[2, 1]} to={[1, 1]} t0={tA + 0.55} s0={1} label="LAST 16 · 90 MINUTES" />
				<Stamp T={T} t0={w(39, 'ninety') - 0.2} x={960} y={390} c="#c77a12" s={0.85}>EXTRA TIME</Stamp>
			</g>
		);
	if (T < tF) {
		const tD = w(40, 'Dutch') - 0.25;
		const tH = w(40, 'home') - 0.75;
		if (T < tH)
			return (
				<g>
					<CrowdW T={T} y={330} colors={['#ff7a00', '#8fd0ff', '#ffffff', '#ff7a00']} hop={1.2} dim={0.45} bg="#2a1a4a" /><Pitch y={740} />
					{[['vandijk', 1240, 4], ['extra6', 1560, 19]].map(([who, x, n], i) => <Actor key={who} a={{who: who as string, kit: 'netherlands', number: n as number, x: x as number, y: 1090, scale: 1.05, acts: [{t: 0, pose: 'hips', expr: 'determined'}, {t: tD + 0.9, pose: i ? 'jump' : 'armsUp', expr: 'joy'}]}} t={T + i * 0.2} light={NIGHT} />)}
					<Actor a={{who: 'emimartinez', kit: 'gkGreen', number: 23, x: 500, y: 1085, scale: 1.05, acts: [{t: 0, pose: 'breathe', expr: 'worried'}, {t: tD + 0.9, pose: 'slump', expr: 'cry'}]}} t={T} light={NIGHT} />
					{T > tD - 0.3 && <Score T={T} x={960} y={180} a="DUTCH" b="ARGENTINA" ca="#ff7a00" cb="#4d9fd6" s={[2, 2]} to={[2, 1]} t0={tD + 0.35} s0={1.08} k={pop(T, tD - 0.3)} label="QUARTER-FINAL" />}
				</g>
			);
		return (
			<g>
				<rect width={W} height={H} fill="#2b313f" /><rect y={820} width={W} height={270} fill="#1c212c" />
				<rect x={170} y={110} width={1580} height={640} rx={26} fill="#0a0c12" stroke={INK} strokeWidth={16} /><Txt x={520} y={210} s={70} sw={0} fill="#fff">DEPARTURES</Txt><g transform="translate(250,186) scale(0.36) rotate(-20)"><path d="M-90,0 Q0,-34 96,-6 Q104,6 80,12 L-70,14Z M10,2 L-40,74 L-14,74 L44,6Z M-84,0 L-110,-46 L-84,-46 L-54,-4Z" fill="#ffd23f" transform="scale(1.6)" /></g>
				<FlapRow T={T} t0={tH - 0.4} x={250} y={330} txt="ARGENTINA" n={11} c="#8fd0ff" /><FlapRow T={T} t0={tH - 0.2} x={1080} y={330} txt="BOARDING" n={9} c="#ff5a4e" />
				{[['SPAIN', 'GONE'], ['BRAZIL', 'GONE'], ['GERMANY', 'GONE']].map(([a, b], i) => <g key={a} opacity={0.4}><FlapRow T={99} t0={0} x={250} y={450 + i * 112} txt={a} n={11} c="#c9d0de" /><FlapRow T={99} t0={0} x={1080} y={450 + i * 112} txt={b} n={9} c="#c9d0de" /></g>)}
				<g transform={`translate(${lerp(0, 160, seg(T, tH, tF, 'linear'))},0)`}><Actor a={{who: 'emimartinez', kit: 'tracksuit', x: 700, y: 1130, scale: 0.75, acts: [{t: 0, pose: 'walk', expr: 'sad', turn: 0}]}} t={T} light={LIGHT} /></g>
			</g>
		);
	}
	const tC = w(41, 'call') - 0.15;
	const tW = w(41, 'win') - 0.1;
	return (
		<g>
			<CrowdW T={T} y={280} colors={['#22347a', '#ffffff', '#d0202c', '#ffd23f']} hop={T > tW ? 3 : 0.8} dim={0.35} bg="#1a2452" /><Pitch y={740} />
			{T > tW && new Array(12).fill(0).map((_, i) => <path key={i} d="M0,0 L-110,-1500 L110,-1500Z" fill="#ffe08a" opacity={0.16} transform={`translate(960,640) rotate(${i * 30 + T * 16})`} />)}
			{[380, 670, 1250, 1540].map((x, i) => <Actor key={x} a={{who: ['extra5', 'extra1', 'extra2', 'extra8'][i], kit: 'france2018', x, y: 1080, scale: 0.92, silhouette: {color: '#141a36', rim: '#7f95d8'}, acts: [{t: 0, pose: 'crossed', expr: 'calm'}, {t: tW, pose: 'armsUp', expr: 'joy'}]}} t={T + i * 0.17} light={NIGHT} />)}
			<Man T={T} x={960} y={1110} s={1.12} pose={T > tW ? 'armsUp' : 'hips'} kit="france2018" />
			{T > tW && <g transform={`translate(960,${lerp(1100, 410, seg(T, tW, tW + 0.25, 'back'))}) scale(3)`}><Icon k="WC" /></g>}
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
					<rect x={-300} y={-200} width={2520} height={1500} fill="#17306e" />
					{new Array(40).fill(0).map((_, i) => <g key={i} transform={`translate(${(i % 8) * 280 + (Math.floor(i / 8) % 2) * 140 - 60},${Math.floor(i / 8) * 170 + 40})`} opacity={0.4}>{i % 2 ? <Ball r={34} /> : <Txt x={0} y={18} s={52} sw={0} fill="#8fb0ff">SEPT 2018</Txt>}</g>)}
					<Actor a={{who: 'griezmann', kit: 'atletico2016', number: 7, x: 960, y: 1130, scale: 1.35, acts: [{t: 0, pose: 'idle', expr: 'calm', look: [-0.5, 0]}, {t: w(46, 'table') - 0.1, pose: 'thinking', expr: 'thinking', look: [-0.6, -0.4]}, {t: tY, pose: 'thumbsUp', expr: 'grin', look: [0, 0]}]}} t={T} light={LIGHT} />
					<rect x={-300} y={820} width={2520} height={500} fill="#0d1d47" stroke={INK} strokeWidth={12} />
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
				{inside(T, tM, tQ + 0.15) && <g transform={`translate(${lerp(900, 0, seg(T, tM, tM + 0.4, 'out')) + 900 * seg(T, tQ - 0.1, tQ + 0.2, 'in')},0)`}><Actor a={{who: 'mbappe', kit: 'suitNavy', x: 1450, y: SEAT, scale: 1.18, acts: [{t: 0, pose: 'presenting', expr: 'grin'}, {t: w(45, 'But'), pose: 'crossed', expr: 'confused', look: [-0.8, 0.2]}, {t: w(45, 'no') - 0.1, pose: 'shrug', expr: 'sad'}]}} t={T} light={LIGHT} /></g>}
				{inside(T, tS - 0.05, tEnd + 0.5) && <g opacity={1 - seg(T, tEnd, tEnd + 0.45)} transform={`translate(${lerp(900, 0, seg(T, tS - 0.05, tS + 0.35, 'out'))},0)`}><Actor a={{who: 'ramos', kit: 'suit', x: 1450, y: SEAT, scale: 1.18, turn: -0.3, acts: [{t: 0, pose: 'laugh', expr: 'laugh', look: [-0.8, 0]}, {t: tI, pose: 'point', expr: 'smug', look: [-0.8, 0]}, {t: tI + 1.2, pose: 'laugh', expr: 'laugh'}], facing: -1}} t={T} light={LIGHT} /></g>}
			</Dining>
			{inside(T, tR, tM) && <g transform={`translate(960,${lerp(350, 300, seg(T, tR + 1.35, tR + 1.8))}) scale(${lerp(2, 1, seg(T, tR, tR + 0.14, 'in')) / c.z})`}><Txt x={0} y={0} s={210} fill="#ffd23f">GRIEZMANN</Txt></g>}
			{inside(T, tM + 0.3, tQ - 0.05) && <g transform="translate(1400,300)"><g transform={`translate(-100,60) scale(${pop(T, w(45, 'two') - 0.1) * 1.9})`}><Icon k="WC" /></g><g transform={`translate(0,60) scale(${pop(T, w(45, 'two')) * 1.9})`}><Icon k="WC" /></g>{T > w(45, 'no') - 0.15 && <g transform={`translate(120,60) scale(${pop(T, w(45, 'no') - 0.15) * 1.9})`}><g opacity={0.35}><Icon k="BALL" /></g><path d="M-32,-78 L32,-6 M32,-78 L-32,-6" stroke="#ff3b2f" strokeWidth={13} strokeLinecap="round" /></g>}</g>}
			{inside(T, tI, tEnd) && <Bubble T={T} t0={tI} x={1290} y={215} ww={820} tail={90}><Txt x={0} y={22} s={60} sw={0} fill="#c21c2b">IGNORANCE IS VERY BOLD</Txt></Bubble>}
			{inside(T, tR, tR + 0.25) && <rect x={-300} y={-300} width={2600} height={1700} fill="#fff" opacity={0.9 * (1 - (T - tR) / 0.25)} />}
			{T > w(48, 'chairs') - 0.2 && [560, 1360].map((x) => <g key={x} opacity={seg(T, w(48, 'chairs') - 0.2, w(48, 'chairs') + 0.2)}><rect x={x - 118} y={392} width={236} height={390} rx={52} fill="none" stroke="#ffd23f" strokeWidth={12} strokeDasharray="34 20" strokeDashoffset={-T * 60} /></g>)}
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
			<rect x={-400} y={-300} width={2700} height={1600} fill="#5f86b8" /><rect x={-400} y={-300} width={2700} height={1600} fill="#1c2747" opacity={0.75 * dusk} />
			<rect x={-400} y={860} width={2700} height={500} fill="#a8763c" stroke={INK} strokeWidth={11} />{[0, 1, 2].map((i) => <path key={i} d={`M-400,${930 + i * 70} H2300`} stroke="#7d5426" strokeWidth={6} />)}
			{/* window */}
			<g transform="translate(1540,330)"><rect x={-170} y={-190} width={340} height={380} fill={dusk > 0.5 ? '#20305f' : '#ffcf8a'} stroke="#f4efe2" strokeWidth={22} /><rect x={-170} y={-190} width={340} height={380} fill="#101a3c" opacity={dusk * 0.7} /><path d="M-170,190 V80 h70 v-60 h80 v90 h60 v-50 h90 v60 h40 V190Z" fill="#27325a" /><path d="M0,-190 V190 M-170,0 H170" stroke="#f4efe2" strokeWidth={14} /></g>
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
			<g transform="translate(560,850)"><rect x={-430} y={-150} width={40} height={210} fill="#7d5426" stroke={INK} strokeWidth={10} /><rect x={-400} y={-90} width={900} height={120} rx={26} fill="#f4efe2" stroke={INK} strokeWidth={11} /><rect x={-190} y={-96} width={690} height={130} rx={26} fill="#22347a" stroke={INK} strokeWidth={11} /><rect x={-370} y={-140} width={170} height={74} rx={30} fill="#fff" stroke={INK} strokeWidth={9} /></g>
			<g opacity={1 - gone} transform={`translate(${gone * 40},0)`}><Actor a={{who: 'mbappe@2017', kit: 'hoodie', x: 1200, y: 965, scale: 0.68, acts: [{t: 0, pose: 'idle', expr: 'happy', look: [-0.9, -0.6], turn: -0.5}, {t: tW + 1.2, pose: 'handsOnHead', expr: 'joy', look: [-0.9, -0.6], turn: -0.4}, {t: tD + 0.3, pose: 'idle', expr: 'shock', look: [-0.9, -0.5], turn: -0.4}, {t: tM, pose: 'slump', expr: 'sad', look: [0, 0.5], turn: 0}]}} t={T} light={LIGHT} /></g>
			<g transform={`translate(${1360 + seg(T, tN, tN + 2.4, 'out') * 190},930)`}><ellipse cy={34} rx={40} ry={9} fill="#000" opacity={0.3} /><Ball r={36} rot={seg(T, tN, tN + 2.4, 'out') * 300} /></g>
			<rect x={-400} y={-300} width={2700} height={1600} fill="#05070f" opacity={0.42 * dusk + 0.58 * seg(T, END - 0.4, END - 0.03)} />
		</g>
	);
};
