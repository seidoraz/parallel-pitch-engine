/* Ronaldo-to-Barça format Shorts, week 52 (Thu 17 - Tue 22 Dec 2026). Scripts + sources: docs/SCRIPTS-W52.md */
import {flyover, goalSequence, headlineInsert, question, replay, replayFreeze, rivalReaction, statReveal, trophyLift} from '../engine/macros';
import type {Episode, Shot} from '../engine/types';
import {retime, withLoop} from '../engine/retime';
import VO_HIGUAIN from './vo/HiguainFinal2014.json';
import VO_HAALAND from './vo/HaalandUnited2019.json';
import VO_MILAN from './vo/MilanIstanbul2005.json';
import VO_DINHO from './vo/RonaldinhoUnited2003.json';
import VO_HURST from './vo/HurstDisallowed1966.json';
import VO_YAMAL from './vo/YamalReal.json';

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
/** flyover with the place card lifted clear of the captions (y 880) and an optional second line */
const fly = (o: Parameters<typeof flyover>[0] & {placeSub?: string}): Shot => {
	const s = flyover(o);
	return {...s, ui: (s.ui ?? []).map((u) => (u.type === 'lowerThird' ? {...u, y: 880, sub: o.placeSub} : u))};
};
const ep = (id: string, title: string, vo: VoFile, shots: Shot[]): Episode => ({
	id,
	title,
	audio: {voice: `vo/${id}.mp3`, music: `music/${id}.mp3`, musicVolume: 0.45},
	words: vo.words as Episode['words'],
	shots: withLoop(retime(shots, vo.durs).map((s, i) => ({...s, say: vo.lines[i]}))),
});

/* ---------------- Thu 17 Dec: What if Higuaín scored in the 2014 final? ---------------- */
const ARG = ['#8fd0ff', '#ffffff', '#8fd0ff', '#111111', '#ffffff'];
const ARG_GER = ['#8fd0ff', '#ffffff', '#111111', '#ffffff', '#8fd0ff', '#c8102e'];
const higuainMiss = goalSequence({scorer: 'higuain', kit: 'argentina2014', number: 9, keeper: 'neuer', keeperKit: 'gkNeon', oppKit: 'germany2014', stadium: 'maracana', time: 'dusk', crowdColors: ARG_GER, beaten: 'wide'});
export const higuainFinal2014 = ep('HiguainFinal2014', 'What if Higuaín scored in the 2014 final?', VO_HIGUAIN, [
	fly({stadium: 'maracana', time: 'dusk', crowdColors: ARG_GER, place: 'RIO · 2014', placeSub: 'WORLD CUP FINAL', title: 'WHAT IF...', seed: 'higuain-2014-final'}),
	rivalReaction({who: 'kroos', kit: 'germany2014', expr: 'shock'}),
	{...replay(higuainMiss[2], {label: 'REAL LIFE'}), transition: 'whip'},
	headlineInsert({text: 'GERMANY 1-0 ARGENTINA', kicker: "GÖTZE 113'", who: 'messi@2014', kit: 'argentina2014', expr: 'sad', pose: 'slump'}),
	{...locker({who: 'messi@2014', kit: 'argentina2014', number: 10}, {who: 'higuain', kit: 'argentina2014', number: 9, tag: 'HIGUAÍN'}, '#1b2a44', '#8fd0ff', '#ffffff'), transition: 'whip'},
	...goalSequence({scorer: 'higuain', kit: 'argentina2014', number: 9, keeper: 'neuer', keeperKit: 'gkNeon', oppKit: 'germany2014', stadium: 'maracana', time: 'dusk', crowdColors: ARG, celebrate: 'kneeSlide', beaten: 'front', lines: ['', '', '', '']}),
	trophyLift({who: 'messi@2014', kit: 'argentina2014', number: 10, mates: [{who: 'higuain', number: 9}, {who: 'aguero', number: 20}], score: {home: 'ARG', away: 'GER', hs: 1, as: 0, minute: 'FT', homeColor: '#8fd0ff', awayColor: '#ffffff'}, crowdColors: ARG, time: 'dusk', board: 'RIO 2014  •  '}),
	statReveal({who: 'higuain', kit: 'argentina2014', number: 9, color: '#1b2a44', rim: '#8fd0ff', rows: [['Messi World Cups', 2], ['Argentina stars', 4], ["Götze's final goal", 'NEVER']]}),
	question({who: 'messi@2014', kit: 'argentina2014', number: 10}),
]);

