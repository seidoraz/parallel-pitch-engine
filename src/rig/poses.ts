import type {ArmPose, HandShape, LegPose, Pose3} from './body/skeleton';

const arm = (o: Partial<ArmPose> = {}): ArmPose => ({swing: 0, raise: 9, bend: 14, inward: 0.25, ...o});
const leg = (o: Partial<LegPose> = {}): LegPose => ({swing: 0, spread: 4, knee: 3, ankle: 0, ...o});

export const P0: Pose3 = {
	yaw: 0,
	lean: 0,
	side: 0,
	bob: 0,
	spineYaw: 0,
	spinePitch: 0,
	spineRoll: 0,
	headYaw: 0,
	headPitch: 0,
	headRoll: 0,
	l: arm(),
	r: arm(),
	ll: leg(),
	rl: leg(),
	lh: 'relaxed',
	rh: 'relaxed',
	air: 0,
};

type PP = Partial<Omit<Pose3, 'l' | 'r' | 'll' | 'rl'>> & {l?: Partial<ArmPose>; r?: Partial<ArmPose>; ll?: Partial<LegPose>; rl?: Partial<LegPose>};
const p = (o: PP): Pose3 => ({
	...P0,
	...o,
	l: arm(o.l),
	r: arm(o.r),
	ll: leg(o.ll),
	rl: leg(o.rl),
	lh: (o.lh ?? 'relaxed') as HandShape,
	rh: (o.rh ?? 'relaxed') as HandShape,
});

const S = Math.sin;
const TAU = Math.PI * 2;

/** periodic smooth curve through [phase, value] keys (phase 0..1) */
const cyc = (keys: [number, number][]) => (ph0: number): number => {
	const ph = ((ph0 % 1) + 1) % 1;
	const n = keys.length;
	let i = n - 1;
	for (let k = 0; k < n; k++) if (keys[k][0] <= ph) i = k;
	const at = (j: number): [number, number] => {
		const w = Math.floor(j / n);
		const q = keys[((j % n) + n) % n];
		return [q[0] + w, q[1]];
	};
	const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
	const u = (ph - p1[0]) / Math.max(1e-6, p2[0] - p1[0]);
	const h = p2[0] - p1[0];
	const m1 = ((p2[1] - p0[1]) / (p2[0] - p0[0])) * h;
	const m2 = ((p3[1] - p1[1]) / (p3[0] - p1[0])) * h;
	const u2 = u * u;
	const u3 = u2 * u;
	return (2 * u3 - 3 * u2 + 1) * p1[1] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[1] + (u3 - u2) * m2;
};
const jumpArms = cyc([[0, 0.5], [0.14, 0.12], [0.27, 0.42], [0.42, 0.95], [0.62, 1], [0.84, 0.78]]);
/* Gaits are driven by the foot, not by the joints: during contact the foot moves back under the hips at exactly the
   speed of the ground (so it stays planted), in the air it follows a path; hip and knee come from two-bone IK.
   Units: rig px for a leg of 454 + 22; phase 0 = foot strike; `len` = distance covered per cycle. */
type Gait = {len: number; stance: number; x0: number; hip: (ph: number) => number; foot: (ph: number) => number; air: [number, number, number][]};
const TH = 232;
const SH = 222;
const AH = 22;
const FT = 74;
const R1 = Math.PI / 180;
/** ankle [x forward of the hip, height] while the foot is on the ground: rolls over the heel, then over the toe */
const stanceAt = (g: Gait, ph: number): [number, number] => {
	const x = g.x0 - g.len * ph;
	const a = g.foot(ph) * R1;
	const px = a > 0 ? -18 : FT; // pivot: heel or toe
	return [x + px - px * Math.cos(a) - AH * S(a), AH * Math.cos(a) - px * S(a)];
};
const swingPath = (g: Gait) => {
	const e = 0.025;
	const k: [number, [number, number]][] = [[0, stanceAt(g, 0)], [e, stanceAt(g, e)], [g.stance - e, stanceAt(g, g.stance - e)], [g.stance, stanceAt(g, g.stance)], ...g.air.map(([t, x, h]) => [t, [x, h]] as [number, [number, number]])];
	return {x: cyc(k.map(([t, v]) => [t, v[0]])), h: cyc(k.map(([t, v]) => [t, v[1]]))};
};
const mkGait = (g: Gait) => {
	const sw = swingPath(g);
	const leg1 = (ph0: number, hipPh: number) => {
		const ph = ((ph0 % 1) + 1) % 1;
		const [x, h] = ph <= g.stance ? stanceAt(g, ph) : [sw.x(ph), sw.h(ph)];
		const dy = g.hip(hipPh) - h; // ankle below the hip
		const D = Math.min(TH + SH - 1.5, Math.hypot(x, dy));
		const base = Math.atan2(x, dy);
		const ka = Math.acos(Math.max(-1, Math.min(1, (TH * TH + SH * SH - D * D) / (2 * TH * SH))));
		const ha = Math.acos(Math.max(-1, Math.min(1, (TH * TH + D * D - SH * SH) / (2 * TH * D))));
		const hip = (base + ha) / R1;
		const knee = 180 - ka / R1;
		const pitch = g.foot(ph);
		const p1 = pitch * R1;
		const low = h - Math.max(AH * Math.cos(p1) - FT * S(p1), AH * Math.cos(p1) + 18 * S(p1));
		return {hip, knee, pitch, low};
	};
	return (ph: number, lean: number): {ll: Partial<LegPose>; rl: Partial<LegPose>; air: number} => {
		const l = leg1(ph, ph);
		const r = leg1(ph + 0.5, ph);
		const out = (q: typeof l): Partial<LegPose> => ({swing: q.hip + lean, knee: q.knee, ankle: q.hip - q.knee - q.pitch, spread: 3});
		return {ll: out(l), rl: out(r), air: Math.max(0, Math.min(l.low, r.low))};
	};
};
const half = (keys: [number, number][]) => cyc([...keys, ...keys.map(([t, v]) => [t + 0.5, v] as [number, number])]);
/** distance covered by one full cycle, rig px (height factor 1) */
export const STRIDE_LEN: Record<string, number> = {run: 1060, walk: 600, dribble: 780, celebrateRun: 1060};
const runGait = mkGait({len: 1060, stance: 0.37, x0: 128, hip: half([[0, 442], [0.12, 424], [0.25, 436], [0.37, 456], [0.44, 460]]), foot: cyc([[0, 9], [0.07, 0], [0.2, 0], [0.37, -50], [0.5, -84], [0.62, -92], [0.75, -60], [0.88, -8]]), air: [[0.5, -290, 215], [0.62, -150, 282], [0.74, 72, 232], [0.86, 232, 128], [0.95, 196, 48]]});
const walkGait = mkGait({len: 600, stance: 0.6, x0: 158, hip: half([[0, 446], [0.12, 454], [0.26, 466], [0.4, 458]]), foot: cyc([[0, 18], [0.09, 0], [0.38, 0], [0.5, -22], [0.6, -50], [0.72, -34], [0.85, 2], [0.94, 17]]), air: [[0.7, -138, 98], [0.8, 26, 72], [0.9, 150, 50]]});
const dribGait = mkGait({len: 780, stance: 0.4, x0: 112, hip: half([[0, 428], [0.12, 414], [0.25, 424], [0.4, 440]]), foot: cyc([[0, 6], [0.07, 0], [0.22, 0], [0.4, -44], [0.52, -70], [0.64, -72], [0.76, -44], [0.88, -6]]), air: [[0.52, -206, 150], [0.64, -84, 190], [0.76, 78, 158], [0.88, 178, 84]]});
/** both knees bend by `a` degrees with the soles flat: the only thing that really lowers the hips (the feet stay planted) */
export const crouch = (q: Pose3, a: number): Pose3 => ({
	...q,
	ll: {...q.ll, swing: q.ll.swing + a, knee: q.ll.knee + 2 * a, ankle: q.ll.ankle - a},
	rl: {...q.rl, swing: q.rl.swing + a, knee: q.rl.knee + 2 * a, ankle: q.rl.ankle - a},
});

