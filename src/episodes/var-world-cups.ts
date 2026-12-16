/**
 * Long video (16:9, ~6:24): What If VAR Existed at Every World Cup?
 * v2: every shot is hand-directed in docs/var-shots.json (one entry per VO line, written by the director pass,
 * checked against docs/var-review.md). This file only interprets that plan:
 *   macro 'name' | 'name.N' (element N of an array macro) | 'replay(X)' (args.inner = X's args)
 *   any arg object of the form {macro, args, crop?} is built recursively (splitScreen a/b, varMonitor inner, replayFreeze shot)
 *   then: retime to the VO duration -> crop -> grade -> plan.ui / plan.acts / plan.patch (all in final shot seconds).
 */
import * as M from '../engine/macros';
import {retime} from '../engine/retime';
import type {Episode, Shot} from '../engine/types';
import PLAN from '../../docs/var-shots.json';
import VO from './vo/VarWorldCups.json';

type Spec = {macro: string; args?: Record<string, unknown>; crop?: Shot['crop'] | null; grade?: string | null};
type PlanShot = Spec & {i: number; line: string; dur: number; ui?: Record<string, unknown>[]; acts?: Record<string, unknown[]>; patch?: Record<string, unknown>};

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
	return {...shot, ...(crop ? {crop} : {}), ...(s.grade ? {grade: s.grade as never} : {})};
}
const expandUi = (u: Record<string, unknown>): Record<string, unknown> => {
	if (u.type !== 'tally' || u.items) return u;
	const fl = new Set((u.flipped as number[]) ?? []);
	const hot = new Set((u.hot as number[]) ?? []);
	const {flipped: _f, hot: _h, ...rest} = u;
	return {...rest, items: CUPS.map(([year, code, color]) => ({year, code, color, flipped: fl.has(year), hot: hot.has(year)}))};
};

export const varWorldCups: Episode = (() => {
	const plan = PLAN.shots as unknown as PlanShot[];
	if (plan.length !== VO.durs.length) throw new Error(`var-world-cups: ${plan.length} plan shots for ${VO.durs.length} VO lines`);
	const shots = retime(plan.map((p) => build(p)), VO.durs).map((s, i) => {
		const p = plan[i];
		let out: Shot = {...s, say: VO.lines[i]};
		if (p.acts) out = {...out, actors: (out.actors ?? []).map((a) => {
			const id = (a as {id?: string; who: string}).id ?? (a as {who: string}).who;
			return p.acts![id] ? {...a, acts: p.acts![id]} : a;
		}) as Shot['actors']};
		if (p.patch) out = {...out, ...(p.patch as Partial<Shot>)};
		if (p.ui?.length) {
			let ui = p.ui.map(expandUi);
			// var 'at' is relative to the overlay's own start; the plan wrote it in shot seconds
			ui = ui.map((u) => (u.type === 'var' && typeof u.at === 'number' && typeof u.t === 'number' && u.at > (u.t as number) ? {...u, at: (u.at as number) - (u.t as number)} : u));
			// name tags never sit over the contact moment of an incident
			const hit = (p.args as {contactAt?: number} | undefined)?.contactAt;
			if (p.macro === 'duel' && typeof hit === 'number')
				ui = ui.map((u) => {
					if (u.type !== 'lowerThird') return u;
					const t0 = (u.t as number) ?? 0;
					const d0 = (u.dur as number) ?? 2.4;
					if (t0 + d0 < hit - 0.2 || t0 > hit + 1.2) return u;
					if (p.dur - (hit + 1.2) >= 1.2) return {...u, t: hit + 1.2, dur: Math.min(d0, p.dur - hit - 1.2)};
					return hit - 0.2 - t0 >= 0.8 ? {...u, dur: hit - 0.2 - t0} : {...u, t: 0, dur: Math.max(0.8, hit - 0.2)};
				});
			// one banner at a time: no score bug while a VAR review pill or split-screen labels are on screen
			if (ui.some((u) => u.type === 'var') || p.macro === 'splitScreen') ui = ui.filter((u) => u.type !== 'bug');
			out = {...out, ui: [...(out.ui ?? []), ...(ui as Shot['ui'] & object)]};
		}
		return out;
	});
	return {
		id: 'VarWorldCups',
		title: 'What If VAR Existed at Every World Cup?',
		format: 'horizontal',
		audio: {voice: 'vo/VarWorldCups.mp3', music: 'music/VarWorldCups.mp3', musicVolume: 0.35},
		words: VO.words as Episode['words'],
		shots,
	};
})();
