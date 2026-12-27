import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {KITS} from '../cast';
import {CamCtx, Layer} from './camera';
import {RIG_SCALE, resolveChar, toLight} from '../rig/adapter';
import {Body} from '../rig/body/Body';
import {getExpr, lerpExpr} from '../rig/expressions';
import {ACTION_POSES, STRIDE_POSES, getPose3, lerpPose} from '../rig/poses';
import type {Light} from '../rig/types';
import type {Kit} from './character/types';
import './fonts';
import {Look, ScreenFx, autoGrade} from './fx/Fx';
import {PropShape, WorldProp, monitorScreen} from './props';
import {SETS} from './sets';
import {SCENES} from '../scenes';
import {ArenaView} from '../world/ArenaView';
import {actorId, actorPos, ballAt, headInfo, markPoint, shotCamera, shotClocks} from './sceneMath';
import {LightCtx, STYLE} from './style';
import type {ActorSpec, Episode, GradeName, MarkSpec, Shot} from './types';
import {DUCK_DB, dbToGain, dropMute, episodeCues, speechAt} from './sound';
import {Captions, chunkWords, timeWords, type Word} from './ui/Captions';
import {NameTag, Overlay} from './ui/Overlays';
import {clamp, ease, noise1, sampleTrack} from './util';

/* ------------------------------------------------------------------ */
/* actor resolution                                                     */
/* ------------------------------------------------------------------ */

export const resolveKit = (kit: string | Kit, number?: number | string): Kit => {
	const k = typeof kit === 'string' ? KITS[kit] : kit;
	if (!k) throw new Error(`Unknown kit "${kit as string}". Add it to src/cast/index.ts`);
	return number !== undefined ? {...k, number} : k;
};