/* ---------------- Fri 18 Dec: What if Haaland joined Man United in 2019? ---------------- */
const MUN = ['#da291c', '#ffffff', '#111111', '#da291c', '#ffe500'];
export const haalandUnited2019 = ep('HaalandUnited2019', 'What if Haaland joined Man United in 2019?', VO_HAALAND, [
	fly({stadium: 'oldtrafford', time: 'night', crowdColors: MUN, place: 'MANCHESTER · 2019', placeSub: 'THE HAALAND RACE', title: 'WHAT IF...', seed: 'haaland-united-2019'}),
	rivalReaction({who: 'pep', kit: 'suitGrey', expr: 'angry'}),
	headlineInsert({text: 'HAALAND JOINS DORTMUND', kicker: '29 DEC 2019', who: 'solskjaer', kit: 'auto', expr: 'sad', pose: 'slump'}),
	{...locker({who: 'bruno', kit: 'united2019', number: 18}, {who: 'haaland@2019', kit: 'united2019', number: 9, tag: 'HAALAND'}, '#3a1414', '#da291c', '#ffffff'), transition: 'whip'},
	...goalSequence({scorer: 'haaland@2019', kit: 'united2019', number: 9, keeper: 'keeper', keeperKit: 'gkGreen', oppKit: 'city2019', stadium: 'oldtrafford', time: 'night', crowdColors: MUN, celebrate: 'armsUp', beaten: 'front', mirror: true, lines: ['', '', '', '']}),
	trophyLift({who: 'haaland@2019', kit: 'united2019', number: 9, mates: [{who: 'bruno', number: 18}, {who: 'rashford', number: 10}], score: {home: 'MUN', away: 'VIL', hs: 2, as: 1, minute: 'FT', homeColor: '#da291c', awayColor: '#ffe667'}, crowdColors: MUN, board: 'GDANSK 2021  •  '}),
	statReveal({who: 'haaland@2019', kit: 'united2019', number: 9, color: '#3a1414', rim: '#ffe500', rows: [['United goals', 200], ['Golden Boots', 3], ['Haaland at City', 'NEVER']]}),
	question({who: 'haaland@2019', kit: 'united2019', number: 9}),
]);

/* ---------------- Sat 19 Dec: What if Milan held on in Istanbul? ---------------- */
const MIL = ['#fb090b', '#111111', '#ffffff', '#fb090b', '#111111'];
const MIL_LIV = ['#fb090b', '#111111', '#ffffff', '#c8102e', '#ffffff'];
export const milanIstanbul2005 = ep('MilanIstanbul2005', 'What if Milan held on in Istanbul?', VO_MILAN, [
	fly({stadium: 'ataturk', time: 'night', crowdColors: MIL_LIV, place: 'ISTANBUL · 2005', placeSub: 'CHAMPIONS LEAGUE FINAL', title: 'WHAT IF...', seed: 'milan-istanbul-2005'}),
	rivalReaction({who: 'gerrard@2005', kit: 'liverpool2005', expr: 'sad'}),
	headlineInsert({text: 'LIVERPOOL 3-3 MILAN', kicker: 'LIVERPOOL WIN 3-2 ON PENALTIES', who: 'maldini', kit: 'milan2005', expr: 'shock', pose: 'handsOnHead'}),
	{...locker({who: 'maldini', kit: 'milan2005', number: 3}, {who: 'kaka', kit: 'milan2005', number: 22, tag: 'KAKÁ'}, '#2a1414', '#fb090b', '#111111'), transition: 'whip'},
	...goalSequence({scorer: 'crespo', kit: 'milan2005', number: 11, keeper: 'dudek', keeperKit: 'gkYellow', oppKit: 'liverpool2005', stadium: 'ataturk', time: 'night', crowdColors: MIL, celebrate: 'pointSky', beaten: 'chip', lines: ['', '', '', '']}),
	trophyLift({who: 'maldini', kit: 'milan2005', number: 3, mates: [{who: 'kaka', number: 22}, {who: 'crespo', number: 11}], score: {home: 'MIL', away: 'LIV', hs: 4, as: 0, minute: 'FT', homeColor: '#fb090b', awayColor: '#c8102e'}, crowdColors: MIL, board: 'ISTANBUL 2005  •  '}),
	statReveal({who: 'maldini', kit: 'milan2005', number: 3, color: '#2a1414', rim: '#fb090b', rows: [['Milan European Cups', 8], ['Liverpool European Cups', 5], ['Miracle of Istanbul', 'NEVER']]}),
	question({who: 'maldini', kit: 'milan2005', number: 3}),
]);

