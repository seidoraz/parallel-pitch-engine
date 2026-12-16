import {duel, goalSequence, replay, replayFreeze, splitScreen, statReveal, varMonitor, versus} from '../engine/macros';
import type {Episode, Shot} from '../engine/types';
import {planShots, type PlanShot} from './var-world-cups';

/** dev: the VAR-video incident macros on the 16:9 stage crop — every duel kind, the VAR monitor and the replay freeze */
const ARG86 = {shirt: '#1d3a8f', shorts: '#111111', socks: '#1d3a8f', trim: '#ffffff', numberColor: '#ffffff'};
const FRA06 = {shirt: '#ffffff', shorts: '#ffffff', socks: '#ffffff', trim: '#1f3a8a', numberColor: '#1f3a8a'};
const C74 = ['#ffffff', '#111111', '#ff7a00', '#ffffff'];
const C86 = ['#8fd0ff', '#ffffff', '#1d3a8f', '#d0161e'];
const C90 = ['#ffffff', '#111111', '#8fd0ff', '#1d3a8f'];
const C06 = ['#1e4fbf', '#ffffff', '#ffd23f', '#1b5e20'];
/** a duel inside one half of a split screen: wider window so both players (heads included) fit the half */
const SPLIT = {cx: 540, cy: 900, w: 4000};
/** s14/s15/s19 window: crossbar, goal line and keeper */
const BAR = {cx: 540, cy: 960, w: 2200};
const C66 = ['#d0161e', '#ffffff', '#1b2a6b', '#ffffff'];
// plan shots s27 / s59 / s75 (same args as docs/var-shots.json)
const trip74 = (dur: number, contactAt: number) => duel({a: {who: 'extra3', kit: 'netherlands1974', number: 6}, b: {who: 'extra4', kit: 'westgermany', number: 17}, kind: 'trip', contactAt, time: 'day', crowdColors: C74, dur});
const slide90 = (dur: number, contactAt: number, freezeAt?: number) => duel({a: {who: 'extra4', kit: ARG86}, b: {who: 'voller', kit: 'westgermany', number: 9}, kind: 'slide', contactAt, freezeAt, time: 'night', crowdColors: C90, dur});
const trip06 = (dur: number, contactAt: number) => duel({a: {who: 'extra1', kit: 'australia2006', number: 2}, b: {who: 'extra7', kit: 'italy1994', number: 3}, kind: 'trip', contactAt, time: 'night', crowdColors: C06, dur, slowmo: true});
const hand86 = (dur: number, contactAt: number, freezeAt?: number) => duel({a: {who: 'maradona', kit: ARG86, number: 10}, b: {who: 'keeper', kit: 'gkGrey', number: 1}, kind: 'handball', contactAt, freezeAt, time: 'day', crowdColors: C86, dur});
// Hurst 1966: off the underside of the bar onto the line
const bar66 = goalSequence({scorer: 'keeper', kit: 'england1966', number: 10, keeper: 'extra1', keeperKit: 'gkBlack', beaten: 'barDown', time: 'day', crowdColors: C66})[2];

