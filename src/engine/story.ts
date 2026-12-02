/**
 * Story engine: a Short is a story TYPE (moment / transfer / legend) told in six BEATS
 * (hook → setup → turn → consequence → stats → question). Each beat has a library of
 * 4–6 directed variants; a seed picks one per beat, so Shorts stop sharing the same shot chain.
 * `buildWeek` guarantees no two Shorts of a week share the same beat sequence.
 */
import type {ExprName} from '../rig/expressions';
import {
	clockShot,
	contractSigning,
	crowdCutaway,
	flyover,
	goalSequence,
	headlineInsert,
	refereeCall,
	portrait,
	pressConference,
	question,
	replay,
	rivalReaction,
	splitScreen,
	statReveal,
	tactics,
	trophyLift,
	versus,
} from './macros';
import type {Episode, GradeName, Shot} from './types';
import type {PlayerCam} from '../world/camPaths';

export type StoryType = 'moment' | 'transfer' | 'legend';
/** what the turning point is: a goal (default), a miss, a save, a referee's call or an off-pitch verdict */
export type TurnKind = 'goal' | 'miss' | 'save' | 'ref' | 'verdict';
export const BEATS = ['hook', 'setup', 'turn', 'consequence', 'stats', 'question'] as const;
export type Beat = (typeof BEATS)[number];

type Who = {who: string; kit: string; number?: number | string; name?: string};

export type StorySpec = {
	/** what and where, shown on screen and required in the opening lines: "1998 WORLD CUP FINAL" */
	event?: string;
	/** full team names for the context card: ["BRAZIL", "FRANCE"] (hero's side first) */
	teams?: [string, string];
	/** score at the moment the story turns (before the hero's goal); default 0-0 */
	scoreBefore?: [number, number];
	id: string;
	title: string;
	type: StoryType;
	seed?: string;
	hero: Who;
	/** rival / foil (the keeper beaten, the club left behind, the GOAT compared to) */
	rival?: Who;
	coach?: Who;
	mates?: Who[];
	keeper?: Who;
	/** transfer: kit of the new club (hero.kit is the old one) */
	newKit?: string;
	oppKit?: string;
	stadium: string;
	time?: 'day' | 'dusk' | 'night';
	crowdColors?: string[];
	year: string;
	place: string;
	/** headline of the real event (hook) and of the alternate one (consequence) */
	realHeadline?: string;
	altHeadline?: string;
	paper?: string;
	clock?: {from: number; to: number; label?: string};
	score?: {home: string; away: string; hs: number; as: number; homeColor?: string; awayColor?: string};
	stats: [string, string | number][];
	labels?: [string, string];
	celebrate?: Parameters<typeof goalSequence>[0]['celebrate'];
	/** spoken lines per beat; assigned in order to the beat's shots */
	lines?: Partial<Record<Beat, string[]>>;
	grade?: GradeName;
	accent?: string;
	/** position in the week (set by buildWeek; rotates run camera, finish and keeper shot) */
	slot?: number;
	/** false = in the new timeline the hero LOSES (consequence shows the rival winning) */
	heroWins?: boolean;
	/** kind of turning point (default goal) */
	turn?: TurnKind;
	/** referee decision for turn 'ref' */
	call?: {card?: 'yellow' | 'red'; point?: 'spot' | 'away'; reaction?: ExprName};
	/** pin a variant for a beat (id from VARIANTS) */
	force?: Partial<Record<Beat, string>>;
};

/** kind: shots of the same kind (fly = 3D flyover, split, headline, crowd) appear at most once per Short */
type V = {id: string; brief?: string; /** static opener: picked only when no action hook is left */ slow?: boolean; turnKind?: TurnKind; heroWin?: boolean; kind?: 'fly' | 'split' | 'headline' | 'crowd' | 'clock' | 'versus' | 'press' | 'strike'; types?: StoryType[]; needs?: (s: StorySpec) => boolean; build: (s: StorySpec, seed: string) => Shot[]};

