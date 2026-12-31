import {HAIR2, SKIN2, makeChar, variant} from './base';
import {CAST2} from './cast';
import type {Character} from './types';

/**
 * Full roster for the December plan. Keys: `name` = current look, `name@YEAR` = era look.
 * Likeness levers per entry are commented where they matter.
 */
const C = CAST2;
const M: Record<string, Character> = {};
const add = (c: Character) => (M[c.key] = c);

/* =========================== ERA VARIANTS =========================== */

add(
	variant(C.messi, 'messi@2009', {
		face: {jawW: 0.96, chinW: 1.0, cheekW: 0.96, faceLen: 1.03, bags: 0.15, nasolabial: 0.2, eyeW: 17, eyeH: 11.5},
		hair: {color: HAIR2.mid, length: 80, sides: 10, back: 12, front: 10, top: 12, fade: false, texture: 'wavy', hairline: -72, locks: [{th: -0.3, len: 26, dir: 0.4, w: 18}, {th: 0, len: 28, dir: 0.15, w: 18}, {th: 0.3, len: 24, dir: -0.2, w: 17}]},
		beard: {style: 'stubble', color: '#5a3a22', thick: 1, top: 18, moustache: 0.3},
		body: {build: 0.92, tattoo: undefined},
	}),
);
add(variant(C.messi, 'messi@2021', {beard: {thick: 5, color: '#5e3c24'}, hair: {color: '#5a3a22'}}));
add(variant(C.messi, 'messi@2022', {}));

add(
	variant(C.ronaldo, 'ronaldo@2003', {
		face: {jawW: 1.0, chinW: 1.15, cheekbones: 0.4, braces: true, teethSize: 1.3, smileBase: 0.15, nasolabial: 0.1},
		hair: {color: '#2a1d16', color2: '#a7774a', quiff: 0, top: 16, front: 12, sides: 6, texture: 'curly', fade: false},
		body: {build: 0.94, chest: 0.95, arm: 0.95, neck: 0.95},
	}),
);
add(variant(C.ronaldo, 'ronaldo@2009', {hair: {quiff: 10, quiffDir: 0.2, top: 11, front: 6, sides: 3, texture: 'smooth', part: -0.3}}));

add(variant(C.haaland, 'haaland@2020', {hair: {bun: undefined, length: 78, sides: 10, back: 14, top: 7, front: 6, frame: true, texture: 'wavy', headband: '#1d1d1d'}, beard: {style: 'none'}, face: {chinLen: 10}}));
add(variant(C.haaland, 'haaland@2022', {}));
add(variant(C.mbappe, 'mbappe@2017', {face: {cheekW: 0.95, jawW: 0.9, faceLen: 0.96}, body: {build: 0.96}}));
add(variant(C.mbappe, 'mbappe@2022', {}));
add(variant(C.ibra, 'ibra@2000', {hair: {bun: undefined, length: 34, top: 9, front: 8, sides: 4, back: 6, part: -0.2}, beard: {style: 'none'}, face: {age: 0, nasolabial: 0.25}, body: {build: 1.0}}));
add(variant(C.zidane, 'zidane@1998', {face: {age: 0.15, bags: 0.25}, beard: {style: 'none'}}));
// Zidane 2006 (Berlin final): head shaved close all over (only a faint shadow at the sides/back, nothing on top),
// grey-dark stubble, older face. `zidane@2006` is the same look under the era-key convention.
const zidane2006 = {
	face: {age: 0.5, bags: 0.5, nasolabial: 0.7},
	hair: {style: 'buzz' as const, color: '#4a3c34', hairline: -85, recede: 0, top: 0, front: 0, sides: 1, back: 1, length: 24, texture: 'tight' as const, baldTop: -34, fade: true},
	beard: {style: 'stubble' as const, color: '#3e3430', thick: 1.2, top: 14, moustache: 0.5},
};
add(variant(C.zidane, 'zidane2006', zidane2006));
add(variant(C.zidane, 'zidane@2006', zidane2006));
add(variant(C.pep, 'pep@2009', {face: {age: 0.3, bags: 0.3}, beard: {color: '#4a4440'}}));
add(variant(C.benzema, 'benzema@2022', {}));
add(variant(C.modric, 'modric@2022', {}));

/* ============================ MAIN (new) ============================ */

add(
	makeChar('ronaldinho', 'RONALDINHO', {
		face: {
			skin: '#8a5a3a',
			craniumW: 0.98,
			cheekW: 0.95,
			jawW: 0.88,
			chinW: 0.9,
			chinLen: 8,
			faceLen: 1.08,
			eyeW: 16.5,
			eyeH: 10.5,
			eyeTilt: 1.5,
			hooded: 0.25,
			browW: 6,
			browArch: 4,
			noseLen: 33,
			noseW: 1.35,
			noseProj: 20,
			noseTip: 1.3,
			mouthW: 1.35,
			teethSize: 1.75, // the most famous smile in football
			smileBase: 0.45,
			lipUpper: 0.7,
			lipLower: 0.7,
			earSize: 1.05,
			nasolabial: 0.35,
		},
		hair: {color: HAIR2.black, hairline: -74, recede: 0.1, top: 22, front: 14, sides: 20, back: 24, length: 96, texture: 'curly', headband: '#f2f2f2'},
		beard: {style: 'goatee', color: HAIR2.black, thick: 2, top: 30, moustache: 0.45},
		body: {height: 1.0, build: 0.96, arm: 0.95},
	}),
);

add(
	makeChar('r9', 'RONALDO', {
		face: {
			skin: '#b88358',
			craniumW: 1.04,
			cheekW: 1.06,
			jawW: 0.98,
			chinW: 1.0,
			faceLen: 0.98,
			eyeW: 17,
			eyeH: 11.5,
			hooded: 0.35,
			browW: 7,
			browArch: 3,
			noseLen: 34,
			noseW: 1.3,
			noseProj: 21,
			noseTip: 1.25,
			mouthW: 1.2,
			teethSize: 1.6, // buck teeth with a gap
			gap: 2.4,
			smileBase: 0.2,
			lipLower: 0.7,
			earSize: 1.12,
			earOut: 1.3,
		},
		hair: {style: 'buzz', color: HAIR2.black, hairline: -80, recede: 0.2, top: 1, front: 1, sides: 1, back: 1, length: 34, texture: 'tight'},
		beard: {style: 'none', color: HAIR2.black},
		body: {height: 1.02, build: 1.06, leg: 1.08},
	}),
);

add(
	makeChar('lewandowski', 'LEWANDOWSKI', {
		face: {skin: SKIN2.light, craniumW: 0.98, cheekW: 0.95, jawW: 1.05, chinW: 1.12, chinLen: 8, chinFwd: 0.6, faceLen: 1.08, eyeW: 16.5, eyeH: 10.5, eyeTilt: -0.5, hooded: 0.4, eyeColor: '#5b6f86', browW: 6.5, browArch: 2, browAngle: -3, noseLen: 36, noseW: 0.95, noseProj: 24, mouthW: 0.98, lipUpper: 0.3, cheekbones: 0.6},
		hair: {color: HAIR2.light, hairline: -74, recede: 0.35, top: 10, front: 8, sides: 3, back: 5, length: 34, texture: 'spiky', fade: true},
		beard: {style: 'none'},
		body: {height: 1.06, build: 1.02},
	}),
);
add(variant(M.lewandowski, 'lewandowski@2010', {hair: {top: 12, texture: 'spiky'}, face: {cheekbones: 0.6, faceLen: 1.16, cheekW: 0.86, jawW: 0.98, chinW: 1.0, chinLen: 5}}));

add(
	makeChar('robben', 'ROBBEN', {
		face: {skin: SKIN2.pale, craniumW: 1.0, cheekW: 0.92, jawW: 0.88, chinW: 0.95, chinLen: 8, faceLen: 1.1, eyeW: 16, eyeH: 10.5, eyeTilt: -1.5, hooded: 0.5, eyeColor: '#6a7f8f', browW: 5, browArch: 2, browAngle: 5, noseLen: 38, noseW: 1.0, noseProj: 27, noseHook: 0.3, mouthW: 0.95, lipUpper: 0.25, cheekbones: 0.6, nasolabial: 0.5, age: 0.2, earSize: 1.12, earOut: 1.3},
		hair: {style: 'bald', color: '#b9a68a', hairline: -80, recede: 1, top: 0, front: 0, sides: 0, back: 0, length: 0, texture: 'smooth'},
		beard: {style: 'none'},
		body: {height: 0.98, build: 0.92},
	}),
);

add(
	makeChar('gerrard', 'GERRARD', {
		face: {skin: SKIN2.light, craniumW: 0.98, cheekW: 0.92, jawW: 1.02, chinW: 1.0, chinLen: 6, faceLen: 1.06, eyeW: 15.5, eyeH: 10, hooded: 0.55, eyeColor: '#4e5f6e', browW: 6.5, browArch: 1.5, browAngle: -4, noseLen: 37, noseW: 1.0, noseProj: 25, mouthW: 1.0, lipUpper: 0.25, lipLower: 0.35, cheekbones: 0.6, nasolabial: 0.4, earSize: 1.2, earOut: 1.6},
		hair: {color: HAIR2.mid, hairline: -72, recede: 0.35, top: 6, front: 5, sides: 2, back: 3, length: 34, texture: 'tight', fade: true},
		beard: {style: 'none'},
		body: {height: 1.02, build: 1.02},
	}),
);

add(
	makeChar('kolomuani', 'KOLO MUANI', {
		face: {skin: SKIN2.dark, craniumW: 1.0, cheekW: 0.96, jawW: 0.94, chinW: 0.95, chinLen: 6, faceLen: 1.06, eyeW: 17.5, eyeH: 11.5, hooded: 0.3, browW: 6.5, browArch: 3, noseLen: 34, noseW: 1.3, noseProj: 20, noseTip: 1.25, mouthW: 1.1, lipUpper: 0.7, lipLower: 0.8, teethSize: 1.15},
		hair: {color: HAIR2.black, hairline: -76, recede: 0.15, top: 9, front: 6, sides: 1, back: 2, length: 34, texture: 'tight', fade: true},
		beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 30, moustache: 0.5},
		body: {height: 1.06, build: 0.98, leg: 1.06},
	}),
);

add(
	makeChar('emimartinez', 'DIBU', {
		face: {skin: SKIN2.fair, craniumW: 0.98, cheekW: 0.96, jawW: 1.05, chinW: 1.05, chinLen: 6, faceLen: 1.05, eyeW: 16, eyeH: 10.5, hooded: 0.45, browW: 7.5, browArch: 2, browAngle: -4, noseLen: 36, noseW: 1.05, noseProj: 24, mouthW: 1.05, cheekbones: 0.45},
		hair: {color: HAIR2.dark, hairline: -74, recede: 0.3, top: 12, front: 9, sides: 1, back: 3, length: 34, texture: 'smooth', fade: true, quiff: 8, quiffDir: 0.4},
		beard: {style: 'short', color: HAIR2.dark, thick: 3, top: 14, moustache: 0.6},
		body: {height: 1.1, build: 1.08},
	}),
);

add(
	makeChar('beckham', 'BECKHAM', {
		face: {skin: SKIN2.light, craniumW: 0.98, cheekW: 0.95, jawW: 1.02, chinW: 1.05, chinLen: 4, faceLen: 1.02, eyeW: 16.5, eyeH: 10.5, eyeTilt: 0.5, hooded: 0.35, eyeColor: '#5d7d8a', browW: 6, browArch: 3.5, noseLen: 35, noseW: 0.95, noseProj: 23, mouthW: 1.0, lipUpper: 0.45, lipLower: 0.55, smileBase: 0.12, cheekbones: 0.6},
		hair: {color: HAIR2.dirty, color2: HAIR2.blond, hairline: -76, recede: 0.2, top: 8, front: 6, sides: 1, back: 2, length: 34, texture: 'spiky', fade: true, quiff: 18, quiffDir: 0},
		beard: {style: 'stubble', color: HAIR2.light, thick: 1, top: 14, moustache: 0.3},
		body: {height: 1.02, build: 1.0},
	}),
);
add(variant(M.beckham, 'beckham@2003', {}));

