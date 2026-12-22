/** RonaldoEuro2016: the final as a row of giant dominoes. Pull out the first one and the trophy at the end never falls. */
import React from 'react';
import {random} from 'remotion';
import VO from '../episodes/vo/RonaldoEuro2016.json';
import {STYLE} from '../engine/style';
import {clamp, lerp} from '../engine/util';
import {Ball, Trophy} from '../engine/props';
import {Actor, Confetti, Txt, World, camAt, inside, lineStart, pop, seg, wordClock, type CamK, type SceneProps, type Vo} from './kit';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const INK = STYLE.outline;
const LIGHT = {dir: [-0.55, -0.6, 0.6] as [number, number, number], rim: '#cfe6ff', rimAlpha: 0.8, shadow: '#1a1530', shadowAlpha: 0.28};
const G = 1500;
const CW = 660;
const CH = 1010;
const GAP = 860;
const X = (i: number) => i * GAP;

const tDown = at('goes');
const tPush = at('that') - 0.1; // the chain runs under "that injury won Portugal the trophy"
const tEnd1 = at('trophy') + 0.1;
const tBack = L(3) + 0.02;
const tPluck = at('stays') - 0.1;
const tBench = L(4);
const tBall = L(5);
const tShoot = at('shoots') + 0.02;
const tOver = at('Over') + 0.1;
const tPens = L(8);
const tW = L(9);
const tBest = at('best') - 0.15;

/** falling angle of card i in the real chain (0 = up, 90 = flat) */
const STEP = 0.24;
const fall = (i: number, t: number, t0: number) => {
	const d = t - (t0 + i * STEP);
	if (d <= 0) return 0;
	return Math.min(i === 4 ? 0 : 76, 520 * d * d + 60 * d);
};

const Mini: React.FC<{color: string; y?: number}> = ({color, y = 640}) => (
	<g><rect width={CW} height={CH} fill="#1b2a55" />{new Array(27).fill(0).map((_, i) => <circle key={i} cx={(i % 9) * 80 + (Math.floor(i / 9) % 2) * 40} cy={200 + Math.floor(i / 9) * 74} r={26} fill={i % 3 ? color : '#fff'} opacity={0.5} />)}<rect y={y} width={CW} height={CH} fill="#3f9a3f" /><rect y={y} width={CW} height={14} fill="#fff" opacity={0.8} /></g>
);

type CardP = {id: string; x: number; angle: number; label: string; time?: string; tone?: string; dy?: number; lift?: number; dim?: number; children: React.ReactNode};
const Card: React.FC<CardP> = ({id, x, angle, label, time, tone = '#ffd23f', dy = 0, lift = 0, dim = 0, children}) => (
	<g transform={`translate(${x},${G + dy}) rotate(${angle} ${CW / 2} 0) translate(0,${-lift})`}>
		<rect x={-CW / 2 + 26} y={-CH + 8} width={CW} height={CH} rx={46} fill="#0a0e20" opacity={0.6} />
		<rect x={-CW / 2} y={-CH} width={CW} height={CH} rx={46} fill="#f7f3e8" stroke={INK} strokeWidth={14} />
		<clipPath id={`dc${id}`}><rect x={-CW / 2 + 34} y={-CH + 180} width={CW - 68} height={CH - 214} rx={26} /></clipPath>
		<g clipPath={`url(#dc${id})`}><g transform={`translate(${-CW / 2},${-CH + 150})`}>{children}</g>{dim > 0 && <rect x={-CW / 2} y={-CH} width={CW} height={CH} fill="#20263a" opacity={dim} />}</g>
		<rect x={-CW / 2 + 34} y={-CH + 180} width={CW - 68} height={CH - 214} rx={26} fill="none" stroke={INK} strokeWidth={10} />
		<text y={-CH + 138} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={label.length > 11 ? 84 : 104} fill={INK}>{label}</text>
		{time && <g transform={`translate(${-CW / 2 + 120},${-CH + 262})`}><circle r={82} fill={tone} stroke={INK} strokeWidth={12} /><text y={26} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={time.length > 3 ? 62 : 74} fill={INK}>{time}</text></g>}
	</g>
);

