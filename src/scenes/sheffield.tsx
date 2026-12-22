/** MaradonaSheffield: a 1978 newspaper that moves. Printed photos act inside the page; at "what if" the page tears and the colour edition starts. */
import React from 'react';
import {random} from 'remotion';
import VO from '../episodes/vo/MaradonaSheffield.json';
import {STYLE} from '../engine/style';
import {clamp, lerp} from '../engine/util';
import {Ball} from '../engine/props';
import {Actor, Txt, World, inside, lineStart, pop, seg, wordClock, camAt, type CamK, type SceneProps, type Vo} from './kit';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const INK = STYLE.outline;
const PINK = '#1f1a17';
const LIGHT = {dir: [-0.55, -0.6, 0.6] as [number, number, number], rim: '#ffffff', rimAlpha: 0.6, shadow: '#1c1a22', shadowAlpha: 0.3};
const SERIF = 'Georgia, "Times New Roman", "DejaVu Serif", serif';

const tRip = at('what') - 0.05;
const tCol = L(6);
const t1 = at('one'), t2 = at('Two', 2), t3 = at('Three'), tG = at('groundsman');
const tHand = L(8);
const tFist = at('God') + 0.1;
const tEnd = L(9);

const Greek: React.FC<{x: number; y: number; w: number; n: number; k?: number}> = ({x, y, w, n, k = 0}) => (
	<g opacity={0.55}>{new Array(n).fill(0).map((_, i) => <rect key={i} x={x} y={y + i * 26} width={w * (i % 6 === 5 ? 0.6 : 0.92 + 0.08 * random(`gk${k}-${i}`))} height={11} fill={PINK} />)}</g>
);
const Head: React.FC<{x: number; y: number; s: number; w?: number; children: React.ReactNode; a?: 'start' | 'middle'}> = ({x, y, s, w, a = 'start', children}) => (
	<text x={x} y={y} fontFamily={SERIF} fontWeight={900} fontSize={s} textLength={w} lengthAdjust="spacingAndGlyphs" textAnchor={a} fill={PINK}>{children}</text>
);
/** a printed photo: its content lives, in newsprint colours with a halftone screen */
const Photo: React.FC<React.PropsWithChildren<{id: string; x: number; y: number; w: number; h: number; bg?: string}>> = ({id, x, y, w, h, bg = '#cfcac0', children}) => (
	<g transform={`translate(${x},${y})`}>
		<clipPath id={`ph${id}`}><rect width={w} height={h} /></clipPath>
		<g clipPath={`url(#ph${id})`}><g filter="url(#sepia)"><rect width={w} height={h} fill={bg} />{children}</g><rect width={w} height={h} fill="url(#dots)" opacity={0.3} /></g>
		<rect width={w} height={h} fill="none" stroke={PINK} strokeWidth={8} />
	</g>
);

const K: CamK[] = [
	{t: 0, x: 705, y: 1000, z: 0.8}, {t: L(1) - 0.1, x: 705, y: 1010, z: 0.825, e: 'linear'}, {t: L(1) + 0.4, x: 1930, y: 800, z: 0.98, e: 'inOut', r: -2}, {t: L(2) - 0.1, x: 1930, y: 810, z: 1.02, e: 'linear', r: -1},
	{t: L(2) + 0.45, x: 705, y: 2120, z: 0.8, e: 'inOut', r: 2}, {t: at('finds') - 0.1, x: 705, y: 2130, z: 0.84, e: 'linear', r: 1}, {t: at('finds') + 0.4, x: 1930, y: 2180, z: 0.98, e: 'inOut'},
	{t: L(3) - 0.05, x: 1930, y: 2200, z: 1.03, e: 'linear'}, {t: L(3) + 0.4, x: 705, y: 3120, z: 0.8, e: 'inOut', r: -2}, {t: L(4) - 0.1, x: 700, y: 3130, z: 0.84, e: 'linear', r: -2},
	{t: L(4) + 0.3, x: 1930, y: 3180, z: 0.98, e: 'inOut'}, {t: tRip, x: 1930, y: 3200, z: 1.03, e: 'linear'},
	{t: tRip + 0.4, x: 1930, y: 3200, z: 1.0},
];