/* ============================== COACHES ============================== */

add(
	makeChar('ferguson', 'SIR ALEX', {
		face: {skin: '#efbfa2', craniumW: 1.02, cheekW: 1.08, jawW: 1.06, chinW: 1.05, faceLen: 1.02, eyeW: 14.5, eyeH: 9.5, hooded: 0.6, eyeColor: '#6b7a86', browW: 5, browArch: 2, browAngle: -4, noseLen: 36, noseW: 1.2, noseProj: 24, noseTip: 1.25, mouthW: 0.95, lipUpper: 0.2, lipLower: 0.3, cheekbones: 0.2, nasolabial: 0.8, age: 0.85, bags: 0.8, flush: 0.75, earSize: 1.15},
		hair: {color: HAIR2.white, hairline: -78, recede: 0.55, top: 4, front: 3, sides: 2, back: 3, length: 34, texture: 'tight'},
		beard: {style: 'none'},
		body: {height: 1.0, build: 1.05, chest: 1.1},
		acc: {chew: true, outfit: 'coatBlack'},
	}),
);
/* ---- Manchester United managers after Ferguson (FergieStays) ---- */
add(makeChar('moyes', 'MOYES', {
	face: {skin: '#f0c6ac', craniumW: 1.0, cheekW: 0.98, jawW: 0.94, chinW: 0.92, faceLen: 1.06, eyeW: 18, eyeH: 13, hooded: 0.05, eyeColor: '#5f8fb8', browW: 4, browArch: 5, noseLen: 35, noseW: 1.05, noseProj: 23, mouthW: 0.95, lipUpper: 0.2, nasolabial: 0.6, age: 0.5, bags: 0.5, flush: 0.4},
	hair: {color: '#a8745a', hairline: -80, recede: 0.6, top: 5, front: 4, sides: 2, back: 3, length: 32, texture: 'smooth'},
	beard: {style: 'none'}, body: {height: 1.02, build: 0.98}, acc: {outfit: 'suitTie'},
}));
add(makeChar('vangaal', 'VAN GAAL', {
	face: {skin: '#efbd9e', craniumW: 1.08, cheekW: 1.14, jawW: 1.2, chinW: 1.18, faceLen: 1.0, eyeW: 14, eyeH: 9, hooded: 0.5, eyeColor: '#6b7a86', browW: 6, browArch: 1, noseLen: 36, noseW: 1.25, noseProj: 24, noseTip: 1.2, mouthW: 1.1, nasolabial: 0.8, age: 0.75, bags: 0.7, flush: 0.6},
	hair: {color: '#c9b894', hairline: -72, recede: 0.2, top: 9, front: 8, sides: 4, back: 5, length: 40, texture: 'smooth', part: 0.45},
	beard: {style: 'none'}, body: {height: 1.04, build: 1.12, chest: 1.12}, acc: {outfit: 'suit'},
}));
add(makeChar('tenhag', 'TEN HAG', {
	face: {skin: '#efc3a6', craniumW: 1.02, cheekW: 0.98, jawW: 0.96, chinW: 0.95, faceLen: 1.05, eyeW: 15.5, eyeH: 10.5, hooded: 0.3, eyeColor: '#6a7f92', browW: 5, browArch: 2, browAngle: -4, noseLen: 36, noseW: 1.0, noseProj: 24, mouthW: 0.95, nasolabial: 0.5, age: 0.4, bags: 0.3},
	hair: {style: 'bald', color: '#9a8a78'}, beard: {style: 'stubble', color: '#9a8a78'}, body: {height: 1.0, build: 0.98}, acc: {outfit: 'suitGrey'},
}));
add(makeChar('amorim', 'AMORIM', {
	face: {skin: '#e3b08c', craniumW: 0.99, cheekW: 0.98, jawW: 1.02, chinW: 1.0, faceLen: 1.02, eyeW: 17, eyeH: 11.5, hooded: 0.2, eyeColor: '#5a3b22', browW: 8, browArch: 3, noseLen: 34, noseW: 1.05, noseProj: 23, mouthW: 1.05, smileBase: 0.15, age: 0.2},
	hair: {color: HAIR2.dark, hairline: -72, recede: 0.25, top: 11, front: 11, sides: 3, back: 5, length: 38, texture: 'wavy', part: -0.35},
	beard: {style: 'short', color: '#4a3a30'}, body: {height: 1.03, build: 1.0}, acc: {outfit: 'jacketBlack'},
}));
add(makeChar('carrick', 'CARRICK', {
	face: {skin: '#efc3a8', craniumW: 0.98, cheekW: 0.95, jawW: 0.95, chinW: 0.96, faceLen: 1.08, eyeW: 16, eyeH: 10.5, hooded: 0.3, eyeColor: '#6a8aa8', browW: 5.5, browArch: 2, noseLen: 36, noseW: 0.98, noseProj: 23, mouthW: 0.98, age: 0.3},
	hair: {color: '#6a5240', hairline: -74, recede: 0.35, top: 8, front: 8, sides: 2, back: 4, length: 32, texture: 'smooth', fade: true},
	beard: {style: 'stubble', color: '#7a6250'}, body: {height: 1.05, build: 0.97}, acc: {outfit: 'suitNavy'},
}));
add(makeChar('pochettino', 'POCHETTINO', {
	face: {skin: '#dfa883', craniumW: 1.03, cheekW: 1.07, jawW: 1.06, chinW: 1.05, faceLen: 1.0, eyeW: 15, eyeH: 10, hooded: 0.4, eyeColor: '#5a3b22', browW: 8, browArch: 2, noseLen: 35, noseW: 1.2, noseProj: 24, mouthW: 1.08, nasolabial: 0.6, age: 0.45, bags: 0.5},
	hair: {color: '#33261f', hairline: -72, recede: 0.15, top: 11, front: 9, sides: 8, back: 12, length: 62, texture: 'wavy', part: 0.2},
	beard: {style: 'stubble', color: '#4a3a30'}, body: {height: 1.0, build: 1.08, chest: 1.06}, acc: {outfit: 'coatBlack'},
}));
add(variant(M.ferguson, 'ferguson@2003', {}));

add(
	makeChar('rijkaard', 'RIJKAARD', {
		face: {skin: SKIN2.brown, craniumW: 1.0, cheekW: 0.98, jawW: 1.0, chinW: 1.0, faceLen: 1.04, eyeW: 15.5, eyeH: 10.5, hooded: 0.45, browW: 6, noseLen: 35, noseW: 1.25, noseProj: 22, mouthW: 1.05, lipUpper: 0.6, lipLower: 0.7, nasolabial: 0.4, age: 0.35},
		hair: {color: '#4a4440', color2: '#8c8680', hairline: -78, recede: 0.4, top: 3, front: 2, sides: 2, back: 3, length: 34, texture: 'tight'},
		beard: {style: 'none'},
		body: {height: 1.08, build: 1.04},
		acc: {outfit: 'suitNavy'},
	}),
);
add(
	makeChar('koeman', 'KOEMAN', {
		face: {skin: SKIN2.pale, craniumW: 1.05, cheekW: 1.08, jawW: 1.02, chinW: 1.0, faceLen: 0.98, eyeW: 15, eyeH: 10, hooded: 0.45, eyeColor: '#6a7f8f', browW: 4.5, noseLen: 34, noseW: 1.15, noseProj: 22, mouthW: 0.98, lipUpper: 0.2, nasolabial: 0.5, age: 0.55, bags: 0.5, flush: 0.35},
		hair: {color: '#d8d2c2', hairline: -80, recede: 0.6, top: 5, front: 4, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.4},
		beard: {style: 'none'},
		body: {height: 1.0, build: 1.06, chest: 1.1},
		acc: {outfit: 'suitNavy'},
	}),
);
add(
	makeChar('laporta', 'LAPORTA', {
		face: {skin: SKIN2.fair, craniumW: 1.04, cheekW: 1.08, jawW: 1.08, chinW: 1.1, faceLen: 1.0, eyeW: 15.5, eyeH: 10, hooded: 0.4, browW: 7, browArch: 3, noseLen: 34, noseW: 1.15, noseProj: 23, mouthW: 1.15, smileBase: 0.25, teethSize: 1.1, nasolabial: 0.55, age: 0.45},
		hair: {color: '#4a4744', color2: '#8c8680', hairline: -80, recede: 0.45, top: 7, front: 5, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.3},
		beard: {style: 'none'},
		body: {height: 1.08, build: 1.12, chest: 1.15},
		acc: {outfit: 'suitTie'},
	}),
);
add(
	makeChar('pellegrini', 'PELLEGRINI', {
		face: {skin: SKIN2.light, craniumW: 1.0, cheekW: 0.95, jawW: 0.98, chinW: 1.0, chinLen: 6, faceLen: 1.06, eyeW: 15, eyeH: 9.5, hooded: 0.6, browW: 6, noseLen: 38, noseW: 1.05, noseProj: 27, noseHook: 0.4, mouthW: 0.95, lipUpper: 0.2, nasolabial: 0.6, age: 0.65, bags: 0.6},
		hair: {color: '#e2ded6', hairline: -78, recede: 0.3, top: 9, front: 7, sides: 4, back: 5, length: 34, texture: 'smooth', part: -0.5},
		beard: {style: 'none'},
		body: {height: 1.06, build: 1.0},
		acc: {outfit: 'suitTie'},
	}),
);
add(
	makeChar('allardyce', 'BIG SAM', {
		face: {skin: '#efbfa2', craniumW: 1.06, cheekW: 1.12, jawW: 1.15, chinW: 1.15, chinLen: 8, faceLen: 1.04, eyeW: 14.5, eyeH: 9.5, hooded: 0.6, browW: 5, noseLen: 36, noseW: 1.25, noseProj: 24, noseTip: 1.3, mouthW: 1.0, lipUpper: 0.2, nasolabial: 0.7, age: 0.6, bags: 0.6, flush: 0.5},
		hair: {color: '#b5b1a8', hairline: -82, recede: 0.6, top: 3, front: 2, sides: 2, back: 3, length: 34, texture: 'tight'},
		beard: {style: 'none'},
		body: {height: 1.08, build: 1.18, chest: 1.22, neck: 1.2},
		acc: {outfit: 'coatBlack'},
	}),
);
add(
	makeChar('klopp', 'KLOPP', {
		face: {skin: SKIN2.fair, craniumW: 1.0, cheekW: 0.98, jawW: 1.05, chinW: 1.05, chinLen: 6, faceLen: 1.06, eyeW: 15.5, eyeH: 10, hooded: 0.35, eyeColor: '#5d7d8a', browW: 6, browArch: 4, noseLen: 36, noseW: 1.1, noseProj: 24, mouthW: 1.25, teethSize: 1.35, smileBase: 0.3, nasolabial: 0.6, age: 0.4},
		hair: {color: '#c9a66a', hairline: -78, recede: 0.45, top: 6, front: 4, sides: 4, back: 5, length: 34, texture: 'smooth'},
		beard: {style: 'short', color: '#a88d62', thick: 3, top: 12, moustache: 0.6},
		body: {height: 1.12, build: 1.08},
		acc: {glasses: {style: 'rect', color: '#1b1b1f'}, cap: {color: '#1b1b1f'}, outfit: 'jacketBlack'},
	}),
);
add(
	makeChar('solskjaer', 'SOLSKJÆR', {
		face: {skin: SKIN2.light, craniumW: 1.02, cheekW: 1.04, jawW: 0.95, chinW: 0.95, faceLen: 0.96, eyeW: 17, eyeH: 11.5, hooded: 0.2, eyeColor: '#6a8aa8', browW: 5, browArch: 4, noseLen: 32, noseW: 1.0, noseProj: 21, mouthW: 1.05, smileBase: 0.25, teethSize: 1.05, nasolabial: 0.35, age: 0.2},
		hair: {color: HAIR2.light, hairline: -74, recede: 0.35, top: 6, front: 5, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.3},
		beard: {style: 'none'},
		body: {height: 0.98, build: 0.98},
		acc: {outfit: 'jacketBlack'},
	}),
);
add(
	makeChar('wenger', 'WENGER', {
		face: {skin: SKIN2.light, craniumW: 0.96, cheekW: 0.88, jawW: 0.86, chinW: 0.9, chinLen: 10, faceLen: 1.14, eyeW: 15, eyeH: 10, hooded: 0.55, eyeColor: '#5a6a7a', browW: 4.5, browArch: 3, browAngle: 4, noseLen: 40, noseW: 1.0, noseProj: 29, noseHook: 0.4, mouthW: 0.95, lipUpper: 0.15, lipLower: 0.25, cheekbones: 0.8, nasolabial: 0.6, age: 0.55, bags: 0.5},
		hair: {color: '#9c968e', hairline: -80, recede: 0.55, top: 6, front: 5, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.5},
		beard: {style: 'none'},
		body: {height: 1.12, build: 0.9, chest: 0.9},
		acc: {outfit: 'coatGrey'},
	}),
);
add(
	makeChar('mourinho', 'MOURINHO', {
		face: {skin: '#dcaa84', craniumW: 1.0, cheekW: 0.96, jawW: 1.0, chinW: 1.0, faceLen: 1.03, eyeW: 15.5, eyeH: 10, hooded: 0.5, eyeColor: '#3a2a1c', browW: 7, browArch: 3, browAngle: -5, noseLen: 36, noseW: 1.05, noseProj: 25, mouthW: 0.98, lipUpper: 0.25, smileBase: 0.05, nasolabial: 0.5, age: 0.3},
		hair: {color: '#2c2522', color2: '#6f6862', hairline: -78, recede: 0.35, top: 9, front: 7, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.5},
		beard: {style: 'stubble', color: '#2c2522', thick: 1, top: 12, moustache: 0.4},
		body: {height: 1.02, build: 1.0},
		acc: {outfit: 'coatGrey'},
	}),
);
add(variant(M.mourinho, 'mourinho@2005', {}));
add(
	makeChar('ancelotti', 'ANCELOTTI', {
		face: {skin: SKIN2.fair, craniumW: 1.05, cheekW: 1.1, jawW: 1.08, chinW: 1.08, faceLen: 1.0, eyeW: 15, eyeH: 10, hooded: 0.55, browW: 7, browArch: 4, browAsym: 9, noseLen: 36, noseW: 1.2, noseProj: 24, noseTip: 1.2, mouthW: 0.98, lipUpper: 0.3, nasolabial: 0.6, age: 0.6, bags: 0.6},
		hair: {color: '#a6a19a', hairline: -80, recede: 0.4, top: 7, front: 6, sides: 3, back: 4, length: 34, texture: 'smooth', part: -0.4},
		beard: {style: 'stubble', color: '#8c8680', thick: 1, top: 14, moustache: 0.3},
		body: {height: 1.0, build: 1.1, chest: 1.15},
		acc: {chew: true, outfit: 'suitNavy'},
	}),
);

