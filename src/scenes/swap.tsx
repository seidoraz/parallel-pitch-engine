/** SwapCountries: a living split screen. Left = Messi's Portuguese life, right = Ronaldo's Argentine life; the divider itself is the camera. */
import React from 'react';
import {random} from 'remotion';
import VO from '../episodes/vo/SwapCountries.json';
import {STYLE} from '../engine/style';
import {clamp, lerp} from '../engine/util';
import {Ball, Trophy} from '../engine/props';
import {Actor, Confetti, Txt, camAt, inside, lineStart, pop, seg, wordClock, type SceneProps, type Vo} from './kit';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const INK = STYLE.outline;
const LIGHT = {dir: [-0.55, -0.6, 0.6] as [number, number, number], rim: '#fff0c8', rimAlpha: 0.7, shadow: '#2a1530', shadowAlpha: 0.22};
const FLOOR = 1500;

const tSwap = at('them') - 0.05;
const tKick = at('spot') + 0.1;
const tGoal = tKick + 0.42;

/** x of the divider at the vertical middle */
const div = (t: number) =>
	camAt([
		{t: 0, x: 540, y: 0, z: 1}, {t: L(2) - 0.25, x: 540, y: 0, z: 1}, {t: L(2) + 0.15, x: 130, y: 0, z: 1, e: 'out'},
		{t: L(3) - 0.25, x: 150, y: 0, z: 1, e: 'linear'}, {t: L(3) + 0.15, x: 950, y: 0, z: 1, e: 'out'},
		{t: L(4) - 0.2, x: 930, y: 0, z: 1, e: 'linear'}, {t: L(4) + 0.15, x: 540, y: 0, z: 1, e: 'out'},
		{t: L(5) - 0.15, x: 540, y: 0, z: 1}, {t: L(5) + 0.25, x: 1240, y: 0, z: 1, e: 'out'},
		{t: L(6) - 0.2, x: 1240, y: 0, z: 1}, {t: L(6) + 0.2, x: -160, y: 0, z: 1, e: 'out'},
		{t: L(9) - 0.2, x: -160, y: 0, z: 1}, {t: L(9) + 0.2, x: 540, y: 0, z: 1, e: 'out'},
	], t).x;

const Rays: React.FC<{cx: number; cy: number; a: string; b: string; T: number}> = ({cx, cy, a, b, T}) => (
	<g>
		<rect width={1080} height={1920} fill={a} />
		<g transform={`translate(${cx},${cy}) rotate(${T * 7})`}>
			{new Array(12).fill(0).map((_, i) => <path key={i} d="M0,0 L-300,-2200 L300,-2200 Z" fill={b} transform={`rotate(${i * 30})`} />)}
		</g>
	</g>
);

const Crowd: React.FC<{T: number; colors: string[]; y?: number; bg: string; hop?: number}> = ({T, colors, y = 560, bg, hop = 1}) => (
	<g>
		<rect y={0} width={1080} height={1920} fill={bg} />
		{new Array(9).fill(0).map((_, r) => (
			<g key={r}>
				<rect x={0} y={y + r * 82} width={1080} height={90} fill="#0a1024" opacity={0.35} />
				{new Array(17).fill(0).map((__, i) => {
					const k = `${r}-${i}`;
					const x = i * 68 + (r % 2) * 34 - 20;
					const h = Math.abs(Math.sin(T * 5 + random(k) * 6)) * 16 * hop;
					return (
						<g key={i} transform={`translate(${x},${y + r * 82 - h})`}>
							<rect x={-26} y={8} width={52} height={70} rx={20} fill={colors[Math.floor(random(`c${k}`) * colors.length)]} />
							<circle r={20} fill={['#f0c6ac', '#c98d63', '#8a5a3c', '#e2b08c'][Math.floor(random(`h${k}`) * 4)]} />
						</g>
					);
				})}
			</g>
		))}
		<rect width={1080} height={1920} fill={bg} opacity={0.42} />
		{[140, 540, 940].map((x) => <circle key={x} cx={x} cy={y - 170} r={150} fill="#fff" opacity={0.10} />)}
	</g>
);
const Pitch: React.FC<{y?: number; c?: string}> = ({y = FLOOR - 190, c = '#3f9a3f'}) => (
	<g>
		<rect y={y} width={1080} height={1920 - y} fill={c} />
		{[0, 2, 4].map((i) => <rect key={i} y={y + i * 100} width={1080} height={100} fill="#fff" opacity={0.07} />)}
		<rect y={y - 60} width={1080} height={64} fill="#101a33" stroke={INK} strokeWidth={8} />
	</g>
);

