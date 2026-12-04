// Loudness-master a rendered Short: two-pass EBU R128 loudnorm to -14 LUFS / -1 dBTP (YouTube target),
// video stream copied untouched. Works on .mp4 (audio re-encoded to AAC 192k) and .wav.
// Usage: node scripts/master.mjs out/Id.mp4 [out/Id-master.mp4] [--lufs -14]
import {spawnSync} from 'node:child_process';

const args = process.argv.slice(2);
const inp = args[0];
if (!inp) {
	console.error('Usage: node scripts/master.mjs in.mp4 [out.mp4] [--lufs -14]');
	process.exit(1);
}
const li = args.indexOf('--lufs');
const I = li >= 0 ? Number(args[li + 1]) : -14;
const out = args[1] && !args[1].startsWith('--') ? args[1] : inp.replace(/\.(\w+)$/, '-master.$1');
const TP = -1;
const LRA = 11;

const ff = (a) => {
	const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', ...a], {encoding: 'utf8'});
	if (r.status !== 0) throw new Error(r.stderr);
	return r.stderr;
};
const json = (s) => JSON.parse(s.slice(s.lastIndexOf('{'), s.lastIndexOf('}') + 1));

// pass 1: measure
const m = json(ff(['-i', inp, '-af', `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:print_format=json`, '-f', 'null', '-']));
// pass 2: linear correction with the measured values
const af = `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true:print_format=json,aresample=48000`;
const isWav = /\.wav$/i.test(out);
const r = json(ff(['-i', inp, '-af', af, ...(isWav ? [] : ['-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k']), out]));
console.log(`${inp}: ${m.input_i} LUFS (peak ${m.input_tp} dBTP) -> ${r.output_i} LUFS (peak ${r.output_tp} dBTP) -> ${out}`);
