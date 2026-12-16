/** "YOU'RE THE VAR" decision overlay: timing shared by the renderer (Overlays.tsx) and the sound rules (sound.ts). */
export type DecideSpec = {
	type: 'decide';
	/** 2 or 3 buttons, left to right (e.g. ['PENALTY', 'DIVE'] or ['66', '86', '90']) */
	options: string[];
	/** index of the right answer (lit at `revealAt`); leave it out for an open poll ("COMMENT YOUR CALL": no answer lit) */
	answer?: number;
	/** header pill (default "YOU'RE THE VAR") */
	title?: string;
	/** small line under the buttons after the reveal (e.g. "THE REAL CALL: PENALTY") */
	note?: string;
	/** button colours, one per option (default red, green, accent yellow) */
	colors?: string[];
	/** first countdown number, seconds after the overlay's `t` (default 0.7) */
	countAt?: number;
	/** seconds per countdown number (default 0.75) */
	step?: number;
	/** how many numbers (default 3: 3-2-1) */
	count?: number;
	/** answer highlight, seconds after `t` (default countAt + count*step) */
	revealAt?: number;
	t?: number;
	dur?: number;
};

export const decideTimes = (u: DecideSpec) => {
	const c0 = u.countAt ?? 0.7;
	const st = u.step ?? 0.75;
	const n = u.count ?? 3;
	const counts = Array.from({length: n}, (_, i) => c0 + i * st);
	return {counts, step: st, reveal: u.revealAt ?? c0 + n * st};
};
