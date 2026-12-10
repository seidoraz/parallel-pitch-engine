import {flyover, goalSequence, question, rivalReaction, statReveal, trophyLift} from '../engine/macros';
import type {Episode} from '../engine/types';
import {retime, withLoop} from '../engine/retime';
import VO from './vo/MessiInter2006.json';

const INTER = ['#0b2c8f', '#111111', '#0b2c8f', '#ffffff', '#0b2c8f'];

/** Ronaldo-to-Barça format: What if Messi joined Inter in 2006 */
export const messiInter2006: Episode = {
	id: 'MessiInter2006',
	audio: {voice: 'vo/MessiInter2006.mp3', music: 'music/MessiInter2006.mp3', musicVolume: 0.45},
	words: VO.words,
	title: 'What if Messi joined Inter in 2006?',
	shots: withLoop(
		retime(
			[
				flyover({stadium: 'stadedefrance', time: 'night', crowdColors: INTER, place: 'MILAN · 2006', title: 'WHAT IF...'}),
				rivalReaction({who: 'ronaldinho', kit: 'barca2009'}),
				{
					dur: 3.2,
					set: {type: 'locker', color: '#101a3a', shirt: '#0b2c8f', shirt2: '#111111'},
					actors: [
						{who: 'zlatan', kit: 'inter', number: 8, x: 330, y: 1680, turn: 0.4, tag: true, acts: [{t: 0, pose: 'talk', expr: 'smug', look: [0.8, 0]}, {t: 1.6, pose: 'point', expr: 'grin'}]},
						{who: 'messi@2009', kit: 'inter', number: 18, x: 760, y: 1700, turn: -0.4, tag: 'MESSI', acts: [{t: 0, pose: 'hips', expr: 'happy', look: [-0.8, 0]}, {t: 1.6, pose: 'thumbsUp', expr: 'joy'}]},
					],
					camera: [
						{t: 0, frame: 'two', on: ['zlatan', 'messi@2009'], zoom: 0.85},
						{t: 3.2, frame: 'two', on: ['zlatan', 'messi@2009'], zoom: 0.95},
					],
				},
				...goalSequence({scorer: 'messi@2009', kit: 'inter', number: 18, keeper: 'keeper', keeperKit: 'gkYellow', oppKit: 'milan', stadium: 'stadedefrance', time: 'night', crowdColors: INTER, celebrate: 'jump', lines: ['', '', '', '']}),
				trophyLift({who: 'messi@2009', kit: 'inter', number: 10, mates: [{who: 'zlatan', number: 8}, {who: 'extra7', number: 4}], score: {home: 'INT', away: 'BAY', hs: 2, as: 0, minute: 'FT', homeColor: '#0b2c8f', awayColor: '#dc052d'}, crowdColors: INTER, board: 'MADRID 2010  •  '}),
				statReveal({who: 'messi@2009', kit: 'inter', number: 10, color: '#101a3a', rows: [['Scudetti', 10], ['Champions Leagues', 3], ['Derby goals', 31]]}),
				question({who: 'messi@2009', kit: 'inter', number: 10}),
			],
			VO.durs,
		).map((s, i) => ({...s, say: VO.lines[i]})),
	),
};