/** Static poses (yaw is added by the actor's facing). */
export const POSES3 = {
	idle: p({}),
	confident: p({l: {raise: 14, bend: 8}, r: {raise: 14, bend: 8}, ll: {spread: 9}, rl: {spread: 9}, headPitch: 4}),
	armsUp: p({l: {raise: 160, bend: 12, inward: 0}, r: {raise: 160, bend: 12, inward: 0}, lh: 'fist', rh: 'fist', headPitch: 12, ll: {spread: 7}, rl: {spread: 7}}),
	armsOut: p({l: {raise: 72, bend: 40, inward: -0.75}, r: {raise: 72, bend: 40, inward: -0.75}, lh: 'open', rh: 'open', ll: {spread: 12}, rl: {spread: 12}, headPitch: 10}),
	fistPump: p({r: {raise: 150, bend: 25, inward: 0}, rh: 'fist', l: {swing: 10, raise: 12, bend: 95, inward: 0.6}, lh: 'fist', spineRoll: -4, headPitch: 6}),
	point: p({r: {swing: 80, raise: 25, bend: 4, inward: 0}, rh: 'point', spineYaw: 10}),
	pointViewer: p({r: {swing: 70, raise: 8, bend: 15, inward: 0}, rh: 'point', lean: 3}),
	pointUp: p({r: {raise: 168, bend: 4, inward: 0}, rh: 'point', headPitch: 18}),
	shrug: p({l: {raise: 20, bend: 105, inward: -0.4}, r: {raise: 20, bend: 105, inward: -0.4}, lh: 'open', rh: 'open', headRoll: 8, spinePitch: -3}),
	// real arm fold: forearms stacked across the belly, hands tucked at the opposite elbow (two fists in front of the chest read as boxing)
	crossed: p({l: {swing: 15, raise: 12, bend: 112, inward: 1, ik: [14, 176, 76]}, r: {swing: 22, raise: 12, bend: 104, inward: 1, ik: [-16, 162, 96]}, lh: 'relaxed', rh: 'relaxed', headPitch: 3}),
	// real akimbo: fists planted on the waist, elbows out
	hips: p({l: {raise: 38, bend: 100, inward: 0.85, swing: -10, ik: [-112, 286, 4]}, r: {raise: 38, bend: 100, inward: 0.85, swing: -10, ik: [112, 286, 4]}, lh: 'fist', rh: 'fist', ll: {spread: 10}, rl: {spread: 10}, headPitch: 4}),
	handsOnHead: p({l: {raise: 140, bend: 90, inward: 1, ik: [-82, -182, 34]}, r: {raise: 140, bend: 90, inward: 1, ik: [82, -182, 34]}, lh: 'open', rh: 'open', headPitch: 8}),
	facepalm: p({r: {swing: 60, raise: 25, bend: 120, inward: 0.6, ik: [12, -112, 118]}, rh: 'open', headPitch: -14, headRoll: -6, spinePitch: 6}),
	thinking: p({r: {swing: 30, raise: 10, bend: 145, inward: 0.55, ik: [12, 20, 100]}, rh: 'fist', l: {swing: 15, raise: 10, bend: 100, inward: 1}, lh: 'relaxed', headRoll: -6, headYaw: -8}),
	// referee listening to the VAR: right hand flat at the side of the head over the earpiece, elbow out, face clear
	earpiece: p({r: {raise: 120, bend: 120, inward: 0.2, ik: [150, -62, 8]}, rh: 'open', l: {raise: 12, bend: 18}, headRoll: 5, headYaw: -6}),
	heart: p({r: {swing: 30, raise: 8, bend: 120, inward: 1}, rh: 'open', headPitch: 6}),
	slump: p({l: {raise: 4, bend: 4}, r: {raise: 4, bend: 4}, spinePitch: 14, headPitch: -22, bob: 8}),
	kick: p({yaw: 60, rl: {swing: 70, knee: 20, ankle: -25, spread: 6}, ll: {swing: -12, knee: 12}, lean: -10, l: {raise: 55, swing: -20, bend: 30, inward: 0}, r: {raise: 40, swing: 30, bend: 25, inward: 0}, spineYaw: -12, lh: 'open', rh: 'open'}),
	gk: p({l: {raise: 48, swing: 30, bend: 40, inward: 0}, r: {raise: 48, swing: 30, bend: 40, inward: 0}, lh: 'spread', rh: 'spread', ll: {spread: 18, knee: 30, swing: 14}, rl: {spread: 18, knee: 30, swing: 14}, lean: 14, bob: 0}),
	lift: p({reach: 1.12, l: {raise: 175, swing: 6, bend: 8, inward: 0, ik: [-52, -345, 12]}, r: {raise: 175, swing: 6, bend: 8, inward: 0, ik: [52, -345, 12]}, lh: 'grip', rh: 'grip', headPitch: 16, ll: {spread: 8}, rl: {spread: 8}}),
	/** cup in the right hand, held high to the side; the left fist up: the head stays clear (works as a silhouette) */
	liftOne: p({reach: 1.12, r: {raise: 160, bend: 8, inward: 0, ik: [166, -262, 14]}, rh: 'grip', l: {raise: 38, bend: 100, inward: 0.85, swing: -10, ik: [-114, 284, 4]}, lh: 'fist', headPitch: 14, spineRoll: -3, ll: {spread: 11}, rl: {spread: 11}}),
	presenting: p({r: {swing: 45, raise: 30, bend: 50, inward: 0}, rh: 'open', l: {raise: 10, bend: 20}}),
	thumbsUp: p({r: {swing: 35, raise: 10, bend: 100, inward: 0.1}, rh: 'thumbsUp', headRoll: 5}),
	kneel: p({ll: {swing: 90, knee: 90, spread: 5}, rl: {swing: -5, knee: 115, spread: 5, ankle: 20}, l: {raise: 140, bend: 20, inward: 0}, r: {raise: 140, bend: 20, inward: 0}, lh: 'fist', rh: 'fist', headPitch: 30, lean: -8}),
	pray: p({l: {swing: 40, raise: 5, bend: 120, inward: 1}, r: {swing: 40, raise: 5, bend: 120, inward: 1}, lh: 'open', rh: 'open', headPitch: -10}),
	salute: p({r: {raise: 80, swing: 30, bend: 135, inward: 0.7}, rh: 'open'}),
	shush: p({r: {swing: 35, raise: 6, bend: 150, inward: 0.55, ik: [6, -52, 120]}, rh: 'point', headPitch: 4, headRoll: -4}),
	pointSky: p({l: {raise: 165, bend: 5, inward: 0}, r: {raise: 165, bend: 5, inward: 0}, lh: 'point', rh: 'point', headPitch: 26}),
	badgeKiss: p({r: {swing: 35, raise: 6, bend: 140, inward: 1}, rh: 'grip', headPitch: -18, spinePitch: 6}),
	handshake: p({r: {swing: 62, raise: 6, bend: 25, inward: 0.1}, rh: 'open', lean: 4, headPitch: 2}),
	hug: p({l: {swing: 70, raise: 30, bend: 70, inward: 1}, r: {swing: 70, raise: 30, bend: 70, inward: 1}, lh: 'open', rh: 'open', lean: 6}),
	sign: p({r: {swing: 55, raise: 12, bend: 70, inward: 0.6}, rh: 'grip', l: {swing: 40, raise: 15, bend: 60, inward: 0.8}, lh: 'open', lean: 14, spinePitch: 10, headPitch: -26}),
	airplane: p({l: {raise: 88, bend: 2, inward: 0}, r: {raise: 88, bend: 2, inward: 0}, lh: 'open', rh: 'open', side: 14, lean: 8, ll: {swing: 20, knee: 30}, rl: {swing: -25, knee: 40}, headPitch: 10}),
	kneeSlide: p({ll: {swing: 70, knee: 120, spread: 10, ankle: 30}, rl: {swing: 70, knee: 120, spread: 10, ankle: 30}, l: {raise: 120, swing: 20, bend: 20, inward: 0}, r: {raise: 120, swing: 20, bend: 20, inward: 0}, lh: 'fist', rh: 'fist', lean: -22, headPitch: 28, bob: 0}),
	slide: p({yaw: 90, ll: {swing: 85, knee: 5, ankle: -10}, rl: {swing: 20, knee: 95}, l: {raise: 60, swing: -60, bend: 10, inward: 0}, r: {raise: 40, swing: 40, bend: 30, inward: 0}, lh: 'open', rh: 'open', lean: -40, bob: 0}),
	bicycle: p({yaw: 90, lean: -150, ll: {swing: 110, knee: 10, ankle: -10}, rl: {swing: 40, knee: 60}, l: {raise: 70, swing: 0, bend: 10, inward: 0}, r: {raise: 70, swing: 20, bend: 10, inward: 0}, lh: 'open', rh: 'open', air: 260, headPitch: -20}),
	/** hurt, sitting on the grass: legs out in front, hunched over, one hand clutching the ribs, the other arm limp
	 * on the thigh, head hanging (Battiston 1982 after the impact) */
	hurtSlump: p({yaw: 35, lean: -8, spinePitch: 30, spineRoll: 6, ll: {swing: 90, knee: 8, spread: 8, ankle: 20}, rl: {swing: 88, knee: 16, spread: 12, ankle: 20}, r: {swing: 28, raise: 12, bend: 112, inward: 1}, rh: 'open', l: {swing: 30, raise: 12, bend: 24, inward: 0.3}, lh: 'relaxed', headPitch: -24, headRoll: 12, headYaw: 6}),
	/** lying flat on his back, motionless, arms loose at his sides, head rolled to one side (knocked out) */
	lyingOut: p({yaw: 90, lean: -76, ll: {swing: 16, knee: 6, spread: 6, ankle: -20}, rl: {swing: 24, knee: 22, spread: 10, ankle: -20}, l: {swing: 10, raise: 30, bend: 18, inward: 0}, r: {swing: -6, raise: 22, bend: 30, inward: 0}, lh: 'relaxed', rh: 'relaxed', headPitch: -10, headRoll: 18, headYaw: -40}),
	defiant: p({l: {raise: 38, bend: 100, inward: 0.85, swing: -10, ik: [-112, 286, 4]}, r: {raise: 38, bend: 100, inward: 0.85, swing: -10, ik: [112, 286, 4]}, lh: 'fist', rh: 'fist', ll: {spread: 13}, rl: {spread: 13}, headPitch: 12}),
} satisfies Record<string, Pose3>;

