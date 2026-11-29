import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAST, KITS} from '../cast';
import {CamCtx, Layer, type Cam} from './camera';
import {Character} from './character/Character';
import {getExpression, getPose} from './character/library';
import type {Expression, Kit, Look, Pose} from './character/types';
import './fonts';
import {ScreenFx} from './fx/Fx';
import {PropShape, WorldProp} from './props';
import {SETS} from './sets';
import {LightCtx} from './style';
import type {ActorSpec, CamKey, Episode, Shot} from './types';
import {Captions, chunkWords, timeWords, type Word} from './ui/Captions';
import {NameTag, Overlay} from './ui/Overlays';
import {clamp, ease, lerp, noise1, sampleTrack} from './util';

/* ------------------------------------------------------------------ */
/* actor resolution                                                     */
/* ------------------------------------------------------------------ */

export const resolveLook = (who: string | Look): Look => {
	if (typeof who !== 'string') return who;
	const l = CAST[who];
	if (!l) throw new Error(`Unknown cast member "${who}". Add it to src/cast/index.ts`);
	return l;
};

export const resolveKit = (kit: string | Kit, number?: number | string): Kit => {
	const k = typeof kit === 'string' ? KITS[kit] : kit;
	if (!k) throw new Error(`Unknown kit "${kit as string}". Add it to src/cast/index.ts`);
	return number !== undefined ? {...k, number} : k;
};

const actorId = (a: ActorSpec) => a.id ?? (typeof a.who === 'string' ? a.who : a.who.name);

/** world position of an actor at shot time t */
export const actorPos = (a: ActorSpec, t: number, W: number, H: number, floor: number) => {
	const scale0 = a.scale ?? 1.5;
	const keys = [{t: -1, x: a.x, y: a.y ?? floor, scale: scale0}, ...(a.moves ?? [])];
	const s = sampleTrack(keys as never, t, ['x', 'y', 'scale'], {x: a.x, y: a.y ?? floor, scale: scale0});
	let {x, y} = s;
	if (a.enter) {
		const at = a.enter.at ?? 0;
		const d = a.enter.dur ?? 0.6;
		const k = 1 - ease('out', clamp((t - at) / d));
		if (a.enter.from === 'left') x -= k * W * 0.9;
		if (a.enter.from === 'right') x += k * W * 0.9;
		if (a.enter.from === 'bottom') y += k * H * 0.8;
		if (a.enter.from === 'top') y -= k * H * 1.2;
	}
	if (a.exit) {
		const d = a.exit.dur ?? 0.6;
		const k = ease('in', clamp((t - a.exit.at) / d));
		if (a.exit.to === 'left') x -= k * W * 0.9;
		if (a.exit.to === 'right') x += k * W * 0.9;
		if (a.exit.to === 'bottom') y += k * H * 0.8;
	}
	return {x, y, scale: s.scale};
};

/** height of head centre above the feet, in character units */
const headOffset = (look: Look) => 350 * (look.height ?? 1) + 82;

const POSE_KEYS: (keyof Pose)[] = ['lUpper', 'lFore', 'rUpper', 'rFore', 'lThigh', 'lShin', 'rThigh', 'rShin', 'lean', 'tilt', 'bob'];
const EXPR_KEYS = Object.keys(getExpression('neutral')) as (keyof Expression)[];

