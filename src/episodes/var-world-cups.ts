/**
 * Long video (16:9, ~6:24): What If VAR Existed at Every World Cup?
 * Script + per-line visual notes: docs/var-script.json. Voice: tools/vo/long.py -> vo/VarWorldCups.json.
 * Each script line becomes one shot, picked from its visual note by keyword (see pick()).
 */
import {crowdCutaway, flyover, goalSequence, portrait, refereeCall, trophyLift} from '../engine/macros';
import {retime} from '../engine/retime';
import type {Episode, Shot} from '../engine/types';
import SCRIPT from '../../docs/var-script.json';
import VO from './vo/VarWorldCups.json';

type P = {who: string; kit: string; number: number};
type Ch = {
	stadium: string;
	time: 'day' | 'dusk' | 'night';
	crowd: string[];
	place: string;
	hero: P; // the player the moment is about
	other: P; // opponent / victim
	keeper: string;
	keeperKit: string;
	beaten: 'net' | 'saved' | 'post' | 'wide' | 'front';
	score?: {home: string; away: string; hs: number; as: number; minute?: string; homeColor: string; awayColor: string};
	winner?: P; // who lifted the real trophy
};
const RETRO = 'retro';
const C: Record<string, Ch> = {
	c2_1966: {stadium: 'highbury', time: 'day', crowd: ['#d0161e', '#ffffff', '#111111'], place: 'WEMBLEY · 1966', hero: {who: 'extra6', kit: 'england1966', number: 10}, other: {who: 'extra2', kit: 'westgermany', number: 5}, keeper: 'keeper', keeperKit: 'gkGrey', beaten: 'post', score: {home: 'ENG', away: 'FRG', hs: 2, as: 2, minute: "101'", homeColor: '#d0161e', awayColor: '#ffffff'}, winner: {who: 'extra6', kit: 'england1966', number: 6}},
	c3_1974: {stadium: 'signaliduna', time: 'day', crowd: ['#ff7a00', '#ffffff', '#111111'], place: 'MUNICH · 1974', hero: {who: 'extra7', kit: 'westgermany', number: 9}, other: {who: 'extra3', kit: 'netherlands1974', number: 14}, keeper: 'keeper', keeperKit: 'gkYellow', beaten: 'net', score: {home: 'FRG', away: 'NED', hs: 0, as: 1, minute: "25'", homeColor: '#ffffff', awayColor: '#ff7a00'}, winner: {who: 'extra7', kit: 'westgermany', number: 5}},
	c4_1982: {stadium: 'stadedefrance', time: 'night', crowd: ['#1f3d8c', '#ffffff', '#111111'], place: 'SEVILLE · 1982', hero: {who: 'schumacher', kit: 'gkGreen', number: 1}, other: {who: 'extra4', kit: 'france1998', number: 3}, keeper: 'schumacher', keeperKit: 'gkGreen', beaten: 'front', score: {home: 'FRG', away: 'FRA', hs: 1, as: 1, minute: "57'", homeColor: '#ffffff', awayColor: '#1f3d8c'}, winner: {who: 'extra1', kit: 'italy1994', number: 20}},
	c5_1986: {stadium: 'soccercity', time: 'day', crowd: ['#8fd0ff', '#ffffff', '#ffffff'], place: 'MEXICO CITY · 1986', hero: {who: 'maradona', kit: 'argentina1994', number: 10}, other: {who: 'extra5', kit: 'england1986', number: 1}, keeper: 'keeper', keeperKit: 'gkGrey', beaten: 'net', score: {home: 'ARG', away: 'ENG', hs: 0, as: 0, minute: "51'", homeColor: '#8fd0ff', awayColor: '#ffffff'}, winner: {who: 'maradona', kit: 'argentina1994', number: 10}},
	c6_1990: {stadium: 'lusail', time: 'night', crowd: ['#ffffff', '#111111', '#8fd0ff'], place: 'ROME · 1990', hero: {who: 'voller', kit: 'westgermany', number: 9}, other: {who: 'extra4', kit: 'argentina1994', number: 4}, keeper: 'keeper', keeperKit: 'gkYellow', beaten: 'net', score: {home: 'FRG', away: 'ARG', hs: 0, as: 0, minute: "85'", homeColor: '#ffffff', awayColor: '#8fd0ff'}, winner: {who: 'voller', kit: 'westgermany', number: 9}},
	c7_rapid: {stadium: 'soccercity', time: 'night', crowd: ['#e0161e', '#ffffff', '#1f5fbf'], place: 'KOREA & GERMANY · 2002-06', hero: {who: 'extra7', kit: 'spain2002', number: 9}, other: {who: 'extra3', kit: 'korea2002', number: 4}, keeper: 'keeper', keeperKit: 'gkGreen', beaten: 'net', winner: {who: 'extra1', kit: 'italy1994', number: 3}},
	c8_myths: {stadium: 'stadedefrance', time: 'night', crowd: ['#1f3d8c', '#1f5fbf', '#ffffff'], place: 'BERLIN · 2006', hero: {who: 'zidane', kit: 'france1998', number: 10}, other: {who: 'suarez', kit: 'uruguay2010', number: 9}, keeper: 'keeper', keeperKit: 'gkGreen', beaten: 'net', winner: {who: 'extra1', kit: 'spain2010', number: 6}},
};
const CUPS: [number, string, string][] = [[1930,'URU','#5ab4e6'],[1934,'ITA','#1f5fbf'],[1938,'ITA','#1f5fbf'],[1950,'URU','#5ab4e6'],[1954,'FRG','#444'],[1958,'BRA','#1a9b4b'],[1962,'BRA','#1a9b4b'],[1966,'ENG','#d0161e'],[1970,'BRA','#1a9b4b'],[1974,'FRG','#444'],[1978,'ARG','#5aa9e6'],[1982,'ITA','#1f5fbf'],[1986,'ARG','#5aa9e6'],[1990,'FRG','#444'],[1994,'BRA','#1a9b4b'],[1998,'FRA','#1f3d8c'],[2002,'BRA','#1a9b4b'],[2006,'ITA','#1f5fbf'],[2010,'ESP','#c8102e'],[2014,'GER','#444']];
const FLIP_AFTER: Record<string, number[]> = {c2_1966: [1966], c3_1974: [1974], c5_1986: [1986], c6_1990: [1990], c7_rapid: [2002, 2006]};
const tally = (flipped: Set<number>, hot?: number[]) => ({type: 'tally' as const, items: CUPS.map(([year, code, color]) => ({year, code, color, flipped: flipped.has(year), hot: hot?.includes(year)})), y: 1080 * 0.42});

