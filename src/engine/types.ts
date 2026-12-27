import type {ShotCue} from './sound';
import type {Kit, Look} from './character/types';
import type {ExprName as ExpressionName} from '../rig/expressions';
import type {PoseName3 as PoseName} from '../rig/poses';
import type {FxSpec} from './fx/Fx';
import type {PropSpec} from './props';
import type {SetName} from './sets';
import type {UiSpec} from './ui/Overlays';
import type {EaseName} from './util';
import type {CamMove} from '../world/camPaths';

/** A change of pose / expression / gaze at time t (seconds, shot-local). */
export type Act = {
	/** start this pose at full strength, without blending from the previous one (for a cut in mid-action) */
	snap?: boolean;
	t: number;
	pose?: PoseName;
	expr?: ExpressionName;
	/** gaze, -1..1 each */
	look?: [number, number];
	/** head turn -1..1 (fake 3/4 view) */
	turn?: number;
	facing?: 1 | -1;
};

export type Move = {t: number; x?: number; y?: number; scale?: number; ease?: EaseName};

export type ActorSpec = {
	/** id used by camera `on`, `speaker`, etc. Defaults to `who` if it's a string. */
	id?: string;
	/** key in CAST or an inline Look */
	who: string | Look;
	/** key in KITS or an inline Kit; number can be overridden with `number` */
	kit: string | Kit;
	number?: number | string;
	x: number;
	/** feet position; defaults to the set's floor */
	y?: number;
	/** default 1.5 */
	scale?: number;
	facing?: 1 | -1;
	turn?: number;
	moves?: Move[];
	acts?: Act[];
	/** time ranges (s) when the mouth moves. `speaker` on the shot fills this automatically. */
	talk?: [number, number][];
	/** name tag above the head; true = cast name */
	tag?: boolean | string;
	tagColor?: string;
	/** object in the right hand */
	hold?: 'trophy' | 'ballondor' | 'contract' | 'phone' | 'medal' | 'ball';
	/** slide in from off-screen */
	enter?: {from: 'left' | 'right' | 'bottom' | 'top'; at?: number; dur?: number};
	/**
	 * mystery figure: the whole actor (kit, face, held object) is filled with `color` (default near-black) with a thin
	 * rim light of `rim` (default cold white) on the upper-right edge; `true` = defaults
	 */
	silhouette?: boolean | {color?: string; rim?: string};
	exit?: {to: 'left' | 'right' | 'bottom'; at: number; dur?: number};
	/** moved like a cut-out: no walking while he travels (posters, seated people, camera tricks) */
	glide?: boolean;
	/** arm that pulls or carries something: it stays down and back instead of swinging */
	carry?: 'l' | 'r';
};

export type Framing = 'wide' | 'full' | 'ms' | 'mcu' | 'cu' | 'ecu' | 'two';

export type CamKey = {
	t: number;
	/** multiplies the preset/explicit zoom (replays push in) */
	zoomMul?: number;
	/** framing preset relative to actor `on` (or two actors for 'two') */
	frame?: Framing;
	on?: string | [string, string];
	x?: number;
	y?: number;
	zoom?: number;
	rot?: number;
	ease?: EaseName;
};

export type ShakeKey = {t: number; amt: number; dur?: number};

export type ArenaSpec = {
	stadium: string;
	time?: 'day' | 'dusk' | 'night';
	/** 0..1 seats filled */
	crowd?: number;
	crowdColors?: string[];
	cam: CamMove;
	players?: {who: string; kit: string | Kit; number?: number | string; path: {t: number; at: [number, number]}[]; pose?: string; expr?: string}[];
	ball?: {t: number; at: [number, number, number]}[];
	/** keep the ball at the lead dribbler's feet (default true when the first player dribbles/runs) */
	ballAtFeet?: boolean;
};

