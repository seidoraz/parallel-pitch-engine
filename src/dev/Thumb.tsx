import React from 'react';
import {AbsoluteFill} from 'remotion';
import '../engine/fonts';
import {ShotView} from '../engine/Scene';
import {Ball, Trophy} from '../engine/props';
import {STYLE} from '../engine/style';
import {KITS} from '../cast';
import {Body} from '../rig/body/Body';
import {Head} from '../rig/head/Head';
import {resolveChar} from '../rig/adapter';
import {getExpr} from '../rig/expressions';
import {DEFAULT_LIGHT} from '../rig/ink';
import {getPose3} from '../rig/poses';
import type {ChOverride, ThumbEl, ThumbSpec} from '../episodes/thumbs-var';
import type {Character} from '../rig/types';
import type {Kit} from '../engine/character/types';

const charOf = (who: string, o?: ChOverride): Character => {
	const c = resolveChar(who);
	if (!o) return c;
	return {...c, face: {...c.face, ...o.face}, hair: {...c.hair, ...o.hair}, beard: {...c.beard, ...o.beard}, body: {...c.body, ...o.body}} as Character;
};
const kitOf = (k: string | Kit): Kit => (typeof k === 'string' ? KITS[k] : k);
const exprOf = (n: string, ex?: Record<string, unknown>) => ({...getExpr(n), ...ex});

/** design space; the composition scales it to its own size (1280x720) */
const W = 1920;
const H = 1080;
const F = STYLE.titleFont;
const INK = '#120c0a';

/** SVG filter: thick dark outline + thin coloured rim + soft coloured outer glow around a layer */
const OutlineFilter: React.FC<{id: string; color: string; ink?: number; rim?: number; glow?: number}> = ({id, color, ink = 7, rim = 5, glow = 26}) => (
	<filter id={id} x="-60%" y="-60%" width="220%" height="220%" colorInterpolationFilters="sRGB">
		<feMorphology in="SourceAlpha" operator="dilate" radius={ink} result="d1" />
		<feFlood floodColor={INK} result="ink" />
		<feComposite in="ink" in2="d1" operator="in" result="inkO" />
		<feMorphology in="SourceAlpha" operator="dilate" radius={ink + rim} result="d2" />
		<feFlood floodColor={color} result="col" />
		<feComposite in="col" in2="d2" operator="in" result="rimO" />
		<feGaussianBlur in="rimO" stdDeviation={glow} result="glowO" />
		<feMerge>
			<feMergeNode in="glowO" />
			<feMergeNode in="glowO" />
			<feMergeNode in="rimO" />
			<feMergeNode in="inkO" />
			<feMergeNode in="SourceGraphic" />
		</feMerge>
	</filter>
);