const kitOf = (s: StorySpec) => (s.type === 'transfer' && s.newKit ? s.newKit : s.hero.kit);
const heroIn = (s: StorySpec, kit = kitOf(s)) => ({who: s.hero.who, kit, number: s.hero.number});
const name = (w?: Who) => (w ? (w.name ?? w.who.split('@')[0].toUpperCase()) : '');
const crowd = (s: StorySpec) => s.crowdColors ?? ['#ffd23f', '#ffffff', '#e63946'];
const tod = (s: StorySpec) => s.time ?? 'night';
/** both line-ups waiting for kick-off in stadium flyovers */
const teamsOf = (s: StorySpec) => (s.oppKit ? {home: s.hero.kit, away: s.oppKit, hero: {who: s.hero.who, number: s.hero.number}} : undefined);

/* ----------------------------------- library ----------------------------------- */

export const VARIANTS: Record<Beat, V[]> = {
	hook: [
		{
			// flash-forward: the climax strike frozen in the first second, then the story rewinds
			id: 'coldStrike', brief: 'cold open: hero mid-strike (flash-forward), impact + WHAT IF title', kind: 'strike' as const,
			types: ['moment', 'legend'],
			build: (s, sd) => {
				const strike = goalSeq(s, `${sd}|cold`)[1];
				return [{...strike, dur: 1.6, speed: 0.5, beat: undefined, fx: [{type: 'flash', t: 0, dur: 0.12}, {type: 'impact', t: 0.15}], ui: [{type: 'stamp', text: `WHAT IF · ${s.year}`, t: 0.2}], transition: 'whip'}];
			},
		},
		{id: 'flyTitle', slow: true, brief: '3D drone flyover of the stadium, WHAT IF title', kind: 'fly', build: (s, sd) => [flyover({stadium: s.stadium, time: tod(s), crowdColors: s.crowdColors, seed: sd, title: 'WHAT IF...', sub: `${s.place} · ${s.year}`, teams: teamsOf(s)})]},
		{id: 'headlineReal', brief: 'newspaper headline of the REAL event over the hero looking crushed', kind: 'headline', needs: (s) => !!s.realHeadline, build: (s) => [headlineInsert({text: s.realHeadline!, kicker: s.paper ?? s.year, who: s.hero.who, kit: s.hero.kit, expr: 'dread', pose: 'slump'})]},
		{id: 'clockCold', brief: 'match clock ticking over a tense hero close-up', kind: 'clock', types: ['moment'], needs: (s) => !!s.clock, build: (s) => [clockShot({...heroIn(s, s.hero.kit), ...s.clock!, time: tod(s), crowdColors: s.crowdColors, label: s.clock!.label ?? `${s.place} · ${s.year}`})]},
		{
			id: 'splitRealAlt', brief: 'split screen: REAL (hero sad) | WHAT IF (hero celebrating)', kind: 'split',
			build: (s) => [
				splitScreen({
					a: portrait({...heroIn(s, s.hero.kit), pose: 'slump', expr: 'sad', set: {type: 'bokeh', time: 'dusk'}}),
					b: portrait({...heroIn(s), pose: 'fistPump', expr: 'joy', set: {type: 'bokeh', time: 'night'}}),
					labels: s.labels ?? ['REAL', 'WHAT IF'],
					colors: ['#9fb3c8', '#ffd23f'],
				}),
			],
		},
		{id: 'crowdYear', slow: true, brief: 'fans in the stands + WHAT IF title', kind: 'crowd', build: (s) => [crowdCutaway({colors: crowd(s), time: tod(s), patch: {ui: [{type: 'title', text: 'WHAT IF...', sub: s.year, t: 0.2, y: 260}]}})]},
		{
			id: 'coldClose', brief: 'hero close-up in the stadium, year stamp + name strap',
			build: (s) => [
				{
					...portrait({...heroIn(s, s.hero.kit), pose: 'breathe', expr: 'focused', expr2: 'determined', frame: 'cu', dur: 2.2, set: {type: 'stadium', time: tod(s), crowd: s.crowdColors, blur: 6, hype: 0.3}}),
					ui: [{type: 'stamp', text: s.year, t: 0.1}],
					transition: 'zoom',
				},
			],
		},
	],
	setup: [
		{
			id: 'locker', brief: 'locker room: hero worried, team-mate reassures',
			build: (s) => {
				const m = s.mates?.[0];
				return [
					{
						dur: 2.6,
						set: {type: 'locker', color: '#2a1d16'},
						actors: [
							{who: s.hero.who, kit: s.hero.kit, number: s.hero.number, x: m ? 360 : 540, y: 1700, turn: m ? 0.35 : 0, acts: [{t: 0, pose: 'thinking', expr: 'worried', look: [0.4, 0.2]}, {t: 1.4, pose: 'confident', expr: 'determined'}]},
							...(m ? [{who: m.who, kit: m.kit, number: m.number, x: 770, y: 1690, turn: -0.4, acts: [{t: 0, pose: 'idle' as const, expr: 'worried' as ExprName, look: [-0.8, 0.2] as [number, number]}, {t: 1.0, pose: 'thumbsUp' as const, expr: 'grin' as ExprName}]}] : []),
						],
						camera: m ? [{t: 0, frame: 'two', on: [s.hero.who, m.who], zoom: 1.15}, {t: 2.6, frame: 'two', on: [s.hero.who, m.who], zoom: 1.3}] : [{t: 0, frame: 'ms', on: s.hero.who}, {t: 2.6, frame: 'mcu', on: s.hero.who}],
						ui: [{type: 'stamp', text: s.year, t: 0.1, dur: 2.2}],
						transition: 'whip',
					},
				];
			},
		},
		{id: 'press', kind: 'press', brief: 'coach at a press conference', needs: (s) => !!s.coach, build: (s) => [pressConference({who: s.coach!.who, kit: s.coach!.kit, expr: 'smug'})]},
		{
			id: 'tunnel', brief: 'hero and mates walk out of the tunnel (from behind)',
			build: (s) => {
				const ms = (s.mates ?? []).slice(0, 2);
				const xs = ms.length === 2 ? [280, 540, 800] : ms.length === 1 ? [380, 700] : [540];
				const all = [s.hero, ...ms];
				const order = ms.length === 2 ? [ms[0], s.hero, ms[1]] : all;
				return [
					{
						dur: 2.8,
						set: {type: 'tunnel'},
						actors: order.map((w, i) => ({who: w.who, kit: w === s.hero ? kitOf(s) : w.kit, number: w.number, x: xs[i], y: w === s.hero ? 1720 : 1660, turn: 1.64, acts: [{t: 0, pose: 'walk' as const, expr: 'focused' as ExprName}]})),
						camera: [{t: 0, x: 540, y: 1300, zoom: 1.12}, {t: 2.8, x: 540, y: 1260, zoom: 1.04, ease: 'out'}],
						transition: 'whip',
					},
				];
			},
		},
		{
			id: 'tactics', brief: 'tactics board, hero’s run drawn on the pitch',
			types: ['moment', 'transfer'],
			build: (s) => [
				tactics({
					stadium: s.stadium,
					home: {kit: kitOf(s), formation: '433'},
					away: {kit: s.oppKit ?? 'chelsea2005', formation: '442'},
					players: [{who: s.hero.who, kit: kitOf(s), number: s.hero.number, path: [{t: 0, at: [-6, 6]}, {t: 3.4, at: [18, -2]}]}],
					ball: [{t: 0, at: [-5, 0.11, 6]}, {t: 3.4, at: [19, 0.11, -2]}],
				}),
			],
		},
		{id: 'versus', brief: 'VS card: hero vs rival', kind: 'versus', needs: (s) => !!s.rival, build: (s) => [versus({left: heroIn(s), right: {who: s.rival!.who, kit: s.rival!.kit, number: s.rival!.number}, leftName: name(s.hero), rightName: name(s.rival)})]},
		{id: 'signing', brief: '2 shots: signs the contract (with coach) / grin close-up', types: ['transfer'], build: (s) => contractSigning({who: s.hero.who, kit: kitOf(s), witness: s.coach?.who, witnessKit: s.coach?.kit, year: s.year})},
	],
	turn: [
		{id: 'goal', brief: '4 shots: run (3D) / strike / keeper beaten / celebration', build: (s, sd) => goalSeq(s, sd)},
		{
			id: 'goalReplay', brief: '4 shots: run / strike / keeper beaten / TV replay of the strike',
			build: (s, sd) => {
				const g = goalSeq(s, sd);
				return [g[0], g[1], g[2], replay(g[1], {label: 'REPLAY'})];
			},
		},
		{
			id: 'clockGoal', brief: '4 shots: match clock / strike / keeper beaten / celebration', kind: 'clock',
			needs: (s) => !!s.clock,
			build: (s, sd) => {
				const g = goalSeq(s, sd);
				return [clockShot({...heroIn(s), ...s.clock!, time: tod(s), crowdColors: s.crowdColors, dur: 2.0}), g[1], g[2], g[3]];
			},
		},
		{
			id: 'goalCrowd', brief: '4 shots: run / strike / keeper beaten / fans go wild', kind: 'crowd',
			build: (s, sd) => {
				const g = goalSeq(s, sd);
				return [g[0], g[1], g[2], crowdCutaway({colors: crowd(s), time: tod(s)})];
			},
		},
		{
			id: 'goalSplit', brief: '4 shots: run / strike / keeper beaten / split: hero celebrates | rival shocked', kind: 'split',
			needs: (s) => !!s.rival,
			build: (s, sd) => {
				const g = goalSeq(s, sd);
				return [
					g[0],
					g[1],
					g[2],
					splitScreen({
						a: portrait({...heroIn(s), pose: s.celebrate ?? 'armsUp', expr: 'joy', set: {type: 'bokeh', time: 'night', crowd: s.crowdColors}}),
						b: portrait({who: s.rival!.who, kit: s.rival!.kit, number: s.rival!.number, pose: 'slump', expr: 'shock', set: {type: 'bokeh', time: 'dusk'}}),
						dir: 'h',
						dur: 2.4,
					}),
				];
			},
		},
		// ---- turning points that are not goals
		{id: 'missWide', turnKind: 'miss', kind: 'crowd', brief: '4 shots: run / strike / ball flashes wide (keeper relieved) / fans in despair', build: (s, sd) => {
			const g = goalSeq({...s, beat: 'wide'} as StorySpec, sd);
			return [g[0], g[1], g[2], crowdCutaway({colors: crowd(s), time: tod(s), mood: 'despair'})];
		}},
		{id: 'missReplay', turnKind: 'miss', brief: '4 shots: run / strike / ball wide / TV replay of the strike', build: (s, sd) => {
			const g = goalSeq({...s, beat: 'wide'} as StorySpec, sd);
			return [g[0], g[1], g[2], replay(g[1], {label: 'REPLAY'})];
		}},
		{id: 'saveHero', turnKind: 'save', brief: '4 shots: run / strike / keeper saves / hero hands on head', build: (s, sd) => {
			const g = goalSeq({...s, beat: 'saved'} as StorySpec, sd);
			return [g[0], g[1], g[2], portrait({...heroIn(s), pose: 'handsOnHead', expr: 'dread', dur: 2.2})];
		}},
		{id: 'saveCrowd', turnKind: 'save', kind: 'crowd', brief: '4 shots: run / strike / keeper saves / fans groan', build: (s, sd) => {
			const g = goalSeq({...s, beat: 'saved'} as StorySpec, sd);
			return [g[0], g[1], g[2], crowdCutaway({colors: crowd(s), time: tod(s), mood: 'despair'})];
		}},
		{id: 'refCall', turnKind: 'ref', brief: '2 shots: referee whistles (card / points) / hero reacts', build: (s) => refereeCall({...heroIn(s), card: s.call?.card, point: s.call?.point, reaction: s.call?.reaction, time: tod(s), crowdColors: s.crowdColors})},
		{id: 'refClock', turnKind: 'ref', kind: 'clock', needs: (s) => !!s.clock, brief: '3 shots: match clock / referee whistles (card / points) / hero reacts', build: (s) => [clockShot({...heroIn(s), ...s.clock!, time: tod(s), crowdColors: s.crowdColors, dur: 2.0}), ...refereeCall({...heroIn(s), card: s.call?.card, point: s.call?.point, reaction: s.call?.reaction, time: tod(s), crowdColors: s.crowdColors})]},
		{id: 'verdictPaper', turnKind: 'verdict', kind: 'headline', needs: (s) => !!s.altHeadline, brief: '2 shots: newspaper with the new verdict / hero celebrates in the locker room', build: (s) => [
			headlineInsert({text: s.altHeadline!, kicker: s.paper ?? s.year, who: s.hero.who, kit: s.hero.kit, expr: 'shock', pose: 'thinking', time: 'night'}),
			{...portrait({...heroIn(s, s.hero.kit), pose: 'fistPump', expr: 'joy', set: {type: 'locker', color: '#2a1d16'}, dur: 2.2}), transition: 'whip'},
		]},
		{id: 'verdictPress', turnKind: 'verdict', kind: 'press', needs: (s) => !!s.coach, brief: '2 shots: coach announces at the press table / hero relieved', build: (s) => [
			pressConference({who: s.coach!.who, kit: s.coach!.kit, expr: 'happy'}),
			{...portrait({...heroIn(s, s.hero.kit), pose: 'armsUp', expr: 'joy', dur: 2.2}), transition: 'zoom'},
		]},
	],
	consequence: [
		{id: 'trophy', heroWin: true, brief: 'trophy lift with team-mates, final score', build: (s) => [trophyLift({who: s.hero.who, kit: kitOf(s), number: s.hero.number, mates: s.mates?.map((m) => ({who: m.who, number: m.number})), score: s.score ? {...s.score, minute: 'FT'} : undefined, crowdColors: s.crowdColors, time: tod(s), board: `${s.place} ${s.year}  •  `})]},
		{id: 'rival', heroWin: true, brief: 'rival close-up, upset', needs: (s) => !!s.rival, build: (s) => [rivalReaction({who: s.rival!.who, kit: s.rival!.kit, expr: 'sad'})]},
		{id: 'headlineAlt', brief: 'newspaper headline of the NEW timeline, hero grins', kind: 'headline', needs: (s) => !!s.altHeadline, build: (s) => [headlineInsert({text: s.altHeadline!, kicker: s.paper ?? s.year, who: s.hero.who, kit: kitOf(s), expr: 'grin', pose: 'thumbsUp', time: 'night'})]},
		{id: 'fans', heroWin: true, brief: 'fans celebrating in the stands', kind: 'crowd', build: (s) => [crowdCutaway({colors: crowd(s), time: tod(s), dur: 2.2})]},
		{id: 'pressGrin', kind: 'press', heroWin: true, brief: 'hero grinning at a press conference', build: (s) => [pressConference({who: s.hero.who, kit: kitOf(s), expr: 'grin'})]},
		{
			id: 'splitFates', heroWin: true, brief: 'split: hero lifts the trophy | rival slumps', kind: 'split',
			needs: (s) => !!s.rival,
			build: (s) => [
				splitScreen({
					a: portrait({...heroIn(s), pose: 'lift', expr: 'laugh', hold: 'trophy', set: {type: 'bokeh', time: 'night', crowd: s.crowdColors}}),
					b: portrait({who: s.rival!.who, kit: s.rival!.kit, number: s.rival!.number, pose: 'slump', expr: 'sad', set: {type: 'bokeh', time: 'dusk'}}),
					labels: [name(s.hero), name(s.rival)],
				}),
			],
		},
		{id: 'rivalTrophy', heroWin: false, needs: (s) => !!s.rival, brief: 'the rival lifts the trophy instead', build: (s) => [trophyLift({who: s.rival!.who, kit: s.rival!.kit, number: s.rival!.number, crowdColors: s.crowdColors, time: tod(s), board: `${s.place} ${s.year}  •  `})]},
		{id: 'heroSlump', heroWin: false, brief: 'hero sits slumped, fans in despair behind', build: (s) => [{...portrait({...heroIn(s), pose: 'slump', expr: 'sad', set: {type: 'bokeh', time: 'dusk', crowd: s.crowdColors}, dur: 2.4}), cues: [{t: 0, id: 'crowd_despair', gain: -8}], transition: 'cut'}]},
		{id: 'splitLosers', heroWin: false, kind: 'split', needs: (s) => !!s.rival, brief: 'split: rival celebrates | hero slumps', build: (s) => [splitScreen({a: portrait({who: s.rival!.who, kit: s.rival!.kit, number: s.rival!.number, pose: 'armsUp', expr: 'joy', set: {type: 'bokeh', time: 'night', crowd: s.crowdColors}}), b: portrait({...heroIn(s), pose: 'slump', expr: 'sad', set: {type: 'bokeh', time: 'dusk'}}), labels: [name(s.rival), name(s.hero)]})]},
	],
	stats: [
		{id: 'card', brief: 'stat card next to the hero', build: (s) => [statReveal({who: s.hero.who, kit: kitOf(s), number: s.hero.number, rows: s.stats})]},
		{
			id: 'orbitCounter', brief: '3D orbit of the stadium with a counting number + stats', kind: 'fly',
			build: (s, sd) => {
				const [label, val] = s.stats[0];
				const n = typeof val === 'number' ? val : parseInt(String(val), 10);
				return [
					{
						...flyover({stadium: s.stadium, time: tod(s), crowdColors: s.crowdColors, style: 'orbit', seed: `${sd}|stats`, dur: 3.0}),
						ui: [{type: 'stat', title: 'ALT TIMELINE', rows: s.stats, t: 0.3, y: 330}],
						transition: 'whip',
						fx: [],
					},
				];
			},
		},
		{
			id: 'versusStats', brief: 'VS card with the stat table', kind: 'versus',
			needs: (s) => !!s.rival,
			build: (s) => [{...versus({left: heroIn(s), right: {who: s.rival!.who, kit: s.rival!.kit, number: s.rival!.number}, leftName: name(s.hero), rightName: name(s.rival)}), ui: [{type: 'stat', title: 'ALT TIMELINE', rows: s.stats, t: 0.15, y: 150}]}],
		},
		{
			id: 'headlineStats', brief: 'stat card, cool studio',
			build: (s) => [{...statReveal({who: s.hero.who, kit: kitOf(s), number: s.hero.number, rows: s.stats, color: '#10324a', rim: '#7ee0ff'}), transition: 'zoom'}],
		},
	],
	question: [
		{id: 'point', brief: 'hero points at the viewer (CTA)', build: (s) => [question({who: s.hero.who, kit: kitOf(s), number: s.hero.number})]},
		{
			id: 'splitWho', brief: 'split hero | rival, YOUR CALL?', kind: 'split',
			needs: (s) => !!s.rival,
			build: (s) => [
				{
					...splitScreen({
						a: portrait({...heroIn(s), pose: 'pointViewer', expr: 'sly'}),
						b: portrait({who: s.rival!.who, kit: s.rival!.kit, number: s.rival!.number, pose: 'crossed', expr: 'smug'}),
						labels: [name(s.hero), name(s.rival)],
						dur: 3.2,
					}),
					ui: [{type: 'title', text: 'YOUR CALL?', t: 0.6, y: 1000}],
				},
			],
		},
		{id: 'flyOut', brief: '3D rise over the stadium, YOUR CALL?', kind: 'fly', build: (s, sd) => [{...flyover({stadium: s.stadium, time: tod(s), crowdColors: s.crowdColors, style: 'rise', seed: `${sd}|out`, title: 'YOUR CALL?', dur: 3.2, teams: teamsOf(s)}), fx: [{type: 'fadeOut', dur: 0.4}]}]},
		{
			id: 'mirror', brief: 'hero shrugs then points at the viewer, studio',
			build: (s) => [
				{
					...portrait({...heroIn(s), pose: 'shrug', expr: 'happy', pose2: 'pointViewer', expr2: 'sly', frame: 'mcu', dur: 3.2, set: {type: 'studio', color: '#20123a', rim: '#ffd23f'}}),
					speaker: s.hero.who,
					transition: 'zoom',
				},
			],
		},
	],
};