// shot n starts at frame sum(round(dur * 30)) of the shots before it
const shots: Shot[] = [
	// 0 s27: Hölzenbein trip (1974)
	trip74(3.58, 1.3),
	// 1 s59: Sensini slide on Völler (1990)
	slide90(3.3, 1.2),
	// 2 s75: Grosso, slow motion (2006)
	trip06(6.26, 2.3),
	// 3 s30: split screen, freeze on the contact + angle 2
	{...splitScreen({a: {...replayFreeze({shot: trip74(2.4, 1.0), freezeAt: 1.0, ring: 'contact', zoomTo: 1.15, dur: 4.3}), crop: SPLIT}, b: {...replay(trip74(2.4, 1.0), {speed: 0.5, label: 'ANGLE 2'}), crop: SPLIT}, labels: ['PENALTY', 'DIVE'], colors: ['#ff3b3b', '#2fe6a0'], dur: 4.3}), grade: 'retro'},
	// 4 s63: VAR monitor with the slide inside
	{...varMonitor({ref: 'referee', inner: slide90(4.02, 1.2, 1.3), time: 'night', crowdColors: C90, dur: 4.02}), grade: 'cool'},
	// 5 s92: 1974 + 1990 callback
	{...splitScreen({a: {...replay(trip74(2.4, 1.0), {speed: 0.45, label: '1974'}), crop: SPLIT}, b: {...replay(slide90(2.4, 1.0), {speed: 0.45, label: '1990'}), crop: SPLIT}, labels: ['1974', '1990'], colors: ['#ffffff', '#ffffff'], dur: 5.9}), crop: {cx: 540, cy: 1200, w: 2560}, grade: 'retro'},
	// 6 the other kinds
	duel({a: {who: 'schumacher', kit: 'gkGreen', number: 1}, b: {who: 'extra7', kit: 'france1998'}, kind: 'charge', contactAt: 1.6, freezeAt: 1.7, slowmo: true, time: 'night', crowdColors: ['#1f3a8a', '#ffffff', '#d71920', '#111111'], dur: 4.14}),
	duel({a: {who: 'maradona', kit: ARG86, number: 10}, b: {who: 'keeper', kit: 'gkGrey', number: 1}, kind: 'aerial', contactAt: 3.5, time: 'day', crowdColors: C86, dur: 3.6}),
	hand86(2.13, 0.9, 1.0),
	// 9 s80: Zidane 2006 headbutt on Materazzi
	duel({a: {who: 'zidane2006', kit: FRA06, number: 10}, b: {who: 'materazzi', kit: 'italy1994', number: 23}, kind: 'headbutt', contactAt: 1.4, freezeAt: 1.5, time: 'night', crowdColors: ['#1e4fbf', '#ffffff', '#1f3a8a', '#d71920'], dur: 3.0}),
	duel({a: {who: 'extra2', kit: 'netherlands2010', number: 8}, b: {who: 'extra4', kit: 'spain2010', number: 14}, kind: 'highKick', contactAt: 1.05, freezeAt: 1.15, time: 'night', crowdColors: ['#ff6c00', '#c8102e', '#1b1f3b', '#ffd23f'], dur: 3.0}),
	// 11 s84: versus with the 2006 Zidane; 12 the three looks side by side
	{...versus({left: {who: 'zidane2006', kit: FRA06, number: 10}, right: {who: 'materazzi', kit: 'italy1994', number: 23}, leftName: 'ZIDANE 2006', rightName: 'MATERAZZI', color: '#14264f'}), crop: {cx: 540, cy: 1100, w: 2560}},
	{...versus({left: {who: 'zidane', kit: FRA06, number: 10}, right: {who: 'zidane2006', kit: FRA06, number: 10}, leftName: 'zidane', rightName: 'zidane2006', color: '#14264f'}), crop: {cx: 540, cy: 1100, w: 2560}},
	// 13 s37: Battiston hurt then out cold
	{
		...statReveal({who: 'extra7', kit: 'france1998', title: 'BATTISTON', rows: [['Teeth', 'broken'], ['Ribs', 'cracked'], ['Vertebra', 'damaged']], color: '#1a1020', rim: '#ff3b3b'}),
		dur: 4.42,
		actors: [{who: 'extra7', kit: 'france1998', x: 540, scale: 1.8, acts: [{t: 0, pose: 'hurtSlump', expr: 'pain', look: [0, 0.4]}, {t: 2.4, pose: 'lyingOut', expr: 'unconscious'}]}],
		set: {type: 'stadium', time: 'night', crowd: ['#1f3a8a', '#ffffff', '#d71920', '#111111'], blur: 6},
		camera: [{t: 0, x: 540, y: 1120, zoom: 1.0}, {t: 4.42, x: 540, y: 1140, zoom: 1.04}],
		crop: {cx: 540, cy: 960, w: 2200},
		grade: 'retro',
	},
	// 14 s14/s15/s19: Hurst's bar-down — live, super slo-mo, Oxford freeze on the bounce
	{...bar66, crop: BAR, grade: 'retro'},
	{...replay(bar66, {speed: 0.35, label: 'SUPER SLO-MO'}), dur: 3.39, crop: BAR, grade: 'retro'},
	{...replayFreeze({shot: bar66, freezeAt: 0.68, ring: 'ball', measure: {from: 'ball', to: 'goalLine', label: '≈ 6 CM SHORT', at: 4.5}, label: 'OXFORD STUDY', zoomTo: 1.1, dur: 5.78}), crop: BAR, grade: 'retro'},
	// 17 s29 / s77: monitors with the trips inside
	{...varMonitor({ref: 'referee', inner: trip74(2.72, 1.1), time: 'day', crowdColors: C74, dur: 3.2}), grade: 'cool', ui: [{type: 'var', verdict: 'PENALTY', at: 2.4, t: 0.2}]},
	{...varMonitor({ref: 'referee', inner: trip06(2.8, 1.0), time: 'night', crowdColors: C06, dur: 2.8}), grade: 'cool'},
];