const Page: React.FC<{T: number}> = ({T}) => {
	const fly = seg(T, L(2) + 0.35, at('finds') - 0.1, 'inOut');
	const px = lerp(1030, 250, fly);
	const py = lerp(260, 800, fly) - Math.sin(fly * Math.PI) * 130;
	return (
		<g>
			<rect x={-60} y={-60} width={2620} height={4900} fill="#efe6d2" />
			<rect x={-60} y={-60} width={2620} height={4900} fill="url(#paperN)" opacity={0.5} />
			<Head x={1250} y={170} s={210} a="middle" w={2300}>THE STEEL CITY SPORT</Head>
			<rect x={40} y={210} width={2420} height={8} fill={PINK} /><rect x={40} y={264} width={2420} height={4} fill={PINK} />
			<text x={60} y={252} fontFamily={SERIF} fontSize={36} fill={PINK}>SUMMER 1978</text><text x={2440} y={252} textAnchor="end" fontFamily={SERIF} fontSize={36} fill={PINK}>PRICE 8p</text>
			{/* A: the hook */}
			<Head x={60} y={440} s={170} w={1290}>MARADONA</Head><Head x={60} y={1500} s={150} w={1290}>TO SHEFFIELD?</Head>
			<Photo id="a" x={60} y={480} w={1290} h={880} bg="#a9b4a4">
				<rect y={600} width={1290} height={300} fill="#6f8a5a" /><rect y={430} width={1290} height={180} fill="#8f8f95" />
				{new Array(24).fill(0).map((_, i) => <circle key={i} cx={i * 58} cy={470 + (i % 3) * 40} r={24} fill={i % 2 ? '#d9c2ae' : '#6f5a4a'} />)}
				<Actor a={{who: 'maradona', kit: 'argentinos1978', number: 10, x: 645, y: 1020, scale: 1.45, acts: [{t: 0, pose: 'hips', expr: 'grin', look: [0, 0]}, {t: 0.5, pose: 'armsOut', expr: 'joy', look: [0, -0.9]}]}} t={T} light={LIGHT} />
				<g transform={`translate(${645 + Math.sin(T * 3.2) * 26},${140 - Math.abs(Math.sin(T * 4.6)) * 90})`}><Ball r={46} rot={T * 260} /></g>
			</Photo>
			<Greek x={60} y={1550} w={620} n={5} /><Greek x={720} y={1550} w={620} n={5} k={1} />
			{/* B: second division */}
			<Head x={1420} y={390} s={104} w={1020}>SECOND DIVISION</Head>
			<Photo id="b" x={1420} y={430} w={1020} h={760} bg="#8d929c">
				<path d="M0,300 L140,300 V120 h60 V300 H420 V170 h54 V300 H1020 V760 H0Z" fill="#5a5d66" /><path d="M170,110 q30,-70 -20,-120 M448,160 q34,-60 0,-130" stroke="#c9ccd4" strokeWidth={34} fill="none" opacity={0.7} strokeLinecap="round" />
				<rect y={520} width={1020} height={260} fill="#6c5a45" />
				{[200, 510, 820].map((x, i) => <Actor key={x} a={{who: ['extra4', 'ref_moustache', 'extra7'][i], kit: 'sheffield1978', x, y: 800, scale: 1.08, acts: [{t: 0, pose: i === 1 ? 'crossed' : 'slump', expr: i === 1 ? 'sad' : 'bored'}]}} t={T + i} light={LIGHT} />)}
				{new Array(46).fill(0).map((_, i) => <path key={i} d="M0,0 l-12,56" stroke="#eef1f7" strokeWidth={5} opacity={0.6} transform={`translate(${random(`rb${i}`) * 1060},${(random(`ry${i}`) * 820 + T * 1500) % 820 - 60})`} />)}
			</Photo>
			<Greek x={1420} y={1230} w={490} n={14} k={2} /><Greek x={1950} y={1230} w={490} n={14} k={3} />
			{/* C: the scouting trip */}
			<Head x={60} y={1730 + 60} s={96} w={1290}>MANAGER FLIES TO ARGENTINA</Head>
			<Photo id="c" x={60} y={1830} w={1290} h={900} bg="#b9c4cc">
				<path d="M880,60 q90,-40 160,20 q60,60 10,130 q70,60 0,110 q-80,40 -140,-10 q30,-60 -10,-110 q-60,-70 -20,-140z" fill="#8a8f80" stroke={PINK} strokeWidth={8} />
				<path d="M60,330 q160,-60 270,60 q90,80 20,190 q-70,90 -110,240 l-60,80 q-50,-160 -70,-280 q-90,-110 -50,-290z" fill="#8a8f80" stroke={PINK} strokeWidth={8} />
				<path d={`M1030,260 Q640,40 250,800`} fill="none" stroke={PINK} strokeWidth={9} strokeDasharray="26 22" opacity={0.75} />
				<text x={840} y={400} fontFamily={SERIF} fontWeight={900} fontSize={62} fill={PINK}>SHEFFIELD</text><text x={60} y={300} fontFamily={SERIF} fontWeight={900} fontSize={58} fill={PINK}>ARGENTINA</text>
				<circle cx={1030} cy={260} r={18} fill="#d8202c" stroke={PINK} strokeWidth={6} /><circle cx={250} cy={800} r={18} fill="#d8202c" stroke={PINK} strokeWidth={6} />
				<g transform={`translate(${px},${py}) rotate(${lerp(-8, -48, fly)}) scale(-1.5,1.5)`}><path d="M-90,0 Q0,-34 96,-6 Q104,6 80,12 L-70,14 Z M10,2 L-40,74 L-14,74 L44,6 Z M-84,0 L-110,-46 L-84,-46 L-54,-4 Z" fill="#fff" stroke={PINK} strokeWidth={8} strokeLinejoin="round" /></g>
				<Actor a={{who: 'haslam', kit: 'auto', x: 720, y: 1180, scale: 1.35, acts: [{t: 0, pose: 'thumbsUp', expr: 'joy', look: [-0.5, -0.3]}]}} t={T} light={LIGHT} />
			</Photo>
			{/* D: a seventeen-year-old */}
			<Head x={1420} y={1790} s={120} w={1020}>AGED 17</Head>
			<Photo id="d" x={1420} y={1830} w={1020} h={900} bg="#b8b3a4">
				<rect y={520} width={1020} height={400} fill="#8a7a58" />
				<g transform="translate(0,0)">{[-0.2, 0.5].map((o, i) => { const d = (T * 0.9 + o + i) % 1.4; return <Actor key={i} a={{who: `extra${i + 3}`, kit: 'mud1978', x: 1150 - d * 950, y: 860, scale: 1.1, acts: [{t: 0, pose: d > 0.55 ? 'fall' : 'run', expr: 'shock'}], facing: -1}} t={d} light={LIGHT} />; })}</g>
				<Actor a={{who: 'maradona', kit: 'argentinos1978', number: 10, x: 470 + Math.sin(T * 4) * 46, y: 880 - Math.abs(Math.sin(T * 9)) * 12, scale: 1.25, acts: [{t: 0, pose: 'run', expr: 'joy', turn: 0}]}} t={T} light={LIGHT} />
				<g transform={`translate(${640 + Math.sin(T * 9) * 30},850)`}><Ball r={36} rot={T * 600} /></g>
			</Photo>
			{/* E: the price */}
			<Head x={60} y={2850} s={90} w={1290}>THE ASKING PRICE</Head>
			<g transform={`translate(705,3160) rotate(${-5 + Math.sin(T * 5) * 1.5}) scale(${T > L(3) ? pop(T, at('Two') - 0.1, 0.3) * 1.05 : 1})`}>
				<path d="M-600,-170 H470 L610,0 L470,170 H-600 Z" fill="#fff" stroke={PINK} strokeWidth={14} strokeLinejoin="round" /><circle cx={500} r={28} fill="#efe6d2" stroke={PINK} strokeWidth={12} />
				<text x={-60} y={82} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={230} textLength={960} lengthAdjust="spacingAndGlyphs" fill="#c21c2b">£200,000</text>
			</g>
			<Greek x={60} y={3390} w={1290} n={8} k={5} />
			{[60, 720, 1420, 1950].map((x, i) => <Greek key={x} x={x} y={3700} w={i < 2 ? 620 : 490} n={36} k={20 + i} />)}
			{/* F: the board */}
			<Head x={1420} y={2850} s={100} w={1020}>THE BOARD MEETS</Head>
			<Photo id="f" x={1420} y={2890} w={1020} h={720} bg="#8f8674">
				<rect y={0} width={1020} height={430} fill="#6b5a48" />{[0, 1, 2, 3].map((i) => <rect key={i} x={i * 270 + 20} y={30} width={220} height={360} fill="none" stroke="#4a3d30" strokeWidth={9} />)}
				{[['president', 200], ['agent', 510], ['ref_grey', 820]].map(([w, x], i) => <Actor key={i} a={{who: w as string, kit: i === 2 ? 'suitGrey' : 'suitTie', x: x as number, y: 1010, scale: 1.3, acts: [{t: 0, pose: 'thinking', expr: 'neutral', look: [0, 0.3]}, {t: at('no') - 0.12 + i * 0.04, pose: 'crossed', expr: 'angry'}]}} t={T} light={LIGHT} />)}
				<rect y={560} width={1020} height={180} fill="#4a3428" stroke={PINK} strokeWidth={10} />
			</Photo>
			{T > at('no') - 0.02 && <g transform={`translate(1930,3230) rotate(-14) scale(${lerp(2.4, 1, seg(T, at('no') - 0.02, at('no') + 0.1, 'in'))})`}><rect x={-330} y={-190} width={660} height={360} rx={26} fill="none" stroke="#c21c2b" strokeWidth={34} /><text y={110} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={340} fill="#c21c2b">NO</text></g>}
		</g>
	);
};