export type Shot = {
	/** seconds */
	dur: number;
	/** 2D set (ignored when `arena` is given) */
	set: {type: SetName; [k: string]: unknown};
	/**
	 * bespoke director scene (src/scenes registry): a hand-written React/SVG component replaces set + actors + camera.
	 * Consecutive shots with the same `scene` share one clock (`sceneAt` = episode second this shot starts at), so a
	 * scene can run as ONE continuous take across many voice lines while captions, music beats and cues stay per line.
	 */
	scene?: string;
	sceneAt?: number;
	/** 3D stadium shot with a flying camera (drone orbit, dive, flyover, top-down, follow) */
	arena?: ArenaSpec;
	actors?: ActorSpec[];
	camera?: CamKey[];
	/** constant shake amount, or timed hits */
	shake?: number | ShakeKey[];
	/** subtle always-on camera drift (0 = locked off). Default 0.6 */
	handheld?: number;
	props?: PropSpec[];
	fx?: FxSpec[];
	/** colour grade; default picks one from the set and time of day ('none' turns it off) */
	grade?: GradeName;
	ui?: UiSpec[];
	/** caption / voice line for this shot */
	say?: string;
	/** actor id whose mouth moves while `say` is spoken */
	speaker?: string;
	/** when `say` starts inside the shot (s). Default 0.15 */
	sayAt?: number;
	/**
	 * how this shot appears. 'wipe' = broadcast replay stinger: an accent band sweeps across the cut (starts 0.2 s
	 * before it, on the outgoing shot) with `wipeLabel` (default "PARALLEL PITCH · REPLAY"); automatic whoosh.
	 */
	transition?: 'cut' | 'flash' | 'whip' | 'fade' | 'zoom' | 'glitch' | 'wipe';
	wipeLabel?: string;
	/**
	 * jump-cut punch-ins/outs inside the shot: from real shot second `t` on, the framing is multiplied by `mul`
	 * (zoom about the centre of the visible window) and turned by `rot` degrees. Cumulative and hard (1-frame reframe).
	 * Works on 2D and 3D (arena) shots; UI overlays are not affected.
	 */
	punch?: {t: number; mul: number; rot?: number}[];
	/**
	 * continuation segment: the shot plays from its own real second `offset` on (every clock: actors, camera, ui,
	 * fx, marks, freeze; cues shift by -offset). Set by the plan's `cuts`.
	 */
	offset?: number;
	/** music: extra drum hits (tom + kick) at these shot seconds (compose.py, e.g. one per tally flip) */
	stingAt?: number[];
	sfx?: {t: number; src: string; volume?: number}[];
	/** trophy shot without the automatic final whistle (chant bed stays) */
	quietTrophy?: boolean;
	/** characters animate on twos (15 fps, hand-drawn feel). Default true */
	twos?: boolean;
	/** time-warp: 0.5 = slow motion for the whole shot */
	speed?: number;
	/** split screen: two sub-shots side by side ('v', default) or stacked ('h'); this shot's set/actors are ignored */
	/** 16:9 only: the window cut out of the 1080x1920 stage (centre cx/cy, width w; default 540/1200/2560) */
	crop?: {cx?: number; cy?: number; w?: number};
	split?: {a: Shot; b: Shot; dir?: 'v' | 'h'; labels?: [string, string]; colors?: [string, string]};
	/** CSS filter on the whole shot (replays: 'saturate(0.55) contrast(1.1)') */
	filter?: string;
	/** sound events inside the shot (real seconds); scene sounds are added automatically (src/engine/sound.ts) */
	cues?: ShotCue[];
	/**
	 * story beat this shot belongs to (set by the story engine or the plan; drives the music mood):
	 * hook, setup, turn, consequence, stats, question, review, drop, build, or a mood name directly
	 * (intro, tension, build, action, triumph, groove, calm, review, drop). See scripts/music.mjs.
	 */
	beat?: string;
	/**
	 * Time remap (slow-mo inside a shot): piecewise-linear map from shot seconds (`t`, after `speed`)
	 * to animation seconds (`at`). Actors, props, camera and fx run on the mapped clock.
	 */
	warp?: {t: number; at: number}[];
	/** freeze frame: actors, props, set and camera stop at this ANIMATION time (fx, ui, marks keep running) */
	freezeAt?: number;
	/** after the freeze: camera pushes in (zoom ×) toward x/y (default: the first ring mark), starting at real time t */
	freezeCam?: {t: number; zoom: number; x?: number; y?: number; dur?: number};
	/** world-space annotations (ring, measuring line), times in real shot seconds */
	marks?: MarkSpec[];
	/** the contact point of an incident (set by duel): what replayFreeze's ring 'contact' circles */
	focus?: MarkPt[];
};

/** a point in the world: stage coords, an actor's joint (live, follows the pose), or the ball prop */
export type MarkPt = [number, number] | {actor: string; joint: JointName; dx?: number; dy?: number} | {ball: true};
export type JointName = 'head' | 'chest' | 'pelvis' | 'handL' | 'handR' | 'footL' | 'footR' | 'kneeL' | 'kneeR';
export type MarkSpec =
	/** highlight ring popping in at t around a point (or the midpoint of several) */
	| {type: 'ring'; at: MarkPt[]; t: number; r?: number; color?: string; dur?: number}
	/** dimension line with end ticks from a point to another point or straight down to the line y = toY, with a label pill */
	| {type: 'measure'; from: MarkPt; to?: MarkPt; toY?: number; label: string; t: number; color?: string}
	/** jagged crack lines bursting out of a point (an object "breaks"), with an optional glyph (e.g. "?") beside it */
	| {type: 'crack'; at: MarkPt[]; t: number; r?: number; color?: string; glyph?: string; dur?: number};

export type GradeName = 'auto' | 'none' | 'day' | 'night' | 'dusk' | 'warm' | 'cool' | 'studio' | 'retro' | 'teal' | 'gold';

export type Episode = {
	id: string;
	title: string;
	format?: 'vertical' | 'horizontal';
	fps?: number;
	shots: Shot[];
	/** caption highlight colour */
	accent?: string;
	/** episode-wide grade: overrides the automatic per-set grade of every shot that sets none */
	grade?: GradeName;
	captions?: boolean;
	/** optional real voiceover + word timings (seconds, episode-global) */
	audio?: {voice?: string; music?: string; musicVolume?: number; duckDb?: number};
	words?: {w: string; s: number; e: number}[];
	/** false = no automatic SFX layer */
	sound?: boolean;
	/**
	 * long videos: chapter starts (episode seconds, on shot boundaries) and the music's identity per chapter
	 * (scripts/music.mjs → tools/music/compose.py): key offset (semitones), tempo offset (bpm), level offset (dB),
	 * `style: 'piano'` = piano-led and sparse (no drums) in every non-drop section of the chapter.
	 */
	chapters?: {id: string; start: number; key?: number; bpm?: number; db?: number; style?: 'piano'}[];
};
