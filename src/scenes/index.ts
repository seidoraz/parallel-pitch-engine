import type React from 'react';
import type {SceneProps} from './kit';
import {FergieScene} from './fergie';

/** bespoke director scenes, by Shot.scene name */
export const SCENES: Record<string, React.FC<SceneProps>> = {
	fergie: FergieScene,
};
