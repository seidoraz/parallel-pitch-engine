import {goalSequence, type Beaten} from '../engine/macros';
import type {Episode} from '../engine/types';

/** Showreel of the five ways a keeper is beaten (goalSequence `beaten`), with alternating finishes and sides. */
const B: Beaten[] = ['front', 'net', 'chip', 'post'];
export const goalReel: Episode = {
	id: 'GoalReel',
	title: 'Goal variants',
	shots: B.map((beaten, i) => ({
		...goalSequence({scorer: 'r9', kit: 'brazil1998', number: 9, keeper: 'barthez', keeperKit: 'gkGreen', oppKit: 'france1998', stadium: 'stadedefrance', time: i % 2 ? 'night' : 'dusk', crowdColors: ['#ffde00', '#1a9b4b', '#1f3a8a'], beaten, mirror: i % 2 === 1, finish: (['shoot', 'header', 'slide', 'shoot'] as const)[i], lines: ['', '', beaten.toUpperCase(), '']})[2],
	})),
};
