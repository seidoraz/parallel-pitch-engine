import {EPISODES} from '../../parallel-pitch-engine/src/episodes';
import {shotFrames} from '../../parallel-pitch-engine/src/engine/Scene';
const id = process.argv[2];
const ep = EPISODES.find((e) => e.id === id)!;
const fps = ep.fps ?? 30;
let start = 0;
const out = ep.shots.map((s, i) => {
	const d = shotFrames(s, fps) / fps;
	const r = {i: i + 1, start, dur: d, say: s.say ?? '', sayAt: s.sayAt ?? 0.15, set: (s.set as any)?.type ?? (s.arena ? 'arena' : ''), transition: s.transition ?? ''};
	start += d;
	return r;
});
console.log(JSON.stringify({id, fps, total: start, shots: out}, null, 1));