/* ========================= SECONDARY PLAYERS ========================= */

const P = (key: string, name: string, o: Parameters<typeof makeChar>[2]) => add(makeChar(key, name, o));

P('pedri', 'PEDRI', {
	face: {skin: SKIN2.fair, jawW: 0.86, chinW: 0.9, faceLen: 1.0, eyeW: 18.5, eyeH: 12.5, browW: 6.5, noseLen: 34, noseW: 1.05, mouthW: 0.95, nasolabial: 0.1, bags: 0.05},
	hair: {color: HAIR2.dark, hairline: -72, top: 14, front: 10, sides: 4, back: 6, length: 34, fade: true, locks: [{th: -0.2, len: 18, dir: 0.5, w: 16}, {th: 0.1, len: 20, dir: 0.4, w: 16}]},
	body: {height: 0.98, build: 0.86, arm: 0.9, leg: 0.95},
});
P('vannistelrooy', 'VAN NISTELROOY', {
	face: {skin: SKIN2.light, cheekW: 0.92, jawW: 1.0, chinW: 1.1, chinLen: 12, chinFwd: 0.7, faceLen: 1.12, eyeW: 15.5, eyeH: 10, hooded: 0.45, browW: 7, browAngle: -3, noseLen: 40, noseW: 1.05, noseProj: 28, noseHook: 0.4, mouthW: 1.05, cheekbones: 0.6},
	hair: {color: HAIR2.dark, hairline: -74, recede: 0.35, top: 6, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 1.08, build: 1.02},
});
P('scholes', 'SCHOLES', {
	face: {skin: SKIN2.pale, cheekW: 0.98, jawW: 0.95, chinW: 0.95, eyeW: 15.5, eyeH: 10, hooded: 0.4, eyeColor: '#6a8aa8', browW: 4.5, noseLen: 33, noseW: 1.05, mouthW: 0.95, flush: 0.3, marks: [{kind: 'dot', th: 0.5, y: 22, r: 1.4, color: '#c88a62', mirror: true}, {kind: 'dot', th: 0.6, y: 28, r: 1.2, color: '#c88a62', mirror: true}, {kind: 'dot', th: 0.42, y: 30, r: 1.3, color: '#c88a62', mirror: true}]},
	hair: {color: HAIR2.ginger, hairline: -74, recede: 0.3, top: 5, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 0.94, build: 0.96},
});
P('giggs', 'GIGGS', {
	face: {skin: SKIN2.tan, cheekW: 0.95, jawW: 0.98, chinW: 1.0, faceLen: 1.04, eyeW: 16, eyeH: 10.5, hooded: 0.4, browW: 7, noseLen: 35, noseW: 1.0, mouthW: 1.0, cheekbones: 0.5},
	hair: {color: HAIR2.black, hairline: -74, top: 12, front: 9, sides: 6, back: 8, length: 34, texture: 'wavy'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 12, moustache: 0.4},
	body: {height: 1.0, build: 0.95},
});
P('robertocarlos', 'R. CARLOS', {
	face: {skin: SKIN2.brown, craniumW: 1.04, cheekW: 1.04, jawW: 1.0, faceLen: 0.98, eyeW: 16.5, eyeH: 11, browW: 6.5, noseLen: 32, noseW: 1.35, noseProj: 20, noseTip: 1.3, mouthW: 1.15, lipUpper: 0.7, lipLower: 0.8, teethSize: 1.2, smileBase: 0.15},
	hair: {style: 'bald', color: HAIR2.black, hairline: -80, recede: 1, top: 0, front: 0, sides: 0, back: 0, length: 0, texture: 'smooth'},
	body: {height: 0.9, build: 1.06, leg: 1.18}, // the thighs
});
P('rivaldo', 'RIVALDO', {
	face: {skin: SKIN2.medium, cheekW: 0.9, jawW: 0.86, chinW: 0.9, chinLen: 10, faceLen: 1.12, eyeW: 15.5, eyeH: 10, hooded: 0.45, browW: 6, noseLen: 36, noseW: 1.25, noseProj: 23, mouthW: 1.1, teethSize: 1.4, smileBase: 0.1, cheekbones: 0.7, nasolabial: 0.5},
	hair: {color: HAIR2.black, hairline: -74, top: 9, front: 6, sides: 3, back: 4, length: 34, texture: 'curly'},
	body: {height: 1.04, build: 0.9},
});
P('barthez', 'BARTHEZ', {
	face: {skin: SKIN2.light, craniumW: 1.04, cheekW: 0.98, jawW: 0.95, faceLen: 1.02, eyeW: 16, eyeH: 10.5, browW: 5, noseLen: 36, noseW: 1.05, noseProj: 25, mouthW: 1.0, nasolabial: 0.4},
	hair: {style: 'bald', color: HAIR2.dark, hairline: -80, recede: 1, top: 0, front: 0, sides: 0, back: 0, length: 0, texture: 'smooth'},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1, top: 16, moustache: 0.5},
	body: {height: 0.98, build: 1.0},
});
P('xavi', 'XAVI', {
	face: {skin: SKIN2.fair, cheekW: 0.98, jawW: 0.98, chinW: 1.0, faceLen: 1.0, eyeW: 15.5, eyeH: 10.5, hooded: 0.4, browW: 8, browArch: 2, noseLen: 37, noseW: 1.15, noseProj: 26, noseHook: 0.3, mouthW: 0.95, lipUpper: 0.3, nasolabial: 0.4},
	hair: {color: HAIR2.dark, hairline: -72, recede: 0.35, top: 8, front: 6, sides: 3, back: 4, length: 34, part: -0.4},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1, top: 14, moustache: 0.4},
	body: {height: 0.9, build: 0.95},
});
add(variant(M.xavi, 'xavi@2009', {}));
P('iniesta', 'INIESTA', {
	face: {skin: SKIN2.pale, craniumW: 1.04, cheekW: 0.92, jawW: 0.88, chinW: 0.9, faceLen: 1.02, eyeW: 16, eyeH: 10.5, hooded: 0.35, browW: 4.5, browAngle: 3, noseLen: 34, noseW: 1.0, noseProj: 22, mouthW: 0.92, lipUpper: 0.2, cheekbones: 0.4},
	hair: {style: 'cap', color: '#7a5b3c', hairline: -64, recede: 0.9, top: 2, front: 2, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 0.9, build: 0.88},
});
add(variant(M.iniesta, 'iniesta@2009', {}));
add(variant(M.iniesta, 'iniesta@2010', {}));
P('kaka', 'KAKÁ', {
	face: {skin: SKIN2.fair, cheekW: 0.95, jawW: 0.95, chinW: 1.0, faceLen: 1.04, eyeW: 17, eyeH: 11.5, browW: 6.5, browArch: 4, noseLen: 34, noseW: 0.95, noseProj: 23, mouthW: 1.05, smileBase: 0.15, teethSize: 1.1},
	hair: {color: HAIR2.dark, hairline: -74, top: 10, front: 8, sides: 3, back: 4, length: 34, part: -0.3, locks: [{th: -0.15, len: 14, dir: 0.9, w: 16}]},
	body: {height: 1.04, build: 0.98},
});
P('salah', 'SALAH', {
	face: {skin: SKIN2.medium, cheekW: 0.98, jawW: 0.92, chinW: 0.95, faceLen: 1.0, eyeW: 17, eyeH: 11.5, browW: 7.5, noseLen: 35, noseW: 1.2, noseProj: 22, mouthW: 1.08, smileBase: 0.2, teethSize: 1.2},
	hair: {color: HAIR2.black, hairline: -72, top: 30, front: 20, sides: 26, back: 28, length: 42, texture: 'curly'},
	beard: {style: 'full', color: HAIR2.black, thick: 6, top: 12, moustache: 0.8},
	body: {height: 0.94, build: 0.98},
});
add(variant(M.salah, 'salah@2017', {}));
P('firmino', 'FIRMINO', {
	face: {skin: SKIN2.olive, cheekW: 0.95, jawW: 0.95, faceLen: 1.04, eyeW: 16, eyeH: 10.5, browW: 6.5, noseLen: 35, noseW: 1.2, mouthW: 1.25, teethSize: 1.6, smileBase: 0.35}, // the gleaming smile
	hair: {color: HAIR2.dark, hairline: -74, top: 12, front: 8, sides: 2, back: 4, length: 34, fade: true, texture: 'spiky'},
	beard: {style: 'short', color: HAIR2.dark, thick: 3, top: 14, moustache: 0.6},
	body: {height: 1.0, build: 0.98},
});
P('mane', 'MANÉ', {
	face: {skin: SKIN2.dark, craniumW: 1.02, cheekW: 0.96, jawW: 0.92, faceLen: 0.98, eyeW: 16.5, eyeH: 11, browW: 6, noseLen: 32, noseW: 1.35, noseProj: 19, noseTip: 1.3, mouthW: 1.12, lipUpper: 0.75, lipLower: 0.8, smileBase: 0.15},
	hair: {style: 'buzz', color: HAIR2.black, hairline: -78, top: 1, front: 1, sides: 1, back: 1, length: 34, texture: 'tight'},
	beard: {style: 'goatee', color: HAIR2.black, thick: 1.5, top: 30, moustache: 0.6},
	body: {height: 0.9, build: 0.96},
});
P('casillas', 'CASILLAS', {
	face: {skin: SKIN2.fair, cheekW: 0.96, jawW: 1.0, chinW: 1.02, faceLen: 1.04, eyeW: 16, eyeH: 10.5, hooded: 0.4, browW: 7.5, browAngle: 3, noseLen: 36, noseW: 1.05, noseProj: 24, mouthW: 1.0, nasolabial: 0.3},
	hair: {color: HAIR2.dark, hairline: -74, recede: 0.2, top: 10, front: 7, sides: 3, back: 4, length: 34, texture: 'spiky'},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1, top: 14, moustache: 0.4},
	body: {height: 1.04, build: 1.0},
});
P('sneijder', 'SNEIJDER', {
	face: {skin: SKIN2.light, craniumW: 1.04, cheekW: 1.04, jawW: 1.0, faceLen: 0.96, eyeW: 15.5, eyeH: 10, hooded: 0.4, eyeColor: '#6a8aa8', browW: 4.5, noseLen: 33, noseW: 1.1, mouthW: 0.98},
	hair: {color: HAIR2.dirty, hairline: -76, recede: 0.3, top: 4, front: 3, sides: 2, back: 3, length: 34, texture: 'tight'},
	beard: {style: 'stubble', color: HAIR2.light, thick: 1, top: 14, moustache: 0.3},
	body: {height: 0.9, build: 1.0},
});
P('bruno', 'BRUNO F.', {
	face: {skin: SKIN2.tan, cheekW: 0.95, jawW: 0.98, chinW: 1.0, faceLen: 1.04, eyeW: 16, eyeH: 10.5, hooded: 0.4, browW: 9, browArch: 4, noseLen: 36, noseW: 1.05, noseProj: 25, mouthW: 1.02, cheekbones: 0.5},
	hair: {color: HAIR2.black, hairline: -76, top: 10, front: 7, sides: 2, back: 4, length: 34, fade: true, part: -0.5},
	beard: {style: 'short', color: HAIR2.black, thick: 3, top: 14, moustache: 0.7},
	body: {height: 0.98, build: 0.95},
});
P('rashford', 'RASHFORD', {
	face: {skin: SKIN2.brown, cheekW: 0.98, jawW: 0.95, faceLen: 1.0, eyeW: 16.5, eyeH: 11, browW: 6.5, noseLen: 33, noseW: 1.3, noseProj: 20, mouthW: 1.08, lipUpper: 0.7, lipLower: 0.75},
	hair: {color: HAIR2.black, hairline: -76, top: 6, front: 4, sides: 1, back: 2, length: 34, fade: true, texture: 'tight'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 22, moustache: 0.5},
	body: {height: 1.02, build: 1.0},
});
P('henry', 'HENRY', {
	face: {skin: SKIN2.brown, cheekW: 0.95, jawW: 0.96, chinW: 1.0, chinLen: 6, faceLen: 1.08, eyeW: 16, eyeH: 10.5, hooded: 0.45, browW: 6, browArch: 3, noseLen: 35, noseW: 1.25, noseProj: 22, mouthW: 1.05, lipUpper: 0.6, lipLower: 0.7, cheekbones: 0.5},
	hair: {style: 'buzz', color: HAIR2.black, hairline: -76, recede: 0.4, top: 1, front: 1, sides: 1, back: 1, length: 34, texture: 'tight'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 22, moustache: 0.5},
	body: {height: 1.08, build: 1.0, leg: 1.08},
});
add(variant(M.henry, 'henry@2000', {}));
P('bergkamp', 'BERGKAMP', {
	face: {skin: SKIN2.light, cheekW: 0.92, jawW: 0.92, chinW: 0.95, chinLen: 6, faceLen: 1.06, eyeW: 15.5, eyeH: 10, hooded: 0.4, eyeColor: '#6a8aa8', browW: 4.5, noseLen: 36, noseW: 1.0, noseProj: 24, mouthW: 0.95, lipUpper: 0.2},
	hair: {color: '#b07b4a', hairline: -74, recede: 0.3, top: 7, front: 6, sides: 3, back: 4, length: 34, part: -0.4},
	body: {height: 1.02, build: 0.95},
});
P('lampard', 'LAMPARD', {
	face: {skin: SKIN2.light, craniumW: 1.04, cheekW: 1.06, jawW: 1.05, chinW: 1.05, faceLen: 1.0, eyeW: 15.5, eyeH: 10, hooded: 0.45, eyeColor: '#6a7f8f', browW: 6, noseLen: 34, noseW: 1.15, noseProj: 22, mouthW: 1.0, flush: 0.35},
	hair: {color: HAIR2.mid, hairline: -76, recede: 0.3, top: 5, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 1.0, build: 1.06},
});
P('drogba', 'DROGBA', {
	face: {skin: SKIN2.dark, craniumW: 1.02, cheekW: 1.0, jawW: 1.06, chinW: 1.05, faceLen: 1.04, eyeW: 16, eyeH: 10.5, browW: 6.5, noseLen: 34, noseW: 1.4, noseProj: 21, noseTip: 1.3, mouthW: 1.15, lipUpper: 0.75, lipLower: 0.85},
	hair: {color: HAIR2.black, hairline: -76, top: 10, front: 6, sides: 4, back: 6, length: 34, texture: 'curly'},
	beard: {style: 'short', color: HAIR2.black, thick: 2.5, top: 18, moustache: 0.7},
	body: {height: 1.08, build: 1.14, chest: 1.12, neck: 1.15},
});
P('terry', 'TERRY', {
	face: {skin: SKIN2.light, cheekW: 0.98, jawW: 1.12, chinW: 1.15, chinLen: 6, faceLen: 1.04, eyeW: 15, eyeH: 9.5, hooded: 0.5, browW: 6.5, browAngle: -4, noseLen: 38, noseW: 1.15, noseProj: 27, noseHook: 0.5, mouthW: 1.02, lipUpper: 0.2},
	hair: {color: HAIR2.dark, hairline: -76, recede: 0.3, top: 6, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	body: {height: 1.04, build: 1.1},
});
P('vinicius', 'VINI JR', {
	face: {skin: SKIN2.dark, cheekW: 0.95, jawW: 0.88, chinW: 0.9, faceLen: 1.0, eyeW: 17.5, eyeH: 12, browW: 6, browArch: 4, noseLen: 32, noseW: 1.35, noseProj: 19, mouthW: 1.2, teethSize: 1.25, smileBase: 0.25, lipUpper: 0.7, lipLower: 0.75},
	hair: {color: HAIR2.black, color2: '#d8b46a', hairline: -76, top: 16, front: 10, sides: 2, back: 4, length: 34, fade: true, texture: 'tight'},
	body: {height: 0.98, build: 0.9},
});
add(variant(M.vinicius, 'vinicius@2022', {}));

/* ===================== WEEK 2–7 DEC 2026 (docs/WEEK-PLAN.md) =====================
 * 7–8 distinguishing traits each (hair, beard, skin, build, face shape, eyes/brows, nose/mouth, signature).
 */

// Baggio 1994 — "Il Divin Codino": ponytail, dark curls, small chin tuft, long sad face, droopy eyes, slim.
P('baggio', 'BAGGIO', {
	face: {skin: '#dfae86', craniumW: 0.96, cheekW: 0.92, jawW: 0.9, chinW: 0.88, chinLen: 8, faceLen: 1.1, eyeW: 15.5, eyeH: 9.5, eyeTilt: -1.5, hooded: 0.55, eyeColor: '#3b2a1e', bags: 0.3, browW: 6, browArch: 2, browAngle: 4, noseLen: 38, noseW: 0.95, noseProj: 26, noseHook: 0.3, mouthW: 0.95, lipUpper: 0.3, lipLower: 0.4, cheekbones: 0.5, nasolabial: 0.3},
	hair: {color: HAIR2.dark, hairline: -74, recede: 0.15, top: 8, front: 6, sides: 6, back: 10, length: 34, texture: 'curly', part: 0, bun: {y: -78, z: -112, r: 25}},
	beard: {style: 'goatee', color: HAIR2.dark, thick: 0.5, top: 34, moustache: 0.15},
	body: {height: 0.98, build: 0.9},
});
add(variant(M.baggio, 'baggio@1994', {}));

// Sergio Ramos 2014 — slicked short dark hair, trimmed full beard, tattoo sleeves, square jaw, smirk, strong build.
P('ramos', 'RAMOS', {
	face: {skin: SKIN2.tan, cheekW: 0.98, jawW: 1.08, chinW: 1.06, faceLen: 1.02, eyeW: 16, eyeH: 10, hooded: 0.45, eyeColor: '#4a3322', browW: 7, browArch: 3, browAngle: -5, noseLen: 36, noseW: 1.05, noseProj: 25, mouthW: 1.05, smileBase: 0.1, cheekbones: 0.55},
	hair: {color: HAIR2.dark, hairline: -76, recede: 0.2, top: 9, front: 7, sides: 2, back: 4, length: 34, texture: 'smooth', fade: true, quiff: 8, quiffDir: -0.3},
	beard: {style: 'stubble', color: HAIR2.black, thick: 2, top: 16, moustache: 0.6, shadow: 0.6},
	body: {height: 1.03, build: 1.06, chest: 1.08, tattoo: 'both'},
});
add(variant(M.ramos, 'ramos@2014', {}));

// Cantona 1995 — tall and broad, heavy brow and lids, big jutting chin, prominent nose, short black hair, stubble, aloof.
P('cantona', 'CANTONA', {
	face: {skin: SKIN2.light, craniumW: 1.02, cheekW: 1.0, jawW: 1.14, chinW: 1.2, chinLen: 13, chinFwd: 0.8, faceLen: 1.12, foreheadH: 1.05, eyeW: 14.5, eyeH: 8, hooded: 0.75, eyeColor: '#3c2c22', browW: 11, browArch: 1, browAngle: -6, noseLen: 40, noseW: 1.15, noseProj: 28, noseHook: 0.5, mouthW: 1.0, lipUpper: 0.35, lipLower: 0.45, smileBase: 0.05, nasolabial: 0.5, cheekbones: 0.5},
	hair: {color: HAIR2.black, hairline: -74, recede: 0.25, top: 5, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 18, moustache: 0.4},
	body: {height: 1.08, build: 1.1, chest: 1.1, neck: 1.1},
});
add(variant(M.cantona, 'cantona@1995', {}));

// Pelé 1966 — dark skin, short tight hair, round cheeks, broad nose, wide bright smile, compact athletic build.
P('pele', 'PELE', {
	face: {skin: SKIN2.dark, cheekW: 1.04, jawW: 0.98, chinW: 0.96, faceLen: 0.98, eyeW: 16.5, eyeH: 11, hooded: 0.3, eyeColor: '#2a1a12', browW: 6, browArch: 3, noseLen: 32, noseW: 1.45, noseProj: 19, noseTip: 1.35, mouthW: 1.22, lipUpper: 0.7, lipLower: 0.8, teethSize: 1.3, smileBase: 0.38},
	hair: {color: HAIR2.black, hairline: -80, recede: 0.25, top: 3, front: 2, sides: 1, back: 2, length: 34, texture: 'tight'},
	beard: {style: 'none', color: HAIR2.black, thick: 0, top: 20, moustache: 0},
	body: {height: 0.96, build: 0.98},
});
add(variant(M.pele, 'pele@1966', {}));

// Era looks of existing characters
add(variant(C.maradona, 'maradona@1994', {hair: {top: 16, front: 10, sides: 12, back: 14, length: 40}, face: {skin: '#d29a70', cheekW: 1.06, jawW: 1.04, age: 0.25, bags: 0.3}, beard: {style: 'stubble', thick: 1, top: 16, moustache: 0.4}, body: {build: 1.1, chest: 1.12}}));
add(variant(M.gerrard, 'gerrard@2014', {face: {age: 0.25, nasolabial: 0.5, faceLen: 1.18, cheekW: 0.86, jawW: 0.92, chinLen: 5}, hair: {top: 5}}));
add(
	variant(M.beckham, 'beckham@1998', {
		// 1998 "curtains": blond centre parting, no quiff, clean-shaven, boyish
		hair: {color: HAIR2.blond, color2: HAIR2.dirty, quiff: 0, top: 10, front: 12, sides: 9, back: 9, length: 44, texture: 'smooth', fade: false, part: 0, locks: undefined, hairline: -66},
		beard: {style: 'none'},
		face: {age: 0, nasolabial: 0.1},
	}),
);
add(variant(M.ronaldinho, 'ronaldinho@2003', {}));
add(variant(M.henry, 'henry@2009', {face: {age: 0.15, faceLen: 1.16, cheekW: 0.9, jawW: 0.92, chinLen: 9}}));
add(variant(M.robben, 'robben@2010', {face: {skin: '#e9b99a', faceLen: 1.12, craniumW: 0.95, jawW: 1.0}, hair: {color: HAIR2.light, hairline: -60, recede: 0.9, top: 1, front: 1, sides: 3, back: 3, length: 34, texture: 'tight', baldTop: -30}}));
add(variant(M.casillas, 'casillas@2010', {}));
add(variant(M.mourinho, 'mourinho@2014', {hair: {color: '#6d6a66', color2: '#b8b4ae'}}));
add(variant(M.ancelotti, 'ancelotti@2014', {}));
add(variant(M.ferguson, 'ferguson@1995', {hair: {color: '#b9b4ad'}, face: {age: 0.65, bags: 0.6}}));

// Coaches
// Arrigo Sacchi — horseshoe baldness, long thin face, big nose, thin lips, slight build, suit.
P('sacchi', 'SACCHI', {
	face: {skin: SKIN2.light, craniumW: 1.04, cheekW: 0.92, jawW: 0.9, faceLen: 1.08, eyeW: 14, eyeH: 9.5, hooded: 0.5, eyeColor: '#4a3a2c', browW: 4, noseLen: 39, noseProj: 27, noseHook: 0.4, mouthW: 0.9, lipUpper: 0.15, lipLower: 0.25, age: 0.5, nasolabial: 0.5},
	hair: {color: HAIR2.dark, hairline: -70, recede: 0.8, top: 2, front: 1, sides: 4, back: 4, length: 34, texture: 'tight', baldTop: -40},
	beard: {style: 'none', color: HAIR2.dark, thick: 0, top: 20, moustache: 0},
	body: {height: 0.95, build: 0.9},
	acc: {outfit: 'suitNavy'},
});
// Brendan Rodgers 2014 — tanned, very white wide smile, short grey-dark hair, round face, sharp eyes, jacket.
P('rodgers', 'RODGERS', {
	face: {skin: SKIN2.tan, cheekW: 1.04, jawW: 1.0, faceLen: 0.98, eyeW: 15, eyeH: 9.5, hooded: 0.4, eyeColor: '#5b6f80', browW: 5.5, browArch: 3, noseLen: 34, noseW: 1.05, mouthW: 1.08, teethSize: 1.25, smileBase: 0.3, age: 0.3, nasolabial: 0.4},
	hair: {color: '#5a5550', hairline: -76, recede: 0.4, top: 4, front: 3, sides: 2, back: 3, length: 34, texture: 'tight'},
	beard: {style: 'none', color: HAIR2.dark, thick: 0, top: 20, moustache: 0},
	body: {height: 0.98, build: 1.02},
	acc: {outfit: 'jacketBlack'},
});
// Fabio Capello — rectangular glasses, stern down-turned mouth, grey receding hair, heavy jaw, deep lines.
P('capello', 'CAPELLO', {
	face: {skin: SKIN2.light, craniumW: 1.02, jawW: 1.08, chinW: 1.1, faceLen: 1.04, eyeW: 14, eyeH: 9, hooded: 0.6, eyeColor: '#5a4a3c', browW: 5, browAngle: -6, noseLen: 37, noseW: 1.1, noseProj: 25, mouthW: 0.9, lipUpper: 0.1, lipLower: 0.2, smileBase: -0.15, age: 0.6, nasolabial: 0.7, bags: 0.5},
	hair: {color: HAIR2.grey, hairline: -78, recede: 0.55, top: 4, front: 3, sides: 2, back: 3, length: 34, texture: 'smooth', part: -0.4},
	beard: {style: 'none', color: HAIR2.grey, thick: 0, top: 20, moustache: 0},
	body: {height: 1.0, build: 1.05},
	acc: {glasses: {style: 'rect', color: '#2a2a2a'}, outfit: 'suitTie'},
});
// Sir Alf Ramsey 1966 — slicked-back dark hair with side parting, long pale face, thin lips, reserved, suit and tie.
P('ramsey', 'ALF RAMSEY', {
	face: {skin: SKIN2.pale, cheekW: 0.88, jawW: 0.98, chinLen: 8, faceLen: 1.15, eyeW: 14, eyeH: 9, hooded: 0.5, eyeColor: '#5a6a78', browW: 5, browAngle: -2, noseLen: 36, noseW: 1.0, noseProj: 24, mouthW: 0.92, lipUpper: 0.15, lipLower: 0.25, age: 0.45, nasolabial: 0.4},
	hair: {color: HAIR2.dark, hairline: -74, recede: 0.45, top: 5, front: 4, sides: 2, back: 3, length: 34, texture: 'smooth', part: -0.5},
	beard: {style: 'none', color: HAIR2.dark, thick: 0, top: 20, moustache: 0},
	body: {height: 1.0, build: 0.98},
	acc: {outfit: 'suitTie'},
});
// Glenn Hoddle 1998 — brown hair with fringe, square face, England coach in a suit.
P('hoddle', 'HODDLE', {
	face: {skin: SKIN2.light, cheekW: 1.0, jawW: 1.04, faceLen: 1.0, eyeW: 15, eyeH: 9.5, hooded: 0.45, eyeColor: '#5a6a78', browW: 6, noseLen: 35, noseW: 1.05, mouthW: 0.98, age: 0.3},
	hair: {color: HAIR2.brown, hairline: -70, recede: 0.2, top: 10, front: 12, sides: 10, back: 12, length: 60, texture: 'wavy', part: -0.3, frame: true},
	beard: {style: 'none', color: HAIR2.brown, thick: 0, top: 20, moustache: 0},
	body: {height: 1.0, build: 1.0},
	acc: {outfit: 'suitNavy'},
});
// Diego Simeone — 2014 coach: slicked-back black hair, all-black jacket, intense hooded stare, sharp jaw.
P('simeone', 'SIMEONE', {
	face: {skin: SKIN2.tan, cheekW: 0.95, jawW: 1.02, chinW: 1.0, faceLen: 1.04, eyeW: 15, eyeH: 9.5, hooded: 0.6, eyeColor: '#2e2118', browW: 7, browArch: 2, browAngle: -7, noseLen: 36, noseW: 1.05, noseProj: 25, mouthW: 0.98, lipUpper: 0.3, age: 0.3, nasolabial: 0.5, cheekbones: 0.6},
	hair: {color: HAIR2.black, color2: '#3a3a40', hairline: -82, recede: 0.3, top: 2, front: 0, sides: 1, back: 10, length: 44, texture: 'smooth', part: 0},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1, top: 18, moustache: 0.3},
	body: {height: 0.98, build: 1.0},
	acc: {outfit: 'jacketBlack'},
});
// 1998 player: long black hair to the shoulders
add(variant(M.simeone, 'simeone@1998', {hair: {length: 110, top: 10, front: 8, sides: 10, back: 14, quiff: 0, part: 0, frame: true, texture: 'wavy'}, face: {age: 0, nasolabial: 0.2}, acc: {outfit: undefined}}));