// run cameras that read well for a lone attacker; rotated by the Short's slot in the week so neighbours differ
const CAMS: PlayerCam[] = ['lowChase', 'frontal', 'track', 'orbit', 'follow'];
const FINISH = ['shoot', 'header', 'volley'] as const;
const BEATEN = ['net', 'front', 'post', 'chip'] as const;
/** variation index: the slot in the week when built by buildWeek, otherwise from the seed */
const vi = (s: StorySpec, sd: string, key: string) => (s.slot !== undefined ? s.slot : hash(`${sd}|${key}`));

const goalSeq = (s: StorySpec, sd: string) =>
	goalSequence({
		scorer: s.hero.who,
		kit: kitOf(s),
		number: s.hero.number,
		keeper: s.keeper?.who,
		keeperKit: s.keeper?.kit,
		oppKit: s.oppKit,
		stadium: s.stadium,
		time: tod(s),
		crowdColors: s.crowdColors,
		celebrate: s.celebrate,
		runCam: CAMS[(vi(s, sd, 'cam') * 2) % CAMS.length],
		finish: FINISH[vi(s, sd, 'finish') % FINISH.length],
		flipStrike: vi(s, sd, 'flip') % 2 === 1,
		mirror: (vi(s, sd, 'side') + 1) % 2 === 1,
		beaten: (s as StorySpec & {beat?: 'saved' | 'wide'}).beat ?? BEATEN[vi(s, sd, 'beaten') % BEATEN.length],
		lines: ['', '', '', ''],
	});