/* ------------------------------------------------ colour edition ------------------------------------------------ */
const Rain: React.FC<{T: number; n?: number}> = ({T, n = 90}) => <g>{new Array(n).fill(0).map((_, i) => <path key={i} d="M0,0 l-16,78" stroke="#dbe8ff" strokeWidth={5} strokeLinecap="round" opacity={0.25 + 0.4 * random(`ro${i}`)} transform={`translate(${((random(`rx${i}`) * 1300 - T * 300) % 1300 + 1300) % 1300 - 60},${(random(`rz${i}`) * 2100 + T * (1900 + 600 * random(`rs${i}`))) % 2100 - 90})`} />)}</g>;
const Yorkshire: React.FC<{sx: number; T: number}> = ({sx, T}) => (
	<g>
		<rect width={1080} height={1920} fill="#5d7296" /><rect y={300} width={1080} height={700} fill="#8398b5" opacity={0.6} />
		<g transform={`translate(${-((sx * 0.12) % 1080)},0)`}>{[0, 1].map((k) => <g key={k} transform={`translate(${k * 1080},0)`}><path d="M0,900 Q270,600 540,820 T1080,900 V1300 H0Z" fill="#5f7f5c" />{[90, 330, 610, 900].map((x, i) => <g key={x}><path d={`M${x},1000 L${x + 12},${560 + (i % 2) * 90} H${x + 62} L${x + 74},1000Z`} fill="#8a4b3a" stroke={INK} strokeWidth={9} /><path d={`M${x + 36},${540 + (i % 2) * 90} q${40 + Math.sin(T * 2 + i) * 20},-70 -10,-130 q-40,-60 30,-130`} fill="none" stroke="#dfe4ee" strokeWidth={46} strokeLinecap="round" opacity={0.55} /></g>)}</g>)}</g>
		<g transform={`translate(${-((sx * 0.45) % 1200)},0)`}>{[0, 1, 2].map((k) => <g key={k} transform={`translate(${k * 1200},0)`}><path d="M0,1010 V860 L1200,860 V1010Z" fill="#33405e" /><path d="M-10,860 L600,790 L1210,860 V890 H-10Z" fill="#c8202c" stroke={INK} strokeWidth={9} />
			{new Array(36).fill(0).map((_, i) => { const kk = `y${i}`; return <g key={i} transform={`translate(${(i % 18) * 66 + 20 + (i > 17 ? 33 : 0)},${930 + (i > 17 ? 60 : 0) - Math.abs(Math.sin(T * 6 + random(kk) * 6)) * 12})`}><rect x={-26} y={14} width={52} height={60} rx={16} fill={['#5a5f68', '#8a7a4e', '#d8202c', '#2a2d35'][i % 4]} /><circle r={22} fill="#efc3a6" /><path d="M-26,-6 Q0,-38 28,-6 L36,0 H-26Z" fill={['#6b6258', '#4a4f58', '#7a6a50'][i % 3]} /></g>; })}</g>)}</g>
		<rect y={1040} width={1080} height={900} fill="#6e5636" /><rect y={1040} width={1080} height={26} fill="#fff" opacity={0.7} />
		{new Array(16).fill(0).map((_, i) => <ellipse key={i} cx={((i * 190 - sx) % 1520 + 1520) % 1520 - 200} cy={1130 + (i * 97) % 640} rx={130} ry={24} fill={i % 3 ? '#57432a' : '#8fa3bd'} opacity={0.75} />)}
		{new Array(9).fill(0).map((_, i) => <ellipse key={`g${i}`} cx={((i * 310 + 90 - sx) % 1520 + 1520) % 1520 - 200} cy={1180 + (i * 143) % 600} rx={150} ry={28} fill="#4f8a3c" opacity={0.7} />)}
	</g>
);
const Splash: React.FC<{T: number; t0: number; x: number; y: number}> = ({T, t0, x, y}) => { const d = T - t0; return d < 0 || d > 0.7 ? null : <g>{new Array(18).fill(0).map((_, i) => <ellipse key={i} cx={x + (random(`px${i}`) - 0.5) * 1500 * d} cy={y - (500 + 700 * random(`py${i}`)) * d + 1900 * d * d} rx={12 + 20 * random(`pr${i}`)} ry={12 + 12 * random(`pq${i}`)} fill="#4a371f" stroke={INK} strokeWidth={4} />)}</g>; };
const Mud: React.FC<{x: number; y: number; n: number}> = ({x, y, n}) => <g>{new Array(n).fill(0).map((_, i) => <ellipse key={i} cx={x + (random(`mx${i}`) - 0.5) * 150} cy={y - random(`my${i}`) * 520} rx={7 + 13 * random(`mr${i}`)} ry={6 + 9 * random(`mq${i}`)} fill="#5a4326" opacity={0.95} />)}</g>;

