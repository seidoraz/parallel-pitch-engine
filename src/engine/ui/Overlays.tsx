import React from 'react';
import {STYLE} from '../style';
import {clamp, ease} from '../util';
import {isNegativeVerdict} from '../sound';
import {decideTimes, type DecideSpec} from './decide';

export type UiSpec =
	| {type: 'title'; text: string; sub?: string; t?: number; dur?: number; y?: number}
	| {type: 'stamp'; text: string; t?: number; dur?: number; color?: string; x?: number; y?: number}
	/** `rowAt`: reveal time of each row, seconds after `t` (default: staggered 0.25 + i*0.18) */
	| {type: 'stat'; title?: string; rows: [string, string | number][]; t?: number; dur?: number; y?: number; accent?: string; rowAt?: number[]}
	| {type: 'score'; home: string; away: string; hs: number; as: number; minute?: string; t?: number; dur?: number; homeColor?: string; awayColor?: string}
	| {type: 'headline'; text: string; kicker?: string; t?: number; dur?: number}
	| {type: 'lowerThird'; text: string; sub?: string; t?: number; dur?: number; color?: string; y?: number}
	/** TV score bug, top-left: who plays, the score, the minute and the competition (always-on context) */
	| {type: 'bug'; home: string; away: string; hs: number; as: number; minute?: string; event?: string; t?: number; dur?: number; homeColor?: string; awayColor?: string}
	/**
	 * big centred number counting from → to; or `style: 'badge'`: a corner pill "LABEL from/of" whose number flips to
	 * `to` at `at` (seconds after `t`, default 0.4), e.g. TROPHIES IN PLAY 2/6 → 3/6
	 */
	| {type: 'counter'; from?: number; to: number; label: string; t?: number; dur?: number; prefix?: string; suffix?: string; y?: number; style?: 'big' | 'badge'; of?: number; at?: number; corner?: 'tl' | 'tr' | 'bl' | 'br'; color?: string}
	| {type: 'versus'; left: string; right: string; t?: number; dur?: number; leftColor?: string; rightColor?: string}
	/** TV replay bug: blinking REPLAY badge + frame corners */
	| {type: 'replay'; t?: number; dur?: number; label?: string}
	/** match clock ticking from `from` to `to` minutes (e.g. 89 → 93) */
	| {type: 'clock'; from: number; to: number; t?: number; dur?: number; label?: string; y?: number}
	/** big label in one half of a split screen */
	/** chapter title card: big year, match line, chapter n/N */
	| {type: 'chapter'; year: string; title: string; sub?: string; n?: number; of?: number; color?: string; t?: number; dur?: number}
	/**
	 * VAR review: tinted screen, "VAR · CHECKING..." with a blinking dot, then the verdict stamp at `at` seconds (after `t`)
	 * with a tinted flash (red for NO/RED/OFFSIDE/DISALLOWED verdicts, green otherwise; `flash: false` turns it off)
	 */
	| {type: 'var'; verdict: string; at?: number; color?: string; t?: number; dur?: number; flash?: boolean}
	/**
	 * World Cup winners strip 1930-2014; flipped titles shake and turn to "?". `scale` (default 1) and `rows` (1 | 2:
	 * a 2×10 grid centred on `y`); `deal`: tiles deal in left to right over 0.6 s; an item's `flipAt` (seconds after
	 * `t`) animates its flip to "?" at that moment. `turn: true`: flips (and `flipped` items) turn the tile upside down
	 * instead (half turn, the code stays, upside down: "the cabinet gets turned upside down")
	 */
	| {type: 'tally'; items: {year: number; code: string; color: string; flipped?: boolean; hot?: boolean; flipAt?: number}[]; t?: number; dur?: number; y?: number; scale?: number; rows?: 1 | 2; deal?: boolean; turn?: boolean}
	/** "YOU'RE THE VAR": two buttons, a 3-2-1 countdown, then the answer lights up (see ./decide.ts) */
	| DecideSpec
	| {type: 'splitLabel'; text: string; side: 'a' | 'b'; dir?: 'v' | 'h'; color?: string; t?: number; dur?: number};

type P = {W: number; H: number; t: number; shotDur: number};

const txt = (size: number, fill = '#fff', stroke = STYLE.outline, sw = size * 0.16) => ({
	fontFamily: STYLE.titleFont,
	fontSize: size,
	fill,
	stroke,
	strokeWidth: sw,
	paintOrder: 'stroke' as const,
	strokeLinejoin: 'round' as const,
});