/* ---------------------------------- picking ---------------------------------- */

const hash = (str: string) => {
	let h = 2166136261;
	for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
	return h >>> 0;
};

const PALETTES: {grade: GradeName; accent: string}[] = [
	// alternating cold / warm so neighbouring Shorts of a week never look alike
	{grade: 'teal', accent: '#2fe6d6'},
	{grade: 'gold', accent: '#ffd23f'},
	{grade: 'cool', accent: '#7ec8ff'},
	{grade: 'dusk', accent: '#ff8a5c'},
	{grade: 'night', accent: '#b8f05a'},
	{grade: 'retro', accent: '#ffb347'},
];

/** Usable variants of a beat for this story, in a seeded order. */
const options = (s: StorySpec, beat: Beat, seed: string) => {
	const ok = VARIANTS[beat].filter((v) => (!v.types || v.types.includes(s.type)) && (!v.needs || v.needs(s)) && (beat !== 'turn' || (v.turnKind ?? 'goal') === (s.turn ?? 'goal')) && (beat !== 'consequence' || v.heroWin === undefined || v.heroWin === (s.heroWins !== false)));
	return ok.map((v) => ({v, k: hash(`${seed}|${beat}|${v.id}`) / 2 ** 32 + (v.slow ? 1 : 0)})).sort((a, b) => a.k - b.k).map((x) => x.v);
};