const G = 1560;
const Run: React.FC<{T: number}> = ({T}) => {
	const arrive = seg(T, at('Diego') - 0.25, at('Diego') + 0.15, 'back');
	const go = T > L(7) - 0.1;
	const sx = go ? (T - L(7) + 0.1) * 900 : 0;
	const z = lerp(1.25, 1, seg(T, tCol, at('Diego')));
	const foes: [number, string, string, string][] = [[t1, 'extra3', 'mud1978', 'slideTackle'], [t2, 'ref_moustache', 'mud1978', 'fall'], [t3, 'extra8', 'mud1978', 'slideTackle'], [tG, 'ref_grey', 'coatGrey', 'fall']];
	return (
		<g transform={`translate(540,1100) scale(${z}) translate(-540,-1100)`}>
			<Yorkshire sx={sx} T={T} />
			{[[215, 'extra6'], [870, 'extra4']].map(([x, who], i) => (x as number) - sx > -500 && <Actor key={who} a={{who: who as string, kit: 'mud1978', x: (x as number) - sx, y: G - 90, scale: 1.3, acts: [{t: 0, pose: 'crossed', expr: 'sad', look: [0, 0.4]}, {t: at('Mud'), pose: 'slump', expr: 'bored'}, {t: at('Diego') - 0.1, pose: 'handsOnHead', expr: 'shock', look: [i ? -0.9 : 0.9, 0]}]}} t={T + i * 0.2} light={LIGHT} />)}
			{foes.map(([t0, who, kit, pose], i) => {
				const x = 520 + (t0 - T) * 1150;
				if (!go || x < -700 || x > 1500) return null;
				return (
					<g key={i}>
						<Actor a={{who, kit, x, y: G - 60 + (i % 2) * 130, scale: 1.45, facing: -1, acts: [{t: 0, pose: i === 3 ? 'hips' : 'run', expr: i === 3 ? 'confused' : 'determined'}, {t: t0 - 0.12, pose: pose as 'fall', expr: 'shock'}]}} t={T} light={LIGHT} />
						{i === 3 && T < t0 && <g transform={`translate(${x - 130},${G - 60}) rotate(-8)`}><rect x={-8} y={-560} width={16} height={520} fill="#a8763c" stroke={INK} strokeWidth={7} /><path d="M-60,-60 H60 L44,-30 H-44Z M-50,-30 V20 M-17,-30 V20 M17,-30 V20 M50,-30 V20" fill="#8a8f9a" stroke={INK} strokeWidth={9} /></g>}
						{i === 3 && T >= t0 && <g transform={`translate(${x},${G - 700 - (T - t0) * 700 + (T - t0) ** 2 * 1900}) rotate(${(T - t0) * 600})`}><rect x={-8} y={-260} width={16} height={520} fill="#a8763c" stroke={INK} strokeWidth={7} /></g>}
						<Splash T={T} t0={t0} x={x} y={G + 40} />
					</g>
				);
			})}
			{T > at('Diego') - 0.3 && (
				<g transform={`translate(${lerp(-700, 0, arrive)},0)`}>
					<Actor a={{who: 'maradona', kit: 'sheffield1978', number: 10, x: 520 + (go ? Math.sin(T * 5.2) * 90 : 0), y: G + 40 - (go ? Math.abs(Math.sin(T * 9)) * 18 : 0), scale: 1.6, acts: [{t: 0, pose: 'run', expr: 'joy', turn: 0}, {t: at('Diego') + 0.1, pose: 'hips', expr: 'grin', turn: 0.1}, {t: L(7) - 0.1, pose: 'run', expr: 'joy', turn: 0}]}} t={T} light={LIGHT} />
					{!go && <Mud x={520} y={G + 10} n={16} />}
					<g transform={`translate(${go ? 730 + Math.sin(T * 9) * 40 + Math.sin(T * 5.2) * 90 : 730},${G + 6})`}><Ball r={46} rot={T * 700} /></g>
				</g>
			)}
			{[['Rain', 380], ['Mud', 0], ['Yorkshire', 0]].map(([w], i) => { const t0 = at(w as string); const e = i < 2 ? at(['Mud', 'Yorkshire'][i]) - 0.05 : at('Diego') - 0.35; return inside(T, t0 - 0.05, e) && i === 1 ? <Splash key={w} T={T} t0={t0} x={540} y={1500} /> : null; })}
			<Rain T={T} />
		</g>
	);
};