export const ActorView: React.FC<{a: ActorSpec; t: number; W: number; H: number; floor: number; words: Word[]; light: Light; twos?: boolean}> = ({a, t: tReal, W, H, floor, words, light, twos = true}) => {
	// "on twos": characters update at 15 fps like hand-drawn animation; camera stays smooth
	const t = twos ? Math.floor(tReal * 15) / 15 : tReal;
	const ch = resolveChar(a.who);
	const kit = resolveKit(a.kit === 'auto' ? (ch.acc?.outfit ?? 'suitNavy') : a.kit, a.number);
	const id = actorId(a);
	const pos = actorPos(a, tReal, W, H, floor);
	const acts = [{t: 0, pose: 'idle' as const, expr: 'neutral' as const}, ...(a.acts ?? [])].sort((p, q) => p.t - q.t);

	// pose: blend previous -> current with overshoot + anticipation
	const poseActs = acts.filter((x) => x.pose);
	let pi = 0;
	poseActs.forEach((x, i) => {
		if (x.t <= t) pi = i;
	});
	const cur = poseActs[pi];
	const prev = poseActs[Math.max(0, pi - 1)];
	// stride sync: run/walk cycles advance with distance travelled, so feet don't skate
	let poseT = t - cur.t;
	let autoFacing: 1 | -1 | 0 = 0;
	const freq = STRIDE_POSES[cur.pose!];
	if (freq && a.moves?.length) {
		let dist = 0;
		let dxSum = 0;
		const n = 16;
		let prevX = actorPos(a, cur.t, W, H, floor).x;
		for (let k = 1; k <= n; k++) {
			const x = actorPos(a, cur.t + ((t - cur.t) * k) / n, W, H, floor).x;
			dist += Math.abs(x - prevX);
			dxSum += x - prevX;
			prevX = x;
		}
		const bodyH = headInfo(a.who, pos.scale).up * 1.15;
		if (dist > 2) poseT = dist / (1.5 * bodyH) / freq;
		const ahead = actorPos(a, t + 0.1, W, H, floor).x - actorPos(a, t - 0.1, W, H, floor).x;
		if (Math.abs(ahead) > 1) autoFacing = ahead > 0 ? 1 : -1;
		else if (Math.abs(dxSum) > 1) autoFacing = dxSum > 0 ? 1 : -1;
	}
	let pose = getPose3(cur.pose!, poseT);
	if (pi > 0 && !cur.snap) {
		const pA = getPose3(prev.pose!, t - prev.t);
		const k = ease('back', clamp((t - cur.t) / 0.34));
		pose = lerpPose(pA, pose, k);
		pose.bob += Math.sin(clamp((t - cur.t) / 0.22) * Math.PI) * 10;
	}

	// expression
	const exActs = acts.filter((x) => x.expr);
	let ei = 0;
	exActs.forEach((x, i) => {
		if (x.t <= t) ei = i;
	});
	let expr = getExpr(exActs[ei].expr!);
	if (ei > 0) expr = lerpExpr(getExpr(exActs[ei - 1].expr!), expr, ease('out', clamp((t - exActs[ei].t) / 0.18)));

	// gaze / turn / facing
	const lookTrack = acts.filter((x) => x.look).map((x) => ({t: x.t, lx: x.look![0], ly: x.look![1]}));
	const lk = sampleTrack(lookTrack as never, t, ['lx', 'ly'], {lx: 0, ly: 0});
	const turnTrack = [{t: -1, v: a.turn ?? 0}, ...acts.filter((x) => x.turn !== undefined).map((x) => ({t: x.t + 0.2, v: x.turn!}))];
	const turn = sampleTrack(turnTrack as never, t, ['v'], {v: 0}).v;
	let facing: 1 | -1 = a.facing ?? 1;
	let explicitFacing = a.facing !== undefined;
	acts.forEach((x) => {
		if (x.facing && x.t <= t) {
			facing = x.facing;
			explicitFacing = true;
		}
	});
	if (!explicitFacing && autoFacing) facing = autoFacing;
	/* micro-acting: saccades, speech nods, weight shift — keeps every actor alive */
	const hsh = (n: number) => {
		const x = Math.sin(n * 127.1 + id.length * 311.7) * 43758.5453;
		return x - Math.floor(x);
	};
	const sacStep = Math.floor(t * 1.6 + hsh(1));
	const sac: [number, number] = [(hsh(sacStep + 2) - 0.5) * 0.22, (hsh(sacStep + 7) - 0.5) * 0.12];
	let nod = 0;
	let browLift = 0;
	words.forEach((w, wi) => {
		const dt = t - w.s;
		if (dt >= 0 && dt < 0.35) {
			const stressed = wi === 0 || /[!?.]$/.test(w.w) || w.w.length > 6;
			if (stressed) {
				nod = Math.max(nod, Math.sin((dt / 0.35) * Math.PI) * 7);
				browLift = Math.max(browLift, Math.sin((dt / 0.35) * Math.PI) * 5);
			}
		}
	});
	const isStatic = !STRIDE_POSES[cur.pose!] && !ACTION_POSES.has(cur.pose!);
	const shift = isStatic ? Math.sin(t * 0.9 + hsh(3) * 6) : 0;
	// a glance every 1.2-2 s: the head turns quickly, holds, and comes back
	const gl = t * (0.55 + 0.25 * hsh(11)) + hsh(12) * 5;
	const gk = isStatic && !lookTrack.length ? Math.min(1, Math.max(0, (gl % 1) * 9)) * (gl % 1 < 0.62 ? 1 : Math.max(0, 1 - ((gl % 1) - 0.62) * 7)) * (hsh(Math.floor(gl) + 21) - 0.5) : 0;
	pose = {
		...pose,
		yaw: pose.yaw * facing + turn * 55,
		// in profile the head turns three-quarters to the viewer: that is where the likeness is
		headYaw: pose.headYaw + (lk.lx + sac[0]) * 18 + gk * 40 - (cur.pose === 'siu' ? 0 : 30 * facing * clamp((Math.abs(pose.yaw) - 30) / 40)),
		headPitch: pose.headPitch - (lk.ly + sac[1]) * 10 - nod,
		side: pose.side + shift * 2.2,
		headRoll: pose.headRoll - shift * 1.5,
	};
	if (browLift) expr = {...expr, browY: expr.browY + browLift};

	// blink (also blink on expression change)
	const seed = id.length * 0.37;
	const period = 3.1 + (seed % 1.4);
	const ph = (t + seed) % period;
	let blink = ph < 0.13 ? Math.sin((ph / 0.13) * Math.PI) : 0;
	if (ei > 0) {
		const dt = t - exActs[ei].t;
		if (dt >= 0 && dt < 0.12) blink = Math.max(blink, Math.sin((dt / 0.12) * Math.PI));
	}

	// talk
	let talk = 0;
	for (const w of words) {
		if (t >= w.s && t <= w.e) {
			const syl = Math.max(1, Math.round(w.w.replace(/[^\p{L}]/gu, '').length / 3));
			talk = 0.25 + 0.5 * Math.abs(Math.sin(((t - w.s) / Math.max(0.05, w.e - w.s)) * Math.PI * syl));
		}
	}
	if (ch.acc?.chew && talk === 0) talk = 0.06 + 0.07 * Math.max(0, Math.sin(t * 9));
	for (const [s0, e0] of a.talk ?? []) {
		if (t >= s0 && t <= e0) talk = Math.max(talk, 0.2 + 0.5 * Math.abs(Math.sin(t * 22 + noise1(id, t * 4) * 2)));
	}

	// silhouette: one SVG filter per colour pair; the body shape is flooded with the fill, a shifted copy of the
	// alpha cut out of itself leaves a rim crescent on the upper-right edge
	const sil = a.silhouette ? {color: '#07080b', rim: '#cfe6ff', ...(typeof a.silhouette === 'object' ? a.silhouette : {})} : undefined;
	const silId = sil ? `sil-${(sil.color + sil.rim).replace(/[^a-z0-9]/gi, '')}` : undefined;
	return (
		<g transform={`translate(${pos.x},${pos.y}) scale(${pos.scale * RIG_SCALE})`} filter={silId ? `url(#${silId})` : undefined}>
			{sil && (
				<defs>
					<filter id={silId} x="-15%" y="-15%" width="130%" height="130%" colorInterpolationFilters="sRGB">
						<feFlood floodColor={sil.color} result="fill" />
						<feComposite in="fill" in2="SourceAlpha" operator="in" result="body" />
						<feOffset in="SourceAlpha" dx={-14} dy={10} result="shifted" />
						<feComposite in="SourceAlpha" in2="shifted" operator="out" result="edge" />
						<feFlood floodColor={sil.rim} result="rimc" />
						<feComposite in="rimc" in2="edge" operator="in" result="rim" />
						<feMerge>
							<feMergeNode in="body" />
							<feMergeNode in="rim" />
						</feMerge>
					</filter>
				</defs>
			)}
			<Body
				ch={ch}
				kit={kit}
				pose={pose}
				e={expr}
				look={[lk.lx + sac[0], lk.ly + sac[1]]}
				talk={talk}
				blink={blink}
				t={t}
				light={light}
				hold={a.hold && !(a.hold === 'trophy' && cur.pose === 'lift') ? <g transform="scale(0.8) translate(0,30)"><PropShape kind={a.hold} /></g> : undefined}
				holdBoth={a.hold === 'trophy' && cur.pose === 'lift' ? <PropShape kind="trophy" /> : undefined}
			/>
		</g>
	);
};

