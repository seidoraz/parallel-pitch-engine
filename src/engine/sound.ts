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
import {decideTimes} from './ui/decide';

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
	| 'tick'
	| 'var_beep'
	| 'stamp'
	| 'impact'
	| 'riser'
	| 'glitch'
	| 'tile_flip'
	| 'heartbeat';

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
	var_beep: ['var_beep'],
	stamp: ['stamp'],
	impact: ['impact'],
	riser: ['riser'],
	glitch: ['glitch'],
	tile_flip: ['tile_flip'],
	heartbeat: ['heartbeat'],
};
/** loop when given a `dur`, but do not duck under the voice */
const LOOPS = new Set<CueId>(['heartbeat']);
const BEDS = new Set<CueId>(['crowd_bed', 'room_tone', 'boots_run', 'crowd_chant']);

const src = (id: CueId, k: number) => `sfx/${FILE[id][k % FILE[id].length]}.wav`;

/** verdict colour family: red for NO GOAL / RED CARD / OFFSIDE / DISALLOWED / NO PENALTY, green otherwise */
export const isNegativeVerdict = (v: string) => /\bNO\b|RED|OFF|DISALLOW|OVERTURN|CANCEL/.test(v.toUpperCase());

/** sounds of the cut into a shot (never shifted by a continuation `offset`) */
const entryCues = (s: Shot): ShotCue[] => {
	const out: ShotCue[] = [];
	if (s.split) out.push({t: 0, id: 'whoosh', gain: -12});
	else if (s.transition === 'whip') out.push({t: 0, id: 'whoosh', gain: -15});
	else if (s.transition === 'zoom') out.push({t: 0, id: 'whoosh', gain: -18});
	if (s.transition === 'glitch') out.push({t: 0, id: 'glitch', gain: -12});
	if (s.transition === 'wipe') out.push({t: 0, id: 'whoosh', gain: -12});
	return out;
};

/**
 * Scene-rule cues for one shot (shot-local, real seconds of the shot as it is authored, i.e. before `offset`).
 * UI-driven hits (v6): these are AUTOMATIC, so a plan must not place them by hand:
 *  stamp ui → stamp · var ui → var_beep at its start, stamp + impact at the verdict (if it lands inside the shot) ·
 *  chapter → impact + whoosh · tally → tile_flip when it appears after 0.05 s, per animated flip, soft flips on a deal-in ·
 *  score → tile_flip when it appears after 0.05 s · counter badge → tile_flip + stamp on the change · counter (big) → ticks ·
 *  lowerThird → faint whoosh · decide → var_beep, a tick per count, stamp + impact on the answer (stamp only, open poll) ·
 *  transition glitch → glitch · wipe → whoosh · studio set → room tone bed.
 */