// Secondary players
P('taffarel', 'TAFFAREL', {
	face: {skin: SKIN2.fair, cheekW: 0.98, jawW: 1.0, faceLen: 1.04, eyeW: 15, eyeH: 10, hooded: 0.4, browW: 5, noseLen: 36, mouthW: 1.0},
	hair: {color: HAIR2.light, hairline: -74, top: 8, front: 7, sides: 6, back: 10, length: 70, texture: 'wavy', part: -0.2},
	beard: {style: 'none', color: HAIR2.light, thick: 0, top: 20, moustache: 0.6},
	body: {height: 1.06, build: 1.04},
});
P('romario', 'ROMARIO', {
	face: {skin: SKIN2.medium, cheekW: 1.0, jawW: 0.95, faceLen: 0.98, eyeW: 15.5, eyeH: 9.5, hooded: 0.55, browW: 6, browAngle: -4, noseLen: 33, noseW: 1.3, noseProj: 21, mouthW: 1.05, lipUpper: 0.55, lipLower: 0.6, smileBase: 0.08},
	hair: {color: HAIR2.black, hairline: -76, top: 6, front: 4, sides: 1, back: 2, length: 34, texture: 'tight', fade: true},
	beard: {style: 'none', color: HAIR2.black, thick: 0, top: 20, moustache: 0},
	body: {height: 0.9, build: 0.95},
});
P('zlatan', 'ZLATAN', {
	face: {skin: SKIN2.olive, cheekW: 0.98, jawW: 1.04, faceLen: 1.14, eyeW: 14, eyeH: 9, hooded: 0.5, browW: 6.5, browAngle: -4, noseLen: 44, noseW: 1.25, noseProj: 32, mouthW: 1.0},
	hair: {color: HAIR2.dark, hairline: -70, top: 10, front: 6, sides: 4, back: 16, length: 62, texture: 'smooth', part: 0},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 0.6, top: 18, moustache: 0.3},
	body: {height: 1.14, build: 1.06},
});
P('aguero', 'AGÜERO', {
	face: {skin: SKIN2.tan, cheekW: 1.02, jawW: 1.0, faceLen: 0.98, eyeW: 15, eyeH: 9.5, hooded: 0.35, browW: 6, noseLen: 33, noseW: 1.12, noseProj: 22, mouthW: 1.02, smileBase: 0.3},
	hair: {color: HAIR2.dark, hairline: -72, top: 10, front: 8, sides: 3, back: 4, length: 40, texture: 'smooth', part: 0},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 0.5, top: 18, moustache: 0.2},
	body: {height: 0.92, build: 1.05},
});
P('gyan', 'GYAN', {
	face: {skin: SKIN2.dark, cheekW: 1.0, jawW: 1.02, faceLen: 1.02, eyeW: 15, eyeH: 10, browW: 5.5, noseLen: 33, noseW: 1.35, noseProj: 20, mouthW: 1.08, lipUpper: 0.65, lipLower: 0.75},
	hair: {color: HAIR2.black, hairline: -74, top: 3, front: 2, sides: 1, back: 1, length: 30, texture: 'tight'},
	beard: {style: 'none', color: HAIR2.black, thick: 0, top: 20, moustache: 0},
	body: {height: 1.02, build: 1.04},
});
P('neuer', 'NEUER', {
	face: {skin: SKIN2.light, cheekW: 1.0, jawW: 1.06, faceLen: 1.08, eyeW: 14.5, eyeH: 9.5, browW: 5.5, noseLen: 36, noseW: 1.05, noseProj: 24, mouthW: 1.0},
	hair: {color: HAIR2.blond, hairline: -72, top: 7, front: 5, sides: 2, back: 3, length: 34, texture: 'smooth', part: 0},
	beard: {style: 'none', color: HAIR2.blond, thick: 0, top: 20, moustache: 0},
	body: {height: 1.12, build: 1.06},
});
// Maradona 1986: big black curly mop well past the skull (covers the ears), wide jaw, thick brows, stocky neck
P('maradona', 'MARADONA', {
	face: {skin: SKIN2.tan, cheekW: 1.1, jawW: 1.14, chinW: 1.08, faceLen: 0.96, eyeW: 15, eyeH: 10, hooded: 0.3, browW: 9, browArch: 2, noseLen: 33, noseW: 1.2, noseProj: 22, mouthW: 1.05, smileBase: 0.3},
	hair: {color: HAIR2.black, hairline: -70, top: 32, front: 26, sides: 38, back: 32, length: 58, texture: 'curly', curl: {n: 26, amp: 12}},
	beard: {style: 'none', color: HAIR2.black, thick: 0, top: 20, moustache: 0},
	body: {height: 0.86, build: 1.12, neck: 1.2},
});
P('zidane', 'ZIDANE', {
	face: {skin: SKIN2.olive, cheekW: 0.96, jawW: 1.0, faceLen: 1.1, eyeW: 14, eyeH: 9, hooded: 0.55, browW: 6, browAngle: -3, noseLen: 40, noseW: 1.15, noseProj: 28, mouthW: 0.98},
	hair: {color: HAIR2.dark, hairline: -40, recede: 0.9, top: 1, front: 1, sides: 2, back: 3, length: 20, texture: 'smooth', part: 0},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 0.5, top: 18, moustache: 0.2},
	body: {height: 1.06, build: 1.0},
});
// Materazzi 2006: very tall and broad, dark short hair (not bald), dark stubble but no beard, long heavy jaw
P('materazzi', 'MATERAZZI', {
	face: {skin: SKIN2.fair, cheekW: 0.94, jawW: 1.12, chinW: 1.08, chinLen: 8, faceLen: 1.16, eyeW: 14, eyeH: 9, hooded: 0.5, eyeColor: '#3a2a1e', browW: 7.5, browAngle: -4, noseLen: 39, noseW: 1.15, noseProj: 27, mouthW: 0.96, lipUpper: 0.3, lipLower: 0.4, cheekbones: 0.5, nasolabial: 0.4, age: 0.25},
	hair: {color: HAIR2.black, hairline: -74, recede: 0.2, top: 7, front: 5, sides: 4, back: 5, length: 30, texture: 'smooth'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 1.4, top: 16, moustache: 0.5},
	body: {height: 1.14, build: 1.1, chest: 1.08},
});
// Hurst 1966: fair, dark brown short hair with a side parting, strong jaw, clean-shaven
P('hurst', 'HURST', {
	face: {skin: SKIN2.fair, cheekW: 0.98, jawW: 1.08, chinW: 1.06, faceLen: 1.06, eyeW: 15, eyeH: 10, hooded: 0.35, browW: 6.5, noseLen: 36, noseW: 1.05, noseProj: 24, mouthW: 1.0},
	hair: {color: '#4a3222', hairline: -74, top: 9, front: 8, sides: 4, back: 5, length: 34, texture: 'smooth', part: -0.45},
	beard: {style: 'none', color: '#4a3222', thick: 0, top: 20, moustache: 0},
	body: {height: 1.04, build: 1.04},
});
// Völler 1990: permed mullet (short curly top, long curly back), big moustache, no beard
P('voller', 'VÖLLER', {
	face: {skin: SKIN2.light, cheekW: 1.0, jawW: 1.0, faceLen: 1.04, eyeW: 15, eyeH: 9.5, browW: 6, noseLen: 36, noseW: 1.05, noseProj: 24, mouthW: 1.0},
	hair: {color: '#3a2a1e', hairline: -72, top: 16, front: 9, sides: 9, back: 32, length: 100, texture: 'curly', curl: {n: 34, amp: 8}},
	beard: {style: 'moustache', color: '#3a2a1e', thick: 0, top: 30, moustache: 1.5},
	body: {height: 1.0, build: 1.0},
});
// Schumacher 1982: curly blond perm, moustache, no beard
P('schumacher', 'SCHUMACHER', {
	face: {skin: SKIN2.light, cheekW: 1.02, jawW: 1.04, faceLen: 1.02, eyeW: 14.5, eyeH: 9.5, browW: 6, noseLen: 36, noseW: 1.05, noseProj: 24, mouthW: 1.0},
	hair: {color: HAIR2.blond, hairline: -72, top: 20, front: 18, sides: 22, back: 24, length: 60, texture: 'curly', curl: {n: 28, amp: 9}},
	beard: {style: 'moustache', color: HAIR2.blond, thick: 0, top: 32, moustache: 1.3},
	body: {height: 1.08, build: 1.06},
});
P('suarez', 'SUAREZ', {
	face: {skin: SKIN2.olive, cheekW: 0.96, jawW: 0.98, faceLen: 1.04, eyeW: 15.5, eyeH: 10, hooded: 0.4, browW: 6.5, browArch: 3, noseLen: 35, noseW: 1.1, noseProj: 24, mouthW: 1.12, teethSize: 1.9, smileBase: 0.32, lipUpper: 0.3},
	hair: {color: HAIR2.dark, hairline: -70, top: 12, front: 14, sides: 8, back: 10, length: 50, texture: 'wavy', part: -0.45, frame: true},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1, top: 16, moustache: 0.4},
	body: {height: 1.0, build: 1.02},
});
P('pagliuca', 'PAGLIUCA', {
	face: {skin: SKIN2.olive, cheekW: 1.0, jawW: 1.06, faceLen: 1.06, eyeW: 15, eyeH: 9.5, hooded: 0.5, browW: 6.5, browAngle: -3, noseLen: 37, noseW: 1.15, noseProj: 25, mouthW: 1.02},
	hair: {color: HAIR2.dark, hairline: -70, top: 12, front: 10, sides: 8, back: 14, length: 64, texture: 'wavy', part: 0},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 0.8, top: 18, moustache: 0.3},
	body: {height: 1.08, build: 1.06},
});
P('bebeto', 'BEBETO', {
	face: {skin: SKIN2.dark, cheekW: 0.96, jawW: 0.94, faceLen: 1.02, eyeW: 15.5, eyeH: 10, browW: 5.5, noseLen: 33, noseW: 1.3, noseProj: 20, mouthW: 1.05, lipUpper: 0.6, lipLower: 0.7, smileBase: 0.2},
	hair: {color: HAIR2.black, hairline: -74, top: 6, front: 4, sides: 2, back: 3, length: 34, texture: 'tight'},
	beard: {style: 'none', color: HAIR2.black, thick: 0, top: 20, moustache: 0},
	body: {height: 0.94, build: 0.9},
});
P('dembaba', 'DEMBA BA', {
	face: {skin: SKIN2.dark, cheekW: 0.98, jawW: 1.02, faceLen: 1.06, eyeW: 16, eyeH: 10.5, browW: 6, noseLen: 34, noseW: 1.35, noseProj: 20, mouthW: 1.1, lipUpper: 0.7, lipLower: 0.8},
	hair: {style: 'buzz', color: HAIR2.black, hairline: -76, top: 1, front: 1, sides: 1, back: 1, length: 34, texture: 'tight'},
	beard: {style: 'short', color: '#2b211c', thick: 0.8, top: 26, moustache: 0.5},
	body: {height: 1.06, build: 1.06},
});
P('given', 'GIVEN', {
	face: {skin: SKIN2.pale, cheekW: 0.86, jawW: 1.0, chinLen: 5, faceLen: 1.16, eyeW: 15, eyeH: 10, hooded: 0.35, eyeColor: '#5a7080', browW: 6, noseLen: 34, mouthW: 1.0, flush: 0.2},
	hair: {color: HAIR2.dark, hairline: -74, top: 6, front: 5, sides: 2, back: 3, length: 34, texture: 'smooth'},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1, top: 18, moustache: 0.3},
	body: {height: 1.06, build: 1.04},
});
P('courtois', 'COURTOIS', {
	face: {skin: SKIN2.light, cheekW: 0.86, jawW: 0.94, chinW: 0.98, chinLen: 6, faceLen: 1.16, eyeW: 15, eyeH: 10, hooded: 0.45, eyeColor: '#5d7180', browW: 5.5, noseLen: 37, noseW: 1.0, noseProj: 25, mouthW: 0.98},
	hair: {color: HAIR2.mid, hairline: -74, top: 9, front: 7, sides: 2, back: 4, length: 34, texture: 'smooth', fade: true, quiff: 6},
	beard: {style: 'stubble', color: HAIR2.mid, thick: 1, top: 16, moustache: 0.3},
	body: {height: 1.16, build: 1.02, leg: 1.1},
});
P('eusebio', 'EUSEBIO', {
	face: {skin: '#4e2f20', cheekW: 0.92, jawW: 0.94, chinLen: 8, faceLen: 1.12, eyeW: 15.5, eyeH: 10, hooded: 0.45, browW: 6, browAngle: 3, noseLen: 35, noseW: 1.3, noseProj: 20, mouthW: 1.02, lipUpper: 0.6, lipLower: 0.7, smileBase: 0.05},
	hair: {color: HAIR2.black, hairline: -76, top: 5, front: 4, sides: 1, back: 2, length: 34, texture: 'tight', part: -0.4},
	beard: {style: 'none', color: HAIR2.black, thick: 0, top: 20, moustache: 0},
	body: {height: 1.0, build: 1.0},
});