/* ------------------------------------------------------------------ */
/* shot                                                                 */
/* ------------------------------------------------------------------ */

/** Split screen: each half is a full sub-shot, slid so its centre sits in the middle of its half, with a slanted divider. */
const SplitView: React.FC<{shot: Shot; words: Word[]; epGrade?: GradeName}> = ({shot, words, epGrade}) => {
	const frame = useCurrentFrame();
	const {width: W, height: H, fps} = useVideoConfig();
	const sp = shot.split!;
	const h = sp.dir === 'h';
	const segOff = shot.offset ?? 0;
	const rr = frame / fps + segOff;
	const k = ease('out', clamp(rr / 0.35));
	const sl = 60; // slant of the divider (px)
	const clipA = h ? `polygon(0 0, 100% 0, 100% ${50 - (sl / H) * 50}%, 0 ${50 + (sl / H) * 50}%)` : `polygon(0 0, ${50 + (sl / W) * 50}% 0, ${50 - (sl / W) * 50}% 100%, 0 100%)`;
	const clipB = h ? `polygon(0 ${50 + (sl / H) * 50}%, 100% ${50 - (sl / H) * 50}%, 100% 100%, 0 100%)` : `polygon(${50 + (sl / W) * 50}% 0, 100% 0, 100% 100%, ${50 - (sl / W) * 50}% 100%)`;
	// stacked halves show the upper-middle band of each sub-shot (where faces sit), not its centre
	const off = (side: -1 | 1) => (h ? `translateY(${(side < 0 ? -0.22 : 0.56) * H + (1 - k) * side * H * 0.5}px)` : `translateX(${side * (W / 4) + (1 - k) * side * W * 0.5}px)`);
	const sub = (x: Shot): Shot => ({...x, dur: shot.dur, transition: 'cut', say: undefined, ...(segOff ? {offset: (x.offset ?? 0) + segOff} : {})});
	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<AbsoluteFill style={{clipPath: clipA}}>
				<AbsoluteFill style={{transform: off(-1)}}>
					<ShotView shot={sub(sp.a)} words={shot.speaker && sp.a.speaker === shot.speaker ? words : []} epGrade={epGrade} />
				</AbsoluteFill>
			</AbsoluteFill>
			<AbsoluteFill style={{clipPath: clipB}}>
				<AbsoluteFill style={{transform: off(1)}}>
					<ShotView shot={sub(sp.b)} words={shot.speaker && sp.b.speaker === shot.speaker ? words : []} epGrade={epGrade} />
				</AbsoluteFill>
			</AbsoluteFill>
			<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute'}}>
				{h ? (
					<line x1={0} y1={H / 2 + sl} x2={W * k} y2={H / 2 + sl - 2 * sl * k} stroke={STYLE.accent} strokeWidth={14} strokeLinecap="round" />
				) : (
					<line x1={W / 2 + sl} y1={0} x2={W / 2 + sl - 2 * sl * k} y2={H * k} stroke={STYLE.accent} strokeWidth={14} strokeLinecap="round" />
				)}
				{(sp.labels ?? []).map((txt, i) =>
					txt ? <Overlay key={i} W={W} H={H} t={rr} shotDur={shot.dur + segOff} u={{type: 'splitLabel', text: txt, side: i ? 'b' : 'a', dir: sp.dir, color: sp.colors?.[i], t: 0.25}} /> : null,
				)}
				{(shot.ui ?? []).map((u, i) => (
					<Overlay key={`u${i}`} W={W} H={H} t={rr} shotDur={shot.dur + segOff} u={u} />
				))}
			</svg>
		</AbsoluteFill>
	);
};

