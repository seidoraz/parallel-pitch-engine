/**
 * Long video (16:9, ~6:24): What If VAR Existed at Every World Cup?
 * v2: every shot is hand-directed in docs/var-shots-v6.json (one entry per VO line, written by the director pass,
 * checked against docs/var-review.md). This file only interprets that plan:
 *   macro 'name' | 'name.N' (element N of an array macro) | 'replay(X)' (args.inner = X's args)
 *   any arg object of the form {macro, args, crop?} is built recursively (splitScreen a/b, varMonitor inner, replayFreeze shot)
 *   then: retime to the VO duration -> crop -> grade -> plan.acts / plan.patch / plan.remove / plan.add / plan.ui /
 *   plan.punch / plan.beat (all in final shot seconds) -> plan.cuts (one VO line split into 2-3 shots).
 * v6 plan keys (reference: docs/ENGINE-V6.md):
 *   add     {fx?, sfx?, cues?, shake?, marks?, ui?, props?}: APPENDED to the macro's arrays (patch replaces them)
 *   remove  {cues?: CueId[], fx?: string[], ui?: string[]}: drop the macro's own cues / fx / ui of these kinds first
 *   punch   [{t, mul, rot?}]: jump-cut reframes on word times
 *   cuts    [{at, macro?, args?, crop?, grade?, camera?, ui?, add?, remove?, punch?, acts?, patch?, transition?, beat?, stingAt?}]
 *   beat    music beat / mood of the shot;  stingAt [s]: music hits
 */
import * as M from '../engine/macros';
import {retime} from '../engine/retime';
import {warpTime} from '../engine/sceneMath';
import type {Episode, Shot} from '../engine/types';
import PLAN from '../../docs/var-shots-v6.json';
import VO from './vo/VarWorldCups6.json';

/** `filter`: CSS filter on the built shot (e.g. a split half's replay tint; replay() sets its own, this overrides it) */
type Spec = {macro: string; args?: Record<string, unknown>; crop?: Shot['crop'] | null; grade?: string | null; filter?: string};
type Obj = Record<string, unknown>;
type Punch = {t: number; mul: number; rot?: number};
type Add = {fx?: Obj[]; sfx?: Obj[]; cues?: Obj[]; shake?: Obj[] | number; marks?: Obj[]; ui?: Obj[]; props?: Obj[]};
type Remove = {cues?: string[]; fx?: string[]; ui?: string[]};
/** what a shot (or a cut segment) may carry on top of its macro */
type Dress = {ui?: Obj[]; acts?: Record<string, unknown[]>; patch?: Obj; add?: Add; remove?: Remove; punch?: Punch[]; beat?: string; stingAt?: number[]};
type Cut = Partial<Spec> & Dress & {at: number; camera?: Obj[]; transition?: Shot['transition']};
export type PlanShot = Spec & Dress & {i: number; line: string; dur: number; cuts?: Cut[]};

const CUPS: [number, string, string][] = [[1930,'URU','#5ab4e6'],[1934,'ITA','#1f5fbf'],[1938,'ITA','#1f5fbf'],[1950,'URU','#5ab4e6'],[1954,'FRG','#555'],[1958,'BRA','#1a9b4b'],[1962,'BRA','#1a9b4b'],[1966,'ENG','#d0161e'],[1970,'BRA','#1a9b4b'],[1974,'FRG','#555'],[1978,'ARG','#5aa9e6'],[1982,'ITA','#1f5fbf'],[1986,'ARG','#5aa9e6'],[1990,'FRG','#555'],[1994,'BRA','#1a9b4b'],[1998,'FRA','#1f3d8c'],[2002,'BRA','#1a9b4b'],[2006,'ITA','#1f5fbf'],[2010,'ESP','#c8102e'],[2014,'GER','#555']];
const CROPS = PLAN.cropDefaults as unknown as Record<string, unknown>;
const macros = M as unknown as Record<string, (...a: unknown[]) => Shot | Shot[]>;

