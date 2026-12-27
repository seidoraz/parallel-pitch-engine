/** Chapters 0-4b: the table, the rubber, the row of golden balls, Barcelona 2011, the goal towers, Neymar. */
import React from 'react';
import {random} from 'remotion';
import {World3D, type ArenaPlayer} from '../../world/World3D';
import type {V} from '../../world/math3d';
import {KITS} from '../../cast';
import {World, camAt, type SceneProps} from '../kit';
import {Actor, Ball, CrowdW, Dining, Erase, GBall, GoalShot, INK, Icon, L, LIGHT, Lift, NIGHT, OurCall, Pitch, Plate, Rays, Rubber, SIL, Score, Gallery, Paint, Sky, Throne, ThroneRoom, Trophy, Txt, clamp, inside, lerp, mood, stroll, pop, seg, shake, w} from './common';

const SEAT = 1075;

/* ------------------------------------------------ c0: hook ------------------------------------------------ */
export const C0: React.FC<SceneProps> = ({T}) => {
	const tSit = w(0, 'belonged') - 0.35;
	const tLaugh = w(0, 'laughed') - 0.15;
	const tDel = w(1, 'delete') - 0.02;
	const tGone = w(1, 'gone') - 0.05;
	const tNames = [w(2, 'Neymar'), w(2, 'Xavi'), w(2, 'Mbappé')];
	const tGuess = L(3);
	const c = camAt([{t: 0, x: 960, y: 492, z: 1.06}, {t: tDel - 0.75, x: 960, y: 540, z: 1.28, e: 'linear'}, {t: tDel - 0.1, x: 960, y: 520, z: 1.1, e: 'inOut'}, {t: tGone + 0.6, x: 960, y: 520, z: 1.16, e: 'linear'}, {t: L(2), x: 960, y: 505, z: 1.06}, {t: tGuess, x: 960, y: 515, z: 1.11, e: 'linear'}, {t: tGuess + 0.5, x: 960, y: 560, z: 1.42, e: 'out'}, {t: 18.2, x: 960, y: 560, z: 1.5, e: 'linear'}], T);
	const silY = SEAT + 640 * (1 - seg(T, 0.25, 1.0, 'back'));
	const nudge = Math.max(0, T - w(0, 'Ronaldo') - 0.1);
	const falling = T > tDel + 0.55;
	const sh = shake(T, [[tDel + 0.1, 10], [tDel + 0.6, 26]]);
	const ballsAt = (side: number, n: number) => new Array(n).fill(0).map((_, i) => {
		const row = i < 4 ? 0 : i < 7 ? 1 : 2;
		const col = row === 0 ? i - 1.5 : row === 1 ? i - 5 : 0;
		const x0 = (side < 0 ? 470 : 1450) + col * 66;
		const y0 = 812 - row * 60;
		const d = Math.max(0, T - tDel - 0.55 - i * 0.035);
		const vx = (random(`bv${side}${i}`) - 0.5) * 700;
		const nd = side > 0 && i === 4 ? nudge : 0;
		return <GBall key={`${side}${i}`} x={x0 + vx * d + nd * 210} y={y0 - 260 * d + 1500 * d * d + (nd > 0 ? -120 * nd + 900 * nd * nd : 0)} s={0.56} r={d * 360 * (vx > 0 ? 1 : -1) + nd * 500} />;
	});
	return (
		<g transform={`translate(${960 + sh},${540 + sh * 0.6}) scale(${c.z}) translate(${-c.x},${-c.y})`}>
			<Dining T={T} dark={T > tGuess ? 0.35 * seg(T, tGuess, tGuess + 0.4) : 0} front={<>
				<Plate x={960} />
				{ballsAt(-1, 8)}{ballsAt(1, 5)}
				{T > tGone - 0.1 && T < L(2) - 0.04 && <g transform={`translate(960,400) scale(${(pop(T, tGone - 0.1) * (1 - seg(T, L(2) - 0.2, L(2) - 0.05, 'in'))) / c.z})`}><Txt x={0} y={0} s={190} fill="#ffd23f">13 BALLONS D'OR</Txt></g>}
			</>}>
				<Erase id="m" T={T} t0={tDel} d={0.55} r={[300, 330, 420, 520]}>
					<Actor a={{who: 'messi', kit: 'argentina2022', number: 10, x: 470, y: SEAT, scale: 1.18, turn: 0.35, acts: [{t: 0, pose: 'idle', expr: 'calm', look: [0, 0]}, {t: 0.9, pose: 'idle', expr: 'shock', look: [0.9, -0.1]}, {t: tSit, pose: 'thinking', expr: 'confused', look: [0.9, -0.1]}, {t: tLaugh, pose: 'laugh', expr: 'laugh', look: [0.6, 0]}, {t: tDel - 0.15, pose: 'handsOnHead', expr: 'shock', look: [0, -0.8]}]}} t={T} light={LIGHT} />
				</Erase>
				<Erase id="r" T={T} t0={tDel + 0.12} d={0.55} r={[1240, 330, 420, 520]}>
					<Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 1450, y: SEAT + 6, scale: 1.18, turn: -0.35, acts: [{t: 0, pose: 'crossed', expr: 'smug', look: [0, 0]}, {t: 0.9, pose: 'crossed', expr: 'shock', look: [-0.9, -0.1]}, {t: tSit, pose: 'hips', expr: 'confused', look: [-0.9, -0.1]}, {t: w(0, 'Ronaldo') - 0.1, pose: 'point', expr: 'smug', look: [-0.9, 0]}, {t: tLaugh, pose: 'laugh', expr: 'laugh', look: [-0.6, 0]}, {t: tDel - 0.15, pose: 'armsOut', expr: 'shock', look: [0, -0.8]}]}} t={T} light={LIGHT} />
				</Erase>
				{T < L(2) + 0.1 || T > tGuess - 0.1 ? <g><Actor a={{who: 'griezmann', kit: 'suit', x: 960, y: T < L(2) + 0.1 ? silY : SEAT, scale: 1.18, silhouette: SIL, turn: 0, acts: [{t: 0, pose: 'confident', expr: 'smug'}, {t: tSit + 0.1, pose: 'crossed', expr: 'smug'}, {t: tLaugh + 0.1, pose: 'slump', expr: 'sad'}, {t: tDel, pose: 'idle', expr: 'shock'}, {t: tGuess - 0.2, pose: 'crossed', expr: 'smug'}]}} t={T} light={NIGHT} />{T > 0.9 && <Txt x={960} y={505} s={120} fill="#ffd23f">?</Txt>}</g> : null}
				{inside(T, L(2) - 0.1, tNames[0] - 0.05) && <g transform={`translate(960,${lerp(-150, 430, seg(T, L(2) - 0.1, L(2) + 0.35, 'back'))}) scale(1.7)`}><path d="M-92,20 L-112,-72 L-52,-26 L0,-100 L52,-26 L112,-72 L92,20Z" fill="#ffd23f" stroke={INK} strokeWidth={12} strokeLinejoin="round" /><circle cx={0} cy={-4} r={13} fill="#d3202f" /><g transform={`translate(0,110) scale(${pop(T, w(2, 'greatest') - 0.1)})`}><Txt x={0} y={0} s={64}>GREATEST OF THE ERA</Txt></g></g>}
				{inside(T, L(2), tGuess) && [['neymar', 'barca', 'NEYMAR', 480], ['xavi', 'barca', 'XAVI', 960], ['mbappe', 'france2022', 'MBAPPÉ', 1440]].map(([who, kit, n, x], i) => {
					const t0 = tNames[i] - 0.12;
					if (T < t0) return null;
					return <g key={who}><g transform={`translate(0,${(1 - pop(T, t0, 0.2)) * 500})`}><Actor a={{who: who as string, kit: kit as string, x: x as number, y: SEAT, scale: 1.18, acts: [{t: 0, pose: 'pointViewer', expr: 'grin'}, {t: t0 + 0.42, pose: 'shrug', expr: 'shock'}]}} t={T} light={LIGHT} /></g>{T > t0 + 0.4 && <g transform={`translate(${x},560) scale(${pop(T, t0 + 0.4, 0.16)})`}><path d="M-130,-130 L130,130 M130,-130 L-130,130" stroke={INK} strokeWidth={66} strokeLinecap="round" /><path d="M-130,-130 L130,130 M130,-130 L-130,130" stroke="#ff3b2f" strokeWidth={42} strokeLinecap="round" /></g>}<Txt x={x as number} y={318} s={74} op={pop(T, t0) > 0.5 ? 1 : 0}>{n}</Txt></g>;
				})}
			</Dining>
			{falling && T < tDel + 0.75 && <rect x={-300} y={-300} width={2600} height={1700} fill="#fff" opacity={0.5 * (1 - (T - tDel - 0.55) / 0.2)} />}
			{T > tGuess && <g transform={`translate(960,330) scale(${pop(T, tGuess + 0.05) / 1.4})`}><rect x={-420} y={-88} width={840} height={150} rx={40} fill="#fff" stroke={INK} strokeWidth={13} /><text x={-370} y={14} fontFamily="Arial" fontWeight={700} fontSize={56} fill="#6a7184">{'My guess is…'.slice(0, Math.floor((T - tGuess) * 16))}</text><rect x={250} y={-62} width={140} height={98} rx={24} fill="#2f7dff" /><path d="M292,-40 L352,-12 L292,16Z" fill="#fff" /></g>}
		</g>
	);
};

