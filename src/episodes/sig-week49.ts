/* Signature Shorts for 4-8 Dec 2026 (one a day, 17:00 Istanbul). Scripts: docs/SCRIPTS-W49.md. */
import {goalSequence, portrait, trophyLift} from '../engine/macros';
import {signature, withBug} from '../engine/signature';
import type {Shot} from '../engine/types';
import VO_HENRY from './vo/Henry2009.json';
import VO_RAMOS from './vo/Ramos2014.json';
import VO_ROBBEN from './vo/Robben2010.json';
import VO_BECKHAM from './vo/Beckham1998.json';
import VO_PELE from './vo/Pele1966.json';

const pr = (who: string, kit: string, number: number | string, pose: string, expr: string, set: object, frame = 'mcu', dur = 1.8): Shot =>
	portrait({who, kit, number, pose, expr, frame, dur, set} as never);
const stamp = (s: Shot, text: string): Shot => ({...s, ui: [...(s.ui ?? []), {type: 'stamp', text, t: 0.15}]});

/* ---------- Henry 2009 ---------- */
const FR = ['#1f3d8c', '#ffffff', '#e11d2a', '#1f3d8c', '#ffffff'];
const henryBug = {home: 'FRA', away: 'IRL', hs: 0, as: 1, minute: "103'", event: 'WORLD CUP PLAY-OFF', homeColor: '#1f3d8c', awayColor: '#169b62'};
const henryStand = {type: 'stadium' as const, time: 'night' as const, crowd: FR, hype: 0.5};
const gallas = goalSequence({scorer: 'extra2', kit: 'france2009', number: 5, keeper: 'given', keeperKit: 'gkGreen', oppKit: 'ireland2009', stadium: 'stadedefrance', time: 'night', crowdColors: FR, finish: 'header', beaten: 'front', lines: ['', '', '', '']});
const givenSave = goalSequence({scorer: 'henry@2009', kit: 'france2009', number: 12, keeper: 'given', keeperKit: 'gkGreen', oppKit: 'ireland2009', stadium: 'stadedefrance', time: 'night', crowdColors: FR, finish: 'shoot', beaten: 'saved', lines: ['', '', '', '']});
export const henry2009 = signature({
	id: 'Henry2009',
	title: "What if Henry's handball was called?",
	vo: VO_HENRY,
	hero: {who: 'henry@2009', kit: 'france2009', number: 12},
	stand: henryStand,
	bug: henryBug,
	card: {text: 'NOVEMBER 18, 2009', sub: 'FRANCE vs IRELAND · PARIS'},
	real: [
		withBug(
			{
				dur: 1.8,
				transition: 'whip',
				set: {...henryStand, blur: 3},
				// the handball: ball comes in, Henry's hand goes out to it
				actors: [{who: 'henry@2009', kit: 'france2009', number: 12, x: 540, y: 1720, acts: [{t: 0, pose: 'run', expr: 'focused'}, {t: 0.6, pose: 'point', expr: 'determined'}]}],
				props: [{type: 'ball', size: 50, path: [{t: 0, x: 980, y: 1380, scale: 0.9}, {t: 0.65, x: 700, y: 1480, scale: 1, ease: 'out'}, {t: 1.8, x: 640, y: 1720, scale: 1}]}],
				camera: [{t: 0, frame: 'full', on: 'henry@2009'}, {t: 0.65, frame: 'ms', on: 'henry@2009', ease: 'snap'}, {t: 1.8, frame: 'ms', on: 'henry@2009', zoom: 1.1}],
				fx: [{type: 'impact', t: 0.65}],
			},
			henryBug,
		),
		withBug(gallas[2], henryBug, 1, 1),
		pr('given', 'gkGreen', 1, 'handsOnHead', 'shock', {...henryStand, hype: 0.2}),
	],
	alt: [
		stamp(withBug(pr('referee', 'ref', '', 'point', 'angry', henryStand, 'ms', 1.6), henryBug), 'NO GOAL'),
		withBug(givenSave[1], henryBug, 1, 1, 'PENS'),
		withBug(givenSave[2], henryBug, 1, 1, 'PENS'),
		pr('given', 'gkGreen', 1, 'armsUp', 'joy', {...henryStand, crowd: ['#169b62', '#ffffff', '#ff883e'], hype: 1}, 'ms', 2.2),
	],
});

