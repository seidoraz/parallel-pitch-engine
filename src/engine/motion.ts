/**
 * How an actor moves (pure, shared by the renderer, the macros and the joint queries).
 *
 * - a pose change is never one uniform blend: hips lead, then the upper arms, then the forearms and hands, the head comes last;
 *   every part is a damped spring (soft start, small overshoot, settle), with a dip the other way just before the act;
 * - whoever travels, walks or runs: the gait follows the ground distance, so the planted foot stays planted;
 * - whoever stands shifts his weight from leg to leg;
 * - hair and the shirt hem trail behind the movement.
 */
import {RIG_SCALE, resolveChar} from '../rig/adapter';
import {solve, type Pose3} from '../rig/body/skeleton';
import {ACTION_POSES, STRIDE_LEN, STRIKE, STRIDE_POSES, crouch, getPose3, layerPose, lerpPose, type BlendK} from '../rig/poses';
import {actorPos} from './sceneMath';
import type {Act, ActorSpec} from './types';
import {clamp, lerp, sampleTrack} from './util';

const smooth = (a: number, b: number, v: number) => {
	const k = clamp((v - a) / (b - a));
	return k * k * (3 - 2 * k);
};
/** response of a damped spring to a step at t = 0 */
export const spring = (t: number, w: number, z: number) => {
	if (t <= 0) return 0;
	const wd = w * Math.sqrt(1 - z * z);
	return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
};
/** poses that are not a man on his feet: no weight shift, no walking when he is moved */
const GROUNDED = new Set(['kneel', 'sit', 'slide', 'kneeSlide', 'fall', 'fallBack', 'sink', 'beaten', 'dive', 'diveL', 'diveR', 'siu', 'signContract', 'bicycle', 'kick', 'twirl', 'plane', 'jump']);

/** celebrations that are in the action list but have no wind-up of their own: they blend like any other pose */
const SOFT = new Set(['jump', 'pump', 'sink']);
const isAction = (n: string) => ACTION_POSES.has(n) && !SOFT.has(n);

/** size of a pose change, 0 (almost the same) .. 1 (arms from the hips to the sky) */
const change = (a: Pose3, b: Pose3) => {
	const arm = (s: 'l' | 'r') => Math.abs(a[s].raise - b[s].raise) + 0.6 * Math.abs(a[s].swing - b[s].swing) + 0.4 * Math.abs(a[s].bend - b[s].bend);
	return clamp((Math.max(arm('l'), arm('r')) + 0.5 * Math.abs(a.yaw - b.yaw)) / 190);
};
const blendK = (dt: number, big: number, action: boolean): BlendK => {
	if (action) {
		// a kick or a dive has its own wind-up: only take the pose over quickly
		const k = smooth(0, 0.17, dt);
		const k2 = smooth(0.02, 0.22, dt);
		return {hips: k, legs: k, arm: k, fore: k2, ik: k, head: k2, hand: k2};
	}
	const w = lerp(1.12, 0.86, big);
	return {
		hips: spring(dt, 17 * w, 0.72),
		legs: spring(dt, 18 * w, 0.84),
		arm: spring(dt - 0.025, 15 * w, 0.6),
		fore: spring(dt - 0.075, 15 * w, 0.54),
		ik: spring(dt - 0.04, 15.5 * w, 0.8),
		head: spring(dt - 0.05, 13.5 * w, 0.62),
		hand: spring(dt - 0.06, 15 * w, 0.8),
	};
};

type PoseAct = Act & {pose: NonNullable<Act['pose']>};
export type ActorMotion = {
	pose: Pose3;
	facing: 1 | -1;
	/** sideways shift of the whole figure that keeps the feet planted, rig px */
	dx: number;
	/** name of the current pose */
	cur: string;
	/** 0..1: how much of him is walking or running right now */
	gait: number;
	/** stretch (+) and squash (-) along the height */
	stretch: number;
};
type Env = {W: number; H: number; floor: number};
const ENV: Env = {W: 1080, H: 1920, floor: 1651};

/** speed in rig px per second (sign = direction) */
const velAt = (a: ActorSpec, t: number, e: Env, h = 0.02) => {
	const p = actorPos(a, t - h, e.W, e.H, e.floor);
	const q = actorPos(a, t + h, e.W, e.H, e.floor);
	return (q.x - p.x) / (2 * h) / (Math.max(0.05, (p.scale + q.scale) / 2) * RIG_SCALE);
};

const seedOf = (a: ActorSpec) => {
	const s = `${a.id ?? ''}${typeof a.who === 'string' ? a.who : a.who.name}`;
	let h = 7;
	for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
	return h / 9973;
};
const rnd = (n: number) => {
	const x = Math.sin(n * 127.1 + 3.7) * 43758.5453;
	return x - Math.floor(x);
};

