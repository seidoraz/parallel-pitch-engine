/** Week 53 (23-29 Dec 2026): seven Shorts, seven different formats, each a director scene (src/scenes). */
import type {Episode, Shot} from '../engine/types';
import {lineStart, wordClock, type Vo} from '../scenes/clock';
import VO_FERGIE from './vo/FergieStays.json';

type ShotX = Partial<Shot>;
/** one continuous director scene, cut into per-line shots only for captions, music beats and cues */
const sceneEp = (id: string, title: string, scene: string, vo: Vo, per: ShotX[]): Episode => {
	let f = 0;
	return {
		id, title,
		audio: {voice: `vo/${id}.mp3`, music: `music/${id}.mp3`, musicVolume: 0.5, duckDb: -6},
		words: vo.words as Episode['words'],
		shots: vo.durs.map((_, i) => {
			const end = Math.round(lineStart(vo, i + 1) * 30);
			const s: Shot = {dur: (end - f) / 30, set: {type: 'bokeh'}, grade: 'none', transition: 'cut', scene, sceneAt: f / 30, say: vo.lines[i], ...per[i]} as Shot;
			f = end;
			return s;
		}),
	};
};

const F = VO_FERGIE as unknown as Vo;
const fa = wordClock(F);
const rel = (i: number, t: number) => Math.max(0, t - lineStart(F, i));
export const fergieStays = sceneEp('FergieStays', 'What if Ferguson never retired?', 'fergie', F, [
	{beat: 'tension', cues: [...[0.05, 0.3, 0.5, 0.68, 0.84, 0.98].filter((t) => t < fa('Dead') - 0.08).map((t) => ({t, id: 'tile_flip' as const, gain: -9})), {t: fa('Dead'), id: 'impact', gain: -4}, {t: fa('Dead'), id: 'crowd_despair', gain: -11}]},
	{beat: 'tension', cues: [{t: 0.1, id: 'heartbeat', gain: -12, dur: 2}]},
	{beat: 'build', cues: [{t: 0, id: 'stamp', gain: -10}, {t: 0.4, id: 'riser', gain: -10}]},
	{beat: 'build', cues: [{t: 0.1, id: 'glitch', gain: -8}, ...[0.45, 0.75, 0.95, 1.15, 1.4, 1.6, 1.85, 2.1].map((t) => ({t, id: 'whoosh' as const, gain: -13}))]},
	{beat: 'triumph', cues: [{t: 0.02, id: 'impact', gain: -9}, {t: 0, id: 'crowd_swell', gain: -10}, {t: rel(4, fa('tears')), id: 'paper', gain: -3}]},
	{beat: 'triumph', cues: ['twenty-one', 'twenty-two', 'twenty-three'].flatMap((w) => [{t: rel(5, fa(w)), id: 'stamp' as const, gain: -7}, {t: rel(5, fa(w)), id: 'crowd_swell' as const, gain: -14}])},
	{beat: 'groove', cues: [{t: 0.05, id: 'whoosh', gain: -14}]},
	{beat: 'drop', cues: [{t: rel(7, fa('stops')), id: 'whistle_final', gain: -13}]},
	{beat: 'tension', cues: [{t: rel(8, fa('falls') - 0.12), id: 'impact', gain: -7}, {t: rel(8, fa('falls')), id: 'whoosh', gain: -6}]},
	{beat: 'tension', cues: [{t: rel(9, fa('falls') + 1.23), id: 'impact', gain: -3}, {t: rel(9, fa('falls') + 1.23), id: 'crowd_despair', gain: -9}]},
]);

export const SHORTS_W53: Episode[] = [fergieStays];