const ActorView: React.FC<{a: ActorSpec; t: number; W: number; H: number; floor: number; words: Word[]}> = ({a, t, W, H, floor, words}) => {
	const look = resolveLook(a.who);
	const kit = resolveKit(a.kit, a.number);
	const id = actorId(a);
	const pos = actorPos(a, t, W, H, floor);
	const acts = [{t: 0, pose: 'idle' as const, expr: 'neutral' as const}, ...(a.acts ?? [])].sort((p, q) => p.t - q.t);

	// pose: blend previous -> current with overshoot
	const poseActs = acts.filter((x) => x.pose);
	let pi = 0;
	poseActs.forEach((x, i) => {
		if (x.t <= t) pi = i;
	});
	const cur = poseActs[pi];
	const prev = poseActs[Math.max(0, pi - 1)];
	const pB = getPose(cur.pose!, t - cur.t);
	let pose = pB;
	if (pi > 0) {
		const pA = getPose(prev.pose!, t - prev.t);
		const k = ease('back', clamp((t - cur.t) / 0.32));
		pose = {...pB};
		for (const f of POSE_KEYS) pose[f] = lerp(pA[f], pB[f], k);
		pose.bob += Math.sin(clamp((t - cur.t) / 0.2) * Math.PI) * 7; // anticipation dip
	}

	// expression
	const exActs = acts.filter((x) => x.expr);
	let ei = 0;
	exActs.forEach((x, i) => {
		if (x.t <= t) ei = i;
	});
	const eB = getExpression(exActs[ei].expr!);
	let expr = eB;
	if (ei > 0) {
		const eA = getExpression(exActs[ei - 1].expr!);
		const k = ease('out', clamp((t - exActs[ei].t) / 0.18));
		expr = {...eB};
		for (const f of EXPR_KEYS) expr[f] = lerp(eA[f], eB[f], k);
	}

	// gaze / turn / facing (step + smooth)
	const lookTrack = acts.filter((x) => x.look).map((x) => ({t: x.t, lx: x.look![0], ly: x.look![1]}));
	const lk = sampleTrack(lookTrack as never, t, ['lx', 'ly'], {lx: 0, ly: 0});
	const turnTrack = [{t: -1, v: a.turn ?? 0}, ...acts.filter((x) => x.turn !== undefined).map((x) => ({t: x.t + 0.18, v: x.turn!}))];
	const turn = sampleTrack(turnTrack as never, t, ['v'], {v: 0}).v;
	let facing: 1 | -1 = a.facing ?? 1;
	acts.forEach((x) => {
		if (x.facing && x.t <= t) facing = x.facing;
	});

	// blink
	const seed = id.length * 0.37;
	const period = 3.1 + (seed % 1.4);
	const ph = (t + seed) % period;
	const blink = ph < 0.13 ? Math.sin((ph / 0.13) * Math.PI) : 0;

	// talk
	let talk = 0;
	for (const w of words) {
		if (t >= w.s && t <= w.e) {
			const syl = Math.max(1, Math.round(w.w.replace(/[^\p{L}]/gu, '').length / 3));
			talk = 0.25 + 0.5 * Math.abs(Math.sin(((t - w.s) / Math.max(0.05, w.e - w.s)) * Math.PI * syl));
		}
	}
	for (const [s, e] of a.talk ?? []) {
		if (t >= s && t <= e) talk = Math.max(talk, 0.2 + 0.5 * Math.abs(Math.sin(t * 22 + noise1(id, t * 4) * 2)));
	}

	return (
		<g transform={`translate(${pos.x},${pos.y}) scale(${pos.scale})`}>
			<Character
				look={look}
				kit={kit}
				pose={pose}
				facing={facing}
				head={{expr, turn, lookX: lk.lx, lookY: lk.ly, talk, blink, time: t}}
				handProp={a.hold ? <g transform="scale(0.36) translate(0,40)"><PropShape kind={a.hold} /></g> : undefined}
			/>
		</g>
	);
};

/* ------------------------------------------------------------------ */
/* camera                                                               */
/* ------------------------------------------------------------------ */