/** 0..1 in, 1 hold, 1..0 out */
const life = (t: number, t0: number, dur: number, inD = 0.35, outD = 0.25) => {
	const k = t - t0;
	if (k < 0 || k > dur) return {on: false, i: 0, o: 0};
	return {on: true, i: clamp(k / inD), o: clamp((dur - k) / outD)};
};

export const Overlay: React.FC<P & {u: UiSpec}> = ({W, H, t, shotDur, u}) => {
	const t0 = u.t ?? 0;
	const dur = u.dur ?? shotDur - t0;
	const L = life(t, t0, dur);
	if (!L.on) return null;
	const s = Math.min(W, H) / 1080;
	const vis = Math.min(1, L.o);

	switch (u.type) {
		case 'chapter': {
			const k = ease('out', L.i);
			const c = u.color ?? STYLE.accent;
			return (
				<g opacity={vis}>
					<rect x={0} y={0} width={W} height={H} fill="#0b1030" opacity={0.82 * k} />
					<rect x={-W + W * k} y={H * 0.5 - 6 * s} width={W} height={12 * s} fill={c} />
					{u.n != null && (
						<text x={W / 2} y={H * 0.3} textAnchor="middle" {...txt(44 * s, '#cfd6ff', 'none', 0)} letterSpacing={8 * s}>
							{`CHAPTER ${u.n}${u.of ? ` / ${u.of}` : ''}`}
						</text>
					)}
					<text x={W / 2} y={H * 0.46} textAnchor="middle" transform={`translate(0 ${(1 - k) * 40 * s})`} {...txt(230 * s, c)} strokeWidth={30 * s}>
						{u.year}
					</text>
					<text x={W / 2} y={H * 0.62} textAnchor="middle" {...txt(80 * s)} strokeWidth={14 * s}>
						{u.title}
					</text>
					{u.sub && (
						<text x={W / 2} y={H * 0.71} textAnchor="middle" {...txt(48 * s, '#cfd6ff', 'none', 0)}>
							{u.sub}
						</text>
					)}
				</g>
			);
		}
		case 'var': {
			const at = u.at ?? Math.max(0.8, dur * 0.55);
			const kk = t - t0;
			const decided = kk >= at;
			const blink = Math.floor(kk * 3) % 2 === 0;
			const c = u.color ?? (isNegativeVerdict(u.verdict) ? '#ff3b3b' : '#2fe6a0');
			const pop = decided ? ease('back', clamp((kk - at) / 0.25)) : 0;
			const fl = decided && u.flash !== false ? 1 - clamp((kk - at) / 0.22) : 0;
			const bw = 760 * s;
			const bh = 150 * s;
			return (
				<g opacity={vis}>
					<rect x={0} y={0} width={W} height={H} fill="#06122a" opacity={0.28} />
					{/* scanlines */}
					{Array.from({length: 24}, (_, i) => (
						<rect key={i} x={0} y={(i / 24) * H} width={W} height={2} fill="#9fd8ff" opacity={0.05} />
					))}
					<g transform={`translate(${W / 2 - bw / 2},${H * 0.08})`}>
						<rect width={bw} height={bh * 0.6} rx={14 * s} fill="#0e1224" stroke={STYLE.outline} strokeWidth={6} />
						<circle cx={50 * s} cy={bh * 0.3} r={16 * s} fill={decided ? c : blink ? '#ff3b3b' : '#5a1010'} />
						<text x={90 * s} y={bh * 0.42} {...txt(52 * s, '#ffffff', 'none', 0)}>
							{decided ? 'VAR · DECISION' : 'VAR · CHECKING...'}
						</text>
					</g>
					{fl > 0 && <rect x={0} y={0} width={W} height={H} fill={c} opacity={0.6 * ease('out', fl)} />}
					{decided && (
						<g transform={`translate(${W / 2},${H * 0.5}) scale(${pop}) rotate(-6)`}>
							<rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={18 * s} fill={c} stroke={STYLE.outline} strokeWidth={10 * s} />
							<text y={bh * 0.2} textAnchor="middle" {...txt(110 * s, '#ffffff')} strokeWidth={18 * s}>
								{u.verdict}
							</text>
						</g>
					)}
				</g>
			);
		}
		case 'tally': {
			const n = u.items.length;
			const rows = u.rows ?? 1;
			const per = Math.ceil(n / rows);
			const sc = u.scale ?? 1;
			const gap = 8 * s * sc;
			const cw = Math.min(110 * s * sc, (W * 0.94 - gap * (per - 1)) / per);
			const ch = cw * 1.15;
			const x0 = (W - (cw * per + gap * (per - 1))) / 2;
			// one row: y = top of the strip (default 5 % down); two rows: y = centre of the grid
			const y = rows > 1 ? (u.y ?? H / 2) - (ch * rows + gap * (rows - 1)) / 2 : (u.y ?? H * 0.05);
			const k = u.deal ? 1 : ease('out', L.i);
			const lt = t - t0;
			return (
				<g opacity={vis * k}>
					{u.items.map((it, i) => {
						const col = i % per;
						const row = Math.floor(i / per);
						// deal-in: each tile pops in with a small drop, left to right
						const dk = u.deal ? ease('back', clamp((lt - i * 0.03) / 0.22)) : 1;
						if (dk <= 0) return null;
						// animated flip: the tile folds shut, turns to "?", opens again, then shakes
						const fa = it.flipAt;
						const turned = fa !== undefined ? lt >= fa + 0.09 : !!it.flipped;
						// turn: the tile spins a half turn and stays upside down (keeps its code); default: folds to "?"
						const flipped = !u.turn && turned;
						const rot = u.turn ? (fa !== undefined ? 180 * ease('back', clamp((lt - fa) / 0.32)) : it.flipped ? 180 : 0) : 0;
						const fk = fa !== undefined ? clamp((lt - fa) / 0.18) : 1;
						const sy = !u.turn && fa !== undefined && fk < 1 ? Math.abs(Math.cos(fk * Math.PI)) : 1;
						const since = fa !== undefined ? lt - fa : lt;
						const shake = turned ? Math.sin(lt * 30 + i) * 4 * s * sc * clamp(since / 0.3) * (fa !== undefined ? Math.max(0.25, 1 - since / 1.2) : 1) : 0;
						const pop = fa !== undefined && since >= 0 && since < 0.4 ? 1 + 0.18 * Math.sin((since / 0.4) * Math.PI) : 1;
						const gx = x0 + col * (cw + gap) + shake;
						const gy = y + row * (ch + gap) + (1 - dk) * -40 * s;
						return (
							<g key={it.year} transform={`translate(${gx + cw / 2},${gy + ch / 2}) rotate(${rot}) scale(${dk * pop},${dk * pop * sy}) translate(${-cw / 2},${-ch / 2})`}>
								<rect width={cw} height={ch} rx={10 * s * sc} fill={flipped ? '#2a2f45' : it.color} stroke={it.hot ? STYLE.accent : STYLE.outline} strokeWidth={(it.hot ? 8 : 4) * s * Math.sqrt(sc)} />
								{fa !== undefined && since >= 0.09 && since < 0.5 && <rect width={cw} height={ch} rx={10 * s * sc} fill="#ffffff" opacity={0.6 * (1 - (since - 0.09) / 0.41)} />}
								<text x={cw / 2} y={cw * 0.5} textAnchor="middle" {...txt(cw * 0.32, '#ffffff')}>
									{flipped ? '?' : it.code}
								</text>
								<text x={cw / 2} y={cw * 0.98} textAnchor="middle" {...txt(cw * 0.24, '#ffffff', 'none', 0)}>
									{String(it.year).slice(2)}
								</text>
							</g>
						);
					})}
				</g>
			);
		}
		case 'title': {
			const k = ease('back', L.i);
			const y = u.y ?? H * 0.2;
			return (
				<g opacity={vis} transform={`translate(${W / 2},${y}) scale(${k}) rotate(${-3 + 3 * k})`}>
					<text textAnchor="middle" {...txt(150 * s, STYLE.accent)} strokeWidth={26 * s}>
						{u.text}
					</text>
					{u.sub && (
						<text y={100 * s} textAnchor="middle" {...txt(70 * s)} strokeWidth={14 * s}>
							{u.sub}
						</text>
					)}
				</g>
			);
		}
		case 'stamp': {
			const k = ease('snap', L.i);
			const sc = 2.2 - 1.2 * k;
			const c = u.color ?? '#e63946';
			return (
				<g opacity={vis * Math.min(1, k * 2)} transform={`translate(${u.x ?? W * 0.7},${u.y ?? H * 0.12}) rotate(-12) scale(${sc})`}>
					{/* the box grows with the text (long stamps like "CLEAR & OBVIOUS?" used to overflow it) */}
					<rect x={(-Math.max(360, u.text.length * 45 + 60) / 2) * s} y={-62 * s} width={Math.max(360, u.text.length * 45 + 60) * s} height={110 * s} rx={10 * s} fill="none" stroke={c} strokeWidth={10 * s} />
					<text textAnchor="middle" y={22 * s} {...txt(78 * s, c, 'none', 0)}>
						{u.text}
					</text>
				</g>
			);
		}
		case 'stat': {
			const acc = u.accent ?? STYLE.accent;
			const w = Math.min(W * 0.78, 900 * s);
			const x = (W - w) / 2;
			const y = u.y ?? H * 0.1;
			const rowH = 86 * s;
			const slide = (1 - ease('out', L.i)) * -W;
			return (
				<g opacity={vis} transform={`translate(${x + slide},${y})`}>
					<rect width={w} height={(u.title ? 100 : 20) * s + u.rows.length * rowH} rx={26 * s} fill="#0e1224" opacity={0.88} stroke={STYLE.outline} strokeWidth={6} />
					{u.title && (
						<text x={w / 2} y={72 * s} textAnchor="middle" {...txt(58 * s, acc)}>
							{u.title}
						</text>
					)}
					{u.rows.map(([a, b], i) => {
						const ri = clamp((t - t0 - (u.rowAt?.[i] ?? 0.25 + i * 0.18)) / (u.rowAt ? 0.2 : 0.3));
						const ry = (u.title ? 100 : 20) * s + i * rowH + rowH * 0.68;
						return (
							<g key={i} opacity={ri} transform={`translate(${(1 - ri) * 40},0)`}>
								<text x={40 * s} y={ry} {...txt(48 * s, '#fff', 'none', 0)}>
									{a}
								</text>
								<text x={w - 40 * s} y={ry} textAnchor="end" {...txt(56 * s, acc, 'none', 0)}>
									{b}
								</text>
							</g>
						);
					})}
				</g>
			);
		}
		case 'bug': {
			const x = W * 0.045;
			const y = H * 0.045;
			const h = 64;
			const cw = 128;
			const hc = u.homeColor ?? '#c60b1e';
			const ac = u.awayColor ?? '#ffffff';
			const mw = u.minute ? 96 : 0;
			const w = cw * 2 + 110 + mw;
			return (
				<g opacity={vis * 0.96} transform={`translate(${x},${y}) scale(1.3)`}>
					{u.event && (
						<g>
							<rect x={0} y={h - 4} width={w} height={44} rx={8} fill="#0e1224" opacity={0.85} />
							<text x={14} y={h + 30} {...txt(28, '#ffd23f', 'none', 0)}>
								{u.event}
							</text>
						</g>
					)}
					<rect x={0} y={0} width={w} height={h} rx={10} fill="#0e1224" stroke={STYLE.outline} strokeWidth={4} />
					<rect x={0} y={0} width={12} height={h} fill={hc} />
					<text x={18 + cw / 2} y={h * 0.72} textAnchor="middle" {...txt(38, '#fff', 'none', 0)}>
						{u.home}
					</text>
					<rect x={cw + 12} y={8} width={98} height={h - 16} rx={8} fill="#fff" />
					<text x={cw + 61} y={h * 0.72} textAnchor="middle" {...txt(38, '#0e1224', 'none', 0)}>
						{u.hs}-{u.as}
					</text>
					<text x={cw + 110 + cw / 2} y={h * 0.72} textAnchor="middle" {...txt(38, '#fff', 'none', 0)}>
						{u.away}
					</text>
					<rect x={cw * 2 + 110 - 12} y={0} width={12} height={h} fill={ac} />
					{u.minute && (
						<text x={cw * 2 + 110 + mw / 2} y={h * 0.72} textAnchor="middle" {...txt(36, '#ffd23f', 'none', 0)}>
							{u.minute}
						</text>
					)}
				</g>
			);
		}
		case 'score': {
			const y = H * 0.07;
			const w = Math.min(W * 0.84, 1000 * s);
			const k = ease('back', L.i);
			const hc = u.homeColor ?? '#c60b1e';
			const ac = u.awayColor ?? '#ffffff';
			return (
				<g opacity={vis} transform={`translate(${W / 2},${y}) scale(${k},1)`}>
					<rect x={-w / 2} y={0} width={w} height={110 * s} rx={20 * s} fill="#0e1224" stroke={STYLE.outline} strokeWidth={6} />
					<rect x={-w / 2} y={0} width={24 * s} height={110 * s} fill={hc} />
					<rect x={w / 2 - 24 * s} y={0} width={24 * s} height={110 * s} fill={ac} />
					<text x={-w / 4} y={76 * s} textAnchor="middle" {...txt(54 * s, '#fff', 'none', 0)}>
						{u.home}
					</text>
					<text x={w / 4} y={76 * s} textAnchor="middle" {...txt(54 * s, '#fff', 'none', 0)}>
						{u.away}
					</text>
					<rect x={-80 * s} y={10 * s} width={160 * s} height={90 * s} rx={12 * s} fill="#fff" />
					<text x={0} y={78 * s} textAnchor="middle" {...txt(66 * s, '#0e1224', 'none', 0)}>
						{u.hs} - {u.as}
					</text>
					{u.minute && (
						<g>
							<rect x={-60 * s} y={112 * s} width={120 * s} height={52 * s} rx={10 * s} fill={STYLE.accent} stroke={STYLE.outline} strokeWidth={4} />
							<text x={0} y={152 * s} textAnchor="middle" {...txt(40 * s, '#0e1224', 'none', 0)}>
								{u.minute}
							</text>
						</g>
					)}
				</g>
			);
		}
		case 'headline': {
			const k = ease('out', L.i);
			const w = Math.min(W * 0.94, 1100 * s);
			const y = H * 0.07;
			const lines = wrap(u.text, 14);
			const hh = (110 + lines.length * 108) * s;
			return (
				<g opacity={vis} transform={`translate(${W / 2},${y}) rotate(${-7 + 5 * k}) scale(${1.6 - 0.6 * k})`}>
					<rect x={-w / 2 + 14} y={14} width={w} height={hh} fill="#000" opacity={0.35} />
					<rect x={-w / 2} y={0} width={w} height={hh} fill="#f5efe0" stroke={STYLE.outline} strokeWidth={6} />
					<text x={0} y={52 * s} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={36 * s} fill="#1d1412">
						{u.kicker ?? 'THE DAILY PITCH'}
					</text>
					<line x1={-w / 2 + 20} x2={w / 2 - 20} y1={70 * s} y2={70 * s} stroke="#1d1412" strokeWidth={4} />
					{lines.map((line, i) => (
						<text key={i} x={0} y={(168 + i * 108) * s} textAnchor="middle" fontFamily={STYLE.titleFont} fontSize={100 * s} fill="#1d1412">
							{line}
						</text>
					))}
				</g>
			);
		}
		case 'lowerThird': {
			const k = ease('out', L.i);
			const c = u.color ?? STYLE.accent;
			const y = u.y ?? H * 0.6;
			return (
				<g opacity={vis} transform={`translate(${-W * (1 - k)},${y})`}>
					<rect x={0} y={0} width={Math.min(W * 0.72, 820 * s)} height={96 * s} fill={c} stroke={STYLE.outline} strokeWidth={6} />
					<text x={40 * s} y={70 * s} {...txt(62 * s, '#0e1224', 'none', 0)}>
						{u.text}
					</text>
					{u.sub && (
						<>
							<rect x={0} y={96 * s} width={Math.min(W * 0.55, 640 * s)} height={64 * s} fill="#0e1224" stroke={STYLE.outline} strokeWidth={6} />
							<text x={40 * s} y={142 * s} {...txt(40 * s, '#fff', 'none', 0)}>
								{u.sub}
							</text>
						</>
					)}
				</g>
			);
		}
		case 'counter': {
			if (u.style === 'badge') {
				const lt = t - t0;
				const at = u.at ?? 0.4;
				const changed = u.from === undefined || lt >= at + 0.08;
				const v = changed ? u.to : u.from!;
				const fk = u.from !== undefined && u.from !== u.to ? clamp((lt - at) / 0.16) : 1;
				const sy = fk < 1 ? Math.abs(Math.cos(fk * Math.PI)) : 1;
				const since = lt - at;
				const pop = u.from !== undefined && u.from !== u.to && since >= 0 && since < 0.45 ? 1 + 0.2 * Math.sin((since / 0.45) * Math.PI) : 1;
				const c = u.color ?? STYLE.accent;
				const num = `${u.prefix ?? ''}${v}${u.of !== undefined ? `/${u.of}` : ''}${u.suffix ?? ''}`;
				const lw = u.label.length * 30 * s + 40 * s;
				const nw = num.length * 44 * s + 50 * s;
				const bh = 92 * s;
				const corner = u.corner ?? 'tr';
				const bx = corner.endsWith('r') ? W - 48 * s - lw - nw : 48 * s;
				const by = u.y ?? (corner.startsWith('t') ? 40 * s : H - 40 * s - bh);
				const k = ease('back', L.i);
				const slide = (1 - ease('out', L.i)) * (corner.endsWith('r') ? 1 : -1) * (lw + nw + 60 * s);
				return (
					<g opacity={vis} transform={`translate(${bx + slide},${by})`}>
						<rect x={0} y={0} width={lw + nw} height={bh} rx={16 * s} fill="#0e1224" stroke={STYLE.outline} strokeWidth={6} opacity={0.94} />
						<text x={22 * s} y={bh * 0.66} {...txt(44 * s, '#ffffff', 'none', 0)} letterSpacing={2 * s}>
							{u.label}
						</text>
						<g transform={`translate(${lw + nw / 2 - 8 * s},${bh / 2}) scale(${pop * k},${pop * k * sy})`}>
							<rect x={-nw / 2 + 6 * s} y={-bh / 2 + 10 * s} width={nw - 12 * s} height={bh - 20 * s} rx={12 * s} fill={c} stroke={STYLE.outline} strokeWidth={4} />
							<text x={0} y={bh * 0.2} textAnchor="middle" {...txt(58 * s, '#0e1224', 'none', 0)}>
								{num}
							</text>
						</g>
						{since >= 0.08 && since < 0.5 && u.from !== undefined && u.from !== u.to && <rect x={0} y={0} width={lw + nw} height={bh} rx={16 * s} fill="#ffffff" opacity={0.5 * (1 - (since - 0.08) / 0.42)} />}
					</g>
				);
			}
			const from = u.from ?? 0;
			const k = ease('out', clamp((t - t0) / Math.min(1.6, dur * 0.7)));
			const v = Math.round(from + (u.to - from) * k);
			const pop = 1 + 0.08 * Math.sin(clamp((t - t0) / 0.3) * Math.PI);
			return (
				<g opacity={vis} transform={`translate(${W / 2},${u.y ?? H * 0.2}) scale(${pop})`}>
					<text textAnchor="middle" {...txt(190 * s, STYLE.accent)} strokeWidth={30 * s}>
						{(u.prefix ?? '') + v + (u.suffix ?? '')}
					</text>
					<text y={90 * s} textAnchor="middle" {...txt(66 * s)}>
						{u.label}
					</text>
				</g>
			);
		}
		case 'replay': {
			const k = ease('back', L.i);
			const blink = Math.floor(t * 2.2) % 2 === 0;
			const m = 46 * s;
			const c = 70 * s;
			const corner = (x: number, y: number, sx: number, sy: number) => <path d={`M ${x},${y + sy * c} L ${x},${y} L ${x + sx * c},${y}`} fill="none" stroke="#fff" strokeWidth={7 * s} strokeLinecap="round" opacity={0.85} />;
			return (
				<g opacity={vis}>
					{corner(m, m + 120 * s, 1, 1)}
					{corner(W - m, m + 120 * s, -1, 1)}
					{corner(m, H - m - 260 * s, 1, -1)}
					{corner(W - m, H - m - 260 * s, -1, -1)}
					<g transform={`translate(${W - 70 * s},${110 * s}) scale(${k})`}>
						<rect x={-250 * s} y={-44 * s} width={250 * s} height={88 * s} rx={14 * s} fill="#0e1224" stroke={STYLE.outline} strokeWidth={5} />
						<circle cx={-210 * s} cy={0} r={15 * s} fill="#ff2d3a" opacity={blink ? 1 : 0.25} />
						<text x={-110 * s} y={18 * s} textAnchor="middle" {...txt(50 * s, '#fff', 'none', 0)}>
							{u.label ?? 'REPLAY'}
						</text>
					</g>
				</g>
			);
		}
		case 'clock': {
			const k = ease('back', L.i);
			const p = clamp((t - t0) / Math.max(0.1, dur * 0.85));
			const mins = u.from + (u.to - u.from) * p;
			const mm = Math.floor(mins);
			const ss = Math.floor((mins - mm) * 60);
			const str = `${mm}:${String(ss).padStart(2, '0')}`;
			const y = u.y ?? H * 0.1;
			return (
				<g opacity={vis} transform={`translate(${W / 2},${y}) scale(${k})`}>
					<rect x={-230 * s} y={-80 * s} width={460 * s} height={160 * s} rx={22 * s} fill="#0b0e18" stroke={STYLE.outline} strokeWidth={7} />
					<rect x={-214 * s} y={-64 * s} width={428 * s} height={128 * s} rx={14 * s} fill="none" stroke={STYLE.accent} strokeWidth={3} opacity={0.6} />
					<text x={0} y={38 * s} textAnchor="middle" fontFamily="'Courier New', monospace" fontWeight={700} fontSize={112 * s} fill="#ff4d3a" style={{filter: 'drop-shadow(0 0 10px #ff4d3a)'}}>
						{str}
					</text>
					{u.label && (
						<text x={0} y={128 * s} textAnchor="middle" {...txt(44 * s, '#fff')}>
							{u.label}
						</text>
					)}
				</g>
			);
		}
		case 'decide': {
			const lt = t - t0;
			const tm = decideTimes(u);
			const title = u.title ?? "YOU'RE THE VAR";
			const n = u.options.length;
			const cols = u.colors ?? ['#ff3b3b', '#2fe6a0', STYLE.accent];
			const inK = ease('out', L.i);
			const revealed = lt >= tm.reveal;
			const hasAns = u.answer !== undefined;
			const rk = revealed ? ease('back', clamp((lt - tm.reveal) / 0.3)) : 0;
			// current countdown number (3-2-1) with a punchy scale-down per beat
			const ci = tm.counts.findIndex((c, i) => lt >= c && lt < (tm.counts[i + 1] ?? tm.reveal));
			const num = ci >= 0 ? tm.counts.length - ci : null;
			const ck = ci >= 0 ? clamp((lt - tm.counts[ci]) / tm.step) : 0;
			const gap = 100 * s;
			const bw = Math.min((W * 0.86 - gap * (n - 1)) / n, (n > 2 ? 480 : 620) * s);
			const bh = 170 * s;
			const by = H * 0.6;
			const fs = Math.min(88 * s, (bw * 0.86) / Math.max(4, Math.max(...u.options.map((o) => o.length)) * 0.62));
			const pulse = !revealed || !hasAns ? 1 + 0.03 * Math.sin(lt * 9) : 1;
			const button = (i: number) => {
				const cx = W / 2 + (i - (n - 1) / 2) * (bw + gap);
				const c = cols[i % cols.length];
				const right = hasAns && u.answer === i;
				const lit = revealed && right;
				const dim = revealed && hasAns && !right;
				const sc = (lit ? 1 + 0.12 * rk : dim ? 0.92 : pulse) * ease('back', clamp((lt - 0.1 - i * 0.08) / 0.3));
				return (
					<g key={i} transform={`translate(${cx},${by}) scale(${sc})`} opacity={dim ? 0.35 : 1}>
						<rect x={-bw / 2 + 10 * s} y={-bh / 2 + 14 * s} width={bw} height={bh} rx={28 * s} fill="#000" opacity={0.4} />
						<rect x={-bw / 2} y={-bh / 2} width={bw} height={bh} rx={28 * s} fill={lit ? c : '#0e1224'} stroke={lit ? '#ffffff' : c} strokeWidth={(lit ? 12 : 9) * s} />
						<text x={0} y={fs * 0.36} textAnchor="middle" {...txt(fs, lit ? '#ffffff' : c)} strokeWidth={fs * 0.16}>
							{u.options[i]}
						</text>
						{dim && <line x1={-bw / 2 + 30 * s} y1={0} x2={bw / 2 - 30 * s} y2={0} stroke="#ffffff" strokeWidth={10 * s} strokeLinecap="round" opacity={0.8} />}
						{lit && (
							<g transform={`translate(${bw / 2 - 10 * s},${-bh / 2 + 10 * s}) scale(${rk})`}>
								<circle r={44 * s} fill="#ffffff" stroke={STYLE.outline} strokeWidth={6 * s} />
								<path d={`M ${-20 * s},${0} L ${-5 * s},${16 * s} L ${22 * s},${-16 * s}`} fill="none" stroke={c} strokeWidth={11 * s} strokeLinecap="round" strokeLinejoin="round" />
							</g>
						)}
					</g>
				);
			};
			const fl = revealed && hasAns ? 1 - clamp((lt - tm.reveal) / 0.22) : 0;
			const tw = title.length * 34 * s + 80 * s;
			return (
				<g opacity={vis}>
					<rect x={0} y={0} width={W} height={H} fill="#050a1c" opacity={0.5 * inK} />
					{Array.from({length: 24}, (_, i) => (
						<rect key={i} x={0} y={(i / 24) * H} width={W} height={2} fill="#9fd8ff" opacity={0.05 * inK} />
					))}
					<g transform={`translate(${W / 2},${H * 0.14}) scale(${ease('back', L.i)}) rotate(-2)`}>
						<rect x={-tw / 2} y={-62 * s} width={tw} height={112 * s} rx={20 * s} fill={STYLE.accent} stroke={STYLE.outline} strokeWidth={8 * s} />
						<text x={0} y={22 * s} textAnchor="middle" {...txt(70 * s, '#0e1224', 'none', 0)}>
							{title}
						</text>
					</g>
					{num !== null && (
						<g transform={`translate(${W / 2},${H * 0.36}) scale(${1.5 - 0.5 * ease('out', clamp(ck / 0.35))})`} opacity={1 - 0.6 * clamp((ck - 0.7) / 0.3)}>
							<circle r={92 * s} fill="#0e1224" stroke="#ffffff" strokeWidth={8 * s} opacity={0.9} />
							<circle r={92 * s} fill="none" stroke={STYLE.accent} strokeWidth={10 * s} strokeDasharray={`${2 * Math.PI * 92 * s * (1 - ck)} ${2 * Math.PI * 92 * s}`} transform="rotate(-90)" />
							<text x={0} y={44 * s} textAnchor="middle" {...txt(130 * s, '#ffffff')} strokeWidth={16 * s}>
								{num}
							</text>
						</g>
					)}
					{u.options.map((_, i) => button(i))}
					{revealed && u.note && (
						<g transform={`translate(${W / 2},${by + bh / 2 + 90 * s}) scale(${rk})`}>
							<text textAnchor="middle" {...txt(54 * s, '#ffffff')}>
								{u.note}
							</text>
						</g>
					)}
					{fl > 0 && <rect x={0} y={0} width={W} height={H} fill={cols[u.answer! % cols.length]} opacity={0.45 * fl} />}
				</g>
			);
		}
		case 'splitLabel': {
			const k = ease('back', L.i);
			const h = (u.dir ?? 'v') === 'h';
			const x = h ? W * 0.5 : u.side === 'a' ? W * 0.27 : W * 0.73;
			const y = h ? (u.side === 'a' ? H * 0.08 : H * 0.53) : H * 0.2;
			return (
				<g opacity={vis} transform={`translate(${x},${y}) scale(${k}) rotate(${u.side === 'a' ? -3 : 3})`}>
					<text textAnchor="middle" {...txt(78 * s, u.color ?? '#fff')}>
						{u.text}
					</text>
				</g>
			);
		}
		case 'versus': {
			const k = ease('back', L.i);
			const y = H * 0.18;
			// long names shrink so they never run into the VS badge (each side has ~40% of the width)
			const fit = (t: string) => 96 * s * Math.min(1, 5.5 / Math.max(1, t.length));
			return (
				<g opacity={vis}>
					<text x={W * 0.24 - (1 - k) * W} y={y} textAnchor="middle" {...txt(fit(u.left), u.leftColor ?? '#fff')}>
						{u.left}
					</text>
					<text x={W * 0.76 + (1 - k) * W} y={y} textAnchor="middle" {...txt(fit(u.right), u.rightColor ?? '#fff')}>
						{u.right}
					</text>
					<g transform={`translate(${W / 2},${y - 30 * s}) scale(${k}) rotate(-8)`}>
						<text textAnchor="middle" y={30 * s} {...txt(120 * s, STYLE.accent)}>
							VS
						</text>
					</g>
				</g>
			);
		}
	}
};

