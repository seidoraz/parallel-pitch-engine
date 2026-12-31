import type {Episode} from '../engine/types';
import {messiSpain} from './messi-spain';
import {messiStays2021} from './messi-stays-2021';
import {ronaldoBarca2003} from './ronaldo-barca-2003';
import {flyoverReel} from './flyover-reel';
import {runReel} from './run-reel';
import {baggio1994} from './baggio-1994';
import {gerrard2014} from './gerrard-2014';
import {beckham1998, henry2009, pele1966, ramos2014, robben2010} from './sig-week49';
import {aguero2012, lampard2010, suarez2010} from './sig-week50';
import {messiInter2006} from './messi-inter-2006';
import {wideTest} from './wide-test';
import {macroTest} from './macro-test';
import {varWorldCups} from './var-world-cups';
import {mbappeLiverpool2017, zlatanArsenal2000} from './career-week51';
import {r9Fit1998} from './r9-fit-1998';
import {SHORTS_W52} from './shorts-week52';
import {SHORTS_W53} from './shorts-week53';
import {SHORTS_W54} from './shorts-week54';
import {SHORTS} from './shorts.generated';
import {goalReel} from './goal-reel';
import {goat, goatAudio} from './goat';
import {goatThumbs} from './thumbs-goat';
export {THUMBS} from './thumbs-var';

/** Every episode listed here becomes a composition in Remotion Studio. */
export const EPISODES: Episode[] = [baggio1994, gerrard2014, henry2009, ramos2014, robben2010, beckham1998, pele1966, suarez2010, aguero2012, lampard2010, messiInter2006, wideTest, macroTest, varWorldCups, zlatanArsenal2000, mbappeLiverpool2017, r9Fit1998, messiStays2021, ronaldoBarca2003, flyoverReel, runReel, messiSpain, goalReel, goatThumbs, goat, goatAudio, ...SHORTS_W54, ...SHORTS_W53, ...SHORTS_W52, ...SHORTS];