const isSpec = (v: unknown): v is Spec => !!v && typeof v === 'object' && !Array.isArray(v) && typeof (v as Spec).macro === 'string';
const resolveArgs = (a: unknown): unknown => {
	if (isSpec(a)) return build(a);
	if (Array.isArray(a)) return a.map(resolveArgs);
	if (a && typeof a === 'object') return Object.fromEntries(Object.entries(a).map(([k, v]) => [k, resolveArgs(v)]));
	return a;
};
const cropFor = (s: Spec): Shot['crop'] | undefined => {
	if (s.crop) return s.crop;
	const key = s.macro === 'portrait' ? `portrait.${(s.args?.frame as string) ?? 'mcu'}` : s.macro;
	const c = CROPS[key];
	if (c && typeof c === 'object') return c as Shot['crop'];
	if (key in CROPS) return undefined; // null: crop ignored (3D) or owned by the macro
	return undefined;
};
function build(s: Spec): Shot {
	const rep = /^replay\((.+)\)$/.exec(s.macro);
	let shot: Shot;
	if (rep) {
		const a = (s.args ?? {}) as {inner: Spec; speed?: number; label?: string};
		shot = macros.replay(build({...a.inner, macro: rep[1]}), {speed: a.speed, label: a.label}) as Shot;
	} else {
		const [name, idx] = s.macro.split('.');
		const fn = macros[name];
		if (!fn) throw new Error(`var-world-cups: unknown macro "${name}"`);
		const out = fn(resolveArgs(s.args ?? {}));
		shot = Array.isArray(out) ? out[Number(idx ?? 0)] : out;
		if (!shot) throw new Error(`var-world-cups: ${s.macro} returned nothing`);
	}
	const crop = cropFor(s);
	return {...shot, ...(crop ? {crop} : {}), ...(s.grade ? {grade: s.grade as never} : {}), ...(s.filter ? {filter: s.filter} : {})};
}
/** tally: `flipped` years start as "?", `flips: [{year, t}]` flip on screen at shot second t, `hot` years are outlined */
const expandUi = (u: Record<string, unknown>): Record<string, unknown> => {
	if (u.type !== 'tally' || u.items) return u;
	const fl = new Set((u.flipped as number[]) ?? []);
	const hot = new Set((u.hot as number[]) ?? []);
	const t0 = (u.t as number) ?? 0;
	const flips = new Map(((u.flips as {year: number; t: number}[]) ?? []).map((f) => [f.year, f.t - t0]));
	const {flipped: _f, hot: _h, flips: _fl, ...rest} = u;
	return {...rest, items: CUPS.map(([year, code, color]) => ({year, code, color, flipped: fl.has(year), hot: hot.has(year), ...(flips.has(year) ? {flipAt: flips.get(year)} : {})}))};
};

/** real shot seconds -> the shot's fx clock (speed + warp) */
const fxClock = (s: Shot, r: number) => warpTime(s.warp, r * (s.speed ?? 1));

/** plan ui: tally years -> items (flips animate), plan times (shot seconds) -> overlay-relative sub-times */
const prepUi = (list: Obj[]): Obj[] =>
	list.map(expandUi).map((u) => {
		const t0 = (u.t as number) ?? 0;
		// var 'at' is relative to the overlay's own start; the plan wrote it in shot seconds
		if (u.type === 'var' && typeof u.at === 'number' && typeof u.t === 'number' && u.at > t0) return {...u, at: (u.at as number) - t0};
		if (u.type === 'stat' && Array.isArray(u.rowAt)) return {...u, rowAt: (u.rowAt as number[]).map((x) => x - t0)};
		if (u.type === 'counter' && typeof u.at === 'number') return {...u, at: (u.at as number) - t0};
		if (u.type === 'decide') {
			const {freeze: _f, ...rest} = u;
			return {...rest, ...(typeof u.countAt === 'number' ? {countAt: (u.countAt as number) - t0} : {}), ...(typeof u.revealAt === 'number' ? {revealAt: (u.revealAt as number) - t0} : {})};
		}
		return u;
	});