/* ------------------------------------------------ c1: the rule ------------------------------------------------ */
export const C1: React.FC<SceneProps> = ({T}) => {
	const tE = w(4, 'erasing') - 0.05;
	const tC = w(5, 'call') - 0.1;
	const kick = L(4) + 0.55;
	const second = T > L(5) - 0.05;
	const sh = shake(T, [[kick + 0.3, 16], [tC + 0.12, 26]]);
	if (second)
		return (
			<g transform={`translate(${sh},${sh})`}>
				<Rays T={T} c="#16234f" x={960} y={560} spin={9} />
				<Actor a={{who: 'referee', kit: 'ref', x: 520, y: 1180, scale: 1.35, acts: [{t: 0, pose: 'thinking', expr: 'confused'}, {t: L(5) + 0.45, pose: 'shrug', expr: 'confused'}, {t: tC, pose: 'pointViewer', expr: 'determined'}]}} t={T} light={LIGHT} />
				<g transform="translate(1240,400) scale(1)"><Score T={T} x={0} y={0} a="???" b="???" ca="#3a4a78" cb="#3a4a78" s={['?', '?']} s0={1.05} /></g>
				<OurCall T={T} t0={tC} x={1240} y={650} s={1.4} />
			</g>
		);
	return (
		<g>
			<GoalShot T={T} t0={kick} from={L(4) - 0.05} who="messi@2009" kit="barca" number={10} light={NIGHT} at={[0.84, 0.55]} keeper={{who: 'keeper', kit: 'gkGreen'}} erase={tE} after={[{t: kick + 0.72, pose: 'pointSky', expr: 'joy', turn: 0.2}, ...mood('joy', 1, kick + 1.7)]} colors={['#a50044', '#004d98', '#edbb00']} board="#ffd23f" />
			<Score T={T} x={960} y={130} a="HOME" b="AWAY" ca="#a50044" cb="#3a4a78" s={[T > kick + 0.32 ? 1 : 0, 0]} to={T > tE + 0.8 ? [0, 0] : undefined} t0={tE + 0.95} s0={0.8} />
		</g>
	);
};