/** `size` renders the shot at another frame size than the video (nested screens: a VAR monitor plays a 16:9 shot) */
export const ShotView: React.FC<{shot: Shot; words: Word[]; first?: boolean; epGrade?: GradeName; size?: {w: number; h: number}}> = ({shot, words, first, epGrade, size}) => {
	if (shot.split) return <SplitView shot={shot} words={words} epGrade={epGrade} />;
	return <ShotBody shot={shot} words={words} first={first} epGrade={epGrade} size={size} />;
};

/** ring + measuring line, drawn in world coords on top of the actors */
const Marks: React.FC<{shot: Shot; marks: MarkSpec[]; r: number; tA: number; W: number; H: number; floor: number}> = ({shot, marks, r, tA, W, H, floor}) => (
	<g>
		{marks.map((m, i) => {
			if (r < m.t) return null;
			const k = r - m.t;
			if (m.type === 'ring') {
				if (m.dur !== undefined && k > m.dur) return null;
				const [x, y] = markPoint(shot, m.at, tA, W, H, floor);
				const s = ease('back', clamp(k / 0.35));
				const R = (m.r ?? 90) * s * (1 + 0.04 * Math.sin(k * 6));
				const c = m.color ?? '#ffffff';
				return (
					<g key={i} opacity={clamp(k / 0.12)}>
						<circle cx={x} cy={y} r={R} fill="none" stroke="#000" strokeWidth={18} opacity={0.35} />
						<circle cx={x} cy={y} r={R} fill="none" stroke={c} strokeWidth={10} />
						<circle cx={x} cy={y} r={R + 22 + 30 * clamp(k / 0.5)} fill="none" stroke={c} strokeWidth={4} opacity={0.5 * (1 - clamp(k / 0.5))} />
					</g>
				);
			}
			if (m.type === 'crack') {
				if (m.dur !== undefined && k > m.dur) return null;
				const [x, y] = markPoint(shot, m.at, tA, W, H, floor);
				const R = m.r ?? 80;
				const c = m.color ?? '#ff3b3b';
				const g = ease('out', clamp(k / 0.16));
				// 7 fixed zigzag rays (deterministic: the same crack on every frame)
				const rays = [0, 1, 2, 3, 4, 5, 6].map((j) => {
					const a0 = (j / 7) * Math.PI * 2 + 0.4;
					const len = R * (0.7 + 0.45 * ((j * 37) % 7) / 6);
					const pts: [number, number][] = [[x, y]];
					for (let s = 1; s <= 3; s++) {
						const rr = (len * s) / 3;
						const wob = (s % 2 ? 1 : -1) * 0.22;
						pts.push([x + Math.cos(a0 + wob) * rr, y + Math.sin(a0 + wob) * rr]);
					}
					// draw-on: only the first g of the ray
					const n = Math.max(1, Math.ceil(g * 3));
					return pts.slice(0, n + 1).map((p) => p.join(',')).join(' ');
				});
				const gk = ease('back', clamp((k - 0.1) / 0.3));
				return (
					<g key={i} opacity={clamp(k / 0.06)}>
						{rays.map((p, j) => <polyline key={`o${j}`} points={p} fill="none" stroke="#000" strokeWidth={16} opacity={0.45} strokeLinejoin="round" strokeLinecap="round" />)}
						{rays.map((p, j) => <polyline key={`c${j}`} points={p} fill="none" stroke={c} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />)}
						{m.glyph && gk > 0 && (
							<g transform={`translate(${x + R * 0.95},${y - R * 0.55}) scale(${gk}) rotate(10)`}>
								<text x={0} y={0} textAnchor="middle" dominantBaseline="central" fontFamily={STYLE.titleFont} fontSize={R * 1.5} fill={c} stroke={STYLE.outline} strokeWidth={R * 0.16} paintOrder="stroke">
									{m.glyph}
								</text>
							</g>
						)}
					</g>
				);
			}
			// measure: from a point (the ball = its bottom edge) to another point, or straight down to the line y = toY
			const ball = (shot.props ?? []).find((p) => p.type === 'ball');
			const ballFrom = !Array.isArray(m.from) && 'ball' in m.from;
			const ballR = ballFrom && ball && ball.type === 'ball' ? ballAt(ball, tA).r : 0;
			const [fx, fy0] = markPoint(shot, [m.from], tA, W, H, floor);
			const fy = fy0 + ballR;
			const [tx, ty] = m.to ? markPoint(shot, [m.to], tA, W, H, floor) : [fx, m.toY ?? floor];
			const c = m.color ?? '#ffd23f';
			const g = ease('out', clamp(k / 0.35));
			const off = m.to ? 0 : ballR + 46;
			const ax = fx + off;
			const bx = tx + off;
			const ex = ax + (bx - ax) * g;
			const ey = fy + (ty - fy) * g;
			const ang = Math.atan2(ty - fy, bx - ax);
			const nx = -Math.sin(ang) * 22;
			const ny = Math.cos(ang) * 22;
			const lk = ease('back', clamp((k - 0.3) / 0.3));
			const mx = (ax + bx) / 2;
			const my = (fy + ty) / 2;
			const lw = m.label.length * 25 + 48;
			return (
				<g key={i}>
					{!m.to && <line x1={tx - 260} y1={ty} x2={tx + 260} y2={ty} stroke="#ffffff" strokeWidth={9} opacity={0.85 * g} strokeLinecap="round" />}
					{!m.to && <line x1={fx} y1={fy} x2={ax + 12} y2={fy} stroke={c} strokeWidth={4} strokeDasharray="10 8" opacity={g} />}
					<line x1={ax} y1={fy} x2={ex} y2={ey} stroke="#000" strokeWidth={13} opacity={0.35} strokeLinecap="round" />
					<line x1={ax} y1={fy} x2={ex} y2={ey} stroke={c} strokeWidth={7} strokeLinecap="round" />
					<line x1={ax - nx} y1={fy - ny} x2={ax + nx} y2={fy + ny} stroke={c} strokeWidth={7} strokeLinecap="round" />
					{g >= 1 && <line x1={bx - nx} y1={ty - ny} x2={bx + nx} y2={ty + ny} stroke={c} strokeWidth={7} strokeLinecap="round" />}
					{lk > 0 && (
						<g transform={`translate(${mx + 34 + lw / 2},${my}) scale(${lk})`}>
							<rect x={-lw / 2} y={-32} width={lw} height={64} rx={32} fill={c} stroke={STYLE.outline} strokeWidth={6} />
							<text x={0} y={14} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={40} fill="#14110a">
								{m.label}
							</text>
						</g>
					)}
				</g>
			);
		})}
	</g>
);