type Dyn = (t: number) => Pose3;

export const DYN3: Record<string, Dyn> = {
	run: (t) => {
		const ph = t * 2.4;
		const c = Math.cos(ph * TAU); // + = left leg forward
		const ln = 13 + 2.5 * S(ph * 2 * TAU + 0.6);
		const g = runGait(ph, ln);
		return p({
			yaw: 90,
			lean: ln,
			ll: g.ll,
			rl: g.rl,
			// the arms answer the opposite leg a touch late, the elbow closes in front and opens behind
			l: {swing: 6 - 50 * Math.cos((ph - 0.04) * TAU), raise: 9, bend: 88 - 24 * Math.cos((ph - 0.1) * TAU), inward: 0.12},
			r: {swing: 6 + 50 * Math.cos((ph - 0.04) * TAU), raise: 9, bend: 88 + 24 * Math.cos((ph - 0.1) * TAU), inward: 0.12},
			lh: 'fist',
			rh: 'fist',
			spineYaw: 13 * c,
			spinePitch: 2,
			spineRoll: 3 * S(ph * TAU),
			headYaw: -9 * c,
			headRoll: -2 * S(ph * TAU),
			air: g.air,
			headPitch: -2 - 2.5 * S(ph * 2 * TAU),
		});
	},
	walk: (t) => {
		const ph = t * 1.1;
		const g = walkGait(ph, 2.5);
		const c = Math.cos(ph * TAU);
		return p({
			yaw: 90,
			lean: 2.5,
			ll: g.ll,
			rl: g.rl,
			l: {swing: 3 - 24 * Math.cos((ph - 0.05) * TAU), raise: 7, bend: 24 - 13 * Math.cos((ph - 0.12) * TAU), inward: 0.15},
			r: {swing: 3 + 24 * Math.cos((ph - 0.05) * TAU), raise: 7, bend: 24 + 13 * Math.cos((ph - 0.12) * TAU), inward: 0.15},
			spineYaw: 7 * c,
			spineRoll: 2.5 * S(ph * TAU),
			headYaw: -5 * c,
			headRoll: -1.5 * S(ph * TAU),
			headPitch: 1.5 * S(ph * 2 * TAU),
		});
	},
	wave: (t) => p({r: {raise: 135, bend: 30 + 25 * S(t * TAU * 1.8), inward: 0.1, swing: 10}, rh: 'open', headRoll: 4}),
	jump: (t) => {
		// crouch, push, float, land into the next crouch
		const ph = (t * 1.35) % 1;
		const u = Math.min(1, Math.max(0, (ph - 0.24) / 0.56));
		const h = 4 * u * (1 - u);
		const up = ph > 0.24 && ph < 0.8;
		const c = up ? 0 : ph <= 0.24 ? S((ph / 0.24) * Math.PI) * 0.75 + (1 - ph / 0.24) * 0.35 : S(((ph - 0.8) / 0.2) * Math.PI * 0.5) * 0.35;
		const arms = jumpArms(ph);
		const q = p({
			l: {raise: 44 + 110 * arms, bend: 92 - 78 * arms + 14 * h, inward: 0.45 - 0.45 * arms},
			r: {raise: 44 + 110 * arms, bend: 92 - 78 * arms + 14 * h, inward: 0.45 - 0.45 * arms},
			lh: 'fist',
			rh: 'fist',
			ll: {knee: 6 + 58 * h, swing: 16 * h, spread: 8, ankle: up ? 26 * (1 - u) + 6 : 0},
			rl: {knee: 6 + 34 * h, swing: 4 * h, spread: 9, ankle: up ? 26 * (1 - u) + 6 : 0},
			air: 185 * h,
			spinePitch: 9 * c,
			headPitch: 14 - 10 * c,
		});
		return crouch(q, 30 * c);
	},
	talk: (t) => {
		const a = S(t * 2.1) * 0.5 + S(t * 3.7 + 1) * 0.5;
		return p({
			r: {swing: 30 + 12 * a, raise: 18, bend: 70 + 22 * a, inward: 0.2},
			l: {raise: 12, bend: 30 + 15 * S(t * 2.9), swing: 10},
			rh: 'open',
			headRoll: 3 * S(t * 1.3),
			headYaw: 4 * S(t * 0.9),
		});
	},
	angryTalk: (t) => {
		const a = S(t * 5.5);
		return p({
			r: {swing: 50 + 20 * a, raise: 25, bend: 80 + 25 * a, inward: 0},
			rh: 'point',
			l: {raise: 38, bend: 100, inward: 0.85, swing: -10},
			lh: 'fist',
			lean: 5 + 3 * a,
			headPitch: -4 + 3 * a,
		});
	},
	laugh: (t) => {
		// the shoulders shake in bursts, he folds over the belly and throws the head back
		const h = S(t * TAU * 4.4) * (0.55 + 0.45 * S(t * 2.6));
		const w = S(t * TAU * 0.55);
		return p({
			l: {swing: 26, raise: 17 + 6 * h, bend: 96, inward: 1},
			r: {swing: 30 + 26 * Math.max(0, w), raise: 17 + 6 * h, bend: 100 - 20 * Math.max(0, w), inward: 1 - 0.5 * Math.max(0, w)},
			lh: 'open',
			rh: 'open',
			spinePitch: 5 + 13 * w + 3 * h,
			spineRoll: 4 * S(t * 1.9),
			headPitch: 12 - 16 * w + 5 * h,
			headRoll: 6 * S(t * 1.9 - 0.6),
			lean: 2 * w,
		});
	},
	cry: (t) => p({...POSES3.slump, r: {swing: 40, raise: 28, bend: 140, inward: 0.85}, rh: 'open', headRoll: 3 * S(t * 9), bob: 8 + 3 * S(t * 9)}),
	breathe: (t) => p({bob: 2 * S(t * 2.4)}),
	celebrate: (t) => {
		const c = S(t * TAU * 1.6);
		return p({l: {raise: 140 + 12 * c, bend: 20, inward: 0}, r: {raise: 140 - 12 * c, bend: 20, inward: 0}, lh: 'fist', rh: 'fist', headPitch: 18, spineRoll: 5 * c, ll: {spread: 9}, rl: {spread: 9}});
	},
	dribble: (t) => {
		const ph = t * 2.0;
		const g = dribGait(ph, 15);
		const c = Math.cos(ph * TAU);
		return p({
			yaw: 90,
			lean: 15,
			ll: g.ll,
			rl: g.rl,
			l: {swing: -32 * Math.cos((ph - 0.05) * TAU), raise: 34 + 6 * S(ph * 2 * TAU), bend: 52 - 14 * Math.cos((ph - 0.1) * TAU), inward: 0},
			r: {swing: 32 * Math.cos((ph - 0.05) * TAU), raise: 34 + 6 * S(ph * 2 * TAU), bend: 52 + 14 * Math.cos((ph - 0.1) * TAU), inward: 0},
			lh: 'open',
			rh: 'open',
			spineYaw: 10 * c,
			spineRoll: 3 * S(ph * TAU),
			headYaw: -7 * c,
			air: g.air,
			headPitch: -12,
		});
	},
};