/* ------------------------------------------------ c2: thirteen golden balls ------------------------------------------------ */
const HEIRS: [string, string, string, string][] = [['2008', 'torres', 'liverpool', 'TORRES'], ['2009', 'xavi', 'barca', 'XAVI'], ['2010', 'iniesta', 'spain', 'INIESTA'], ['2011', 'xavi', 'barca', 'XAVI'], ['2012', 'iniesta', 'spain', 'INIESTA'], ['2013', 'ribery', 'bayern', 'RIBÉRY'], ['2014', 'neuer', 'gkBlack', 'NEUER'], ['2015', 'neymar', 'barca', 'NEYMAR'], ['2016', 'griezmann', 'atletico2016', 'GRIEZMANN'], ['2017', 'neymar', 'psg', 'NEYMAR'], ['2019', 'vandijk', 'liverpool', 'VAN DIJK'], ['2021', 'lewandowski', 'bayern', 'LEWANDOWSKI'], ['2023', 'haaland', 'city', 'HAALAND']];
const SP = 470;
export const C2: React.FC<SceneProps> = ({T, W, H}) => {
	const A = L(6);
	const tT = w(6, 'Fernando') - 0.1;
	const tX = w(6, 'Xavi');
	const tEnd6 = L(7);
	const tAll = L(8) - 0.05;
	const t9 = L(9);
	// second at which heir i catches his ball
	const tc = HEIRS.map((_, i) => (i === 0 ? tT : i < 5 ? tX + (i - 1) * ((tEnd6 - 0.5 - tX) / 4) : tEnd6 + (i - 5) * 0.27));
	const keys = [{t: A - 0.01, x: 0, y: 625, z: 1.08}, {t: tT + 0.8, x: 40, y: 625, z: 1.1, e: 'linear' as const}, ...tc.slice(1, 5).map((t, i) => ({t: t + 0.12, x: (i + 1) * SP, y: 625, z: 1.04, e: 'inOut' as const})), ...tc.slice(5).filter((_, i) => i % 2 === 1).map((t, i) => ({t, x: (6 + i * 2) * SP, y: 630, z: 0.95, e: 'linear' as const})), {t: tAll + 0.05, x: 12 * SP, y: 660, z: 0.9, e: 'linear' as const}, {t: tAll + 0.7, x: 6 * SP, y: 510, z: 0.305, e: 'inOut' as const}, {t: t9 + 0.1, x: 6 * SP, y: 510, z: 0.32, e: 'linear' as const}, {t: t9 + 2, x: 6 * SP, y: 510, z: 0.33, e: 'linear' as const}];
	const n2 = [1, 2, 3, 4, 7, 9];
	const dim = T > w(8, 'more') - 0.2;
	const tM = w(9, 'matches') - 0.15;
	const tilt = seg(T, t9 + 0.2, tM, 'in');
	if (T > tM) {
		// "the matches can": the stadium lights come on
		const k = seg(T, tM, tM + 0.35, 'out');
		const hurt = w(9, 'hurts');
		return (
			<g transform={`translate(960,540) scale(${lerp(1.2, 1, k)}) translate(-960,-540)`}>
				<CrowdW T={T} y={300} colors={['#a50044', '#004d98', '#edbb00']} hop={T > hurt + 0.6 ? 0.2 : 2} calm={hurt - 0.05} dim={lerp(0.3, 0.6, seg(T, hurt - 0.1, hurt + 0.5))} /><Pitch y={700} />
				{([['iniesta', 8, 700, 935, 0.86], ['extra5', 2, 1230, 935, 0.86], ['xavi', 6, 330, 1290, 1.4], ['pique', 3, 1590, 1300, 1.4]] as const).map(([who, n, x, y, sc], i) => <Actor key={who} a={{who, kit: 'barca', number: n, x, y, scale: sc, moves: stroll(i + 3, x, y, sc, tM - 1, hurt - 0.1, 110), acts: [...mood('joy', i * 2 + 1, tM - 1, hurt - 0.1, 1.05), {t: hurt - 0.05 + i * 0.09, pose: (['protest', 'kneesRest', 'handsOnHead', 'wipe'] as const)[i], expr: 'shock', look: [0, i === 1 ? 0 : -0.7]}, {t: hurt + 0.9 + i * 0.13, pose: (['handsOnHead', 'hips', 'facepalm', 'slump'] as const)[i], expr: 'dread'}]}} t={T} light={NIGHT} />)}
				<rect width={W} height={H} fill="#fff" opacity={0.8 * (1 - k)} />
			</g>
		);
	}
	if (T > tAll) {
		const z = 1 + 0.009 * (T - tAll);
		return (
			<g>
				<Paint /><defs><linearGradient id="c2b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#191344" /><stop offset="1" stopColor="#4a2a7a" /></linearGradient></defs>
				<rect width={W} height={H} fill="url(#c2b)" />{new Array(14).fill(0).map((_, i) => <g key={i}><rect x={i * 150 - 40} width={78} height={H} fill="#0b0626" opacity={0.34} /><rect x={i * 150 + 42} width={20} height={H} fill="#b9a2ff" opacity={0.12} /></g>)}
				<g transform={`translate(960,560) scale(${z}) translate(-960,-560)`}>
					{HEIRS.map(([y, who, kit, name], i) => {
						const row = i < 7 ? 0 : 1;
						const x = row ? 960 + (i - 9.5) * 266 : 960 + (i - 3) * 256;
						const fy = row ? 900 : 540;
						const two = n2.includes(i);
						const lit = !dim || two;
						const k = pop(T, tAll + 0.02 + i * 0.035, 0.2);
						return (
							<g key={i} opacity={lit ? 1 : 0.28} transform={tilt > 0 ? `translate(0,${tilt * tilt * 2000 * (0.5 + random(`tl${i}`))}) rotate(${tilt * 50 * (random(`tr${i}`) - 0.5)} ${x} ${fy})` : undefined}>
								<g transform={`translate(${x},${fy}) scale(${k}) translate(${-x},${-fy})`}>
									{lit && <path d={`M${x - 24},${fy - 380} L${x - 112},${fy} H${x + 112} L${x + 24},${fy - 380}Z`} fill="url(#pCone)" opacity={two && dim ? 1 : 0.6} />}
									<Actor a={{who, kit: i === 8 ? 'suit' : kit, x, y: fy - 28, scale: 0.4, silhouette: i === 8 ? SIL : undefined, acts: [{t: 0, pose: (['armsUp', 'pump', 'crossed', 'clapOver'] as const)[i % 4], expr: 'happy'}, ...(dim && !two ? [{t: w(8, 'more') - 0.2, pose: 'slump' as const, expr: 'sad' as const}] : [])]}} t={T} light={LIGHT} />
									<path d={`M${x - 104},${fy + 24} L${x - 92},${fy - 34} H${x + 92} L${x + 104},${fy + 24}Z`} fill={two && dim ? '#6a4a08' : '#33287a'} stroke={INK} strokeWidth={5} /><Txt x={x} y={fy + 8} s={name.length > 8 ? 29 : 36} sw={0} fill={two && dim ? '#ffd23f' : '#fff'}>{i === 8 ? '???' : name}</Txt>
									<g transform={`translate(${x + 84},${fy - 44}) scale(0.62)`}><Icon k="BALL" /></g><Txt x={x - 84} y={fy - 52} s={30} fill="#c9bfff">{y}</Txt>
								</g>
							</g>
						);
					})}
				</g>
				{T < t9 + 0.9 && <g><g transform={`translate(520,130) scale(${0.72 * pop(T, w(8, 'Thirteen') - 0.05)})`}><Txt x={0} y={0} s={150} fill="#ffd23f">13 TROPHIES</Txt></g><g transform={`translate(1410,130) scale(${0.72 * pop(T, w(8, 'ten') - 0.05)})`}><Txt x={0} y={0} s={150}>10 WINNERS</Txt></g><g transform={`translate(960,226) rotate(-2) scale(${0.72 * pop(T, w(8, 'two') - 0.1)})`}><rect x={-330} y={-74} width={660} height={112} rx={20} fill="#d3202f" stroke={INK} strokeWidth={9} /><Txt x={0} y={14} s={86} sw={0}>MAX: 2 EACH</Txt></g></g>}
			</g>
		);
	}
	return (
		<g>
			<defs><linearGradient id="c2b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#191344" /><stop offset="1" stopColor="#4a2a7a" /></linearGradient><radialGradient id="c2s"><stop offset="0" stopColor="#ffe9a8" stopOpacity="0.55" /><stop offset="1" stopColor="#ffe9a8" stopOpacity="0" /></radialGradient></defs>
			<Paint /><rect width={W} height={H} fill="url(#c2b)" />
			<World T={T} W={W} H={H} cam={(t) => camAt(keys, t)} depth={0.3} blur={false} cy={0.5}>{new Array(30).fill(0).map((_, i) => <g key={i}><rect x={i * 160 - 1200} y={-900} width={84} height={2600} fill="#0b0626" opacity={0.34} /><rect x={i * 160 - 1112} y={-900} width={22} height={2600} fill="#b9a2ff" opacity={0.12} /></g>)}</World>
			<World T={T} W={W} H={H} cam={(t) => camAt(keys, t)} cy={0.5}>
				<rect x={-3000} y={860} width={12000} height={1400} fill="#120d33" /><rect x={-3000} y={860} width={12000} height={14} fill="#ffd23f" opacity={0.7} />
				{HEIRS.map(([y, who, kit, name], i) => {
					const x = i * SP;
					const got = T > tc[i];
					const two = n2.includes(i);
					const lit = !dim || two;
					const prev = i === 0 ? {x: -500, y: -200} : {x: (i - 1) * SP + 100, y: 340};
					const u = clamp((T - (tc[i] - 0.28)) / 0.28);
					return (
						<g key={i} opacity={lit ? 1 : 0.35} transform={tilt > 0 ? `translate(0,${tilt * tilt * 900 * (0.4 + random(`tl${i}`))}) rotate(${tilt * 40 * (random(`tr${i}`) - 0.5)} ${x} 800)` : undefined}>
							{lit && got && <><path d={`M${x - 60},-420 L${x - 250},880 H${x + 250} L${x + 60},-420Z`} fill="url(#pCone)" opacity={0.8} /><ellipse cx={x} cy={560} rx={250} ry={430} fill="url(#c2s)" /></>}
							<ellipse cx={x} cy={905} rx={210} ry={26} fill="#8f7bff" opacity={0.2} />
							<path d={`M${x - 150},860 L${x - 128},780 H${x + 128} L${x + 150},860Z`} fill="#33287a" stroke={INK} strokeWidth={6} /><path d={`M${x - 128},780 H${x + 128}`} stroke="#ffd23f" strokeWidth={7} opacity={got ? 0.95 : 0.35} />
							<Actor a={{who, kit: i === 8 ? 'suit' : kit, x, y: 786, scale: 0.82, silhouette: i === 8 ? SIL : undefined, acts: [{t: 0, pose: (['hips', 'idle', 'crossed'] as const)[i % 3], expr: 'neutral', look: [-0.6, -0.4]}, {t: tc[i] - 1.3, pose: (['clap', 'hips', 'calm'] as const)[i % 3], expr: 'calm', look: [-0.6, -0.4]}, {t: tc[i] - 0.05, pose: 'armsUp', expr: 'joy', look: [0, -0.8]}, {t: tc[i] + 0.8, pose: (['chestBeat', 'clap', 'pump'] as const)[i % 3], expr: 'happy'}, {t: tc[i] + 2.2, pose: 'confident', expr: 'smug'}]}} t={T} light={LIGHT} />
							<Txt x={x} y={842} s={name.length > 9 ? 42 : 52} fill={two && dim ? '#ffd23f' : '#fff'}>{i === 8 ? '???' : name}</Txt><Txt x={x} y={920} s={62} fill="#9f93e0">{y}</Txt>
							{u > 0 && <g transform={`translate(${lerp(prev.x, x, u)},${lerp(prev.y, 306, u) - Math.sin(u * 3.14) * 170}) rotate(${(1 - u) * -300}) scale(0.95)`}><Icon k="BALL" s={1.9} /></g>}
						</g>
					);
				})}
			</World>
			{T > w(8, 'Thirteen') - 0.05 && T < t9 + 0.9 && <g><g transform={`translate(500,200) scale(${0.85*pop(T, w(8, 'Thirteen') - 0.05)})`}><Txt x={0} y={0} s={150} fill="#ffd23f">13 TROPHIES</Txt></g><g transform={`translate(1430,200) scale(${0.85*pop(T, w(8, 'ten') - 0.05)})`}><Txt x={0} y={0} s={150}>10 WINNERS</Txt></g><g transform={`translate(960,880) scale(${pop(T, w(8, 'two') - 0.1)})`}><Txt x={0} y={-60} s={120} fill="#ff5a4e">MAX: 2 EACH</Txt></g></g>}
			{T < tEnd6 && <g transform={`translate(262,1004) scale(${0.84 * pop(T, A + 0.1)})`}><rect x={-270} y={-66} width={540} height={104} rx={24} fill="#0b1022" stroke="#ffd23f" strokeWidth={7} /><Txt x={0} y={8} s={46} sw={0} fill="#ffd23f">NEXT IN THE REAL VOTE</Txt></g>}
		</g>
	);
};