/* ---------------- Sun 20 Dec: What if Ronaldinho joined Man United in 2003? ---------------- */
const MUN03 = ['#d8121b', '#ffffff', '#111111', '#d8121b'];
export const ronaldinhoUnited2003 = ep('RonaldinhoUnited2003', 'What if Ronaldinho joined Man United in 2003?', VO_DINHO, [
	fly({stadium: 'oldtrafford', time: 'day', crowdColors: MUN03, place: 'MANCHESTER · 2003', placeSub: 'SUMMER TRANSFER WINDOW', title: 'WHAT IF...', seed: 'ronaldinho-united-2003-b'}),
	rivalReaction({who: 'laporta', kit: 'suit', expr: 'angry'}),
	headlineInsert({text: 'RONALDINHO JOINS BARCA', kicker: '19 JULY 2003', who: 'ferguson@2003', kit: 'auto', expr: 'shock', pose: 'crossed'}),
	{...locker({who: 'ronaldinho@2003', kit: 'united2003', number: 10}, {who: 'ronaldo@2003', kit: 'united2003', number: 7, tag: 'RONALDO'}, '#3a1414', '#d8121b', '#ffffff'), transition: 'whip'},
	...goalSequence({scorer: 'ronaldinho@2003', kit: 'united2003', number: 10, keeper: 'keeper', keeperKit: 'gkGrey', oppKit: 'arsenal2000', stadium: 'oldtrafford', time: 'day', crowdColors: MUN03, celebrate: 'celebrate', beaten: 'post', lines: ['', '', '', '']}),
	trophyLift({who: 'ronaldinho@2003', kit: 'united2003', number: 10, mates: [{who: 'ronaldo@2003', number: 7}, {who: 'scholes', number: 18}], score: {home: 'MUN', away: 'ARS', hs: 2, as: 1, minute: 'FT', homeColor: '#d8121b', awayColor: '#b0102a'}, crowdColors: MUN03, board: 'PARIS 2006  •  '}),
	statReveal({who: 'ronaldinho@2003', kit: 'united2003', number: 10, color: '#3a1414', rim: '#ffd23f', rows: [['Ballon d’Or 2005', 'UNITED'], ['Champions Leagues', 2], ["Barça's 2006 double", 'GONE']]}),
	question({who: 'ronaldo@2003', kit: 'united2003', number: 7}),
]);