const Rosario: React.FC<{T: number}> = ({T}) => {
	const cols = ['#f29a8e', '#ffd27a', '#9fd3c7', '#f4f0e2', '#c9a4d6'];
	return (
		<g>
			<rect width={1080} height={1920} fill="#8fd0f5" />
			<circle cx={840} cy={360} r={120} fill="#fff3b8" /><circle cx={840} cy={360} r={210} fill="#fff3b8" opacity={0.35} />
			{[0, 1, 2].map((i) => <ellipse key={i} cx={(200 + i * 420 + T * 14) % 1300 - 80} cy={300 + i * 110} rx={130} ry={34} fill="#fff" opacity={0.85} />)}
			{new Array(5).fill(0).map((_, i) => (
				<g key={i} transform={`translate(${i * 250 - 40},${720 + (i % 2) * 60})`}>
					<rect width={246} height={700} fill={cols[i]} stroke={INK} strokeWidth={9} />
					<rect x={34} y={90} width={70} height={110} fill="#2f5d73" stroke={INK} strokeWidth={8} /><rect x={146} y={90} width={70} height={110} fill="#2f5d73" stroke={INK} strokeWidth={8} />
					<rect x={-10} y={-26} width={266} height={36} fill="#b5533c" stroke={INK} strokeWidth={8} />
				</g>
			))}
			{/* washing line with little albiceleste shirts */}
			<path d="M0,640 Q540,760 1080,630" fill="none" stroke={INK} strokeWidth={6} />
			{[180, 420, 660, 900].map((x, i) => (
				<g key={x} transform={`translate(${x},${694 + (i === 1 || i === 2 ? 6 : -22)}) rotate(${Math.sin(T * 2 + i) * 6})`}>
					<path d="M-46,0 L46,0 L70,30 L46,48 L46,110 L-46,110 L-46,48 L-70,30 Z" fill={i % 2 ? '#fff' : '#8fd0ff'} stroke={INK} strokeWidth={7} />
					{i % 2 === 0 && <path d="M-18,3 V107 M18,3 V107" stroke="#fff" strokeWidth={14} />}
				</g>
			))}
			<rect y={FLOOR - 130} width={1080} height={700} fill="#d9a066" stroke={INK} strokeWidth={9} />
			<rect y={FLOOR - 130} width={1080} height={40} fill="#efc288" />
		</g>
	);
};
const Madeira: React.FC<{T: number; sx: number}> = ({T, sx}) => (
	<g>
		<rect width={1080} height={1920} fill="#ffc978" />
		<circle cx={250} cy={420} r={130} fill="#fff0b0" />
		<rect y={640} width={1080} height={300} fill="#2d8fb8" />
		{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={((i * 260 + T * 40) % 1200) - 100} y={690 + i * 40} width={130} height={8} rx={4} fill="#fff" opacity={0.5} />)}
		<g transform={`translate(${-(sx * 0.35) % 900},0)`}>
			{[0, 1, 2].map((k) => (
				<g key={k} transform={`translate(${k * 900},0)`}>
					<path d="M-60,1500 L-60,900 Q200,540 430,780 Q640,980 840,760 L840,1500 Z" fill="#2f8f57" stroke={INK} strokeWidth={10} />
					{new Array(15).fill(0).map((_, i) => {
						const x = 30 + (i % 5) * 160 + (Math.floor(i / 5) % 2) * 70;
						const y = 930 + Math.floor(i / 5) * 130;
						return <g key={i} transform={`translate(${x},${y})`}><rect width={76} height={62} fill="#fffaf0" stroke={INK} strokeWidth={6} /><path d="M-12,4 L38,-36 L88,4 Z" fill="#e2683c" stroke={INK} strokeWidth={6} /><rect x={26} y={22} width={22} height={40} fill="#3d6f8a" /></g>;
					})}
				</g>
			))}
		</g>
		<rect y={FLOOR - 130} width={1080} height={700} fill="#b9b3a6" stroke={INK} strokeWidth={9} />
		{new Array(16).fill(0).map((_, i) => <path key={i} d="M0,0 q40,-34 80,0" transform={`translate(${((i * 160 - sx) % 1360 + 1360) % 1360 - 140},${FLOOR + 20 + (i % 3) * 110})`} fill="none" stroke="#8f8878" strokeWidth={10} />)}
	</g>
);

