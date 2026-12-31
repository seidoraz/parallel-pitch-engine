/** Week 54 (31 Dec 2026 - 5 Jan 2027): six Shorts, six formats. Lesson of week 53: the superstar premise must be readable in one second, the ending is a punchline. */
import type {Episode} from '../engine/types';
import {type Vo} from '../scenes/clock';
import {clockOf, sceneEp} from './shorts-week53';
import VO_G from './vo/GoalThousand.json';
import VO_N from './vo/NoPenalties.json';
import VO_Y from './vo/YamalMorocco.json';
import VO_T from './vo/TallMessi.json';
import VO_H from './vo/HaalandEngland.json';
import VO_K from './vo/RonaldoKeeper.json';

const G = VO_G as unknown as Vo;
const g = clockOf(G);
export const goalThousand = sceneEp('GoalThousand', 'What if Ronaldo scores goal 1,000 against Messi?', 'goal1000', G, [
	{beat: 'hook', cues: [{t: 0.02, id: 'crowd_swell', gain: -6}, g(0, '1000', 'tile_flip', -4), g(0, '1000', 'impact', -4, 1, 0.2), g(0, 'against', 'whoosh', -4, 1, -0.1), g(0, 'Messi', 'stamp', -5)]},
	{beat: 'build', cues: [{t: 0, id: 'whoosh', gain: -9}, {t: 0.3, id: 'stamp', gain: -14}, {t: 0.65, id: 'stamp', gain: -13}, {t: 1.0, id: 'stamp', gain: -12}, g(1, '992', 'stamp', -7), g(1, 'Nobody', 'whoosh', -8), g(1, 'reached', 'stamp', -8)]},
	{beat: 'tension', cues: [{t: 0, id: 'crowd_chant', gain: -10, dur: 3.2}, g(2, 'Inter', 'whoosh', -9), g(2, '999', 'tile_flip', -3), g(2, '999', 'impact', -7, 1, 0.1)]},
	{beat: 'tension', cues: [{t: 0, id: 'impact', gain: -6}, g(3, 'Free', 'whistle_short', -9), {t: 0.2, id: 'heartbeat', gain: -7, dur: 1.2}]},
	{beat: 'tension', cues: [{t: 0, id: 'whoosh', gain: -10}, g(4, 'Paris', 'shutter', -4, 1, -0.1)]},
	{beat: 'action', cues: [g(5, 'hits', 'kick', -1, 1, 0.1), g(5, 'hits', 'whoosh', -7, 1, 0.15), g(5, 'wide', 'glitch', -11)]},
	{beat: 'action', cues: [g(6, 'clips', 'header', 0, 1, 0.1), g(6, 'clips', 'impact', -5, 1, 0.12), g(6, 'in', 'net', -1, 2, -0.05), g(6, 'in', 'crowd_swell', -2, 2)]},
	{beat: 'triumph', cues: [{t: 0, id: 'tile_flip', gain: -4}, {t: 0.05, id: 'impact', gain: -4}, {t: 0, id: 'crowd_swell', gain: -3}]},
	{beat: 'calm', cues: [{t: 0, id: 'whistle_short', gain: -7}, g(8, 'Own', 'paper', -5), g(8, 'Messi', 'stamp', -1, 4, 0.1), g(8, 'Messi', 'crowd_despair', -8, 4, 0.15)]},
	{beat: 'drop', cues: [g(9, 'Still', 'tile_flip', -2), g(9, 'Still', 'impact', -3, 1, 0.18), g(9, '999', 'crowd_despair', -7)]},
]);