const frameKey = (k: CamKey, shot: Shot, W: number, H: number, floor: number): {t: number; x: number; y: number; zoom: number; rot: number; ease?: CamKey['ease']} => {
	const base = {t: k.t, x: W / 2, y: H / 2, zoom: 1, rot: k.rot ?? 0, ease: k.ease};
	const find = (id: string) => {
		const a = (shot.actors ?? []).find((x) => actorId(x) === id);
		if (!a) throw new Error(`Camera 'on' references unknown actor "${id}"`);
		const p = actorPos({...a, enter: undefined, exit: undefined}, k.t, W, H, floor);
		const look = resolveLook(a.who);
		return {...p, hy: p.y - headOffset(look) * p.scale, h: (headOffset(look) + 100) * p.scale};
	};
	const ref = Math.min(W, H);
	let r = {...base};
	if (k.frame && k.frame !== 'wide') {
		if (k.frame === 'two') {
			const ids = Array.isArray(k.on) ? k.on : [k.on!, k.on!];
			const A = find(ids[0]);
			const B = find(ids[1]);
			const span = Math.abs(A.x - B.x) + 330 * A.scale;
			const zoom = Math.min((W * 0.95) / span, (H * 0.55) / ((A.h + B.h) / 2 - 150 * A.scale));
			r = {...base, x: (A.x + B.x) / 2, y: (A.hy + B.hy) / 2 + 190 * A.scale, zoom};
		} else {
			const A = find(Array.isArray(k.on) ? k.on[0] : k.on!);
			const hw = 152 * A.scale;
			const P = {
				ecu: {z: (0.95 * ref) / hw, dy: 10},
				cu: {z: (0.62 * ref) / hw, dy: 70},
				mcu: {z: (0.44 * ref) / hw, dy: 140},
				ms: {z: (0.3 * ref) / hw, dy: 220},
				full: {z: (0.7 * H) / A.h, dy: 0},
			}[k.frame];
			r = {...base, x: A.x, y: k.frame === 'full' ? A.y - A.h / 2 + 20 * A.scale : A.hy + P.dy * A.scale, zoom: P.z};
		}
	}
	return {
		...r,
		x: k.x ?? r.x,
		y: k.y ?? r.y,
		zoom: k.zoom ?? r.zoom,
	};
};

export const shotCamera = (shot: Shot, t: number, W: number, H: number, floor: number): Cam => {
	const keys = (shot.camera?.length ? shot.camera : [{t: 0, zoom: 1}, {t: shot.dur, zoom: 1.05, ease: 'linear' as const}]).map((k) =>
		frameKey(k, shot, W, H, floor),
	);
	const c = sampleTrack(keys as never, t, ['x', 'y', 'zoom', 'rot'], {x: W / 2, y: H / 2, zoom: 1, rot: 0});
	// shake
	let amt = 0;
	if (typeof shot.shake === 'number') amt = shot.shake;
	else
		for (const s of shot.shake ?? []) {
			const d = s.dur ?? 0.45;
			if (t >= s.t && t < s.t + d) amt = Math.max(amt, s.amt * (1 - (t - s.t) / d));
		}
	const hh = shot.handheld ?? 0.6;
	const z = c.zoom;
	return {
		x: c.x + (noise1('hx', t * 0.6) * 7 * hh + noise1('sx', t * 30) * 26 * amt) / z,
		y: c.y + (noise1('hy', t * 0.5) * 6 * hh + noise1('sy', t * 30) * 26 * amt) / z,
		zoom: z * (1 + noise1('hz', t * 0.3) * 0.004 * hh),
		rot: c.rot + noise1('hr', t * 0.4) * 0.35 * hh + noise1('sr', t * 25) * 1.6 * amt,
	};
};

/* ------------------------------------------------------------------ */
/* shot                                                                 */
/* ------------------------------------------------------------------ */