const Goals: React.FC<{T: number; x: number; t0: number}> = ({T, x, t0}) => {
	const k = seg(T, t0, t0 + 1.5, 'out');
	return <g transform={`translate(${x},420) scale(${pop(T, t0 - 0.1)})`}><Txt x={0} y={0} s={150} fill="#ffd23f">{Math.round(lerp(1, 800, k))}+</Txt><Txt x={0} y={76} s={62}>GOALS</Txt></g>;
};
const Flag: React.FC<{kind: 'pt' | 'ar'; x: number; y: number; w: number; T: number}> = ({kind, x, y, w, T}) => {
	const h = w * 0.64;
	const n = 12;
	return (
		<g transform={`translate(${x - w / 2},${y})`} shapeRendering="crispEdges">
			<rect x={-14} y={-14} width={w + 28} height={h + 28} rx={14} fill="#fff" stroke={INK} strokeWidth={9} />
			{new Array(n).fill(0).map((_, i) => {
				const dy = Math.sin(T * 5 - i * 0.55) * 0;
				const sw = w / n + 1;
				const xx = (i * w) / n;
				return kind === 'pt' ? <rect key={i} x={xx} y={dy} width={sw} height={h} fill={i < 5 ? '#0f6b3c' : '#d3202f'} /> : <g key={i}><rect x={xx} y={dy} width={sw} height={h / 3 + 1} fill="#8fd0ff" /><rect x={xx} y={dy + h / 3} width={sw} height={h / 3 + 1} fill="#fff" /><rect x={xx} y={dy + (2 * h) / 3} width={sw} height={h / 3} fill="#8fd0ff" /></g>;
			})}
			<circle cx={kind === 'pt' ? (w * 5) / 12 : w / 2} cy={h / 2 + Math.sin(T * 5 - 3) * 5} r={h * 0.15} fill="#ffd23f" stroke={INK} strokeWidth={6} />
		</g>
	);
};