const K: CamK[] = [
	{t: 0, x: X(0), y: G - 600, z: 1.36}, {t: tDown, x: X(0), y: G - 590, z: 1.44, e: 'linear'}, {t: L(1) - 0.05, x: X(0), y: G - 560, z: 1.4, e: 'linear'},
	{t: L(1) + 0.4, x: X(1), y: G - 540, z: 1.24, e: 'inOut'}, {t: tPush - 0.35, x: X(1), y: G - 540, z: 1.3, e: 'linear'}, {t: tPush, x: X(0.55), y: G - 470, z: 0.74, e: 'inOut'},
	{t: tEnd1 - 0.1, x: X(3.7), y: G - 470, z: 0.8, e: 'inOut'}, {t: tBack - 0.05, x: X(4), y: G - 720, z: 0.9, e: 'out'},
	{t: tPluck - 0.05, x: X(0.5), y: G - 500, z: 0.68, e: 'inOut'}, {t: tBench - 0.1, x: X(0.55), y: G - 500, z: 0.7, e: 'linear'}, {t: tBench + 0.5, x: X(2), y: G - 540, z: 1.2, e: 'inOut'}, {t: tBall, x: X(2), y: G - 540, z: 1.28, e: 'linear'},
	{t: tPens, x: X(3.2), y: G - 520, z: 0.8}, {t: tPens + 0.4, x: X(4), y: G - 540, z: 1.2, e: 'out'}, {t: tW, x: X(4), y: G - 540, z: 1.28, e: 'linear'},
	{t: tBest - 0.1, x: X(4), y: G - 540, z: 1.3, e: 'linear'}, {t: tBest + 0.05, x: X(0.6), y: G - 470, z: 0.76, e: 'inOut'}, {t: tBest + 1.25, x: X(3.8), y: G - 480, z: 0.82, e: 'inOut'}, {t: tBest + 1.8, x: X(4), y: G - 720, z: 0.9, e: 'out'},
];