DYN3.spin = DYN3.celebrate;

/** One-shot actions (t = seconds since the action started). They hold their last frame. */
const seg = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
/** seconds from the start of `shoot` to the boot meeting the ball */
export const STRIKE = 0.36;
DYN3.shoot = (t) => {
	// last long stride with the leg cocked behind (0-0.24), whip through the ball (contact 0.36), follow-through
	// that lifts him off the ground (-0.56), then he lands on the kicking foot and settles (-1.0)
	const q = (a: number, b: number) => {
		const k = seg(t, a, b);
		return k * k * (3 - 2 * k);
	};
	const w = q(0, 0.24);
	const s = Math.pow(seg(t, 0.24, STRIKE), 1.6);
	const f = 1 - Math.pow(1 - seg(t, STRIKE, 0.54), 2);
	const l = q(0.58, 0.86);
	const e = q(0.86, 1.15);
	return p({
		yaw: 74 - 22 * s + 6 * f + 6 * l,
		lean: 10 * w - 22 * s - 6 * f + 26 * l - 6 * e,
		side: -7 * w + 3 * l,
		spineYaw: -30 * w + 52 * s + 8 * f - 26 * l,
		spinePitch: -8 * w + 16 * s + 4 * l,
		rl: {swing: -58 * w + 118 * s + 36 * f - 62 * l - 26 * e, knee: 98 * w - 88 * s + 4 * f + 22 * l - 18 * e, ankle: -34 * s + 30 * l, spread: 6},
		ll: {swing: 14 * w - 22 * s - 18 * f - 8 * l + 24 * e, knee: 26 * w - 8 * s + 4 * f + 34 * l - 44 * e, spread: 5},
		l: {raise: 30 + 52 * w - 20 * l - 34 * e, swing: 58 * w - 88 * s - 8 * f + 40 * l, bend: 26 + 14 * f, inward: 0},
		r: {raise: 22 + 30 * s + 22 * f - 26 * l - 20 * e, swing: -52 * w + 74 * s + 10 * f - 30 * l, bend: 34 - 10 * s, inward: 0},
		lh: 'open',
		rh: 'open',
		air: 46 * Math.sin(seg(t, 0.38, 0.66) * Math.PI),
		headPitch: -16 * w + 4 * s + 14 * f,
	});
};
/** keeper: crouch, push off, full stretch, then flat on the grass. diveR = towards screen right */
const diveTo = (dir: 1 | -1) => (t: number) => {
	const c = sm(t, 0, 0.1) * (1 - sm(t, 0.1, 0.2));
	const k = sm(t, 0.08, 0.34);
	const g = sm(t, 0.62, 0.8);
	const up = {raise: 48 + 116 * k, swing: 20 - 14 * k, bend: 40 - 34 * k + 22 * g, inward: 0};
	const lead = {spread: 14 + 14 * k - 26 * g, knee: 40 - 34 * k + 16 * g, swing: 10 * k + 14 * g};
	const trail = {spread: 14 + 24 * k - 36 * g, knee: 40 + 24 * k - 20 * g, swing: -14 * k};
	return p({
		yaw: 0,
		side: dir * 82 * k,
		lean: 16 * c,
		bob: 26 * c,
		air: 190 * Math.sin(seg(t, 0.12, 0.66) * Math.PI),
		l: up,
		r: up,
		lh: 'spread',
		rh: 'spread',
		ll: dir > 0 ? trail : lead,
		rl: dir > 0 ? lead : trail,
		headRoll: dir * (-26 * k + 34 * g),
		headPitch: -12 * g,
	});
};
/** the jump, half turn and landing with the arms flung down and back */
const siuPose = (t: number) => {
	const c = sm(t, 0, 0.12) * (1 - sm(t, 0.12, 0.22));
	const a = seg(t, 0.14, 0.62);
	const u = sm(t, 0.14, 0.3) * (1 - sm(t, 0.46, 0.6));
	const h = sm(t, 0.5, 0.64);
	const jolt = t > 0.62 ? Math.exp(-(t - 0.62) * 7) * S((t - 0.62) * 34) : 0;
	return p({
		yaw: -360 * sm(t, 0.16, 0.58),
		air: 120 * Math.sin(a * Math.PI),
		bob: 34 * c + 16 * Math.max(0, jolt),
		lean: 14 * c - 8 * h,
		l: {raise: 16 + 130 * u + 32 * h + 6 * jolt, swing: -34 * h, bend: 14 + 10 * u - 8 * h, inward: 0},
		r: {raise: 16 + 130 * u + 32 * h + 6 * jolt, swing: -34 * h, bend: 14 + 10 * u - 8 * h, inward: 0},
		lh: h > 0.5 ? 'open' : 'fist',
		rh: h > 0.5 ? 'open' : 'fist',
		ll: {spread: 6 + 20 * h, knee: 30 * c + 34 * u + 8 * h},
		rl: {spread: 6 + 20 * h, knee: 30 * c + 34 * u + 8 * h},
		headPitch: 14 * h,
		spinePitch: -10 * h,
	});
};
/** both fists clenched, bent over them, roaring */
DYN3.roar = (t) => {
	const k = sm(t, 0, 0.16);
	const s = S(t * 30) * 2.2 * Math.exp(-t * 0.9);
	return p({
		spinePitch: 14 * k,
		lean: 4 * k,
		bob: 14 * k + s,
		l: {swing: 26 + s, raise: 46, bend: 104 + 3 * s, inward: 0.12},
		r: {swing: 26 - s, raise: 46, bend: 104 - 3 * s, inward: 0.12},
		lh: 'fist',
		rh: 'fist',
		ll: {spread: 14, knee: 20 * k},
		rl: {spread: 14, knee: 20 * k},
		headPitch: 12 + 2 * s,
	});
};
/** repeated fist pump with a hop on every beat */
DYN3.pump = (t) => {
	const c = Math.abs(S(t * TAU * 1.05));
	return p({
		r: {raise: 118 + 52 * c, bend: 78 - 62 * c, inward: 0.1},
		rh: 'fist',
		l: {swing: -8, raise: 24, bend: 70, inward: 0.4},
		lh: 'fist',
		spineRoll: -8 * c + 3,
		side: 3 * c,
		air: 46 * c,
		ll: {spread: 8, knee: 24 * (1 - c)},
		rl: {spread: 8, knee: 24 * (1 - c) + 30 * c, swing: -8 * c},
		headPitch: 6 + 10 * c,
	});
};
/** clapping above the head, towards the stands */
DYN3.clapOver = (t) => {
	const c = 0.5 + 0.5 * S(t * TAU * 2.1);
	return p({
		reach: 1.1,
		l: {raise: 158 - 22 * c, bend: 22, inward: 0, ik: [-16 - 66 * c, -246, -34]},
		r: {raise: 158 - 22 * c, bend: 22, inward: 0, ik: [16 + 66 * c, -246, -34]},
		lh: 'open',
		rh: 'open',
		spineRoll: 3 * S(t * TAU * 1.05),
		bob: -6 * c,
		ll: {spread: 9},
		rl: {spread: 9},
		headPitch: 12,
	});
};
/** legs give way: hands to the face, down on both knees */
DYN3.sink = (t) => {
	const k = sm(t, 0.12, 0.62);
	const w = t > 0.7 ? S(t * 6) * 2 : 0;
	return p({
		l: {raise: 60, bend: 120, inward: 1, ik: [-34, -78 + 10 * k, 118]},
		r: {raise: 60, bend: 120, inward: 1, ik: [34, -78 + 10 * k, 118]},
		lh: 'open',
		rh: 'open',
		ll: {swing: 26 * k, knee: 6 + 122 * k, spread: 9, ankle: -40 * k},
		rl: {swing: 26 * k, knee: 6 + 122 * k, spread: 9, ankle: -40 * k},
		spinePitch: 8 + 20 * k + w,
		headPitch: -8 - 16 * k,
	});
};
/** down on both knees, arms hanging, head low: readable as a silhouette too */
DYN3.beaten = (t) => {
	const k = sm(t, 0.05, 0.5);
	const w = t > 0.6 ? S(t * 3) * 1.5 : 0;
	return p({
		l: {raise: 20 + 8 * k, swing: 8 * k, bend: 18 + 10 * k, inward: 0.1},
		r: {raise: 20 + 8 * k, swing: 8 * k, bend: 18 + 10 * k, inward: 0.1},
		ll: {swing: 26 * k, knee: 6 + 122 * k, spread: 14, ankle: -40 * k},
		rl: {swing: 26 * k, knee: 6 + 122 * k, spread: 14, ankle: -40 * k},
		spinePitch: 6 + 10 * k + w,
		headPitch: -10 - 20 * k,
		headRoll: 9 * k,
	});
};
/** arms thrown out at the referee / a team-mate: "what was that?" */
DYN3.protest = (t) => {
	const a = S(t * TAU * 1.25);
	return p({
		l: {swing: 46 + 10 * a, raise: 34, bend: 66 - 16 * a, inward: -0.25},
		r: {swing: 46 + 10 * a, raise: 34, bend: 66 - 16 * a, inward: -0.25},
		lh: 'open',
		rh: 'open',
		lean: 7,
		bob: 4 * a,
		headYaw: 10 * S(t * 2.3),
		headPitch: 4 * a,
		ll: {spread: 9},
		rl: {spread: 9, swing: 8},
	});
};
/** nervous walk on the spot: weight from foot to foot, one hand to the chin */
/** bent over, hands on the knees, catching his breath */
DYN3.kneesRest = (t) => {
	const k = sm(t, 0, 0.3);
	const b = S(t * 5.2);
	return p({
		spinePitch: (44 + 4 * b) * k,
		l: {swing: 62 * k, raise: 17, bend: 3 + 4 * b, inward: 0.4},
		r: {swing: 62 * k, raise: 17, bend: 3 + 4 * b, inward: 0.4},
		lh: 'open',
		rh: 'open',
		ll: {swing: 40 * k, knee: 72 * k, ankle: -32 * k, spread: 14},
		rl: {swing: 40 * k, knee: 72 * k, ankle: -32 * k, spread: 14},
		headPitch: 26 * k - 9 * k * Math.max(0, S(t * 1.5 + 1)) - 2 * b,
		headYaw: 14 * S(t * 1.1),
	});
};
/** applause in front of the chest: well played, come on */
DYN3.clap = (t) => {
	const c = Math.pow(0.5 + 0.5 * Math.cos(t * TAU * 2.6), 1.3);
	return p({
		l: {swing: 40, raise: 22, bend: 100, inward: 0.6, ik: [-6 - 104 * c, 118 + 16 * c, 138]},
		r: {swing: 40, raise: 22, bend: 100, inward: 0.6, ik: [6 + 104 * c, 106 + 16 * c, 138]},
		lh: 'open',
		rh: 'open',
		spineYaw: 7 * S(t * 2.1),
		spinePitch: 3 + 2 * (1 - c),
		headPitch: 3 * c,
		headYaw: 6 * S(t * 2.1),
		ll: {spread: 8},
		rl: {spread: 8},
	});
};
/** arms wide like wings, banking from side to side on quick feet */
DYN3.plane = (t) => {
	const r = S(t * TAU * 0.75);
	const st = t * TAU * 2.6;
	const up = (x: number) => Math.max(0, S(x));
	return p({
		spineRoll: 15 * r,
		side: 5 * r,
		headRoll: -9 * r,
		headPitch: 9,
		l: {raise: 88 + 5 * r, swing: -8, bend: 7, inward: 0},
		r: {raise: 88 - 5 * r, swing: -8, bend: 7, inward: 0},
		lh: 'open',
		rh: 'open',
		ll: {spread: 9, swing: 34 * up(st), knee: 8 + 62 * up(st), ankle: 14 * up(st)},
		rl: {spread: 9, swing: 34 * up(-st), knee: 8 + 62 * up(-st), ankle: 14 * up(-st)},
	});
};
/** thumps the badge, then throws the arm at the crowd */
DYN3.chestBeat = (t) => {
	const ph = (t * 0.95) % 1;
	const thump = ph < 0.5 ? Math.pow(Math.abs(S(ph * TAU * 2)), 0.8) : 0;
	const out = ph < 0.5 ? 0 : sm(ph, 0.5, 0.66) * (1 - sm(ph, 0.86, 1));
	return p({
		r: {swing: 30 + 30 * out, raise: 16 + 74 * out, bend: 118 - 104 * out, inward: 0.9 - 0.9 * out, ik: [-16 + 26 * thump, 118, 82 + 46 * thump], ikW: 1 - out},
		rh: out > 0.5 ? 'open' : 'fist',
		l: {raise: 20 + 10 * out, swing: -6, bend: 38, inward: 0.2},
		lh: 'fist',
		spineYaw: -10 + 24 * out,
		spinePitch: 2 - 5 * out,
		headPitch: 8 + 6 * out,
		lean: 3 * out,
		ll: {spread: 10},
		rl: {spread: 10},
	});
};
/** one turn on the heel with the arms flying out, then arms open to the stand */
DYN3.twirl = (t) => {
	const k = sm(t, 0.04, 0.72);
	const w = S(Math.min(1, t / 0.76) * Math.PI);
	return p({
		yaw: 360 * k,
		l: {raise: 70 + 24 * w, bend: 34 - 20 * w, inward: -0.5, swing: -10 * w},
		r: {raise: 118 + 20 * w, bend: 30 - 18 * w, inward: -0.4, swing: 10 * w},
		lh: 'open',
		rh: 'fist',
		air: 34 * w,
		ll: {spread: 7, knee: 46 * w, swing: 6 * w},
		rl: {spread: 9, knee: 10 * w},
		headPitch: 9,
		spineRoll: 4 * S(t * 3.2),
	});
};
/** palms down: calm, calm */
DYN3.calm = (t) => {
	const a = S(t * TAU * 1.5);
	return p({
		l: {swing: 48 + 9 * a, raise: 24, bend: 34 - 12 * a, inward: -0.1},
		r: {swing: 48 + 9 * a, raise: 24, bend: 34 - 12 * a, inward: -0.1},
		lh: 'open',
		rh: 'open',
		lean: 4,
		spineYaw: 8 * S(t * 1.7),
		headYaw: 13 * S(t * 1.7),
		headPitch: -3 * a,
		ll: {spread: 8},
		rl: {spread: 8},
	});
};
/** a hand drags down over the face */
DYN3.wipe = (t) => {
	const k = sm((t * 0.75) % 1, 0.15, 0.62);
	return p({
		r: {swing: 60, raise: 30, bend: 128, inward: 0.6, ik: [14, -124 + 108 * k, 122]},
		rh: 'open',
		l: {swing: -6, raise: 30, bend: 88, inward: 0.85, ik: [-110, 284, 6]},
		lh: 'fist',
		headPitch: 10 - 24 * k,
		headRoll: -5 + 5 * k,
		headYaw: 5 * S(t * 1.6),
		spinePitch: 2 + 7 * k,
		ll: {spread: 8},
		rl: {spread: 8},
	});
};
/** kicks the turf and swings the fists down */
DYN3.kickTurf = (t) => {
	const ph = (t * 0.72) % 1;
	const back = sm(ph, 0, 0.2) * (1 - sm(ph, 0.2, 0.34));
	const fwd = sm(ph, 0.2, 0.34) * (1 - sm(ph, 0.44, 0.8));
	return p({
		yaw: 34,
		rl: {swing: -30 * back + 46 * fwd, knee: 8 + 62 * back + 6 * fwd, ankle: 10 * fwd, spread: 6},
		ll: {swing: 6, knee: 12, ankle: -6, spread: 6},
		l: {swing: 26 * back - 22 * fwd, raise: 24, bend: 40, inward: 0.2},
		r: {swing: -20 * back + 30 * fwd, raise: 22, bend: 44, inward: 0.2},
		lh: 'fist',
		rh: 'fist',
		spinePitch: 12 + 6 * fwd,
		headPitch: -16 + 5 * fwd,
		headYaw: -20,
		spineYaw: 10 * back - 12 * fwd,
	});
};
DYN3.nerves = (t) => {
	const a = S(t * TAU * 0.8);
	return p({
		r: {swing: 30, raise: 10, bend: 145, inward: 0.55, ik: [10, 26, 98]},
		rh: 'fist',
		l: {swing: 15, raise: 12, bend: 104, inward: 1},
		side: 3.4 * a,
		spineRoll: -3 * a,
		ll: {spread: 6, knee: 14 * Math.max(0, a)},
		rl: {spread: 6, knee: 14 * Math.max(0, -a)},
		headYaw: 12 * S(t * 1.7),
		headPitch: -4,
	});
};
DYN3.header = (t) => {
	const up = Math.sin(Math.min(1, t / 0.7) * Math.PI);
	const nod = seg(t, 0.28, 0.4);
	return p({
		yaw: 30,
		air: 110 * up,
		lean: 6 - 14 * nod,
		headPitch: 18 - 40 * nod,
		l: {raise: 60, swing: 30, bend: 70, inward: 0},
		r: {raise: 60, swing: 30, bend: 70, inward: 0},
		ll: {knee: 40 * up, swing: 10 * up},
		rl: {knee: 70 * up, swing: -10 * up},
		lh: 'fist',
		rh: 'fist',
	});
};
DYN3.dive = (t) => {
	const k = seg(t, 0, 0.35);
	return p({
		yaw: 0,
		side: 78 * k,
		air: 140 * Math.sin(Math.min(1, t / 0.7) * Math.PI),
		l: {raise: 40 + 120 * k, bend: 10, inward: 0},
		r: {raise: 40 + 120 * k, bend: 10, inward: 0},
		lh: 'spread',
		rh: 'spread',
		ll: {spread: 15, knee: 20},
		rl: {spread: 25, knee: 10},
		headRoll: -20 * k,
	});
};
DYN3.signContract = (t) => {
	const w = Math.sin(t * 14) * 4;
	return {...POSES3.sign, r: {...POSES3.sign.r, swing: POSES3.sign.r.swing + w, raise: POSES3.sign.r.raise + Math.cos(t * 9) * 3}};
};
DYN3.celebrateRun = (t) => {
	const r = DYN3.run(t);
	return {...r, l: {raise: 85, swing: 0, bend: 5, inward: 0}, r: {raise: 85, swing: 0, bend: 5, inward: 0}, lh: 'open', rh: 'open', side: 10 * Math.sin(t * 3), headPitch: 12};
};