/* ---------- Ramos 2014 ---------- */
const MAD = ['#ffffff', '#c8102e', '#ffffff', '#1d3a8a', '#c8102e'];
const ramosBug = {home: 'RMA', away: 'ATM', hs: 0, as: 1, minute: "92'", event: 'CHAMPIONS LEAGUE FINAL', homeColor: '#ffffff', awayColor: '#c8102e'};
const ramosStand = {type: 'stadium' as const, time: 'night' as const, crowd: MAD, hype: 0.6};
const ramosGoal = goalSequence({scorer: 'ramos@2014', kit: 'real2014', number: 4, keeper: 'keeper', keeperKit: 'gkYellow', oppKit: 'atletico2014', stadium: 'lusail', time: 'night', crowdColors: MAD, finish: 'header', beaten: 'net', lines: ['', '', '', '']});
const ramosMiss = goalSequence({scorer: 'ramos@2014', kit: 'real2014', number: 4, keeper: 'keeper', keeperKit: 'gkYellow', oppKit: 'atletico2014', stadium: 'lusail', time: 'night', crowdColors: MAD, finish: 'header', beaten: 'wide', lines: ['', '', '', '']});
export const ramos2014 = signature({
	id: 'Ramos2014',
	title: "What if Ramos didn't score in Lisbon?",
	vo: VO_RAMOS,
	hero: {who: 'ramos@2014', kit: 'real2014', number: 4},
	stand: ramosStand,
	bug: ramosBug,
	card: {text: 'MAY 24, 2014', sub: 'REAL MADRID vs ATLÉTICO · LISBON'},
	openExpr: 'determined',
	real: [withBug(ramosGoal[1], ramosBug), withBug(ramosGoal[2], ramosBug, 1, 1, "93'"), trophyLift({who: 'ramos@2014', kit: 'real2014', number: 4, mates: [{who: 'extra1', number: 7}, {who: 'extra8', number: 12}], crowdColors: MAD, time: 'night', board: 'LA DÉCIMA'})],
	alt: [
		withBug(ramosMiss[1], ramosBug),
		withBug(ramosMiss[2], ramosBug, 0, 1, "93'"),
		stamp(pr('extra7', 'atletico2014', 9, 'armsUp', 'joy', {...ramosStand, crowd: ['#c8102e', '#ffffff', '#1d3a8a'], hype: 1}, 'ms', 2.0), 'FULL TIME'),
		trophyLift({who: 'extra4', kit: 'atletico2014', number: 2, mates: [{who: 'extra7', number: 9}, {who: 'extra3', number: 1}], crowdColors: ['#c8102e', '#ffffff', '#1d3a8a'], time: 'night', board: 'ATLÉTICO · CHAMPIONS'}),
	],
});

