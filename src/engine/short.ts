/**
 * Shorts from compact JSON specs (shorts/<Id>.json): the story engine builds each week together (unique beat
 * sequences, hooks, endings, palettes), then the voiceover timings (src/episodes/vo/<Id>.json) retime every shot
 * and a loop tail is added. Built by scripts/short.mjs; registered via src/episodes/shorts.generated.ts.
 */
import {retime, withLoop} from './retime';
import {buildWeek, type StorySpec} from './story';
import type {Episode} from './types';

export type ShortSpec = StorySpec & {
	/** ISO week or label that groups Shorts which must not repeat each other ("2026-W49") */
	week?: string;
	/** publish slot, e.g. "2026-12-02 23:00" (orders the week) */
	date?: string;
	voice?: {speed?: number};
};

export type VoTiming = {durs: number[]; words: {w: string; s: number; e: number; until?: number}[]; lines: string[]; estimated?: boolean};

export const buildShorts = (entries: {spec: ShortSpec; vo?: VoTiming}[]): Episode[] => {
	const weeks = new Map<string, {spec: ShortSpec; vo?: VoTiming}[]>();
	for (const e of entries) {
		const w = e.spec.week ?? e.spec.id;
		weeks.set(w, [...(weeks.get(w) ?? []), e]);
	}
	const out: Episode[] = [];
	for (const list of weeks.values()) {
		list.sort((a, b) => (a.spec.date ?? '').localeCompare(b.spec.date ?? ''));
		const eps = buildWeek(list.map((e) => e.spec));
		eps.forEach((ep, i) => {
			const vo = list[i].vo;
			let shots = ep.shots;
			let audio = ep.audio;
			let words: Episode['words'];
			if (vo && vo.durs.length === shots.length) {
				shots = retime(shots, vo.durs).map((s, k) => ({...s, say: vo.lines[k] ?? s.say}));
				if (!vo.estimated) {
					words = vo.words;
					audio = {...audio, voice: `vo/${ep.id}.mp3`};
				}
			}
			out.push({...ep, shots: withLoop(shots), audio, words});
		});
	}
	return out;
};

/** Spoken line of every shot, in order ('' = silent shot), for the voiceover tool. */
export const shotLines = (ep: Episode) => ep.shots.map((s) => s.say ?? '');
