/** Thumbnails of the long film: stills, T picks the variant (0 = table, 1 = duel). */
import React from 'react';
import {random} from 'remotion';
import {Metal} from '../../engine/stage';
import type {SceneProps} from '../kit';
import {Actor, Ball, INK, Icon, LIGHT, Rubber, SIL, Txt} from './common';

const wob = (x: number, y0: number, y1: number, id: string) => new Array(15).fill(0).map((_, i) => `${x + (random(`${id}${i}`) - 0.5) * 90},${y0 + ((y1 - y0) * i) / 14}`);
/** left part solid, the rest rubbed out to a dashed ghost */
const Half: React.FC<{who: string; kit: string; n: number; x: number; y: number; s: number; cut: number; keep: 'l' | 'r'; id: string; pose: string; expr: string}> = ({who, kit, n, x, y, s, cut, keep, id, pose, expr}) => {
	const e = wob(cut, -100, 1180, id);
	const far = keep === 'l' ? -400 : 2400;
	const a = {who, kit, number: n, x, y, scale: s, acts: [{t: 0, pose: pose as 'idle', expr: expr as 'shock', look: [keep === 'l' ? 0.75 : -0.75, -0.1] as [number, number]}]};
	return (
		<g>
			<clipPath id={`k${id}`}><path d={`M${far},-100 L${e.join(' L')} L${far},1180Z`} /></clipPath>
			<g opacity={0.2}><Actor a={{...a, silhouette: {color: '#ffffff', rim: '#ffffff'}}} t={1} light={LIGHT} /></g>
			<g clipPath={`url(#k${id})`}><Actor a={a} t={1} light={LIGHT} /></g>
			{new Array(26).fill(0).map((_, i) => <rect key={i} x={-13} y={-5} width={26} height={11} rx={5} fill="#ff9db0" stroke={INK} strokeWidth={3} transform={`translate(${cut + (keep === 'l' ? 1 : -1) * (20 + random(`t${id}${i}`) * 230)},${200 + random(`u${id}${i}`) * 700}) rotate(${i * 47})`} />)}
		</g>
	);
};
export const GoatThumb: React.FC<SceneProps> = ({T}) => {
	const v = Math.floor(T + 0.01);
	return (
		<g>
			<defs><radialGradient id="tg"><stop offset="0" stopColor="#ffd86b" /><stop offset="0.5" stopColor="#ff9a2e" stopOpacity="0.75" /><stop offset="1" stopColor="#ff7a1a" stopOpacity="0" /></radialGradient><linearGradient id="tb" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4fb0e8" /><stop offset="0.36" stopColor="#1b2f70" /><stop offset="0.64" stopColor="#5a1030" /><stop offset="1" stopColor="#d3202f" /></linearGradient></defs>
			<Metal /><rect width={1920} height={1080} fill="url(#tb)" />
			{new Array(16).fill(0).map((_, i) => <path key={i} d="M0,0 L-120,-1700 L120,-1700Z" fill="#fff" opacity={0.07} transform={`translate(960,560) rotate(${i * 22.5})`} />)}
			<circle cx={960} cy={560} r={600} fill="url(#tg)" />
			<Half who="messi" kit="argentina2022" n={10} x={370} y={2130} s={3.9} cut={480} keep="l" id="a" pose="idle" expr="shock" />
			<Half who="ronaldo" kit="portugal" n={7} x={1560} y={2240} s={3.65} cut={1440} keep="r" id="b" pose="idle" expr="shock" />
			<g><Actor a={{who: 'griezmann', kit: 'suit', x: 960, y: 1800, scale: 2.65, silhouette: SIL, acts: [{t: 0, pose: v ? 'hips' : 'crossed', expr: 'calm'}]}} t={1} light={LIGHT} /></g>
			<Txt x={960} y={720} s={330} fill="#ffd23f" sw={34}>?</Txt>
			<g transform="translate(960,300) scale(1.75) rotate(-6)"><path d="M-92,20 L-112,-72 L-52,-26 L0,-100 L52,-26 L112,-72 L92,20Z" fill="url(#mGol)" stroke={INK} strokeWidth={13} strokeLinejoin="round" /><circle cx={0} cy={-4} r={13} fill="#d3202f" /></g>
			<Rubber x={610} y={250} a={-38} s={1.6} /><Rubber x={1310} y={235} a={36} s={1.6} />
			<g transform="translate(930,985) rotate(-2)"><rect x={-620} y={-118} width={1240} height={196} rx={34} fill="#d3202f" stroke="#fff" strokeWidth={14} /><Txt x={0} y={48} s={v ? 172 : 200} sw={26}>{v ? 'BOTH DELETED' : 'NEW GOAT?'}</Txt></g>
			{v > 5 && <><Icon k="BALL" /><Ball /></>}
		</g>
	);
};