/* ---- contact / foul poses (duel macro). Profile poses (yaw 90): `facing` decides left/right. ---- */
const sm = (t: number, a: number, b: number) => {
	const k = seg(t, a, b);
	return k * k * (3 - 2 * k);
};
/** tripped / pushed: pitches forward over the legs and lands face-down, chin up, arms out to break the fall */
DYN3.fall = (t) => {
	const k = sm(t, 0, 0.5);
	const w = t > 0.6 ? Math.sin((t - 0.6) * 5) : 0;
	return p({
		yaw: 90,
		lean: 84 * k,
		air: 70 * Math.sin(Math.min(1, t / 0.5) * Math.PI),
		l: {swing: 40 + 120 * k, raise: 12 + 10 * k, bend: 30 - 10 * k, inward: 0},
		r: {swing: 20 + 135 * k, raise: 18, bend: 35 - 15 * k, inward: 0},
		lh: 'spread',
		rh: 'spread',
		ll: {swing: -10 - 15 * k, knee: 25 + 45 * k, spread: 6},
		rl: {swing: 15 - 40 * k, knee: 15 + 70 * k, spread: 6},
		headPitch: 38 * k + 4 * w,
		headRoll: 3 * w,
	});
};
/** knocked backwards: arms flung up, lands flat on the back, head lifting off the grass */
DYN3.fallBack = (t) => {
	const k = sm(t, 0, 0.45);
	const w = t > 0.6 ? Math.sin((t - 0.6) * 4) : 0;
	return p({
		yaw: 90,
		lean: -82 * k,
		air: 60 * Math.sin(Math.min(1, t / 0.45) * Math.PI),
		l: {swing: 40 - 10 * k, raise: 60 + 70 * k, bend: 25, inward: 0},
		r: {swing: 20 + 20 * k, raise: 50 + 60 * k, bend: 40, inward: 0},
		lh: 'spread',
		rh: 'open',
		ll: {swing: 20 + 40 * k, knee: 20 + 40 * k, spread: 6},
		rl: {swing: 10 + 15 * k, knee: 10 + 20 * k, spread: 8},
		headPitch: -26 * k + 4 * w,
		spinePitch: 8 * k,
		headRoll: 4 * w,
	});
};
/**
 * sliding tackle along the grass: the tackler drops onto his hip and slides in on the turf, lead leg straight
 * out along the ground (boot at ball / ankle height), trailing leg folded flat under him, torso leaning back
 * on the trailing-side hand. Pelvis ends ~60 px over the floor (ground plant = pelvis + 60), never propped up.
 */
