/* Signature Shorts 9-11 Dec 2026 (17:00 Istanbul). */
import {goalSequence, portrait, trophyLift} from '../engine/macros';
import {signature, withBug} from '../engine/signature';
import type {Shot} from '../engine/types';
import VO_SUAREZ from './vo/Suarez2010.json';
import VO_AGUERO from './vo/Aguero2012.json';
import VO_LAMPARD from './vo/Lampard2010.json';

const pr = (who: string, kit: string, number: number | string, pose: string, expr: string, set: object, frame = 'mcu', dur = 1.8): Shot =>
	portrait({who, kit, number, pose, expr, frame, dur, set} as never);
const stamp = (s: Shot, text: string): Shot => ({...s, ui: [...(s.ui ?? []), {type: 'stamp', text, t: 0.15}]});
const gs = (o: object) => goalSequence({finish: 'shoot', lines: ['', '', '', ''], ...o} as never);

/* ---------- Suárez 2010 ---------- */
const URU = ['#5ab4e6', '#ffffff', '#111111', '#ffd23f', '#5ab4e6'];
const suBug = {home: 'URU', away: 'GHA', hs: 1, as: 1, minute: "120'", event: 'WORLD CUP QUARTER-FINAL', homeColor: '#5ab4e6', awayColor: '#ffffff'};
const suStand = {type: 'stadium' as const, time: 'night' as const, crowd: URU, hype: 0.6};
const gyanBar = gs({scorer: 'gyan', kit: 'ghana2010', number: 3, keeper: 'keeper', keeperKit: 'gkGreen', oppKit: 'uruguay2010', stadium: 'soccercity', time: 'night', crowdColors: URU, beaten: 'post'});
const gyanGoal = gs({scorer: 'gyan', kit: 'ghana2010', number: 3, keeper: 'keeper', keeperKit: 'gkGreen', oppKit: 'uruguay2010', stadium: 'soccercity', time: 'night', crowdColors: URU, beaten: 'net', mirror: true});
export const suarez2010 = signature({
	id: 'Suarez2010',
	title: "What if Suárez didn't handball vs Ghana?",
	vo: VO_SUAREZ,
	hero: {who: 'suarez', kit: 'uruguay2010', number: 9},
	stand: suStand,
	bug: suBug,
	card: {text: 'JULY 2, 2010', sub: 'URUGUAY vs GHANA · JOHANNESBURG'},
	real: [
		withBug(
			{
				dur: 1.8,
				transition: 'whip',
				set: {...suStand, blur: 3},
				// on the goal line: the ball comes in, both hands go up
				actors: [{who: 'suarez', kit: 'uruguay2010', number: 9, x: 540, y: 1720, acts: [{t: 0, pose: 'run', expr: 'focused'}, {t: 0.5, pose: 'armsUp', expr: 'shock'}]}],
				props: [{type: 'ball', size: 52, path: [{t: 0, x: 200, y: 1250, scale: 0.9}, {t: 0.55, x: 560, y: 1180, scale: 1}, {t: 1.8, x: 600, y: 1700, scale: 1}]}],
				camera: [{t: 0, frame: 'full', on: 'suarez'}, {t: 1.8, frame: 'full', on: 'suarez', zoom: 1.1}],
				fx: [{type: 'impact', t: 0.55}],
			},
			suBug,
		),
		stamp(withBug(pr('referee', 'ref', '', 'pointUp', 'angry', suStand, 'ms', 1.6), suBug), 'RED CARD'),
		withBug(gyanBar[2], suBug),
	],
	alt: [withBug(gyanGoal[1], suBug), withBug(gyanGoal[2], suBug, 1, 2), withBug(pr('gyan', 'ghana2010', 3, 'armsUp', 'joy', {...suStand, crowd: ['#ce1126', '#fcd116', '#006b3f'], hype: 1}, 'ms', 2.4), suBug, 1, 2, 'FT')],
});