/* ============================== GENERIC ============================== */

const G = (key: string, name: string, o: Parameters<typeof makeChar>[2]) => add(makeChar(key, name, o));
G('extra1', 'PLAYER', {face: {skin: SKIN2.fair}, hair: {color: HAIR2.brown, top: 9}});
G('extra2', 'PLAYER', {face: {skin: SKIN2.brown, noseW: 1.3}, hair: {style: 'buzz', color: HAIR2.black, texture: 'tight'}, beard: {style: 'stubble', color: HAIR2.black}});
G('extra3', 'PLAYER', {face: {skin: SKIN2.pale, eyeColor: '#6a8aa8'}, hair: {color: HAIR2.blond, top: 8, texture: 'spiky'}});
G('extra4', 'PLAYER', {face: {skin: SKIN2.tan, jawW: 1.1}, hair: {color: HAIR2.black, quiff: 14, fade: true}, beard: {style: 'short', color: HAIR2.black, thick: 3, moustache: 0.6}});
G('extra5', 'PLAYER', {face: {skin: SKIN2.dark, noseW: 1.35}, hair: {color: HAIR2.black, texture: 'curly', top: 18}, body: {height: 1.08}});
G('extra6', 'PLAYER', {face: {skin: SKIN2.light}, hair: {style: 'bald', color: HAIR2.dark}, beard: {style: 'full', color: HAIR2.mid, thick: 5, moustache: 0.8}});
G('extra7', 'PLAYER', {face: {skin: SKIN2.olive}, hair: {color: HAIR2.dark, length: 90, sides: 10, back: 12, part: 0}, beard: {style: 'stubble', color: HAIR2.dark}});
G('extra8', 'PLAYER', {face: {skin: SKIN2.medium}, hair: {color: HAIR2.black, texture: 'cornrows', top: 4, sides: 2}, body: {build: 1.1}});
G('keeper', 'KEEPER', {face: {skin: SKIN2.fair, jawW: 1.05}, hair: {color: HAIR2.dark, top: 8}, body: {height: 1.1, build: 1.08}});
G('referee', 'REF', {face: {skin: SKIN2.light, age: 0.3}, hair: {style: 'bald', color: HAIR2.dark}, acc: {outfit: 'ref'}});
// referee looks (VAR video: Dienst, Taylor, Corver, Bin Nasser, Codesal must not share one face); use as `ref` / `who`
G('ref_hair_dark', 'REF', {face: {skin: SKIN2.fair, age: 0.2, jawW: 1.04, browW: 7.5}, hair: {color: HAIR2.brown, hairline: -70, top: 14, front: 12, sides: 9, back: 10, length: 50, texture: 'wavy', part: -0.4}, acc: {outfit: 'ref'}});
G('ref_moustache', 'REF', {face: {skin: SKIN2.tan, age: 0.35, cheekW: 1.04}, hair: {color: HAIR2.black, top: 5, recede: 0.45}, beard: {style: 'goatee', color: HAIR2.black, thick: 1.2, top: 30, moustache: 1}, acc: {outfit: 'ref'}});
G('ref_grey', 'REF', {face: {skin: SKIN2.pale, age: 0.65, bags: 0.5, nasolabial: 0.6}, hair: {color: HAIR2.grey, top: 6, front: 4, recede: 0.55, sides: 3}, acc: {outfit: 'ref'}, body: {build: 1.06}});
G('ref_young', 'REF', {face: {skin: SKIN2.brown, age: 0, noseW: 1.25}, hair: {style: 'buzz', color: HAIR2.black, texture: 'tight'}, acc: {outfit: 'ref'}, body: {build: 0.94}});
G('linesman', 'LINESMAN', {face: {skin: SKIN2.tan}, hair: {color: HAIR2.dark, top: 6}, acc: {outfit: 'ref'}});
G('journalist', 'REPORTER', {face: {skin: SKIN2.light}, hair: {color: HAIR2.brown, top: 8, part: -0.4}, acc: {glasses: {style: 'thin'}, outfit: 'suitGrey'}});
G('journalist2', 'REPORTER', {face: {skin: SKIN2.brown}, hair: {style: 'buzz', color: HAIR2.black}, beard: {style: 'short', color: HAIR2.black, thick: 3}, acc: {outfit: 'jacketBlack'}});
G('agent', 'AGENT', {face: {skin: SKIN2.tan, flush: 0.2}, hair: {color: HAIR2.black, top: 6, part: -0.5}, acc: {glasses: {style: 'rect', tint: '#1b1b1f'}, outfit: 'suitNavy'}, body: {build: 1.12}});
G('president', 'PRESIDENT', {face: {skin: SKIN2.light, age: 0.6, bags: 0.6}, hair: {color: HAIR2.white, top: 5, recede: 0.7}, acc: {outfit: 'suitTie'}, body: {build: 1.15}});

