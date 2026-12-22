/**
 * AnfieldCorner: one corner kick, shot like a bullet-time film. A real 3D stadium, two clocks: `sim` (the players) can stop,
 * rewind and branch while the camera keeps flying on `T`.
 */
import React from 'react';
import VO from '../episodes/vo/AnfieldCorner.json';
import {KITS} from '../cast';
import {STYLE} from '../engine/style';
import {clamp, ease, lerp, type EaseName} from '../engine/util';
import {World3D, type ArenaPlayer} from '../world/World3D';
import {Projector, type V} from '../world/math3d';
import {Actor, Txt, inside, lineStart, pop, seg, wordClock, type SceneProps, type Vo} from './kit';

const vo = VO as unknown as Vo;
const at = wordClock(vo);
const L = (i: number) => lineStart(vo, i);
const INK = STYLE.outline;

const tStop = at('Stop') - 0.02;
const tGo = at('Trent') - 0.02;
const tKick = at('Whips') + 0.1;
const tOrigi = tKick + 0.8;
const tRel = at('Liverpool') - 0.12;
const tGoal = tRel + 0.4;
const tRew = L(6) + 0.05;
const tMid = tRew + 0.75;
const tAlt = L(7) - 0.05;
const tHead = at('clears') + 0.02;
const tMessi = at('Messi') + 0.1;
const tShot = at('Barcelona', 2) + 0.15;
const tIn = tShot + 0.45;
const tLast = L(10);
const BACK = 0.36; // how far before Origi's contact the rewind stops

/** players' clock: freezes at "Stop", freezes on Origi, runs backwards after "what if" */
const sim = (t: number) => {
	const f0 = tStop;
	const s1 = (u: number) => f0 + (u - tGo); // after the first freeze
	if (t < f0) return t;
	if (t < tGo) return f0;
	if (t < tOrigi) return s1(t);
	const sO = s1(tOrigi);
	if (t < tRel) return sO + (t - tOrigi) * 0.03;
	if (t < tRew) return sO + (t - tRel);
	const top = sO + (tRew - tRel);
	return lerp(top, sO - BACK, seg(t, tRew, tMid));
};
const S0 = tStop;
const sTurn = S0 + (at('Turns') - tGo);
const sKick = S0 + (tKick - tGo);
const sO = S0 + (tOrigi - tGo);
const sGoal = sO + (tGoal - tRel);

const CORNER: V = [51.9, 0.12, 33.4];
const ORIGI: [number, number] = [46.6, 3.2];
const mixV = (a: V, b: V, k: number): V => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const ballAt = (s: number): V => {
	if (s < sKick) return CORNER;
	if (s < sO) {
		const k = (s - sKick) / (sO - sKick);
		const p = mixV(CORNER, [ORIGI[0] + 0.6, 0.5, ORIGI[1] - 0.2], k);
		return [p[0], p[1] + Math.sin(k * Math.PI) * 1.1, p[2]];
	}
	return mixV([ORIGI[0] + 0.6, 0.5, ORIGI[1] - 0.2], [53.6, 1.9, 1.6], clamp((s - sO) / (sGoal - sO)));
};
const path = (keys: [number, number, number][], t: number, e: EaseName = 'linear') => {
	if (t <= keys[0][0]) return {p: [keys[0][1], keys[0][2]] as [number, number], v: 0, h: null as number | null};
	for (let i = 0; i < keys.length - 1; i++) if (t < keys[i + 1][0]) {
		const [a, b] = [keys[i], keys[i + 1]];
		const k = ease(e, (t - a[0]) / (b[0] - a[0]));
		const d = Math.hypot(b[1] - a[1], b[2] - a[2]);
		return {p: [lerp(a[1], b[1], k), lerp(a[2], b[2], k)] as [number, number], v: d / (b[0] - a[0]), h: d > 0.05 ? (Math.atan2(b[2] - a[2], b[1] - a[1]) * 180) / Math.PI : null};
	}
	const l = keys[keys.length - 1];
	return {p: [l[1], l[2]] as [number, number], v: 0, h: null};
};

const BARCA: {who: string; n: number; at: [number, number]; h: number; pose: string; expr: string}[] = [
	{who: 'pique', n: 3, at: [47.4, -0.6], h: 215, pose: 'angryTalk', expr: 'angry'},
	{who: 'extra3', n: 15, at: [45.6, -3.4], h: 60, pose: 'talk', expr: 'neutral'},
	{who: 'extra6', n: 18, at: [44.8, -6.4], h: 80, pose: 'walk', expr: 'bored'},
	{who: 'extra1', n: 5, at: [42.2, 3.0], h: 170, pose: 'hips', expr: 'bored'},
	{who: 'extra7', n: 22, at: [41.0, -2.0], h: 25, pose: 'shrug', expr: 'confused'},
	{who: 'suarez', n: 9, at: [38.2, 1.0], h: 190, pose: 'angryTalk', expr: 'angry'},
];