const N = VO_N as unknown as Vo;
const n = clockOf(N);
export const noPenalties = sceneEp('NoPenalties', 'What if penalties never existed?', 'nopens', N, [
	{beat: 'hook', cues: [{t: 0, id: 'boots_run', gain: -7, dur: 1.2}, n(0, 'never', 'paper', -2, 1, -0.05), n(0, 'never', 'whoosh', -6, 1, 0.5), n(0, 'never', 'impact', -3, 1, 1.0)]},
	{beat: 'build', cues: [{t: 0, id: 'whoosh', gain: -9}, n(1, '186', 'crowd_despair', -9), n(1, '186', 'impact', -3, 1, 0.45), n(1, '186', 'kick', -8, 1, 0.1), n(1, '186', 'kick', -9, 1, 0.25)]},
	{beat: 'build', cues: [n(2, 'fewer', 'impact', -9, 1, 0.2), n(2, 'suddenly', 'riser', -11)]},
	{beat: 'triumph', cues: [n(3, 'more', 'stamp', -2, 1, -0.1), n(3, 'more', 'crowd_swell', -5)]},
	{beat: 'tension', cues: [{t: 0, id: 'crowd_bed', gain: -9, dur: 5}, ...[0.35, 0.48, 0.61, 0.74, 0.87, 1.0].map((t) => ({t, id: 'tile_flip' as const, gain: -11})), ...[0.12, 0.54, 0.96].map((d) => n(4, 'Erase', 'paper', -2, 1, d)), n(4, 'Argentina', 'crowd_swell', -3), n(4, 'Two', 'stamp', -7)]},
	{beat: 'calm', cues: [{t: 0, id: 'whoosh', gain: -9}, {t: 0.3, id: 'tick', gain: -8}, {t: 1.0, id: 'tick', gain: -8}, {t: 1.7, id: 'tick', gain: -8}]},
	{beat: 'calm', cues: [{t: 0, id: 'glitch', gain: -8}, {t: 0.05, id: 'room_tone', gain: -9, dur: 1.1}]},
	{beat: 'groove', cues: [{t: 0, id: 'crowd_swell', gain: -5}, n(7, 'never', 'stamp', -8, 2)]},
	{beat: 'drop', cues: [n(8, 'new', 'header', -1), n(8, 'new', 'net', -2, 1, 0.33), n(8, 'new', 'crowd_despair', -3, 1, 0.35)]},
	{beat: 'question', cues: [{t: 0, id: 'whoosh', gain: -9}, n(9, 'GOAT', 'stamp', -3)]},
]);

const Y = VO_Y as unknown as Vo;
const y = clockOf(Y);
export const yamalMorocco = sceneEp('YamalMorocco', 'What if Lamine Yamal played for Morocco?', 'yamalma', Y, [
	{beat: 'hook', cues: [{t: 0.02, id: 'stamp', gain: -8}, y(0, 'Morocco', 'whoosh', -3, 1, -0.12), y(0, 'Morocco', 'impact', -4, 1, 0.1), y(0, 'Morocco', 'crowd_swell', -8, 1, 0.1)]},
	{beat: 'groove', cues: [{t: 0, id: 'whoosh', gain: -9}, {t: 0.2, id: 'paper', gain: -9}, y(1, 'no', 'stamp', -2)]},
	{beat: 'question', cues: [{t: 0, id: 'glitch', gain: -8}, y(2, 'yes', 'impact', -4), y(2, 'yes', 'crowd_swell', -6)]},
	{beat: 'tension', cues: [{t: 0, id: 'crowd_chant', gain: -9, dur: 3.6}, y(3, 'Last-minute', 'whistle_short', -7), y(3, 'penalty', 'heartbeat', -7, 1, -0.2)]},
	{beat: 'review', cues: [{t: 0, id: 'glitch', gain: -7}, y(4, 'chipped', 'kick', -6, 1, 0.05), y(4, 'straight', 'crowd_despair', -4, 1, 0.1)]},
	{beat: 'action', cues: [{t: 0, id: 'heartbeat', gain: -7, dur: 1.2}, y(5, 'smashes', 'kick', 0, 1, -0.05), y(5, 'smashes', 'whoosh', -5, 1, 0), y(5, 'smashes', 'net', -1, 1, 0.25), y(5, 'smashes', 'crowd_swell', -3, 1, 0.25)]},
	{beat: 'triumph', cues: [{t: 0.32, id: 'impact', gain: -5}, {t: 0.3, id: 'crowd_swell', gain: -5}]},
	{beat: 'tension', cues: [{t: 0, id: 'whoosh', gain: -8}, y(7, 'against', 'whoosh', -10), y(7, 'But', 'glitch', -8)]},
	{beat: 'triumph', cues: [{t: 0.1, id: 'crowd_swell', gain: -3}, y(8, 'again', 'stamp', -3)]},
	{beat: 'drop', cues: [{t: 0, id: 'shutter', gain: -3}, y(9, 'just', 'whoosh', -6, 1, -0.1), y(9, 'World', 'stamp', -7, 2)]},
]);

