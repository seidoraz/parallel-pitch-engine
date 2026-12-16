import React from 'react';
import {random} from 'remotion';
import {Layer} from '../camera';
import {STYLE, type Lighting} from '../style';
import {mix, shade} from '../util';
import {Crowd, Flashes, type SetDef, type SetProps} from './common';

export type TimeOfDay = 'night' | 'dusk' | 'day';

export const SKY: Record<TimeOfDay, {sky: [string, string, string]; stand: string; pitch: string; haze: string; light: Lighting}> = {
	night: {
		sky: ['#050821', '#121b45', '#2a3570'],
		stand: '#121730',
		pitch: '#2f9a3f',
		haze: '#9fc4ff',
		light: {keyDir: -1, rim: '#cfe6ff', rimAlpha: 0.75, ambient: '#1a2a6c', ambientAlpha: 0.1, shadowAlpha: 0.24},
	},
	dusk: {
		sky: ['#2a1b4d', '#b4506a', '#f6b26b'],
		stand: '#2a1d36',
		pitch: '#4a9a3a',
		haze: '#ffb47a',
		light: {keyDir: 1, rim: '#ffb46b', rimAlpha: 0.85, ambient: '#6b2a5a', ambientAlpha: 0.1, shadowAlpha: 0.26},
	},
	day: {
		sky: ['#4ea3f2', '#8cc8ff', '#dff0ff'],
		stand: '#4a516b',
		pitch: '#52b04a',
		haze: '#ffffff',
		light: {keyDir: -1, rim: '#fff6dc', rimAlpha: 0.55, ambient: '#ffffff', ambientAlpha: 0, shadowAlpha: 0.2},
	},
};

const tod = (o: Record<string, unknown>): TimeOfDay => (o.time as TimeOfDay) ?? 'night';

/** Goal frame + net + six-yard box, seen from the penalty spot. Goal line sits at H*0.83. */
const GoalMouth: React.FC<{W: number; H: number; u: number; t: number; hit: number; depth?: number}> = ({W, H, u, t, hit, depth = 0.95}) => {
	const base = H * 0.83;
	const gh = 400 * u;
	const gw = 1000 * u;
	const x0 = W / 2 - gw / 2;
	const x1 = W / 2 + gw / 2;
	const top = base - gh;
	const back = 70 * u;
	const k = hit >= 0 && t > hit ? Math.exp(-(t - hit) * 4) * Math.sin((t - hit) * 30) : 0;
	const bulge = 40 * u * k;
	const lines: React.ReactNode[] = [];
	for (let i = 0; i <= 24; i++) {
		const x = x0 + (gw * i) / 24;
		lines.push(<line key={`v${i}`} x1={x} y1={top + back * 0.4} x2={x + (x - W / 2) * 0.05} y2={base - back * 0.3 + bulge} stroke="#ffffff" strokeWidth={2.4 * u} opacity={0.6} />);
	}
	for (let j = 0; j <= 9; j++) {
		const y = top + back * 0.4 + ((base - top - back * 0.7) * j) / 9;
		lines.push(<line key={`h${j}`} x1={x0} y1={y} x2={x1} y2={y + bulge * (j / 9)} stroke="#ffffff" strokeWidth={2 * u} opacity={0.45} />);
	}
	return (
		<Layer depth={depth}>
			<rect x={x0} y={top} width={gw} height={gh} fill="#0d1420" opacity={0.35} />
			<rect x={x0} y={top + back * 0.4} width={gw} height={gh - back * 0.7} fill="#dfe8ef" opacity={0.12} />
			{lines}
			{/* six-yard box */}
			<path d={`M ${x0 - 260 * u},${base + 6} L ${x0 - 420 * u},${base + 260 * u} L ${x1 + 420 * u},${base + 260 * u} L ${x1 + 260 * u},${base + 6}`} fill="none" stroke="#f4fff2" strokeWidth={8 * u} opacity={0.8} />
			<line x1={-W} y1={base + 4} x2={W * 2} y2={base + 4} stroke="#f4fff2" strokeWidth={8 * u} opacity={0.8} />
			<ellipse cx={W / 2} cy={base + 620 * u} rx={14 * u} ry={7 * u} fill="#f4fff2" opacity={0.85} />
			{/* posts & bar */}
			{[x0, x1].map((x) => (
				<rect key={x} x={x - 17 * u} y={top - 17 * u} width={34 * u} height={gh + 17 * u} fill="#ffffff" stroke={STYLE.outline} strokeWidth={6 * u} />
			))}
			<rect x={x0 - 17 * u} y={top - 17 * u} width={gw + 34 * u} height={34 * u} fill="#ffffff" stroke={STYLE.outline} strokeWidth={6 * u} />
			{[x0, x1].map((x) => (
				<rect key={`i${x}`} x={x - 11 * u} y={top - 11 * u} width={22 * u} height={gh + 5 * u} fill="#ffffff" />
			))}
			<rect x={x0 - 11 * u} y={top - 11 * u} width={gw + 22 * u} height={22 * u} fill="#ffffff" />
			<rect x={x0 - 11 * u} y={top + 4 * u} width={gw + 22 * u} height={6 * u} fill="#c9d3db" />
		</Layer>
	);
};