const ruleCues = (s: Shot): ShotCue[] => {
	const out: ShotCue[] = [];
	const D = s.dur + (s.offset ?? 0);
	const type = s.arena ? 'arena' : s.set.type;
	const hype = (s.set.hype as number) ?? 0.6;
	if (!s.split) {
		if (type === 'stadium' || (type === 'arena' && s.arena?.cam.type !== 'topdown')) out.push({t: 0, id: 'crowd_bed', gain: -14 + hype * 5, dur: D});
		if (type === 'arena' && s.arena?.cam.type === 'player') out.push({t: 0, id: 'boots_run', gain: -14, dur: D});
		if (type === 'arena' && s.arena?.cam.type === 'topdown') out.push({t: 0, id: 'crowd_bed', gain: -24, dur: D});
		if (type === 'tunnel') out.push({t: 0, id: 'tunnel_steps', gain: -11, dur: D});
		if (type === 'locker') out.push({t: 0, id: 'room_tone', gain: -18, dur: D});
		if (type === 'studio') out.push({t: 0, id: 'room_tone', gain: -24, dur: D});
		if (type === 'press') for (const f of s.fx ?? []) if (typeof f === 'object' && f.type === 'flash') out.push({t: f.t, id: 'shutter', gain: -10});
	}
	for (const u of s.ui ?? []) {
		const t0 = u.t ?? 0;
		if (u.type === 'headline') out.push({t: t0 + 0.12, id: 'paper', gain: -7});
		if (u.type === 'clock') for (let k = Math.ceil(t0); k < D; k++) out.push({t: k, id: 'tick', gain: -14});
		if (u.type === 'stamp') out.push({t: t0 + 0.06, id: 'stamp', gain: -12});
		if (u.type === 'var') {
			out.push({t: t0, id: 'var_beep', gain: -12});
			const at = u.at ?? Math.max(0.8, (u.dur ?? D - t0) * 0.55);
			if (t0 + at < D) {
				out.push({t: t0 + at, id: 'stamp', gain: -6});
				out.push({t: t0 + at, id: 'impact', gain: isNegativeVerdict(u.verdict) ? -6 : -9});
			}
		}
		if (u.type === 'chapter') {
			out.push({t: t0, id: 'impact', gain: -9});
			out.push({t: t0, id: 'whoosh', gain: -14});
		}
		if (u.type === 'tally') {
			if (u.deal) for (let i = 0; i < u.items.length; i += 2) out.push({t: t0 + i * 0.03, id: 'tile_flip', gain: -20});
			else if (t0 > 0.05) out.push({t: t0, id: 'tile_flip', gain: -10});
			for (const it of u.items) if (it.flipAt !== undefined) out.push({t: t0 + it.flipAt, id: 'tile_flip', gain: -8});
		}
		if (u.type === 'score' && t0 > 0.05) out.push({t: t0, id: 'tile_flip', gain: -10});
		if (u.type === 'lowerThird') out.push({t: t0, id: 'whoosh', gain: -26});
		if (u.type === 'counter') {
			if (u.style === 'badge') {
				if (u.from !== undefined && u.from !== u.to) {
					out.push({t: t0 + (u.at ?? 0.4), id: 'tile_flip', gain: -8});
					out.push({t: t0 + (u.at ?? 0.4), id: 'stamp', gain: -10});
				}
			} else for (let k = 0; k < (u.dur ?? 1.5) / 0.12 && k < 14; k++) out.push({t: t0 + k * 0.12, id: 'tick', gain: -22});
		}
		if (u.type === 'decide') {
			const tm = decideTimes(u);
			out.push({t: t0, id: 'var_beep', gain: -10});
			for (const c of tm.counts) out.push({t: t0 + c, id: 'tick', gain: -8});
			out.push({t: t0 + tm.reveal, id: 'stamp', gain: u.answer !== undefined ? -6 : -10});
			if (u.answer !== undefined) out.push({t: t0 + tm.reveal, id: 'impact', gain: -9});
		}
	}
	if ((s.actors ?? []).some((a) => a.hold === 'trophy')) {
		if (!s.quietTrophy) out.push({t: 0.05, id: 'whistle_final', gain: -9});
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
		// a continuation segment (`offset`, from plan `cuts`) plays the shot from `offset` s on: its rule and macro cues
		// shift by -offset, one-shots that fell before the cut are dropped, beds restart at 0 for the rest of the segment
		const off = s.offset ?? 0;
		const body = [...ruleCues(s), ...(s.cues ?? [])].map((c) => ({...c, t: c.t - off}));
		for (const c of [...entryCues(s), ...body]) {
			const bed = BEDS.has(c.id);
			const lp = LOOPS.has(c.id) && c.dur !== undefined;
			let t = c.t;
			let len = c.dur;
			if ((bed || lp) && t < 0) {
				len = (len ?? D + off) + t;
				t = 0;
			}
			if (t >= D || t < -0.001 || (len !== undefined && len <= 0)) continue;
			cues.push({
				at: Math.max(0, start + t - (c.id === 'whoosh' ? 0.12 : 0)),
				src: src(c.id, i),
				gain: c.gain ?? -8,
				dur: bed || lp ? Math.min(len ?? D, D - t) + (bed ? 0.12 : 0) : c.dur,
				loop: bed || lp,
				duck: bed || c.id === 'crowd_swell',
				fade: bed || lp ? 0.15 : 0,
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

/** how far beds/music go down under the voice (default; an episode can set `audio.duckDb`) */
export const DUCK_DB = -9;
