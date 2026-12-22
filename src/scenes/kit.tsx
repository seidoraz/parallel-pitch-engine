/** Shared toolkit of the director scenes: free 2D camera over a big world, word clock, velocity blur, actors, snow. */
import React from 'react';
import {random} from 'remotion';
import {ActorView} from '../engine/Scene';
import type {ActorSpec} from '../engine/types';
import type {Light} from '../rig/types';
import {STYLE} from '../engine/style';
import {clamp, ease, lerp, noise1, type EaseName} from '../engine/util';

export type SceneProps = {T: number; W: number; H: number; frame: number};
export * from './clock';

export type CamK = {t: number; x: number; y: number; z: number; r?: number; e?: EaseName};
export const camAt = (keys: CamK[], t: number) => {
	let i = 0;
	while (i < keys.length - 1 && keys[i + 1].t <= t) i++;
	const a = keys[i];
	const b = keys[Math.min(i + 1, keys.length - 1)];
	const k = b === a ? 0 : ease(b.e ?? 'inOut', clamp((t - a.t) / (b.t - a.t)));
	// zoom interpolates geometrically, so a big pull-out feels even
	return {x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), z: a.z * Math.pow(b.z / a.z, k), r: lerp(a.r ?? 0, b.r ?? 0, k)};
};

/** world group under a camera function; adds handheld drift, hit shake and directional motion blur from real velocity */
export const World: React.FC<React.PropsWithChildren<{cam: (t: number) => {x: number; y: number; z: number; r: number}; T: number; W: number; H: number; cy?: number; depth?: number; hits?: [number, number][]; blur?: boolean; drift?: number}>> = ({cam, T, W, H, cy = 0.44, depth = 1, hits = [], blur = true, drift = 1, children}) => {
	const c = cam(T);
	const p = cam(T - 1 / 30);
	let sx = noise1('cx', T * 0.6) * 7 * drift;
	let sy = noise1('cy', T * 0.55) * 7 * drift;
	for (const [t0, a] of hits) if (T >= t0 && T < t0 + 0.6) {
		const d = a * Math.pow(1 - (T - t0) / 0.6, 2);
		sx += Math.sin(T * 95) * d;
		sy += Math.cos(T * 113) * d;
	}
	const vx = Math.min(46, Math.max(0, Math.abs((c.x - p.x) * c.z * depth) * 0.11 - 3));
	const vy = Math.min(46, Math.max(0, Math.abs((c.y - p.y) * c.z * depth) * 0.11 - 3));
	const on = blur && (vx > 1 || vy > 1);
	const id = `mb${depth.toString().replace('.', '_')}`;
	const z = lerp(1, c.z, depth);
	return (
		<g filter={on ? `url(#${id})` : undefined}>
			{on && (
				<defs>
					<filter id={id} filterUnits="userSpaceOnUse" x={-80} y={-80} width={W + 160} height={H + 160}>
						<feGaussianBlur stdDeviation={`${vx.toFixed(1)} ${vy.toFixed(1)}`} />
					</filter>
				</defs>
			)}
			<g transform={`translate(${W / 2 + sx},${H * cy + sy}) rotate(${c.r}) scale(${z}) translate(${-c.x * depth},${-c.y * depth})`}>{children}</g>
		</g>
	);
};

export const Actor: React.FC<{a: ActorSpec; t: number; light: Light; words?: {w: string; s: number; e: number}[]}> = ({a, t, light, words = []}) => (
	<ActorView a={a} t={t} W={1080} H={1920} floor={1640} words={words} light={light} twos />
);

export const Snow: React.FC<{T: number; W: number; H: number; n?: number; op?: number; wind?: number; vx?: number; vy?: number}> = ({T, W, H, n = 70, op = 0.8, wind = 40, vx = 0, vy = 0}) => (
	<g opacity={op}>
		{new Array(n).fill(0).map((_, i) => {
			const s = 0.4 + random(`s${i}`) * 1.2;
			const x = (((random(`x${i}`) * W + (T * wind + vx) * s + Math.sin(T * 1.3 + i) * 18) % W) + W) % W;
			const y = (((random(`y${i}`) * H + (T * 150 + vy) * s) % H) + H) % H;
			return <circle key={i} cx={x} cy={y} r={2.2 + s * 3.4} fill="#fff" opacity={0.35 + 0.5 * random(`o${i}`)} />;
		})}
	</g>
);

/** outlined title lettering */
export const Txt: React.FC<{x: number; y: number; s: number; fill?: string; sw?: number; a?: 'middle' | 'start' | 'end'; children: React.ReactNode; op?: number; stroke?: string; ff?: string}> = ({x, y, s, fill = '#fff', sw, a = 'middle', children, op = 1, stroke = STYLE.outline, ff = STYLE.titleFont}) => (
	<text x={x} y={y} textAnchor={a} fontFamily={ff} fontSize={s} fill={fill} stroke={stroke} strokeWidth={sw ?? s * 0.16} paintOrder="stroke" strokeLinejoin="round" opacity={op}>
		{children}
	</text>
);

/** falling paper confetti in screen space, burst from t0 */
export const Confetti: React.FC<{T: number; t0: number; W: number; H: number; colors: string[]; n?: number}> = ({T, t0, W, H, colors, n = 70}) =>
	T < t0 ? null : (
		<g>
			{new Array(n).fill(0).map((_, i) => {
				const d = T - t0;
				const x = random(`cfx${i}`) * W + Math.sin(d * 2.4 + i) * 40;
				const y = ((random(`cfy${i}`) * H + d * (380 + 260 * random(`cfs${i}`))) % (H + 120)) - 60;
				return <rect key={i} x={-11} y={-7} width={22} height={14} fill={colors[i % colors.length]} opacity={clamp(d * 4)} transform={`translate(${x},${y}) rotate(${d * 300 * (random(`cfr${i}`) - 0.5) + i * 40}) scale(1,${Math.cos(d * 6 + i).toFixed(2)})`} />;
			})}
		</g>
	);

/** pop scale 0 -> 1 with overshoot */
export const pop = (T: number, t0: number, d = 0.25) => (T < t0 ? 0 : ease('back', clamp((T - t0) / d)));
export const inside = (T: number, a: number, b: number) => T >= a && T < b;
export const seg = (T: number, a: number, b: number, e: EaseName = 'inOut') => ease(e, clamp((T - a) / (b - a)));