export const signature = (ids: string[]) => ids.join('>');

/**
 * Pick one variant per beat (seeded order). Constraints: the sequence is unused this week, no shot kind
 * twice in one Short; hook, turn and question avoid every earlier Short of the week (relaxed to
 * just the previous Short when the library runs out).
 */
export const pickBeats = (s: StorySpec, used: Set<string> = new Set(), earlier: string[][] = []): string[] => {
	const seed = s.seed ?? s.id;
	const opts = BEATS.map((b) => (s.force?.[b] ? VARIANTS[b].filter((v) => v.id === s.force![b]) : options(s, b, seed)));
	const pick: V[] = [];
	const ok = (): boolean => {
		const kinds = pick.map((v) => v.kind).filter(Boolean);
		return new Set(kinds).size === kinds.length;
	};
	let avoid = earlier;
	const walk = (i: number): string[] | null => {
		if (i === BEATS.length) {
			const ids = pick.map((v) => v.id);
			return used.has(signature(ids)) ? null : ids;
		}
		for (const v of opts[i]) {
			if ((i === 0 || i === 2 || i === 5) && opts[i].length > 1 && avoid.some((b) => b[i] === v.id)) continue;
			pick.push(v);
			const r = ok() ? walk(i + 1) : null;
			pick.pop();
			if (r) return r;
		}
		return null;
	};
	let r = walk(0);
	if (!r) {
		avoid = earlier.slice(-1);
		r = walk(0);
	}
	if (!r) throw new Error(`story ${s.id}: no valid beat sequence left`);
	return r;
};