const Left: React.FC<{T: number}> = ({T}) => {
	if (T < L(2)) {
		const sw = T > tSwap + 0.28;
		return (
			<g>
				<Rays cx={270} cy={900} a={sw ? '#0f6b3c' : '#5fb2ea'} b={sw ? '#c21c2b' : '#fff'} T={T} />
				<Actor a={{who: 'messi', kit: sw ? 'portugal' : 'argentina2022', number: 10, x: 265, y: FLOOR + 170, scale: 1.95, turn: 0.35, acts: [{t: 0, pose: 'idle', expr: 'calm', look: [0.4, 0]}, {t: tSwap + 0.2, pose: 'armsOut', expr: 'shock', look: [0, 0.8]}, {t: at('Portuguese') + 0.1, pose: 'shrug', expr: 'smug', look: [0, 0]}]}} t={T} light={LIGHT} />
				{T > L(1) && <g transform={`translate(270,600) scale(${pop(T, at('Portuguese') - 0.05)})`}><Flag kind="pt" x={0} y={-330} w={330} T={T} /></g>}
			</g>
		);
	}
	if (T < L(4) + 0.02) {
		const sx = Math.max(0, T - L(3) + 0.4) * 720;
		return (
			<g>
				<Madeira T={T} sx={sx} />
				{[0, 1, 2].map((i) => {
					const t0 = L(3) + 0.75 + i * 0.72;
					const d = T - t0;
					if (d < -0.8 || d > 1) return null;
					const x = 480 - d * 900;
					return <Actor key={i} a={{who: `extra${i + 3}`, kit: 'mud1978', x, y: FLOOR + 70 + (i % 2) * 40, scale: 1.45, facing: 1, turn: -0.6, acts: [{t: 0, pose: 'run', expr: 'determined', turn: -0.35}, {t: t0 - 0.22, pose: i % 2 ? 'fall' : 'slideTackle', expr: 'shock'}]}} t={T} light={LIGHT} />;
				})}
				<Actor a={{who: 'messi@2009', kit: 'portugal', number: 10, x: 470 + Math.sin(T * 5) * 50, y: FLOOR + 10 - Math.abs(Math.sin(T * 9)) * 14, scale: 1.15, turn: 0.35, acts: [{t: 0, pose: 'run', expr: 'joy', turn: 0}]}} t={T} light={LIGHT} />
				<g transform={`translate(${620 + Math.sin(T * 9) * 36 + Math.sin(T * 5) * 50},${FLOOR - 14})`}><Ball r={34} rot={T * 700} /></g>
			</g>
		);
	}
	if (T < L(5) - 0.1)
		return (
			<g>
				<Crowd T={T} colors={['#a50044', '#004d98', '#edbb00']} bg="#2a0a3a" /><Pitch />
				<Actor a={{who: 'messi@2009', kit: 'barca', number: 10, x: 265, y: FLOOR + 90, scale: 1.75, acts: [{t: 0, pose: 'pointSky', expr: 'joy'}, {t: at('Same', 2) + 0.3, pose: 'fistPump', expr: 'shout'}, {t: at('Different'), pose: 'heart', expr: 'calm', look: [0, -0.5]}]}} t={T} light={LIGHT} />
				{T < at('Different') - 0.05 ? T > at('goals') - 0.3 && <Goals T={T} x={270} t0={at('goals') - 0.2} /> : <g transform={`translate(270,250) scale(${pop(T, at('Different') - 0.05)})`}><Flag kind="pt" x={0} y={0} w={380} T={T} /></g>}
			</g>
		);
	if (T < L(6) + 0.4)
		return (
			<g>
				<Crowd T={T} colors={['#b0102a', '#0f5132', '#b0102a', '#ffd23f']} bg="#1c1440" hop={2} /><Pitch />
				{[[130, 'extra2'], [950, 'pepe' as string]].map(([x], i) => <Actor key={i} a={{who: i ? 'extra5' : 'extra2', kit: 'portugal', x: x as number, y: FLOOR - 40, scale: 1.2, acts: [{t: 0, pose: 'celebrate', expr: 'joy'}]}} t={T + i * 0.3} light={LIGHT} />)}
				<g transform={`translate(540,${470 - 40 * seg(T, at('lifts') - 0.1, at('lifts') + 0.2, 'back')})`}><circle r={330} fill="#ffe27a" opacity={0.25 * seg(T, at('lifts'), at('lifts') + 0.3)} /></g>
				<Actor a={{who: 'messi', kit: 'portugal', number: 10, x: 540, y: FLOOR + 30, scale: 1.6, acts: [{t: 0, pose: 'idle', expr: 'happy'}, {t: at('lifts') - 0.25, pose: 'armsUp', expr: 'shout'}]}} t={T} light={LIGHT} />
				<g transform={`translate(540,${lerp(1500, 640, seg(T, at('lifts') - 0.3, at('lifts'), 'back'))}) scale(1.9)`} opacity={T > at('lifts') - 0.3 ? 1 : 0}><Trophy color="#dfe6f0" /></g>
				<Confetti T={T} t0={at('Euros') - 0.1} W={1080} H={1920} colors={['#d3202f', '#0f6b3c', '#ffd23f']} />
				<g transform={`translate(540,270) scale(${0.8*pop(T, L(5) + 0.1)})`}><Txt x={0} y={0} s={210} fill="#ffd23f">2016</Txt></g>
			</g>
		);
	return (
		<g>
			<Rays cx={270} cy={900} a="#0f6b3c" b="#c21c2b" T={T} />
			<Actor a={{who: 'messi@2022', kit: 'portugal', number: 10, x: 270, y: FLOOR + 170, scale: 1.95, turn: 0.4, acts: [{t: 0, pose: 'crossed', expr: 'smug', look: [0.6, 0]}, {t: at('greatest') - 0.1, pose: 'pointViewer', expr: 'grin', look: [0, 0]}]}} t={T} light={LIGHT} />
			<g transform="translate(250,470) scale(1.7)"><Trophy color="#dfe6f0" /></g>
		</g>
	);
};

