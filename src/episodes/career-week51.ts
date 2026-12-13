/* Ronaldo-to-Barça format Shorts, 14-15 Dec 2026. */
import {flyover, goalSequence, question, rivalReaction, statReveal, trophyLift} from '../engine/macros';
import type {Episode, Shot} from '../engine/types';
import {retime, withLoop} from '../engine/retime';
import VO_ZLATAN from './vo/ZlatanArsenal2000.json';
import VO_MBAPPE from './vo/MbappeLiverpool2017.json';

type VoFile = {durs: number[]; words: unknown[]; lines: string[]};
const locker = (a: {who: string; kit: string; number: number}, b: {who: string; kit: string; number: number; tag: string}, color: string, shirt: string, shirt2: string): Shot => ({
	dur: 3.2,
	set: {type: 'locker', color, shirt, shirt2},
	actors: [
		{...a, x: 330, y: 1680, turn: 0.4, tag: true, acts: [{t: 0, pose: 'talk', expr: 'grin', look: [0.8, 0]}, {t: 1.6, pose: 'point', expr: 'happy'}]},
		{...b, x: 760, y: 1700, turn: -0.4, acts: [{t: 0, pose: 'hips', expr: 'happy', look: [-0.8, 0]}, {t: 1.6, pose: 'thumbsUp', expr: 'joy'}]},
	],
	camera: [
		{t: 0, frame: 'two', on: [a.who, b.who], zoom: 0.85},
		{t: 3.2, frame: 'two', on: [a.who, b.who], zoom: 0.95},
	],
} as Shot);
const ep = (id: string, title: string, vo: VoFile, shots: Shot[]): Episode => ({
	id,
	title,
	audio: {voice: `vo/${id}.mp3`, music: `music/${id}.mp3`, musicVolume: 0.45},
	words: vo.words as Episode['words'],
	shots: withLoop(retime(shots, vo.durs).map((s, i) => ({...s, say: vo.lines[i]}))),
});

const ARS = ['#db0007', '#ffffff', '#db0007', '#9c824a', '#db0007'];
export const zlatanArsenal2000 = ep('ZlatanArsenal2000', 'What if Zlatan said yes to Arsenal?', VO_ZLATAN, [
	flyover({stadium: 'highbury', time: 'day', crowdColors: ARS, place: 'LONDON · 2000', title: 'WHAT IF...'}),
	rivalReaction({who: 'wenger', kit: 'suit', expr: 'happy'}),
	locker({who: 'henry', kit: 'arsenal2000', number: 14}, {who: 'zlatan', kit: 'arsenal2000', number: 9, tag: 'ZLATAN'}, '#3a1414', '#db0007', '#ffffff'),
	...goalSequence({scorer: 'zlatan', kit: 'arsenal2000', number: 9, keeper: 'keeper', keeperKit: 'gkGreen', oppKit: 'united2003', stadium: 'highbury', time: 'day', crowdColors: ARS, celebrate: 'jump', lines: ['', '', '', '']}),
	trophyLift({who: 'zlatan', kit: 'arsenal2000', number: 9, mates: [{who: 'henry', number: 14}, {who: 'bergkamp', number: 10}], score: {home: 'ARS', away: 'BAR', hs: 2, as: 1, minute: 'FT', homeColor: '#db0007', awayColor: '#a50044'}, crowdColors: ARS, board: 'PARIS 2006  •  '}),
	statReveal({who: 'zlatan', kit: 'arsenal2000', number: 9, color: '#3a1414', rows: [['Premier Leagues', 5], ['Arsenal goals', 228], ['Backheel goals', 31]]}),
	question({who: 'zlatan', kit: 'arsenal2000', number: 9}),
]);

const LFC = ['#c8102e', '#ffffff', '#c8102e', '#f6eb61', '#c8102e'];
export const mbappeLiverpool2017 = ep('MbappeLiverpool2017', 'What if Mbappé chose Liverpool?', VO_MBAPPE, [
	flyover({stadium: 'anfield', time: 'night', crowdColors: LFC, place: 'LIVERPOOL · 2017', title: 'WHAT IF...'}),
	rivalReaction({who: 'neymar', kit: 'psg', expr: 'sad'}),
	locker({who: 'salah', kit: 'liverpool2017', number: 11}, {who: 'mbappe@2017', kit: 'liverpool2017', number: 7, tag: 'MBAPPÉ'}, '#3a1414', '#c8102e', '#ffffff'),
	...goalSequence({scorer: 'mbappe@2017', kit: 'liverpool2017', number: 7, keeper: 'keeper', keeperKit: 'gkGreen', oppKit: 'real', stadium: 'lusail', time: 'night', crowdColors: LFC, celebrate: 'jump', lines: ['', '', '', '']}),
	trophyLift({who: 'mbappe@2017', kit: 'liverpool2017', number: 7, mates: [{who: 'salah', number: 11}, {who: 'firmino', number: 9}], score: {home: 'LIV', away: 'RMA', hs: 3, as: 1, minute: 'FT', homeColor: '#c8102e', awayColor: '#ffffff'}, crowdColors: LFC, board: 'KYIV 2018  •  '}),
	statReveal({who: 'mbappe@2017', kit: 'liverpool2017', number: 7, color: '#3a1414', rows: [['Champions Leagues', 3], ['Premier Leagues', 4], ['Liverpool goals', 297]]}),
	question({who: 'mbappe@2017', kit: 'liverpool2017', number: 7}),
]);