/* ---------- Agüero 2012 ---------- */
const MCI = ['#6cabdd', '#ffffff', '#6cabdd', '#1c2c5b', '#6cabdd'];
const agBug = {home: 'MCI', away: 'QPR', hs: 2, as: 2, minute: "93'", event: 'PREMIER LEAGUE · FINAL DAY', homeColor: '#6cabdd', awayColor: '#1d5ba4'};
const agStand = {type: 'stadium' as const, time: 'day' as const, crowd: MCI, hype: 0.7};
const agGoal = gs({scorer: 'aguero', kit: 'mancity2012', number: 16, keeper: 'keeper', keeperKit: 'gkBlack', oppKit: 'qpr2012', stadium: 'oldtrafford', time: 'day', crowdColors: MCI, beaten: 'net'});
const agMiss = gs({scorer: 'aguero', kit: 'mancity2012', number: 16, keeper: 'keeper', keeperKit: 'gkBlack', oppKit: 'qpr2012', stadium: 'oldtrafford', time: 'day', crowdColors: MCI, beaten: 'wide', mirror: true});
export const aguero2012 = signature({
	id: 'Aguero2012',
	title: 'What if Agüero missed at 93:20?',
	vo: VO_AGUERO,
	hero: {who: 'aguero', kit: 'mancity2012', number: 16},
	stand: agStand,
	bug: agBug,
	card: {text: 'MAY 13, 2012', sub: 'MAN CITY vs QPR · MANCHESTER'},
	real: [withBug(agGoal[1], agBug), withBug(agGoal[2], agBug, 3, 2, "93:20"), trophyLift({who: 'aguero', kit: 'mancity2012', number: 16, mates: [{who: 'extra1', number: 4}, {who: 'extra6', number: 42}], crowdColors: MCI, time: 'day', board: 'CHAMPIONS'})],
	alt: [withBug(agMiss[1], agBug), withBug(agMiss[2], agBug), stamp(pr('ferguson', 'suit', '', 'armsUp', 'joy', {...agStand, crowd: ['#da291c', '#ffffff', '#000000'], hype: 1}, 'ms', 2.4), 'UNITED ARE CHAMPIONS')],
});

/* ---------- Lampard 2010 ---------- */
const ENG = ['#ffffff', '#c8102e', '#ffffff', '#1d1d1d', '#ffffff'];
const laBug = {home: 'ENG', away: 'GER', hs: 1, as: 2, minute: "38'", event: 'WORLD CUP 2010', homeColor: '#ffffff', awayColor: '#1d1d1d'};
const laStand = {type: 'stadium' as const, time: 'day' as const, crowd: ENG, hype: 0.6};
const laPost = gs({scorer: 'lampard', kit: 'england2010', number: 8, keeper: 'neuer', keeperKit: 'gkGreen', oppKit: 'germany2010', stadium: 'soccercity', time: 'day', crowdColors: ENG, beaten: 'post'});
const laNet = gs({scorer: 'lampard', kit: 'england2010', number: 8, keeper: 'neuer', keeperKit: 'gkGreen', oppKit: 'germany2010', stadium: 'soccercity', time: 'day', crowdColors: ENG, beaten: 'net', mirror: true});
export const lampard2010 = signature({
	id: 'Lampard2010',
	title: "What if Lampard's ghost goal counted?",
	vo: VO_LAMPARD,
	hero: {who: 'lampard', kit: 'england2010', number: 8},
	stand: laStand,
	bug: laBug,
	card: {text: 'JUNE 27, 2010', sub: 'ENGLAND vs GERMANY · BLOEMFONTEIN'},
	real: [withBug(laPost[1], laBug), withBug(laPost[2], laBug), stamp(withBug(pr('neuer', 'gkGreen', 1, 'confident', 'smug', laStand, 'ms', 1.8), laBug, 1, 4, 'FT'), 'NO GOAL')],
	alt: [withBug(laNet[2], laBug, 2, 2), withBug(pr('lampard', 'england2010', 8, 'armsUp', 'joy', {...laStand, hype: 1}, 'ms', 1.8), laBug, 2, 2), stamp(withBug(pr('lampard', 'england2010', 8, 'fistPump', 'joy', {...laStand, hype: 1}, 'ms', 2.2), laBug, 3, 2, 'FT'), 'ENGLAND THROUGH')],
});
