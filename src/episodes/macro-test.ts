import {duel, goalSequence, replayFreeze, varMonitor} from '../engine/macros';
import type {Episode, Shot} from '../engine/types';

/** dev: the VAR-video incident macros on the 16:9 stage crop — every duel kind, the VAR monitor and the replay freeze */
const ARG86 = {shirt: '#1d3a8f', shorts: '#111111', socks: '#1d3a8f', trim: '#ffffff', numberColor: '#ffffff'};
const C74 = ['#ffffff', '#111111', '#ff7a00', '#ffffff'];
const C86 = ['#8fd0ff', '#ffffff', '#1d3a8f', '#d0161e'];
const trip74 = (dur: number, contactAt: number) => duel({a: {who: 'extra3', kit: 'netherlands1974', number: 6}, b: {who: 'extra4', kit: 'westgermany', number: 17}, kind: 'trip', contactAt, time: 'day', crowdColors: C74, dur});
const hand86 = (dur: number, contactAt: number, freezeAt?: number) => duel({a: {who: 'maradona', kit: ARG86, number: 10}, b: {who: 'keeper', kit: 'gkGrey', number: 1}, kind: 'handball', contactAt, freezeAt, time: 'day', crowdColors: C86, dur});
const post66 = goalSequence({scorer: 'keeper', kit: 'england1966', number: 10, keeper: 'extra1', keeperKit: 'gkBlack', beaten: 'post', time: 'day', crowdColors: ['#d0161e', '#ffffff', '#1b2a6b', '#ffffff']})[2];

const shots: Shot[] = [
	trip74(3.0, 1.3),
	duel({a: {who: 'extra4', kit: ARG86}, b: {who: 'voller', kit: 'westgermany', number: 9}, kind: 'slide', contactAt: 1.2, time: 'night', crowdColors: ['#ffffff', '#111111', '#8fd0ff', '#1d3a8f'], dur: 3.0}),
	duel({a: {who: 'schumacher', kit: 'gkGreen', number: 1}, b: {who: 'extra7', kit: 'france1998'}, kind: 'charge', contactAt: 1.6, freezeAt: 1.7, slowmo: true, time: 'night', crowdColors: ['#1f3a8a', '#ffffff', '#d71920', '#111111'], dur: 4.14}),
	duel({a: {who: 'maradona', kit: ARG86, number: 10}, b: {who: 'keeper', kit: 'gkGrey', number: 1}, kind: 'aerial', contactAt: 3.5, time: 'day', crowdColors: C86, dur: 3.6}),
	hand86(2.13, 0.9, 1.0),
	duel({a: {who: 'zidane', kit: {shirt: '#ffffff', shorts: '#ffffff', socks: '#ffffff', trim: '#1f3a8a', numberColor: '#1f3a8a'}, number: 10}, b: {who: 'extra6', kit: 'italy1994', number: 23}, kind: 'headbutt', contactAt: 1.4, freezeAt: 1.5, time: 'night', crowdColors: ['#1e4fbf', '#ffffff', '#1f3a8a', '#d71920'], dur: 3.0}),
	duel({a: {who: 'extra2', kit: 'netherlands2010', number: 8}, b: {who: 'extra4', kit: 'spain2010', number: 14}, kind: 'highKick', contactAt: 1.05, freezeAt: 1.15, time: 'night', crowdColors: ['#ff6c00', '#c8102e', '#1b1f3b', '#ffd23f'], dur: 3.0}),
	{...varMonitor({ref: 'referee', inner: trip74(2.72, 1.1), time: 'day', crowdColors: C74, dur: 3.2}), grade: 'cool', ui: [{type: 'var', verdict: 'PENALTY', at: 2.4, t: 0.2}]},
	{...replayFreeze(hand86(2.4, 0.9), {freezeAt: 0.9, ring: 'contact', label: 'FIST', zoomTo: 1.6, dur: 3.94}), grade: 'retro'},
	{...replayFreeze({shot: post66, freezeAt: 0.95, ring: 'ball', measure: {from: 'ball', to: 'goalLine', label: '≈ 6 CM SHORT', at: 2.8}, label: 'OXFORD STUDY', dur: 4.2}), crop: {cx: 540, cy: 1150, w: 2560}, grade: 'retro'},
	// aftermath checks (no freeze): the knock-down reactions
	duel({a: {who: 'schumacher', kit: 'gkGreen', number: 1}, b: {who: 'extra7', kit: 'france1998'}, kind: 'charge', contactAt: 1.0, time: 'night', dur: 2.6}),
	duel({a: {who: 'zidane', kit: {shirt: '#ffffff', shorts: '#ffffff', socks: '#ffffff', trim: '#1f3a8a', numberColor: '#1f3a8a'}, number: 10}, b: {who: 'extra6', kit: 'italy1994', number: 23}, kind: 'headbutt', contactAt: 1.2, time: 'night', dur: 2.8}),
	duel({a: {who: 'extra2', kit: 'netherlands2010', number: 8}, b: {who: 'extra4', kit: 'spain2010', number: 14}, kind: 'highKick', contactAt: 1.0, time: 'night', dur: 2.6}),
];

export const macroTest: Episode = {
	id: 'MacroTest',
	title: 'Macro test: duel / varMonitor / replayFreeze',
	format: 'horizontal',
	captions: false,
	sound: false,
	shots,
};
