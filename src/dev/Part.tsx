/** One actor or prop on a transparent canvas: raw material for thumbnails. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Actor, Icon, LIGHT, NIGHT} from '../scenes/goat/common';
import {Football, GoldBall, Grass, Metal, Rubber, Stand, WorldCup} from '../engine/stage';
import {variant} from '../rig/base';
import {CAST2} from '../rig/cast';
import {ROSTER} from '../rig/roster';

/** who: 'messi' or {base, patch}: a one-off version of a face for a thumbnail */
const fix = (a: any) => {
	if (!a.who?.base) return a;
	const key = `part-${JSON.stringify(a.who)}`;
	if (!ROSTER[key]) ROSTER[key] = variant(ROSTER[a.who.base] ?? CAST2[a.who.base], key, a.who.patch ?? {});
	return {...a, who: key};
};
export type PartProps = {items: {a?: any; stand?: any; grass?: any; prop?: string; p?: any; icon?: any; x?: number; y?: number; s?: number; r?: number; t?: number; night?: boolean; rim?: boolean; dir?: [number, number, number]}[]};
export const Part: React.FC<PartProps> = ({items}) => (
	<AbsoluteFill>
		<svg viewBox="0 0 1920 1080" width="100%" height="100%">
			<Metal />
			{items.map((q, i) => (q.stand ? <Stand key={i} T={q.t ?? 1.3} {...q.stand} /> : q.grass ? <Grass key={i} {...q.grass} /> : q.prop ? <g key={i} transform={`translate(${q.x ?? 960},${q.y ?? 540}) rotate(${q.r ?? 0}) scale(${q.s ?? 1})`}>{q.prop === 'gold' ? <GoldBall /> : q.prop === 'wc' ? <WorldCup /> : q.prop === 'rubber' ? <Rubber x={0} y={0} a={0} s={1} /> : <Football {...(q.p ?? {})} />}</g> : q.a ? <Actor key={i} a={fix(q.a)} t={q.t ?? 1} light={q.rim === false ? {...LIGHT, rimAlpha: 0, dir: q.dir ?? LIGHT.dir} : q.night ? NIGHT : LIGHT} /> : <g key={i} transform={`translate(${q.x ?? 960},${q.y ?? 540}) rotate(${q.r ?? 0}) scale(${q.s ?? 1})`}><Icon k={q.icon} /></g>))}
		</svg>
	</AbsoluteFill>
);