/* ===================== Week 52 Shorts (17-22 Dec 2026) ===================== */
// Higuaín 2014: stocky, round full face, heavy cheeks, short dark hair, dark stubble, broad nose
P('higuain', 'HIGUAÍN', {
	face: {skin: SKIN2.fair, craniumW: 1.04, cheekW: 1.12, jawW: 1.1, chinW: 1.08, faceLen: 0.98, eyeW: 14, eyeH: 9, hooded: 0.45, eyeColor: '#3a2a1e', browW: 7, browAngle: -3, noseLen: 35, noseW: 1.25, noseProj: 24, mouthW: 1.0, lipUpper: 0.4, lipLower: 0.5, smileBase: 0.1},
	hair: {color: HAIR2.dark, hairline: -74, top: 7, front: 5, sides: 2, back: 3, length: 32, texture: 'smooth', fade: true},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1.6, top: 16, moustache: 0.5},
	body: {height: 1.0, build: 1.12, chest: 1.06, neck: 1.1},
});
// Messi 2014: short hair, short dark beard
add(variant(C.messi, 'messi@2014', {hair: {length: 40, top: 8, front: 6, sides: 3, back: 4, texture: 'smooth', fade: true, locks: undefined}, beard: {style: 'short', color: '#4e3420', thick: 2.2, top: 20, moustache: 0.5}}));
// Kroos: pale, light-brown short hair with a side part, long calm face, tall and slim
P('kroos', 'KROOS', {
	face: {skin: SKIN2.pale, cheekW: 0.92, jawW: 1.0, chinW: 1.02, chinLen: 6, faceLen: 1.12, eyeW: 15, eyeH: 9.5, hooded: 0.55, eyeColor: '#6f8aa0', browW: 5, browAngle: -2, noseLen: 38, noseW: 1.0, noseProj: 25, mouthW: 0.96, lipUpper: 0.25, lipLower: 0.35},
	hair: {color: HAIR2.light, hairline: -74, top: 8, front: 7, sides: 3, back: 4, length: 36, texture: 'smooth', part: -0.45},
	beard: {style: 'none', color: HAIR2.light, thick: 0, top: 20, moustache: 0},
	body: {height: 1.06, build: 0.96},
});
// Götze 2014: young, boyish round face, dark brown short hair pushed up
P('gotze', 'GÖTZE', {
	face: {skin: SKIN2.light, cheekW: 1.04, jawW: 0.96, chinW: 0.98, faceLen: 0.96, eyeW: 16, eyeH: 11, eyeColor: '#4a3a2a', browW: 6, browArch: 2, noseLen: 32, noseW: 1.0, noseProj: 21, mouthW: 1.02, smileBase: 0.15},
	hair: {color: HAIR2.brown, hairline: -74, top: 12, front: 10, sides: 3, back: 4, length: 36, texture: 'smooth', quiff: 8, quiffDir: 0.2, fade: true},
	beard: {style: 'none', color: HAIR2.brown, thick: 0, top: 20, moustache: 0},
	body: {height: 0.96, build: 0.96},
});
// Maldini 2005: tall, olive, long dark wavy hair past the ears, strong jaw, light eyes
P('maldini', 'MALDINI', {
	face: {skin: SKIN2.olive, cheekW: 0.96, jawW: 1.08, chinW: 1.06, chinLen: 6, faceLen: 1.1, eyeW: 15, eyeH: 9.5, hooded: 0.45, eyeColor: '#6f8a9a', browW: 6.5, browAngle: -3, noseLen: 39, noseW: 1.08, noseProj: 27, mouthW: 1.0, cheekbones: 0.6, nasolabial: 0.4, age: 0.25},
	hair: {color: HAIR2.dark, hairline: -72, top: 10, front: 9, sides: 9, back: 14, length: 84, texture: 'wavy', part: -0.2, frame: true},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 0.6, top: 18, moustache: 0.3},
	body: {height: 1.1, build: 1.02},
});
// Crespo 2005: long face, dark hair combed back, stubble
P('crespo', 'CRESPO', {
	face: {skin: SKIN2.fair, cheekW: 0.94, jawW: 1.02, chinW: 1.04, chinLen: 8, faceLen: 1.14, eyeW: 14.5, eyeH: 9.5, hooded: 0.4, browW: 6.5, noseLen: 40, noseW: 1.1, noseProj: 28, mouthW: 0.98},
	hair: {color: HAIR2.dark, hairline: -70, top: 10, front: 4, sides: 4, back: 8, length: 50, texture: 'smooth', part: 0},
	beard: {style: 'stubble', color: HAIR2.dark, thick: 1.0, top: 18, moustache: 0.4},
	body: {height: 1.06, build: 1.0},
});
// Dudek 2005: tall keeper, short dark hair, long narrow face
P('dudek', 'DUDEK', {
	face: {skin: SKIN2.light, cheekW: 0.9, jawW: 1.0, chinW: 1.0, chinLen: 7, faceLen: 1.14, eyeW: 14.5, eyeH: 9.5, hooded: 0.4, eyeColor: '#5a6f80', browW: 6, noseLen: 38, noseW: 1.02, noseProj: 25, mouthW: 0.98},
	hair: {color: HAIR2.brown, hairline: -74, top: 5, front: 4, sides: 1, back: 2, length: 30, texture: 'smooth', fade: true},
	beard: {style: 'none', color: HAIR2.brown, thick: 0, top: 20, moustache: 0},
	body: {height: 1.12, build: 1.02},
});
add(variant(M.gerrard, 'gerrard@2005', {hair: {recede: 0.15, top: 8, front: 6}, face: {age: 0, nasolabial: 0.25}}));
// Haaland at Salzburg 2019: long straight blond hair loose, no headband, clean-shaven
add(variant(C.haaland, 'haaland@2019', {hair: {bun: undefined, length: 74, sides: 9, back: 13, top: 7, front: 7, frame: true, texture: 'smooth', headband: undefined}, beard: {style: 'none'}, face: {chinLen: 10}}));
// West Germany 1966
P('seeler', 'SEELER', {
	face: {skin: SKIN2.light, cheekW: 1.06, jawW: 1.1, chinW: 1.06, faceLen: 0.98, eyeW: 14.5, eyeH: 9.5, hooded: 0.4, browW: 6.5, browAngle: -2, noseLen: 34, noseW: 1.15, noseProj: 23, mouthW: 1.04, age: 0.25, nasolabial: 0.35},
	hair: {color: HAIR2.light, hairline: -40, recede: 0.85, top: 2, front: 1, sides: 3, back: 4, length: 24, texture: 'smooth', baldTop: -30},
	beard: {style: 'none', color: HAIR2.light, thick: 0, top: 20, moustache: 0},
	body: {height: 0.92, build: 1.1, chest: 1.06, neck: 1.1},
});
P('beckenbauer', 'BECKENBAUER', {
	face: {skin: SKIN2.light, cheekW: 0.94, jawW: 0.98, chinW: 1.0, faceLen: 1.06, eyeW: 15, eyeH: 10, eyeColor: '#4a3a2a', browW: 6, browArch: 2, noseLen: 36, noseW: 1.0, noseProj: 24, mouthW: 1.0, smileBase: 0.1},
	hair: {color: HAIR2.brown, hairline: -74, top: 12, front: 10, sides: 5, back: 7, length: 44, texture: 'wavy', part: -0.3},
	beard: {style: 'none', color: HAIR2.brown, thick: 0, top: 20, moustache: 0},
	body: {height: 1.04, build: 0.96},
});
P('haller', 'HALLER', {
	face: {skin: SKIN2.fair, cheekW: 1.0, jawW: 1.02, faceLen: 1.0, eyeW: 15, eyeH: 10, browW: 6, noseLen: 35, noseW: 1.08, noseProj: 23, mouthW: 1.02},
	hair: {color: HAIR2.dirty, hairline: -72, top: 14, front: 12, sides: 6, back: 8, length: 46, texture: 'wavy', part: 0.3},
	beard: {style: 'none', color: HAIR2.dirty, thick: 0, top: 20, moustache: 0},
	body: {height: 1.0, build: 1.02},
});

