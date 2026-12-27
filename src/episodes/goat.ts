/** Long 2 (16:9): What If Messi AND Ronaldo Never Existed? One director scene per chapter (src/scenes/goat). */
import type {Episode, Shot} from '../engine/types';
import {lineStart, type Vo} from '../scenes/clock';
import {L, w} from '../scenes/goat/words';
import VO from './vo/Goat.json';

const vo = VO as unknown as Vo & {chapters: {id: string; start: number; n: number}[]};
const SC = ['goat0', 'goat1', 'goat2', 'goat3', 'goat4', 'goat4b', 'goat5', 'goat6', 'goat7', 'goat8', 'goat9'];
const chapterOf = vo.chapters.flatMap((c, k) => new Array(c.n).fill(k) as number[]);

/** music beat per line */
const BEAT: Record<number, string> = {0: 'groove', 1: 'drop', 2: 'build', 3: 'question', 4: 'groove', 5: 'stats', 6: 'groove', 7: 'action', 8: 'stats', 9: 'tension', 10: 'action', 11: 'drop', 12: 'tension', 13: 'calm', 14: 'drop', 15: 'build', 16: 'groove', 17: 'build', 18: 'triumph', 19: 'groove', 20: 'tension', 21: 'triumph', 22: 'calm', 23: 'tension', 24: 'tension', 25: 'action', 26: 'drop', 27: 'build', 28: 'action', 29: 'drop', 30: 'calm', 31: 'triumph', 32: 'question', 33: 'groove', 34: 'stats', 35: 'drop', 36: 'tension', 37: 'build', 38: 'intro', 39: 'tension', 40: 'action', 41: 'triumph', 42: 'build', 43: 'drop', 44: 'triumph', 45: 'groove', 46: 'groove', 47: 'groove', 48: 'triumph', 49: 'calm', 50: 'calm', 51: 'calm', 52: 'calm', 53: 'groove'};
/** cues at absolute seconds: [second, id, gain, dur?] */
const rub = (t: number): [number, string, number][] => [[t, 'paper', -4], [t + 0.15, 'whoosh', -9], [t + 0.3, 'paper', -6]];
const trophies = [w(42, 'World') - 0.1, w(42, 'Cups') - 0.1, w(42, 'Euro') - 0.1, w(42, 'Champions') - 0.1, w(42, 'golden') - 0.15, w(42, 'balls') - 0.05];
const CUES: [number, string, number, number?][] = [
	[0.05, 'room_tone', -10, 5], [w(0, 'belonged') - 0.3, 'tunnel_steps', -10, 1.4], [w(1, 'delete'), 'impact', -4], ...rub(w(1, 'delete')), [w(1, 'delete') + 0.6, 'impact', -5], [w(1, 'gone') - 0.1, 'stamp', -6],
	[w(2, 'Neymar') + 0.28, 'stamp', -5], [w(2, 'Xavi') + 0.28, 'stamp', -5], [w(2, 'Mbappé') + 0.28, 'stamp', -5], [L(3) + 0.1, 'whoosh', -8], [L(3) + 0.3, 'tick', -10], [L(3) + 0.5, 'tick', -10], [L(3) + 0.7, 'tick', -10],
	[L(4) + 0.55, 'kick', -2], [L(4) + 0.86, 'net', -3], [L(4) + 0.9, 'crowd_swell', -8], ...rub(w(4, 'erasing') - 0.05), [w(4, 'erasing') + 0.9, 'tile_flip', -6], [w(5, 'call') + 0.02, 'stamp', -2],
	...[0, 1, 2, 3].map((i) => [w(6, 'Xavi') + i * ((L(7) - 0.5 - w(6, 'Xavi')) / 4), 'stamp', -9] as [number, string, number]), [w(6, 'Fernando') - 0.1, 'stamp', -7], ...new Array(8).fill(0).map((_, i) => [L(7) + i * 0.27, 'whoosh', -10] as [number, string, number]), [L(8), 'whoosh', -6], [w(8, 'Thirteen'), 'stamp', -7], [w(8, 'ten'), 'stamp', -7], [w(8, 'two'), 'impact', -6], [w(9, 'matches') - 0.15, 'crowd_swell', -5], [w(9, 'hurts'), 'crowd_despair', -7],
	[L(10), 'crowd_bed', -9, 6.6], [L(10) + 1.6, 'boots_run', -10, 3], [L(10) + 5.2, 'kick', -1], [L(10) + 5.6, 'net', -3], [L(10) + 5.65, 'crowd_swell', -6], ...rub(L(11) + 0.05), [L(11) + 1.05, 'tile_flip', -5], [L(12) + 0.15, 'stamp', -8], [w(12, 'Away') - 0.1, 'riser', -12], [w(12, 'Madrid') - 0.2, 'stamp', -4], [w(12, 'Madrid') - 0.1, 'crowd_despair', -8], [w(13, 'miss') - 0.2, 'whoosh', -7], [w(14, 'golden') - 0.1, 'whoosh', -6], [L(14), 'crowd_bed', -13, 3.4], [L(15) - 0.6, 'whoosh', -7], [L(15) - 0.05, 'impact', -8],
	...new Array(6).fill(0).map((_, i) => [w(15, 'fifty') - 0.9 + i * 0.2, 'tick', -8] as [number, string, number]), ...new Array(6).fill(0).map((_, i) => [w(15, 'Ronaldo') - 0.1 + i * 0.2, 'tick', -8] as [number, string, number]), [L(16), 'impact', -3], [L(16) + 0.45, 'impact', -7], [w(16, 'twenty-four'), 'stamp', -5], ...[w(17, 'Cup') - 0.1, w(17, 'Euros') - 0.25, w(17, 'Euros') + 0.05, w(17, 'balls') - 0.3, w(17, 'balls')].map((t) => [t, 'stamp', -7] as [number, string, number]), [L(18) + 0.2, 'impact', -5], [L(18) + 0.2, 'crowd_swell', -9],
	[L(19), 'stamp', -7], [L(20) + 0.9, 'kick', -2], [L(20) + 2.1, 'kick', -2], [L(20) + 1.1, 'crowd_swell', -7], ...rub(w(20, 'Messis')), [w(20, 'away', 2) - 0.1, 'stamp', -4], [L(21) + 0.66, 'kick', -2], [L(21) + 0.92, 'net', -3], [L(21) + 0.96, 'crowd_swell', -4], [w(22, 'Champions') + 0.15, 'stamp', -7], [w(22, 'World') + 0.15, 'stamp', -7], [L(23), 'whoosh', -12], [w(23, 'man') - 0.2, 'tunnel_steps', -7, 1.2],
	[L(24), 'crowd_bed', -11, 5], [w(24, 'Madrid') - 0.3, 'stamp', -7], ...['one', 'Two', 'Three'].flatMap((q) => [[w(25, q) - 0.08, 'kick', -1], [w(25, q) + 0.1, 'net', -4], [w(25, q) + 0.1, 'crowd_swell', -6]] as [number, string, number][]), ...rub(L(26)), [w(26, 'out') - 0.1, 'stamp', -2], [w(26, 'out'), 'crowd_despair', -8], [w(27, 'call') - 0.4, 'whoosh', -7], [w(27, 'call') + 0.05, 'stamp', -3], [w(27, 'lifts'), 'crowd_swell', -9],
	[L(28), 'crowd_bed', -11, 6], [w(28, 'saves') - 0.15, 'kick', -2], [w(28, 'saves') + 0.05, 'net', -4], [w(28, 'Twice') - 0.15, 'header', -1], [w(28, 'Twice') + 0.05, 'net', -4], [w(28, 'Twice') + 0.05, 'crowd_swell', -5], ...rub(L(29) + 0.05), [w(29, 'third') - 0.15, 'stamp', -7], [w(29, 'got') - 0.1, 'impact', -5], [w(29, 'got'), 'whoosh', -5], [L(30) - 0.2, 'stamp', -10], [L(30) + 0.45, 'stamp', -10], [w(31, 'world') - 0.2, 'riser', -10], [w(31, 'world') + 0.1, 'crowd_swell', -5], [w(31, 'world') + 0.15, 'stamp', -4], [w(31, 'ball'), 'impact', -4], [L(32), 'heartbeat', -6, 1.6],
	[L(33) + 0.85, 'stamp', -8], [L(33) + 1.2, 'stamp', -8], ...new Array(5).fill(0).map((_, i) => [w(34, 'Bayern') + 0.2 + i * 0.34, 'kick', -4] as [number, string, number]), ...new Array(3).fill(0).map((_, i) => [w(34, 'Against', 2) + 0.43 + i * 0.42, 'kick', -4] as [number, string, number]), [w(34, 'Bayern') + 0.4, 'crowd_swell', -7], [w(34, 'Against', 2) + 0.6, 'crowd_swell', -7], ...rub(w(35, 'him') - 0.35), [w(35, 'quarter-finals') - 0.2, 'stamp', -8], [w(35, 'Three') + 0.35, 'impact', -8], [w(35, 'running') + 0.2, 'impact', -7], [w(36, 'loses'), 'whoosh', -6], [L(37), 'crowd_bed', -10, 4], [w(37, 'scored') - 0.05, 'kick', -1], [w(37, 'scored') + 0.25, 'net', -3], [w(37, 'scored') + 0.25, 'crowd_swell', -5], [w(37, 'giving') + 0.1, 'whoosh', -7], [w(37, 'giving') + 0.6, 'stamp', -3],
	[w(38, 'Qatar') - 0.1, 'impact', -6], ...rub(L(39) + 0.2), [w(39, 'ninety') - 0.2, 'stamp', -6], ...rub(w(40, 'Dutch') + 0.1), [w(40, 'Dutch') + 0.65, 'crowd_despair', -8], ...new Array(9).fill(0).map((_, i) => [w(40, 'home') - 1.1 + i * 0.07, 'tile_flip', -9] as [number, string, number]), [w(41, 'call') - 0.05, 'stamp', -3], [w(41, 'win') - 0.05, 'crowd_swell', -3], [w(41, 'win') - 0.05, 'impact', -7],
	...trophies.map((t) => [t + 0.12, 'stamp', -5] as [number, string, number]), [L(43), 'heartbeat', -5, 2.2], [L(43) + 0.8, 'riser', -7], [L(44), 'impact', -1], [L(44), 'crowd_swell', -2], [L(45), 'whoosh', -9], [w(45, 'no') - 0.1, 'stamp', -7], [L(46) + 0.3, 'shutter', -5], [L(46) + 1.1, 'shutter', -6], [w(46, 'Messi'), 'shutter', -6], [w(46, 'Yes') + 0.1, 'shutter', -5], [w(46, 'Yes'), 'stamp', -8], [L(47), 'whoosh', -9], [w(47, 'ignorance') - 0.1, 'stamp', -5], [w(48, 'chairs') - 0.1, 'whoosh', -12],
	[L(49), 'room_tone', -8, 8], ...new Array(6).fill(0).map((_, i) => [L(51) + 0.2 + i * 0.22, 'paper', -4] as [number, string, number]), [w(52, 'never'), 'whoosh', -14], [L(53) + 0.05, 'stamp', -8], [L(53) + 0.4, 'tick', -10], [L(53) + 0.6, 'tick', -10], [L(53) + 0.8, 'tick', -10],
];

