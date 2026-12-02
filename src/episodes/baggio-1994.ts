import {brandSting, flyover, goalSequence, portrait, trophyLift} from '../engine/macros';
import {retime, withLoop} from '../engine/retime';
import type {Episode, Shot} from '../engine/types';
import VO from './vo/Baggio1994.json';

const ITA = ['#1f5fbf', '#ffffff', '#1a9b4b', '#ffde00', '#1f5fbf'];
const BUG = (hs: number, as: number, minute = 'PENS') => ({type: 'bug' as const, home: 'ITA', away: 'BRA', hs, as, minute, event: '1994 WORLD CUP FINAL', homeColor: '#1f5fbf', awayColor: '#ffde00', t: 0});
const withBug = (s: Shot, hs: number, as: number): Shot => ({...s, ui: [...(s.ui ?? []), BUG(hs, as)]});
const pen = (o: {scorer: string; kit: string; number: number; keeper: string; keeperKit: string; oppKit: string; beaten: 'wide' | 'saved' | 'net'; mirror?: boolean}) =>
	goalSequence({...o, stadium: 'lusail', time: 'day', crowdColors: ITA, finish: 'shoot', lines: ['', '', '', '']});

const miss = pen({scorer: 'baggio@1994', kit: 'italy1994', number: 10, keeper: 'taffarel', keeperKit: 'gkGreen', oppKit: 'brazil1994', beaten: 'wide'});
const score = pen({scorer: 'baggio@1994', kit: 'italy1994', number: 10, keeper: 'taffarel', keeperKit: 'gkGreen', oppKit: 'brazil1994', beaten: 'net', mirror: true});
const save = pen({scorer: 'bebeto', kit: 'brazil1994', number: 7, keeper: 'pagliuca', keeperKit: 'gkGrey', oppKit: 'italy1994', beaten: 'saved'});

/** What if Baggio scored his penalty in the 1994 World Cup final (Rose Bowl, Pasadena, 17 July 1994). */
export const baggio1994: Episode = {
	id: 'Baggio1994',
	title: 'What if Baggio scored in the 1994 World Cup final?',
	audio: {voice: 'vo/Baggio1994.mp3', music: 'music/Baggio1994.mp3', musicVolume: 0.45},
	words: VO.words,
	shots: withLoop(
		retime(
			[
				// 1 EVENT: when, what, who
				{...flyover({stadium: 'lusail', time: 'day', crowdColors: ITA, style: 'dive', seed: 'baggio94', dur: 2.2, teams: {home: 'italy1994', away: 'brazil1994'}}), ui: [BUG(0, 0, "120'"), {type: 'lowerThird' as const, text: '1994 WORLD CUP FINAL', sub: 'BRAZIL vs ITALY · PASADENA', t: 0.1, y: 1920 * 0.17}]},
				withBug(
					{
						dur: 2.2,
						transition: 'whip',
						set: {type: 'stadium', time: 'day', crowd: ITA, blur: 5, hype: 0.3},
						// from behind: ponytail and the No. 10 on his back, walking to the spot
						actors: [{who: 'baggio@1994', kit: 'italy1994', number: 10, x: 540, y: 1760, turn: 1.64, acts: [{t: 0, pose: 'walk', expr: 'focused'}]}],
						camera: [{t: 0, frame: 'ms', on: 'baggio@1994', zoom: 1.0}, {t: 2.2, frame: 'ms', on: 'baggio@1994', zoom: 1.12, ease: 'out'}],
					},
					2,
					3,
				),
				// 2 WHAT HAPPENED: the miss
				withBug(miss[1], 2, 3),
				withBug(miss[2], 2, 3),
				portrait({who: 'baggio@1994', kit: 'italy1994', number: 10, pose: 'slump', expr: 'sad', frame: 'mcu', dur: 1.6, set: {type: 'stadium', time: 'day', crowd: ITA, blur: 8, hype: 0.1}}),
				// 3 BRAND
				brandSting(),
				// 4 ALT HISTORY
				withBug(score[1], 2, 3),
				withBug(score[2], 3, 3),
				withBug(save[1], 3, 3),
				withBug(save[2], 3, 3),
				trophyLift({who: 'baggio@1994', kit: 'italy1994', number: 10, mates: [{who: 'extra7', number: 6}, {who: 'extra4', number: 4}], crowdColors: ITA, time: 'day', score: {home: 'ITA', away: 'BRA', hs: 4, as: 3, minute: 'PENS', homeColor: '#1f5fbf', awayColor: '#ffde00'}}),
				// 5 LOOP: back to the spot
				portrait({who: 'baggio@1994', kit: 'italy1994', number: 10, pose: 'breathe', expr: 'focused', frame: 'cu', dur: 1.8, set: {type: 'stadium', time: 'day', crowd: ITA, blur: 8, hype: 0.4}}),
			].map((s, i) => ({...s, say: VO.lines[i] ?? ''})),
			VO.durs,
		),
	),
};
