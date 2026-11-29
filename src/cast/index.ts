import type {Kit, Look} from '../engine/character/types';

/** Skin tones */
export const SKIN = {
	pale: '#f6d6bd',
	light: '#f1c9a5',
	fair: '#e9b48f',
	tan: '#d39b72',
	medium: '#b97a50',
	brown: '#8d5a3b',
	dark: '#5e3a26',
};

const H = {black: '#1c1512', dark: '#2e1f16', brown: '#4a2d1c', light: '#8a5a32', blond: '#d9b25f', ginger: '#b5542a', grey: '#9a9a9a', white: '#e8e8e8'};

/**
 * Caricature looks. Likeness comes from hair, beard, skin, jaw and height —
 * plus the name tag. Add new players here; keep keys lowercase.
 */
export const CAST: Record<string, Look> = {
	messi: {name: 'MESSI', skin: SKIN.fair, hair: 'short', hairColor: H.brown, beard: 'full', jaw: 0.35, height: 0.9, build: 0.95},
	ronaldo: {name: 'RONALDO', skin: SKIN.tan, hair: 'quiff', hairColor: H.black, beard: 'none', jaw: 0.75, height: 1.06, build: 1.08, brow: 1.1},
	neymar: {name: 'NEYMAR', skin: SKIN.tan, hair: 'mohawk', hairColor: H.blond, beard: 'stubble', beardColor: H.dark, jaw: 0.3, height: 0.98},
	mbappe: {name: 'MBAPPÉ', skin: SKIN.brown, hair: 'bald', hairColor: H.black, beard: 'none', jaw: 0.4, height: 1.0},
	haaland: {name: 'HAALAND', skin: SKIN.pale, hair: 'bun', hairColor: H.blond, beard: 'none', jaw: 0.8, height: 1.12, build: 1.12},
	yamal: {name: 'YAMAL', skin: SKIN.medium, hair: 'curly', hairColor: H.black, beard: 'none', jaw: 0.2, height: 0.96},
	xavi: {name: 'XAVI', skin: SKIN.fair, hair: 'short', hairColor: H.dark, beard: 'stubble', jaw: 0.4, height: 0.9},
	iniesta: {name: 'INIESTA', skin: SKIN.light, hair: 'buzz', hairColor: H.dark, beard: 'none', jaw: 0.3, height: 0.92},
	pique: {name: 'PIQUÉ', skin: SKIN.light, hair: 'slick', hairColor: H.brown, beard: 'short', jaw: 0.6, height: 1.1},
	ramos: {name: 'RAMOS', skin: SKIN.tan, hair: 'slick', hairColor: H.black, beard: 'short', jaw: 0.7, height: 1.02, build: 1.08},
	henry: {name: 'HENRY', skin: SKIN.brown, hair: 'bald', hairColor: H.black, beard: 'stubble', jaw: 0.5, height: 1.06},
	zidane: {name: 'ZIDANE', skin: SKIN.fair, hair: 'bald', hairColor: H.dark, beard: 'stubble', jaw: 0.6, height: 1.02},
	ibra: {name: 'ZLATAN', skin: SKIN.fair, hair: 'bun', hairColor: H.dark, beard: 'short', jaw: 0.75, height: 1.14, build: 1.08},
	salah: {name: 'SALAH', skin: SKIN.medium, hair: 'afro', hairColor: H.black, beard: 'full', jaw: 0.4, height: 0.95},
	modric: {name: 'MODRIĆ', skin: SKIN.light, hair: 'long', hairColor: H.light, beard: 'none', jaw: 0.25, height: 0.9},
	benzema: {name: 'BENZEMA', skin: SKIN.tan, hair: 'buzz', hairColor: H.black, beard: 'full', jaw: 0.6, height: 1.02},
	debruyne: {name: 'DE BRUYNE', skin: SKIN.pale, hair: 'short', hairColor: H.ginger, beard: 'stubble', jaw: 0.45, height: 1.0},
	kane: {name: 'KANE', skin: SKIN.light, hair: 'short', hairColor: H.light, beard: 'stubble', jaw: 0.55, height: 1.04},
	bellingham: {name: 'BELLINGHAM', skin: SKIN.brown, hair: 'buzz', hairColor: H.black, beard: 'none', jaw: 0.45, height: 1.04},
	vini: {name: 'VINI JR', skin: SKIN.dark, hair: 'curly', hairColor: H.black, beard: 'none', jaw: 0.3, height: 0.98},
	lewandowski: {name: 'LEWANDOWSKI', skin: SKIN.light, hair: 'slick', hairColor: H.brown, beard: 'none', jaw: 0.6, height: 1.04},
	maradona: {name: 'MARADONA', skin: SKIN.tan, hair: 'curly', hairColor: H.black, beard: 'none', jaw: 0.5, height: 0.86, build: 1.02},
	dibu: {name: 'DIBU', skin: SKIN.fair, hair: 'messy', hairColor: H.dark, beard: 'short', jaw: 0.55, height: 1.08},
	// coaches / others
	pep: {name: 'PEP', skin: SKIN.fair, hair: 'bald', hairColor: H.grey, beard: 'stubble', beardColor: H.grey, jaw: 0.4, height: 1.0},
	fergie: {name: 'SIR ALEX', skin: SKIN.light, hair: 'buzz', hairColor: H.white, beard: 'none', jaw: 0.6, height: 0.98},
	mourinho: {name: 'MOURINHO', skin: SKIN.fair, hair: 'slick', hairColor: H.grey, beard: 'stubble', beardColor: H.grey, jaw: 0.55, height: 1.0},
	ref: {name: 'REF', skin: SKIN.light, hair: 'bald', hairColor: H.dark, beard: 'none', jaw: 0.5, height: 1.0},
	fan: {name: 'FAN', skin: SKIN.fair, hair: 'messy', hairColor: H.brown, beard: 'stubble', jaw: 0.4},
	reporter: {name: 'REPORTER', skin: SKIN.light, hair: 'long', hairColor: H.blond, beard: 'none', jaw: 0.2},
};