/* ---------- Robben 2010 ---------- */
const NL = ['#ff6a00', '#ffffff', '#ff6a00', '#c8102e', '#ff6a00'];
const robbenBug = {home: 'NED', away: 'ESP', hs: 0, as: 0, minute: "62'", event: '2010 WORLD CUP FINAL', homeColor: '#ff6a00', awayColor: '#c8102e'};
const robbenStand = {type: 'stadium' as const, time: 'night' as const, crowd: NL, hype: 0.6};
const robSave = goalSequence({scorer: 'robben@2010', kit: 'netherlands2010', number: 11, keeper: 'casillas@2010', keeperKit: 'gkGrey', oppKit: 'spain2010', stadium: 'soccercity', time: 'night', crowdColors: NL, finish: 'shoot', beaten: 'saved', lines: ['', '', '', '']});
const robGoal = goalSequence({scorer: 'robben@2010', kit: 'netherlands2010', number: 11, keeper: 'casillas@2010', keeperKit: 'gkGrey', oppKit: 'spain2010', stadium: 'soccercity', time: 'night', crowdColors: NL, finish: 'shoot', beaten: 'net', mirror: true, lines: ['', '', '', '']});
export const robben2010 = signature({
	id: 'Robben2010',
	title: 'What if Robben scored in the 2010 World Cup final?',
	vo: VO_ROBBEN,
	hero: {who: 'robben@2010', kit: 'netherlands2010', number: 11},
	stand: robbenStand,
	bug: robbenBug,
	card: {text: '2010 WORLD CUP FINAL', sub: 'NETHERLANDS vs SPAIN · JOHANNESBURG'},
	real: [withBug(robSave[0], robbenBug), withBug(robSave[2], robbenBug), withBug(pr('iniesta', 'spain2010', 6, 'armsUp', 'joy', {...robbenStand, crowd: ['#c8102e', '#ffd23f'], hype: 1}, 'ms', 2.0), robbenBug, 0, 1, "116'")],
	alt: [withBug(robGoal[1], robbenBug), withBug(robGoal[2], robbenBug, 1, 0), trophyLift({who: 'robben@2010', kit: 'netherlands2010', number: 11, mates: [{who: 'sneijder', number: 10}, {who: 'extra3', number: 3}], crowdColors: NL, time: 'night', score: {home: 'NED', away: 'ESP', hs: 1, as: 0, minute: 'FT', homeColor: '#ff6a00', awayColor: '#c8102e'}})],
});

/* ---------- Beckham 1998 ---------- */
const ENG = ['#ffffff', '#c8102e', '#ffffff', '#75aadb', '#ffffff'];
const beckBug = {home: 'ENG', away: 'ARG', hs: 2, as: 2, minute: "47'", event: 'WORLD CUP 1998', homeColor: '#ffffff', awayColor: '#75aadb'};
const beckStand = {type: 'stadium' as const, time: 'night' as const, crowd: ENG, hype: 0.6};
const beckFk = goalSequence({scorer: 'beckham@1998', kit: 'england1998', number: 7, keeper: 'keeper', keeperKit: 'gkGreen', oppKit: 'argentina1998', stadium: 'signaliduna', time: 'night', crowdColors: ENG, finish: 'shoot', beaten: 'net', lines: ['', '', '', '']});
export const beckham1998 = signature({
	id: 'Beckham1998',
	title: "What if Beckham wasn't sent off in 1998?",
	vo: VO_BECKHAM,
	hero: {who: 'beckham@1998', kit: 'england1998', number: 7},
	stand: beckStand,
	bug: beckBug,
	card: {text: 'JUNE 30, 1998', sub: 'ENGLAND vs ARGENTINA · SAINT-ÉTIENNE'},
	real: [
		withBug(
			{
				dur: 1.8,
				transition: 'whip',
				set: {...beckStand, blur: 3},
				// on the ground after Simeone's foul, Beckham flicks his leg at him
				actors: [
					{who: 'beckham@1998', kit: 'england1998', number: 7, x: 430, y: 1760, acts: [{t: 0, pose: 'slide', expr: 'angry'}, {t: 0.6, pose: 'kick', expr: 'angry'}]},
					{who: 'simeone@1998', kit: 'argentina1998', number: 8, x: 700, y: 1700, turn: -0.5, acts: [{t: 0, pose: 'walk', expr: 'smug'}, {t: 0.7, pose: 'handsOnHead', expr: 'shock'}]},
				],
				camera: [{t: 0, frame: 'full', on: 'beckham@1998'}, {t: 1.8, frame: 'full', on: 'beckham@1998', zoom: 1.12}],
				fx: [{type: 'impact', t: 0.65}],
			},
			beckBug,
		),
		stamp(withBug(pr('referee', 'ref', '', 'pointUp', 'angry', beckStand, 'ms', 1.6), beckBug), 'RED CARD'),
		withBug(pr('beckham@1998', 'england1998', 7, 'slump', 'sad', {...beckStand, hype: 0.1}), beckBug, 2, 2, 'PENS'),
	],
	alt: [
		pr('beckham@1998', 'england1998', 7, 'breathe', 'calm', beckStand, 'mcu', 1.6),
		withBug(beckFk[1], beckBug, 2, 2, "89'"),
		withBug(beckFk[2], beckBug, 3, 2, "89'"),
		withBug(pr('beckham@1998', 'england1998', 7, 'armsUp', 'joy', {...beckStand, hype: 1}, 'ms', 2.0), beckBug, 3, 2, 'FT'),
	],
});