/* ------------------------------------------------ c3: Bernabéu 2011 ------------------------------------------------ */
export const C3: React.FC<SceneProps> = ({T, W, H}) => {
	const A = L(10);
	const tE = L(11) + 0.05;
	const t2 = L(12);
	const tBus = L(13);
	const tX = L(14);
	if (T < t2) {
		// the solo run, in 3D: Messi passes three men and scores; then he is rubbed out of the picture
		const run = clamp((T - A - 1.6) / 3.6);
		// he comes up from midfield while the caption lands, then goes
		const jog = clamp((T - A) / 1.6);
		const mx = run > 0 ? lerp(18, 43, run) : lerp(11.5, 18, jog);
		const mz = Math.sin(run * 9) * 2.2 + lerp(6, 1, run);
		const shot = A + 5.2;
		const q15 = T;
		const runT = (mx - 8) / 2.3 / 2.4;
		const kit = (k: string, n: number) => ({...KITS[k], number: n});
		const pl: ArenaPlayer[] = [{who: 'messi@2009', kit: kit('barca', 10), at: [mx, mz], heading: T > shot + 0.95 ? 200 : Math.cos(run * 9) * 32, pose: T > shot + 0.95 ? 'pointSky' : T > shot - 0.36 ? 'shoot' : 'run', expr: T > shot + 0.5 ? 'joy' : 'determined', poseT: T > shot + 0.95 ? q15 : T > shot - 0.36 ? q15 - shot + 0.36 : runT}];
		([['ramos', 4, 0.22, 2.2], ['extra4', 3, 0.48, -2.2], ['extra2', 2, 0.74, 2.0]] as const).forEach(([who, n, at, off]) => {
			const px = lerp(18, 43, at) + 0.6;
			const d = run - at;
			pl.push({who, kit: kit('real', n), at: [px - Math.max(0, d) * 6, lerp(6, 1, at) + Math.sin(at * 9) * 2.2 + off * 0.7], heading: d > -0.02 ? 180 : 190, pose: d > -0.03 ? 'slideTackle' : 'run', expr: 'shock', poseT: d > -0.03 ? Math.max(0, d) * 3.6 : q15});
		});
		pl.push({who: 'casillas', kit: kit('gkYellow', 1), at: [51.2, lerp(0.4, 1.5, clamp((T - shot - 0.05) / 0.4))], heading: 180, pose: T > shot + 0.05 ? 'diveR' : 'gk', expr: 'shock', poseT: T > shot + 0.05 ? q15 - shot : q15});
		const bk = clamp((T - shot) / 0.4);
		const ball: V = T < shot ? [mx + 0.8 + Math.abs(Math.sin(T * 8)) * 0.4, 0.12, mz + 0.1] : [lerp(mx + 1, 53.4, bk), T < shot + 0.5 ? lerp(0.12, 0.8, bk) : Math.max(0.12, 0.8 - (T - shot - 0.5) ** 2 * 9), lerp(mz, 2.4, bk)];
		const cam = {pos: [mx - 6.6, 2.5, mz + 3.4] as V, target: [mx + 7, 0.75, mz * 0.5 - 0.4] as V, fov: 33, roll: Math.sin(T) * 0.8};
		const er = clamp((T - tE) / 0.6);
		const sh = shake(T, [[shot + 0.4, 18]]);
		const goals = T > shot + 0.4 ? 2 : 1;
		return (
			<g transform={`translate(${960 + sh},${540 + sh}) scale(${1 + Math.abs(sh) * 0.0022 + 0.002}) translate(-960,-540)`}>
				<World3D stadium="bernabeu" time="night" crowd={0.95} crowdColors={['#ffffff', '#f2f2f7', '#cfd4e4', '#ffffff', '#6a4ca0', '#2c3350']} cam={cam} W={W} H={H} t={T} players={er >= 0.55 ? pl.slice(1).map((p) => (p.who === 'casillas' ? {...p, expr: 'confused' as const} : {...p, pose: 'shrug', expr: 'confused' as const, poseT: q15})) : pl} ball={er >= 0.55 ? undefined : ball} minZ={2.4} />
				{er > 0 && er < 1 && <Rubber x={lerp(380, 1150, er)} y={620 + Math.sin(er * 17) * 190} a={-24 + Math.sin(er * 17) * 16} s={1.5} />}
				{er > 0 && er < 1 && <rect width={W} height={H} fill="#fff" opacity={0.35 * Math.sin(er * 3.14)} />}
				<Score T={T} x={960} y={130} a="REAL" b="BARÇA" ca="#e8ecf6" cb="#a50044" s={[0, goals]} to={T > tE ? [0, 0] : undefined} t0={tE + 0.55} s0={0.82} inkA="#1b2a6b" label="SEMI-FINAL 2011 · 1ST LEG" />
				{T < A + 1.7 && <rect width={W} height={H} fill="#050a1e" opacity={0.0} />}
			</g>
		);
	}
	if (T < tBus) {
		const tAway = w(12, 'Away') - 0.1;
		const tGo = w(12, 'Madrid') - 0.2;
		return (
			<g>
				<CrowdW T={T} y={330} colors={['#a50044', '#004d98', '#edbb00']} hop={T > tGo ? 0.2 : 1.2} dim={0.62} /><Pitch y={760} />
				<Score T={T} x={960} y={170} a="REAL" b="BARÇA" ca="#e8ecf6" cb="#a50044" s={[0, 0]} s0={0.86} inkA="#1b2a6b" label="1ST LEG · MADRID" />
				<Score T={T} x={960} y={400} a="REAL" b="BARÇA" ca="#e8ecf6" cb="#a50044" s={[1, 1]} s0={0.86} k={pop(T, t2 + 0.15)} inkA="#1b2a6b" label="2ND LEG · BARCELONA" />
				{T > tAway && <g transform={`translate(892,398) scale(${pop(T, tAway)})`}><circle r={66} fill="none" stroke="#ffd23f" strokeWidth={14} strokeDasharray="34 18" strokeDashoffset={-T * 70} /><g transform="translate(-560,16)"><Txt x={0} y={0} s={62} fill="#ffd23f">AWAY GOAL</Txt><path d="M178,-20 h74 m-28,-26 l30,26 l-30,26" stroke="#ffd23f" strokeWidth={14} fill="none" strokeLinecap="round" /></g></g>}
				{([['casillas', 'gkYellow', 650, 940, 0.82, 1], ['iniesta', 'barca', 1290, 940, 0.82, 8], ['ramos', 'real', 285, 1300, 1.36, 4], ['pique', 'barca', 1640, 1310, 1.36, 3]] as const).map(([who, kit, x, y, sc, n], i) => { const real = i % 2 === 0; return <Actor key={who} a={{who, kit, number: n, x, y, scale: sc, turn: real ? 0.25 : -0.25, moves: i > 1 ? stroll(i + 1, x, y, sc, t2 - 1.5, tGo + 4, 90) : undefined, acts: [...(real ? [{t: 0, pose: 'hips' as const, expr: 'worried' as const}, {t: t2 + 1 + i * 0.2, pose: 'crossed' as const, expr: 'worried' as const}, {t: tAway + 0.15 + i * 0.1, pose: i ? 'pump' as const : 'clapOver' as const, expr: 'grin' as const}] : [{t: 0, pose: 'confident' as const, expr: 'calm' as const}, {t: t2 + 1.2 + i * 0.1, pose: 'hips' as const, expr: 'neutral' as const}, {t: tAway + 0.2 + i * 0.1, pose: i > 1 ? 'shrug' as const : 'protest' as const, expr: 'worried' as const}]), ...(real ? mood('joy', i + 3, tGo, tGo + 3, 0.6) : [{t: tGo + 0.08 * i, pose: 'handsOnHead' as const, expr: 'shock' as const}, {t: tGo + 0.8, pose: 'sink' as const, expr: 'cry' as const}])]}} t={T} light={NIGHT} />; })}
				{T > tGo && <g transform={`translate(960,836) scale(${1.05 * pop(T, tGo)}) rotate(-3)`}><rect x={-290} y={-70} width={580} height={110} rx={20} fill="#1f9d55" stroke={INK} strokeWidth={11} /><Txt x={0} y={14} s={80} sw={0}>REAL THROUGH</Txt></g>}
			</g>
		);
	}
	if (T < tX) {
		// the team bus reaches the Wembley turning… and has to go home
		const tTurn = w(13, 'miss') - 0.25;
		const k = T < tTurn ? seg(T, tBus - 0.2, tTurn, 'out') : 1;
		const back = seg(T, tTurn + 0.35, tX + 0.1, 'in');
		const bx = lerp(-500, 1000, k) - back * 2100;
		const flip = T > tTurn + 0.3 ? -1 : 1;
		const sq = Math.abs(Math.cos(clamp((T - tTurn - 0.1) / 0.4) * Math.PI));
		return (
			<g>
				<Sky T={T} horizon={700} mood="dusk" stadium={1250} />
				<path d="M-10,706 Q300,650 700,700 T1500,690 T1930,700 V780 H-10Z" fill="#4a7a4c" /><path d="M-10,706 Q300,650 700,700 T1500,690 T1930,700" fill="none" stroke="#ffd9a0" strokeWidth={5} opacity={0.6} />
				<rect x={-20} y={760} width={W + 40} height={330} fill="#3c4152" /><rect x={-20} y={760} width={W + 40} height={16} fill="#c9ccd6" /><rect x={-20} y={776} width={W + 40} height={60} fill="#000" opacity={0.16} />{new Array(11).fill(0).map((_, i) => <path key={i} d={`M${i * 240 - 200},910 h140 l-10,20 h-140Z`} fill="#ffd23f" opacity={0.9} />)}
				<g transform="translate(1560,760)"><rect x={-12} y={-330} width={24} height={340} fill="#8a93a4" stroke={INK} strokeWidth={8} /><path d="M-280,-520 H210 L300,-430 L210,-340 H-280Z" fill="#1f6fd1" stroke={INK} strokeWidth={13} /><Txt x={-20} y={-438} s={76} sw={0}>WEMBLEY</Txt><Txt x={-20} y={-366} s={58} sw={0} fill="#ffd23f">FINAL 2011</Txt></g>
				<g transform={`translate(${bx},${900 - Math.abs(Math.sin(T * 13)) * 6}) scale(${flip * Math.max(0.12, sq)},1)`}>
					<rect x={-430} y={-330} width={860} height={300} rx={46} fill="#a50044" stroke={INK} strokeWidth={9} /><path d="M-420,-296 Q-420,-322 -390,-322 H390 Q420,-322 420,-296 V-280 H-420Z" fill="#fff" opacity={0.2} /><rect x={-425} y={-150} width={850} height={70} fill="#004d98" /><rect x={-425} y={-150} width={850} height={9} fill="#edbb00" /><rect x={-425} y={-62} width={850} height={28} fill="#5d0026" /><rect x={396} y={-120} width={36} height={34} rx={10} fill="#fff3c0" stroke={INK} strokeWidth={6} /><path d="M430,-104 L760,-160 V20 L430,-84Z" fill="#fff3c0" opacity={0.28} /><ellipse cx={0} cy={42} rx={470} ry={22} fill="#000" opacity={0.35} />
					{[-340, -190, -40, 110].map((x, i) => <g key={x}><rect x={x} y={-290} width={126} height={120} rx={16} fill="#bfe3f7" stroke={INK} strokeWidth={9} /><circle cx={x + 63} cy={-206} r={36} fill={['#f0c6ac', '#e2b08c', '#f0c6ac', '#c98d63'][i]} stroke={INK} strokeWidth={6} /><path d={T > tTurn ? `M${x + 48},-190 q15,-14 30,0` : `M${x + 48},-196 q15,14 30,0`} stroke={INK} strokeWidth={6} fill="none" /></g>)}
					<rect x={260} y={-290} width={150} height={150} rx={18} fill="#bfe3f7" stroke={INK} strokeWidth={9} />
					<g transform={`scale(${flip},1)`}><Txt x={0} y={-98} s={54} sw={0} fill="#ffd23f">THE BEST EVER?</Txt></g>
					{[-270, 270].map((x) => <g key={x} transform={`translate(${x},-24) rotate(${T * 500})`}><circle r={62} fill="#22242c" stroke={INK} strokeWidth={10} /><circle r={26} fill="#aab2c0" /><path d="M-26,0 H26" stroke={INK} strokeWidth={8} /></g>)}
				</g>
			</g>
		);
	}
	const tG = w(14, 'golden') - 0.1;
	return (
		<g>
			<Rays T={T} c="#2a1452" x={960} y={600} spin={-8} />
			<Actor a={{who: 'xavi', kit: 'barca', number: 6, x: 760, y: 1150, scale: 1.3, acts: [{t: 0, pose: 'presenting', expr: 'sad'}, {t: tG, pose: 'shrug', expr: 'worried', look: [0.7, -0.3]}, {t: tG + 0.8, pose: 'slump', expr: 'cry'}]}} t={T} light={LIGHT} />
			<GBall x={lerp(960, 2150, seg(T, tG, tG + 0.7, 'in'))} y={620 - Math.sin(seg(T, tG, tG + 0.7) * 3.14) * 200} s={2.1} r={seg(T, tG, tG + 0.7) * 300} />
			<g transform="translate(1340,300)"><Txt x={0} y={0} s={150} fill="#ffd23f">XAVI</Txt><g transform="translate(-90,190)"><Icon k="BALL" s={1.7} /></g><g transform={`translate(90,190) rotate(${seg(T, tG, tG + 0.6) * 60})`} opacity={1 - seg(T, tG + 0.2, tG + 0.7)}><Icon k="BALL" s={1.7} /></g>{T > tG + 0.4 && <path d="M30,90 L160,190 M160,90 L30,190" stroke="#ff3b2f" strokeWidth={24} strokeLinecap="round" transform={`scale(${pop(T, tG + 0.4)})`} />}</g>
		</g>
	);
};

