import type React from 'react';
import type {SceneProps} from '../kit';
import {C0, C1, C2, C3, C4, C4b} from './part1';
import {C5, C6, C7, C8, C9} from './part2';
import {GoatThumb} from './thumb';
export const GOAT_SCENES: Record<string, React.FC<SceneProps>> = {goat0: C0, goat1: C1, goat2: C2, goat3: C3, goat4: C4, goat4b: C4b, goat5: C5, goat6: C6, goat7: C7, goat8: C8, goat9: C9, goatThumb: GoatThumb};