/* ---- Week 53: Anfield 2019, Euro 2016, Sheffield 1978 ---- */
P('trent', 'TRENT', {
	face: {skin: SKIN2.brown, cheekW: 0.96, jawW: 0.96, faceLen: 1.03, eyeW: 16, eyeH: 11, browW: 6, noseLen: 32, noseW: 1.2, noseProj: 20, mouthW: 1.0, lipUpper: 0.5, lipLower: 0.6},
	hair: {color: HAIR2.black, hairline: -74, top: 9, front: 7, sides: 1, back: 2, length: 28, texture: 'tight', fade: true},
	beard: {style: 'stubble', color: HAIR2.black, thick: 0, top: 22, moustache: 0.3},
	body: {height: 1.0, build: 0.95},
});
P('origi', 'ORIGI', {
	face: {skin: SKIN2.dark, cheekW: 1.0, jawW: 1.0, faceLen: 1.04, eyeW: 15.5, eyeH: 10.5, browW: 6, noseLen: 33, noseW: 1.3, noseProj: 20, mouthW: 1.05, lipUpper: 0.6, lipLower: 0.7},
	hair: {color: HAIR2.black, hairline: -73, top: 5, front: 4, sides: 1, back: 2, length: 28, texture: 'tight', fade: true},
	beard: {style: 'short', color: HAIR2.black, thick: 2, top: 22, moustache: 0.4},
	body: {height: 1.05, build: 1.04},
});
P('terstegen', 'TER STEGEN', {
	face: {skin: SKIN2.light, cheekW: 0.98, jawW: 1.05, faceLen: 1.07, eyeW: 15, eyeH: 10, eyeColor: '#6a8aa8', browW: 6, noseLen: 35, noseW: 1.05, noseProj: 23, mouthW: 1.0},
	hair: {color: HAIR2.light, hairline: -73, top: 10, front: 9, sides: 2, back: 3, length: 30, texture: 'smooth', fade: true},
	beard: {style: 'stubble', color: HAIR2.light, thick: 0, top: 20, moustache: 0.3},
	body: {height: 1.07, build: 1.02},
});
P('payet', 'PAYET', {
	face: {skin: SKIN2.tan, cheekW: 1.06, jawW: 1.06, faceLen: 0.98, eyeW: 15, eyeH: 10, browW: 7, noseLen: 33, noseW: 1.2, noseProj: 22, mouthW: 1.04, lipUpper: 0.45, lipLower: 0.55},
	hair: {color: HAIR2.black, hairline: -72, top: 7, front: 7, sides: 1, back: 2, length: 28, texture: 'spiky', fade: true},
	beard: {style: 'short', color: HAIR2.black, thick: 3, top: 20, moustache: 0.6},
	body: {height: 0.98, build: 1.05},
});
P('eder', 'ÉDER', {
	face: {skin: SKIN2.dark, cheekW: 0.98, jawW: 1.02, faceLen: 1.06, eyeW: 15, eyeH: 10, browW: 5.5, noseLen: 34, noseW: 1.3, noseProj: 20, mouthW: 1.06, lipUpper: 0.6, lipLower: 0.7},
	hair: {style: 'buzz', color: HAIR2.black, hairline: -73, top: 2, front: 2, sides: 1, back: 1, length: 24, texture: 'tight'},
	beard: {style: 'stubble', color: HAIR2.black, thick: 0, top: 22, moustache: 0.3},
	body: {height: 1.06, build: 1.06},
});
add(makeChar('haslam', 'HASLAM', {
	face: {skin: '#f0c2a6', craniumW: 1.04, cheekW: 1.12, jawW: 1.12, chinW: 1.1, faceLen: 0.98, eyeW: 15, eyeH: 10, hooded: 0.4, eyeColor: '#5f7f98', browW: 6, noseLen: 34, noseW: 1.25, noseProj: 24, mouthW: 1.08, smileBase: 0.3, nasolabial: 0.8, age: 0.8, bags: 0.6, flush: 0.5},
	hair: {color: '#b9b2a8', hairline: -78, recede: 0.5, top: 6, front: 5, sides: 4, back: 5, length: 40, texture: 'smooth', part: 0.5},
	beard: {style: 'none'}, body: {height: 0.96, build: 1.14, chest: 1.1}, acc: {outfit: 'coatGrey'},
}));