const TextBlock: React.FC<{e: Extract<ThumbEl, {type: 'text'}>; i: number}> = ({e, i}) => {
	const lh = e.lh ?? 0.92;
	const sw = e.sw ?? e.size * 0.16;
	const anchor = e.anchor ?? 'middle';
	const gid = `tg${i}`;
	const fill = e.fill2 ? `url(#${gid})` : e.fill ?? '#ffffff';
	return (
		<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? 0}) skewX(${e.skew ?? 0})`}>
			{e.fill2 && (
				<defs>
					<linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
						<stop offset="0.15" stopColor={e.fill ?? '#ffffff'} />
						<stop offset="0.95" stopColor={e.fill2} />
					</linearGradient>
				</defs>
			)}
			{e.lines.map((ln, j) => (
				<g key={j} transform={`translate(0,${j * e.size * lh})`}>
					{e.shadow !== false && (
						<text x={10} y={14} textAnchor={anchor} fontFamily={F} fontSize={e.size} fill="#000" opacity={0.55} stroke="#000" strokeWidth={sw * 2} strokeLinejoin="round" paintOrder="stroke">
							{ln}
						</text>
					)}
					<text x={0} y={0} textAnchor={anchor} fontFamily={F} fontSize={e.size} fill={fill} stroke={e.stroke ?? INK} strokeWidth={sw * 2} strokeLinejoin="round" paintOrder="stroke">
						{ln}
					</text>
				</g>
			))}
		</g>
	);
};

const El: React.FC<{e: ThumbEl; i: number}> = ({e, i}): React.ReactElement | null => {
	const fid = `f${i}`;
	switch (e.type) {
		case 'actor': {
			const pose = getPose3(e.pose, 0);
			const pp = (e.pp ?? {}) as Record<string, unknown>;
			const P = {...pose, ...pp, yaw: pose.yaw + (e.yaw ?? 0)} as typeof pose;
			for (const k of ['l', 'r', 'll', 'rl'] as const) if (pp[k]) (P as Record<string, unknown>)[k] = {...pose[k], ...(pp[k] as object)};
			const kit = {...kitOf(e.kit), number: e.number ?? 10};
			const hold = e.hold === 'trophy' ? <g transform="scale(0.55)"><Trophy /></g> : e.hold === 'ball' ? <Ball r={30} /> : undefined;
			return (
				<g>
					{e.glow && <defs><OutlineFilter id={fid} color={e.glow} /></defs>}
					<g filter={e.glow ? `url(#${fid})` : undefined}>
						<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? 0}) scale(${(e.flip ? -1 : 1) * e.s},${e.s})`}>
							<Body ch={charOf(e.who, e.ch)} kit={kit} pose={P} e={exprOf(e.expr, e.ex)} look={e.look ?? [0, 0]} talk={0} blink={0} t={0} light={DEFAULT_LIGHT} hold={hold} />
						</g>
					</g>
				</g>
			);
		}
		case 'head':
			return (
				<g>
					{e.glow && <defs><OutlineFilter id={fid} color={e.glow} /></defs>}
					<g filter={e.glow ? `url(#${fid})` : undefined}>
						<g transform={`translate(${e.x},${e.y}) scale(${(e.flip ? -1 : 1) * e.s},${e.s})`}>
							<Head ch={charOf(e.who, e.ch)} pose={{yaw: e.yaw ?? 0, pitch: e.pitch ?? 0, roll: e.roll ?? 0}} e={exprOf(e.expr, e.ex)} look={e.look ?? [0, 0]} talk={0} blink={0} t={0} light={DEFAULT_LIGHT} />
						</g>
					</g>
				</g>
			);
		case 'trophy':
			return (
				<g>
					{e.glow && <defs><OutlineFilter id={fid} color={e.glow} ink={4} rim={6} glow={34} /></defs>}
					<g filter={e.glow ? `url(#${fid})` : undefined}>
						<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? 0}) scale(${e.s})`} style={e.gray ? {filter: 'grayscale(1) brightness(0.55)'} : undefined}>
							<Trophy color={e.color} />
							{e.crack && (
								<g fill="none" strokeLinejoin="round" strokeLinecap="round">
									<polyline points="-8,-182 6,-150 -12,-124 10,-100 -4,-76 8,-48" stroke={INK} strokeWidth={11} />
									<polyline points="6,-150 30,-140 44,-116" stroke={INK} strokeWidth={8} />
									<polyline points="-12,-124 -34,-112 -42,-94" stroke={INK} strokeWidth={8} />
									<polyline points="-8,-182 6,-150 -12,-124 10,-100 -4,-76 8,-48" stroke="#fff3b0" strokeWidth={3} transform="translate(3,0)" opacity={0.7} />
								</g>
							)}
						</g>
					</g>
				</g>
			);
		case 'ball': {
			const r = e.r;
			const cid = `bc${i}`;
			const hit = e.hit;
			return (
				<g transform={`translate(${e.x},${e.y})`}>
					<defs>
						<clipPath id={cid}>
							<circle r={r} />
						</clipPath>
						<radialGradient id={`${cid}s`} cx="0.35" cy="0.3" r="0.8">
							<stop offset="0.5" stopColor="#000" stopOpacity="0" />
							<stop offset="1" stopColor="#1a0a00" stopOpacity="0.45" />
						</radialGradient>
					</defs>
					{hit !== undefined &&
						[-28, 0, 28].map((d, j) => {
							const a = ((hit + d) * Math.PI) / 180;
							const r0 = r * 1.18;
							const r1 = r * (j === 1 ? 1.75 : 1.55);
							return (
								<g key={j} strokeLinecap="round">
									<line x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={INK} strokeWidth={r * 0.13} />
									<line x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke="#ffffff" strokeWidth={r * 0.065} />
								</g>
							);
						})}
					<ellipse cx={r * 0.12} cy={r * 0.16} rx={r * 1.02} ry={r} fill="#000" opacity={0.35} />
					<g transform={`rotate(${e.rot ?? 0})`}>
						{e.style === 'azteca' ? (
							<g>
								<circle r={r} fill="#fbfbf6" />
								<g clipPath={`url(#${cid})`}>
									{[0, 120, 240, 60, 180, 300].map((a, j) => {
										const rr = j < 3 ? r * 0.5 : r * 1.02;
										const sz = j < 3 ? r * 0.3 : r * 0.36;
										const ax = Math.cos(((a - 90) * Math.PI) / 180) * rr;
										const ay = Math.sin(((a - 90) * Math.PI) / 180) * rr;
										const pts = [0, 120, 240].map((b) => {
											const q = ((a + b + (j < 3 ? 180 : 0) - 90) * Math.PI) / 180;
											return `${ax + Math.cos(q) * sz},${ay + Math.sin(q) * sz}`;
										});
										return (
											<g key={j}>
												<polygon points={pts.join(' ')} fill="#1d1412" stroke="#1d1412" strokeWidth={r * 0.08} strokeLinejoin="round" />
											</g>
										);
									})}
									<circle r={r} fill={`url(#${cid}s)`} />
								</g>
							</g>
						) : e.style === 'leather24' ? (
							<g>
								<circle r={r} fill={e.color ?? '#d98a2b'} />
								<g clipPath={`url(#${cid})`} fill="none" stroke="#5a2e0c" strokeWidth={r * 0.03} strokeLinecap="round">
									{/* central group (3 vertical panels), top / bottom groups (horizontal), side groups (horizontal) */}
									<path d={`M ${-r * 0.42},${-r * 0.45} Q ${-r * 0.46},0 ${-r * 0.42},${r * 0.45} M ${r * 0.42},${-r * 0.45} Q ${r * 0.46},0 ${r * 0.42},${r * 0.45}`} strokeWidth={r * 0.045} />
									<path d={`M ${-r * 0.14},${-r * 0.47} Q ${-r * 0.15},0 ${-r * 0.14},${r * 0.47} M ${r * 0.14},${-r * 0.47} Q ${r * 0.15},0 ${r * 0.14},${r * 0.47}`} />
									<path d={`M ${-r * 0.42},${-r * 0.45} Q 0,${-r * 0.52} ${r * 0.42},${-r * 0.45} M ${-r * 0.42},${r * 0.45} Q 0,${r * 0.52} ${r * 0.42},${r * 0.45}`} strokeWidth={r * 0.045} />
									<path d={`M ${-r * 0.5},${-r * 0.7} Q 0,${-r * 0.8} ${r * 0.5},${-r * 0.7} M ${-r * 0.45},${-r * 0.9} Q 0,${-r * 1.0} ${r * 0.45},${-r * 0.9}`} />
									<path d={`M ${-r * 0.5},${r * 0.7} Q 0,${r * 0.8} ${r * 0.5},${r * 0.7} M ${-r * 0.45},${r * 0.9} Q 0,${r * 1.0} ${r * 0.45},${r * 0.9}`} />
									<path d={`M ${-r * 0.7},${-r * 0.5} Q ${-r * 0.78},0 ${-r * 0.7},${r * 0.5} M ${r * 0.7},${-r * 0.5} Q ${r * 0.78},0 ${r * 0.7},${r * 0.5}`} />
									<path d={`M ${-r * 0.9},${-r * 0.4} Q ${-r * 0.97},0 ${-r * 0.9},${r * 0.4} M ${r * 0.9},${-r * 0.4} Q ${r * 0.97},0 ${r * 0.9},${r * 0.4}`} />
									<path d={`M ${-r * 0.42},${-r * 0.45} L ${-r * 0.75},${-r * 0.75} M ${r * 0.42},${-r * 0.45} L ${r * 0.75},${-r * 0.75} M ${-r * 0.42},${r * 0.45} L ${-r * 0.75},${r * 0.75} M ${r * 0.42},${r * 0.45} L ${r * 0.75},${r * 0.75}`} strokeWidth={r * 0.045} />
									{/* stitching on the lace */}
									<path d={`M ${-r * 0.06},${-r * 0.62} L ${r * 0.06},${-r * 0.62}`} stroke="#f3e2c0" strokeWidth={r * 0.05} />
									<circle r={r} fill={`url(#${cid}s)`} stroke="none" />
								</g>
							</g>
						) : e.color ? (
							<circle r={r} fill={e.color} />
						) : (
							<Ball r={r} />
						)}
						<circle r={r} fill="none" stroke={INK} strokeWidth={Math.max(6, r * 0.05)} />
						<ellipse cx={-r * 0.38} cy={-r * 0.42} rx={r * 0.24} ry={r * 0.13} fill="#fff" opacity={0.6} transform="rotate(-30)" />
					</g>
				</g>
			);
		}
		case 'fist': {
			const skin = e.skin ?? '#cf9670';
			const dark = '#a8714a';
			const O = {stroke: INK, strokeWidth: 7, strokeLinejoin: 'round' as const};
			return (
				<g>
					{e.arm && e.arm.w2 !== undefined && (() => {
						// tapered arm (w at the shoulder -> w2 at the wrist) with a shirt sleeve that starts inside the torso
						// (no outline on its shoulder end, so it reads as part of the shirt) and covers the top `len` of the arm
						const a = e.arm;
						const w2 = a.w2 as number;
						const r = ((e.rot ?? 0) * Math.PI) / 180;
						const wx = e.x - Math.sin(r) * 50 * e.s;
						const wy = e.y + Math.cos(r) * 50 * e.s;
						const L = Math.hypot(wx - a.x, wy - a.y) || 1;
						const u: [number, number] = [(wx - a.x) / L, (wy - a.y) / L];
						const n: [number, number] = [-u[1], u[0]];
						const at = (t: number, off: number): string => `${a.x + u[0] * t + n[0] * off},${a.y + u[1] * t + n[1] * off}`;
						const armPts = [at(-10, -a.w / 2), at(L, -w2 / 2), at(L, w2 / 2), at(-10, a.w / 2)].join(' ');
						const sl = a.sleeve;
						const t1 = L * (sl?.len ?? 0);
						const sw0 = a.w * 1.22;
						const sw1 = a.w * 1.12;
						const back = a.back ?? 40;
						const slPts = sl ? [at(-back, -sw0 / 2), at(t1, -sw1 / 2), at(t1, sw1 / 2), at(-back, sw0 / 2)].join(' ') : '';
						return (
							<g strokeLinejoin="round" strokeLinecap="round">
								<polygon points={armPts} fill={skin} stroke={INK} strokeWidth={a.ink ?? 12} />
								<polygon points={[at(0, a.w * 0.12), at(L, w2 * 0.12), at(L, w2 / 2 - 4), at(0, a.w / 2 - 4)].join(' ')} fill={dark} opacity={0.45} />
								{sl && (
									<g>
										{/* outline first (sleeve + rounded shoulder cap), then the fills over it: one silhouette, no seam inside */}
										<polygon points={slPts} fill="none" stroke={INK} strokeWidth={(a.ink ?? 12) * 2} />
										<circle cx={a.x - u[0] * back} cy={a.y - u[1] * back} r={sw0 / 2} fill="none" stroke={INK} strokeWidth={(a.ink ?? 12) * 2} />
										<polygon points={slPts} fill={sl.color} />
										<circle cx={a.x - u[0] * back} cy={a.y - u[1] * back} r={sw0 / 2} fill={sl.color} />
										<polygon points={[at(-back, sw0 * 0.18), at(t1, sw1 * 0.18), at(t1, sw1 / 2), at(-back, sw0 / 2)].join(' ')} fill="#000" opacity={0.1} />
									</g>
								)}
							</g>
						);
					})()}
					{e.arm && e.arm.w2 === undefined && (() => {
						const a = e.arm;
						const wx = e.x;
						const wy = e.y + 40 * e.s;
						const sl = a.sleeve;
						// sleeve end point (fraction `len` of the way from the shoulder to the wrist)
						const sx = a.x + (wx - a.x) * (sl?.len ?? 0);
						const sy = a.y + (wy - a.y) * (sl?.len ?? 0);
						return (
							<g strokeLinecap="round">
								<line x1={wx} y1={wy} x2={a.x} y2={a.y} stroke={INK} strokeWidth={a.w + 16} />
								<line x1={wx} y1={wy} x2={a.x} y2={a.y} stroke={skin} strokeWidth={a.w} />
								<line x1={wx + a.w * 0.25} y1={wy} x2={a.x + a.w * 0.25} y2={a.y} stroke={dark} strokeWidth={a.w * 0.3} opacity={0.55} />
								{sl && (
									<g>
										<line x1={sx} y1={sy} x2={a.x} y2={a.y} stroke={INK} strokeWidth={a.w * 1.35 + 16} strokeLinecap="butt" />
										<line x1={sx} y1={sy} x2={a.x} y2={a.y} stroke={sl.color} strokeWidth={a.w * 1.35} strokeLinecap="butt" />
										{sl.stripe && <line x1={sx} y1={sy} x2={a.x} y2={a.y} stroke={sl.stripe} strokeWidth={a.w * 0.4} strokeLinecap="butt" />}
										<line x1={sx + a.w * 0.3} y1={sy} x2={a.x + a.w * 0.3} y2={a.y} stroke="#000" strokeWidth={a.w * 0.3} opacity={0.12} strokeLinecap="butt" />
									</g>
								)}
							</g>
						);
					})()}
					<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? 0}) scale(${e.s})`}>
						{/* palm block */}
						<path d="M -72,-30 Q -78,40 -40,68 L 40,68 Q 78,40 72,-30 Z" fill={skin} {...O} />
						<path d="M 30,-20 Q 70,10 40,66 L 62,52 Q 78,20 72,-28 Z" fill={dark} opacity={0.5} />
						{/* four knuckles / curled fingers */}
						{[-54, -18, 18, 54].map((x, j) => (
							<g key={j}>
								<rect x={x - 19} y={-62} width={38} height={62} rx={18} fill={skin} {...O} />
								<path d={`M ${x - 9},-48 Q ${x},-56 ${x + 9},-48`} fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" />
								<path d={`M ${x - 10},-8 Q ${x},-2 ${x + 10},-8`} fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" />
							</g>
						))}
						{/* thumb across the front */}
						<path d="M -78,6 Q -60,-8 -10,4 Q 14,10 10,26 Q 4,38 -24,32 Q -62,30 -78,30 Z" fill={skin} {...O} />
						<path d="M -4,12 Q 4,18 2,26" fill="none" stroke={dark} strokeWidth={4} strokeLinecap="round" />
					</g>
				</g>
			);
		}
		case 'brackets': {
			const c = e.color ?? '#ffd23f';
			const L = e.len ?? 90;
			const x0 = e.x;
			const y0 = e.y;
			const x1 = e.x + e.w;
			const y1 = e.y + e.h;
			const d = [
				`M ${x0},${y0 + L} L ${x0},${y0} L ${x0 + L},${y0}`,
				`M ${x1 - L},${y0} L ${x1},${y0} L ${x1},${y0 + L}`,
				`M ${x0},${y1 - L} L ${x0},${y1} L ${x0 + L},${y1}`,
				`M ${x1 - L},${y1} L ${x1},${y1} L ${x1},${y1 - L}`,
			].join(' ');
			const sw = e.sw ?? 14;
			return (
				<g fill="none" strokeLinecap="square">
					<path d={d} stroke={INK} strokeWidth={sw + 14} />
					<path d={d} stroke={c} strokeWidth={sw} />
				</g>
			);
		}
		case 'tag': {
			const w = e.text.length * e.size * 0.56 + e.size * 0.8;
			const h = e.size * 1.25;
			const bg = e.bg ?? '#e5202a';
			const ts = e.tabSize ?? e.size * 0.6;
			const tw = (e.tab ?? '').length * ts * 0.58 + ts * 0.8;
			// tail: a triangle from the top edge (around the point's x, clamped to the tag) to the point (absolute coords)
			const tail = e.tail ? (() => {
				const px = e.tail[0] - e.x;
				const py = e.tail[1] - e.y;
				const bx = Math.max(-w / 2 + 60, Math.min(w / 2 - 60, px));
				return `${bx - 38},${-h / 2 + 6} ${px},${py} ${bx + 38},${-h / 2 + 6}`;
			})() : undefined;
			return (
				<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? 0})`}>
					<rect x={-w / 2 + 10} y={-h / 2 + 14} width={w} height={h} rx={h * 0.14} fill="#000" opacity={0.5} />
					{tail && <polygon points={tail} fill={bg} stroke={INK} strokeWidth={10} strokeLinejoin="round" />}
					<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.14} fill={bg} stroke={INK} strokeWidth={10} />
					{tail && <polygon points={tail} fill={bg} />}
					<text x={0} y={e.size * 0.36} textAnchor="middle" fontFamily={F} fontSize={e.size} fill={e.fg ?? '#ffffff'} stroke={INK} strokeWidth={e.size * 0.08} paintOrder="stroke" strokeLinejoin="round">
						{e.text}
					</text>
					{e.tab && (
						<g transform={`translate(${-w / 2 + tw / 2 - 10},${-h / 2 - ts * 0.42})`}>
							<rect x={-tw / 2} y={-ts * 0.72} width={tw} height={ts * 1.32} rx={ts * 0.18} fill="#0b0b0e" stroke={INK} strokeWidth={8} />
							<text x={0} y={ts * 0.33} textAnchor="middle" fontFamily={F} fontSize={ts} fill="#ffffff">
								{e.tab}
							</text>
						</g>
					)}
				</g>
			);
		}
		case 'shadow':
			return (
				<g>
					<defs>
						<radialGradient id={`sh${i}`}>
							<stop offset="0" stopColor="#000" stopOpacity={e.opacity ?? 0.6} />
							<stop offset="1" stopColor="#000" stopOpacity="0" />
						</radialGradient>
					</defs>
					<ellipse cx={e.x} cy={e.y} rx={e.rx} ry={e.ry} fill={`url(#sh${i})`} />
				</g>
			);
		case 'line': {
			const d = e.pts.map((p, j) => `${j ? 'L' : 'M'} ${p[0]},${p[1]}`).join(' ');
			const w = e.w ?? 10;
			return (
				<g fill="none" strokeLinecap="round" strokeLinejoin="round">
					<path d={d} stroke={INK} strokeWidth={w + 12} />
					<path d={d} stroke={e.color ?? '#e5202a'} strokeWidth={w} />
				</g>
			);
		}
		case 'monitor': {
			const {w, h} = e;
			const top = (e.labelSize ?? 90) * 1.25;
			const cid = `mc${i}`;
			return (
				<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? 0})`}>
					<defs>
						<clipPath id={cid}>
							<rect x={-w / 2} y={-h / 2} width={w} height={h} />
						</clipPath>
						<linearGradient id={`${cid}g`} x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
							<stop offset="0.4" stopColor="#ffffff" stopOpacity="0.04" />
							<stop offset="0.41" stopColor="#ffffff" stopOpacity="0" />
						</linearGradient>
					</defs>
					{/* stand */}
					<rect x={-26} y={h / 2} width={52} height={700} fill="#1b1f27" stroke={INK} strokeWidth={8} />
					{/* glow of the screen */}
					<rect x={-w / 2 - 60} y={-h / 2 - top - 60} width={w + 120} height={h + top + 140} rx={60} fill="#9fd8ff" opacity={0.18} filter="blur(30px)" />
					{/* bezel + top bar */}
					<rect x={-w / 2 - 34} y={-h / 2 - top} width={w + 68} height={h + top + 34} rx={28} fill="#151922" stroke={INK} strokeWidth={12} />
					<rect x={-w / 2 - 22} y={-h / 2 - top + 12} width={w + 44} height={top - 18} rx={16} fill="#050608" />
					<text x={0} y={-h / 2 - top / 2 + (e.labelSize ?? 90) * 0.36} textAnchor="middle" fontFamily={F} fontSize={e.labelSize ?? 90} fill="#ffffff" style={{letterSpacing: 10}}>
						{e.label ?? 'VAR'}
					</text>
					<circle cx={w / 2 - 30} cy={-h / 2 - top / 2 + 4} r={16} fill="#ff2b2b" />
					{/* screen */}
					<rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} fill="#000" />
					<g clipPath={`url(#${cid})`}>
						<rect x={-w / 2} y={-h / 2} width={w} height={h} fill={e.screenBg ?? '#2b6fb0'} />
						<g transform={`translate(${-w / 2},${-h / 2})`}>
							{e.inner.map((el, j) => (
								<El key={j} e={el} i={i * 100 + j + 1000} />
							))}
						</g>
						<g opacity={0.1}>
							{Array.from({length: Math.floor(h / 8)}, (_, j) => (
								<rect key={j} x={-w / 2} y={-h / 2 + j * 8} width={w} height={3} fill="#000" />
							))}
						</g>
						<rect x={-w / 2} y={-h / 2} width={w} height={h} fill={`url(#${cid}g)`} />
					</g>
					<path d={`M ${-w / 2 - 20},${-h / 2 - top + 4} L ${w / 2 + 10},${-h / 2 - top + 4}`} stroke="#bfe6ff" strokeWidth={6} opacity={0.6} strokeLinecap="round" />
				</g>
			);
		}
		case 'text':
			return <TextBlock e={e} i={i} />;
		case 'stamp': {
			const c = e.color ?? '#ff2b2b';
			const w = e.w ?? e.text.length * e.size * 0.58 + e.size * 0.9;
			const h = e.h ?? e.size * 1.35;
			const ts = e.tabSize ?? e.size * 0.5;
			const tw = (e.tab ?? '').length * ts * 0.6 + ts * 0.8;
			return (
				<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? -8})`}>
					{e.rough && (
						<defs>
							<filter id={`r${i}`} x="-10%" y="-10%" width="120%" height="120%">
								<feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} />
								<feDisplacementMap in="SourceGraphic" scale={14} />
							</filter>
						</defs>
					)}
					<rect x={-w / 2 + 12} y={-h / 2 + 16} width={w} height={h} rx={h * 0.12} fill="#000" opacity={0.5} />
					<g filter={e.rough ? `url(#r${i})` : undefined}>
						<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.12} fill={c} stroke={INK} strokeWidth={12} />
						<rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={h * 0.08} fill="none" stroke="#ffffff" strokeWidth={8} />
					</g>
					<text x={0} y={e.size * 0.36 + (e.tab ? h * 0.06 : 0)} textAnchor="middle" fontFamily={F} fontSize={e.size} fill="#ffffff" stroke={INK} strokeWidth={e.size * 0.1} paintOrder="stroke" strokeLinejoin="round">
						{e.text}
					</text>
					{e.tab && (
						<g transform={`translate(${-w / 2 + tw / 2 - 10},${-h / 2 - ts * 0.15})`}>
							<rect x={-tw / 2} y={-ts * 0.72} width={tw} height={ts * 1.32} rx={ts * 0.18} fill="#0b0b0e" stroke={INK} strokeWidth={8} />
							<text x={0} y={ts * 0.33} textAnchor="middle" fontFamily={F} fontSize={ts} fill="#ffffff">
								{e.tab}
							</text>
						</g>
					)}
				</g>
			);
		}
		case 'pill': {
			const h = e.size * 1.5;
			const tw = e.text.length * e.size * 0.58;
			const lead = e.dot === undefined ? e.size * 0.6 : h * 0.62 + e.size * 0.6;
			const w = tw + lead + e.size * 0.6;
			const tx = -w / 2 + lead + tw / 2;
			return (
				<g transform={`translate(${e.x},${e.y})`}>
					<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={e.bg ?? '#0b0d12'} stroke={INK} strokeWidth={8} />
					{e.dot !== undefined && <circle cx={-w / 2 + h * 0.62} cy={0} r={e.size * 0.3} fill={e.dot || '#ff3b3b'} />}
					<text x={tx} y={e.size * 0.36} textAnchor="middle" fontFamily={F} fontSize={e.size} fill={e.fg ?? '#ffffff'} style={{letterSpacing: e.size * 0.06}}>
						{e.text}
					</text>
				</g>
			);
		}
		case 'ring': {
			const c = e.color ?? '#ffd23f';
			const w = e.w ?? 14;
			return (
				<g>
					<circle cx={e.x} cy={e.y} r={e.r} fill="none" stroke={INK} strokeWidth={w + 12} opacity={0.8} />
					<circle cx={e.x} cy={e.y} r={e.r} fill="none" stroke={c} strokeWidth={w} />
				</g>
			);
		}
		case 'arrow': {
			const c = e.color ?? '#ffd23f';
			const w = e.w ?? 22;
			const a = Math.atan2(e.y2 - e.y1, e.x2 - e.x1);
			const hl = w * 2.6;
			const bx = e.x2 - Math.cos(a) * hl;
			const by = e.y2 - Math.sin(a) * hl;
			const nx = -Math.sin(a) * w * 1.6;
			const ny = Math.cos(a) * w * 1.6;
			const head = `${e.x2},${e.y2} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`;
			return (
				<g strokeLinecap="round" strokeLinejoin="round">
					<line x1={e.x1} y1={e.y1} x2={bx} y2={by} stroke={INK} strokeWidth={w + 14} />
					<polygon points={head} fill={INK} stroke={INK} strokeWidth={14} />
					<line x1={e.x1} y1={e.y1} x2={bx} y2={by} stroke={c} strokeWidth={w} />
					<polygon points={head} fill={c} />
				</g>
			);
		}
		case 'measure': {
			const c = e.color ?? '#ffd23f';
			const size = e.size ?? 120;
			const lx = e.labelX ?? e.x + 40;
			const my = (e.y1 + e.y2) / 2;
			const lw = e.label.length * size * 0.56 + size * 0.7;
			return (
				<g strokeLinecap="round">
					{[e.y1, e.y2].map((y, j) => (
						<g key={j}>
							<line x1={e.x - 40} y1={y} x2={e.x + 40} y2={y} stroke={INK} strokeWidth={22} />
							<line x1={e.x - 40} y1={y} x2={e.x + 40} y2={y} stroke={c} strokeWidth={11} />
						</g>
					))}
					<line x1={e.x} y1={e.y1} x2={e.x} y2={e.y2} stroke={INK} strokeWidth={22} />
					<line x1={e.x} y1={e.y1} x2={e.x} y2={e.y2} stroke={c} strokeWidth={11} />
					<line x1={e.x} y1={my} x2={lx} y2={my} stroke={INK} strokeWidth={16} />
					<line x1={e.x} y1={my} x2={lx} y2={my} stroke={c} strokeWidth={7} />
					<g transform={`translate(${lx + lw / 2},${my})`}>
						<rect x={-lw / 2 + 10} y={-size * 0.66 + 14} width={lw} height={size * 1.32} rx={size * 0.3} fill="#000" opacity={0.5} />
						<rect x={-lw / 2} y={-size * 0.66} width={lw} height={size * 1.32} rx={size * 0.3} fill={c} stroke={INK} strokeWidth={12} />
						<text x={0} y={size * 0.36} textAnchor="middle" fontFamily={F} fontSize={size} fill={INK}>
							{e.label}
						</text>
					</g>
				</g>
			);
		}
		case 'goalLine': {
			const lw = e.w ?? 28;
			return (
				<g>
					{e.net && (
						<g>
							<rect x={e.x1} y={0} width={e.x2 - e.x1} height={e.y} fill="#0b1018" opacity={0.72} />
							{Array.from({length: 40}, (_, j) => (
								<line key={`a${j}`} x1={e.x1 + j * 60 - 600} y1={0} x2={e.x1 + j * 60} y2={e.y} stroke="#ffffff" strokeWidth={3} opacity={0.22} />
							))}
							{Array.from({length: 40}, (_, j) => (
								<line key={`b${j}`} x1={e.x1 + j * 60} y1={0} x2={e.x1 + j * 60 - 600} y2={e.y} stroke="#ffffff" strokeWidth={3} opacity={0.22} />
							))}
						</g>
					)}
					<rect x={e.x1 - 20} y={e.y} width={e.x2 - e.x1 + 40} height={lw} fill="#ffffff" stroke={INK} strokeWidth={8} />
					{e.post !== undefined && <rect x={e.post - 40} y={e.y - 40} width={80} height={lw + 80} rx={40} fill="#ffffff" stroke={INK} strokeWidth={10} />}
				</g>
			);
		}
		case 'frame': {
			const c = e.color ?? '#ffd23f';
			const m = e.inset ?? 46;
			const L = 150;
			const corner = (x: number, y: number, sx: number, sy: number) => `M ${x},${y + sy * L} L ${x},${y} L ${x + sx * L},${y}`;
			const d = [corner(m, m, 1, 1), corner(W - m, m, -1, 1), corner(m, H - m, 1, -1), corner(W - m, H - m, -1, -1)].join(' ');
			return (
				<g fill="none" strokeLinecap="square">
					<path d={d} stroke={INK} strokeWidth={30} />
					<path d={d} stroke={c} strokeWidth={16} />
				</g>
			);
		}
		case 'rays': {
			const n = e.n ?? 16;
			const r = e.r ?? 1400;
			return (
				<g opacity={e.opacity ?? 0.22}>
					{Array.from({length: n}, (_, j) => {
						const a0 = (j / n) * Math.PI * 2;
						const a1 = a0 + (Math.PI / n) * 0.9;
						return <polygon key={j} points={`${e.x},${e.y} ${e.x + Math.cos(a0) * r},${e.y + Math.sin(a0) * r} ${e.x + Math.cos(a1) * r},${e.y + Math.sin(a1) * r}`} fill={e.color} />;
					})}
				</g>
			);
		}
		case 'cross': {
			const c = e.color ?? '#ff2b2b';
			const s = e.s;
			const d = `M ${-s},${-s} L ${s},${s} M ${s},${-s} L ${-s},${s}`;
			return (
				<g transform={`translate(${e.x},${e.y})`} strokeLinecap="round">
					<path d={d} stroke={INK} strokeWidth={s * 0.5 + 16} />
					<path d={d} stroke={c} strokeWidth={s * 0.5} />
				</g>
			);
		}
	}
};

