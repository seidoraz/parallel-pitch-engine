// Compose an episode's own background music (tools/music/compose.py) and save public/music/<Id>.mp3.
// Sections follow the story: hook → intro, setup → tension, turn → action, consequence → triumph,
// stats → groove, question → calm, review → review (heartbeat), drop → drop (silence, then a boom into the next
// section), build → build. A shot's `beat` may also name a mood directly (intro, tension, action, ...).
// When ANY shot of an episode has a `beat`, the plan rules: shots without one keep the previous shot's mood
// (no guessing from the shot content). Episodes with no beats at all fall back to the shot heuristics.
// `stingAt` on a shot (shot seconds) adds a tom + kick hit at each time (e.g. every tally flip).
// `ep.chapters` (long videos): sections never merge across a chapter start; each section carries its chapter index
// and the chapter list (key / bpm / dB offsets, style) goes to the composer.
// Loudness: one static gain to the target (measured with loudnorm), so the per-chapter levels and the drops stay
// as composed (a dynamic loudnorm would flatten them).
// Usage: node scripts/music.mjs <Id> [--lufs -20]  (same level the old beds used; episodes play it at musicVolume ~0.45)
import {build} from 'esbuild';
import {execFileSync, spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

const id = process.argv[2];
if (!id) {
	console.error('Usage: node scripts/music.mjs <Id>');
	process.exit(1);
}
const li = process.argv.indexOf('--lufs');
const lufs = li > 0 ? Number(process.argv[li + 1]) : -20;
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const tmp = path.join(root, 'out', 'music');
fs.mkdirSync(tmp, {recursive: true});
const bundle = path.join(tmp, 'episodes.cjs');
await build({entryPoints: [path.join(root, 'src', 'episodes', 'index.ts')], bundle: true, platform: 'node', format: 'cjs', outfile: bundle, logLevel: 'error', loader: {'.json': 'json'}});
const {EPISODES} = createRequire(import.meta.url)(bundle);
const ep = EPISODES.find((e) => e.id === id);
if (!ep) throw new Error(`no episode ${id}`);
const fps = ep.fps ?? 30;

const BEAT_MOOD = {hook: 'intro', setup: 'tension', turn: 'action', consequence: 'triumph', stats: 'groove', question: 'calm', review: 'review', drop: 'drop', build: 'build'};
const MOODS = new Set(['intro', 'tension', 'build', 'action', 'triumph', 'groove', 'calm', 'review', 'drop']);
const moodOf = (beat) => BEAT_MOOD[beat] ?? (MOODS.has(beat) ? beat : undefined);
const planned = ep.shots.some((s) => s.beat);
const UNMERGED = ['drop', 'review'];
// the loop tail (withLoop) is a short last shot: the real outro is the one before it
const lastReal = ep.shots.length - 1 - (ep.shots[ep.shots.length - 1].dur < 0.8 ? 1 : 0);
const guess = (s, i, n) => {
	if (i === 0) return 'intro';
	if (i >= lastReal) return 'calm';
	if ((s.fx ?? []).some((f) => f?.type === 'confetti')) return 'triumph';
	if ((s.ui ?? []).some((u) => u.type === 'versus')) return 'tension';
	if ((s.actors ?? []).some((a) => a.hold === 'trophy')) return 'triumph';
	if ((s.ui ?? []).some((u) => u.type === 'stat')) return 'groove';
	if (s.transition === 'glitch') return 'tension';
	if (s.arena?.cam?.type === 'player' || s.set?.goal || s.set?.netFront || s.set?.area === 'box') return 'action';
	return 'build';
};
let t = 0;
let prevMood = 'intro';
const hits = [];
const raw = ep.shots.map((s, i) => {
	const d = Math.max(1, Math.round(s.dur * fps)) / fps;
	if (s.beat && !moodOf(s.beat)) throw new Error(`shot ${i}: unknown beat/mood "${s.beat}"`);
	const m = s.beat ? moodOf(s.beat) : planned ? prevMood : i > lastReal ? 'calm' : guess(s, i, ep.shots.length);
	prevMood = m;
	for (const h of s.stingAt ?? []) if (h >= 0 && h < d) hits.push(+(t + h).toFixed(3));
	const ch = (ep.chapters ?? []).reduce((k, c, j) => (c.start <= t + 1e-3 ? j : k), 0);
	const r = {start: t, end: t + d, mood: m, chapter: ep.chapters ? ch : undefined};
	t += d;
	return r;
});
// merge neighbours with the same mood; a very short section (< 1.5 s) joins the previous one, except drops and
// review beds (a 0.8 s drop is the point)
const sections = [];
for (const r of raw) {
	const last = sections[sections.length - 1];
	if (last && last.chapter === r.chapter && (last.mood === r.mood || (r.end - r.start < 1.5 && !UNMERGED.includes(r.mood) && !UNMERGED.includes(last.mood)))) last.end = r.end;
	else sections.push({...r});
}
// seamless loop: compose LOOP s past the end, then fold that overhang onto the start (crossfade), so when the
// Short restarts the music carries on instead of cutting from the outro back to the intro
const LOOP = 1.2;
const looped = ep.shots.length > 1 && ep.shots[ep.shots.length - 1].dur < 0.8; // has a withLoop tail
if (looped) sections[sections.length - 1].end += LOOP;
const tl = {id, total: looped ? t + LOOP : t, seed: ep.id, sections, hits, ...(ep.chapters ? {chapters: ep.chapters} : {})};
const json = path.join(tmp, `${id}.json`);
fs.writeFileSync(json, JSON.stringify(tl, null, 1));
const wav = path.join(tmp, `${id}.wav`);
console.log(execFileSync('python', [path.join(root, 'tools', 'music', 'compose.py'), json, wav], {encoding: 'utf8'}).trim());
console.log(sections.map((s) => `${s.start.toFixed(1)}-${s.end.toFixed(1)} ${s.mood}${s.chapter !== undefined ? `@${s.chapter}` : ''}`).join(' | '));
const mp3 = path.join(root, 'public', 'music', `${id}.mp3`);
let src = wav;
if (looped) {
	src = path.join(tmp, `${id}-loop.wav`);
	const T = t.toFixed(3);
	const E = (t + LOOP).toFixed(3);
	const fc = `[0]atrim=start=0:end=${T},asetpts=PTS-STARTPTS,afade=t=in:st=0:d=${LOOP}:curve=qsin[m];[1]atrim=start=${T}:end=${E},asetpts=PTS-STARTPTS,afade=t=out:st=0:d=${LOOP}:curve=qsin,apad[o];[m][o]amix=inputs=2:duration=first:normalize=0[a]`;
	execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-i', wav, '-filter_complex', fc, '-map', '[a]', src]);
}
// static gain to the target loudness (measured first); a limiter guards the true peak only when the gain is positive
const meas = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', src, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], {encoding: 'utf8'}).stderr;
const inI = Number(JSON.parse(meas.slice(meas.lastIndexOf('{'), meas.lastIndexOf('}') + 1)).input_i);
const gain = lufs - inI;
const af = `volume=${gain.toFixed(2)}dB${gain > 0 ? ',alimiter=limit=0.84:level=false' : ''}`;
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-af', af, '-ar', '44100', '-b:a', '192k', mp3]);
console.log(`loudness: ${inI.toFixed(1)} LUFS -> ${lufs} (static ${gain >= 0 ? '+' : ''}${gain.toFixed(1)} dB)`);
if (looped) console.log(`loop: last ${LOOP} s folded onto the start`);
console.log('->', path.relative(root, mp3));