// v6 engine features, built through the VAR plan interpreter (add / remove / punch / cuts / beat, new ui, wipe, refs)
const T74 = {macro: 'duel', args: {a: {who: 'extra3', kit: 'netherlands1974', number: 6}, b: {who: 'extra4', kit: 'westgermany', number: 17}, kind: 'trip', contactAt: 1.3, time: 'day', crowdColors: C74, dur: 3.58}};
const V6: PlanShot[] = ([
	// 19: verdict with a red tinted flash, stamp + impact (auto), a shake, a punch-in; varied referee look
	{macro: 'refereeCall.0', args: {who: 'extra4', kit: 'westgermany', ref: 'ref_moustache', time: 'day', crowdColors: C74, whistleAt: 0}, dur: 3,
		ui: [{type: 'var', verdict: 'NO GOAL', t: 0.2, at: 1.2}], add: {shake: [{t: 1.2, amt: 1.8, dur: 0.45}]}, punch: [{t: 2.0, mul: 1.3, rot: -3}], beat: 'drop'},
	// 20: replay -> broadcast wipe (macro default now)
	{macro: 'replay(duel)', args: {inner: T74, speed: 0.5, label: 'REPLAY'}, dur: 3, beat: 'review'},
	// 21: monitor push-in, grey-haired referee
	{macro: 'varMonitor', args: {ref: 'ref_grey', inner: T74, time: 'day', crowdColors: C74, dur: 3.5, pushIn: {from: 1.6}}, dur: 3.5, grade: 'cool', ui: [{type: 'var', verdict: 'CHECKING', t: 0.2, at: 99}], beat: 'review'},
	// 22: YOU'RE THE VAR on the 1974 trip (freezes at 1.4)
	{...T74, dur: 5.2, ui: [{type: 'decide', options: ['PENALTY', 'DIVE'], answer: 0, t: 1.4, revealAt: 4.0, note: 'THE REAL CALL: PENALTY'}], beat: 'review'},
	// 23: the big recount grid (2×10, scale 2, deal-in, animated flips) + TROPHIES IN PLAY badge
	{macro: 'brandSting', args: {dur: 5, patch: {ui: []}}, dur: 5, grade: null,
		ui: [{type: 'tally', flipped: [], hot: [1966, 1974, 1986], flips: [{year: 1966, t: 1.5}, {year: 1974, t: 2.3}, {year: 1986, t: 3.1}], t: 0.1, y: 560, scale: 2, rows: 2, deal: true},
			{type: 'counter', style: 'badge', label: 'TROPHIES IN PLAY', from: 2, to: 3, of: 6, t: 0.3, at: 3.1}], stingAt: [1.5, 2.3, 3.1], beat: 'setup'},
	// 24: stat rows on word times + one line split into three shots (continuation, then a 3D flyover with a punch)
	{macro: 'statReveal', args: {who: 'maradona', kit: 'argentina1994', number: 10, title: 'SIX WHAT-IFS', rows: [['Titles back in play', '6 of 20'], ['World Cup history', '≈ 1/3']], color: '#3b1f6e', rim: '#ffd23f'}, dur: 6, crop: {cx: 540, cy: 720, w: 2200},
		patch: {ui: []}, ui: [{type: 'stat', title: 'SIX WHAT-IFS', rows: [['Titles back in play', '6 of 20'], ['World Cup history', '≈ 1/3']], t: 0.2, rowAt: [0.8, 1.5], y: 90}, {type: 'stamp', text: 'SIX', t: 1.0, x: 1500, y: 800}], punch: [{t: 1.2, mul: 1.3}], beat: 'consequence',
		cuts: [{at: 2.2, camera: [{t: 0, frame: 'cu', on: 'maradona', rot: -4}, {t: 1.4, frame: 'ecu', on: 'maradona', rot: -6}], ui: [{type: 'stamp', text: 'OPEN', t: 0.4, x: 1450, y: 300, color: '#2fe6a0'}]},
			{at: 3.6, macro: 'flyover', args: {stadium: 'highbury', time: 'night', style: 'rise'}, transition: 'zoom', punch: [{t: 1.2, mul: 1.25}], ui: [{type: 'counter', from: 0, to: 30, suffix: '%', label: 'OF ALL WORLD CUPS', t: 0.05, dur: 2.0, y: 420}]}]},
	// 25: two more referee looks side by side
	{macro: 'splitScreen', args: {a: {macro: 'refereeCall.0', args: {who: 'extra1', kit: 'westgermany', ref: 'ref_hair_dark', time: 'day'}}, b: {macro: 'refereeCall.0', args: {who: 'extra1', kit: 'westgermany', ref: 'ref_young', time: 'night'}}, labels: ['REF A', 'REF B'], dur: 2.5}, dur: 2.5},
	// 26: open poll, three options, no answer lit
	{macro: 'brandSting', args: {dur: 4, patch: {ui: []}}, dur: 4, ui: [{type: 'decide', title: 'ONE TITLE GOES', options: ['1966', '1986', '1990'], colors: ['#d0161e', '#5aa9e6', '#ffffff'], t: 0.2, revealAt: 3.0, note: 'COMMENT YOUR CALL', freeze: false}]},
] as Record<string, unknown>[]).map((p, i) => ({i, line: '', crop: null, grade: null, ...p}) as unknown as PlanShot);
shots.push(...planShots(V6, V6.map((p) => p.dur), V6.map(() => '')).map((s) => ({...s, say: undefined})));

export const macroTest: Episode = {
	id: 'MacroTest',
	title: 'Macro test: duel / varMonitor / replayFreeze',
	format: 'horizontal',
	captions: false,
	shots,
};