const Right: React.FC<{T: number}> = ({T}) => {
	if (T < L(2) - 0.3) {
		const sw = T > tSwap + 0.28;
		return (
			<g>
				<Rays cx={810} cy={900} a={sw ? '#5fb2ea' : '#0f6b3c'} b={sw ? '#fff' : '#c21c2b'} T={-T} />
				<Actor a={{who: 'ronaldo', kit: sw ? 'argentina2022' : 'portugal', number: 7, x: 815, y: FLOOR + 170, scale: 1.95, turn: -0.35, acts: [{t: 0, pose: 'hips', expr: 'smug', look: [-0.4, 0]}, {t: tSwap + 0.2, pose: 'armsOut', expr: 'shock', look: [0, 0.8]}, {t: at('Argentine') - 0.1, pose: 'crossed', expr: 'grin', look: [0, 0]}]}} t={T} light={LIGHT} />
				{T > L(1) && <g transform={`translate(810,600) scale(${pop(T, at('Argentine') - 0.05)})`}><Flag kind="ar" x={0} y={-330} w={330} T={T} /></g>}
			</g>
		);
	}
	if (T < L(4) + 0.02) {
		const ph = ((T - L(2)) % 0.82) / 0.82;
		const hop = Math.sin(ph * Math.PI);
		const grow = 1 + 0.25 * Math.floor((T - L(2)) / 0.82) * 0.5;
		return (
			<g>
				<Rosario T={T} />
				{[210, 940].map((x, i) => <Actor key={x} a={{who: `extra${i + 6}`, kit: 'argentinos1978', x, y: FLOOR + 10, scale: 1.02, turn: i ? -0.6 : 0.6, acts: [{t: 0, pose: 'handsOnHead', expr: 'shock', look: [i ? -0.6 : 0.6, -0.9]}]}} t={T} light={LIGHT} />)}
				<ellipse cx={590} cy={FLOOR + 14} rx={120 - hop * 50} ry={18} fill="#000" opacity={0.28} />
				<Actor a={{who: 'ronaldo@2003', kit: 'argentina', number: 7, x: 590, y: FLOOR - hop * 330 * grow, scale: 1.2, acts: [{t: 0, pose: 'jump', expr: 'joy'}]}} t={T} light={LIGHT} />
				<g transform={`translate(${590 + Math.sin(ph * 6.28) * 30},${FLOOR - 830 - hop * 330 * grow - (1 - hop) * 260})`}><Ball r={38} rot={T * 300} /></g>
			</g>
		);
	}
	if (T < L(6) - 0.3)
		return (
			<g>
				<Crowd T={T + 2} colors={['#fff', '#fff', '#f1f1f5', '#ffd23f']} bg="#20306b" /><Pitch />
				<Actor a={{who: 'ronaldo@2009', kit: 'real', number: 7, x: 815, y: FLOOR + 90, scale: 1.75, acts: [{t: 0, pose: 'armsOut', expr: 'shout'}, {t: at('Same', 2) + 0.3, pose: 'fistPump', expr: 'shout'}, {t: at('Different'), pose: 'heart', expr: 'calm', look: [0, -0.5]}]}} t={T} light={LIGHT} />
				{T < at('Different') - 0.05 ? T > at('goals') - 0.3 && <Goals T={T} x={810} t0={at('goals') - 0.2} /> : <g transform={`translate(810,250) scale(${pop(T, at('Different') + 0.1)})`}><Flag kind="ar" x={0} y={0} w={380} T={T} /></g>}
			</g>
		);
	if (T < at('World') - 0.05) {
		// the penalty: goal and keeper far away, he runs up toward it
		const z = lerp(1, 1.16, seg(T, L(6), tKick, 'inOut'));
		const run = seg(T, L(7) + 0.35, tKick, 'in');
		const f = clamp((T - tKick) / 0.36);
		const gy = 840;
		return (
			<g transform={`translate(540,1000) scale(${z}) translate(-540,-1000)`}>
				<Crowd T={T} y={300} colors={['#8fd0ff', '#fff', '#8fd0ff', '#1b2a6b']} bg="#121a44" hop={T > tGoal ? 2.4 : 0.4} />
				<rect y={gy + 170} width={1080} height={1100} x={0} fill="#358a3c" />
				{[0, 1, 2, 3].map((i) => <path key={i} d={`M${-200},${gy + 200 + i * 190} H1280 V${gy + 295 + i * 190} H-200 Z`} fill="#fff" opacity={0.07} />)}
				<path d={`M-60,${gy + 330} H1140 M40,${gy + 180} L-160,${gy + 700} M1040,${gy + 180} L1240,${gy + 700}`} stroke="#fff" strokeWidth={10} opacity={0.85} />
				<g transform={`translate(540,${gy + 180})`}>
					<g stroke="#fff" strokeWidth={3} opacity={0.55}>{new Array(18).fill(0).map((_, i) => <path key={i} d={`M${-350 + i * 41},-330 V0`} />)}{new Array(9).fill(0).map((_, i) => <path key={i} d={`M-350,${-330 + i * 41} H350`} />)}</g>
					{T > tGoal && <ellipse cx={250} cy={-240} rx={80 * (1 - clamp((T - tGoal) * 2))} ry={60} fill="#fff" opacity={0.6 * (1 - clamp((T - tGoal) * 2))} />}
					<path d="M-355,6 V-335 H355 V6" fill="none" stroke={INK} strokeWidth={30} /><path d="M-355,6 V-335 H355 V6" fill="none" stroke="#fff" strokeWidth={18} />
				</g>
				<Actor a={{who: 'keeper', kit: 'gkGreen', x: 540 - 210 * seg(T, tKick + 0.02, tGoal + 0.1, 'out'), y: gy + 190, scale: 0.42, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: tKick + 0.03, pose: 'leapReach', expr: 'shock'}]}} t={T} light={LIGHT} />
				<g transform={`translate(${lerp(640, 790, f)},${lerp(FLOOR - 80, gy - 60, f) - Math.sin(f * 3.14) * 90}) scale(${lerp(1, 0.42, f)})`}><Ball r={42} rot={T > tKick ? T * 900 : 20} /></g>
				<g transform={`translate(${lerp(-150, 0, run)},${lerp(150, 0, run)})`}>
					<Actor a={{who: 'ronaldo@2021', kit: 'argentina2022', number: 7, x: 400, y: FLOOR + 60, scale: 1.6, turn: 0.5, acts: [{t: 0, pose: 'hips', expr: 'focused', look: [0.5, -0.3]}, {t: L(7) + 0.35, pose: 'run', expr: 'determined', turn: 0.1}, {t: tKick - 0.08, pose: 'kick', expr: 'determined', turn: 0.8}, {t: tGoal + 0.15, pose: 'armsOut', expr: 'shout', turn: 0}]}} t={T} light={LIGHT} />
				</g>
				{inside(T, L(6), L(7) + 0.3) && <g transform={`translate(540,330) scale(${pop(T, L(6) + 0.1)})`}><Txt x={0} y={0} s={210} fill="#ffd23f">2022</Txt></g>}
				{T > tGoal && T < tGoal + 0.2 && <rect width={1080} height={1920} fill="#fff" opacity={0.6 * (1 - (T - tGoal) / 0.2)} />}
			</g>
		);
	}
	if (T < L(9) - 0.2)
		return (
			<g>
				<Rays cx={540} cy={700} a="#e9a91f" b="#ffd86b" T={T * 3} />
				<Actor a={{who: 'ronaldo@2021', kit: 'argentina2022', number: 7, x: 540, y: FLOOR + 60, scale: 1.7, acts: [{t: 0, pose: 'armsUp', expr: 'cry'}]}} t={T} light={LIGHT} />
				<g transform={`translate(540,${560}) scale(${2.4 * pop(T, at('World') - 0.05)})`}><Trophy /></g>
				<Confetti T={T} t0={at('World') - 0.1} W={1080} H={1920} colors={['#8fd0ff', '#fff', '#ffd23f']} n={90} />
			</g>
		);
	return (
		<g>
			<Rays cx={810} cy={900} a="#5fb2ea" b="#fff" T={-T} />
			<Actor a={{who: 'ronaldo@2021', kit: 'argentina2022', number: 7, x: 815, y: FLOOR + 170, scale: 1.95, turn: -0.4, acts: [{t: 0, pose: 'crossed', expr: 'smug', look: [-0.6, 0]}, {t: at('greatest') - 0.1, pose: 'pointViewer', expr: 'grin', look: [0, 0]}]}} t={T} light={LIGHT} />
			<g transform="translate(830,470) scale(1.7)"><Trophy /></g>
		</g>
	);
};

