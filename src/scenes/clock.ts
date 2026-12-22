/** Word clock of the director scenes (pure: also used by the episode specs and the Node scripts). */
export type Vo = {durs: number[]; words: {w: string; s: number; e: number}[]; lines: string[]};

/** second a word is spoken: at('gone') / at('Twenty', 2) = 2nd match */
export const wordClock = (vo: Vo) => (q: string, n = 1) => {
	const k = q.toLowerCase();
	const m = vo.words.filter((w) => w.w.toLowerCase().replace(/[^\p{L}\p{N}-]/gu, '') === k);
	if (!m[n - 1]) throw new Error(`word "${q}" #${n} not in voice-over`);
	return m[n - 1].s;
};
export const lineStart = (vo: Vo, i: number) => vo.durs.slice(0, i).reduce((a, b) => a + b, 0);

