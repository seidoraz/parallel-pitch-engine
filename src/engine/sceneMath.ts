import {HEAD_W, RIG_SCALE, headHeight, resolveChar} from '../rig/adapter';
import {groundOffset, solve, type Pose3} from '../rig/body/skeleton';
import {getPose3, lerpPose} from '../rig/poses';
import type {Cam} from './camera';
import type {Look} from './character/types';
import type {ActorSpec, CamKey, JointName, MarkPt, Shot} from './types';
import type {PropSpec} from './props';
import {clamp, ease, noise1, sampleTrack} from './util';

/* Pure (React-free) scene math, shared by the renderer and the QA script. */

export const actorId = (a: ActorSpec) => a.id ?? (typeof a.who === 'string' ? a.who : a.who.name);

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

/** head geometry of an actor in world units */
export const headInfo = (who: string | Look, scale: number) => {
	const ch = resolveChar(who);
	const k = RIG_SCALE * scale;
	return {ch, up: headHeight(ch) * k, hw: HEAD_W * k, fh: 0.66 * scale};
};

/* ------------------------------------------------------------------ */
/* camera                                                               */
/* ------------------------------------------------------------------ */

export const frameKey = (k: CamKey, shot: Shot, W: number, H: number, floor: number): {t: number; x: number; y: number; zoom: number; rot: number; ease?: CamKey['ease']} => {
	const base = {t: k.t, x: W / 2, y: H / 2, zoom: 1, rot: k.rot ?? 0, ease: k.ease};
	const find = (id: string) => {
		const a = (shot.actors ?? []).find((x) => actorId(x) === id);
		if (!a) throw new Error(`Camera 'on' references unknown actor "${id}"`);
		const p = actorPos({...a, enter: undefined, exit: undefined}, k.t, W, H, floor);
		const hi = headInfo(a.who, p.scale);
		return {...p, hy: p.y - hi.up, h: hi.up + 90 * p.scale * 0.66, hw: hi.hw, fh: hi.fh};
	};
	const ref = Math.min(W, H);
	let r = {...base};
	if (k.frame && k.frame !== 'wide') {
		if (k.frame === 'two') {
			const ids = Array.isArray(k.on) ? k.on : [k.on!, k.on!];
			const A = find(ids[0]);
			const B = find(ids[1]);
			const span = Math.abs(A.x - B.x) + A.hw * 2.6;
			const zoom = Math.min((W * 0.95) / span, (H * 0.5) / (A.h * 0.6));
			r = {...base, x: (A.x + B.x) / 2, y: (A.hy + B.hy) / 2 + 190 * A.fh, zoom};
		} else {
			const A = find(Array.isArray(k.on) ? k.on[0] : k.on!);
			const hw = A.hw;
			const P = {
				ecu: {z: (0.95 * ref) / hw, dy: 10},
				cu: {z: (0.62 * ref) / hw, dy: 70},
				mcu: {z: (0.44 * ref) / hw, dy: 140},
				ms: {z: (0.3 * ref) / hw, dy: 220},
				full: {z: (0.7 * H) / A.h, dy: 0},
			}[k.frame];
			r = {...base, x: A.x, y: k.frame === 'full' ? A.y - A.h / 2 : A.hy + P.dy * A.fh, zoom: P.z};
		}
	}
	return {
		...r,
		x: k.x ?? r.x,
		y: k.y ?? r.y,
		zoom: (k.zoom ?? r.zoom) * (k.zoomMul ?? 1),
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
/* time remap + poses + joints (pure; shared by renderer and macros)    */
/* ------------------------------------------------------------------ */

/** piecewise-linear lookup in a {t, at} table (extrapolates with slope 1 past the ends) */
export const warpTime = (warp: Shot['warp'], t: number): number => {
	if (!warp?.length) return t;
	if (t <= warp[0].t) return warp[0].at + (t - warp[0].t);
	for (let i = 1; i < warp.length; i++) {
		const a = warp[i - 1];
		const b = warp[i];
		if (t <= b.t) return a.at + ((t - a.t) / Math.max(1e-6, b.t - a.t)) * (b.at - a.at);
	}
	const l = warp[warp.length - 1];
	return l.at + (t - l.t);
};
/** inverse of warpTime (animation seconds -> shot seconds) */
export const unwarpTime = (warp: Shot['warp'], at: number): number => warpTime(warp?.map((k) => ({t: k.at, at: k.t})), at);

/** the three clocks of a shot at real shot time r: fx clock (warped) and the frozen animation clock */
export const shotClocks = (shot: Shot, r: number) => {
	const tw = warpTime(shot.warp, r * (shot.speed ?? 1));
	const tA = shot.freezeAt !== undefined ? Math.min(tw, shot.freezeAt) : tw;
	return {tw, tA};
};

/** the pose an actor holds at time t (same selection + blend as the renderer, without micro-acting) */
export const actorPose = (a: ActorSpec, tReal: number, twos = true): {pose: Pose3; facing: 1 | -1} => {
	const t = twos ? Math.floor(tReal * 15) / 15 : tReal;
	const acts = [{t: 0, pose: 'idle' as const}, ...(a.acts ?? [])].sort((p, q) => p.t - q.t);
	const pa = acts.filter((x) => x.pose);
	let pi = 0;
	pa.forEach((x, i) => {
		if (x.t <= t) pi = i;
	});
	const cur = pa[pi];
	let pose = getPose3(cur.pose!, t - cur.t);
	if (pi > 0) pose = lerpPose(getPose3(pa[pi - 1].pose!, t - pa[pi - 1].t), pose, ease('back', clamp((t - cur.t) / 0.34)));
	let facing: 1 | -1 = a.facing ?? 1;
	acts.forEach((x) => {
		if ((x as {facing?: 1 | -1}).facing && x.t <= t) facing = (x as {facing?: 1 | -1}).facing!;
	});
	const turnTrack = [{t: -1, v: a.turn ?? 0}, ...acts.filter((x) => (x as {turn?: number}).turn !== undefined).map((x) => ({t: x.t + 0.2, v: (x as {turn?: number}).turn!}))];
	const turn = sampleTrack(turnTrack as never, t, ['v'], {v: 0}).v;
	return {pose: {...pose, yaw: pose.yaw * facing + turn * 55}, facing};
};

/** world position of one joint of an actor at time t */
export const actorJoint = (a: ActorSpec, j: JointName, t: number, W = 1080, H = 1920, floor = 1651): [number, number] => {
	const p = actorPos(a, t, W, H, floor);
	const {pose} = actorPose(a, t);
	const ch = resolveChar(a.who);
	const sk = solve(pose, ch.body);
	const lift = -groundOffset(sk) - (pose.air ?? 0);
	const v =
		j === 'head' ? sk.headC
		: j === 'chest' ? [(sk.neckBase[0] * 2 + sk.waist[0]) / 3, (sk.neckBase[1] * 2 + sk.waist[1]) / 3, 0]
		: j === 'pelvis' ? sk.pelvis
		: j === 'handL' ? sk.wr.l
		: j === 'handR' ? sk.wr.r
		: j === 'footL' ? sk.toe.l
		: j === 'footR' ? sk.toe.r
		: j === 'kneeL' ? sk.kn.l
		: sk.kn.r;
	const k = p.scale * RIG_SCALE;
	return [p.x + v[0] * k, p.y + (v[1] + lift) * k];
};

/** position of a ball prop at time t (same maths as the renderer, incl. parabolic arcs) */
export const ballAt = (p: Extract<PropSpec, {type: 'ball'}>, t: number) => {
	const q = sampleTrack(p.path, t, ['x', 'y', 'scale'], {x: 0, y: 0, scale: 1});
	for (let i = 1; i < p.path.length; i++) {
		const a = p.path[i - 1];
		const b = p.path[i];
		if (b.arc && t > a.t && t < b.t) {
			const k = (t - a.t) / (b.t - a.t);
			q.y -= b.arc * 4 * k * (1 - k);
		}
	}
	return {x: q.x, y: q.y, r: (p.size ?? 26) * q.scale};
};

/** resolve a mark point (or the midpoint of several) at animation time t */
export const markPoint = (shot: Shot, pts: MarkPt[], t: number, W = 1080, H = 1920, floor = 1651): [number, number] => {
	const one = (m: MarkPt): [number, number] => {
		if (Array.isArray(m)) return m;
		if ('ball' in m) {
			const b = (shot.props ?? []).find((x) => x.type === 'ball') as Extract<PropSpec, {type: 'ball'}> | undefined;
			if (!b) return [W / 2, H / 2];
			const q = ballAt(b, t);
			return [q.x, q.y];
		}
		const a = (shot.actors ?? []).find((x) => actorId(x) === m.actor);
		if (!a) throw new Error(`mark: unknown actor "${m.actor}"`);
		const q = actorJoint(a, m.joint, t, W, H, floor);
		return [q[0] + (m.dx ?? 0), q[1] + (m.dy ?? 0)];
	};
	const ps = pts.map(one);
	return [ps.reduce((s, q) => s + q[0], 0) / ps.length, ps.reduce((s, q) => s + q[1], 0) / ps.length];
};
