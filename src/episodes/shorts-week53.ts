/** Week 53 (23-29 Dec 2026): seven Shorts, seven different formats, each a director scene (src/scenes). */
import type {Episode, Shot} from '../engine/types';
import {lineStart, wordClock, type Vo} from '../scenes/clock';
import VO_FERGIE from './vo/FergieStays.json';
import VO_SWAP from './vo/SwapCountries.json';
import VO_TRUCE from './vo/TruceMatch.json';
import VO_OFF from './vo/NoOffside.json';
import VO_ANF from './vo/AnfieldCorner.json';
import VO_SHF from './vo/MaradonaSheffield.json';
import VO_EUR from './vo/RonaldoEuro2016.json';

type ShotX = Partial<Shot>;
/** one continuous director scene, cut into per-line shots only for captions, music beats and cues */
export const sceneEp = (id: string, title: string, scene: string, vo: Vo, per: ShotX[]): Episode => {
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

/** cue at an absolute second of the voice-over: per-line cue lists stay relative to their shot */
export const clockOf = (vo: Vo) => {
	const at = wordClock(vo);
	const q = (i: number, w: string, id: string, gain: number, n = 1, d = 0) => ({t: Math.max(0, at(w, n) + d - lineStart(vo, i)), id: id as 'impact', gain});
	return q;
};

const S = VO_SWAP as unknown as Vo;
const sq = clockOf(S);
export const swapCountries = sceneEp('SwapCountries', 'What if Messi and Ronaldo swapped countries?', 'swap', S, [
	{beat: 'hook', cues: [sq(0, 'them', 'whoosh', -6), sq(0, 'them', 'impact', -6, 1, 0.25)]},
	{beat: 'hook', cues: [sq(1, 'Portuguese', 'stamp', -9), sq(1, 'Argentine', 'stamp', -9)]},
	{beat: 'groove', cues: [{t: 0, id: 'whoosh', gain: -9}, {t: 0.5, id: 'header', gain: -8}, {t: 1.3, id: 'header', gain: -8}, {t: 2.1, id: 'header', gain: -8}]},
	{beat: 'groove', cues: [{t: 0, id: 'whoosh', gain: -9}, {t: 0.7, id: 'boots_run', gain: -8, dur: 2.2}]},
	{beat: 'build', cues: [{t: 0, id: 'whoosh', gain: -9}, {t: 0.1, id: 'crowd_swell', gain: -11}, sq(4, 'Different', 'stamp', -9)]},
	{beat: 'triumph', cues: [{t: 0, id: 'whoosh', gain: -9}, sq(5, 'lifts', 'crowd_swell', -5), sq(5, 'lifts', 'impact', -8)]},
	{beat: 'tension', cues: [{t: 0, id: 'whoosh', gain: -9}, {t: 0.6, id: 'heartbeat', gain: -8, dur: 2}]},
	{beat: 'tension', cues: [sq(7, 'from', 'whistle_short', -10), sq(7, 'spot', 'kick', -2, 1, 0.1), sq(7, 'spot', 'net', -3, 1, 0.45)]},
	{beat: 'drop', cues: [{t: 0.1, id: 'crowd_swell', gain: -3}]},
	{beat: 'question', cues: [{t: 0, id: 'whoosh', gain: -9}, sq(9, 'greatest', 'stamp', -8)]},
]);

const Tr = VO_TRUCE as unknown as Vo;
const tq = clockOf(Tr);
export const truceMatch = sceneEp('TruceMatch', 'What if the 1914 Christmas truce match never ended?', 'truce', Tr, [
	{beat: 'calm', cues: [0.15, 0.55, 0.95, 1.5, 1.95].map((t) => ({t, id: 'impact' as const, gain: -20}))},
	{beat: 'calm'},
	{beat: 'calm', cues: [tq(2, 'throws', 'whoosh', -14), tq(2, 'land', 'kick', -10, 1, 0.1)]},
	{beat: 'calm', cues: [{t: 0.3, id: 'kick', gain: -11}, {t: 1.5, id: 'kick', gain: -12}]},
	{beat: 'calm', cues: [tq(4, 'went', 'boots_run', -20)]},
	{beat: 'calm'},
	{beat: 'calm', cues: [tq(6, 'kept', 'kick', -9)]},
	{beat: 'review', cues: [{t: 0.6, id: 'crowd_swell', gain: -17}, {t: 1.2, id: 'kick', gain: -13}, {t: 2.2, id: 'kick', gain: -14}, {t: 3.1, id: 'kick', gain: -15}]},
	{beat: 'calm'},
	{beat: 'calm'},
]);

const Of = VO_OFF as unknown as Vo;
const oq = clockOf(Of);
export const noOffside = sceneEp('NoOffside', 'What if football had no offside?', 'nooffside', Of, [
	{beat: 'groove', cues: [{t: 0.05, id: 'whistle_short', gain: -9}, oq(0, 'no', 'impact', -5)]},
	{beat: 'groove', cues: [{t: 0, id: 'whistle_short', gain: -10}, oq(1, 'moves', 'boots_run', -12)]},
	{beat: 'groove', cues: [oq(2, 'chair', 'stamp', -3, 1, -0.08)]},
	{beat: 'groove', cues: [oq(3, 'defender', 'boots_run', -9), oq(3, 'defender', 'stamp', -5, 1, 0.45)]},
	{beat: 'build', cues: [{t: 0.05, id: 'crowd_swell', gain: -5}, {t: 0.2, id: 'whoosh', gain: -8}, {t: 0.5, id: 'whoosh', gain: -8}, {t: 0.8, id: 'whoosh', gain: -8}]},
	{beat: 'review', cues: [{t: 0, id: 'room_tone', gain: -8}, oq(5, 'For', 'stamp', -6)]},
	{beat: 'action', cues: [0.05, 0.93, 1.81, 2.69].flatMap((t) => [{t, id: 'kick' as const, gain: -4}, {t: t + 0.05, id: 'whoosh' as const, gain: -10}])},
	{beat: 'drop', cues: [{t: 0.1, id: 'tile_flip', gain: -8}, {t: 0.3, id: 'tile_flip', gain: -8}, {t: 0.5, id: 'tile_flip', gain: -8}, oq(7, 'thirty-one', 'impact', -7, 1, 0.15), oq(7, 'twenty-nine', 'impact', -7, 1, 0.15)]},
	{beat: 'calm'},
	{beat: 'groove', cues: [oq(9, 'Finally', 'crowd_swell', -12)]},
	{beat: 'question', cues: [{t: 0.15, id: 'stamp', gain: -9}, {t: 0.35, id: 'stamp', gain: -9}]},
]);

const An = VO_ANF as unknown as Vo;
const aq = clockOf(An);
export const anfieldCorner = sceneEp('AnfieldCorner', 'What if Barcelona saw the corner coming?', 'anfield', An, [
	{beat: 'tension', cues: [{t: 0, id: 'crowd_chant', gain: -11, dur: 3.6}, {t: 0.05, id: 'stamp', gain: -9}]},
	{beat: 'tension', cues: [{t: 0, id: 'crowd_bed', gain: -8, dur: 1.9}]},
	{beat: 'calm', cues: [{t: 0, id: 'impact', gain: -5}, {t: 0.2, id: 'whoosh', gain: -9}, {t: 0.4, id: 'room_tone', gain: -10, dur: 1.7}]},
	{beat: 'calm', cues: [0, 0.11, 0.22, 0.33, 0.44, 0.55].map((d) => aq(3, 'watching', 'tile_flip', -11, 1, -0.5 + d))},
	{beat: 'action', cues: [{t: 0, id: 'crowd_bed', gain: -8, dur: 3}, aq(4, 'Whips', 'kick', -2, 1, 0.1), aq(4, 'Whips', 'whoosh', -9, 1, 0.2)]},
	{beat: 'action', cues: [{t: 0, id: 'heartbeat', gain: -8, dur: 1.4}, aq(5, 'Liverpool', 'kick', -2, 1, -0.12), aq(5, 'Liverpool', 'net', -2, 1, 0.28), aq(5, 'Liverpool', 'crowd_swell', -3, 1, 0.3)]},
	{beat: 'tension', cues: [{t: 0, id: 'glitch', gain: -7}, aq(6, 'looks', 'riser', -11)]},
	{beat: 'action', cues: [aq(7, 'clears', 'header', -1), aq(7, 'clears', 'crowd_despair', -9, 1, 0.1)]},
	{beat: 'action', cues: [aq(8, 'Messi', 'boots_run', -8, 1, 0.1)]},
	{beat: 'triumph', cues: [aq(9, 'Barcelona', 'kick', -2, 2, 0.15), aq(9, 'Barcelona', 'net', -2, 2, 0.6), aq(9, 'Barcelona', 'crowd_despair', -6, 2, 0.7)]},
	{beat: 'question', cues: [{t: 0, id: 'whoosh', gain: -9}, aq(10, 'One', 'impact', -9)]},
]);

const Sh = VO_SHF as unknown as Vo;
const hq = clockOf(Sh);
export const maradonaSheffield = sceneEp('MaradonaSheffield', 'Maradona nearly signed for Sheffield United', 'sheffield', Sh, [
	{beat: 'hook', cues: [{t: 0.02, id: 'stamp', gain: -6}, hq(0, 'United', 'paper', -8)]},
	{beat: 'groove', cues: [{t: 0.1, id: 'paper', gain: -5}]},
	{beat: 'groove', cues: [{t: 0.1, id: 'paper', gain: -5}, hq(2, 'finds', 'paper', -5)]},
	{beat: 'groove', cues: [{t: 0.05, id: 'paper', gain: -5}, hq(3, 'Two', 'stamp', -5)]},
	{beat: 'tension', cues: [{t: 0, id: 'paper', gain: -5}, hq(4, 'no', 'impact', -3, 1, 0.08)]},
	{beat: 'build', cues: [hq(5, 'what', 'paper', -1, 1, 0.1), hq(5, 'what', 'whoosh', -7, 1, 0.3)]},
	{beat: 'action', cues: [{t: 0, id: 'impact', gain: -6}, hq(6, 'Diego', 'crowd_swell', -6)]},
	{beat: 'action', cues: [hq(7, 'one', 'whoosh', -7), hq(7, 'Two', 'whoosh', -7, 2), hq(7, 'Three', 'whoosh', -7), hq(7, 'groundsman', 'impact', -6), hq(7, 'groundsman', 'crowd_swell', -9)]},
	{beat: 'triumph', cues: [hq(8, 'God', 'header', -1, 1, 0.1), hq(8, 'God', 'crowd_swell', -6, 1, 0.3), hq(8, 'made', 'stamp', -2, 1, 0.1)]},
	{beat: 'drop', cues: [{t: 0, id: 'whoosh', gain: -6}, hq(9, 'two', 'stamp', -4, 2)]},
]);

const Eu = VO_EUR as unknown as Vo;
const eq = clockOf(Eu);
export const ronaldoEuro2016 = sceneEp('RonaldoEuro2016', "What if Ronaldo didn't get injured in the Euro 2016 final?", 'domino', Eu, [
	{beat: 'tension', cues: [{t: 0, id: 'crowd_bed', gain: -10, dur: 3}, eq(0, 'goes', 'impact', -4, 1, 0.08), eq(0, 'goes', 'crowd_despair', -10, 1, 0.2)]},
	{beat: 'tension', cues: [{t: 0.05, id: 'whoosh', gain: -11}]},
	{beat: 'build', cues: [...[0, 1, 2, 3].map((k) => eq(2, 'that', 'stamp', -5, 1, 0.2 + k * 0.24)), eq(2, 'trophy', 'crowd_swell', -4), eq(2, 'trophy', 'impact', -7)]},
	{beat: 'question', cues: [{t: 0.05, id: 'glitch', gain: -8}, eq(3, 'stays', 'whoosh', -4, 1, -0.1)]},
	{beat: 'question', cues: [{t: 0.1, id: 'whoosh', gain: -12}]},
	{beat: 'tension', cues: [{t: 0, id: 'crowd_bed', gain: -9, dur: 3}]},
	{beat: 'tension', cues: [{t: 0, id: 'heartbeat', gain: -9, dur: 1.4}, eq(6, 'shoots', 'kick', -1)]},
	{beat: 'drop', cues: [eq(7, 'Over', 'crowd_despair', -4, 1, 0.1)]},
	{beat: 'tension', cues: [{t: 0, id: 'whistle_final', gain: -10}, eq(8, 'France', 'crowd_swell', -9)]},
	{beat: 'triumph', cues: [...[0, 1, 2, 3].map((k) => eq(9, 'best', 'stamp', -5, 1, 0.27 + k * 0.24)), eq(9, 'best', 'crowd_swell', -4, 1, 0.95), eq(9, 'best', 'impact', -7, 1, 0.95)]},
]);

export const SHORTS_W53: Episode[] = [fergieStays, swapCountries, truceMatch, noOffside, anfieldCorner, maradonaSheffield, ronaldoEuro2016];
