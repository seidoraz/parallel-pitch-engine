import type React from 'react';
import type {SceneProps} from './kit';
import {FergieScene} from './fergie';
import {SwapScene} from './swap';
import {TruceScene} from './truce';
import {NoOffsideScene} from './nooffside';
import {AnfieldScene} from './anfield';
import {SheffieldScene} from './sheffield';
import {DominoScene} from './domino';
import {GOAT_SCENES} from './goat';

/** bespoke director scenes, by Shot.scene name */
export const SCENES: Record<string, React.FC<SceneProps>> = {
	fergie: FergieScene,
	swap: SwapScene,
	truce: TruceScene,
	nooffside: NoOffsideScene,
	anfield: AnfieldScene,
	sheffield: SheffieldScene,
	domino: DominoScene,
	...GOAT_SCENES,
};