/* ------------------------------------------------ c4: goal towers ------------------------------------------------ */
const Tower: React.FC<{T: number; x: number; n: number; t0: number; tFall?: number; side?: number}> = ({T, x, n, t0, tFall = 1e9, side = 1}) => (
	<g>{new Array(n).fill(0).map((_, i) => {
		const t1 = t0 + (i / n) * 1.25;
		if (T < t1) return null;
		const col = i % 4;
		const row = Math.floor(i / 4);
		const d = Math.max(0, T - tFall - (1 - row / (n / 4)) * 0.35);
		return <g key={i} transform={`translate(${x - 84 + col * 56 + (row % 2) * 12 + d * side * (300 + 500 * random(`tw${x}${i}`))},${838 - row * 48 - (1 - clamp((T - t1) / 0.12)) * 160 - d * 330 + d * d * 1700}) rotate(${d * 400})`}><Ball r={27} rot={i * 47} /></g>;
	})}</g>
);
export const C4: React.FC<SceneProps> = ({T, W, H}) => {
	const A = L(15);
	const tM = w(15, 'fifty') - 0.9;
	const tR = w(15, 'Ronaldo') - 0.1;
	const tFall = L(16) - 0.02;
	const tF = w(16, 'Falcao') - 0.3;
	const tI = L(17);
	const tK = L(18);
	if (T < tI) {
		const cnt = (n: number, t0: number) => Math.min(n, Math.round(n * clamp((T - t0) / 1.25)));
		const cx = camAt([{t: A, x: 960, y: 540, z: 1}, {t: tFall, x: 960, y: 540, z: 1.05, e: 'linear'}, {t: tF + 0.3, x: 960, y: 640, z: 1.35, e: 'inOut'}, {t: tI, x: 960, y: 640, z: 1.42, e: 'linear'}], T);
		const sh = shake(T, [[tFall, 24], [tFall + 0.5, 14]]);
		const gone = T > tFall + 0.15;
		return (
			<g transform={`translate(${960 + sh},${540 + sh}) scale(${cx.z}) translate(${-cx.x},${-cx.y})`}>
				<Sky T={T} horizon={760} stadium={960} />
				<Pitch y={760} c="#46a044" gx={960} gy={5000} />
				{T < tFall + 0.5 && <Erase id="tw1" T={T} t0={tFall - 0.08} d={0.42} r={[90, 480, 330, 430]}><Actor a={{who: 'messi@2009', kit: 'barca', number: 10, x: 250, y: 880, scale: 0.72, acts: [{t: 0, pose: 'pointSky', expr: 'joy'}, ...mood('joy', 1, A + 0.8)]}} t={T} light={LIGHT} /></Erase>}
				{T > tR - 0.8 && T < tFall + 0.5 && <Erase id="tw2" T={T} t0={tFall - 0.02} d={0.42} r={[1510, 480, 330, 430]}><Actor a={{who: 'ronaldo@2009', kit: 'real', number: 7, x: 2120, y: 880, scale: 0.72, moves: [{t: tR - 0.75, x: 2120}, {t: tR - 0.04, x: 1670, ease: 'linear'}], acts: [{t: 0, pose: 'run', expr: 'determined'}, {t: tR, pose: 'siu', expr: 'shout'}, {t: tR + 1.6, pose: 'crossed', expr: 'smug'}]}} t={T} light={LIGHT} /></Erase>}
				<Tower T={T} x={560} n={50} t0={tM} tFall={tFall} side={-1} /><Tower T={T} x={1360} n={46} t0={tR} tFall={tFall + 0.08} side={1} />
				{T > tM && !gone && <Txt x={560} y={170} s={150} fill="#ffd23f">{cnt(50, tM)}</Txt>}{T > tR && !gone && <Txt x={1360} y={210} s={150} fill="#ffd23f">{cnt(46, tR)}</Txt>}
				{T > tFall + 0.4 && <><Tower T={T} x={1120} n={24} t0={tF - 0.2} /><Actor a={{who: 'falcao', kit: 'atletico2014', number: 9, x: 860, y: 890, scale: 0.72, moves: [{t: 0, x: 40}, {t: tFall + 0.4, x: 40}, {t: tF + 0.05, x: 860, ease: 'linear'}], acts: [{t: 0, pose: 'run', expr: 'confused', turn: 0}, {t: tF + 0.2, pose: 'shrug', expr: 'shock', look: [0.6, -0.3]}, {t: w(16, 'twenty-four'), pose: 'pump', expr: 'joy'}]}} t={T} light={LIGHT} /><g transform={`translate(1120,480) scale(${pop(T, w(16, 'twenty-four') - 0.05)})`}><Txt x={0} y={0} s={150} fill="#ffd23f">24</Txt></g></>}
			</g>
		);
	}
	// Iniesta collects, then sits on the throne
	const its: ['WC' | 'EURO' | 'BALL', number, number][] = [['WC', w(17, 'Cup') - 0.1, -350], ['EURO', w(17, 'Euros') - 0.25, -262], ['EURO', w(17, 'Euros') + 0.05, -178], ['BALL', w(17, 'balls') - 0.3, 190], ['BALL', w(17, 'balls'), 320]];
	const kz = camAt([{t: tI, x: 0, y: 0, z: 1}, {t: tI + 0.5, x: 0, y: 0, z: 1.02}, {t: w(17, 'takes'), x: 0, y: 0, z: 1.4}, {t: w(17, 'over') + 0.45, x: 0, y: 0, z: 1}, {t: tK + 2.6, x: 0, y: 0, z: 1.08, e: 'linear'}], T).z;
	const cur = seg(T, tI + 0.1, tI + 0.85, 'inOut');
	return (
		<g transform={`translate(960,560) scale(${kz}) translate(-960,-560)`}>
			<ThroneRoom T={T} />
			<Actor a={{who: 'iniesta', kit: 'spain', number: 6, x: 960, y: 1150, scale: 1.32, acts: [{t: 0, pose: 'hips', expr: 'calm'}, {t: w(17, 'takes') - 0.1, pose: 'wave', expr: 'happy'}, {t: w(17, 'over') + 0.3, pose: 'confident', expr: 'smug'}, {t: its[0][1], pose: 'presenting', expr: 'happy'}, {t: tK - 0.1, pose: 'crossed', expr: 'smug'}, {t: w(18, 'now') - 0.1, pose: 'crossed', expr: 'worried', look: [0.9, 0]}]}} t={T} light={LIGHT} />
			{its.map(([k, t0, dx], i) => T > t0 - 0.12 && <g key={`p${i}`} transform={`translate(${960 + dx * 2},${lerp(420, 0, seg(T, t0 - 0.12, t0 + 0.08, 'out'))})`}><rect x={-62} y={836} width={124} height={26} rx={5} fill="url(#pStone)" stroke={INK} strokeWidth={6} /><rect x={-48} y={862} width={96} height={330} fill="url(#pStone)" stroke={INK} strokeWidth={6} /></g>)}
			{its.map(([k, t0, dx], i) => <g key={i} transform={`translate(${960 + dx * 2},${838 - (1 - pop(T, t0)) * 500}) scale(${pop(T, t0) * 2.1})`}><Icon k={k} /></g>)}
			{T > w(17, 'over') - 0.15 && T < w(17, 'over') + 0.5 && new Array(14).fill(0).map((_, i) => <path key={i} d="M0,-300 V-520" stroke="#ffd23f" strokeWidth={16} strokeLinecap="round" opacity={1 - (T - w(17, 'over') + 0.15) / 0.65} transform={`translate(960,640) rotate(${i * 25.7}) translate(0,${-(T - w(17, 'over') + 0.15) * 700})`} />)}
			{[-1, 1].map((q) => <g key={q} transform={`translate(${960 + q * (480 + cur * 920)},0)`}><rect x={-500} width={1000} height={H + 200} y={-100} fill="#8a1a2a" />{new Array(11).fill(0).map((_, i) => <g key={i}><rect x={-500 + i * 92} y={-100} width={46} height={H + 200} fill="#4d0a18" opacity={0.6} /><rect x={-448 + i * 92} y={-100} width={12} height={H + 200} fill="#e25a68" opacity={0.35} /></g>)}<rect x={-q * 500 - 12} y={-100} width={24} height={H + 200} fill="#e2ab3c" /></g>)}
			{T > tK && <g transform={`translate(960,${lerp(-120, 330, seg(T, tK, tK + 0.25, 'in'))})`}><path d="M-92,20 L-112,-72 L-52,-26 L0,-100 L52,-26 L112,-72 L92,20Z" fill="#ffd23f" stroke={INK} strokeWidth={13} strokeLinejoin="round" /><circle cx={0} cy={-4} r={13} fill="#d3202f" /></g>}
		</g>
	);
};