DYN3.slideTackle = (t) => {
	// legs shoot forward and the hip drops first (0-0.18 s); the torso only tips back once he is down (0.06-0.26 s)
	const k = sm(t, 0, 0.18);
	const kt = sm(t, 0.06, 0.26);
	return p({
		yaw: 90,
		lean: -84 * k,
		spinePitch: 84 * k - 54 * kt,
		ll: {swing: 10, knee: 20 - 18 * k, ankle: -25 * k, spread: 4},
		rl: {swing: 10 + 4 * k, knee: 40 + 132 * k, ankle: 40 * k, spread: 10},
		l: {swing: -20 - 30 * kt, raise: 20 + 6 * kt, bend: 10 + 90 * kt, inward: 0},
		r: {swing: 30 + 30 * kt, raise: 30 + 20 * kt, bend: 25, inward: 0},
		lh: 'open',
		rh: 'open',
		headPitch: 4 - 18 * kt,
	});
};
/** goalkeeper leaps hip- and knee-first into an opponent (Schumacher 1982) */
DYN3.charge = (t) => {
	const up = Math.sin(Math.min(1, t / 0.8) * Math.PI);
	const k = sm(t, 0, 0.25);
	return p({
		yaw: 70,
		lean: -12 * k,
		side: 0,
		air: 210 * up,
		ll: {swing: 20 + 70 * k, knee: 30 + 70 * k, spread: 10},
		rl: {swing: -10 * k, knee: 30 + 20 * k, spread: 8},
		l: {swing: 10, raise: 50 + 50 * k, bend: 60, inward: 0},
		r: {swing: 30, raise: 40 + 30 * k, bend: 90, inward: 0},
		lh: 'fist',
		rh: 'fist',
		spineYaw: -10 * k,
		headPitch: 6,
	});
};
/** jump for a high ball: arc peaks at 0.4 s; `hand` = shape of the raised right hand (fist = handball) */
const leap = (hand: 'fist' | 'open' | 'point', both = false) => (t: number) => {
	const up = Math.sin(Math.min(1, t / 0.8) * Math.PI);
	const k = sm(t, 0, 0.3);
	return p({
		yaw: both ? 10 : 25,
		air: (both ? 230 : 210) * up,
		r: {raise: 60 + 112 * k, swing: 8 * k, bend: 30 - 26 * k, inward: 0},
		l: both ? {raise: 60 + 100 * k, swing: 10, bend: 25 - 15 * k, inward: 0} : {raise: 40, swing: 15, bend: 95, inward: 0.3},
		lh: both ? 'spread' : 'fist',
		rh: both ? 'spread' : hand,
		ll: {knee: 25 + 55 * up, swing: 15 * up, spread: 8},
		rl: {knee: 15 + 30 * up, swing: -5 * up, spread: 6},
		headPitch: 26 * k,
		spineRoll: both ? 0 : -6 * k,
	});
};
DYN3.leapFist = leap('fist');
DYN3.leapArm = leap('open');
DYN3.leapReach = leap('open', true);
/** head-first lunge into the chest: wind-up 0–0.22 s, strike at 0.32 s, holds */
DYN3.headbutt = (t) => {
	const w = sm(t, 0, 0.22);
	const s = sm(t, 0.22, 0.32);
	return p({
		yaw: 90,
		lean: -10 * w + 52 * s,
		spinePitch: 18 * s,
		headPitch: 12 * w - 42 * s,
		l: {swing: -20 - 20 * s, raise: 14, bend: 20, inward: 0},
		r: {swing: -10 - 25 * s, raise: 14, bend: 25, inward: 0},
		lh: 'relaxed',
		rh: 'relaxed',
		ll: {swing: 18 * s, knee: 10, spread: 6},
		rl: {swing: -22 * s, knee: 12, spread: 6},
	});
};
/** studs-up kick at chest height: chamber 0–0.2 s, extend to 0.32 s, holds (de Jong 2010) */
DYN3.highKick = (t) => {
	const c = sm(t, 0, 0.2);
	const e = sm(t, 0.2, 0.32);
	return p({
		yaw: 90,
		lean: -10 * c - 16 * e,
		air: 130 * Math.sin(Math.min(1, t / 0.75) * Math.PI),
		rl: {swing: 62 * c + 12 * e, knee: 90 * c - 86 * e, ankle: 10 * e, spread: 4},
		ll: {swing: -6, knee: 15 + 10 * c, spread: 6},
		l: {raise: 70 + 20 * e, swing: -30, bend: 20, inward: 0},
		r: {raise: 60 + 20 * e, swing: 30, bend: 30, inward: 0},
		lh: 'open',
		rh: 'open',
		headPitch: 4,
	});
};

