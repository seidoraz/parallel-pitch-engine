import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import '../engine/fonts';
import {CAST2, TOP12} from '../rig/cast';
import {getExpr} from '../rig/expressions';
import {Head} from '../rig/head/Head';
import {DEFAULT_LIGHT} from '../rig/ink';

export type SheetProps = {yaw: number; expr: string; names: boolean; keys?: string[]};

export const ModelSheet: React.FC<SheetProps> = ({yaw, expr, names, keys = TOP12}) => {
	const f = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#3f5f86'}}>
			<svg viewBox="0 0 1440 1080" width="100%" height="100%">
				{keys.map((k, i) => {
					const x = 180 + (i % 4) * 360;
					const y = 200 + Math.floor(i / 4) * 340;
					return (
						<g key={k}>
							<g transform={`translate(${x},${y}) scale(1.05)`}>
								<Head ch={CAST2[k]} pose={{yaw, pitch: 0, roll: 0}} e={getExpr(expr)} look={[yaw / 120, 0]} talk={0} blink={0} t={f / 30} light={DEFAULT_LIGHT} />
							</g>
							{names && (
								<text x={x} y={y + 150} textAnchor="middle" fontFamily="Lilita One" fontSize={30} fill="#fff">
									{CAST2[k].name}
								</text>
							)}
						</g>
					);
				})}
			</svg>
		</AbsoluteFill>
	);
};
