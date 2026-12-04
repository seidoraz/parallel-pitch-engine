/**
 * The channel's signature Short: real event → what happened → "Now... a Parallel Pitch" → alt history → loop.
 * Episodes give the shots of the real moment and the alt moment; this adds the opener, brand sting, loop shot,
 * score bug and context card, voice/music, retiming and the loop tail.
 */
import {brandSting, portrait} from './macros';
import {retime, withLoop} from './retime';
import type {Episode, Shot} from './types';

type Expr = NonNullable<Parameters<typeof portrait>[0]['expr']>;
type Pose = NonNullable<Parameters<typeof portrait>[0]['pose']>;

export type Bug = {home: string; away: string; hs: number; as: number; minute?: string; event: string; homeColor: string; awayColor: string};
type Who = {who: string; kit: string; number: number | string};
type VoFile = {durs: number[]; words: unknown[]; lines: string[]};

export const bugUi = (b: Bug, hs = b.hs, as = b.as, minute = b.minute) => ({type: 'bug' as const, ...b, hs, as, minute, t: 0});
/** add the score bug to a shot (optionally with a new score/minute) */
export const withBug = (s: Shot, b: Bug, hs?: number, as?: number, minute?: string): Shot => ({...s, ui: [...(s.ui ?? []), bugUi(b, hs, as, minute)]});

export const signature = (o: {
	id: string;
	title: string;
	vo: VoFile;
	hero: Who;
	/** stadium set used for the opener and loop close-ups */
	stand: {type: 'stadium'; time: 'day' | 'dusk' | 'night'; crowd: string[]; blur?: number; hype?: number};
	bug: Bug;
	card: {text: string; sub: string};
	/** shots of the real moment (bug already added by the caller where needed) */
	real: Shot[];
	/** shots of the alternate moment, ending on the payoff */
	alt: Shot[];
	openPose?: Pose;
	openExpr?: Expr;
}): Episode => {
	const opener: Shot = {
		...portrait({...o.hero, pose: o.openPose ?? 'confident', expr: o.openExpr ?? 'focused', frame: 'mcu', dur: 2.2, set: {...o.stand, blur: 6}}),
		ui: [bugUi(o.bug), {type: 'lowerThird' as const, text: o.card.text, sub: o.card.sub, t: 0.05, y: 1920 * 0.17}],
		fx: [{type: 'flash', t: 0, dur: 0.1}],
	};
	const loop: Shot = portrait({...o.hero, pose: 'breathe', expr: o.openExpr ?? 'focused', frame: 'cu', dur: 1.8, set: {...o.stand, blur: 8}});
	const shots = [opener, ...o.real, brandSting(), ...o.alt, loop];
	if (shots.length !== o.vo.lines.length) throw new Error(`${o.id}: ${shots.length} shots but ${o.vo.lines.length} lines`);
	return {
		id: o.id,
		title: o.title,
		audio: {voice: `vo/${o.id}.mp3`, music: `music/${o.id}.mp3`, musicVolume: 0.45},
		words: o.vo.words as Episode['words'],
		shots: withLoop(retime(shots.map((s, i) => ({...s, say: o.vo.lines[i] ?? ''})), o.vo.durs)),
	};
};