const HandOfGod: React.FC<{T: number}> = ({T}) => {
	const up = seg(T, tFist - 0.5, tFist, 'out') * (1 - seg(T, tFist + 0.9, tFist + 1.5, 'in'));
	const slow = T > tFist - 0.05;
	const d = Math.max(0, T - tFist);
	const z = 1 + seg(T, tHand, tFist + 0.6) * 0.14;
	return (
		<g transform={`translate(540,900) scale(${z}) translate(-540,-900)`}>
			<Yorkshire sx={400} T={T} />
			<g transform="translate(0,1240)"><g stroke="#fff" strokeWidth={4} opacity={0.5}>{new Array(24).fill(0).map((_, i) => <path key={i} d={`M${560 + i * 40},-720 V0`} />)}{new Array(18).fill(0).map((_, i) => <path key={i} d={`M560,${-720 + i * 42} H1500`} />)}</g><path d="M560,20 V-730 H1500" fill="none" stroke={INK} strokeWidth={44} /><path d="M560,20 V-730 H1500" fill="none" stroke="#fff" strokeWidth={28} /></g>
			{slow && <g transform={`translate(560,${560})`} opacity={0.5 * (1 - seg(T, tFist + 0.8, tFist + 1.3))}>{new Array(14).fill(0).map((_, i) => <path key={i} d="M0,0 L-50,-1500 L50,-1500Z" fill="#ffe27a" transform={`rotate(${i * 25.7 + T * 20})`} />)}</g>}
			<Actor a={{who: 'extra5', kit: 'gkGrey', x: 830, y: G - 10 - up * 230, scale: 1.55, facing: -1, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: tFist - 0.4, pose: 'leapReach', expr: 'determined'}, {t: tFist + 0.15, pose: 'leapReach', expr: 'shock'}]}} t={T} light={LIGHT} />
			<Actor a={{who: 'maradona', kit: 'sheffield1978', number: 10, x: 420, y: G + 20 - up * 420, scale: 1.55, acts: [{t: 0, pose: 'run', expr: 'determined', turn: 0}, {t: tFist - 0.45, pose: 'pointSky', expr: 'shout'}, {t: tFist + 1.3, pose: 'pray', expr: 'smug', look: [0, -0.8]}]}} t={T} light={LIGHT} />
			<g transform={`translate(${d > 0 ? 470 + d * 520 : lerp(-60, 470, seg(T, tHand, tFist, 'linear'))},${d > 0 ? 330 - d * 300 + d * d * 620 : lerp(500, 330, seg(T, tHand, tFist, 'linear'))})`}><Ball r={48} rot={T * 500} /></g>
			{d > 0 && d < 0.3 && <g transform="translate(470,340)">{new Array(10).fill(0).map((_, i) => <path key={i} d="M0,-60 L0,-190" stroke="#ffd23f" strokeWidth={18} strokeLinecap="round" transform={`rotate(${i * 36}) scale(${1 + d * 3})`} />)}</g>}
			<Rain T={T} n={50} />
			{T > at('made') - 0.05 && (
				<g transform={`translate(540,1500) rotate(-9) scale(${lerp(2.2, 1, seg(T, at('made') - 0.05, at('made') + 0.12, 'in')) / z})`}>
					<circle r={300} fill="#e4e8ef" stroke={INK} strokeWidth={18} /><circle r={262} fill="none" stroke="#8a93a4" strokeWidth={12} strokeDasharray="30 16" />
					<Txt x={0} y={-50} s={96} fill="#2a3040" sw={0}>MADE IN</Txt><Txt x={0} y={56} s={108} fill="#c21c2b" sw={0}>SHEFFIELD</Txt><Txt x={0} y={140} s={62} fill="#5a6478" sw={0}>1978</Txt>
				</g>
			)}
		</g>
	);
};