const M = VO_T as unknown as Vo;
const m = clockOf(M);
export const tallMessi = sceneEp('TallMessi', 'What if Messi was as tall as Ronaldo?', 'tallmessi', M, [
	{beat: 'hook', cues: [{t: 0.02, id: 'tick', gain: -8}, m(0, 'tall', 'whoosh', -3), m(0, 'tall', 'impact', -6, 1, 0.12)]},
	{beat: 'calm', cues: [{t: 0, id: 'whoosh', gain: -10}, m(1, 'growth', 'paper', -4, 1, -0.1), m(1, 'wouldnt', 'stamp', -3), m(1, 'Barcelona', 'whoosh', -7, 1, -0.2), m(1, 'would', 'stamp', -7)]},
	{beat: 'calm', cues: [{t: 0, id: 'paper', gain: -5}, {t: 0.3, id: 'paper', gain: -11}, {t: 0.8, id: 'paper', gain: -11}, m(2, 'thirteen', 'stamp', -5)]},
	{beat: 'question', cues: [{t: 0, id: 'glitch', gain: -8}, {t: 0.45, id: 'riser', gain: -11}, m(3, 'never', 'paper', -3)]},
	{beat: 'groove', cues: [{t: 0, id: 'whoosh', gain: -10}, m(4, 'look', 'riser', -11, 1, -0.2)]},
	{beat: 'drop', cues: [m(5, 'defence', 'impact', -1, 1, 0.05), m(5, 'defence', 'stamp', -3, 1, 0.05)]},
	{beat: 'drop', cues: [{t: 0.05, id: 'stamp', gain: -7}, m(6, 'Barça', 'stamp', -6, 1, -0.1), m(6, 'Eight', 'whoosh', -8), ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => m(6, 'gone', 'tile_flip', -6, 1, k * 0.07)), m(6, 'gone', 'crowd_despair', -8)]},
	{beat: 'groove', cues: [m(7, 'headers', 'header', -1, 1, 0.1), m(7, 'All', 'header', -2, 1, 0.15), m(7, 'day', 'header', -2, 1, 0.2), m(7, 'Headers', 'header', -1, 2, 0.15)]},
	{beat: 'build', cues: [{t: 0, id: 'crowd_swell', gain: -8}, {t: 0.6, id: 'riser', gain: -9}]},
	{beat: 'triumph', cues: [{t: 0, id: 'whoosh', gain: -6}, m(9, 'short', 'impact', -3), m(9, 'short', 'crowd_swell', -6)]},
]);

const H = VO_H as unknown as Vo;
const h = clockOf(H);
export const haalandEngland = sceneEp('HaalandEngland', 'What if Haaland played for England?', 'haalandeng', H, [
	{beat: 'hook', cues: [{t: 0.02, id: 'paper', gain: -5}, h(0, 'England', 'paper', -4, 1, -0.3), h(0, 'England', 'stamp', 0)]},
	{beat: 'groove', cues: [{t: 0, id: 'paper', gain: -5}, h(1, 'Leeds', 'stamp', -1)]},
	{beat: 'tension', cues: [{t: 0, id: 'crowd_chant', gain: -9, dur: 4.4}, h(2, 'Semi-final', 'whoosh', -9, 1, -0.3), h(2, 'five', 'stamp', -7)]},
	{beat: 'review', cues: [{t: 0, id: 'glitch', gain: -7}, h(3, 'twice', 'net', -4, 1, -0.35), h(3, 'twice', 'crowd_swell', -6, 1, -0.3), h(3, 'twice', 'net', -3, 1, 0.27), h(3, 'twice', 'impact', -6, 1, 0.27)]},
	{beat: 'build', cues: [{t: 0, id: 'glitch', gain: -5}, {t: 0.2, id: 'var_beep', gain: -8}, {t: 0.6, id: 'var_beep', gain: -8}, h(4, 'robot', 'impact', -2), h(4, 'robot', 'riser', -9)]},
	{beat: 'action', cues: [h(5, 'finds', 'kick', -3, 1, 0.1), h(5, 'Haaland', 'whoosh', -8), h(5, 'Haaland', 'kick', 0, 1, 0.42), h(5, 'Haaland', 'net', -1, 1, 0.76), h(5, 'nil', 'crowd_swell', -3, 1, -0.3)]},
	{beat: 'tension', cues: [{t: 0.3, id: 'whoosh', gain: -8}, h(6, 'Extra', 'heartbeat', -7)]},
	{beat: 'action', cues: [{t: 0.1, id: 'whoosh', gain: -8}, h(7, 'giant', 'riser', -7, 1, -0.2), h(7, 'head', 'header', 0, 1, 0.1), h(7, 'head', 'impact', -2, 1, 0.1), h(7, 'head', 'net', -1, 1, 0.75)]},
	{beat: 'triumph', cues: [{t: 0, id: 'crowd_swell', gain: -2}, h(8, 'sixty', 'stamp', -5)]},
	{beat: 'calm', cues: [{t: 0, id: 'glitch', gain: -8}, {t: 0, id: 'room_tone', gain: -6, dur: 1.7}]},
	{beat: 'triumph', cues: [{t: 0, id: 'whoosh', gain: -9}, h(10, 'Leeds', 'stamp', -1), h(10, 'Leeds', 'crowd_swell', -7)]},
]);

