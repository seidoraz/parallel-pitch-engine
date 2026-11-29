import React from 'react';
import {random} from 'remotion';
import type {Lighting} from '../style';

export type SetProps = {
	W: number;
	H: number;
	/** seconds since shot start */
	t: number;
	/** global frame, for flicker */
	frame: number;
	opts: Record<string, unknown>;
};

export type SetDef = {
	Back: React.FC<SetProps>;
	/** drawn over the actors (tables, foreground blur, haze) */
	Front?: React.FC<SetProps>;
	light: (opts: Record<string, unknown>) => Lighting;
	/** y (world) where actors' feet naturally stand */
	floor: (H: number) => number;
};

/** Build one SVG path of many circles (fast for crowds / bokeh). */
export const circlesPath = (pts: {x: number; y: number; r: number}[]) =>
	pts.map(({x, y, r}) => `M ${(x - r).toFixed(1)},${y.toFixed(1)} a ${r},${r} 0 1,0 ${2 * r},0 a ${r},${r} 0 1,0 ${-2 * r},0`).join(' ');

export type CrowdOpts = {
	x0: number;
	x1: number;
	y0: number;
	y1: number;
	colors: string[];
	seed: string;
	t: number;
	/** 0..1 how much they jump */
	hype: number;
	size?: number;
	dim?: number;
};

/** Procedural crowd: heads + shoulders in team colours, grouped by colour. */
export const Crowd: React.FC<CrowdOpts> = ({x0, x1, y0, y1, colors, seed, t, hype, size = 9, dim = 0}) => {
	const stepX = size * 1.9;
	const stepY = size * 2.1;
	const byColor: Record<string, {x: number; y: number; r: number}[]> = {};
	const heads: {x: number; y: number; r: number}[] = [];
	const skin = ['#e8b48f', '#c98d62', '#8d5a3b', '#f1c9a5', '#5e3a26'];
	const headByColor: Record<string, {x: number; y: number; r: number}[]> = {};
	let row = 0;
	for (let y = y0; y < y1; y += stepY, row++) {
		const off = (row % 2) * stepX * 0.5;
		const s = size * (0.85 + (row / ((y1 - y0) / stepY)) * 0.3);
		for (let x = x0 + off; x < x1; x += stepX) {
			const r = random(`${seed}${x}|${y}`);
			if (r < 0.06) continue; // empty seat
			const col = colors[Math.floor(random(`${seed}c${x}|${y}`) * colors.length)];
			const jump = hype * Math.max(0, Math.sin(t * 9 + r * 40)) * s * 0.9;
			const yy = y + (random(`${seed}j${x}`) - 0.5) * 4 - jump;
			(byColor[col] ??= []).push({x: x + (r - 0.5) * 5, y: yy + s * 1.1, r: s * 1.05});
			const sk = skin[Math.floor(random(`${seed}s${x}|${y}`) * skin.length)];
			(headByColor[sk] ??= []).push({x: x + (r - 0.5) * 5, y: yy, r: s * 0.62});
			heads.push({x, y: yy, r: s});
		}
	}
	return (
		<g opacity={1 - dim}>
			{Object.entries(byColor).map(([c, pts]) => (
				<path key={c} d={circlesPath(pts)} fill={c} />
			))}
			{Object.entries(headByColor).map(([c, pts]) => (
				<path key={c} d={circlesPath(pts)} fill={c} />
			))}
		</g>
	);
};

/** Random camera flashes in the stands. */
export const Flashes: React.FC<{x0: number; x1: number; y0: number; y1: number; frame: number; rate: number; seed: string}> = ({
	x0,
	x1,
	y0,
	y1,
	frame,
	rate,
	seed,
}) => {
	const n = Math.round(rate * 6);
	const pts = Array.from({length: n}, (_, i) => {
		const f = Math.floor(frame / 2);
		return {
			x: x0 + random(`${seed}fx${f}-${i}`) * (x1 - x0),
			y: y0 + random(`${seed}fy${f}-${i}`) * (y1 - y0),
			r: 3 + random(`${seed}fr${f}-${i}`) * 4,
		};
	});
	return (
		<g>
			<path d={circlesPath(pts.map((p) => ({...p, r: p.r * 4})))} fill="#fff" opacity={0.18} />
			<path d={circlesPath(pts)} fill="#fff" />
		</g>
	);
};