/** what each keyframe camera looks at, on the viewer's clock */
type CK = {t: number; p: V; q: V; f: number; e?: EaseName; r?: number};
const messiX = (t: number) => lerp(9, -39, clamp((t - tMessi) / (tShot - tMessi)));
const messiZ = (t: number) => lerp(-9, -1.5, clamp((t - tMessi) / (tShot - tMessi)));
const CAM: CK[] = [
	{t: 0, p: [53.0, 1.7, 40.2], q: [45.4, 0.7, 1.0], f: 31},
	{t: L(1), p: [53.1, 1.7, 39.6], q: [45.6, 0.7, 1.0], f: 30, e: 'linear'},
	{t: tStop, p: [53.2, 1.6, 38.8], q: [45.6, 0.6, 1.0], f: 30, e: 'linear'},
	{t: tStop + 1.0, p: [39.4, 2.1, 11.6], q: [45.6, 0.95, 1.6], f: 36, e: 'inOut'},
	{t: L(3), p: [37.6, 1.7, 5.0], q: [46.0, 1.0, 0.8], f: 36, e: 'linear'},
	{t: tGo - 0.15, p: [39.2, 1.5, -7.6], q: [46.2, 1.05, -0.6], f: 34, e: 'inOut'},
	{t: tGo + 0.35, p: [46.6, 1.4, 38.0], q: [50.5, 0.95, 32.9], f: 36, e: 'out'},
	{t: tKick - 0.05, p: [46.4, 1.3, 37.6], q: [51.0, 0.9, 33.2], f: 33, e: 'linear'},
	{t: tOrigi - 0.05, p: [41.6, 1.4, 7.8], q: [46.8, 0.95, 3.0], f: 34, e: 'inOut'},
	{t: tRel, p: [42.6, 1.2, -1.0], q: [46.9, 1.0, 3.2], f: 35, e: 'inOut'},
	{t: tGoal + 0.1, p: [40.4, 1.9, 6.7], q: [51.0, 0.9, 1.4], f: 36, e: 'out'},
	{t: tRew, p: [40.0, 1.9, 6.9], q: [51.0, 0.9, 1.4], f: 35, e: 'linear'},
	{t: tMid, p: [41.0, 1.8, 7.4], q: [47.0, 1.1, 2.4], f: 36, e: 'inOut'},
	{t: tAlt, p: [41.2, 1.6, 7.8], q: [47.0, 1.1, 2.2], f: 35, e: 'linear'},
	{t: tHead, p: [41.6, 1.3, 7.9], q: [46.4, 1.35, 3.8], f: 32, e: 'inOut'},
	{t: tHead + 0.4, p: [41.4, 1.3, 8.2], q: [46.0, 2.0, 4.0], f: 38, e: 'out'},
	{t: tMessi, p: [16.5, 2.4, -6.6], q: [4, 0.9, -9.6], f: 36, e: 'inOut'},
	{t: tShot, p: [-29.6, 1.9, 1.0], q: [-50, 0.6, -1.9], f: 32, e: 'inOut'},
	{t: tIn, p: [-30.2, 1.8, 1.0], q: [-50, 0.6, -1.8], f: 32, e: 'linear'},
	{t: tLast, p: [-32.6, 1.7, 0.6], q: [-46, 0.8, -1.7], f: 33, e: 'linear'},
];
const camera = (t: number) => {
	let i = 0;
	while (i < CAM.length - 1 && CAM[i + 1].t <= t) i++;
	const a = CAM[i];
	const b = CAM[Math.min(i + 1, CAM.length - 1)];
	const k = a === b ? 0 : ease(b.e ?? 'inOut', clamp((t - a.t) / (b.t - a.t)));
	let pos = mixV(a.p, b.p, k);
	let target = mixV(a.q, b.q, k);
	if (t > tMessi && t < tShot) {
		// ride behind Messi into the empty half
		const w = seg(t, tMessi, tMessi + 0.25) * (1 - seg(t, tShot - 0.3, tShot));
		pos = mixV(pos, [messiX(t) + 7.2, 2.0, messiZ(t) + 1.5], w);
		target = mixV(target, [messiX(t) - 9, 0.7, messiZ(t) - 0.4], w);
	}
	const n = Math.sin(t * 1.3) * 0.035;
	return {pos: [pos[0] + n, pos[1] + Math.sin(t * 1.7) * 0.02, pos[2] + Math.cos(t * 1.1) * 0.035] as V, target, fov: lerp(a.f, b.f, k), roll: Math.sin(t * 0.7) * 0.6};
};

