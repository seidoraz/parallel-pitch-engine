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
const enc = isWav ? [] : ['-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k'];
const r = json(ff(['-i', inp, '-af', af, ...enc, out]));
console.log(`${inp}: ${m.input_i} LUFS (peak ${m.input_tp} dBTP) -> ${r.output_i} LUFS (peak ${r.output_tp} dBTP, ${r.normalization_type}) -> ${out}`);
// verify the file as written (AAC encode included); when loudnorm could not stay linear and missed, trim the
// level with one plain gain pass so the integrated loudness lands on the target
const measure = (f) => {
	const e = ff(['-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-']);
	const I = Number(/I:\s+(-?[\d.]+) LUFS/.exec(e.slice(e.lastIndexOf('Summary')))?.[1]);
	const P = Number(/Peak:\s+(-?[\d.]+) dBFS/.exec(e.slice(e.lastIndexOf('Summary')))?.[1]);
	return {I, P};
};
const v = measure(out);
if (Number.isFinite(v.I) && Math.abs(v.I - I) > 0.5) {
	const g = (I - v.I).toFixed(2);
	const tmp = out.replace(/\.(\w+)$/, '-fix.$1');
	ff(['-i', out, '-af', `volume=${g}dB,alimiter=limit=${Math.pow(10, (TP - 0.5) / 20).toFixed(4)}:level=false`, ...enc, tmp]);
	const {renameSync} = await import('node:fs');
	renameSync(tmp, out);
	const v2 = measure(out);
	console.log(`  corrected ${g} dB: ${v2.I} LUFS integrated (true peak ${v2.P} dBFS)`);
} else console.log(`  check: ${v.I} LUFS integrated (true peak ${v.P} dBFS)`);