/* ------------------------------------------------ c4b: Neymar 2015 ------------------------------------------------ */
export const C4b: React.FC<SceneProps> = ({T, W, H}) => {
	const A = L(19);
	const tE = w(20, 'Messis') - 0.05;
	const tS = w(20, 'away', 2) - 0.1;
	const t1 = L(21);
	const t2 = L(22);
	const t3 = L(23);
	const rows = [{name: 'INIESTA', color: '#ffd23f', haul: [{k: 'WC' as const, t: 0}, {k: 'EURO' as const, t: 0}, {k: 'EURO' as const, t: 0}, {k: 'BALL' as const, t: 0}, {k: 'BALL' as const, t: 0}]}, {name: 'NEYMAR', color: '#6fd0ff', t0: A + 0.3, haul: [{k: 'CL' as const, t: w(21, 'Champions')}, {k: 'BALL' as const, t: w(21, 'ball') - 0.2}], out: w(22, 'World') + 0.5}];
	const tCut = tE - 0.4;
	if (T > L(20) - 0.05 && T < tCut) {
		const span = tCut - L(20);
		const k = [L(20) + span * 0.32, L(20) + span * 0.76];
		const i = T < k[0] + span * 0.24 ? 0 : 1;
		return (
			<g>
				<GoalShot key={i} T={T} t0={k[i]} from={i ? k[0] + span * 0.24 : L(20) - 0.05} dir={i ? -1 : 1} who="messi" kit="barca" number={10} light={NIGHT} at={i ? [0.8, 0.9] : [0.86, 0.16]} keeper={{who: 'neuer', kit: 'gkGrey'}} after={[{t: k[i] + 0.5, pose: i ? 'roar' : 'pump', expr: 'shout'}]} colors={['#a50044', '#004d98', '#edbb00', '#dc052d']} zoom={i ? 1.08 : 1} />
				<Score T={T} x={960} y={130} a="BARÇA" b="BAYERN" ca="#a50044" cb="#dc052d" s={[T > k[1] + 0.24 ? 5 : T > k[0] + 0.24 ? 4 : 3, 3]} s0={0.95} label="AGGREGATE 2015" />
			</g>
		);
	}
	if (T < t1) {
		const erased = T > tE;
		return (
			<g>
				<CrowdW T={T} y={330} colors={['#a50044', '#004d98', '#edbb00', '#dc052d']} hop={1.3} dim={0.45} /><Pitch y={740} />
				<Actor a={{who: 'neymar', kit: 'barca', number: 11, x: 760, y: 935, scale: 0.86, moves: stroll(2, 760, 935, 0.86, A - 1, tE + 0.3, 80), acts: [...mood('joy', 5, A - 1, tE + 0.2), {t: tE + 0.3, pose: 'handsOnHead', expr: 'shock', look: [-0.8, 0]}, {t: tE + 1.3, pose: 'nerves', expr: 'worried'}, ...mood('joy', 0, tS + 0.1)]}} t={T} light={NIGHT} />
				<Actor a={{who: 'neuer', kit: 'gkGrey', number: 1, x: 1230, y: 935, scale: 0.86, moves: stroll(5, 1230, 935, 0.86, A - 1, tS, 85), acts: [...mood('gloom', 1, A - 1, tE + 0.4), ...mood('proud', 3, tE + 0.5, tS), {t: tS + 0.1, pose: 'handsOnHead', expr: 'shock'}, {t: tS + 0.9, pose: 'sink', expr: 'cry'}]}} t={T} light={NIGHT} />
				<Erase id="nm" T={T} t0={tE} d={0.5} r={[90, 400, 520, 700]}><Actor a={{who: 'messi', kit: 'barca', number: 10, x: 340, y: 1300, scale: 1.34, acts: [{t: 0, pose: 'pointSky', expr: 'joy'}, ...mood('joy', 1, A + 0.5, tE)]}} t={T} light={NIGHT} /></Erase>
				<Actor a={{who: 'lewandowski', kit: 'bayern', number: 9, x: 1640, y: 1310, scale: 1.34, turn: -0.2, moves: stroll(7, 1640, 1310, 1.34, A - 1, tS, 90), acts: [...mood('gloom', 2, A - 1, tE + 0.4), ...mood('proud', 1, tE + 0.6, tS), {t: tS + 0.1, pose: 'handsOnHead', expr: 'shock'}, {t: tS + 1, pose: 'slump', expr: 'sad'}]}} t={T} light={NIGHT} />
				{T >= tCut && <Score T={T} x={1250} y={160} a="BARÇA" b="BAYERN" ca="#a50044" cb="#dc052d" s={[5, 3]} to={erased ? [3, 3] : undefined} t0={tE + 0.4} s0={0.86} label="AGGREGATE 2015" />}
				{T > tS && <g transform={`translate(960,836) rotate(-3) scale(${1.05 * pop(T, tS)})`}><rect x={-400} y={-74} width={800} height={118} rx={22} fill="#1f9d55" stroke={INK} strokeWidth={12} /><Txt x={0} y={14} s={76} sw={0}>AWAY GOALS: BARÇA</Txt></g>}
				<Throne T={T} rows={rows} />
				{inside(T, A, L(20) - 0.2) && <g transform={`translate(1330,230) scale(${pop(T, A + 0.05)})`}><Txt x={0} y={0} s={230} fill="#6fd0ff">2015</Txt></g>}
			</g>
		);
	}
	if (T < t1 + 1.4)
		return (
			<g>
				<GoalShot T={T} t0={t1 + 0.66} from={t1 - 0.05} who="neymar" kit="barca" number={11} light={NIGHT} at={[0.82, 0.3]} keeper={{who: 'given', kit: 'gkGreen'}} after={[{t: t1 + 1.14, pose: 'pump', expr: 'shout'}]} colors={['#a50044', '#004d98', '#edbb00']} board="#6fd0ff" />
				<Throne T={T} rows={rows} />
			</g>
		);
	if (T < t3)
		return (
			<g>
				<CrowdW T={T} y={300} colors={['#a50044', '#004d98', '#edbb00']} hop={T > t2 ? 0.2 : 2.6} dim={T > t2 ? 0.7 : 0.3} /><Pitch y={740} />
				{T < t2 ? <Lift T={T} t0={w(21, 'Champions') - 0.25} k="CL" k2="BALL" t2={w(21, 'ball') - 0.25} a={{who: 'neymar', kit: 'barca', number: 11, x: 1120, y: 1200, scale: 1.24}} before={[{t: 0, pose: 'roar', expr: 'shout'}]} /> : <Actor a={{who: 'neymar', kit: 'psg', number: 10, x: 1120, y: 1200, scale: 1.24, acts: [{t: 0, pose: 'hips', expr: 'worried'}, {t: w(22, 'Champions') + 0.2, pose: 'protest', expr: 'sad'}, {t: w(22, 'World') + 0.1, pose: 'sink', expr: 'cry'}]}} t={T} light={NIGHT} />}
				{T > t2 && [[1480, 'CL', w(22, 'Champions')], [1720, 'WC', w(22, 'World')]].map(([x, k, t0]) => T > (t0 as number) - 0.2 && <g key={k as string} transform={`translate(${x},660)`}><g transform={`scale(${pop(T, (t0 as number) - 0.2) * 2.3})`} opacity={0.35}><Icon k={k as 'CL'} /></g><path d="M-90,-190 L90,0 M90,-190 L-90,0" stroke="#ff3b2f" strokeWidth={24} strokeLinecap="round" transform={`translate(0,-95) scale(${pop(T, (t0 as number) + 0.15)}) translate(0,95)`} /></g>)}
				<Throne T={T} rows={rows} />
			</g>
		);
	// a door stands open; somebody is on the other side
	const tM = w(23, 'man') - 0.2;
	const open = seg(T, t3, w(23, 'door') + 0.3);
	const z = lerp(1, 1.16, seg(T, t3, L(24), 'linear'));
	return (
		<g transform={`translate(960,560) scale(${z}) translate(-960,-560)`}>
			<defs><linearGradient id="drL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe9ae" /><stop offset="1" stopColor="#ffb84d" /></linearGradient></defs>
			<Paint />
			<Gallery T={T} x={-900} c="#1b2140" />
			<rect x={-200} y={900} width={W + 400} height={400} fill="#0b0f22" />{new Array(12).fill(0).map((_, i) => <path key={i} d={`M960,760 L${-1400 + i * 430},1300`} stroke="#5e6fb0" strokeWidth={4} opacity={0.2} />)}{[930, 985, 1060].map((y) => <path key={y} d={`M-200,${y} H2200`} stroke="#5e6fb0" strokeWidth={4} opacity={0.2} />)}
			<circle cx={960} cy={560} r={820} fill="url(#pLamp)" opacity={0.75 * open} />
			<path d={`M764,900 L${764 - 430 * open},1130 H${1156 + 430 * open} L1156,900Z`} fill="#ffcf7a" opacity={0.6 * open} />
			<rect x={716} y={166} width={488} height={740} fill="url(#pWood)" stroke={INK} strokeWidth={9} /><rect x={740} y={190} width={440} height={716} fill="#2a150b" /><rect x={764} y={214} width={392} height={690} fill="url(#drL)" opacity={0.15 + 0.85 * open} />
			{open > 0.3 && new Array(16).fill(0).map((_, i) => { const q = (random(`dq${i}`) + T * 0.08) % 1; return <circle key={i} cx={620 + random(`dx${i}`) * 680 - q * 60} cy={260 + random(`dy${i}`) * 720 - q * 50} r={2 + 4 * random(`dr${i}`)} fill="#fff3c9" opacity={0.6 * open * Math.sin(q * Math.PI)} />; })}
			{T > tM && <g><clipPath id="drC"><rect x={764} y={214} width={392} height={690} /></clipPath><g clipPath="url(#drC)"><Actor a={{who: 'griezmann', kit: 'suit', x: 1300, y: 912, scale: 0.98, silhouette: SIL, moves: [{t: tM, x: 1300, y: 912, scale: 0.98}, {t: tM + 0.95, x: 960, y: 912, scale: 0.98, ease: 'linear'}], acts: [{t: 0, pose: 'idle', expr: 'calm'}, {t: tM + 1.05, pose: 'crossed', expr: 'smug'}]}} t={T} light={NIGHT} /></g></g>}
			<path d={`M764,214 L${764 + 392 * (1 - open * 0.86)},${214 + 40 * open} V${904 - 0 * open} L764,904Z`} fill="url(#pWood)" stroke={INK} strokeWidth={8} />{[0, 1, 2].map((q) => { const ww = 392 * (1 - open * 0.86); return <rect key={q} x={764 + ww * 0.14} y={270 + q * 208} width={ww * 0.72} height={170} rx={6} fill="none" stroke="#2b1409" strokeWidth={7} opacity={0.75} />; })}<circle cx={764 + 340 * (1 - open * 0.86)} cy={570} r={14} fill="#ffd23f" stroke={INK} strokeWidth={6} />
		</g>
	);
};

