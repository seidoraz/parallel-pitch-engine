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
import type {ThumbEl, ThumbSpec} from '../episodes/thumbs-var';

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

const El: React.FC<{e: ThumbEl; i: number}> = ({e, i}) => {
	const fid = `f${i}`;
	switch (e.type) {
		case 'actor': {
			const pose = getPose3(e.pose, 0);
			const pp = (e.pp ?? {}) as Record<string, unknown>;
			const P = {...pose, ...pp, yaw: pose.yaw + (e.yaw ?? 0)} as typeof pose;
			for (const k of ['l', 'r', 'll', 'rl'] as const) if (pp[k]) (P as Record<string, unknown>)[k] = {...pose[k], ...(pp[k] as object)};
			const kit = {...KITS[e.kit], number: e.number ?? 10};
			const hold = e.hold === 'trophy' ? <g transform="scale(0.55)"><Trophy /></g> : e.hold === 'ball' ? <Ball r={30} /> : undefined;
			return (
				<g>
					{e.glow && <defs><OutlineFilter id={fid} color={e.glow} /></defs>}
					<g filter={e.glow ? `url(#${fid})` : undefined}>
						<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? 0}) scale(${(e.flip ? -1 : 1) * e.s},${e.s})`}>
							<Body ch={resolveChar(e.who)} kit={kit} pose={P} e={getExpr(e.expr)} look={e.look ?? [0, 0]} talk={0} blink={0} t={0} light={DEFAULT_LIGHT} hold={hold} />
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
							<Head ch={resolveChar(e.who)} pose={{yaw: e.yaw ?? 0, pitch: e.pitch ?? 0, roll: e.roll ?? 0}} e={getExpr(e.expr)} look={e.look ?? [0, 0]} talk={0} blink={0} t={0} light={DEFAULT_LIGHT} />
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
		case 'ball':
			return (
				<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? 0})`}>
					<ellipse cx={e.r * 0.12} cy={e.r * 0.16} rx={e.r * 1.02} ry={e.r * 1.0} fill="#000" opacity={0.35} />
					{e.color ? (
						// leather ball of the 60s: coloured panels, curved seams
						<g>
							<circle r={e.r} fill={e.color} stroke={INK} strokeWidth={e.r * 0.06} />
							<g fill="none" stroke={INK} strokeWidth={e.r * 0.035} strokeLinecap="round" opacity={0.85}>
								<path d={`M ${-e.r},0 Q 0,${-e.r * 0.35} ${e.r},0`} />
								<path d={`M ${-e.r * 0.92},${e.r * 0.38} Q 0,${e.r * 0.05} ${e.r * 0.92},${e.r * 0.38}`} />
								<path d={`M 0,${-e.r} Q ${-e.r * 0.35},0 0,${e.r}`} />
								<path d={`M ${e.r * 0.38},${-e.r * 0.92} Q ${e.r * 0.05},0 ${e.r * 0.38},${e.r * 0.92}`} />
							</g>
							<circle r={e.r} fill="none" stroke={INK} strokeWidth={e.r * 0.06} />
							<ellipse cx={-e.r * 0.38} cy={-e.r * 0.42} rx={e.r * 0.26} ry={e.r * 0.14} fill="#fff" opacity={0.55} transform="rotate(-30)" />
						</g>
					) : (
						<Ball r={e.r} />
					)}
				</g>
			);
		case 'text':
			return <TextBlock e={e} i={i} />;
		case 'stamp': {
			const c = e.color ?? '#ff2b2b';
			const w = e.text.length * e.size * 0.58 + e.size * 0.9;
			const h = e.size * 1.35;
			return (
				<g transform={`translate(${e.x},${e.y}) rotate(${e.rot ?? -8})`}>
					<rect x={-w / 2 + 12} y={-h / 2 + 16} width={w} height={h} rx={h * 0.16} fill="#000" opacity={0.5} />
					<rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h * 0.16} fill={c} stroke={INK} strokeWidth={12} />
					<rect x={-w / 2 + 16} y={-h / 2 + 16} width={w - 32} height={h - 32} rx={h * 0.1} fill="none" stroke="#ffffff" strokeWidth={7} />
					<text x={0} y={e.size * 0.36} textAnchor="middle" fontFamily={F} fontSize={e.size} fill="#ffffff" stroke={INK} strokeWidth={e.size * 0.12} paintOrder="stroke" strokeLinejoin="round">
						{e.text}
					</text>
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
