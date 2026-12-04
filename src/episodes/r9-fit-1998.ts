import {flyover, goalSequence, question, rivalReaction, statReveal, trophyLift, versus} from '../engine/macros';
import {retime, withLoop} from '../engine/retime';
import type {Episode} from '../engine/types';
import VO from './vo/R9Fit1998.json';

const BRA = ['#ffde00', '#1a9b4b', '#1f3a8a', '#ffde00', '#ffffff'];
const BRA_LOCKER = {type: 'locker' as const, color: '#0d2f6e', shirt: '#ffde00', shirt2: '#1a9b4b'};

/** What if Ronaldo Nazário was fit for the 1998 World Cup final (Stade de France, 12 July 1998). */
export const r9Fit1998: Episode = {
	id: 'R9Fit1998',
	title: "What if Ronaldo was fit for the '98 final?",
	audio: {voice: 'vo/R9Fit1998.mp3', music: 'music/R9Fit1998.mp3', musicVolume: 0.45},
	words: VO.words,
	shots: withLoop(retime(
		[
			// 1 — hook
			flyover({stadium: 'stadedefrance', time: 'night', crowdColors: BRA, style: 'dive', seed: 'r9-98', title: 'WHAT IF...', place: 'PARIS · 1998'}),
			// 2 — the real history: the fit
			{
				dur: 2.4,
				transition: 'whip',
				set: BRA_LOCKER,
				actors: [
					{who: 'r9', kit: 'brazil1998', number: 9, x: 360, y: 1700, turn: 0.35, tag: 'RONALDO', acts: [{t: 0, pose: 'slump', expr: 'dread', look: [0.4, 0.3]}]},
					{who: 'robertocarlos', kit: 'brazil1998', number: 6, x: 770, y: 1690, turn: -0.4, acts: [{t: 0, pose: 'idle', expr: 'worried', look: [-0.8, 0.2]}, {t: 0.9, pose: 'handsOnHead', expr: 'shock'}]},
				],
				camera: [
					{t: 0, frame: 'two', on: ['r9', 'robertocarlos'], zoom: 1.2},
					{t: 2.4, frame: 'two', on: ['r9', 'robertocarlos'], zoom: 1.35},
				],
				ui: [{type: 'stamp', text: '12.07.1998', t: 0.05, dur: 2.3}],
				fx: ['cool', 'drama'],
			},
			// 3 — the twist: he's fine
			{
				dur: 2.0,
				transition: 'zoom',
				set: {type: 'bokeh'},
				actors: [{who: 'r9', kit: 'brazil1998', number: 9, x: 540, acts: [{t: 0, pose: 'breathe', expr: 'worried'}, {t: 0.9, pose: 'fistPump', expr: 'grin'}]}],
				camera: [
					{t: 0, frame: 'cu', on: 'r9'},
					{t: 2.0, frame: 'mcu', on: 'r9', ease: 'out'},
				],
				fx: ['warm', {type: 'flash', t: 0.9, dur: 0.12}],
				speaker: 'r9',
			},
			// 4 — the trio walks out, seen from behind (names + numbers on the backs)
			{
				dur: 3.1,
				transition: 'whip',
				set: {type: 'tunnel'},
				actors: [
					{who: 'rivaldo', kit: 'brazil1998', number: 10, x: 280, y: 1660, turn: 1.64, acts: [{t: 0, pose: 'walk', expr: 'focused'}]},
					{who: 'r9', kit: 'brazil1998', number: 9, x: 540, y: 1720, turn: 1.64, acts: [{t: 0, pose: 'walk', expr: 'determined'}]},
					{who: 'robertocarlos', kit: 'brazil1998', number: 6, x: 800, y: 1660, turn: 1.64, acts: [{t: 0, pose: 'walk', expr: 'smug'}]},
				],
				camera: [
					{t: 0, x: 540, y: 1300, zoom: 1.12},
					{t: 3.1, x: 540, y: 1260, zoom: 1.05, ease: 'out'},
				],
			},
			// 5 — face-off
			versus({left: {who: 'r9', kit: 'brazil1998', number: 9}, right: {who: 'zidane@1998', kit: 'france1998', number: 10}, leftName: 'R9', rightName: 'ZIDANE', color: '#0d2f6e'}),
			// 6–9 — the goal
			...goalSequence({
				scorer: 'r9',
				kit: 'brazil1998',
				number: 9,
				keeper: 'barthez',
				keeperKit: 'gkGreen',
				oppKit: 'france1998',
				stadium: 'stadedefrance',
				time: 'night',
				crowdColors: BRA,
				celebrate: 'airplane',
				runCam: 'lowChase',
				lines: ['', '', '', ''],
			}),
			// 10 — Zidane
			rivalReaction({who: 'zidane@1998', kit: 'france1998', expr: 'sad'}),
			// 11 — trophy
			trophyLift({
				who: 'r9',
				kit: 'brazil1998',
				number: 9,
				mates: [{who: 'rivaldo', number: 10}, {who: 'robertocarlos', number: 6}],
				score: {home: 'BRA', away: 'FRA', hs: 2, as: 1, minute: 'FT', homeColor: '#1a9b4b', awayColor: '#1f3a8a'},
				crowdColors: BRA,
				board: 'PARIS 1998  •  ',
			}),
			// 12 — stats
			statReveal({who: 'r9', kit: 'brazil1998', number: 9, title: 'ALT TIMELINE', color: '#0d2f6e', rows: [['Brazil World Cups', 6], ['Ballon d’Or', 3], ['World Cup goals', 19]]}),
			// 13 — CTA
			question({who: 'r9', kit: 'brazil1998', number: 9}),
		],
		VO.durs,
	).map((s, i) => ({...s, say: VO.lines[i]}))),
};
