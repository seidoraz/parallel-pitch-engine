// Stills at given seconds, one bundle, one browser, tiled. node scripts/frames.mjs <Id> 0.5,2.1,3 [--scale 0.3] [--cols 6]
import {bundle} from '@remotion/bundler';
import {openBrowser, renderStill, selectComposition} from '@remotion/renderer';
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
for (const m of ['log', 'warn']) { const o = console[m]; console[m] = (...x) => /memory|MemAvailable/i.test(String(x[0])) || o(...x); }
const a = process.argv.slice(2);
const opt = (n, d) => (a.includes(`--${n}`) ? a[a.indexOf(`--${n}`) + 1] : d);
const id = a[0];
const scale = Number(opt('scale', 0.3));
const cols = Number(opt('cols', 6));
const root = path.resolve(import.meta.dirname, '..');
const exe = process.env.REMOTION_BROWSER_EXECUTABLE ?? '/usr/bin/google-chrome';
const serveUrl = await bundle({entryPoint: path.join(root, 'src', 'index.ts')});
const puppeteerInstance = await openBrowser('chrome', {browserExecutable: exe});
const composition = await selectComposition({serveUrl, id, browserExecutable: exe, puppeteerInstance});
const ts = a[1].includes(':') ? (() => { const [s, e, n] = a[1].split(':').map(Number); return Array.from({length: n}, (_, i) => s + ((e - s) * i) / (n - 1)); })() : a[1].split(',').map(Number);
const dir = path.join(root, 'out', `${id}-fr`);
fs.rmSync(dir, {recursive: true, force: true});
fs.mkdirSync(dir, {recursive: true});
const jobs = ts.map((t, i) => ({i, frame: Math.min(composition.durationInFrames - 1, Math.round(t * composition.fps))}));
const work = async () => {
	for (let j = jobs.shift(); j; j = jobs.shift()) await renderStill({composition, serveUrl, output: path.join(dir, `${String(j.i).padStart(3, '0')}.jpg`), frame: j.frame, scale, imageFormat: 'jpeg', jpegQuality: 88, browserExecutable: exe, puppeteerInstance, onBrowserLog: (l) => l.type === 'error' && console.log(l.text)});
};
await Promise.all([work(), work()]);
await puppeteerInstance.close({silent: true});
const out = path.join(root, 'out', `${id}-fr.jpg`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(dir, '%03d.jpg'), '-vf', `tile=${Math.min(cols, ts.length)}x${Math.ceil(ts.length / cols)}`, '-frames:v', '1', out]);
console.log(out, ts.map((t) => t.toFixed(2)).join(' '));
process.exit(0);
