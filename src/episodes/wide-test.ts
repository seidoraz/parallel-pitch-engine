import {messiInter2006} from './messi-inter-2006';
import type {Episode} from '../engine/types';
const T = [[1930,'URU','#5ab4e6'],[1934,'ITA','#1f5fbf'],[1938,'ITA','#1f5fbf'],[1950,'URU','#5ab4e6'],[1954,'FRG','#222'],[1958,'BRA','#1a9b4b'],[1962,'BRA','#1a9b4b'],[1966,'ENG','#c8102e'],[1970,'BRA','#1a9b4b'],[1974,'FRG','#222'],[1978,'ARG','#75aadb'],[1982,'ITA','#1f5fbf'],[1986,'ARG','#75aadb'],[1990,'FRG','#222'],[1994,'BRA','#1a9b4b'],[1998,'FRA','#1f3d8c'],[2002,'BRA','#1a9b4b'],[2006,'ITA','#1f5fbf'],[2010,'ESP','#c8102e'],[2014,'GER','#222']] as const;
/** dev: the Messi Short on the 16:9 stage crop, plus the long-video overlays */
export const wideTest: Episode = {
	...messiInter2006,
	id: 'WideTest',
	format: 'horizontal',
	shots: messiInter2006.shots.map((s, i) =>
		i === 0 ? {...s, ui: [{type: 'chapter', year: '1966', title: 'WEMBLEY', sub: 'ENGLAND vs WEST GERMANY · FINAL', n: 1, of: 8}]}
		: i === 1 ? {...s, ui: [{type: 'var', verdict: 'NO GOAL', at: 0.8}]}
		: i === 2 ? {...s, ui: [{type: 'tally', items: T.map(([year, code, color]) => ({year, code, color, flipped: year === 1966, hot: year === 1966}))}]}
		: s,
	),
};
