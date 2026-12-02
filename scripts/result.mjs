// Log how a published Short did, so the story engine can learn which hooks/turns/endings work on this channel.
// Usage: node scripts/result.mjs <Id> --views 2100 --stayed 77.7 [--avp 92] [--likes 40] [--subs 3] [--hours 24] [--url ...]
//   stayed = "Stayed to watch" %, avp = average percentage viewed (Studio > Engagement), hours = age when measured.
// Appends a row to docs/results.csv (beats signature and length come from the episode itself).
import {build} from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';

const [id, ...rest] = process.argv.slice(2);
if (!id) {
	console.error('Usage: node scripts/result.mjs <Id> --views N --stayed P [--avp P] [--likes N] [--subs N] [--hours H] [--url U]');
	process.exit(1);
}
const opt = (k) => {
	const i = rest.indexOf(`--${k}`);
	return i >= 0 ? rest[i + 1] : '';
};
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), '..');
const tmp = path.join(root, 'out', 'result.cjs');
await build({entryPoints: [path.join(root, 'src', 'episodes', 'index.ts')], bundle: true, platform: 'node', format: 'cjs', outfile: tmp, logLevel: 'error', loader: {'.json': 'json'}});
const ep = createRequire(import.meta.url)(tmp).EPISODES.find((e) => e.id === id);
if (!ep) throw new Error(`no episode ${id}`);
const spec = fs.existsSync(path.join(root, 'shorts', `${id}.json`)) ? JSON.parse(fs.readFileSync(path.join(root, 'shorts', `${id}.json`), 'utf8')) : {};
const len = ep.shots.reduce((a, s) => a + s.dur, 0).toFixed(1);
const file = path.join(root, 'docs', 'results.csv');
const head = 'date,id,type,turn,beats,length_s,hours,views,stayed_pct,avg_viewed_pct,likes,subs,url';
if (!fs.existsSync(file)) fs.writeFileSync(file, head + '\n');
const row = [new Date().toISOString().slice(0, 10), id, spec.type ?? '', spec.turn ?? 'goal', (ep.beats ?? []).join('>'), len, opt('hours'), opt('views'), opt('stayed'), opt('avp'), opt('likes'), opt('subs'), opt('url')];
fs.appendFileSync(file, row.map((v) => (/[,"]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(',') + '\n');
console.log(`logged ${id}: ${row.slice(4, 10).join(' | ')}`);