const Chain: React.FC<{T: number}> = ({T}) => {
	const again = T > tBest - 0.1;
	const altOn = T > tPluck && !again;
	const base = again ? tBest + 0.12 : tPush;
	const up = again ? 0 : seg(T, tBack, tBack + 0.75);
	const ang = (i: number) => (altOn ? 0 : fall(i, T, base) * (T > tBack && !again ? 1 - up : 1));
	const plucked = altOn ? T - tPluck : 0;
	const won = again ? T > base + 4 * STEP : T > tEnd1 - 0.12 && T < tBack + 0.1;
	const t4 = again ? base + 4 * STEP : tEnd1 - 0.12;
	const acts = (a: object[]) => a as never;
	return (
		<g>
			{/* 0: the injury */}
			{plucked < 1.1 && <g transform={`translate(${plucked * -900},${-plucked * 2300 + plucked * plucked * 900}) rotate(${-plucked * 90} ${X(0)} ${G - 500})`}>
				<Card id="0" x={X(0)} angle={ang(0)} label={T < tDown + 0.1 ? 'THE FINAL' : 'THE INJURY'} time="8'" tone="#ff5a4e">
					<Mini color="#1b2a6b" />
					<Actor a={{who: 'payet', kit: 'france', number: 8, x: 190, y: 900, scale: 1.1, facing: 1, acts: acts([{t: 0, pose: 'run', expr: 'determined', turn: 0}, {t: tDown + 0.05, pose: 'handsOnHead', expr: 'worried', turn: 0.3}]), moves: [{t: 0, x: 60}, {t: tDown, x: 165}]}} t={T} light={LIGHT} />
					<Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 420, y: 800, scale: 1.12, acts: acts([{t: 0, pose: 'run', expr: 'determined', turn: 0}, {t: tDown - 0.05, pose: 'fall', expr: 'pain'}, {t: tDown + 0.75, pose: 'hurtSlump', expr: 'pain'}])}} t={T} light={LIGHT} />
				</Card>
			</g>}
			<Card id="1" x={X(1)} angle={ang(1)} label={altOn ? 'HE STAYS ON' : 'OFF IN TEARS'} time={altOn ? undefined : "25'"} tone="#8fd0ff">
				<Mini color="#1b2a6b" />
				<Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 330, y: 1080, scale: 1.55, acts: acts([{t: 0, pose: 'cry', expr: 'cry'}, {t: tPluck + 0.15, pose: 'crossed', expr: 'determined'}, {t: tBest - 0.12, pose: 'cry', expr: 'cry'}])}} t={T} light={LIGHT} />
				{/* the moths of the Stade de France */}
				{!altOn && [0, 1, 2, 3].map((i) => { const a = T * (2 + i * 0.4) + i * 2; const land = i === 0; const x = land ? 372 : 330 + Math.sin(a) * 230; const y = land ? 300 + Math.sin(T * 2) * 4 : 300 + Math.cos(a * 1.3) * 170; const f = Math.abs(Math.sin(T * (land ? 5 : 24) + i)); return <g key={i} transform={`translate(${x},${y}) scale(${land ? 1.15 : 0.9})`}><ellipse cx={-14} rx={18 * (0.4 + 0.6 * f)} ry={13} fill="#d9c7a0" stroke={INK} strokeWidth={4} /><ellipse cx={14} rx={18 * (0.4 + 0.6 * f)} ry={13} fill="#d9c7a0" stroke={INK} strokeWidth={4} /><rect x={-4} y={-13} width={8} height={26} rx={4} fill="#5a4326" /></g>; })}
			</Card>
			<Card id="2" x={X(2)} angle={ang(2)} label={altOn ? 'ON THE BENCH' : 'ÉDER COMES ON'} time={altOn ? undefined : "79'"} tone="#5fd68a" dim={0}>
				<Mini color="#b0102a" y={altOn ? 760 : 640} />
				{altOn && <><rect x={30} y={330} width={600} height={330} rx={30} fill="#26345f" stroke={INK} strokeWidth={10} /><rect x={210} y={420} width={240} height={400} rx={50} fill="#c21c2b" stroke={INK} strokeWidth={10} /></>}
				<Actor a={{who: 'eder', kit: 'portugal', number: 9, x: 330, y: altOn ? 1110 : 900, scale: altOn ? 1.35 : 1.15, acts: acts([{t: 0, pose: 'run', expr: 'determined', turn: 0}, {t: tPluck, pose: 'crossed', expr: 'bored', look: [0.5, -0.5]}, {t: at('never') + 0.1, pose: 'crossed', expr: 'sad', look: [0, 0.4]}, {t: tBest - 0.12, pose: 'run', expr: 'determined', turn: 0}])}} t={T} light={LIGHT} />
				{altOn && <><rect x={60} y={730} width={540} height={70} rx={20} fill="#8a94ad" stroke={INK} strokeWidth={10} /><rect x={60} y={800} width={540} height={80} fill="#3a4a78" /></>}
			</Card>
			{!(T > tBall && T < tW) && <Card id="3" x={X(3)} angle={ang(3)} label="GOAL ÉDER" time="109'" dim={altOn ? 0.75 : 0}>
				<Mini color="#b0102a" />
				<Actor a={{who: 'eder', kit: 'portugal', number: 9, x: 300, y: 900, scale: 1.15, acts: acts([{t: 0, pose: 'kick', expr: 'shout', turn: 0}])}} t={(T % 0.9) + 0.02} light={LIGHT} />
				<g transform={`translate(${430 + (T % 0.9) * 260},${830 - (T % 0.9) * 330})`}><Ball r={32} rot={T * 900} /></g>
			</Card>}
			{/* 4: the last card does not fall, it opens into the trophy */}
			{T < tPens - 0.4 || again ? (
				<g>
					{won && <g transform={`translate(${X(4)},${G - 700})`} opacity={clamp((T - t4) * 5)}>{new Array(14).fill(0).map((_, i) => <path key={i} d="M0,0 L-70,-1500 L70,-1500Z" fill="#ffe27a" opacity={0.35} transform={`rotate(${i * 25.7 + T * 24})`} />)}</g>}
					<Card id="4" x={X(4)} angle={won ? Math.sin((T - t4) * 26) * 7 * Math.exp(-(T - t4) * 5) : 0} label="CHAMPIONS" dim={altOn ? 0.75 : 0}>
						<Mini color="#b0102a" /><rect width={CW} height={CH} fill="#0f6b3c" opacity={0.35} />
						<Actor a={{who: again ? 'ronaldo' : 'extra2', kit: 'portugal', number: 7, x: again ? 330 : 170, y: 1040, scale: again ? 1.4 : 1.1, acts: acts([{t: 0, pose: 'armsUp', expr: 'joy'}])}} t={T} light={LIGHT} />
						{!again && <Actor a={{who: 'eder', kit: 'portugal', number: 9, x: 480, y: 1040, scale: 1.15, acts: acts([{t: 0, pose: 'armsUp', expr: 'joy'}])}} t={T + 0.4} light={LIGHT} />}
					</Card>
					<g transform={`translate(${X(4)},${G - (won ? lerp(700, again ? 1010 : 1020, seg(T, t4, t4 + 0.3, 'back')) : 420)}) scale(${won ? lerp(1, 2.5, seg(T, t4, t4 + 0.3, 'back')) : 0})`}><Trophy color="#e6ecf5" /></g>
				</g>
			) : (
				<Card id="5" x={X(4)} angle={0} dy={0} label="FRANCE WIN" time="PENS" tone="#8fa8ff">
					<Mini color="#1b2a6b" /><g transform="translate(330,250) scale(1.05)"><Trophy color="#e6ecf5" /></g>
					<Actor a={{who: 'payet', kit: 'france', number: 8, x: 330, y: 1010, scale: 1.3, acts: acts([{t: 0, pose: 'armsUp', expr: 'joy'}])}} t={T} light={LIGHT} />
				</Card>
			)}
		</g>
	);
};