export const SwapScene: React.FC<SceneProps> = ({T, W, H}) => {
	const x = div(T);
	const sl = 46;
	const sh = [tSwap + 0.3, tGoal, at('lifts')].reduce((a, t0) => (T > t0 && T < t0 + 0.4 ? a + Math.sin(T * 100) * 16 * (1 - (T - t0) / 0.4) : a), 0);
	const fly = clamp((T - tSwap) / 0.32);
	return (
		<g transform={`translate(${sh},${sh * 0.6})`}>
			<defs>
				<clipPath id="swL"><path d={`M-40,-40 H${x + sl} L${x - sl},${H + 40} H-40 Z`} /></clipPath>
				<clipPath id="swR"><path d={`M${W + 40},-40 H${x + sl} L${x - sl},${H + 40} H${W + 40} Z`} /></clipPath>
			</defs>
			{x > -60 && <g clipPath="url(#swL)"><Left T={T} /></g>}
			{x < W + 60 && <g clipPath="url(#swR)"><Right T={T} /></g>}
			<path d={`M${x + sl},-40 L${x - sl},${H + 40}`} stroke={INK} strokeWidth={34} /><path d={`M${x + sl},-40 L${x - sl},${H + 40}`} stroke="#fff" strokeWidth={18} />
			{/* the two shirts fly across the divider */}
			{fly > 0 && fly < 1 && [0, 1].map((k) => {
				const u = k ? fly : 1 - fly;
				return (
					<g key={k} transform={`translate(${lerp(270, 810, u)},${1050 - Math.sin(fly * 3.14) * (k ? 380 : -160)}) rotate(${fly * 360 * (k ? 1 : -1)}) scale(2.6)`}>
						<path d="M-46,-55 L46,-55 L76,-20 L48,-4 L48,60 L-48,60 L-48,-4 L-76,-20 Z" fill={k ? '#8fd0ff' : '#b0102a'} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
						{k === 1 && <path d="M-22,-52 V57 M22,-52 V57" stroke="#fff" strokeWidth={16} />}
					</g>
				);
			})}
			{T > tSwap + 0.28 && T < tSwap + 0.5 && <rect width={W} height={H} fill="#fff" opacity={0.7 * (1 - (T - tSwap - 0.28) / 0.22)} />}
		</g>
	);
};