const Tag: React.FC<{x: number; y: number; s: number; k: number}> = ({x, y, s, k}) => (
	<g transform={`translate(${x},${y}) scale(${s * k})`}>
		<path d="M-64,0 Q0,-62 64,0 Q0,62 -64,0 Z" fill="#fff" stroke={INK} strokeWidth={13} /><circle r={24} fill="#3a2a1e" stroke={INK} strokeWidth={8} />
		<path d="M-66,52 L66,-52" stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d="M-66,52 L66,-52" stroke="#ff2f2f" strokeWidth={18} strokeLinecap="round" />
	</g>
);

export const AnfieldScene: React.FC<SceneProps> = ({T, W, H}) => {
	const alt = T >= tAlt;
	const s = sim(T);
	const cam = camera(T);
	const P = new Projector(cam, W, H);
	const q15 = (x: number) => Math.floor(x * 15) / 15;
	const kit = (k: string, number?: number) => ({...KITS[k], number});
	const pl: ArenaPlayer[] = [];
	const far = alt && T > tHead + 0.7;
	if (!far) {
		// Trent: walks away from the ball, turns, whips it in
		const tr = path([[S0 + 0.35, 51.3, 34.2], [sTurn, 49.7, 31.4], [sTurn + 0.12, 49.7, 31.4], [sKick - 0.05, 51.4, 33.9]], s);
		pl.push({who: 'trent', kit: kit('liverpool', 66), at: tr.p, heading: s < S0 + 0.35 ? 250 : tr.h ?? 262, pose: s > sKick - 0.08 && s < sKick + 0.4 ? 'kick' : tr.v > 2.6 ? 'run' : tr.v > 0.4 ? 'walk' : 'hips', expr: s > sTurn ? 'determined' : 'calm', poseT: q15(s)});
		pl.push({who: 'extra8', kit: kit('liverpool', 23), at: path([[0, 45.5, 31.0], [S0 + 2.4, 48.6, 32.4]], s).p, heading: 25, pose: 'walk', expr: 'neutral', poseT: q15(s)});
		// Origi: alone at the near post
		const oC = !alt && s > sO - 0.1;
		pl.push({who: 'origi', kit: kit('liverpool', 27), at: ORIGI, heading: s > sKick + 0.3 ? 20 : 95, pose: oC && s < sGoal + 0.25 ? 'kick' : oC ? 'armsOut' : 'idle', expr: oC && s > sGoal ? 'shout' : alt && T > tHead ? 'shock' : 'focused', poseT: q15(oC ? s - (sO - 0.1) : s)});
		pl.push({who: 'mane', kit: kit('liverpool', 10), at: [43.6, -5.2], heading: 40, pose: s > sGoal ? 'armsUp' : 'idle', expr: 'focused', poseT: q15(s)});
		pl.push({who: 'terstegen', kit: kit('gkGreen', 1), at: s > sO + 0.1 && !alt ? [51.2, lerp(0.2, 1.5, clamp((s - sO - 0.1) / 0.3))] : [51.3, 0.2], heading: s > sKick + 0.45 ? 160 : 190, pose: s > sO + 0.1 && !alt ? 'leapReach' : s > sKick + 0.4 ? 'gk' : 'point', expr: s > sKick + 0.4 ? 'shock' : 'shout', poseT: q15(s)});
		BARCA.forEach((b, i) => {
			let p = b.at;
			let h = b.h;
			let pose = b.pose;
			let expr = b.expr;
			let pt = s + i;
			if (i === 0 && alt) {
				// the branch: Piqué looks up, two strides, header
				const k = clamp((T - tAlt) / (tHead - tAlt));
				p = [lerp(47.4, ORIGI[0] - 0.5, k), lerp(-0.6, ORIGI[1] + 1.3, k)];
				h = 85;
				pose = T > tHead - 0.28 && T < tHead + 0.4 ? 'jump' : 'run';
				expr = 'determined';
				pt = T;
			} else if (alt && T > tHead) {
				h = 180; pose = 'run'; expr = 'determined'; pt = T + i; p = [p[0] - (T - tHead) * 5, p[1]];
			} else if (s > sGoal) {
				pose = i % 2 ? 'handsOnHead' : 'slump'; expr = 'dread';
			}
			pl.push({who: b.who, kit: kit('barca2019away', b.n), at: p, heading: h, pose, expr, poseT: q15(pt)});
		});
	}
	if (alt && T > tHead) {
		const run = T > tMessi - 0.05;
		pl.unshift({who: 'messi', kit: kit('barca2019away', 10), at: run ? [messiX(T), messiZ(T)] : [9, -9], heading: T > tIn + 0.1 ? 60 : run ? 171 : 0, pose: T > tIn + 0.15 ? 'pointSky' : T > tShot - 0.05 ? 'kick' : run ? 'run' : 'idle', expr: T > tIn ? 'joy' : 'determined', poseT: q15(T > tShot - 0.05 && T < tIn + 0.15 ? T - tShot + 0.05 : T)});
		pl.push({who: 'keeper', kit: kit('gkBlack', 13), at: [lerp(-50.6, -47.8, seg(T, tMessi, tShot)), lerp(0, T > tShot ? 1.6 : 0, clamp((T - tShot) / 0.35))], heading: 0, pose: T > tShot + 0.05 ? 'leapReach' : 'gk', expr: T > tIn ? 'dread' : 'shock', poseT: q15(T)});
	}
	// the ball
	let ball: V = ballAt(s);
	if (alt) {
		const from = ballAt(sO - BACK);
		const hp: V = [ORIGI[0] - 0.4, 2.35, ORIGI[1] + 1.7];
		if (T < tHead) ball = mixV(from, hp, clamp((T - tAlt) / (tHead - tAlt)));
		else if (T < tMessi) {
			const k = (T - tHead) / (tMessi - tHead);
			ball = mixV(hp, [8.2, 0.15, -8.9], k);
			ball[1] += Math.sin(k * Math.PI) * 9;
		} else if (T < tShot) ball = [messiX(T) - 0.7 - Math.abs(Math.sin(T * 7)) * 0.5, 0.12, messiZ(T) + 0.15];
		else ball = mixV([messiX(tShot) - 0.9, 0.12, messiZ(tShot)], [-53.4, 1.7, -2.9], clamp((T - tShot) / (tIn - tShot)));
	}
	const frozen = inside(T, tStop, tGo) || inside(T, tOrigi, tRel) || inside(T, tMid, tAlt);
	const cu = inside(T, tMid + 0.05, tAlt);
	const cu2 = T >= tLast;
	const shakes: [number, number][] = [[tStop, 12], [tGoal, 26], [tHead, 24], [tIn, 28]];
	const sh = shakes.reduce((a, [t0, amp]) => (inside(T, t0, t0 + 0.45) ? a + Math.sin(T * 105) * amp * (1 - (T - t0) / 0.45) : a), 0);
	const oP = P.p([ORIGI[0], 0.02, ORIGI[1]]);
	return (
		<g>
			<g transform={`translate(${sh},${sh * 0.7})`}>
				<World3D stadium="anfield" time="night" crowd={0.97} crowdColors={['#c8102e', '#e02238', '#ffffff', '#c8102e', '#7a0a1c']} cam={cam} W={W} H={H} t={frozen ? s : T} players={pl} ball={ball} minZ={2.2} />
				{/* freeze: nobody in yellow is looking */}
				{inside(T, tStop + 0.6, tGo) && [...BARCA.map((b) => b.at), [51.3, 0.2] as [number, number]].map((p, i) => {
					const h = P.p([p[0], 2.35, p[1]]);
					if (!h || h[2] < 5) return null;
					const k = pop(T, at('watching') - 0.5 + i * 0.11);
					return <Tag key={i} x={h[0]} y={h[1]} s={Math.min(1.1, 9 / h[2])} k={k} />;
				})}
				{inside(T, tOrigi, tRel + 0.1) && oP && (() => {
					const k = seg(T, tOrigi + 0.05, tOrigi + 0.5, 'out');
					const r = P.ppm(oP[2]);
					return <g><ellipse cx={oP[0]} cy={oP[1]} rx={r * 1.9 * k} ry={r * 0.45 * k} fill="none" stroke="#ffd23f" strokeWidth={14} strokeDasharray="44 26" strokeDashoffset={-T * 90} /></g>;
				})()}
			</g>
			{frozen && !cu && <><rect width={W} height={H} fill="#7fb4ff" opacity={0.13} /><g transform={`translate(${W / 2},250)`}>{[-1, 1].map((x) => <rect key={x} x={x * 38 - 20} y={-62} width={40} height={124} rx={10} fill="#fff" stroke={INK} strokeWidth={10} />)}</g></>}
			{inside(T, tRew, tMid) && <g>{[0.13, 0.31, 0.52, 0.7, 0.88].map((y, i) => <rect key={y} y={((y * H + T * 1700 * (i + 1)) % H)} width={W} height={10 + i * 7} fill="#fff" opacity={0.2} />)}<g transform={`translate(${W / 2 - 80},210)`}>{[0, 1].map((k) => <path key={k} d={`M${70 + k * 80},0 L${k * 80},45 L${70 + k * 80},90 Z`} fill="#fff" stroke={INK} strokeWidth={8} />)}</g></g>}
			{/* close-up inserts: the one man who looks up */}
			{(cu || cu2) && (() => {
				const t0 = cu ? tMid + 0.05 : tLast;
				const k = seg(T, t0, t0 + 0.22, 'out');
				const up = cu ? at('looks') - 0.05 : at('One', 2) + 0.05;
				const z = 1 + (T - t0) * 0.05;
				return (
					<g>
						<rect width={W} height={H} fill="#050a1e" opacity={0.62 * k} />
						<g transform={`translate(${(1 - k) * W * 1.1},0)`}>
							<path d={`M-60,${H * 0.2} L${W + 60},${H * 0.15} V${H * 0.66} L-60,${H * 0.71} Z`} fill="#13307a" stroke="#ffd23f" strokeWidth={16} />
							<clipPath id="anCu"><path d={`M-60,${H * 0.2} L${W + 60},${H * 0.15} V${H * 0.66} L-60,${H * 0.71} Z`} /></clipPath>
							<g clipPath="url(#anCu)">
								{new Array(16).fill(0).map((_, i) => <rect key={i} x={((i * 190 + T * 700) % 1500) - 250} y={300 + i * 66} width={240} height={10} fill="#4c7dff" opacity={0.5} />)}
								<g transform={`translate(${W / 2},${H * 0.5}) scale(${z}) translate(${-W / 2},${-H * 0.5})`}>
									<Actor a={{who: 'pique', kit: 'barca2019away', number: 3, x: W / 2, y: 3330, scale: 4.7, acts: [{t: 0, pose: 'idle', expr: 'bored', look: [-0.9, 0.5], turn: -0.35}, {t: up, pose: 'idle', expr: 'shock', look: [0.95, -0.45], turn: 0.25}, {t: up + 0.45, pose: 'idle', expr: 'determined', look: [0.95, -0.35], turn: 0.3}]}} t={T} light={{dir: [0.6, -0.5, 0.6], rim: '#cfe6ff', rimAlpha: 0.9, shadow: '#1a1530', shadowAlpha: 0.3}} />
								</g>
							</g>
						</g>
					</g>
				);
			})()}
			{/* aggregate: the only number that matters */}
			{(() => {
				const v = T < tGoal ? ['3', '3'] : T < tMid ? ['4', '3'] : T < tIn ? ['3', '3'] : ['3', '4'];
				const show = T < L(1) + 0.4 ? pop(T, 0.05) : inside(T, tGoal, tMid) || T > tIn ? 1 : 0;
				if (!show) return null;
				const b = [tGoal, tIn].reduce((a, t0) => (inside(T, t0, t0 + 0.3) ? 1 + 0.4 * (1 - (T - t0) / 0.3) : a), 1);
				return (
					<g transform={`translate(${W / 2},${cu2 ? 1560 : 300}) scale(${show * b * 0.92})`}>
						<rect x={-400} y={-120} width={400} height={170} fill="#c8102e" stroke={INK} strokeWidth={14} /><rect x={0} y={-120} width={400} height={170} fill="#f4e02a" stroke={INK} strokeWidth={14} />
						<Txt x={-255} y={-8} s={84}>LIV</Txt><Txt x={-80} y={18} s={150}>{v[0]}</Txt><Txt x={80} y={18} s={150}>{v[1]}</Txt><Txt x={255} y={-8} s={84}>BAR</Txt>
						<rect x={-130} y={44} width={260} height={62} rx={16} fill="#0b1022" stroke={INK} strokeWidth={8} /><Txt x={0} y={92} s={46} sw={0} fill="#ffd23f">AGGREGATE</Txt>
					</g>
				);
			})()}
			{[tStop, tGoal, tHead, tIn].map((t0) => inside(T, t0, t0 + 0.16) && <rect key={t0} width={W} height={H} fill="#fff" opacity={0.55 * (1 - (T - t0) / 0.16)} />)}
		</g>
	);
};
