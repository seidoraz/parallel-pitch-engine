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
	handsOnHead: p({l: {raise: 140, bend: 90, inward: 1, ik: [-78, -205, 18]}, r: {raise: 140, bend: 90, inward: 1, ik: [78, -205, 18]}, lh: 'open', rh: 'open', headPitch: 8}),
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
	liftOne: p({reach: 1.12, r: {raise: 160, bend: 8, inward: 0, ik: [142, -246, 14]}, rh: 'grip', l: {raise: 126, bend: 42, inward: -0.5}, lh: 'fist', headPitch: 14, spineRoll: -3, ll: {spread: 11}, rl: {spread: 11}}),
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
		const c = S(t * TAU * 2.4);
		const b = Math.abs(S(t * TAU * 2.4));
		return p({
			yaw: 90,
			lean: 12,
			ll: {swing: 42 * c, knee: c > 0 ? 20 + 40 * c : 20 + 75 * -c * 0.75, ankle: 5},
			rl: {swing: -42 * c, knee: -c > 0 ? 20 + 40 * -c : 20 + 75 * c * 0.75, ankle: 5},
			l: {swing: -45 * c, raise: 8, bend: 85, inward: 0},
			r: {swing: 45 * c, raise: 8, bend: 85, inward: 0},
			lh: 'fist',
			rh: 'fist',
			spineYaw: 8 * c,
			air: b * 26,
			headPitch: -2,
		});
	},
	walk: (t) => {
		const c = S(t * TAU * 1.1);
		return p({
			yaw: 90,
			ll: {swing: 22 * c, knee: c < 0 ? 22 * -c : 4},
			rl: {swing: -22 * c, knee: c > 0 ? 22 * c : 4},
			l: {swing: -22 * c, raise: 6, bend: 18, inward: 0},
			r: {swing: 22 * c, raise: 6, bend: 18, inward: 0},
			spineYaw: 4 * c,
			bob: -Math.abs(c) * 6,
		});
	},
	wave: (t) => p({r: {raise: 135, bend: 30 + 25 * S(t * TAU * 1.8), inward: 0.1, swing: 10}, rh: 'open', headRoll: 4}),
	jump: (t) => {
		const ph = (t * 1.5) % 1;
		const h = Math.sin(ph * Math.PI);
		return p({
			l: {raise: 150 + 10 * h, bend: 15, inward: 0},
			r: {raise: 150 + 10 * h, bend: 15, inward: 0},
			lh: 'fist',
			rh: 'fist',
			ll: {knee: 15 + 40 * h, swing: 10 * h, spread: 8},
			rl: {knee: 15 + 40 * h, swing: 10 * h, spread: 8},
			air: 170 * h,
			headPitch: 14,
		});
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
	laugh: (t) => p({l: {swing: 20, raise: 15, bend: 90, inward: 1}, r: {swing: 20, raise: 15, bend: 90, inward: 1}, headPitch: 12 + 4 * S(t * 14), bob: 4 * S(t * 14), spinePitch: -4 + 3 * S(t * 7)}),
	cry: (t) => p({...POSES3.slump, r: {swing: 40, raise: 28, bend: 140, inward: 0.85}, rh: 'open', headRoll: 3 * S(t * 9), bob: 8 + 3 * S(t * 9)}),
	breathe: (t) => p({bob: 2 * S(t * 2.4)}),
	celebrate: (t) => {
		const c = S(t * TAU * 1.6);
		return p({l: {raise: 140 + 12 * c, bend: 20, inward: 0}, r: {raise: 140 - 12 * c, bend: 20, inward: 0}, lh: 'fist', rh: 'fist', headPitch: 18, spineRoll: 5 * c, ll: {spread: 9}, rl: {spread: 9}});
	},
	dribble: (t) => {
		const c = S(t * TAU * 2.0);
		return p({
			yaw: 90,
			lean: 14,
			ll: {swing: 32 * c, knee: c > 0 ? 20 + 40 * c : 20 + 50 * -c * 0.7},
			rl: {swing: -32 * c, knee: -c > 0 ? 20 + 40 * -c : 20 + 50 * c * 0.7},
			l: {swing: -30 * c, raise: 30, bend: 50, inward: 0},
			r: {swing: 30 * c, raise: 30, bend: 50, inward: 0},
			lh: 'open',
			rh: 'open',
			air: Math.abs(c) * 12,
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

export const getPose3 = (name: string, t: number): Pose3 => {
	const d = DYN3[name];
	if (d) return d(t);
	const s = (POSES3 as Record<string, Pose3>)[name];
	if (!s) throw new Error(`Unknown pose "${name}". Known: ${[...Object.keys(POSES3), ...Object.keys(DYN3)].join(', ')}`);
	// nobody is a statue: breathing lifts the ribcage and the shoulders, the weight drifts from foot to foot
	const br = Math.sin(t * 3.1);
	const sw = Math.sin(t * 1.55);
	const arm2 = (a: ArmPose, k: 1 | -1): ArmPose => ({...a, raise: a.raise + 1.6 * br, bend: a.bend + 2.4 * Math.sin(t * 2.2 + k), ik: a.ik ? [a.ik[0], a.ik[1] + 3.5 * br, a.ik[2]] : undefined});
	return {...s, l: arm2(s.l, 1), r: arm2(s.r, -1), spinePitch: s.spinePitch - 1.5 * br, spineRoll: s.spineRoll - 2.2 * sw, side: s.side + 1.6 * sw, bob: s.bob + 3.5 * br, headRoll: s.headRoll + 2.4 * Math.sin(t * 1.3)};
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpArm = (a: ArmPose, b: ArmPose, t: number): ArmPose => {
	const wa = a.ik ? (a.ikW ?? 1) : 0;
	const wb = b.ik ? (b.ikW ?? 1) : 0;
	const ik = a.ik && b.ik ? ([0, 1, 2].map((i) => a.ik![i] + (b.ik![i] - a.ik![i]) * t) as [number, number, number]) : (b.ik ?? a.ik);
	return {swing: lerp(a.swing, b.swing, t), raise: lerp(a.raise, b.raise, t), bend: lerp(a.bend, b.bend, t), inward: lerp(a.inward, b.inward, t), twist: lerp(a.twist ?? 0, b.twist ?? 0, t), ik, ikW: lerp(wa, wb, Math.max(0, Math.min(1, t)))};
};
const lerpLeg = (a: LegPose, b: LegPose, t: number): LegPose => ({swing: lerp(a.swing, b.swing, t), spread: lerp(a.spread, b.spread, t), knee: lerp(a.knee, b.knee, t), ankle: lerp(a.ankle, b.ankle, t), turn: lerp(a.turn ?? 8, b.turn ?? 8, t)});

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