/** cumulative punch-in state at real shot second r */
export const punchAt = (shot: Shot, r: number) => {
	let mul = 1;
	let rot = 0;
	for (const p of shot.punch ?? []) if (r >= p.t) {
		mul *= p.mul;
		rot += p.rot ?? 0;
	}
	return {mul, rot};
};

/** frames of the replay wipe: it starts WIPE_LEAD frames before the cut and covers the cut itself */
const WIPE_LEAD = 6;
const WIPE_LEN = 13;
/** broadcast replay stinger: a wide skewed accent band with the channel name sweeps right → left over the cut */
const WipeBand: React.FC<{label?: string}> = ({label}) => {
	const frame = useCurrentFrame();
	const {width: VW, height: VH} = useVideoConfig();
	const k = frame / (WIPE_LEN - 1);
	const sk = 0.25 * VW;
	const bw = 2.0 * VW;
	const x = 1.25 * VW - 3.25 * VW * k;
	const poly = (x0: number, w: number) => `${x0},0 ${x0 + w},0 ${x0 + w - sk},${VH} ${x0 - sk},${VH}`;
	const s = Math.min(VW, VH) / 1080;
	const text = label ?? 'PARALLEL PITCH · REPLAY';
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<svg viewBox={`0 0 ${VW} ${VH}`} width={VW} height={VH}>
				<polygon points={poly(x - 0.09 * VW, 0.09 * VW)} fill="#0e1224" />
				<polygon points={poly(x, bw)} fill={STYLE.accent} />
				<polygon points={poly(x + bw, 0.05 * VW)} fill="#ffffff" />
				{[0.18, 0.5, 0.82].map((f) => (
					<polygon key={f} points={poly(x + bw * f, 0.012 * VW)} fill="#0e1224" opacity={0.12} />
				))}
				<g transform={`translate(${x + bw / 2 - sk / 2},${VH / 2}) skewX(${(-Math.atan2(sk, VH) * 180) / Math.PI})`}>
					<text x={0} y={34 * s} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={104 * s} fill="#0e1224" letterSpacing={6 * s}>
						{text}
					</text>
				</g>
			</svg>
		</AbsoluteFill>
	);
};