let f = 0;
export const goat: Episode = {
	id: 'Goat', title: 'What If Messi AND Ronaldo Never Existed?', format: 'horizontal',
	audio: {voice: 'vo/Goat.mp3', music: 'music/Goat.mp3', musicVolume: 0.5, duckDb: -7},
	words: vo.words.map((x) => ({...x, w: x.w.replace(/ć/g, 'c')})) as Episode['words'],
	chapters: vo.chapters.map((c, k) => ({id: c.id, start: Math.round(c.start * 30) / 30, key: [0, 0, 2, -2, 0, 3, 0, -3, 2, 0, 0][k], bpm: [0, 0, 4, 0, 4, 2, 6, 0, 4, 0, -10][k], db: [0, -1, 0, 0, 0, 0, 1, 0, 1, 1, -1][k], ...(k === 10 ? {style: 'piano' as const} : {})})),
	shots: vo.durs.map((_, i) => {
		const a = f / 30;
		const end = Math.round(lineStart(vo, i + 1) * 30);
		const b = end / 30;
		const cues = CUES.filter(([t]) => t >= a && t < b).map(([t, id, gain, dur]) => ({t: t - a, id, gain, ...(dur ? {dur} : {})}));
		const s = {dur: (end - f) / 30, set: {type: 'bokeh'}, grade: 'none', transition: 'cut', scene: SC[chapterOf[i]], sceneAt: a, say: vo.lines[i], beat: BEAT[i], cues} as unknown as Shot;
		f = end;
		return s;
	}),
};
/** the same film without pictures: fast way to export the finished sound mix */
export const goatAudio: Episode = {...goat, id: 'GoatAudio', shots: goat.shots.map((s) => ({...s, scene: undefined, say: undefined, set: {type: 'bokeh'}, transition: 'cut'}) as Shot)};
