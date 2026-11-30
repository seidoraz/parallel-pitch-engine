import {vlerp, type Cam3, type V} from './math3d';

const smooth = (t: number) => {
	const x = Math.min(1, Math.max(0, t));
	return x * x * (3 - 2 * x);
};
const ease = (t: number, e: 'linear' | 'inOut' | 'out' | 'in' = 'inOut') => {
	const x = Math.min(1, Math.max(0, t));
	if (e === 'linear') return x;
	if (e === 'out') return 1 - Math.pow(1 - x, 3);
	if (e === 'in') return x * x * x;
	return smooth(x);
};

/**
 * Camera moves for 3D arena shots. All take shot-local time t and shot duration d.
 * Distances in metres; angles in degrees (0 = camera on the +z side, looking north).
 */
export type CamMove =
	| {type: 'orbit'; radius?: number; height?: number; from?: number; to?: number; fov?: number; target?: V; heightTo?: number; radiusTo?: number}
	| {type: 'dive'; from?: number; fov?: number}
	| {type: 'crane'; side?: number; fov?: number}
	| {type: 'flyover'; height?: number; angle?: number; fov?: number}
	| {type: 'topdown'; height?: number; rotate?: number; fov?: number; zoomTo?: number}
	| {type: 'follow'; who?: string; dist?: number; height?: number; side?: number; fov?: number}
	| {type: 'keys'; keys: {t: number; pos: V; target: V; fov?: number; ease?: 'linear' | 'inOut' | 'out' | 'in'}[]}
	| {type: 'static'; pos: V; target: V; fov?: number};

export const camAt = (m: CamMove, t: number, d: number, followTarget?: {pos: V; heading: number}): Cam3 => {
	const k = t / Math.max(0.01, d);
	const D = Math.PI / 180;
	switch (m.type) {
		case 'orbit': {
			const a = (m.from ?? -30) + ((m.to ?? 25) - (m.from ?? -30)) * ease(k, 'inOut');
			const r = (m.radius ?? 170) + ((m.radiusTo ?? m.radius ?? 170) - (m.radius ?? 170)) * ease(k);
			const h = (m.height ?? 95) + ((m.heightTo ?? m.height ?? 95) - (m.height ?? 95)) * ease(k);
			const tg = m.target ?? [0, 0, 0];
			const pos: V = [tg[0] + Math.sin(a * D) * r, h, tg[2] + Math.cos(a * D) * r];
			// look a bit past the centre so the bowl sits in the middle of a vertical frame
			const look: V = [tg[0] - Math.sin(a * D) * 28, 0, tg[2] - Math.cos(a * D) * 28];
			return {pos, target: look, fov: m.fov ?? 48};
		}
		case 'dive': {
			const a = (m.from ?? 20) * D;
			const e = ease(k, 'inOut');
			const p0: V = [Math.sin(a) * 260, 240, Math.cos(a) * 260];
			const p1: V = [Math.sin(a) * 40, 6, Math.cos(a) * 40];
			const t0: V = [0, 0, 0];
			const t1: V = [-Math.sin(a) * 20, 3, -Math.cos(a) * 20];
			return {pos: vlerp(p0, p1, e), target: vlerp(t0, t1, e), fov: m.fov ?? 50};
		}
		case 'crane': {
			const s = m.side ?? 1;
			const e = ease(k, 'inOut');
			return {pos: [0, 1.7 + 70 * e, s * (32 + 90 * e)], target: [0, 1.5 + 2 * (1 - e), 0], fov: m.fov ?? 55};
		}
		case 'flyover': {
			const a = (m.angle ?? 0) * D;
			const x = -220 + 440 * ease(k, 'linear');
			const h = m.height ?? 75;
			const dir: V = [Math.cos(a), 0, Math.sin(a)];
			const pos: V = [dir[0] * x, h, dir[2] * x + 30];
			return {pos, target: [dir[0] * (x + 120), 0, dir[2] * (x + 120)], fov: m.fov ?? 55};
		}
		case 'topdown': {
			const h = (m.height ?? 80) * (1 + ((m.zoomTo ?? 1) - 1) * ease(k));
			// pitch length runs along the tall side of a vertical frame
			const r = ((m.rotate ?? 0) * D) * k + Math.PI / 2;
			return {pos: [Math.sin(r) * 0.01, h, Math.cos(r) * 0.01], target: [0, 0, 0], fov: m.fov ?? 50};
		}
		case 'follow': {
			const f = followTarget ?? {pos: [0, 0, 0] as V, heading: 0};
			const dist = m.dist ?? 7.5;
			const hh = m.height ?? 2.8;
			const side = m.side ?? 0.35;
			const hx = Math.cos(f.heading * D);
			const hz = Math.sin(f.heading * D);
			const pos: V = [f.pos[0] - hx * dist - hz * dist * side, hh, f.pos[2] - hz * dist + hx * dist * side];
			return {pos, target: [f.pos[0] + hx * 4, 1.0, f.pos[2] + hz * 4], fov: m.fov ?? 46};
		}
		case 'keys': {
			const ks = m.keys;
			if (t <= ks[0].t) return {pos: ks[0].pos, target: ks[0].target, fov: ks[0].fov ?? 50};
			for (let i = 0; i < ks.length - 1; i++)
				if (t <= ks[i + 1].t) {
					const e = ease((t - ks[i].t) / (ks[i + 1].t - ks[i].t), ks[i + 1].ease ?? 'inOut');
					return {pos: vlerp(ks[i].pos, ks[i + 1].pos, e), target: vlerp(ks[i].target, ks[i + 1].target, e), fov: (ks[i].fov ?? 50) + ((ks[i + 1].fov ?? 50) - (ks[i].fov ?? 50)) * e};
				}
			const l = ks[ks.length - 1];
			return {pos: l.pos, target: l.target, fov: l.fov ?? 50};
		}
		case 'static':
			return {pos: m.pos, target: m.target, fov: m.fov ?? 50};
	}
};
