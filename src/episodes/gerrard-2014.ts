import {brandSting, flyover, goalSequence, portrait, trophyLift} from '../engine/macros';
import {retime, withLoop} from '../engine/retime';
import type {Episode, Shot} from '../engine/types';
import VO from './vo/Gerrard2014.json';

const LIV = ['#c8102e', '#ffffff', '#c8102e', '#f6eb61', '#c8102e'];
const BUG = (hs: number, as: number, minute = "45'") => ({type: 'bug' as const, home: 'LIV', away: 'CHE', hs, as, minute, event: 'PREMIER LEAGUE 2013/14', homeColor: '#c8102e', awayColor: '#034694', t: 0});
const withBug = (s: Shot, hs: number, as: number, minute?: string): Shot => ({...s, ui: [...(s.ui ?? []), BUG(hs, as, minute)]});
const STAND = {type: 'stadium' as const, time: 'day', crowd: LIV, blur: 6, hype: 0.4};

const baGoal = goalSequence({scorer: 'dembaba', kit: 'chelsea2014', number: 19, keeper: 'keeper', keeperKit: 'gkGreen', oppKit: 'liverpool2014', stadium: 'anfield', time: 'day', crowdColors: LIV, finish: 'shoot', beaten: 'front', runCam: 'lowChase', lines: ['', '', '', '']});
const suarezGoal = goalSequence({scorer: 'suarez', kit: 'liverpool2014', number: 7, keeper: 'keeper', keeperKit: 'gkBlack', oppKit: 'chelsea2014', stadium: 'anfield', time: 'day', crowdColors: LIV, finish: 'shoot', beaten: 'net', mirror: true, celebrate: 'kneeSlide', lines: ['', '', '', '']});

/** What if Gerrard didn't slip vs Chelsea (Anfield, 27 April 2014). */
export const gerrard2014: Episode = {
	id: 'Gerrard2014',
	title: "What if Gerrard didn't slip?",
	audio: {voice: 'vo/Gerrard2014.mp3', music: 'music/Gerrard2014.mp3', musicVolume: 0.45},
	words: VO.words,
	shots: withLoop(
		retime(
			[
				// 1 EVENT
				{...flyover({stadium: 'anfield', time: 'day', crowdColors: LIV, style: 'dive', seed: 'gerrard14', dur: 2.4, teams: {home: 'liverpool2014', away: 'chelsea2014'}}), ui: [BUG(0, 0, "0'"), {type: 'lowerThird' as const, text: 'APRIL 27, 2014', sub: 'LIVERPOOL vs CHELSEA · ANFIELD', t: 0.1, y: 1920 * 0.17}]},
				withBug({...portrait({who: 'gerrard@2014', kit: 'liverpool2014', number: 8, pose: 'confident', expr: 'determined', frame: 'mcu', dur: 2.0, set: STAND}), ui: [{type: 'stamp', text: '1st · 80 PTS', t: 0.2}], transition: 'whip'}, 0, 0),
				// 2 WHAT HAPPENED: the slip
				withBug(
					{
						dur: 1.6,
						transition: 'cut',
						set: {...STAND, blur: 3},
						actors: [
							{who: 'gerrard@2014', kit: 'liverpool2014', number: 8, x: 470, y: 1640, acts: [{t: 0, pose: 'run', expr: 'focused'}, {t: 0.35, pose: 'slide', expr: 'shock'}]},
							{who: 'dembaba', kit: 'chelsea2014', number: 19, x: 1150, y: 1790, scale: 1.1, turn: -0.6, acts: [{t: 0, pose: 'run', expr: 'determined'}], moves: [{t: 0.4, x: 1000, ease: 'linear'}, {t: 1.6, x: 150, ease: 'linear'}]},
						],
						props: [{type: 'ball', size: 50, path: [{t: 0, x: 520, y: 1700, scale: 1}, {t: 1.6, x: 230, y: 1690, scale: 1}]}],
						camera: [{t: 0, frame: 'full', on: 'gerrard@2014'}, {t: 1.6, frame: 'full', on: 'gerrard@2014', zoom: 1.1}],
						shake: [{t: 0.35, amt: 0.8}],
						fx: [{type: 'impact', t: 0.35}],
					},
					0,
					0,
				),
				withBug(baGoal[0], 0, 0, "45+3'"),
				withBug(baGoal[2], 0, 1, "45+3'"),
				portrait({who: 'gerrard@2014', kit: 'liverpool2014', number: 8, pose: 'slump', expr: 'sad', frame: 'mcu', dur: 1.8, set: {...STAND, hype: 0.1}}),
				// 3 BRAND
				brandSting(),
				// 4 ALT HISTORY
				withBug(
					{
						dur: 1.4,
						transition: 'whip',
						set: {...STAND, blur: 3},
						actors: [
							{who: 'gerrard@2014', kit: 'liverpool2014', number: 8, x: 420, y: 1720, acts: [{t: 0, pose: 'run', expr: 'determined'}], moves: [{t: 1.4, x: 720, ease: 'linear'}]},
							{who: 'dembaba', kit: 'chelsea2014', number: 19, x: 150, y: 1640, turn: 0.6, acts: [{t: 0, pose: 'run', expr: 'shock'}], moves: [{t: 1.4, x: 330, ease: 'linear'}]},
						],
						props: [{type: 'ball', size: 50, path: [{t: 0, x: 470, y: 1730, scale: 1}, {t: 1.4, x: 780, y: 1730, scale: 1}]}],
						camera: [{t: 0, frame: 'full', on: 'gerrard@2014'}, {t: 1.4, frame: 'full', on: 'gerrard@2014', zoom: 1.08}],
					},
					0,
					0,
					"45+3'",
				),
				withBug(suarezGoal[1], 0, 0, "45+3'"),
				withBug(suarezGoal[2], 1, 0, "45+3'"),
				trophyLift({who: 'gerrard@2014', kit: 'liverpool2014', number: 8, mates: [{who: 'suarez', number: 7}, {who: 'extra3', number: 2}], crowdColors: LIV, time: 'day', board: 'CHAMPIONS · 87 PTS'}),
				// 5 LOOP
				portrait({who: 'gerrard@2014', kit: 'liverpool2014', number: 8, pose: 'breathe', expr: 'focused', frame: 'cu', dur: 1.8, set: STAND}),
			].map((s, i) => ({...s, say: VO.lines[i] ?? ''})),
			VO.durs,
		),
	),
};