export function wrap(text: string, max: number): string[] {
	const words = text.split(/\s+/);
	const lines: string[] = [];
	let cur = '';
	for (const w of words) {
		if ((cur + ' ' + w).trim().length > max && cur) {
			lines.push(cur);
			cur = w;
		} else cur = (cur + ' ' + w).trim();
	}
	if (cur) lines.push(cur);
	return lines;
}

/** Name label above a character's head, like a game marker. */
export const NameTag: React.FC<{x: number; y: number; text: string; scale: number; t: number; color?: string}> = ({x, y, text, scale, t, color}) => {
	const k = ease('back', clamp(t / 0.4));
	const w = text.length * 30 + 50;
	return (
		<g transform={`translate(${x},${y + Math.sin(t * 3) * 5}) scale(${scale * k})`}>
			<rect x={-w / 2} y={-56} width={w} height={56} rx={14} fill={color ?? '#0e1224'} stroke={STYLE.outline} strokeWidth={5} />
			<path d="M -14,-2 L 0,16 L 14,-2 Z" fill={color ?? '#0e1224'} stroke={STYLE.outline} strokeWidth={5} strokeLinejoin="round" />
			<rect x={-w / 2 + 6} y={-50} width={w - 12} height={4} fill="#fff" opacity={0.12} />
			<text y={-16} textAnchor="middle" {...txt(40, '#fff', 'none', 0)}>
				{text}
			</text>
		</g>
	);
};