const Final: React.FC<{T: number}> = ({T}) => {
	const k = seg(T, tEnd, tEnd + 0.45, 'out');
	return (
		<g>
			<rect width={1080} height={1920} fill="#7a1420" />{new Array(12).fill(0).map((_, i) => <path key={i} d="M0,0 L-260,-2000 L260,-2000Z" fill="#a11c2b" transform={`translate(540,900) rotate(${i * 30 + T * 8})`} />)}
			<g transform={`translate(540,900) rotate(${(1 - k) * -900 - 4}) scale(${0.2 + 0.8 * k})`}>
				<rect x={-450} y={-650} width={900} height={1400} fill="#f5ecd8" stroke={INK} strokeWidth={12} />
				<text y={-560} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={76} textLength={820} fill={PINK}>THE STEEL CITY SPORT</text><rect x={-410} y={-535} width={820} height={7} fill={PINK} />
				<text y={-390} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={150} textLength={820} lengthAdjust="spacingAndGlyphs" fill={PINK}>GOD SAVE DIEGO</text>
				<clipPath id="fnP"><rect x={-410} y={-350} width={820} height={620} /></clipPath>
				<g clipPath="url(#fnP)"><rect x={-410} y={-350} width={820} height={620} fill="#8fc0ea" /><rect x={-410} y={100} width={820} height={180} fill="#6e5636" />
					<Actor a={{who: 'extra4', kit: 'sheffield1978', x: -270, y: 420, scale: 1.1, acts: [{t: 0, pose: 'armsUp', expr: 'joy'}]}} t={T} light={LIGHT} /><Actor a={{who: 'haslam', kit: 'auto', x: 275, y: 430, scale: 1.1, acts: [{t: 0, pose: 'thumbsUp', expr: 'joy'}]}} t={T} light={LIGHT} />
					<Actor a={{who: 'maradona', kit: 'sheffield1978', number: 10, x: 0, y: 470, scale: 1.4, acts: [{t: 0, pose: 'armsUp', expr: 'grin'}]}} t={T} light={LIGHT} /></g>
				<rect x={-410} y={-350} width={820} height={620} fill="none" stroke={PINK} strokeWidth={8} />
				<g transform={`translate(0,610) rotate(-4) scale(${pop(T, at('two', 2) - 0.1)})`}><rect x={-370} y={-120} width={740} height={200} rx={20} fill="#c21c2b" stroke={INK} strokeWidth={12} /><Txt x={0} y={42} s={168} fill="#ffd23f">£200,000</Txt></g>
			</g>
		</g>
	);
};

