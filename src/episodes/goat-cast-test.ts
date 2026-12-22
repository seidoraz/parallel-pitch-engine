/** dev sheet: the new faces of long 2 */
import type {Episode} from '../engine/types';
const row = (a: [string, string, number][]) => ({dur: 2, set: {type: 'bokeh' as const}, camera: [{t: 0, x: 960, y: 540, zoom: 1}], actors: a.map(([who, kit, n], i) => ({who, kit, number: n, x: 260 + i * 350, y: 1060, scale: 1.15, tag: true, acts: [{t: 0, pose: 'hips' as const, expr: 'happy' as const}]}))});
export const goatCastTest: Episode = {id: 'GoatCast', title: 'cast', format: 'horizontal', shots: [row([['griezmann', 'france2018', 7], ['torres', 'liverpool', 9], ['ribery', 'bayern', 7], ['vandijk', 'liverpool', 4], ['falcao', 'atletico2014', 9]])]} as unknown as Episode;
