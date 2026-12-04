/**
 * Sound layer: turns an episode into timed SFX cues (episode seconds), mixed by Remotion.
 *
 * - Scene rules: stadium/3D → crowd bed, tunnel → studs on concrete, locker → room tone, press → shutters,
 *   whip/zoom cuts → air whoosh, newspaper → paper slap, match clock → ticks, trophy → final whistle + chant.
 * - Macro cues (`shot.cues`): exact events inside a shot (kick, header, net, post, crowd swell...).
 * - Beds and music duck under the voice (word timings), so speech always sits on top.
 * Files live in public/sfx/<id>.wav (synthetic fallbacks from tools/sfx/synth.py until real recordings
 * are dropped in under the same names — see public/sfx/LICENSES.md).
 */
import type {Episode, Shot} from './types';

export type CueId =
	| 'crowd_bed'
	| 'crowd_swell'
	| 'crowd_chant'
	| 'crowd_despair'
	| 'kick'
	| 'header'
	| 'net'
	| 'post'
	| 'whistle_short'
	| 'whistle_final'
	| 'boots_run'
	| 'tunnel_steps'
	| 'room_tone'
	| 'shutter'
	| 'whoosh'
	| 'paper'
	| 'tick';

/** an event inside a shot (shot-local seconds, real time) */
export type ShotCue = {t: number; id: CueId; gain?: number; dur?: number};

export type Cue = {
	at: number;
	src: string;
	/** dB */
	gain: number;
	/** play length (s); loops the file when longer */
	dur?: number;
	loop?: boolean;
	/** follows the voice ducking envelope */
	duck?: boolean;
	fade?: number;
};

const FILE: Record<CueId, string[]> = {
	crowd_bed: ['crowd_bed'],
	crowd_swell: ['crowd_swell'],
	crowd_chant: ['crowd_chant'],
	crowd_despair: ['crowd_despair'],
	kick: ['kick_1', 'kick_2', 'kick_3'],
	header: ['header'],
	net: ['net'],
	post: ['post'],
	whistle_short: ['whistle_short'],
	whistle_final: ['whistle_final'],
	boots_run: ['boots_run'],
	tunnel_steps: ['tunnel_steps'],
	room_tone: ['room_tone'],
	shutter: ['shutter'],
	whoosh: ['whoosh'],
	paper: ['paper'],
	tick: ['tick'],
};
const BEDS = new Set<CueId>(['crowd_bed', 'room_tone', 'boots_run', 'crowd_chant']);

const src = (id: CueId, k: number) => `sfx/${FILE[id][k % FILE[id].length]}.wav`;

/** Scene-rule cues for one shot (shot-local). */
const ruleCues = (s: Shot): ShotCue[] => {
	const out: ShotCue[] = [];
	const D = s.dur;
	const type = s.arena ? 'arena' : s.set.type;
	const hype = (s.set.hype as number) ?? 0.6;
	if (s.split) return [{t: 0, id: 'whoosh', gain: -12}];
	if (type === 'stadium' || (type === 'arena' && s.arena?.cam.type !== 'topdown')) out.push({t: 0, id: 'crowd_bed', gain: -17 + hype * 5, dur: D});
	if (type === 'arena' && s.arena?.cam.type === 'player') out.push({t: 0, id: 'boots_run', gain: -14, dur: D});
	if (type === 'arena' && s.arena?.cam.type === 'topdown') out.push({t: 0, id: 'crowd_bed', gain: -24, dur: D});
	if (type === 'tunnel') out.push({t: 0, id: 'tunnel_steps', gain: -11, dur: D});
	if (type === 'locker') out.push({t: 0, id: 'room_tone', gain: -18, dur: D});
	if (type === 'press') for (const f of s.fx ?? []) if (typeof f === 'object' && f.type === 'flash') out.push({t: f.t, id: 'shutter', gain: -10});
	if (s.transition === 'whip') out.push({t: 0, id: 'whoosh', gain: -13});
	if (s.transition === 'zoom') out.push({t: 0, id: 'whoosh', gain: -18});
	for (const u of s.ui ?? []) {
		if (u.type === 'headline') out.push({t: (u.t ?? 0) + 0.12, id: 'paper', gain: -7});
		if (u.type === 'clock') for (let k = Math.ceil(u.t ?? 0); k < D; k++) out.push({t: k, id: 'tick', gain: -14});
	}
	if ((s.actors ?? []).some((a) => a.hold === 'trophy')) {
		out.push({t: 0.05, id: 'whistle_final', gain: -9});
		out.push({t: 0, id: 'crowd_chant', gain: -12, dur: D});
	}
	return out;
};

/** All cues of an episode (episode seconds). */
export const episodeCues = (ep: Episode, fps = 30): Cue[] => {
	if (ep.sound === false) return [];
	const cues: Cue[] = [];
	let start = 0;
	ep.shots.forEach((s, i) => {
		const D = Math.max(1, Math.round(s.dur * fps)) / fps;
		for (const c of [...ruleCues(s), ...(s.cues ?? [])]) {
			if (c.t >= D) continue;
			const bed = BEDS.has(c.id);
			cues.push({
				at: Math.max(0, start + c.t - (c.id === 'whoosh' ? 0.12 : 0)),
				src: src(c.id, i),
				gain: c.gain ?? -8,
				dur: bed ? Math.min(c.dur ?? D, D - c.t) + 0.12 : c.dur,
				loop: bed,
				duck: bed || c.id === 'crowd_swell',
				fade: bed ? 0.15 : 0,
			});
		}
		start += D;
	});
	return cues;
};

/** 0..1 "someone is speaking" envelope from word timings (fast attack, slow release). */
export const speechAt = (words: {s: number; e: number}[] | undefined, t: number) => {
	if (!words?.length) return 0;
	let v = 0;
	for (const w of words) {
		if (t < w.s - 0.08 || t > w.e + 0.35) continue;
		const a = t < w.s ? (t - (w.s - 0.08)) / 0.08 : t > w.e ? 1 - (t - w.e) / 0.35 : 1;
		v = Math.max(v, Math.max(0, Math.min(1, a)));
	}
	return v;
};

export const dbToGain = (db: number) => Math.pow(10, db / 20);

/** how far beds/music go down under the voice */
export const DUCK_DB = -9;
