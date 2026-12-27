/** one pose over time (columns) for several poses (rows): npx remotion still src/index.ts MotionTest --props='{"rows":["shoot"]}' */
import React from 'react';
import {ActorView} from '../engine/Scene';
import type {ActorSpec} from '../engine/types';

const LIGHT = {dir: [-0.5, -0.65, 0.6] as [number, number, number], rim: '#fff0c8', rimAlpha: 0.8, shadow: '#1a1530', shadowAlpha: 0.3, rim2: '#8fc4ff', cast: {dx: 0.5, dy: 0.13, a: 0.26}};
export type MotionTestProps = {rows: string[]; who: string; kit: string; step: number; cols: number; from?: string; expr?: string};
export const MotionTest: React.FC<MotionTestProps> = ({rows, who, kit, step, cols, from, expr = 'determined'}) => {
	const cw = 1920 / cols;
	const rh = 1080 / rows.length;
	const sc = Math.min(rh / 700, cw / 420);
	return (
		<svg viewBox="0 0 1920 1080" width={1920} height={1080}>
			<rect width={1920} height={1080} fill="#4aa04a" />
			{rows.map((r, j) => new Array(cols).fill(0).map((_, i) => (
				<ActorView key={`${r}${i}`} a={{who, kit, number: 10, x: cw * (i + 0.5), y: rh * (j + 1) - 30 * sc, scale: sc, acts: from ? [{t: 0, pose: from as 'idle', expr: expr as 'joy'}, {t: 0.5, pose: r as 'idle', expr: expr as 'joy'}] : [{t: 0, pose: r as 'idle', expr: expr as 'joy'}]}} t={(from ? 0.5 : 0) + i * step} W={1080} H={1920} floor={1640} words={[]} light={LIGHT} />
			)))}
		</svg>
	);
};