const studio = (ui: Shot['ui'], dur = 2.5): Shot => ({dur, set: {type: 'studio', color: '#0b1030', rim: '#2fe6d6'} as never, ui, transition: 'cut'});

export const varWorldCups: Episode = (() => {
	const chapters = SCRIPT.chapters as {id: string; title: string; year: number | null; match: string | null; lines: string[]; visuals: string[]; verdict: string | null}[];
	const flipped = new Set<number>();
	const shots: Shot[] = [];
	let n = 0;
	chapters.forEach((ch, ci) => {
		const c = C[ch.id] ?? C.c2_1966;
		const run = goalSequence({scorer: c.hero.who, kit: c.hero.kit, number: c.hero.number, keeper: c.keeper, keeperKit: c.keeperKit, oppKit: c.other.kit, stadium: c.stadium, time: c.time, crowdColors: c.crowd, finish: 'shoot', beaten: c.beaten, lines: ['', '', '', '']} as never) as Shot[];
		const ref = refereeCall({who: c.other.who, kit: c.other.kit, number: c.other.number, time: c.time, crowdColors: c.crowd} as never);
		let g = 0;
		let r = 0;
		ch.visuals.forEach((vis, li) => {
			const v = vis.toLowerCase();
			let s: Shot;
			const verdict = /stamp: ([a-z ]+)/i.exec(vis)?.[1]?.trim().toUpperCase() ?? (/verdict stamp/i.test(vis) ? ch.verdict ?? 'CHECKING' : undefined);
			if (li === 0 && ch.year) {
				s = {...flyover({stadium: c.stadium, time: c.time, crowdColors: c.crowd, title: '', place: c.place} as never), ui: [{type: 'chapter', year: String(ch.year), title: ch.title, sub: ch.match ?? undefined, n: ++n, of: 8}]};
			} else if (/tally|cups? flip|question mark|20 cups|cups on the strip|strip/.test(v)) {
				for (const y of FLIP_AFTER[ch.id] ?? []) flipped.add(y);
				if (ch.id === 'c9_recount') [1966, 1974, 1986, 1990, 2002, 2006].forEach((y) => flipped.add(y));
				s = studio([tally(new Set(flipped), FLIP_AFTER[ch.id])]);
			} else if (verdict || /monitor|checking|varreview|var·|review/.test(v)) {
				s = {...ref[r++ % 2], ui: [{type: 'var', verdict: verdict ?? ch.verdict ?? 'CHECKING', at: 1.0}]};
			} else if (/trophy|lifting|cabinet/.test(v)) {
				const w = c.winner ?? c.hero;
				s = trophyLift({who: w.who, kit: w.kit, number: w.number, mates: [{who: 'extra3', number: 4}, {who: 'extra8', number: 8}], crowdColors: c.crowd, time: c.time});
			} else if (/scoreboard|clock|extra time/.test(v) && c.score) {
				s = {...crowdCutaway({colors: c.crowd, time: c.time, mood: 'despair'}), ui: [{type: 'score', ...c.score}]};
			} else if (/\bref\b|referee|linesman|whistle/.test(v)) {
				s = ref[r++ % 2];
			} else if (/shot|header|spot kick|kick|falls|fall|fist|jump|collision|dribble|running|bar|goal|line|ball/.test(v)) {
				s = run[Math.min(3, 1 + (g++ % 3))];
			} else if (/crowd|roar|stadium|wide shot/.test(v)) {
				s = crowdCutaway({colors: c.crowd, time: c.time, mood: 'joy'});
			} else {
				s = portrait({...(li % 2 ? c.other : c.hero), pose: li % 2 ? 'handsOnHead' : 'confident', expr: li % 2 ? 'shock' : 'focused', frame: 'mcu', set: {type: 'stadium', time: c.time, crowd: c.crowd, blur: 6}} as never);
			}
			if (['c2_1966', 'c3_1974', 'c4_1982', 'c5_1986', 'c6_1990'].includes(ch.id)) s = {...s, grade: RETRO as never};
			if (c.score && !s.ui?.length && ch.year) s = {...s, ui: [{type: 'bug', ...c.score, event: ch.title}]};
			shots.push({...s, crop: s.crop});
		});
		void ci;
	});
	return {
		id: 'VarWorldCups',
		title: SCRIPT.title,
		format: 'horizontal',
		audio: {voice: 'vo/VarWorldCups.mp3', music: 'music/VarWorldCups.mp3', musicVolume: 0.35},
		words: VO.words as Episode['words'],
		shots: retime(shots, VO.durs).map((s, i) => ({...s, say: VO.lines[i]})),
	};
})();