const KIND = (x: unknown) => (typeof x === 'string' ? x : ((x as Obj)?.type as string) ?? ((x as Obj)?.id as string));
/** remove → add: the macro keeps its own work and the plan appends to it */
const dress = (shot: Shot, d: Dress, opts: {shift?: number; plan?: PlanShot} = {}): Shot => {
	const sh = opts.shift ?? 0;
	let out: Shot = shot;
	if (d.acts) out = {...out, actors: (out.actors ?? []).map((a) => {
		const id = (a as {id?: string}).id;
		const who = typeof a.who === 'string' ? a.who : undefined;
		const acts = (id && d.acts![id]) || (who && d.acts![who]);
		return acts ? {...a, acts} : a;
	}) as Shot['actors']};
	if (d.patch) out = {...out, ...(d.patch as Partial<Shot>)};
	if (d.remove) {
		const r = d.remove;
		const o = out as unknown as Obj;
		const res: Obj = {...o};
		if (r.cues) res.cues = ((o.cues as Obj[]) ?? []).filter((c) => !r.cues!.includes(c.id as string));
		if (r.fx) res.fx = ((o.fx as unknown[]) ?? []).filter((f) => !r.fx!.includes(KIND(f)));
		if (r.ui) res.ui = ((o.ui as Obj[]) ?? []).filter((u) => !r.ui!.includes(u.type as string));
		out = res as unknown as Shot;
	}
	const add = d.add ?? {};
	const at = (x: Obj, conv?: (t: number) => number): Obj => (typeof x.t === 'number' ? {...x, t: conv ? conv((x.t as number) + sh) : (x.t as number) + sh} : x);
	const o = out as unknown as Obj;
	const res: Obj = {...o};
	const cat = (k: string, items: Obj[]) => {
		const cur = o[k];
		res[k] = [...(Array.isArray(cur) ? cur : cur != null ? [cur] : []), ...items];
	};
	if (add.fx) cat('fx', add.fx.map((f) => (typeof f === 'string' ? f : at(f, (t) => fxClock(out, t)))) as Obj[]);
	if (add.sfx) cat('sfx', add.sfx.map((x) => at(x)));
	if (add.cues) cat('cues', add.cues.map((x) => at(x)));
	if (add.marks) cat('marks', add.marks.map((x) => at(x)));
	if (add.props) cat('props', add.props);
	if (add.shake !== undefined) {
		// a constant shake becomes one key over the whole shot, so timed hits can be appended to it
		const base = typeof o.shake === 'number' ? [{t: 0, amt: o.shake, dur: out.dur + (out.offset ?? 0) + 1}] : ((o.shake as Obj[]) ?? []);
		const list = typeof add.shake === 'number' ? [{t: 0, amt: add.shake, dur: out.dur}] : add.shake;
		res.shake = [...base, ...list.map((x) => at(x, (t) => fxClock(out, t)))];
	}
	out = res as unknown as Shot;
	// plan ui (+ add.ui): the same rules as the plan's ui
	const uiIn = [...(d.ui ?? []), ...(add.ui ?? [])].map((u) => at(u));
	if (uiIn.length) {
		let ui = prepUi(uiIn);
		const p = opts.plan;
		// name tags never sit over the contact moment of an incident
		const hit = (p?.args as {contactAt?: number} | undefined)?.contactAt;
		if (p && p.macro === 'duel' && typeof hit === 'number')
			ui = ui.map((u) => {
				if (u.type !== 'lowerThird') return u;
				const t0 = (u.t as number) ?? 0;
				const d0 = (u.dur as number) ?? 2.4;
				if (t0 + d0 < hit - 0.2 || t0 > hit + 1.2) return u;
				if (p.dur - (hit + 1.2) >= 1.2) return {...u, t: hit + 1.2, dur: Math.min(d0, p.dur - hit - 1.2)};
				return hit - 0.2 - t0 >= 0.8 ? {...u, dur: hit - 0.2 - t0} : {...u, t: 0, dur: Math.max(0.8, hit - 0.2)};
			});
		// one banner at a time: no score bug while a VAR review pill or split-screen labels are on screen
		if (ui.some((u) => u.type === 'var') || out.split) ui = ui.filter((u) => u.type !== 'bug');
		out = {...out, ui: [...(out.ui ?? []), ...(ui as Shot['ui'] & object)]};
		// "YOU'RE THE VAR": the picture freezes when the decision overlay comes up (unless freeze: false)
		const dec = uiIn.find((u) => u.type === 'decide' && u.freeze !== false);
		if (dec && out.freezeAt === undefined && !out.split) out = {...out, freezeAt: fxClock(out, (dec.t as number) ?? 0)};
	}
	if (d.punch?.length) out = {...out, punch: [...(out.punch ?? []), ...d.punch.map((q) => ({...q, t: q.t + sh}))].sort((a, b) => a.t - b.t)};
	if (d.beat) out = {...out, beat: d.beat};
	if (d.stingAt) out = {...out, stingAt: d.stingAt};
	return out;
};

/** split one VO line into segments: a cut with `macro` is its own shot, one without continues the plan shot from `at` */
const expandCuts = (main: Shot, cuts: Cut[]): Shot[] => {
	const cs = [...cuts].sort((a, b) => a.at - b.at);
	const D = main.dur;
	const bounds = [...cs.map((c) => c.at), D];
	const head: Shot[] = cs[0].at > 0.001 ? [{...main, dur: cs[0].at, stingAt: main.stingAt?.filter((h) => h < cs[0].at)}] : [];
	const segs = cs.map((c, k) => {
		const at = c.at;
		const len = bounds[k + 1] - at;
		if (len <= 0.05) throw new Error(`var-world-cups: cut at ${at} leaves ${len.toFixed(2)} s`);
		const first = at <= 0.001;
		if (c.macro) {
			const built = retime([build(c as Spec)], [len])[0];
			const seg = dress({...built, transition: c.transition ?? (first ? main.transition : 'cut'), say: first ? main.say : undefined, sayAt: first ? main.sayAt : undefined, beat: main.beat}, c);
			return c.camera ? {...seg, camera: c.camera as Shot['camera']} : seg;
		}
		// continuation: the plan shot from `at` on; new camera keys / crop / grade / overlays are in segment seconds
		let seg: Shot = {...main, offset: at, dur: len, transition: c.transition ?? 'cut', say: first ? main.say : undefined, stingAt: main.stingAt?.map((h) => h - at).filter((h) => h >= 0 && h < len)};
		if (c.crop) seg = {...seg, crop: c.crop as Shot['crop']};
		if (c.grade) seg = {...seg, grade: c.grade as Shot['grade']};
		if (c.camera) seg = {...seg, camera: (c.camera as Shot['camera'])!.map((key) => ({...key, t: fxClock(main, at + key.t)}))};
		return dress(seg, c, {shift: at});
	});
	return [...head, ...segs];
};