export const ShotView: React.FC<{shot: Shot; words: Word[]}> = ({shot, words}) => {
	const frame = useCurrentFrame();
	const {width: W, height: H, fps} = useVideoConfig();
	const t = (frame / fps) * (shot.speed ?? 1);
	const set = SETS[shot.set.type];
	if (!set) throw new Error(`Unknown set "${shot.set.type}"`);
	const floor = set.floor(H);
	const cam = shotCamera(shot, t, W, H, floor);
	const light = set.light(shot.set);
	const actors = [...(shot.actors ?? [])].sort((a, b) => actorPos(a, t, W, H, floor).y - actorPos(b, t, W, H, floor).y);
	const blur = (shot.set.blur as number) ?? 0;
	const setProps = {W, H, t, frame, opts: shot.set};

	// transition in
	const tr = shot.transition ?? 'cut';
	const k = clamp(frame / (fps * 0.3));
	let wrapStyle: React.CSSProperties = {};
	if (tr === 'whip') wrapStyle = {transform: `translateX(${(1 - ease('out', k)) * W * 0.6}px)`, filter: k < 1 ? `blur(${(1 - k) * 30}px)` : undefined};
	if (tr === 'zoom') wrapStyle = {transform: `scale(${1 + (1 - ease('out', k)) * 0.35})`, filter: k < 1 ? `blur(${(1 - k) * 14}px)` : undefined};
	if (tr === 'glitch' && frame < 6) wrapStyle = {transform: `translate(${(frame % 2 ? -1 : 1) * 30}px, ${(frame % 3) * 8}px)`, filter: 'hue-rotate(90deg) saturate(3)'};

	return (
		<AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
			<AbsoluteFill style={wrapStyle}>
				<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{display: 'block'}}>
					<CamCtx.Provider value={{cam, W, H}}>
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
								{(shot.props ?? []).filter((p) => p.type !== 'ball').map((p, i) => (
									<WorldProp key={i} p={p} t={t} />
								))}
								{actors.map((a) => (
									<ActorView key={actorId(a)} a={a} t={t} W={W} H={H} floor={floor} words={shot.speaker === actorId(a) ? words : []} />
								))}
								{(shot.props ?? []).filter((p) => p.type === 'ball').map((p, i) => (
									<WorldProp key={i} p={p} t={t} />
								))}
								{actors
									.filter((a) => a.tag)
									.map((a) => {
										const look = resolveLook(a.who);
										const p = actorPos(a, t, W, H, floor);
										return (
											<NameTag
												key={actorId(a)}
												x={p.x}
												y={p.y - (headOffset(look) + 135) * p.scale}
												scale={p.scale * 0.75}
												t={t}
												text={typeof a.tag === 'string' ? a.tag : look.name}
												color={a.tagColor}
											/>
										);
									})}
							</Layer>
							{set.Front && <set.Front {...setProps} />}
						</LightCtx.Provider>
					</CamCtx.Provider>
					<ScreenFx W={W} H={H} t={t} dur={shot.dur} frame={frame} fx={shot.fx ?? []} />
					{(shot.ui ?? []).map((u, i) => (
						<Overlay key={i} W={W} H={H} t={t} shotDur={shot.dur} u={u} />
					))}
				</svg>
			</AbsoluteFill>
			{tr === 'flash' && k < 1 && <AbsoluteFill style={{background: '#fff', opacity: 1 - ease('out', k)}} />}
			{tr === 'fade' && k < 1 && <AbsoluteFill style={{background: '#000', opacity: 1 - ease('inOut', k)}} />}
			{(shot.sfx ?? []).map((s, i) => (
				<Sequence key={i} from={Math.round(s.t * fps)} layout="none">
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
	const chunks = chunkWords(words, 3);
	let from = 0;
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{ep.shots.map((s, i) => {
				const d = shotFrames(s, fps);
				const el = (
					<Sequence key={i} from={from} durationInFrames={d}>
						<ShotView shot={s} words={perShot[i]} />
					</Sequence>
				);
				from += d;
				return el;
			})}
			{ep.captions !== false && (
				<AbsoluteFill>
					<svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
						<Captions chunks={chunks} t={frame / fps} W={W} H={H} highlight={ep.accent} />
					</svg>
				</AbsoluteFill>
			)}
			{ep.audio?.voice && <Audio src={staticFile(ep.audio.voice)} />}
			{ep.audio?.music && <Audio src={staticFile(ep.audio.music)} volume={ep.audio.musicVolume ?? 0.25} />}
		</AbsoluteFill>
	);
};