/** the moment he would have had: 109 minutes, free kick, over the bar */
const FreeKick: React.FC<{T: number}> = ({T}) => {
	const f = clamp((T - tShoot) / (tOver + 0.25 - tShoot));
	const fly = 1 - Math.pow(1 - f, 1.6);
	const z = lerp(1, 1.1, seg(T, tBall, tShoot, 'linear'));
	const sad = T > tOver + 0.15;
	const gy = 860;
	return (
		<g transform={`translate(540,1000) scale(${z}) translate(-540,-1000)`}>
			<rect width={1300} x={-110} height={1920} fill="#0d1536" />
			{[200, 540, 880].map((x) => <g key={x}><circle cx={x} cy={150} r={170} fill="#cfe0ff" opacity={0.12} /><rect x={x - 70} y={120} width={140} height={54} rx={10} fill="#eef4ff" /></g>)}
			{new Array(7).fill(0).map((_, r) => new Array(19).fill(0).map((__, i) => { const k = `${r}-${i}`; return <g key={k} transform={`translate(${i * 66 - 60 + (r % 2) * 33},${330 + r * 80 - Math.abs(Math.sin(T * (sad ? 8 : 3) + random(k) * 6)) * (sad ? 22 : 6)})`}><rect x={-25} y={10} width={50} height={64} rx={18} fill={['#1b2a6b', '#ffffff', '#c60b1e', '#1b2a6b'][Math.floor(random(`c${k}`) * 4)]} /><circle r={20} fill={['#f0c6ac', '#c98d63', '#8a5a3c'][Math.floor(random(`h${k}`) * 3)]} /></g>; }))}
			<rect x={-110} width={1300} y={300} height={600} fill="#0d1536" opacity={0.3} />
			<rect x={-110} y={gy + 90} width={1300} height={1200} fill="#2f8a3a" />{[0, 2, 4].map((i) => <rect key={i} x={-110} y={gy + 110 + i * 130} width={1300} height={130} fill="#fff" opacity={0.06} />)}
			<g transform={`translate(540,${gy + 110})`}><g stroke="#fff" strokeWidth={3} opacity={0.5}>{new Array(16).fill(0).map((_, i) => <path key={i} d={`M${-300 + i * 40},-250 V0`} />)}{new Array(7).fill(0).map((_, i) => <path key={i} d={`M-300,${-250 + i * 40} H300`} />)}</g><path d="M-305,6 V-255 H305 V6" fill="none" stroke={INK} strokeWidth={26} /><path d="M-305,6 V-255 H305 V6" fill="none" stroke="#fff" strokeWidth={15} /></g>
			<Actor a={{who: 'keeper', kit: 'gkYellow', x: 560, y: gy + 122, scale: 0.34, acts: [{t: 0, pose: 'gk', expr: 'focused'}, {t: tOver, pose: 'pointSky', expr: 'laugh'}]}} t={T} light={LIGHT} />
			{[0, 1, 2, 3].map((i) => <Actor key={i} a={{who: ['extra5', 'extra1', 'payet', 'extra8'][i], kit: 'france', x: 300 + i * 105, y: gy + 330 - (T > tShoot + 0.05 && T < tShoot + 0.6 ? 60 * Math.sin(((T - tShoot - 0.05) / 0.55) * Math.PI) : 0), scale: 0.55, acts: [{t: 0, pose: 'hips', expr: 'worried'}, {t: tShoot + 0.05, pose: 'jump', expr: 'scared'}, {t: tOver + 0.2, pose: 'armsUp', expr: 'laugh'}]}} t={T} light={LIGHT} />)}
			<Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 330, y: 1680, scale: 1.55, moves: [{t: 0, x: 250}, {t: at('Of'), x: 250}, {t: tShoot, x: 400}], acts: [{t: 0, pose: 'run', expr: 'determined', turn: 0}, {t: tBall + 0.35, pose: 'armsOut', expr: 'shout', look: [0.4, -0.3]}, {t: at('Free') - 0.1, pose: 'hips', expr: 'focused', look: [0.6, -0.6], turn: 0.4}, {t: at('Of') + 0.1, pose: 'run', expr: 'determined', turn: 0}, {t: tShoot - 0.08, pose: 'kick', expr: 'determined', turn: 0}, {t: tOver + 0.1, pose: 'handsOnHead', expr: 'shock', turn: 0, look: [0, -0.8]}]}} t={T} light={LIGHT} />
			{T > at('ball') - 0.2 && <g transform={`translate(${T < tShoot ? lerp(1200, 600, seg(T, at('ball') - 0.2, at('Ronaldo', 2) + 0.1, 'out')) : lerp(600, 700, fly)},${T < tShoot ? 1640 : lerp(1640, 210, fly)}) scale(${T < tShoot ? 1 : lerp(1, 0.32, fly)})`}><Ball r={50} rot={T * 900} /></g>}
			{T > tOver - 0.05 && <g transform={`translate(540,430) scale(${pop(T, tOver - 0.05) / z}) rotate(-5)`}><Txt x={0} y={0} s={190} fill="#ff4a3d">OVER!</Txt></g>}
			{T < at('Free') && <g transform={`translate(540,360) scale(${pop(T, tBall + 0.05) / z})`}><rect x={-200} y={-120} width={400} height={170} rx={34} fill="#0a0d1a" stroke="#ffd23f" strokeWidth={12} /><Txt x={0} y={20} s={140} sw={0}>109'</Txt></g>}
		</g>
	);
};