/* ---------------- Mon 21 Dec: What if Hurst's 1966 goal was disallowed? ---------------- */
const ENG_FRG = ['#d0161e', '#ffffff', '#111111', '#ffffff', '#1b2a6b'];
const FRG = ['#ffffff', '#111111', '#ffffff', '#d0161e', '#ffd23f'];
const hurstBar = goalSequence({scorer: 'hurst', kit: 'england1966', number: 10, keeper: 'keeper', keeperKit: 'gkBlack', oppKit: 'westgermany', time: 'day', crowdColors: ENG_FRG, beaten: 'barDown', mirror: true})[2];
// push toward a point right of the ball so the '≈ 6 CM SHORT' pill (drawn right of the line) stays in the 9:16 frame
const hurstFreeze = replayFreeze(hurstBar, {freezeAt: 0.68, ring: 'ball', measure: {from: 'ball', to: 'goalLine', label: '≈ 6 CM SHORT'}, label: 'OXFORD STUDY', zoomTo: 1.35, dur: 4});
export const hurstDisallowed1966 = ep('HurstDisallowed1966', "What if Hurst's 1966 goal was disallowed?", VO_HURST, [
	fly({stadium: 'wembley1966', time: 'day', crowdColors: ENG_FRG, place: 'WEMBLEY · 1966', placeSub: 'WORLD CUP FINAL', title: 'WHAT IF...', seed: 'hurst-wembley-1966'}),
	{...rivalReaction({who: 'hurst', kit: 'england1966', expr: 'shock'}), grade: 'retro'},
	{...hurstFreeze, freezeCam: {...hurstFreeze.freezeCam!, x: 520, y: 1560}, grade: 'retro', transition: 'whip'},
	headlineInsert({text: 'ENGLAND 4-2 W. GERMANY', kicker: 'WEMBLEY · 30 JULY 1966', who: 'seeler', kit: 'westgermany', expr: 'sad', pose: 'slump', time: 'day'}),
	{...locker({who: 'seeler', kit: 'westgermany', number: 9}, {who: 'beckenbauer', kit: 'westgermany', number: 4, tag: 'BECKENBAUER'}, '#1f2228', '#ffffff', '#111111'), transition: 'whip'},
	...goalSequence({scorer: 'haller', kit: 'westgermany', number: 8, keeper: 'keeper', keeperKit: 'gkYellow', oppKit: 'england1966', stadium: 'wembley1966', time: 'day', crowdColors: FRG, celebrate: 'armsUp', beaten: 'front', mirror: true, lines: ['', '', '', '']}),
	trophyLift({who: 'seeler', kit: 'westgermany', number: 9, mates: [{who: 'beckenbauer', number: 4}, {who: 'haller', number: 8}], score: {home: 'FRG', away: 'ENG', hs: 3, as: 2, minute: 'AET', homeColor: '#ffffff', awayColor: '#d0161e'}, crowdColors: FRG, time: 'day', board: 'WEMBLEY 1966  •  '}),
	statReveal({who: 'hurst', kit: 'england1966', number: 10, color: '#2a1416', rim: '#d0161e', rows: [['England World Cups', 0], ['W. Germany titles by 1966', 2], ['Wembley goal', 'NO GOAL']]}),
	question({who: 'hurst', kit: 'england1966', number: 10}),
]);

/* ---------------- Tue 22 Dec: What if Yamal joined Real Madrid? ---------------- */
const RMA = ['#ffffff', '#c9a227', '#ffffff', '#1b2a6b', '#ffffff'];
export const yamalReal = ep('YamalReal', 'What if Yamal joined Real Madrid?', VO_YAMAL, [
	fly({stadium: 'bernabeu2022', time: 'night', crowdColors: RMA, place: 'MADRID', placeSub: 'THE BILLION-EURO CLAUSE', title: 'WHAT IF...', seed: 'yamal-real-madrid'}),
	rivalReaction({who: 'laporta', kit: 'suit', expr: 'shock'}),
	headlineInsert({text: 'YAMAL SIGNS UNTIL 2031', kicker: 'THE NUMBER 10 IS HIS', who: 'yamal', kit: 'barca2024', expr: 'happy', pose: 'thumbsUp'}),
	{...locker({who: 'vinicius', kit: 'real2024', number: 7}, {who: 'yamal', kit: 'real2024', number: 19, tag: 'YAMAL'}, '#1b2236', '#ffffff', '#c9a227'), transition: 'whip'},
	...goalSequence({scorer: 'yamal', kit: 'real2024', number: 19, keeper: 'keeper', keeperKit: 'gkBlack', oppKit: 'barca2024', stadium: 'campnou', time: 'night', crowdColors: ['#a50044', '#004d98', '#edbb00', '#a50044'], celebrate: 'shush', beaten: 'front', flipStrike: true, mirror: true, lines: ['', '', '', '']}),
	trophyLift({who: 'yamal', kit: 'real2024', number: 19, mates: [{who: 'mbappe', number: 10}, {who: 'vinicius', number: 7}], score: {home: 'RMA', away: 'BAY', hs: 2, as: 1, minute: 'FT', homeColor: '#ffffff', awayColor: '#dc052d'}, crowdColors: RMA}),
	statReveal({who: 'yamal', kit: 'real2024', number: 19, color: '#1b2236', rim: '#c9a227', rows: [['Ballon d’Or', 3], ['Clásico goals', 19], ['Barça fans', 'HEARTBROKEN']]}),
	question({who: 'yamal', kit: 'real2024', number: 19}),
]);

export const SHORTS_W52: Episode[] = [higuainFinal2014, haalandUnited2019, milanIstanbul2005, ronaldinhoUnited2003, hurstDisallowed1966, yamalReal];