const assignLines = (shots: Shot[], lines: string[] | undefined) => shots.map((sh, i) => ({...sh, say: lines?.[i] ?? sh.say ?? ''}));

/** Build an episode from a story spec. */
export const buildStory = (s: StorySpec, used?: Set<string>, earlier?: string[][], palIndex?: number): Episode & {beats: string[]} => {
	const seed = s.seed ?? s.id;
	const ids = pickBeats(s, used, earlier);
	const pal = PALETTES[(palIndex ?? hash(`${seed}|palette`)) % PALETTES.length];
	const grade = s.grade ?? pal.grade;
	const shots: Shot[] = [];
	BEATS.forEach((b, i) => {
		const v = VARIANTS[b].find((x) => x.id === ids[i])!;
		const built = assignLines(v.build(s, `${seed}|${b}`), s.lines?.[b]).map((sh) => ({...sh, beat: b}));
		shots.push(...built);
	});
	// always-on context: TV score bug (teams, score, minute, competition) on match beats, and a context card
	// ("1998 WORLD CUP FINAL / BRAZIL vs FRANCE · PARIS") on the first story shot, so nobody wonders what game this is
	if (s.score) {
		const [b0, b1] = s.scoreBefore ?? [0, 0];
		const turnIdx = shots.map((sh, k) => (sh.beat === 'turn' ? k : -1)).filter((k) => k >= 0);
		const lastTurn = turnIdx[turnIdx.length - 1];
		const scored = (s.turn ?? 'goal') === 'goal' && s.heroWins !== false;
		const bigUi = new Set(['score', 'versus', 'headline', 'splitLabel', 'stat', 'counter']);
		shots.forEach((sh, k) => {
			if (!['hook', 'setup', 'turn'].includes(sh.beat ?? '') || (['locker', 'press'].includes(sh.set.type) || (sh.set.type === 'studio' && !sh.arena)) || (sh.ui ?? []).some((u) => bigUi.has(u.type))) return;
			const after = scored && k === lastTurn;
			const min = s.clock && sh.beat === 'turn' ? `${s.clock.to}'` : undefined;
			shots[k] = {...sh, ui: [...(sh.ui ?? []), {type: 'bug', home: s.score!.home, away: s.score!.away, hs: after ? b0 + 1 : b0, as: b1, minute: min, event: s.event, homeColor: s.score!.homeColor, awayColor: s.score!.awayColor, t: 0}]};
		});
	}
	if (s.event) {
		const k = shots.findIndex((sh) => sh.beat === 'setup');
		const at = k >= 0 ? k : 0;
		const names = s.teams ?? (s.score ? [s.score.home, s.score.away] : undefined);
		shots[at] = {...shots[at], ui: [...(shots[at].ui ?? []).filter((u) => u.type !== 'lowerThird'), {type: 'lowerThird', text: s.event, sub: names ? `${names[0]} vs ${names[1]} · ${s.place}` : s.place, t: 0.1, y: 1920 * 0.17}]};
	}
	// episode palette on neutral sets; rooms (locker, tunnel, press) keep their own warm/cool look
	const graded = shots.map((sh) => (sh.grade || ['locker', 'tunnel', 'press'].includes(sh.set.type) ? sh : {...sh, grade}));
	if (graded[0]) graded[0] = {...graded[0], transition: 'cut'};
	// own score per Short: node scripts/music.mjs <Id> writes public/music/<Id>.mp3
	return {id: s.id, title: s.title, shots: graded, accent: s.accent ?? pal.accent, beats: ids, audio: {music: `music/${s.id}.mp3`, musicVolume: 0.45}};
};