export const Thumb: React.FC<{spec: ThumbSpec}> = ({spec}) => {
	const b = spec.bg;
	const z = b.zoom ?? 1;
	return (
		<AbsoluteFill style={{background: '#05070d', overflow: 'hidden'}}>
			{/* backdrop: the engine set, blurred + darkened (so the subject pops) */}
			<AbsoluteFill style={{filter: `blur(${b.blur ?? 5}px) brightness(${1 - (b.dark ?? 0.35)}) saturate(1.25)`, transform: `scale(${z * 1.04})`, transformOrigin: `${(b.cx ?? 0.5) * 100}% ${(b.cy ?? 0.5) * 100}%`}}>
				<ShotView shot={{dur: 1, set: b.set, actors: [], handheld: 0, grade: 'none'}} words={[]} first />
			</AbsoluteFill>
			{b.tint && <AbsoluteFill style={{background: b.tint, opacity: b.tintAlpha ?? 0.35, mixBlendMode: 'multiply'}} />}
			<AbsoluteFill>
				<svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
					<defs>
						<radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
							<stop offset="0.45" stopColor="#000" stopOpacity="0" />
							<stop offset="1" stopColor="#000" stopOpacity={spec.vignette ?? 0.75} />
						</radialGradient>
						{spec.glow && (
							<radialGradient id="fglow">
								<stop offset="0" stopColor={spec.glow.color} stopOpacity={spec.glow.alpha ?? 0.7} />
								<stop offset="1" stopColor={spec.glow.color} stopOpacity="0" />
							</radialGradient>
						)}
					</defs>
					{spec.glow && <circle cx={spec.glow.x} cy={spec.glow.y} r={spec.glow.r} fill="url(#fglow)" />}
					<rect width={W} height={H} fill="url(#vig)" />
					{spec.els.map((e, i) => (
						<El key={i} e={e} i={i} />
					))}
				</svg>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};
