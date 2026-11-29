import React from 'react';
import {random} from 'remotion';
import {Layer} from '../camera';
import {STYLE, type Lighting} from '../style';
import {shade} from '../util';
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
				<Crowd x0={-M} x1={W + M} y0={yP - 700 * u} y1={yP - 420 * u} colors={crowd.map((c) => shade(c, -0.35))} seed="up" t={t} hype={hype * 0.6} size={8 * u} dim={dimCrowd} />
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
						<rect x={x - 70 * u} y={yP - 920 * u} width={140 * u} height={78 * u} rx={8 * u} fill="#20242e" stroke={STYLE.outline} strokeWidth={4} />
						{Array.from({length: 12}, (_, j) => (
							<circle key={j} cx={x - 50 * u + (j % 4) * 33 * u} cy={yP - 900 * u + Math.floor(j / 4) * 22 * u} r={9 * u} fill="#fffdf2" />
						))}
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
				<Crowd x0={-M} x1={W + M} y0={yP - 380 * u} y1={yP - 70 * u} colors={crowd} seed="low" t={t} hype={hype} size={11 * u} dim={dimCrowd * 0.5} />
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
						if (i % 2 === 0) bands.push(<rect key={i} x={-M * 2} y={y} width={W + 4 * M} height={h} fill="#ffffff" opacity={0.07} />);
						y += h;
						h *= 1.22;
					}
					return bands;
				})()}
				<rect x={-M * 2} y={yP + 22 * u} width={W + 4 * M} height={7 * u} fill="#f4fff2" opacity={0.85} />
				<ellipse cx={W / 2} cy={yP + 330 * u} rx={W * 0.62} ry={190 * u} fill="none" stroke="#f4fff2" strokeWidth={7 * u} opacity={0.7} />
				<rect x={W / 2 - 3 * u} y={yP + 22 * u} width={6 * u} height={H} fill="#f4fff2" opacity={0.55} />
				<ellipse cx={W / 2} cy={H * 0.86} rx={W * 0.75} ry={300 * u} fill="#ffffff" opacity={night ? 0.08 : 0.04} />
			</Layer>
		</>
	);
};

export const Stadium: SetDef = {
	Back,
	light: (o) => SKY[tod(o)].light,
	floor: (H) => H * 0.86,
};