export const SheffieldScene: React.FC<SceneProps> = ({T, W, H}) => {
	const tear = seg(T, tRip + 0.25, tCol + 0.02, 'in');
	const edge = new Array(25).fill(0).map((_, i) => [W / 2 + (random(`ed${i}`) - 0.5) * 120, i * 82 - 20]);
	const L1 = `M-60,-60 ${edge.map(([x, y]) => `L${x},${y}`).join(' ')} L-60,${H + 60}Z`;
	const R1 = `M${W + 60},-60 ${edge.map(([x, y]) => `L${x},${y}`).join(' ')} L${W + 60},${H + 60}Z`;
	const crack = seg(T, tRip - 0.02, tRip + 0.25);
	const pageG = (
		<World cam={(t) => camAt(K, t)} T={T} W={W} H={H} hits={[[at('no') + 0.1, 30], [at('Two'), 10], [tRip, 14]]} cy={0.42}><Page T={T} /></World>
	);
	return (
		<g>
			<defs>
				<filter id="sepia" colorInterpolationFilters="sRGB"><feColorMatrix values="0.36 0.62 0.16 0 -0.03 0.33 0.58 0.15 0 -0.04 0.27 0.5 0.13 0 -0.05 0 0 0 1 0" /></filter>
				<pattern id="dots" width={13} height={13} patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><circle cx={6} cy={6} r={3.4} fill="#1f1a17" /></pattern>
				<pattern id="paperN" width={220} height={220} patternUnits="userSpaceOnUse">{new Array(40).fill(0).map((_, i) => <circle key={i} cx={random(`pn${i}`) * 220} cy={random(`pm${i}`) * 220} r={1 + 2 * random(`po${i}`)} fill="#bfae8a" />)}</pattern>
				<clipPath id="tl"><path d={L1} /></clipPath><clipPath id="tr"><path d={R1} /></clipPath>
			</defs>
			<rect width={W} height={H} fill="#3a2a20" />
			{T < tRip && pageG}
			{T >= tRip && T < tHand && <Run T={T} />}
			{T >= tRip && T < tCol + 0.05 && [0, 1].map((s) => (
				<g key={s} transform={`translate(${(s ? 1 : -1) * tear * 900},${tear * 260}) rotate(${(s ? 1 : -1) * tear * 24} ${W / 2} ${H})`}>
					<g clipPath={`url(#${s ? 'tr' : 'tl'})`}>{pageG}</g>
					<path d={`M${edge.slice(0, Math.max(2, Math.round(25 * crack))).map(([x, y]) => `${x},${y}`).join(' L')}`} fill="none" stroke="#fffdf6" strokeWidth={26} strokeLinejoin="round" />
				</g>
			))}
			{T >= tHand && T < tEnd && <HandOfGod T={T} />}
			{T >= tEnd && <Final T={T} />}
			{inside(T, tRip, tCol - 0.05) && <g transform={`translate(${W / 2},330) scale(${pop(T, tRip + 0.05)}) rotate(-3)`}><Txt x={0} y={0} s={190} fill="#ffd23f">WHAT IF</Txt><Txt x={0} y={130} s={130}>THEY PAID?</Txt></g>}
			{[tHand, tEnd, tFist].map((t0) => inside(T, t0, t0 + 0.12) && <rect key={t0} width={W} height={H} fill="#fff" opacity={0.6 * (1 - (T - t0) / 0.12)} />)}
		</g>
	);
};