/* ---------- Pelé 1966 ---------- */
const BR = ['#ffde00', '#1a9b4b', '#ffde00', '#c8102e', '#1f4fd1'];
const peleBug = {home: 'BRA', away: 'POR', hs: 0, as: 2, minute: "30'", event: 'WORLD CUP 1966', homeColor: '#ffde00', awayColor: '#c8102e'};
const peleStand = {type: 'stadium' as const, time: 'day' as const, crowd: BR, hype: 0.5};
const peleGoal = goalSequence({scorer: 'pele@1966', kit: 'brazil1966', number: 10, keeper: 'keeper', keeperKit: 'gkGreen', oppKit: 'portugal1966', stadium: 'highbury', time: 'day', crowdColors: BR, finish: 'shoot', beaten: 'net', lines: ['', '', '', '']});
export const pele1966 = signature({
	id: 'Pele1966',
	title: 'What if Pelé was protected in 1966?',
	vo: VO_PELE,
	hero: {who: 'pele@1966', kit: 'brazil1966', number: 10},
	stand: peleStand,
	bug: peleBug,
	card: {text: 'JULY 19, 1966', sub: 'BRAZIL vs PORTUGAL · LIVERPOOL'},
	real: [
		withBug(
			{
				dur: 1.8,
				transition: 'whip',
				set: {...peleStand, blur: 3},
				// Morais goes through Pelé
				actors: [
					{who: 'pele@1966', kit: 'brazil1966', number: 10, x: 560, y: 1700, acts: [{t: 0, pose: 'dribble', expr: 'focused'}, {t: 0.5, pose: 'slide', expr: 'scared'}]},
					{who: 'extra4', kit: 'portugal1966', number: 3, x: 1050, y: 1760, turn: -0.6, acts: [{t: 0, pose: 'run', expr: 'angry'}, {t: 0.4, pose: 'slide', expr: 'angry'}], moves: [{t: 0.5, x: 640, ease: 'out'}]},
				],
				camera: [{t: 0, frame: 'full', on: 'pele@1966'}, {t: 1.8, frame: 'full', on: 'pele@1966', zoom: 1.12}],
				shake: [{t: 0.5, amt: 1}],
				fx: [{type: 'impact', t: 0.5}],
			},
			peleBug,
		),
		withBug(pr('pele@1966', 'brazil1966', 10, 'slump', 'sad', {...peleStand, hype: 0.2}), peleBug),
		stamp(pr('pele@1966', 'brazil1966', 10, 'cry', 'sad', {...peleStand, hype: 0.1}, 'ms'), 'OUT IN THE GROUPS'),
	],
	alt: [
		stamp(withBug(pr('referee', 'ref', '', 'pointUp', 'angry', peleStand, 'ms', 1.6), peleBug), 'RED CARD'),
		withBug(peleGoal[1], peleBug),
		withBug(peleGoal[2], peleBug, 1, 2),
		trophyLift({who: 'pele@1966', kit: 'brazil1966', number: 10, mates: [{who: 'extra2', number: 7}, {who: 'extra4', number: 4}], crowdColors: BR, time: 'day', board: '3 IN A ROW'}),
	],
});