const K = VO_K as unknown as Vo;
const k = clockOf(K);
export const ronaldoKeeper = sceneEp('RonaldoKeeper', 'What if Ronaldo was a goalkeeper?', 'ronaldogk', K, [
	{beat: 'hook', cues: [{t: 0.02, id: 'kick', gain: -5}, {t: 0.34, id: 'impact', gain: -2}, {t: 0.36, id: 'crowd_swell', gain: -5}, k(0, 'goalkeeper', 'stamp', -6)]},
	{beat: 'build', cues: [{t: 0.6, id: 'whoosh', gain: -6}, {t: 1.2, id: 'header', gain: -3}, k(1, '256', 'stamp', -7), k(1, '256', 'whoosh', -10, 1, 0.6), k(1, 'crossbar', 'paper', -11, 1, -0.4), k(1, '244', 'stamp', -6)]},
	{beat: 'groove', cues: [{t: 0, id: 'kick', gain: -7}, {t: 0.62, id: 'impact', gain: -5}]},
	{beat: 'groove', cues: [{t: 0.05, id: 'kick', gain: -5}, {t: 0.62, id: 'impact', gain: -4}, k(3, 'Siuuu', 'impact', -4, 1, 0.05), k(3, 'Siuuu', 'crowd_swell', -6)]},
	{beat: 'groove', cues: [{t: 0.05, id: 'whoosh', gain: -8}, k(4, 'cross', 'impact', -6, 1, 0.05), k(4, 'Siuuu', 'impact', -3, 2, 0.05), k(4, 'Siuuu', 'crowd_swell', -4, 2)]},
	{beat: 'groove', cues: [k(5, 'goal', 'kick', -1, 1, 0.08), k(5, 'Siuuu', 'impact', -1, 3, 0.05), k(5, 'Siuuu', 'crowd_swell', -2, 3)]},
	{beat: 'tension', cues: [{t: 0, id: 'whoosh', gain: -8}, k(6, 'Penalty', 'whistle_short', -7), k(6, 'Messi', 'heartbeat', -5)]},
	{beat: 'action', cues: [{t: 0.12, id: 'kick', gain: -1}, {t: 0.44, id: 'impact', gain: -2}, {t: 0.46, id: 'crowd_swell', gain: -4}, k(7, 'And', 'boots_run', -5)]},
	{beat: 'action', cues: [{t: 0.12, id: 'kick', gain: 0}, {t: 0.38, id: 'net', gain: -1}, {t: 0.38, id: 'crowd_swell', gain: -2}]},
	{beat: 'triumph', cues: [{t: 0.05, id: 'tile_flip', gain: -4}, {t: 0.4, id: 'tile_flip', gain: -6}, k(9, 'Two', 'tile_flip', -3), k(9, 'greatest', 'impact', -4), k(9, 'greatest', 'crowd_swell', -6)]},
	{beat: 'drop', cues: [{t: 0, id: 'riser', gain: -8}, k(10, 'Still', 'whoosh', -5), k(10, 'Messi', 'stamp', -1, 2), k(10, 'Messi', 'crowd_swell', -5, 2)]},
]);

export const SHORTS_W54: Episode[] = [goalThousand, noPenalties, yamalMorocco, tallMessi, haalandEngland, ronaldoKeeper];