export const DominoScene: React.FC<SceneProps> = ({T, W, H}) => {
	const cam = (t: number) => camAt(K, t);
	const hits: [number, number][] = [[tDown + 0.1, 26], ...[0, 1, 2, 3].map((i) => [tPush + i * STEP + 0.3, 14] as [number, number]), [tEnd1 - 0.1, 26], [tPluck, 18], ...[0, 1, 2, 3].map((i) => [tBest + 0.12 + i * STEP + 0.3, 14] as [number, number]), [tPens + 0.35, 14]];
	const fk = inside(T, tBall, tPens);
	const won = inside(T, tEnd1 - 0.1, tBack) ? tEnd1 - 0.1 : tBest + 0.12 + 4 * STEP;
	const wOn = inside(T, tEnd1 - 0.1, tBack) || T > won;
	return (
		<g>
			<defs>
				<radialGradient id="dmBg" cx="0.5" cy="0.4" r="0.8"><stop offset="0" stopColor="#3a4f9c" /><stop offset="0.6" stopColor="#18224f" /><stop offset="1" stopColor="#0a0f28" /></radialGradient>
				<linearGradient id="dmFl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7a4a2a" /><stop offset="1" stopColor="#2f1b12" /></linearGradient>
			</defs>
			{!fk && (
				<g>
					<rect width={W} height={H} fill="url(#dmBg)" />
					<World cam={cam} T={T} W={W} H={H} depth={0.3} blur={false}>{new Array(18).fill(0).map((_, i) => <circle key={i} cx={-500 + i * 150} cy={100 + random(`bk${i}`) * 420} r={40 + random(`bl${i}`) * 70} fill={['#8fb0ff', '#ffd9a0', '#ff8f8f'][i % 3]} opacity={0.13} />)}</World>
					<World cam={cam} T={T} W={W} H={H} hits={hits}>
						<rect x={-3000} y={G - 6} width={10000} height={2600} fill="url(#dmFl)" /><rect x={-3000} y={G - 6} width={10000} height={22} fill="#b9784a" />
						{new Array(24).fill(0).map((_, i) => <path key={i} d={`M${-2600 + i * 330},${G + 60 + (i % 5) * 120} h${220 + (i % 3) * 120}`} stroke="#1f110a" strokeWidth={8} opacity={0.4} />)}
						<Chain T={T} />
						{/* the finger that starts, or removes, the first domino */}
						{(() => {
							const push = (t0: number) => inside(T, t0 - 0.45, t0 + 0.5) ? {x: X(0) - CW / 2 - 60 - 500 * (1 - seg(T, t0 - 0.45, t0, 'out')) - 500 * seg(T, t0 + 0.15, t0 + 0.5), y: G - 860} : null;
							const h = push(tPush) ?? push(tBest + 0.12);
							return h && <g transform={`translate(${h.x},${h.y})`}><path d="M60,-34 Q92,0 60,34 L-120,44 Q-150,120 -260,130 L-900,150 V-150 L-300,-140 Q-180,-120 -120,-46 Z" fill="#e8b48e" stroke={INK} strokeWidth={14} strokeLinejoin="round" /><path d="M34,-22 Q66,-8 58,16 L24,16 Z" fill="#ffe2cf" stroke={INK} strokeWidth={7} /><rect x={-1000} y={-170} width={480} height={340} fill="#1b2a6b" stroke={INK} strokeWidth={14} /></g>;
						})()}
					</World>
				</g>
			)}
			{fk && <FreeKick T={T} />}
			{wOn && <Confetti T={T} t0={won} W={W} H={H} colors={['#d3202f', '#0f6b3c', '#ffd23f']} />}
			{T < tDown + 0.02 && <g transform={`translate(${W / 2},270) scale(${pop(T, 0.02)})`}><Txt x={0} y={0} s={150} fill="#ffd23f">EURO 2016</Txt></g>}
			{inside(T, tPluck - 0.2, tBench) && <g transform={`translate(${W / 2},330) scale(${pop(T, tPluck - 0.2)}) rotate(-3)`}><Txt x={0} y={0} s={160} fill="#ffd23f">NO INJURY</Txt></g>}
			{inside(T, tW, tBest - 0.12) && <g><rect width={W} height={H} fill="#060a1c" opacity={0.9 * seg(T, tW, tW + 0.25)} /><g opacity={seg(T, tW + 0.05, tW + 0.3)} transform={`translate(540,1100) scale(${1.05 + (T - tW) * 0.04}) translate(-540,-1100)`}><circle cx={540} cy={900} r={620} fill="#27407f" opacity={0.6} /><Actor a={{who: 'ronaldo', kit: 'portugal', number: 7, x: 540, y: 2340, scale: 2.9, acts: [{t: 0, pose: 'cry', expr: 'cry'}]}} t={T} light={LIGHT} /></g></g>}
			{[tBall, tPens, tShoot, tBest - 0.1].map((t0) => inside(T, t0, t0 + 0.12) && <rect key={t0} width={W} height={H} fill="#fff" opacity={0.45 * (1 - (T - t0) / 0.12)} />)}
		</g>
	);
};