/* ---- Long 2 "Messi and Ronaldo never existed" ---- */
P('griezmann', 'GRIEZMANN', {
	face: {skin: SKIN2.light, cheekW: 0.96, jawW: 0.94, chinW: 0.94, faceLen: 1.05, eyeW: 16, eyeH: 11, eyeColor: '#6f9fc8', browW: 5.5, browArch: 3, noseLen: 35, noseW: 1.0, noseProj: 24, mouthW: 1.02, smileBase: 0.25},
	hair: {color: '#c79a5a', hairline: -73, top: 13, front: 12, sides: 2, back: 5, length: 44, texture: 'smooth', quiff: 12, quiffDir: 0.5, fade: true},
	beard: {style: 'stubble', color: '#b58a50', thick: 0, top: 22, moustache: 0.3},
	body: {height: 0.98, build: 0.95},
});
P('torres', 'TORRES', {
	face: {skin: SKIN2.light, cheekW: 0.98, jawW: 0.95, faceLen: 1.03, eyeW: 16, eyeH: 11, eyeColor: '#7a6a4a', browW: 5, noseLen: 33, noseW: 1.0, noseProj: 21, mouthW: 1.0, marks: [{kind: 'dot', th: 0.35, y: 26, r: 2, mirror: true}, {kind: 'dot', th: 0.22, y: 32, r: 1.8, mirror: true}]},
	hair: {color: '#e8c776', hairline: -72, top: 11, front: 9, sides: 7, back: 9, length: 56, texture: 'smooth', part: 0.2},
	beard: {style: 'none'}, body: {height: 1.06, build: 0.96},
});
P('ribery', 'RIBÉRY', {
	face: {skin: SKIN2.fair, cheekW: 1.02, jawW: 1.04, faceLen: 1.02, eyeW: 14.5, eyeH: 9.5, browW: 7, noseLen: 36, noseW: 1.15, noseProj: 25, mouthW: 1.05},
	hair: {color: HAIR2.dark, hairline: -74, top: 4, front: 4, sides: 1, back: 2, length: 26, texture: 'smooth', fade: true},
	beard: {style: 'short', color: HAIR2.dark, thick: 3, top: 20, moustache: 0.5}, body: {height: 0.95, build: 1.02},
});
P('vandijk', 'VAN DIJK', {
	face: {skin: SKIN2.brown, cheekW: 1.0, jawW: 1.04, faceLen: 1.08, eyeW: 15, eyeH: 10, browW: 6, noseLen: 35, noseW: 1.2, noseProj: 22, mouthW: 1.04, lipUpper: 0.5, lipLower: 0.6},
	hair: {color: HAIR2.black, hairline: -72, top: 8, front: 7, sides: 1, back: 4, length: 34, texture: 'tight', fade: true, bun: {y: -70, z: -44, r: 30}},
	beard: {style: 'full', color: HAIR2.black, thick: 7, top: 16, moustache: 0.7}, body: {height: 1.14, build: 1.08},
});
P('falcao', 'FALCAO', {
	face: {skin: SKIN2.tan, cheekW: 0.98, jawW: 1.02, faceLen: 1.05, eyeW: 15, eyeH: 10, browW: 7, noseLen: 35, noseW: 1.1, noseProj: 24, mouthW: 1.02},
	hair: {color: HAIR2.black, hairline: -72, top: 11, front: 10, sides: 14, back: 24, length: 104, texture: 'wavy', part: 0, frame: true},
	beard: {style: 'stubble', color: HAIR2.black, thick: 0, top: 20, moustache: 0.4}, body: {height: 0.98, build: 1.02},
});
P('wolfkeeper', 'KEEPER', {
	face: {skin: SKIN2.light, faceLen: 1.05}, hair: {color: HAIR2.light, hairline: -72, top: 7, front: 6, sides: 2, back: 3, length: 30, texture: 'smooth'}, beard: {style: 'none'}, body: {height: 1.08, build: 1.02},
});

/* ===================== Week 54 Shorts (31 Dec 2026 - 5 Jan 2027) ===================== */
// Brahim Díaz: small, dark curly top with faded sides, short beard, big dark eyes
P('brahim', 'BRAHIM DÍAZ', {
	face: {skin: SKIN2.tan, cheekW: 0.96, jawW: 0.92, chinW: 0.94, faceLen: 1.0, eyeW: 17, eyeH: 11.5, eyeColor: '#2a1a10', browW: 7, browArch: 2, noseLen: 35, noseW: 1.05, noseProj: 25, mouthW: 0.98, lipUpper: 0.4, lipLower: 0.5},
	hair: {color: HAIR2.black, hairline: -74, top: 15, front: 11, sides: 2, back: 4, length: 34, texture: 'curly', fade: true},
	beard: {style: 'short', color: HAIR2.black, thick: 2, top: 18, moustache: 0.5},
	body: {height: 0.92, build: 0.92},
});
// Édouard Mendy: very tall, dark skin, buzz cut, trimmed beard
P('mendy', 'MENDY', {
	face: {skin: SKIN2.dark, cheekW: 1.0, jawW: 1.0, faceLen: 1.06, eyeW: 15, eyeH: 9.5, hooded: 0.4, browW: 6, noseLen: 35, noseW: 1.35, noseProj: 23, mouthW: 1.05, lipUpper: 0.6, lipLower: 0.7},
	hair: {style: 'buzz', color: HAIR2.black, texture: 'tight'},
	beard: {style: 'short', color: HAIR2.black, thick: 2, top: 18, moustache: 0.4},
	body: {height: 1.14, build: 1.04},
});
// Martin Ødegaard: slim, pale, blond hair swept to the side, clean-shaven
P('odegaard', 'ODEGAARD', {
	face: {skin: SKIN2.pale, cheekW: 0.92, jawW: 0.92, chinW: 0.94, faceLen: 1.06, eyeW: 15.5, eyeH: 10, eyeColor: '#6f8aa0', browW: 5, noseLen: 36, noseW: 0.98, noseProj: 24, mouthW: 0.96, flush: 0.2},
	hair: {color: HAIR2.blond, hairline: -74, top: 11, front: 10, sides: 4, back: 5, length: 42, texture: 'smooth', part: -0.5},
	beard: {style: 'none', color: HAIR2.blond, thick: 0, top: 20, moustache: 0},
	body: {height: 0.98, build: 0.9},
});
// Walid Regragui: shaved head, short dark-grey beard, coach's jacket
P('regragui', 'REGRAGUI', {
	face: {skin: SKIN2.tan, age: 0.35, cheekW: 0.98, jawW: 1.0, faceLen: 1.05, eyeW: 15, eyeH: 9.5, hooded: 0.4, browW: 7, browAngle: -3, noseLen: 38, noseW: 1.1, noseProj: 27, mouthW: 1.0},
	hair: {style: 'bald', color: HAIR2.dark},
	beard: {style: 'short', color: '#4a423e', thick: 2.4, top: 16, moustache: 0.6},
	acc: {outfit: 'suitNavy'}, body: {height: 1.0, build: 1.02},
});
// the 1994 final, 32 years later
add(variant(M.baggio, 'baggio@old', {face: {age: 1, bags: 1, nasolabial: 0.9, cheekW: 0.88}, hair: {color: HAIR2.white, recede: 0.5}, beard: {style: 'full', color: HAIR2.white, thick: 16, top: 16, moustache: 1}}));
add(variant(M.romario, 'romario@old', {face: {age: 1, bags: 1, nasolabial: 0.9}, hair: {color: HAIR2.white, recede: 0.5}, beard: {style: 'full', color: HAIR2.white, thick: 14, top: 16, moustache: 1}}));
// a Messi who is 1.87 m
add(variant(C.messi, 'messi@tall', {body: {height: 1.12, build: 1.0}}));
add(variant(C.messi, 'messi@tall9', {hair: M['messi@2009']?.hair, beard: {style: 'none', thick: 0}, body: {height: 1.12, build: 1.0}} as never));

export const ROSTER: Record<string, Character> = {...CAST2, ...M};

/** Groups for model sheets / docs. */

export const GROUPS: Record<string, string[]> = {
	main: ['messi@2009', 'messi@2021', 'messi@2022', 'ronaldo@2003', 'ronaldo@2009', 'ronaldinho', 'r9', 'lewandowski@2010', 'mbappe@2017', 'robben', 'haaland@2020', 'haaland@2022', 'ibra@2000', 'gerrard', 'kolomuani', 'emimartinez', 'beckham'],
	coaches: ['ferguson', 'pep@2009', 'rijkaard', 'koeman', 'laporta', 'pellegrini', 'allardyce', 'klopp', 'solskjaer', 'wenger', 'mourinho', 'ancelotti'],
	players: ['pedri', 'vannistelrooy', 'scholes', 'giggs', 'zidane@1998', 'robertocarlos', 'rivaldo', 'barthez', 'xavi', 'iniesta', 'kaka', 'salah', 'firmino', 'mane', 'casillas', 'sneijder', 'bruno', 'rashford', 'henry', 'bergkamp', 'lampard', 'drogba', 'terry', 'benzema', 'vinicius', 'modric', 'mbappe', 'messi'],
	week49: ['baggio@1994', 'ramos@2014', 'cantona@1995', 'pele@1966', 'maradona@1994', 'gerrard@2014', 'beckham@1998', 'ronaldinho@2003', 'henry@2009', 'robben@2010', 'casillas@2010', 'lewandowski@2010'],
	week49staff: ['sacchi', 'rodgers', 'capello', 'ramsey', 'hoddle', 'simeone', 'simeone@1998', 'mourinho@2014', 'ancelotti@2014', 'ferguson@1995', 'taffarel', 'pagliuca', 'bebeto', 'romario', 'suarez', 'dembaba', 'given', 'courtois', 'eusebio'],
	extras: ['extra1', 'extra2', 'extra3', 'extra4', 'extra5', 'extra6', 'extra7', 'extra8', 'keeper', 'referee', 'ref_hair_dark', 'ref_moustache', 'ref_grey', 'ref_young', 'linesman', 'journalist', 'journalist2', 'agent', 'president'],
};
