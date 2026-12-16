import type {Shot} from './types';
import {camAt} from '../world/camPaths';

/**
 * Fit shots to a voiceover: give each shot a new duration and scale every timed key inside it
 * (camera/acts/moves/fx/ui/props/sfx `t`, `dur`, `at`) by the same ratio, so the choreography keeps its shape.
 * `say` starts almost immediately (sayAt) because the VO is cut tight to the shot.
 */
export const retime = (shots: Shot[], durs: number[], sayAt = 0.04): Shot[] => {
	if (durs.length !== shots.length) throw new Error(`retime: ${durs.length} durations for ${shots.length} shots`);
	const scale = (v: unknown, k: number): unknown => {
		if (Array.isArray(v)) return v.map((x) => scale(x, k));
		if (v && typeof v === 'object') {
			const o: Record<string, unknown> = {};
			for (const [key, val] of Object.entries(v as Record<string, unknown>)) {
				o[key] = (key === 't' || key === 'dur' || key === 'at' || key === 'freezeAt') && typeof val === 'number' ? val * k : scale(val, k);
			}
			return o;
		}
		return v;
	};
	return shots.map((s, i) => {
		const k = durs[i] / s.dur;
		const {dur: _d, say, sayAt: _sa, ...rest} = s;
		return {...(scale(rest, k) as Omit<Shot, 'dur'>), dur: durs[i], ...(say !== undefined ? {say, sayAt} : {})} as Shot;
	});
};

/**
 * Seamless loop: a short tail shot that whips back into the FIRST shot and holds its opening frame
 * (camera frozen on its first key, no UI/lines), so when the Short restarts the cut is invisible.
 */
export const loopBack = (first: Shot, dur = 0.45): Shot => {
	const cam0 = first.camera?.[0];
	const {say: _s, sayAt: _sa, ui: _ui, speaker: _sp, ...rest} = first;
	// 3D shots: freeze the drone on exactly the pose it has at the first frame
	const arena = first.arena ? (() => {
		const c = camAt(first.arena.cam, 0, first.dur);
		return {...first.arena, cam: {type: 'static' as const, pos: c.pos, target: c.target, fov: c.fov, wobble: 0, bank: false}};
	})() : undefined;
	return {
		...rest,
		...(arena ? {arena} : {}),
		dur,
		transition: 'whip',
		camera: cam0 ? [{...cam0, t: 0}, {...cam0, t: dur}] : first.camera,
		fx: (first.fx ?? []).filter((f) => typeof f === 'string'),
	};
};

/** Append the loop tail (see loopBack) to a finished shot list. */
export const withLoop = (shots: Shot[], dur = 0.45): Shot[] => [...shots, loopBack(shots[0], dur)];
