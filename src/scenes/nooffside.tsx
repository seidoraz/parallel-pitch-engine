/** NoOffside: slapstick. Hard comic cuts, one absurd addition per line, the goalmouth fills up like a metro carriage. */
import React from 'react';
import {random} from 'remotion';
import VO from '../episodes/vo/NoOffside.json';
import {STYLE} from '../engine/style';
import {clamp, lerp} from '../engine/util';
import {Ball} from '../engine/props';
import {Actor, Txt, camAt, inside, lineStart, pop, seg, wordClock, type SceneProps, type Vo} from './kit';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const INK = STYLE.outline;
const LIGHT = {dir: [-0.55, -0.6, 0.6] as [number, number, number], rim: '#fff6dc', rimAlpha: 0.6, shadow: '#2a1530', shadowAlpha: 0.2};
const G = 1440;
const tSnap = at('no') + 0.02;
const tIn = at('moves') - 0.1;
const tChair = at('chair') - 0.08;
const tDef = at('defender') + 0.1;
const tAll = L(4) + 0.1;
const tMid = L(5);
const tHoof = L(6);
const tScore = L(7);
const tLine = L(8);
const tQ = L(10);

const Sky: React.FC<{T: number; a?: string; b?: string}> = ({T, a = '#4fb4ee', b = '#d6f1ff'}) => (
	<g>
		<defs><linearGradient id={`ns${a.slice(1)}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="0.7" stopColor={b} /></linearGradient></defs>
		<rect x={-600} width={2300} height={1920} fill={`url(#ns${a.slice(1)})`} />
		{[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${((i * 420 + T * 22) % 1700) - 250},${190 + (i % 2) * 170 + i * 30})`}><ellipse rx={130} ry={42} fill="#fff" /><ellipse cx={-40} cy={-30} rx={66} ry={44} fill="#fff" /><ellipse cx={42} cy={-38} rx={54} ry={42} fill="#fff" /></g>)}
	</g>
);
const Grass: React.FC<{y: number}> = ({y}) => (
	<g>
		<rect x={-900} y={y} width={3000} height={1600} fill="#46a83f" />
		{[0, 1, 2, 3].map((i) => <rect key={i} x={-900} y={y + 60 + i * 240 + i * i * 20} width={3000} height={120 + i * 20} fill="#55bb4b" />)}
	</g>
);
const Stand: React.FC<{T: number; y: number; hop?: number}> = ({T, y, hop = 1}) => (
	<g>
		<rect x={-900} y={y - 330} width={3000} height={360} fill="#2a3b66" />
		{[0, 1, 2, 3].map((r) => new Array(34).fill(0).map((_, i) => { const k = `${r}-${i}`; return <g key={k} transform={`translate(${-560 + i * 66 + (r % 2) * 33},${y - 280 + r * 78 - Math.abs(Math.sin(T * 6 + random(k) * 6)) * 12 * hop})`}><rect x={-25} y={8} width={50} height={64} rx={18} fill={['#6cabdd', '#fff', '#c8102e', '#ffd23f', '#034694'][Math.floor(random(`n${k}`) * 5)]} /><circle r={20} fill={['#f0c6ac', '#c98d63', '#8a5a3c'][Math.floor(random(`m${k}`) * 3)]} /></g>; }))}
		<rect x={-900} y={y - 10} width={3000} height={54} fill="#ffd23f" stroke={INK} strokeWidth={8} />
	</g>
);
const GoalBack: React.FC = () => (
	<g transform={`translate(540,${G})`}>
		<rect x={-470} y={-770} width={940} height={770} fill="#1b3a2a" opacity={0.18} />
		<g stroke="#fff" strokeWidth={4} opacity={0.7}>{new Array(19).fill(0).map((_, i) => <path key={i} d={`M${-468 + i * 52},-770 V-10`} />)}{new Array(15).fill(0).map((_, i) => <path key={i} d={`M-470,${-770 + i * 52} H470`} />)}</g>
	</g>
);
const GoalFrame: React.FC = () => (
	<g transform={`translate(540,${G})`}><path d="M-475,16 V-775 H475 V16" fill="none" stroke={INK} strokeWidth={46} strokeLinejoin="round" /><path d="M-475,16 V-775 H475 V16" fill="none" stroke="#fff" strokeWidth={30} strokeLinejoin="round" /></g>
);
const Flag: React.FC<{s?: number}> = ({s = 1}) => (
	<g transform={`scale(${s})`}><rect x={-9} y={-330} width={18} height={350} rx={8} fill="#7a5532" stroke={INK} strokeWidth={7} />
		<g transform="translate(8,-326)">{[0, 1].map((r) => [0, 1].map((c) => <rect key={`${r}${c}`} x={c * 105} y={r * 76} width={106} height={77} fill={(r + c) % 2 ? '#ffd23f' : '#ff3b2f'} />))}<rect width={211} height={153} fill="none" stroke={INK} strokeWidth={8} /></g></g>
);
/** folding chair seen from the front; its seat and apron hide the sitter's legs */
const Chair: React.FC<{c: string; w?: number}> = ({c, w = 250}) => (
	<g>
		<path d={`M${-w / 2 + 16},-190 L${w / 2 - 20},0 M${w / 2 - 16},-190 L${-w / 2 + 20},0`} stroke={INK} strokeWidth={28} strokeLinecap="round" /><path d={`M${-w / 2 + 16},-190 L${w / 2 - 20},0 M${w / 2 - 16},-190 L${-w / 2 + 20},0`} stroke="#c98d4e" strokeWidth={14} strokeLinecap="round" />
		<rect x={-w / 2} y={-240} width={w} height={74} rx={16} fill={c} stroke={INK} strokeWidth={9} />
		{[0, 1, 2, 3].map((i) => <rect key={i} x={-w / 2 + 18 + (i * (w - 20)) / 4} y={-234} width={(w - 20) / 9} height={62} fill="#fff" opacity={0.75} />)}
		{[-1, 1].map((s) => <rect key={s} x={s * (w / 2 + 4) - 22} y={-330} width={44} height={26} rx={12} fill="#c98d4e" stroke={INK} strokeWidth={8} />)}
		{[-1, 1].map((s) => <rect key={s} x={s * (w / 2 + 4) - 7} y={-306} width={14} height={80} fill="#c98d4e" stroke={INK} strokeWidth={6} />)}
	</g>
);

const PACK: [string, string, number, number][] = [
	['kroos', 'real', 150, 40], ['drogba', 'chelsea', 300, 70], ['xavi', 'barca', 60, 120], ['ramos', 'real', 960, 60], ['suarez', 'barca', 820, 130], ['gerrard', 'liverpool', 1020, 150],
	['henry', 'arsenal', 420, 170], ['vinicius', 'real', 660, 175], ['scholes', 'united', 200, 200], ['lewandowski', 'bayern', 900, 220], ['modric', 'real', 520, 235],
];

const Mouth: React.FC<{T: number}> = ({T}) => {
	const all = T > tAll;
	const sh = [tChair, tDef + 0.35].reduce((a, t0) => (inside(T, t0, t0 + 0.4) ? Math.sin(T * 110) * 22 * (1 - (T - t0) / 0.4) : a), 0) + (all ? Math.sin(T * 90) * 7 : 0);
	const c = camAt([{t: L(1), x: 540, y: 1010, z: 1.0}, {t: tIn, x: 520, y: 1000, z: 1.08}, {t: tChair - 0.05, x: 470, y: 1010, z: 1.3}, {t: L(3), x: 480, y: 1010, z: 1.24}, {t: tDef + 0.3, x: 620, y: 1010, z: 1.04}, {t: tAll, x: 540, y: 1010, z: 1.06}, {t: tMid, x: 540, y: 1000, z: 0.96}], T);
	const sit = T > tChair;
	const sit2 = T > tDef + 0.42;
	return (
		<g transform={`translate(${540 + sh},${960}) scale(${c.z}) translate(${-c.x},${-c.y})`}>
			<Sky T={T} /><Stand T={T} y={G - 430} hop={all ? 2.4 : 1} /><Grass y={G - 390} />
			<GoalBack />
			<Actor a={{who: 'keeper', kit: 'gkNeon', x: 650, y: G + 6, scale: 1.32, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: tIn + 0.45, pose: 'idle', expr: 'confused', look: [-0.8, 0]}, {t: tChair, pose: 'shrug', expr: 'shock', look: [-0.7, 0.3]}, {t: tDef + 0.3, pose: 'facepalm', expr: 'pain'}, {t: tAll + 0.35, pose: 'handsOnHead', expr: 'scared', look: [0, 0.2]}]}} t={T} light={LIGHT} />
			<GoalFrame />
			{/* the striker strolls in, then the chair lands under him */}
			<g>
				<Actor a={{who: 'haaland', kit: 'city', number: 9, x: 340, y: G + 50 + (sit ? 150 : 0), scale: 1.4, moves: [{t: 0, x: -320}, {t: tIn - 0.35, x: -320}, {t: tIn + 0.75, x: 340, ease: 'out'}], acts: [{t: 0, pose: 'walk', expr: 'smug', turn: 0}, {t: tIn + 0.7, pose: 'hips', expr: 'smug', turn: 0.4, look: [0.8, 0]}, {t: tChair, pose: 'crossed', expr: 'grin', look: [0.3, 0]}, {t: tDef + 0.4, pose: 'crossed', expr: 'smug', look: [-0.8, 0]}, {t: tAll + 0.4, pose: 'crossed', expr: 'disgust', look: [0, 0]}]}} t={T} light={LIGHT} />
				{T > tChair - 0.16 && <><rect x={190} y={G + 74} width={300} height={260} fill="#4cb045" /><g transform={`translate(340,${lerp(G - 900, G + 90, seg(T, tChair - 0.16, tChair, 'in'))})`}><Chair c="#ff5a4e" /></g></>}
			</g>
			{/* the defender follows, sofa and all */}
			{T > tDef - 0.3 && (
				<g>
					<Actor a={{who: 'terry', kit: 'chelsea', number: 26, x: 960, y: G + 90 + (sit2 ? 150 : 0), scale: 1.4, moves: [{t: 0, x: 1700}, {t: tDef - 0.2, x: 1700}, {t: tDef + 0.4, x: 960, ease: 'out'}], acts: [{t: 0, pose: 'run', expr: 'determined', turn: 0}, {t: tDef + 0.38, pose: 'crossed', expr: 'furious', turn: -0.4, look: [-0.9, 0]}], facing: T < tDef + 0.38 ? -1 : 1}} t={T} light={LIGHT} />
					{sit2 && <><rect x={795} y={G + 112} width={330} height={250} fill="#4cb045" /><g transform={`translate(960,${G + 130})`}><Chair c="#2f6fd6" /></g></>}
				</g>
			)}
			{/* then everyone */}
			{PACK.map(([who, kit, x, dy], i) => {
				const t0 = tAll + 0.06 + i * 0.1;
				if (T < t0) return null;
				const k = pop(T, t0, 0.2);
				const from = i % 2 ? 1500 : -500;
				return <g key={who} transform={`translate(${lerp(from, 0, clamp(k))},${Math.sin(T * 13 + i) * 5})`}><Actor a={{who, kit, x, y: G + 90 + dy * 1.25, scale: 1.3, turn: i % 3 === 0 ? 0.3 : -0.2, acts: [{t: 0, pose: (['armsUp', 'angryTalk', 'jump', 'handsOnHead', 'armsOut', 'point'] as const)[i % 6], expr: (['shout', 'angry', 'joy', 'scared', 'laugh', 'furious'] as const)[i % 6]}]}} t={T} light={LIGHT} /></g>;
			})}
		</g>
	);
};

const Midfield: React.FC<{T: number}> = ({T}) => {
	const d = T - tMid;
	const z = 1 + d * 0.05;
	const sign = pop(T, at('For') - 0.12, 0.3);
	const tw = -200 + d * 560;
	return (
		<g transform={`translate(540,960) scale(${z}) translate(-540,-960)`}>
			<Sky T={T} /><Stand T={0} y={940} hop={0} /><Grass y={980} />
			<ellipse cx={540} cy={1360} rx={420} ry={120} fill="none" stroke="#fff" strokeWidth={16} /><path d="M540,980 V1920" stroke="#fff" strokeWidth={16} /><ellipse cx={540} cy={1360} rx={18} ry={8} fill="#fff" />
			{/* a sheep that lives here now */}
			<g transform={`translate(${840 - d * 26},1240)`}><ellipse cy={62} rx={90} ry={14} fill="#000" opacity={0.2} />{[-34, 26].map((x) => <rect key={x} x={x} y={10} width={16} height={54} fill="#2b2530" />)}<g stroke={INK} strokeWidth={7} fill="#fff"><circle cx={-40} cy={-10} r={36} /><circle cx={40} cy={-10} r={36} /><circle cx={0} cy={-34} r={42} /><circle cx={0} cy={6} r={40} /></g><ellipse cx={-76} cy={-26 + Math.sin(T * 9) * 7} rx={27} ry={34} fill="#2b2530" /><circle cx={-84} cy={-32 + Math.sin(T * 9) * 7} r={5} fill="#fff" /></g>
			<g transform={`translate(${tw},${1500 - Math.abs(Math.sin(d * 5)) * 90}) rotate(${d * 420})`}>{new Array(9).fill(0).map((_, i) => <ellipse key={i} rx={74} ry={30 + (i % 3) * 12} fill="none" stroke={i % 2 ? '#a8763c' : '#7d5426'} strokeWidth={8} transform={`rotate(${i * 21})`} />)}</g>
			<g transform={`translate(420,1420) scale(${sign}) rotate(${-4 + Math.sin(T * 3) * 1.5})`}>
				<rect x={-16} y={-330} width={32} height={340} fill="#8a5a34" stroke={INK} strokeWidth={9} /><rect x={-290} y={-620} width={580} height={310} rx={22} fill="#fff" stroke={INK} strokeWidth={14} /><rect x={-290} y={-620} width={580} height={76} rx={22} fill="#ff3b2f" stroke={INK} strokeWidth={14} />
				<Txt x={0} y={-430} s={122} sw={0} fill="#1b1a26">FOR SALE</Txt><Txt x={0} y={-348} s={48} sw={0} fill="#5a5f72">MIDFIELD · NEVER USED</Txt>
			</g>
		</g>
	);
};

const Hoof: React.FC<{T: number}> = ({T}) => {
	// one long pitch: the ball ping-pongs between two keepers, the camera whips along with it
	const per = 0.88;
	const d = T - tHoof - 0.05;
	const n = Math.max(0, Math.floor(d / per));
	const k0 = clamp(d / per - n);
	const k = lerp(k0, seg(k0, 0, 1), 0.75); // hangs at both ends so each keeper is seen
	const A = 200;
	const B = 3000;
	const dir = n % 2 === 0 ? 1 : -1;
	const bx = dir > 0 ? lerp(A + 130, B - 130, k) : lerp(B - 130, A + 130, k);
	const by = 1400 - Math.sin(k * Math.PI) * 760;
	const cx = lerp(A + 300, B - 300, seg((bx - A) / (B - A), 0.08, 0.92));
	const z = 1.05 - 0.4 * Math.sin(k * Math.PI);
	return (
		<g>
			<Sky T={T} />
			<g transform={`translate(540,1080) scale(${z}) translate(${-cx},-1180)`}>
				<rect x={-1500} y={1400} width={7000} height={2000} fill="#46a83f" />
				{new Array(14).fill(0).map((_, i) => <rect key={i} x={-1500 + i * 500} y={1400} width={250} height={2000} fill="#55bb4b" />)}
				<rect x={-1500} y={1330} width={7000} height={76} fill="#2a3b66" stroke={INK} strokeWidth={8} />
				<path d="M-1500,1560 H5500" stroke="#fff" strokeWidth={14} />
				<g transform="translate(1600,1500) scale(0.95)"><rect x={-16} y={-330} width={32} height={340} fill="#8a5a34" stroke={INK} strokeWidth={9} /><rect x={-230} y={-560} width={460} height={240} rx={22} fill="#fff" stroke={INK} strokeWidth={14} /><Txt x={0} y={-405} s={100} sw={0} fill="#1b1a26">FOR SALE</Txt></g>
				{[[A, 1, 'gkNeon', 'keeper'], [B, -1, 'gkPurple', 'extra5']].map(([x, f, kit, who], i) => {
					const mine = (dir > 0) === (i === 0);
					return <Actor key={i} a={{who: who as string, kit: kit as string, x: x as number, y: 1560, scale: 1.5, facing: f as 1, turn: 0.1, acts: [{t: 0, pose: (mine && k < 0.35) || (!mine && k > 0.86) ? 'kick' : 'gk', expr: 'shout', turn: 0.1}]}} t={T} light={LIGHT} />;
				})}
				<g transform={`translate(${bx},${by})`}>{[1, 2, 3, 4].map((q) => <circle key={q} cx={-dir * q * 60} cy={Math.cos(k * Math.PI) * q * 42 * (dir > 0 ? 1 : 1)} r={46 - q * 8} fill="#fff" opacity={0.35 - q * 0.07} />)}<Ball r={54} rot={T * 1400} /></g>
			</g>
		</g>
	);
};

const Score: React.FC<{T: number}> = ({T}) => {
	const a = Math.round(31 * seg(T, tScore, at('thirty-one') + 0.15, 'out'));
	const b = Math.round(29 * seg(T, tScore, at('twenty-nine') + 0.15, 'out'));
	const bump = (t0: number) => 1 + 0.35 * (1 - seg(T, t0, t0 + 0.25, 'out')) * (T > t0 ? 1 : 0);
	return (
		<g>
			<rect width={1080} height={1920} fill="#131b3a" />
			{new Array(22).fill(0).map((_, r) => new Array(13).fill(0).map((__, i) => <circle key={`${r}${i}`} cx={i * 90} cy={r * 90} r={5} fill="#2b3a75" />))}
			<g transform={`translate(540,760) rotate(${Math.sin(T * 30) * 0.7})`}>
				<rect x={-480} y={-330} width={960} height={620} rx={40} fill="#0a0d1a" stroke="#ffd23f" strokeWidth={16} />
				<Txt x={0} y={-215} s={92} fill="#ffd23f" sw={0}>FULL TIME</Txt>
				<g transform={`translate(-235,170) scale(${bump(at('thirty-one') + 0.15)})`}><Txt x={0} y={0} s={350} sw={0}>{a}</Txt></g><Txt x={0} y={130} s={200} sw={0} fill="#ffd23f">-</Txt><g transform={`translate(235,170) scale(${bump(at('twenty-nine') + 0.15)})`}><Txt x={0} y={0} s={350} sw={0}>{b}</Txt></g>
			</g>
			<Actor a={{who: 'journalist', kit: 'auto', x: 540, y: 1900, scale: 1.5, acts: [{t: 0, pose: 'handsOnHead', expr: 'shock', look: [0, -0.8]}, {t: at('twenty-nine') + 0.15, pose: 'facepalm', expr: 'dazed'}]}} t={T} light={LIGHT} />
		</g>
	);
};

const Beach: React.FC<{T: number}> = ({T}) => {
	const z = lerp(1.35, 1, seg(T, tLine, at('free') - 0.1));
	return (
		<g transform={`translate(540,1100) scale(${z}) translate(-540,-1100)`}>
			<Sky T={T} a="#28b2e6" b="#ffe9b8" />
			<circle cx={830} cy={400} r={130} fill="#fff3b0" /><circle cx={830} cy={400} r={220} fill="#fff3b0" opacity={0.35} />
			<rect x={-300} y={900} width={1700} height={260} fill="#1f9fc4" />{[0, 1, 2].map((i) => <path key={i} d="M-300,0 q60,-26 120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0 t120,0" fill="none" stroke="#fff" strokeWidth={8} opacity={0.6} transform={`translate(${Math.sin(T * 1.2 + i) * 40},${960 + i * 66})`} />)}
			<path d="M-300,1150 Q540,1090 1400,1160 V2300 H-300 Z" fill="#f6d794" stroke={INK} strokeWidth={9} />
			<g transform="translate(130,1220)"><path d="M-20,0 Q30,-330 -10,-620 L26,-624 Q74,-330 30,0 Z" fill="#a8763c" stroke={INK} strokeWidth={9} />{[-150, -110, -60, -20, 25].map((a, i) => <path key={i} d="M0,0 Q130,-70 270,30 Q130,-10 0,0Z" fill="#2f9f57" stroke={INK} strokeWidth={8} transform={`translate(8,-622) rotate(${a + Math.sin(T * 1.6 + i) * 4})`} />)}</g>
			{/* the flag found a second career */}
			<g transform="translate(770,1500) rotate(-5) scale(1.45)"><Flag /></g>
			<Actor a={{who: 'linesman', kit: 'ref', x: 500, y: 1800, scale: 1.75, acts: [{t: 0, pose: 'slump', expr: 'sad'}, {t: at('Finally') - 0.05, pose: 'armsUp', expr: 'joy'}, {t: tQ + 0.05, pose: 'pointViewer', expr: 'grin'}]}} t={T} light={LIGHT} />
			<rect x={300} y={1650} width={400} height={300} fill="#f6d794" /><g transform="translate(500,1680)"><Chair c="#ff8a3d" w={380} /></g>
			<g transform="translate(190,1560)"><rect x={-60} y={0} width={120} height={120} fill="#a8763c" stroke={INK} strokeWidth={9} /><path d="M-34,-110 H34 L22,0 H-22 Z" fill="#ff7bac" stroke={INK} strokeWidth={8} /><path d="M10,-100 L40,-170" stroke="#fff" strokeWidth={9} /><circle cx={36} cy={-108} r={22} fill="#ffd23f" stroke={INK} strokeWidth={7} /></g>
		</g>
	);
};

const Hook: React.FC<{T: number}> = ({T}) => {
	const up = seg(T, 0.02, 0.28, 'back');
	const d = Math.max(0, T - tSnap);
	const z = 1.12 + T * 0.03;
	const sh = d > 0 && d < 0.4 ? Math.sin(T * 100) * 24 * (1 - d / 0.4) : 0;
	return (
		<g transform={`translate(${540 + sh},960) scale(${z}) translate(-540,-960)`}>
			<Sky T={T} /><Stand T={T} y={1030} /><Grass y={1070} />
			<Actor a={{who: 'linesman', kit: 'ref', x: 470, y: 1800, scale: 1.95, acts: [{t: 0, pose: 'pointUp', expr: 'shout'}, {t: tSnap, pose: 'pointUp', expr: 'shock', look: [0.4, -0.9]}, {t: tSnap + 0.45, pose: 'handsOnHead', expr: 'cry'}]}} t={T} light={LIGHT} />
			<g transform={`translate(${556 + d * 700},${730 - d * 900 + d * d * 2300}) rotate(${lerp(-70, 8 + Math.sin(T * 16) * 9 * (d > 0 ? 0 : 1), up) + d * 700})`}><g transform="scale(1.7)"><Flag /></g></g>
			{d > 0 && d < 0.35 && new Array(12).fill(0).map((_, i) => <rect key={i} x={-26} y={-7} width={52} height={14} fill="#a8763c" stroke={INK} strokeWidth={5} transform={`translate(${650 + Math.cos(i) * d * 1500},${700 + Math.sin(i * 1.7) * d * 1300}) rotate(${i * 50 + d * 900})`} />)}
			{d > 0 && <g transform={`translate(540,400) scale(${pop(T, tSnap, 0.2) / z}) rotate(-5)`}><Txt x={0} y={0} s={200} fill="#ffd23f">NO</Txt><Txt x={0} y={150} s={170} fill="#ff4a3d">OFFSIDE</Txt></g>}
		</g>
	);
};

export const NoOffsideScene: React.FC<SceneProps> = ({T, W, H}) => (
	<g>
		{T < L(1) && <Hook T={T} />}
		{inside(T, L(1), tMid) && <Mouth T={T} />}
		{inside(T, tMid, tHoof) && <Midfield T={T} />}
		{inside(T, tHoof, tScore) && <Hoof T={T} />}
		{inside(T, tScore, tLine) && <Score T={T} />}
		{T >= tLine && <Beach T={T} />}
		{inside(T, L(1), tChair - 0.2) && <g transform={`translate(${W / 2},330) scale(${pop(T, L(1) + 0.1)})`}><rect x={-140} y={-105} width={280} height={140} rx={30} fill="#0a0d1a" stroke="#ffd23f" strokeWidth={10} /><Txt x={0} y={12} s={120} sw={0}>1'</Txt></g>}
		{T >= tQ && ([['YES', '#2fbf5a', 300], ['NO', '#ff3b2f', 780]] as [string, string, number][]).map(([w, c, x], i) => <g key={w} transform={`translate(${x},420) scale(${pop(T, tQ + 0.15 + i * 0.2)}) rotate(${i ? 4 : -4})`}><rect x={-190} y={-110} width={380} height={200} rx={40} fill={c} stroke={INK} strokeWidth={14} /><Txt x={0} y={42} s={150} sw={18}>{w}</Txt></g>)}
		{[L(1), tMid, tHoof, tScore, tLine].map((t0) => inside(T, t0, t0 + 0.1) && <rect key={t0} width={W} height={H} fill="#fff" opacity={0.5 * (1 - (T - t0) / 0.1)} />)}
	</g>
);