/** which leg carries the weight: -1 left .. 1 right; changes every 1.6-2.8 s with a soft step */
const weightAt = (t: number, seed: number) => {
	const T = 2.15 + 0.7 * seed;
	const u = t / T + seed * 5;
	const i = Math.floor(u);
	const side = (k: number) => ((k & 1) === 0 ? 1 : -1) * (0.65 + 0.35 * rnd(k + seed * 91));
	return lerp(side(i - 1), side(i), smooth(0, 0.42, (u - i) * T));
};

export const actorMotion = (a: ActorSpec, t: number, W = ENV.W, H = ENV.H, floor = ENV.floor): ActorMotion => {
	const env = {W, H, floor};
	const acts = [{t: 0, pose: 'idle' as const} as Act, ...(a.acts ?? [])].sort((p, q) => p.t - q.t);
	const pa = acts.filter((x) => x.pose) as PoseAct[];
	let pi = 0;
	pa.forEach((x, i) => {
		if (x.t <= t) pi = i;
	});
	const travels = !!(a.moves?.length || (a.enter && (a.enter.from === 'left' || a.enter.from === 'right')) || (a.exit && (a.exit.to === 'left' || a.exit.to === 'right')));

	/* facing: every pose is turned the way its owner faced while it was held; a change of facing alone is a turn, not a flip */
	const fa = acts.filter((x) => x.facing);
	const explicit = (s: number): 1 | -1 | 0 => {
		let f: 1 | -1 | 0 = a.facing ?? 0;
		for (const x of fa) if (x.t <= s) f = x.facing!;
		return f;
	};
	const facingAt = (i: number, s: number): number => {
		const f = explicit(s);
		if (f) {
			const last = [...fa].reverse().find((x) => x.t <= s);
			if (last && last.t > pa[i].t + 0.02) {
				const was = explicit(last.t - 0.001);
				if (was && was !== f) return lerp(was, f, smooth(0, 0.3, s - last.t));
			}
			return f;
		}
		if (STRIDE_POSES[pa[i].pose] && a.moves?.length) {
			const v = velAt(a, s, env, 0.05);
			if (Math.abs(v) > 8) return v > 0 ? 1 : -1;
			const past = actorPos(a, s, W, H, floor).x - actorPos(a, pa[i].t, W, H, floor).x;
			if (Math.abs(past) > 1) return past > 0 ? 1 : -1;
		}
		return 1;
	};

	/* cycles walked since t0: ground distance / stride length; feet never spin faster than a sprint.
	   Counted from fixed points in time (never a sliding window), so the legs can only go forwards. */
	const cycles = (t0: number, s: number, len: number, idleRate: number, maxRate: number) => {
		if (s <= t0) return {n: 0, moved: false};
		const cuts = [...(a.moves ?? []).map((m) => m.t)];
		if (a.enter) cuts.push(a.enter.at ?? 0, (a.enter.at ?? 0) + (a.enter.dur ?? 0.6));
		if (a.exit) cuts.push(a.exit.at, a.exit.at + (a.exit.dur ?? 0.6));
		const ts = [t0, ...cuts.filter((x) => x > t0 && x < s).sort((p, q) => p - q), s];
		let c = 0;
		let moved = false;
		for (let i = 1; i < ts.length; i++) {
			const [p0, p1] = [ts[i - 1], ts[i]];
			if (p1 - p0 < 1e-5) continue;
			const x0 = actorPos(a, p0 + 1e-4, W, H, floor);
			const x1 = actorPos(a, p1, W, H, floor);
			if (Math.abs(x1.x - x0.x) / (Math.max(0.05, x0.scale) * RIG_SCALE) / (p1 - p0) < 12) {
				if (!moved) c += idleRate * (p1 - p0);
				continue;
			}
			const h = Math.max(1 / 40, (p1 - p0) / 1200);
			let prev = x0;
			for (let q = p0; q < p1 - 1e-6; q += h) {
				const dt = Math.min(h, p1 - q);
				const p = actorPos(a, q + dt, W, H, floor);
				const d = Math.abs(p.x - prev.x) / (Math.max(0.05, p.scale) * RIG_SCALE);
				if (d / dt > 30) {
					moved = true;
					c += Math.min(maxRate * dt, d / len);
				} else if (!moved) c += idleRate * dt;
				prev = p;
			}
		}
		return {n: c, moved};
	};
	const bodyH = resolveChar(a.who).body.height;

	const poseOf = (i: number, s: number): Pose3 => {
		const act = pa[i];
		const end = pa[i + 1]?.t ?? Infinity;
		const name = act.pose;
		const f = facingAt(i, Math.min(s, end - 0.001));
		const rate = STRIDE_POSES[name];
		let q: Pose3;
		if (rate && a.moves?.length) {
			const len = STRIDE_LEN[name] * bodyH;
			const c = cycles(act.t, s, len, rate, name === 'walk' ? 2 : 3.1);
			q = getPose3(name, c.n / rate);
			if (c.moved) {
				// he stops: the legs come together instead of freezing in mid-stride
				const v = Math.abs(velAt(a, s, env, 0.03));
				const go = smooth(40, 330, v);
				if (go < 1) {
					const still = {...getPose3('idle', s), yaw: 38};
					q = lerpPose(still, q, go);
				}
				// he leans into a start and back into a stop
				const acc = (Math.abs(velAt(a, s + 0.07, env, 0.03)) - Math.abs(velAt(a, s - 0.07, env, 0.03))) / 0.14;
				q = {...q, lean: q.lean + clamp(acc / 420, -9, 9)};
			}
		} else q = getPose3(name, s - act.t);
		return {...q, yaw: q.yaw * f};
	};

	/* the chain of the last acts, each blended over the one before: an interrupted move flows into the next one */
	let start = Math.max(0, pi - 3);
	for (let i = pi; i > start; i--) if (pa[i].snap) start = i;
	let pose = poseOf(start, t);
	for (let i = start + 1; i <= pi; i++) {
		const b = poseOf(i, t);
		const action = isAction(pa[i].pose);
		const from = pose;
		pose = layerPose(pose, b, blendK(t - pa[i].t, change(pose, b), action));
		// a rising or falling arm folds at the elbow and travels in front of the body, it does not swing out like a railway signal
		const u = clamp((t - pa[i].t) / 0.3);
		if (!action && u < 1) {
			const m = Math.sin(Math.pow(u, 0.85) * Math.PI);
			const arc = (p: Pose3['l'], q: Pose3['l'], w: Pose3['l']): Pose3['l'] => {
				const k = m * clamp(Math.abs(w.raise - q.raise) / 115);
				return k < 0.01 ? p : {...p, bend: p.bend + 74 * k, swing: p.swing + 30 * k, inward: lerp(p.inward, 0.5, 0.8 * k)};
			};
			pose = {...pose, l: arc(pose.l, from.l, b.l), r: arc(pose.r, from.r, b.r)};
		}
	}
	/* anticipation: just before the next act he dips the other way */
	const nx = pa[pi + 1];
	if (nx && !nx.snap && !isAction(nx.pose) && nx.t - t < 0.14 && pa[pi].pose !== nx.pose && !GROUNDED.has(pa[pi].pose)) {
		const b = poseOf(pi + 1, nx.t);
		const u = (t - (nx.t - 0.14)) / 0.2;
		const A = Math.sin(clamp(u) * Math.PI);
		const big = change(pose, b);
		const up = clamp((Math.max(b.l.raise, b.r.raise) - Math.max(pose.l.raise, pose.r.raise)) / 120);
		pose = crouch(layerPose(pose, b, {hips: -0.07 * A, legs: 0, arm: -0.1 * A, fore: -0.08 * A, ik: 0, head: -0.1 * A, hand: 0}), (4 * big + 9 * up) * A);
	}
	const last = pa[pi];
	if (pi > start && !last.snap && !isAction(last.pose) && t - last.t < 0.06) {
		// the tail of that dip
		const prev = pa[pi - 1];
		if (prev.pose !== last.pose && !GROUNDED.has(prev.pose)) {
			const b = poseOf(pi, last.t);
			const o = poseOf(pi - 1, last.t);
			const A = Math.sin(((t - (last.t - 0.14)) / 0.2) * Math.PI);
			const up = clamp((Math.max(b.l.raise, b.r.raise) - Math.max(o.l.raise, o.r.raise)) / 120);
			pose = crouch(pose, (4 * change(o, b) + 9 * up) * Math.max(0, A));
		}
	}

	/* moved without a gait (slid in by the director): he walks or runs there */
	let gait = STRIDE_POSES[last.pose] ? 1 : 0;
	if (travels && !a.glide && !gait && last.pose !== 'gk' && !isAction(last.pose) && !GROUNDED.has(last.pose)) {
		const v = velAt(a, t, env);
		const g = smooth(130, 420, Math.abs(v));
		if (g > 0) {
			const dir = v > 0 ? 1 : -1;
			const r = smooth(700, 1250, Math.abs(v));
			const t0 = Math.min(...[a.enter?.at ?? (a.enter ? 0 : Infinity), a.exit?.at ?? Infinity, ...(a.moves ?? []).map((m) => m.t - 1)]);
			const n = cycles(t0, t, (r > 0.5 ? STRIDE_LEN.run : STRIDE_LEN.walk) * bodyH, 0, r > 0.5 ? 3 : 2).n;
			const w = getPose3('walk', n / STRIDE_POSES.walk);
			const q = r > 0 ? lerpPose(w, getPose3('run', n / STRIDE_POSES.run), r) : w;
			pose = lerpPose(pose, {...q, yaw: 90 * dir, lh: g > 0.5 ? q.lh : pose.lh, rh: g > 0.5 ? q.rh : pose.rh}, g);
			gait = g;
		}
	}

	/* standing: weight on one leg, the other knee soft, hips across, shoulders and head level it out */
	let dx = 0;
	if (!GROUNDED.has(last.pose) && gait < 1 && Math.abs(pose.yaw) < 60) {
		const settle = isAction(last.pose) ? 0 : clamp((t - last.t) / 0.5);
		const k = settle * (1 - gait) * clamp(1 - (pose.air ?? 0) / 30) * clamp(1 - Math.max(Math.abs(pose.ll.swing), Math.abs(pose.rl.swing)) / 34);
		if (k > 0) {
			const seed = seedOf(a);
			const w = weightAt(t, seed) * k;
			const free = (side: 1 | -1) => Math.max(0, side * w); // left leg is free when the weight is on the right
			const body = resolveChar(a.who).body;
			const feet = (q: Pose3) => {
				const s = solve(q, body);
				return (s.an.l[0] + s.an.r[0]) / 2;
			};
			const before = feet(pose);
			pose = {
				...pose,
				ll: {...pose.ll, spread: pose.ll.spread + 3.1 * w, swing: pose.ll.swing + 9 * free(1), knee: pose.ll.knee + 18 * free(1), ankle: pose.ll.ankle - 9 * free(1)},
				rl: {...pose.rl, spread: pose.rl.spread - 3.1 * w, swing: pose.rl.swing + 9 * free(-1), knee: pose.rl.knee + 18 * free(-1), ankle: pose.rl.ankle - 9 * free(-1)},
				spineRoll: pose.spineRoll - 3 * w,
				spineYaw: pose.spineYaw + 3 * w,
				headRoll: pose.headRoll + 2.2 * w,
			};
			dx = before - feet(pose);
		}
	}

	/* the standing leg of a kick does not slide while the other one swings */
	if (last.pose === 'shoot') {
		const s0 = last.t + 0.2;
		const s1 = last.t + STRIKE + 0.05;
		if (t > s0) {
			const body = resolveChar(a.who).body;
			const foot = (s: number, q: Pose3) => {
				const p = actorPos(a, s, W, H, floor);
				return p.x / (Math.max(0.05, p.scale) * RIG_SCALE) + solve(q, body).an.l[0];
			};
			const s = Math.min(t, s1);
			dx = (foot(s0, poseOf(pi, s0)) - foot(s, s === t ? pose : poseOf(pi, s))) * (1 - smooth(s1, s1 + 0.3, t));
		}
	}

	const air = (s: number) => poseOf(pi, s).air ?? 0;
	const stretch = (pose.air ?? 0) > 2 && !GROUNDED.has(last.pose) ? clamp(Math.abs(air(t + 0.02) - air(t - 0.02)) / 0.04 / 26000, 0, 0.045) : 0;

	if (a.carry) {
		// this arm holds something: it hangs back and does not swing with the steps
		const arm = {...pose[a.carry], swing: -26 + 0.12 * pose[a.carry].swing, raise: 9, bend: 5, inward: 0.1, ik: undefined};
		pose = a.carry === 'l' ? {...pose, l: arm, lh: 'grip'} : {...pose, r: arm, rh: 'grip'};
	}
	const turnTrack = [{t: -1, v: a.turn ?? 0}, ...acts.filter((x) => x.turn !== undefined).map((x) => ({t: x.t + 0.2, v: x.turn!}))];
	const turn = sampleTrack(turnTrack as never, t, ['v'], {v: 0}).v;
	return {pose: {...pose, yaw: pose.yaw + turn * 55}, facing: pose.yaw < -1 ? -1 : 1, dx, cur: last.pose, gait, stretch};
};

/** how far hair and cloth trail behind the head, rig px (x) */
export const actorDrag = (a: ActorSpec, t: number, W = ENV.W, H = ENV.H, floor = ENV.floor): number => {
	const body = resolveChar(a.who).body;
	const at = (s: number) => {
		const m = actorMotion(a, s, W, H, floor);
		const p = actorPos(a, s, W, H, floor);
		const sk = solve(m.pose, body);
		return {x: p.x / (Math.max(0.05, p.scale) * RIG_SCALE) + m.dx + sk.headC[0], yaw: sk.head.yaw};
	};
	const n = at(t);
	const b = at(t - 0.07);
	const c = at(t - 0.15);
	const v = n.x - 0.6 * b.x - 0.4 * c.x;
	const y = n.yaw - 0.6 * b.yaw - 0.4 * c.yaw;
	return clamp(-v * 0.2 - y * 0.28, -24, 24);
};
