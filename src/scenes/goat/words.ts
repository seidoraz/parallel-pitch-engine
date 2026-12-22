/** Word times of the film, by line (pure: the episode file and the music script use it too). */
import VO from '../../episodes/vo/Goat.json';
import {lineStart, type Vo} from '../clock';

export const vo = VO as unknown as Vo;
export const END = vo.durs.reduce((x, y) => x + y, 0);
export const L = (i: number) => lineStart(vo, i);
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '');
/** second the n-th `word` of line i is spoken */
export const w = (i: number, word: string, n = 1) => {
	const a = L(i) - 0.05;
	const b = i + 1 < vo.durs.length ? L(i + 1) - 0.02 : 1e9;
	const m = vo.words.filter((x) => x.s >= a && x.s < b && norm(x.w) === norm(word));
	if (!m[n - 1]) throw new Error(`goat: "${word}" #${n} not in line ${i}: ${vo.lines[i]}`);
	return m[n - 1].s;
};