/** No crests or sponsor logos — colours and patterns only. */
export const KITS: Record<string, Kit> = {
	spain: {shirt: '#c60b1e', shorts: '#1b2a6b', socks: '#1b2a6b', trim: '#ffc400', numberColor: '#ffc400'},
	argentina: {shirt: '#8fd0ff', shirt2: '#ffffff', pattern: 'stripes', shorts: '#111111', socks: '#ffffff', trim: '#ffffff', numberColor: '#111111'},
	portugal: {shirt: '#b0102a', shorts: '#0f5132', socks: '#b0102a', trim: '#0f5132', numberColor: '#ffd23f'},
	brazil: {shirt: '#ffd23f', shorts: '#1f4fd1', socks: '#ffffff', trim: '#1a9b4b', numberColor: '#1a9b4b'},
	france: {shirt: '#1b2a6b', shorts: '#ffffff', socks: '#c60b1e', trim: '#ffffff', numberColor: '#ffffff'},
	england: {shirt: '#ffffff', shorts: '#1b2a6b', socks: '#ffffff', trim: '#1b2a6b', numberColor: '#1b2a6b'},
	croatia: {shirt: '#ffffff', shirt2: '#d7192e', pattern: 'halves', shorts: '#ffffff', socks: '#1b2a6b', trim: '#d7192e', numberColor: '#1b2a6b'},
	barca: {shirt: '#a50044', shirt2: '#004d98', pattern: 'stripes', shorts: '#004d98', socks: '#a50044', trim: '#edbb00', numberColor: '#edbb00'},
	real: {shirt: '#ffffff', shorts: '#ffffff', socks: '#ffffff', trim: '#d4af37', numberColor: '#1b2a6b'},
	city: {shirt: '#6cabdd', shorts: '#ffffff', socks: '#6cabdd', trim: '#1c2c5b', numberColor: '#ffffff'},
	united: {shirt: '#da291c', shorts: '#ffffff', socks: '#111111', trim: '#ffe500', numberColor: '#ffffff'},
	arsenal: {shirt: '#ef0107', shirt2: '#ffffff', pattern: 'sleeves', shorts: '#ffffff', socks: '#ef0107', trim: '#ffffff', numberColor: '#ffffff'},
	psg: {shirt: '#0b1f4b', shirt2: '#da291c', pattern: 'stripes', shorts: '#0b1f4b', socks: '#0b1f4b', trim: '#da291c', numberColor: '#ffffff'},
	liverpool: {shirt: '#c8102e', shorts: '#c8102e', socks: '#c8102e', trim: '#f6eb61', numberColor: '#ffffff'},
	chelsea: {shirt: '#034694', shorts: '#034694', socks: '#ffffff', trim: '#ffffff', numberColor: '#ffffff'},
	bayern: {shirt: '#dc052d', shorts: '#dc052d', socks: '#dc052d', trim: '#ffffff', numberColor: '#ffffff'},
	juventus: {shirt: '#ffffff', shirt2: '#111111', pattern: 'stripes', shorts: '#111111', socks: '#111111', trim: '#111111', numberColor: '#111111'},
	milan: {shirt: '#fb090b', shirt2: '#111111', pattern: 'stripes', shorts: '#ffffff', socks: '#111111', trim: '#111111', numberColor: '#ffffff'},
	inter: {shirt: '#0068a8', shirt2: '#111111', pattern: 'stripes', shorts: '#111111', socks: '#111111', trim: '#111111', numberColor: '#ffffff'},
	napoli: {shirt: '#12a0d7', shorts: '#ffffff', socks: '#12a0d7', trim: '#ffffff', numberColor: '#ffffff'},
	miami: {shirt: '#f7b5cd', shorts: '#231f20', socks: '#f7b5cd', trim: '#231f20', numberColor: '#231f20'},
	nassr: {shirt: '#ffde00', shorts: '#1f3a93', socks: '#ffde00', trim: '#1f3a93', numberColor: '#1f3a93'},
	gk: {shirt: '#1fbf5a', shorts: '#111111', socks: '#1fbf5a', trim: '#111111', gloves: '#ffffff', numberColor: '#111111'},
	gkArg: {shirt: '#7a2cbf', shorts: '#111111', socks: '#7a2cbf', trim: '#ffd23f', gloves: '#ffffff', numberColor: '#ffd23f'},
	ref: {shirt: '#111111', shorts: '#111111', socks: '#111111', trim: '#ffd23f', numberColor: '#ffd23f'},
	suit: {shirt: '#1c2230', shirt2: '#f4f4f4', shorts: '#1c2230', socks: '#1c2230', trim: '#9b1c1c', style: 'suit'},
	suitGrey: {shirt: '#4b5260', shirt2: '#f4f4f4', shorts: '#4b5260', socks: '#4b5260', trim: '#1c2230', style: 'suit'},
	tracksuit: {shirt: '#1b2a6b', shorts: '#1b2a6b', socks: '#1b2a6b', trim: '#ffffff', style: 'tracksuit'},
	hoodie: {shirt: '#3d3d46', shorts: '#2a2a30', socks: '#2a2a30', style: 'hoodie'},
};