const Back: React.FC<SetProps> = ({W, H, t, frame, opts}) => {
	const P = SKY[tod(opts)];
	const u = H / 1920;
	const M = W * 0.8;
	const yP = H * 0.6;
	const crowd = (opts.crowd as string[]) ?? ['#c60b1e', '#ffc400', '#ffffff', '#c60b1e'];
	const dimCrowd = (opts.time ?? 'night') === 'night' ? 0.12 : 0;
	const hype = (opts.hype as number) ?? 0.4;
	const board = (opts.board as string) ?? 'PARALLEL PITCH TV  •  WHAT IF?  •  ';
	const boardColor = (opts.boardColor as string) ?? STYLE.accent;
	const night = tod(opts) === 'night';
	const id = `st${tod(opts)}`;
	return (
		<>
			<defs>
				<linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={P.sky[0]} />
					<stop offset="0.6" stopColor={P.sky[1]} />
					<stop offset="1" stopColor={P.sky[2]} />
				</linearGradient>
				<radialGradient id={`${id}glow`}>
					<stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
					<stop offset="0.25" stopColor="#e6f1ff" stopOpacity="0.45" />
					<stop offset="1" stopColor="#e6f1ff" stopOpacity="0" />
				</radialGradient>
				<linearGradient id={`${id}beam`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffffff" stopOpacity={night ? 0.22 : 0.08} />
					<stop offset="1" stopColor="#ffffff" stopOpacity="0" />
				</linearGradient>
				<linearGradient id={`${id}pitch`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={shade(P.pitch, -0.25)} />
					<stop offset="0.3" stopColor={P.pitch} />
					<stop offset="1" stopColor={shade(P.pitch, -0.15)} />
				</linearGradient>
				<filter id={`${id}cblur`} x="-5%" y="-5%" width="110%" height="110%">
					<feGaussianBlur stdDeviation={1.6 * u} />
				</filter>
				<filter id={`${id}cblur2`} x="-5%" y="-5%" width="110%" height="110%">
					<feGaussianBlur stdDeviation={2.6 * u} />
				</filter>
				<linearGradient id={`${id}tierfog`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={P.sky[0]} stopOpacity="0.55" />
					<stop offset="1" stopColor={P.sky[1]} stopOpacity="0.05" />
				</linearGradient>
				<linearGradient id={`${id}haze`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor={P.haze} stopOpacity="0" />
					<stop offset="1" stopColor={P.haze} stopOpacity="0.22" />
				</linearGradient>
			</defs>

			{/* sky */}
			<Layer depth={0.1}>
				<rect x={-M} y={-H} width={W + 2 * M} height={H * 2.2} fill={`url(#${id}sky)`} />
				{night &&
					Array.from({length: 70}, (_, i) => (
						<circle
							key={i}
							cx={-M + random(`star${i}`) * (W + 2 * M)}
							cy={-H * 0.2 + random(`stary${i}`) * H * 0.45}
							r={1 + random(`starr${i}`) * 2}
							fill="#fff"
							opacity={0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i))}
						/>
					))}
				{tod(opts) === 'dusk' && <circle cx={W * 0.72} cy={yP - 760 * u} r={90 * u} fill="#ffd9a0" opacity={0.9} />}
			</Layer>

			{/* stadium bowl: roof + upper tier */}
			<Layer depth={0.28}>
				<path
					d={`M ${-M},${yP - 760 * u} Q ${W / 2},${yP - 860 * u} ${W + M},${yP - 760 * u} L ${W + M},${yP} L ${-M},${yP} Z`}
					fill={P.stand}
				/>
				<g filter={`url(#${id}cblur2)`}>
					<Crowd x0={-M} x1={W + M} y0={yP - 700 * u} y1={yP - 420 * u} colors={crowd.map((c) => mix(c, P.stand, 0.62))} seed="up" t={t} hype={hype * 0.5} size={8 * u} dim={dimCrowd} />
				</g>
				<rect x={-M} y={yP - 700 * u} width={W + 2 * M} height={280 * u} fill={`url(#${id}tierfog)`} />
				<rect x={-M} y={yP - 420 * u} width={W + 2 * M} height={34 * u} fill={shade(P.stand, -0.3)} />
				{/* roof edge with light strip */}
				<path
					d={`M ${-M},${yP - 790 * u} Q ${W / 2},${yP - 900 * u} ${W + M},${yP - 790 * u} L ${W + M},${yP - 740 * u} Q ${W / 2},${yP - 845 * u} ${-M},${yP - 740 * u} Z`}
					fill={shade(P.stand, -0.5)}
				/>
				{Array.from({length: 24}, (_, i) => {
					const x = -M + ((i + 0.5) / 24) * (W + 2 * M);
					const k = (x - W / 2) / (W / 2 + M);
					const y = yP - 760 * u - 95 * u * (1 - k * k);
					return <circle key={i} cx={x} cy={y} r={5 * u} fill="#fffbe8" opacity={night ? 1 : 0.5} />;
				})}
				{/* floodlights */}
				{[W * 0.08, W * 0.92].map((x, i) => (
					<g key={i}>
						<circle cx={x} cy={yP - 880 * u} r={380 * u} fill={`url(#${id}glow)`} opacity={night ? 1 : 0.5} />
						{/* bloom over the lamp bank */}
						<ellipse cx={x} cy={yP - 881 * u} rx={190 * u} ry={120 * u} fill={`url(#${id}glow)`} opacity={night ? 0.9 : 0.35} style={{mixBlendMode: 'screen'}} />
						<rect x={x - 70 * u} y={yP - 920 * u} width={140 * u} height={78 * u} rx={8 * u} fill="#20242e" stroke={STYLE.outline} strokeWidth={4} />
						{Array.from({length: 12}, (_, j) => (
							<circle key={j} cx={x - 50 * u + (j % 4) * 33 * u} cy={yP - 900 * u + Math.floor(j / 4) * 22 * u} r={9 * u} fill="#fffdf2" />
						))}
						<ellipse cx={x} cy={yP - 880 * u} rx={110 * u} ry={70 * u} fill={`url(#${id}glow)`} opacity={night ? 0.8 : 0.3} style={{mixBlendMode: 'screen'}} />
						<path
							d={`M ${x - 60 * u},${yP - 850 * u} L ${x + 60 * u},${yP - 850 * u} L ${W / 2 + (i ? 300 : -300) * u + (i ? -1 : 1) * 500 * u},${yP + 400 * u} L ${W / 2 + (i ? -1 : 1) * 200 * u},${yP + 400 * u} Z`}
							fill={`url(#${id}beam)`}
						/>
					</g>
				))}
			</Layer>

			{/* lower tier */}
			<Layer depth={0.45}>
				<rect x={-M} y={yP - 400 * u} width={W + 2 * M} height={400 * u} fill={shade(P.stand, 0.05)} />
				<g filter={`url(#${id}cblur)`}>
					<Crowd x0={-M} x1={W + M} y0={yP - 380 * u} y1={yP - 70 * u} colors={crowd.map((c) => mix(mix(c, '#7d8590', 0.3), P.stand, 0.38))} seed="low" t={t} hype={hype} size={11 * u} dim={dimCrowd * 0.5} />
				</g>
				<Flashes x0={-M * 0.5} x1={W + M * 0.5} y0={yP - 700 * u} y1={yP - 90 * u} frame={frame} rate={(opts.flashes as number) ?? 1} seed="fl" />
				<rect x={-M} y={yP - 400 * u} width={W + 2 * M} height={400 * u} fill={`url(#${id}haze)`} />
			</Layer>

			{/* LED boards */}
			<Layer depth={0.7}>
				<rect x={-M} y={yP - 66 * u} width={W + 2 * M} height={66 * u} fill="#0b0d14" stroke={STYLE.outline} strokeWidth={4} />
				<g>
					<clipPath id={`${id}bclip`}>
						<rect x={-M} y={yP - 66 * u} width={W + 2 * M} height={66 * u} />
					</clipPath>
					<g clipPath={`url(#${id}bclip)`}>
						<text
							x={-M - ((t * 160) % 900)}
							y={yP - 18 * u}
							fontFamily={STYLE.titleFont}
							fontSize={46 * u}
							fill={boardColor}
							style={{letterSpacing: 4}}
						>
							{board.repeat(12)}
						</text>
					</g>
				</g>
				<rect x={-M} y={yP - 66 * u} width={W + 2 * M} height={8 * u} fill="#fff" opacity={0.12} />
			</Layer>

			{/* pitch */}
			<Layer depth={1}>
				<rect x={-M * 2} y={yP} width={W + 4 * M} height={H * 1.2} fill={`url(#${id}pitch)`} />
				{(() => {
					const bands: React.ReactNode[] = [];
					let y = yP;
					let h = 26 * u;
					for (let i = 0; y < H * 1.6; i++) {
						if (i % 2 === 0) bands.push(<rect key={i} x={-M * 2} y={y} width={W + 4 * M} height={h} fill="#ffffff" opacity={0.1} />);
						else bands.push(<rect key={i} x={-M * 2} y={y} width={W + 4 * M} height={h} fill="#06200a" opacity={0.05} />);
						y += h;
						h *= 1.22;
					}
					return bands;
				})()}
				<rect x={-M * 2} y={yP + 22 * u} width={W + 4 * M} height={7 * u} fill="#f4fff2" opacity={0.85} />
				{!opts.goal && opts.area !== 'box' && (
					<>
						<ellipse cx={W / 2} cy={yP + 330 * u} rx={W * 0.62} ry={190 * u} fill="none" stroke="#f4fff2" strokeWidth={7 * u} opacity={0.7} />
						<rect x={W / 2 - 3 * u} y={yP + 22 * u} width={6 * u} height={H} fill="#f4fff2" opacity={0.55} />
					</>
				)}
				{opts.area === 'box' && !opts.goal && (
					<>
						<path d={`M ${-M},${yP + 230 * u} L ${W + M},${yP + 230 * u}`} stroke="#f4fff2" strokeWidth={7 * u} opacity={0.75} />
						<path d={`M ${W * 0.18},${yP + 230 * u} Q ${W / 2},${yP + 420 * u} ${W * 0.82},${yP + 230 * u}`} fill="none" stroke="#f4fff2" strokeWidth={7 * u} opacity={0.75} />
						<ellipse cx={W / 2} cy={yP + 120 * u} rx={9 * u} ry={5 * u} fill="#f4fff2" opacity={0.8} />
					</>
				)}
				<ellipse cx={W / 2} cy={H * 0.86} rx={W * 0.75} ry={300 * u} fill="#ffffff" opacity={night ? 0.08 : 0.04} />
			</Layer>
			{opts.goal ? <GoalMouth W={W} H={H} u={u} t={t} hit={(opts.netHit as number) ?? -1} depth={(opts.goalDepth as number) ?? 0.95} /> : null}
		</>
	);
};


/** View from inside the goal looking out: posts at the frame edges, net in the foreground bulging toward camera on the hit. */
const NetFront: React.FC<SetProps> = ({W, H, t, opts}) => {
	if (!opts.netFront) return null;
	const u = H / 1920;
	const hit = (opts.netHit as number) ?? -1;
	const hx = ((opts.hitX as number) ?? 0.62) * W;
	const hy = ((opts.hitY as number) ?? 0.42) * H;
	const k = hit >= 0 && t > hit ? Math.exp(-(t - hit) * 3.5) * Math.sin(Math.min(Math.PI / 2, (t - hit) * 18) + Math.max(0, t - hit - 0.09) * 22) : 0;
	const R = 520 * u;
	// push each net knot away from the hit point (toward camera = outward + bigger)
	const P = (x: number, y: number): [number, number] => {
		const dx = x - hx;
		const dy = y - hy;
		const d = Math.hypot(dx, dy);
		const f = k * 90 * u * Math.exp(-(d * d) / (R * R));
		return [x + (dx / (d || 1)) * f * 0.6, y + (dy / (d || 1)) * f * 0.6 + f * 0.3];
	};
	const step = 74 * u;
	const lines: React.ReactNode[] = [];
	for (let a = -H; a < W + H; a += step) {
		const p1: string[] = [];
		const p2: string[] = [];
		for (let y = -40; y <= H + 40; y += 40 * u) {
			const q1 = P(a + y * 0.55, y);
			const q2 = P(a - y * 0.55, y);
			p1.push(`${q1[0].toFixed(1)},${q1[1].toFixed(1)}`);
			p2.push(`${q2[0].toFixed(1)},${q2[1].toFixed(1)}`);
		}
		lines.push(<polyline key={`a${a}`} points={p1.join(' ')} fill="none" stroke="#f4f7fa" strokeWidth={4.5 * u} opacity={0.55} />);
		lines.push(<polyline key={`b${a}`} points={p2.join(' ')} fill="none" stroke="#f4f7fa" strokeWidth={4.5 * u} opacity={0.55} />);
	}
	const top = H * 0.2;
	return (
		<g>
			<defs>
				<radialGradient id="netv" cx="0.5" cy="0.45" r="0.7">
					<stop offset="0.55" stopColor="#000" stopOpacity="0" />
					<stop offset="1" stopColor="#000" stopOpacity="0.35" />
				</radialGradient>
			</defs>
			<g filter="url(#netblur)">{lines}</g>
			<filter id="netblur"><feGaussianBlur stdDeviation={0.8} /></filter>
			{/* posts and crossbar, seen from inside the goal */}
			{[40 * u, W - 40 * u].map((x, i) => (
				<rect key={i} x={x - 30 * u} y={top - 30 * u} width={60 * u} height={H} fill="#ffffff" stroke={STYLE.outline} strokeWidth={7 * u} />
			))}
			<rect x={10 * u} y={top - 30 * u} width={W - 20 * u} height={60 * u} fill="#ffffff" stroke={STYLE.outline} strokeWidth={7 * u} />
			<rect width={W} height={H} fill="url(#netv)" />
		</g>
	);
};

export const Stadium: SetDef = {
	Back,
	Front: NetFront,
	light: (o) => SKY[tod(o)].light,
	floor: (H) => H * 0.86,
};