/** interpret a plan: one entry per VO line (durs = the VO line lengths), cuts expanded after the retime */
export const planShots = (plan: PlanShot[], durs: number[], lines: string[]): Shot[] => {
	if (plan.length !== durs.length) throw new Error(`var-world-cups: ${plan.length} plan shots for ${durs.length} VO lines`);
	// every line ends on the frame nearest its VO end: the cut segments of a line are rounded to frames one by one,
	// so without this the picture drifts against the voice (v6: up to 0.15 s late by the end); the last segment of
	// each line absorbs the rounding
	const fps = 30;
	let cum = 0;
	return retime(plan.map((p) => build(p)), durs).flatMap((s, i) => {
		const p = plan[i];
		const out = dress({...s, say: lines[i]}, p, {plan: p});
		const segs = p.cuts?.length ? expandCuts(out, p.cuts) : [out];
		const want = Math.round((cum + durs[i]) * fps) - Math.round(cum * fps);
		cum += durs[i];
		const have = segs.reduce((a, x) => a + Math.max(1, Math.round(x.dur * fps)), 0);
		const last = segs[segs.length - 1];
		const lf = Math.max(1, Math.round(last.dur * fps)) + want - have;
		if (lf < 1) throw new Error(`var-world-cups: line ${i}: last segment too short to absorb frame rounding`);
		segs[segs.length - 1] = {...last, dur: lf / fps};
		return segs;
	});
};

/**
 * music identity per chapter (docs/var-edit2.md §3.2, docs/var-retention2.md P2): key / tempo offsets from the
 * seed's root and bpm, level offsets (myths −3 dB, rapid fire +2 dB, recount +3 dB), the 1982 / myths block piano-led
 */
const CHAPTER_MUSIC: Record<string, {key: number; bpm: number; db: number; style?: 'piano'}> = {
	c0_hook: {key: 0, bpm: 0, db: 0},
	c1_rules: {key: 0, bpm: 0, db: 0},
	c2_1966: {key: -2, bpm: 0, db: 0},
	c3_1974: {key: 3, bpm: -6, db: 0},
	c4_nochange: {key: -4, bpm: -10, db: -3, style: 'piano'},
	c5_1986: {key: 1, bpm: 4, db: 0},
	c6_1990: {key: -2, bpm: 0, db: 0},
	c7_rapid: {key: 5, bpm: 10, db: 2},
	c8_recount: {key: 0, bpm: 6, db: 3},
};
/** chapter starts on the frame grid: the first shot of a line is the one that carries `say` */
const chapterStarts = (shots: Shot[], fps = 30): number[] => {
	const firstLine = VO.chapters.map((c) => VO.chapters.slice(0, VO.chapters.indexOf(c)).reduce((a, x) => a + x.n, 0));
	const out: number[] = [];
	let line = -1, f = 0;
	for (const s of shots) {
		if (s.say !== undefined) {
			line++;
			if (firstLine.includes(line)) out.push(f / fps);
		}
		f += Math.max(1, Math.round(s.dur * fps));
	}
	if (out.length !== VO.chapters.length) throw new Error(`var-world-cups: found ${out.length} chapter starts for ${VO.chapters.length} chapters`);
	return out;
};

export const varWorldCups: Episode = (() => {
	// the full-time whistle is a punctuation mark: once per chapter at most, never twice in a row
	let lastWhistle = -1e9, t = 0;
	const shots = planShots(PLAN.shots as unknown as PlanShot[], VO.durs, VO.lines).map((s) => {
		const start = t; t += s.dur;
		if (!(s.actors ?? []).some((a) => (a as {hold?: string}).hold === 'trophy')) return s;
		if (start - lastWhistle < 30) return {...s, quietTrophy: true};
		lastWhistle = start; return s;
	});
	return {
		id: 'VarWorldCups',
		title: 'What If VAR Existed at Every World Cup?',
		format: 'horizontal',
		audio: {voice: 'vo/VarWorldCups6.mp3', music: 'music/VarWorldCups.mp3', musicVolume: 0.5, duckDb: -6},
		words: VO.words as Episode['words'],
		shots,
		chapters: chapterStarts(shots).map((start, i) => ({id: VO.chapters[i].id, start, ...CHAPTER_MUSIC[VO.chapters[i].id]})),
	};
})();