DYN3.diveR = diveTo(1);
DYN3.diveL = diveTo(-1);
DYN3.siu = siuPose;

/** poses whose cycle should be synced to how fast the actor actually moves */
export const STRIDE_POSES: Record<string, number> = {run: 2.4, walk: 1.1, dribble: 2.0, celebrateRun: 2.4};
/** one-shot actions get motion trails */
export const ACTION_POSES = new Set(['shoot', 'diveR', 'diveL', 'siu', 'pump', 'sink', 'header', 'dive', 'bicycle', 'slide', 'kneeSlide', 'jump', 'fall', 'fallBack', 'slideTackle', 'charge', 'leapFist', 'leapArm', 'leapReach', 'headbutt', 'highKick']);

export type PoseName3 = keyof typeof POSES3 | keyof typeof DYN3;

/** what a held pose does while it is held: a celebration bounces, a worried man rocks, a keeper is on his toes */
const beat = (t: number, hz: number) => Math.pow(0.5 - 0.5 * Math.cos(t * hz * TAU), 1.4);
const both = (q: Pose3, f: (a: ArmPose, k: 1 | -1) => ArmPose): Pose3 => ({...q, l: f(q.l, 1), r: f(q.r, -1)});
const LIVE: Record<string, (q: Pose3, t: number) => Pose3> = {
	armsUp: (q, t) => {
		const b = beat(t, 1.45);
		return crouch(both({...q, spineRoll: q.spineRoll + 4 * S(t * 4.55), headRoll: q.headRoll - 3 * S(t * 4.55)}, (a) => ({...a, raise: a.raise - 26 * b, bend: a.bend + 42 * b})), 11 * b);
	},
	armsOut: (q, t) => both({...q, spineRoll: q.spineRoll + 4.5 * S(t * 2.6), spineYaw: 7 * S(t * 1.7), headRoll: q.headRoll - 4 * S(t * 2.6 - 0.5)}, (a, k) => ({...a, raise: a.raise + 9 * S(t * 2.6 * 1.0 + k * 0.9), bend: a.bend + 9 * S(t * 3.4 + k)})),
	fistPump: (q, t) => {
		const b = beat(t, 1.7);
		return crouch({...q, r: {...q.r, raise: q.r.raise - 34 * b, bend: q.r.bend + 62 * b}, spineRoll: q.spineRoll + 7 * b, headPitch: q.headPitch - 7 * b}, 9 * b);
	},
	pointSky: (q, t) => {
		const b = beat(t, 1.2);
		return crouch(both(q, (a) => ({...a, raise: a.raise - 12 * b, bend: a.bend + 24 * b})), 7 * b);
	},
	pointUp: (q, t) => ({...q, r: {...q.r, raise: q.r.raise - 7 * beat(t, 1.6), bend: q.r.bend + 14 * beat(t, 1.6)}}),
	handsOnHead: (q, t) => ({...q, spineYaw: q.spineYaw + 9 * S(t * 1.9), spineRoll: q.spineRoll + 4 * S(t * 1.35 + 1), spinePitch: q.spinePitch + 5 * S(t * 1.1), headYaw: q.headYaw + 8 * S(t * 2.7), headPitch: q.headPitch - 6 * S(t * 1.1)}),
	facepalm: (q, t) => ({...q, headYaw: q.headYaw + 8 * S(t * 4.6) * (0.4 + 0.6 * Math.max(0, S(t * 1.5))), spinePitch: q.spinePitch + 3 * S(t * 1.8)}),
	slump: (q, t) => both({...q, spinePitch: q.spinePitch + 4 * S(t * 2.1), headYaw: q.headYaw + 9 * S(t * 1.9), headPitch: q.headPitch - 4 * S(t * 2.1 - 0.6)}, (a, k) => ({...a, swing: a.swing + 6 * S(t * 1.6 + k), bend: a.bend + 5})),
	crossed: (q, t) => ({...q, spineYaw: q.spineYaw + 7 * S(t * 1.05), spineRoll: q.spineRoll + 2.5 * S(t * 0.8 + 1), headRoll: q.headRoll + 6 * S(t * 0.95), headPitch: q.headPitch + 4 * S(t * 1.6)}),
	hips: (q, t) => ({...q, spineYaw: q.spineYaw + 6 * S(t * 0.85), headPitch: q.headPitch + 3.5 * S(t * 1.25)}),
	confident: (q, t) => both({...q, spineYaw: q.spineYaw + 5 * S(t * 1.05)}, (a, k) => ({...a, swing: a.swing + 5 * S(t * 1.05 + k * 0.8)})),
	idle: (q, t) => both(q, (a, k) => ({...a, swing: a.swing + 4 * S(t * 1.2 + k * 0.9)})),
	shrug: (q, t) => both(q, (a) => ({...a, raise: a.raise + 9 * beat(t, 0.9), bend: a.bend - 8 * beat(t, 0.9)})),
	presenting: (q, t) => ({...q, r: {...q.r, swing: q.r.swing + 9 * S(t * 2.6), bend: q.r.bend + 14 * S(t * 2.6 - 0.7)}}),
	thumbsUp: (q, t) => ({...q, r: {...q.r, swing: q.r.swing + 10 * beat(t, 1.5)}}),
	point: (q, t) => ({...q, r: {...q.r, swing: q.r.swing + 5 * S(t * 3), bend: q.r.bend + 9 * beat(t, 1.4)}}),
	pointViewer: (q, t) => ({...q, r: {...q.r, swing: q.r.swing - 7 * beat(t, 1.7), bend: q.r.bend + 20 * beat(t, 1.7)}, lean: q.lean - 1.5 * beat(t, 1.7)}),
	gk: (q, t) => {
		const b = beat(t, 2.1);
		return crouch(both({...q, side: q.side + 2.5 * S(t * 3.3)}, (a, k) => ({...a, raise: a.raise + 7 * S(t * 6.6 + k), bend: a.bend - 9 * b})), 6 * b - 2);
	},
	lift: (q, t) => {
		// the cup is pumped at the crowd
		const b = beat(t, 1.25);
		return crouch(both({...q, spineRoll: q.spineRoll + 2.5 * S(t * 3.9)}, (a) => ({...a, ik: a.ik && [a.ik[0], a.ik[1] + 104 * b, a.ik[2] + 10 * b]})), 10 * b);
	},
	liftOne: (q, t) => {
		const b = beat(t, 1.25);
		return crouch({...q, r: {...q.r, ik: q.r.ik && [q.r.ik[0] - 8 * b, q.r.ik[1] + 58 * b, q.r.ik[2]]}, spineRoll: q.spineRoll - 4 * b}, 9 * b);
	},
};