const ShotBody: React.FC<{shot: Shot; words: Word[]; first?: boolean; epGrade?: GradeName; size?: {w: number; h: number}}> = ({shot, words, first, epGrade, size}) => {
	const frame = useCurrentFrame();
	const vc = useVideoConfig();
	const fps = vc.fps;
	const VW = size?.w ?? vc.width;
	const VH = size?.h ?? vc.height;
	// 16:9: the 2D world stays a 1080x1920 stage and a wide window is cut out of it (see "stage crop" below);
	// screen-space layers (look, fx, overlays) use the real video size
	const wide = VW > VH;
	const W = wide ? 1080 : VW;
	const H = wide ? 1920 : VH;
	const crop = shot.crop ?? {};
	const cw = crop.w ?? 2560;
	const ch = (cw * VH) / VW;
	const ccx = crop.cx ?? 540;
	const ccy = crop.cy ?? 960; // cameras aim their subject at stage centre (540,960)
	// clocks: r = real shot seconds (ui, marks, freeze push), tw = speed + warp (fx), t = tw frozen at freezeAt (world)
	// a continuation segment (plan `cuts`) starts `offset` s into its shot
	const off = shot.offset ?? 0;
	const r = frame / fps + off;
	const pun = punchAt(shot, r);
	const {tw, tA: t} = shotClocks(shot, r);
	const set = SETS[shot.set.type];
	if (!set) throw new Error(`Unknown set "${shot.set.type}"`);
	const floor = set.floor(H);
	const cam = (() => {
		const c = shotCamera(shot, t, W, H, floor);
		const fc = shot.freezeCam;
		if (!fc || r <= fc.t) return c;
		const k = ease('inOut', clamp((r - fc.t) / (fc.dur ?? 0.6)));
		const ring = (shot.marks ?? []).find((m) => m.type === 'ring');
		const [px, py] = fc.x !== undefined && fc.y !== undefined ? [fc.x, fc.y] : ring && ring.type === 'ring' ? markPoint(shot, ring.at, t, W, H, floor) : [c.x, c.y];
		const z = c.zoom * (1 + (fc.zoom - 1) * k);
		// bring the point toward the centre of the visible window (the 16:9 crop centre, or the stage centre)
		const dx = px - ((wide ? ccx : W / 2) - W / 2) / z;
		const dy = py - ((wide ? ccy : H / 2) - H / 2) / z;
		return {...c, zoom: z, x: c.x + (dx - c.x) * k * 0.85, y: c.y + (dy - c.y) * k * 0.85};
	})();
	if (pun.mul !== 1 || pun.rot !== 0) {
		// punch: zoom about the centre of the visible window (16:9 crop centre or the stage centre), keep it there
		const wx = (wide ? ccx : W / 2) - W / 2;
		const wy = (wide ? ccy : H / 2) - H / 2;
		const z2 = cam.zoom * pun.mul;
		cam.x = cam.x + wx / cam.zoom - wx / z2;
		cam.y = cam.y + wy / cam.zoom - wy / z2;
		cam.zoom = z2;
		cam.rot += pun.rot;
	}
	const light = set.light(shot.set);
	const rigLight = toLight(light);
	const actors = [...(shot.actors ?? [])].sort((a, b) => actorPos(a, t, W, H, floor).y - actorPos(b, t, W, H, floor).y);
	const blur = (shot.set.blur as number) ?? 0;
	const setProps = {W, H, t, frame, opts: shot.set};

	// transition in
	const tr = first && (shot.transition === 'fade' || shot.transition === 'flash' || shot.transition === 'whip' || shot.transition === 'zoom') ? 'cut' : (shot.transition ?? 'cut');
	const k = clamp(frame / (fps * 0.3));
	let wrapStyle: React.CSSProperties = {};
	// whip: overscaled so the frame edge never shows; zoom: light blur only
	if (tr === 'whip') wrapStyle = {transform: `scale(${1 + (1 - k) * 0.35}) translateX(${(1 - ease('out', k)) * VW * 0.12}px)`, filter: k < 1 ? `blur(${(1 - k) * 18}px)` : undefined};
	if (tr === 'zoom') wrapStyle = {transform: `scale(${1 + (1 - ease('out', k)) * 0.25})`, filter: k < 0.8 ? `blur(${(1 - k) * 6}px)` : undefined};
	if (shot.filter) wrapStyle = {...wrapStyle, filter: [wrapStyle.filter, shot.filter].filter(Boolean).join(' ')};
	if (tr === 'glitch' && frame < 6) wrapStyle = {transform: `translate(${(frame % 2 ? -1 : 1) * 30}px, ${(frame % 3) * 8}px)`, filter: 'hue-rotate(90deg) saturate(3)'};

	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<AbsoluteFill style={wrapStyle}>
				{shot.arena && <AbsoluteFill style={pun.mul !== 1 || pun.rot !== 0 ? {transform: `scale(${pun.mul}) rotate(${pun.rot}deg)`} : undefined}><ArenaView a={shot.arena} t={t} dur={shot.dur + off} W={VW} H={VH} /></AbsoluteFill>}
				<svg viewBox={`0 0 ${VW} ${VH}`} width={VW} height={VH} style={{display: 'block', position: 'absolute'}}>
					{shot.scene && (() => {
						const Sc = SCENES[shot.scene];
						if (!Sc) throw new Error(`Unknown scene "${shot.scene}"`);
						return <Sc T={(shot.sceneAt ?? 0) + r} W={VW} H={VH} frame={frame} />;
					})()}
					{!shot.arena && !shot.scene && <svg x={0} y={0} width={VW} height={VH} viewBox={wide ? `${ccx - cw / 2} ${ccy - ch / 2} ${cw} ${ch}` : `0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" overflow="hidden"><CamCtx.Provider value={{cam, W, H}}>
						<LightCtx.Provider value={light}>
							<defs>
								<filter id="dof" x="-10%" y="-10%" width="120%" height="120%">
									<feGaussianBlur stdDeviation={blur} />
								</filter>
							</defs>
							<g filter={blur ? 'url(#dof)' : undefined}>
								<set.Back {...setProps} />
							</g>
							<Layer depth={1}>
								{(shot.props ?? []).filter((p) => p.type !== 'ball').map((p, i) => {
									if (p.type !== 'monitor' || !p.inner) return <WorldProp key={i} p={p} t={t} />;
									// nested screen: the inner shot rendered at 1920x1080 and scaled (cover) into the screen rect
									const sc = monitorScreen(p);
									const iw = 1920;
									const ih = 1080;
									const sk = Math.max(sc.w / iw, sc.h / ih);
									return (
										<WorldProp
											key={i}
											p={p}
											t={t}
											screen={
												<g transform={`translate(${sc.x + (sc.w - iw * sk) / 2},${sc.y + (sc.h - ih * sk) / 2}) scale(${sk})`}>
													<foreignObject x={0} y={0} width={iw} height={ih}>
														<div style={{position: 'relative', width: iw, height: ih, overflow: 'hidden'}}>
															<ShotView shot={{...p.inner, transition: 'cut', say: undefined}} words={[]} size={{w: iw, h: ih}} epGrade={epGrade} />
														</div>
													</foreignObject>
												</g>
											}
										/>
									);
								})}
								{actors.map((a) => (
									<ActorView key={actorId(a)} a={a} t={t} W={W} H={H} floor={floor} words={shot.speaker === actorId(a) ? words : []} light={rigLight} twos={shot.twos ?? true} />
								))}
								{(shot.props ?? []).filter((p) => p.type === 'ball').map((p, i) => (
									<WorldProp key={i} p={p} t={t} />
								))}
								{actors
									.filter((a) => a.tag)
									.map((a) => {
										const p = actorPos(a, t, W, H, floor);
										const hi = headInfo(a.who, p.scale);
										return (
											<NameTag
												key={actorId(a)}
												x={p.x}
												y={p.y - hi.up - 120 * hi.fh}
												scale={p.scale * 0.75}
												t={t}
												text={typeof a.tag === 'string' ? a.tag : hi.ch.name}
												color={a.tagColor}
											/>
										);
									})}
							</Layer>
							{set.Front && <set.Front {...setProps} />}
						</LightCtx.Provider>
					</CamCtx.Provider></svg>}
					<Look W={VW} H={VH} grade={(() => {
						const g = shot.grade ?? epGrade ?? 'auto';
						return g === 'auto' ? autoGrade(shot.arena ? 'stadium' : shot.set.type, (shot.arena?.time ?? shot.set.time) as string | undefined) : g;
					})()} />
					<ScreenFx W={VW} H={VH} t={tw} dur={shot.dur + off} frame={frame} fx={shot.fx ?? []} />
					{(shot.ui ?? []).map((u, i) => (
						<Overlay key={i} W={VW} H={VH} t={r} shotDur={shot.dur + off} u={u} />
					))}
				</svg>
			</AbsoluteFill>
			{/* marks (ring, measuring line) sit above the replay filter and the grade, so they keep their colours */}
			{shot.marks?.length && !shot.arena ? (
				<AbsoluteFill style={{transform: wrapStyle.transform}}>
					<svg viewBox={`0 0 ${VW} ${VH}`} width={VW} height={VH} style={{display: 'block', position: 'absolute'}}>
						<svg x={0} y={0} width={VW} height={VH} viewBox={wide ? `${ccx - cw / 2} ${ccy - ch / 2} ${cw} ${ch}` : `0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" overflow="hidden">
							<CamCtx.Provider value={{cam, W, H}}>
								<Layer depth={1}>
									<Marks shot={shot} marks={shot.marks} r={r} tA={t} W={W} H={H} floor={floor} />
								</Layer>
							</CamCtx.Provider>
						</svg>
					</svg>
				</AbsoluteFill>
			) : null}
			{tr === 'flash' && k < 1 && <AbsoluteFill style={{background: '#fff', opacity: 1 - ease('out', k)}} />}
			{tr === 'fade' && k < 1 && <AbsoluteFill style={{background: '#000', opacity: 1 - ease('inOut', k)}} />}
			{(shot.sfx ?? []).filter((s) => s.t - off >= -0.001).map((s, i) => (
				<Sequence key={i} from={Math.round((s.t - off) * fps)} layout="none">
					<Audio src={staticFile(s.src)} volume={s.volume ?? 1} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------ */
/* episode                                                              */
/* ------------------------------------------------------------------ */

export const shotFrames = (s: Shot, fps: number) => Math.max(1, Math.round(s.dur * fps));
export const episodeFrames = (ep: Episode) => ep.shots.reduce((a, s) => a + shotFrames(s, ep.fps ?? 30), 0);

/** All caption words (episode-global seconds) + which shot each belongs to. */
export const episodeWords = (ep: Episode): {words: Word[]; perShot: Word[][]} => {
	const fps = ep.fps ?? 30;
	const perShot: Word[][] = [];
	let start = 0;
	const all: Word[] = [];
	for (const s of ep.shots) {
		const d = shotFrames(s, fps) / fps;
		if (ep.words) {
			perShot.push(ep.words.filter((w) => w.s >= start && w.s < start + d).map((w) => ({...w, s: w.s - start, e: w.e - start})));
		} else if (s.say) {
			const at = s.sayAt ?? 0.15;
			const ws = timeWords(s.say, at, Math.max(at + 0.3, d - 0.2));
			perShot.push(ws);
			all.push(...ws.map((w) => ({...w, s: w.s + start, e: w.e + start})));
		} else perShot.push([]);
		start += d;
	}
	return {words: ep.words ?? all, perShot};
};

export const EpisodeView: React.FC<{ep: Episode}> = ({ep}) => {
	const frame = useCurrentFrame();
	const {fps, width: W, height: H} = useVideoConfig();
	const {words, perShot} = episodeWords(ep);
	// chunk inside each shot only, so a caption never mixes the end of one line with the next
	const chunks = (() => {
		if (ep.words) return chunkWords(words, 3);
		const out: Word[][] = [];
		let start = 0;
		ep.shots.forEach((s, i) => {
			const d = shotFrames(s, fps) / fps;
			for (const c of chunkWords(perShot[i], 3)) out.push(c.map((w) => ({...w, s: w.s + start, e: w.e + start, until: start + d - 0.03})));
			start += d;
		});
		return out;
	})();
	let from = 0;
	const duck = ep.audio?.duckDb ?? DUCK_DB;
	const wipes: {at: number; label?: string}[] = [];
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{ep.shots.map((s, i) => {
				const d = shotFrames(s, fps);
				if (s.transition === 'wipe' && i > 0) wipes.push({at: from, label: s.wipeLabel});
				const el = (
					<Sequence key={i} from={from} durationInFrames={d}>
						<ShotView shot={s} words={perShot[i]} first={i === 0} epGrade={ep.grade} />
					</Sequence>
				);
				from += d;
				return el;
			})}
			{wipes.map((w, i) => (
				<Sequence key={`w${i}`} from={Math.max(0, w.at - WIPE_LEAD)} durationInFrames={WIPE_LEN}>
					<WipeBand label={w.label} />
				</Sequence>
			))}
			{ep.captions !== false && (
				<AbsoluteFill>
					<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
						<Captions chunks={chunks} t={frame / fps} W={W} H={H} highlight={ep.accent} />
					</svg>
				</AbsoluteFill>
			)}
			{ep.audio?.voice && <Audio src={staticFile(ep.audio.voice)} />}
			{ep.audio?.music && (
				<Audio src={staticFile(ep.audio.music)} volume={(f) => (ep.audio?.musicVolume ?? 0.25) * dbToGain(duck * speechAt(ep.words, f / fps))} />
			)}
			{episodeCues(ep, fps).map((c, i) => {
				const from = Math.round(c.at * fps);
				const len = c.dur ? Math.max(1, Math.round(c.dur * fps)) : undefined;
				return (
					<Sequence key={`c${i}`} from={from} durationInFrames={len} layout="none">
						<Audio
							src={staticFile(c.src)}
							loop={c.loop}
							volume={(f) => {
								const t = f / fps;
								let g = dbToGain(c.gain);
								if (c.duck) g *= dbToGain(duck * speechAt(ep.words, c.at + t));
								if (c.fade && c.dur) g *= Math.min(1, t / c.fade, (c.dur - t) / c.fade);
								if (c.mute) g *= dropMute(c.mute, c.at + t);
								return Math.max(0, g);
							}}
						/>
					</Sequence>
				);
			})}
		</AbsoluteFill>
	);
};