/** Build a week's Shorts: unique beat sequences, alternating hooks, a different palette for each Short. */
export const buildWeek = (specs: StorySpec[]) => {
	const used = new Set<string>();
	const earlier: string[][] = [];
	const p0 = hash(specs.map((x) => x.id).join('|'));
	return specs.map((s, i) => {
		const ep = buildStory({...s, slot: s.slot ?? i}, used, earlier, p0 + i);
		const sig = signature(ep.beats);
		if (used.has(sig)) throw new Error(`duplicate beat sequence in week: ${s.id}`);
		used.add(sig);
		earlier.push(ep.beats);
		return ep;
	});
};

/** Human-readable plan: which variant each beat got and what its shots show (write the lines from this). */
export const planText = (s: StorySpec, beats: string[]) =>
	BEATS.map((b, i) => {
		const v = VARIANTS[b].find((x) => x.id === beats[i])!;
		const sd = `${s.seed ?? s.id}|${b}`;
		const fin = b === 'turn' && v.id.startsWith('goal') ? ` [finish: ${FINISH[vi(s, sd, 'finish') % FINISH.length]}, keeper beaten: ${BEATEN[vi(s, sd, 'beaten') % BEATEN.length]}]` : '';
		return `${b.padEnd(12)} ${v.id.padEnd(14)} ${v.brief ?? ''}${fin}`;
	}).join(String.fromCharCode(10));