export const getPose3 = (name: string, t: number): Pose3 => {
	const d = DYN3[name];
	if (d) return d(t);
	const s = (POSES3 as Record<string, Pose3>)[name];
	if (!s) throw new Error(`Unknown pose "${name}". Known: ${[...Object.keys(POSES3), ...Object.keys(DYN3)].join(', ')}`);
	// nobody is a statue: breathing lifts the ribcage and the shoulders, the head drifts
	const br = S(t * 3.1);
	const arm2 = (a: ArmPose, k: 1 | -1): ArmPose => ({...a, raise: a.raise + 2 * br, bend: a.bend + 2.4 * S(t * 2.2 + k), ik: a.ik ? [a.ik[0], a.ik[1] + 4 * br, a.ik[2]] : undefined});
	const q = {...s, l: arm2(s.l, 1), r: arm2(s.r, -1), spinePitch: s.spinePitch - 2 * br, headPitch: s.headPitch + 1.2 * br, headRoll: s.headRoll + 2.4 * S(t * 1.3)};
	return LIVE[name] ? LIVE[name](q, t) : q;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => {
	const wa = a.ik ? (a.ikW ?? 1) : 0;
	const wb = b.ik ? (b.ikW ?? 1) : 0;
	const ik = a.ik && b.ik ? ([0, 1, 2].map((i) => a.ik![i] + (b.ik![i] - a.ik![i]) * t) as [number, number, number]) : (b.ik ?? a.ik);
	return {swing: lerp(a.swing, b.swing, t), raise: lerp(a.raise, b.raise, t), bend: lerp(a.bend, b.bend, t), inward: lerp(a.inward, b.inward, t), twist: lerp(a.twist ?? 0, b.twist ?? 0, t), ik, ikW: lerp(wa, wb, Math.max(0, Math.min(1, t)))};
};
const lerpLeg = (a: LegPose, b: LegPose, t: number): LegPose => ({swing: lerp(a.swing, b.swing, t), spread: lerp(a.spread, b.spread, t), knee: lerp(a.knee, b.knee, t), ankle: lerp(a.ankle, b.ankle, t), turn: lerp(a.turn ?? 8, b.turn ?? 8, t)});

/** blend factors of one pose change, per body part */
export type BlendK = {hips: number; legs: number; arm: number; fore: number; ik: number; head: number; hand: number};
export const flatK = (k: number): BlendK => ({hips: k, legs: k, arm: k, fore: k, ik: k, head: k, hand: k});
const layArm = (a: ArmPose, b: ArmPose, k: BlendK): ArmPose => ({
	...lerpArm(a, b, k.ik),
	swing: lerp(a.swing, b.swing, k.arm),
	raise: lerp(a.raise, b.raise, k.arm),
	bend: Math.max(0, lerp(a.bend, b.bend, k.fore)),
	inward: lerp(a.inward, b.inward, k.fore),
	twist: lerp(a.twist ?? 0, b.twist ?? 0, k.fore),
});
export const layerPose = (a: Pose3, b: Pose3, k: BlendK): Pose3 => ({
	// after a full turn he does not unwind
	yaw: lerp(a.yaw - 360 * Math.round((a.yaw - b.yaw) / 360), b.yaw, k.hips),
	lean: lerp(a.lean, b.lean, k.hips),
	side: lerp(a.side, b.side, k.hips),
	bob: lerp(a.bob, b.bob, k.hips),
	spineYaw: lerp(a.spineYaw, b.spineYaw, k.arm),
	spinePitch: lerp(a.spinePitch, b.spinePitch, k.hips),
	spineRoll: lerp(a.spineRoll, b.spineRoll, k.hips),
	headYaw: lerp(a.headYaw, b.headYaw, k.head),
	headPitch: lerp(a.headPitch, b.headPitch, k.head),
	headRoll: lerp(a.headRoll, b.headRoll, k.head),
	l: layArm(a.l, b.l, k),
	r: layArm(a.r, b.r, {...k, arm: k.arm, fore: k.fore}),
	ll: lerpLeg(a.ll, b.ll, k.legs),
	rl: lerpLeg(a.rl, b.rl, k.legs),
	lh: k.hand < 0.5 ? a.lh : b.lh,
	rh: k.hand < 0.5 ? a.rh : b.rh,
	air: Math.max(0, lerp(a.air ?? 0, b.air ?? 0, k.legs)),
	reach: lerp(a.reach ?? 1, b.reach ?? 1, Math.max(0, Math.min(1, k.ik))),
});

export const lerpPose = (a: Pose3, b: Pose3, t: number): Pose3 => ({
	yaw: lerp(a.yaw, b.yaw, t),
	lean: lerp(a.lean, b.lean, t),
	side: lerp(a.side, b.side, t),
	bob: lerp(a.bob, b.bob, t),
	spineYaw: lerp(a.spineYaw, b.spineYaw, t),
	spinePitch: lerp(a.spinePitch, b.spinePitch, t),
	spineRoll: lerp(a.spineRoll, b.spineRoll, t),
	headYaw: lerp(a.headYaw, b.headYaw, t),
	headPitch: lerp(a.headPitch, b.headPitch, t),
	headRoll: lerp(a.headRoll, b.headRoll, t),
	l: lerpArm(a.l, b.l, t),
	r: lerpArm(a.r, b.r, t),
	ll: lerpLeg(a.ll, b.ll, t),
	rl: lerpLeg(a.rl, b.rl, t),
	lh: t < 0.5 ? a.lh : b.lh,
	rh: t < 0.5 ? a.rh : b.rh,
	air: lerp(a.air ?? 0, b.air ?? 0, t),
	reach: lerp(a.reach ?? 1, b.reach ?? 1, t),
});
