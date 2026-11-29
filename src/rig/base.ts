import type {BeardDNA, BodyDNA, Character, FaceDNA, HairDNA} from './types';

export const SKIN2 = {
	pale: '#f3d2bb',
	light: '#ecc19f',
	fair: '#e3ad88',
	tan: '#cf9670',
	olive: '#c08a5e',
	medium: '#a8714a',
	brown: '#7e4f33',
	dark: '#5a3624',
};

export const HAIR2 = {
	black: '#1d1614',
	dark: '#2f2019',
	brown: '#4d3020',
	mid: '#6e4529',
	light: '#93633a',
	dirty: '#a98652',
	blond: '#d8b46a',
	ginger: '#b0552c',
	grey: '#8f8c88',
	white: '#dedbd5',
};

export const BASE_FACE: FaceDNA = {
	skin: SKIN2.fair,
	craniumW: 1,
	cheekW: 1,
	jawW: 0.95,
	chinW: 1,
	chinLen: 0,
	chinFwd: 0.4,
	faceLen: 1,
	foreheadH: 1,
	eyeTh: 0.4,
	eyeY: -6,
	eyeW: 18.5,
	eyeH: 12.5,
	eyeTilt: 0,
	hooded: 0.2,
	iris: 8.6,
	eyeColor: '#5a3a22',
	bags: 0.2,
	browY: 20,
	browW: 7.5,
	browLen: 36,
	browArch: 3,
	browAngle: 0,
	browGap: 0,
	noseLen: 34,
	noseW: 1,
	noseProj: 22,
	noseTip: 1,
	noseHook: 0,
	mouthY: 54,
	mouthW: 1,
	lipUpper: 0.4,
	lipLower: 0.5,
	teethSize: 1,
	smileBase: 0,
	earSize: 1,
	earOut: 1,
	cheekbones: 0.3,
	nasolabial: 0.25,
	age: 0,
};

export const BASE_HAIR: HairDNA = {
	style: 'cap',
	color: HAIR2.brown,
	hairline: -70,
	recede: 0.45,
	peak: 0,
	top: 12,
	front: 8,
	sides: 6,
	back: 8,
	length: 38,
	texture: 'smooth',
};

export const BASE_BEARD: BeardDNA = {style: 'none', color: HAIR2.brown, thick: 8, top: 8, moustache: 0};

export const BASE_BODY: BodyDNA = {height: 1, build: 1, chest: 1, neck: 1, arm: 1, leg: 1};

type DeepPartial<T> = {[K in keyof T]?: T[K]};

export const makeChar = (
	key: string,
	name: string,
	o: {face?: DeepPartial<FaceDNA>; hair?: DeepPartial<HairDNA>; beard?: DeepPartial<BeardDNA>; body?: DeepPartial<BodyDNA>},
): Character => ({
	key,
	name,
	face: {...BASE_FACE, ...o.face} as FaceDNA,
	hair: {...BASE_HAIR, ...o.hair} as HairDNA,
	beard: {...BASE_BEARD, color: o.hair?.color ?? BASE_BEARD.color, ...o.beard} as BeardDNA,
	body: {...BASE_BODY, ...o.body} as BodyDNA,
});
