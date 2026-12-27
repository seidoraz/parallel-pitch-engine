import React from 'react';
import {smooth, type P} from '../geom';
import {Ink, darken, lighten, lightDir2, shadowTone, tint, useUid} from '../ink';
import type {Character, Expr, HeadPose, Light} from '../types';
import {Brow, Ear, Eye, Mouth, Nose, SurfLine, faceLines} from './Face';
import {DragProj, HeadProj, refineSections, silhouette, skullBands, skullSections} from './geo';
import {caricature} from '../base';
import {Beard, HairBack, HairFront, Moustache, beardGeometry, hairGeometry} from './Hair';
import {Cap, Glasses} from './Accessories';

export type HeadProps = {
	ch: Character;
	pose: HeadPose;
	e: Expr;
	look: [number, number];
	talk: number;
	blink: number;
	t: number;
	frame?: number;
	light: Light;
	/** hair trails behind the head by this many px */
	drag?: number;
};

const ld0 = (l: Light) => lightDir2(l);

export const Head: React.FC<HeadProps> = ({ch: ch0, pose, e, look, talk, blink, t, frame = 0, light, drag = 0}) => {
	const uid = useUid();
	const f = caricature(ch0.face);
	const ch = {...ch0, face: f};
	const eff = {...e, jawDrop: e.jawDrop + talk * 0.25};
	const S = skullSections(f, eff);
	const proj = new HeadProj(S, pose);
	const sil = silhouette(proj, S);
	const bands = skullBands(proj, refineSections(S, 3));
	const skullD = bands.d;
	const sd = [-ld0(light)[0], -ld0(light)[1]];
	const ld = lightDir2(light);
	const skin = f.skin;
	// skin shadows stay warm (blood under the skin); the scene's cool shadow colour only tints them,
	// otherwise faces turn grey in night/dark scenes
	const shadowC = shadowTone(skin, tint('#8a3a26', light.shadow, 0.3), 0.4);
	const hproj = Math.abs(drag) > 0.4 ? new DragProj(S, pose, drag / (ch.body.headScale ?? 1.15), ch.hair.length) : proj;
	const hairG = hairGeometry(hproj, S, ch.hair);
	const beardG = beardGeometry(proj, S, ch.beard, f);
	const browC = ch.hair.style === 'bald' && ch.beard.style !== 'none' ? darken(ch.beard.color, 0.15) : darken(ch.hair.color, 0.25);
	const eyeDec = (s: number) => proj.decal(s * f.eyeTh, f.eyeY - 4, 0);

	return (
		<g>
			<defs>
				<clipPath id={`sk${uid}`}>
					<path d={skullD} />
				</clipPath>
				<mask id={`sh${uid}`}>
					<path d={skullD} fill="#fff" />
					<path d={skullD} fill="#000" transform={`translate(${ld[0] * 24},${ld[1] * 24})`} />
				</mask>
				<mask id={`rm${uid}`}>
					<path d={skullD} fill="#fff" />
					<path d={skullD} fill="#000" transform={`translate(${ld[0] * 3},${ld[1] * 3})`} />
				</mask>
				<radialGradient id={`so${uid}`}>
					{/* warm, skin-based socket shading (scene shadow colour made pale faces look bruised) */}
					<stop offset="0" stopColor={tint(skin, '#6b3324', 0.5)} stopOpacity="0.28" />
					<stop offset="1" stopColor={tint(skin, '#6b3324', 0.5)} stopOpacity="0" />
				</radialGradient>
				{/* soft key-light falloff across the skull (gradient skin instead of a flat fill) */}
				<radialGradient id={`kl${uid}`} gradientUnits="userSpaceOnUse" cx={ld[0] * 70} cy={-40 + ld[1] * 40} r={190}>
					<stop offset="0" stopColor={lighten(skin, 0.35)} stopOpacity="0.38" />
					<stop offset="0.55" stopColor={lighten(skin, 0.2)} stopOpacity="0.08" />
					<stop offset="1" stopColor={shadowTone(skin, '#7a2e1e', 0.5)} stopOpacity="0.22" />
				</radialGradient>
				<radialGradient id={`hi${uid}`}>
					<stop offset="0" stopColor="#fff4e6" stopOpacity="0.42" />
					<stop offset="1" stopColor="#fff4e6" stopOpacity="0" />
				</radialGradient>
				<radialGradient id={`bl${uid}`}>
					<stop offset="0" stopColor="#ff5a5a" stopOpacity="0.55" />
					<stop offset="1" stopColor="#ff5a5a" stopOpacity="0" />
				</radialGradient>
			</defs>

			<HairBack g={hairG} h={ch.hair} light={light} />
			<Ear proj={proj} s={-1} f={f} light={light} front={false} />
			<Ear proj={proj} s={1} f={f} light={light} front={false} />

			{/* skull: fat ink underlay, then fill -> outline only on the union boundary */}
			<path d={skullD} fill="none" stroke="#1a110e" strokeWidth={11.5} strokeLinejoin="round" transform={`translate(${sd[0] * 1.4},${sd[1] * 1.4})`} />
			<path d={skullD} fill={skin} stroke={skin} strokeWidth={0.8} />
			<g clipPath={`url(#sk${uid})`}>
				<rect x={-400} y={-400} width={800} height={800} fill={`url(#kl${uid})`} />
				{/* forehead + cheekbone highlights on the lit side */}
				{(() => {
					const fh = proj.decal(ld[0] * 0.25, f.eyeY - 52, 1);
					return fh.face > 0.2 ? (
						<g transform={fh.m}>
							<ellipse rx={34} ry={16} fill={`url(#hi${uid})`} />
						</g>
					) : null;
				})()}
				{([-1, 1] as const).map((s) => {
					const d = proj.decal(s * 0.75, f.eyeY + 18, 1);
					return d.face > 0.25 && s * ld[0] > 0 ? (
						<g key={`cb${s}`} transform={d.m}>
							<ellipse rx={18} ry={9} fill={`url(#hi${uid})`} opacity={0.8} />
						</g>
					) : null;
				})}
				{/* eye sockets & form shadows */}
				{([-1, 1] as const).map((s) => {
					const d = eyeDec(s);
					return d.face > 0 ? (
						<g key={s} transform={d.m}>
							<ellipse cx={0} cy={-6} rx={30} ry={20} fill={`url(#so${uid})`} />
						</g>
					) : null;
				})}
				{proj.facing(0, f.mouthY) > 0.05 && (
					<g transform={proj.decal(0, f.mouthY + 16, 1).m}>
						<ellipse cx={0} cy={0} rx={15} ry={6} fill={`url(#so${uid})`} />
					</g>
				)}
				{/* natural cheek warmth + blush */}
				{([-1, 1] as const).map((s) => {
					const d = proj.decal(s * 0.6, f.eyeY + 28, 1);
					return d.face > 0 ? (
						<g key={s} transform={d.m}>
							<ellipse rx={26} ry={15} fill={`url(#bl${uid})`} opacity={0.045 + (f.flush ?? 0) * 0.6 + e.blush * 0.85} />
						</g>
					) : null;
				})}
				{/* cel shadow */}
				<path d={skullD} fill={shadowC} mask={`url(#sh${uid})`} />
				{/* gloom */}
				{e.gloom > 0.01 && (
					<>
						<defs>
							<linearGradient id={`gl${uid}`} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={proj.at(0, -110)[1]} y2={proj.at(0, f.eyeY + 14)[1]}>
								<stop offset="0" stopColor="#1d0f33" stopOpacity={0.55 * e.gloom} />
								<stop offset="0.7" stopColor="#1d0f33" stopOpacity={0.3 * e.gloom} />
								<stop offset="1" stopColor="#1d0f33" stopOpacity="0" />
							</linearGradient>
						</defs>
						<rect x={-300} y={-300} width={600} height={320 + proj.at(0, f.eyeY + 14)[1]} fill={`url(#gl${uid})`} />
					</>
				)}
			</g>
			{/* rim light */}
			<path d={skullD} fill={light.rim} opacity={light.rimAlpha * 0.5} mask={`url(#rm${uid})`} transform={`translate(${-ld[0] * 2},${-ld[1] * 2})`} clipPath={`url(#sk${uid})`} />

			{/* face lines */}
			<g clipPath={`url(#sk${uid})`}>
				{faceLines(f, e).map((l, i) => (
					<SurfLine key={i} proj={proj} pts={l.pts} w={l.w} alpha={l.a} />
				))}
				{(f.marks ?? []).flatMap((m, i) => {
					const sides = m.mirror ? [1, -1] : [1];
					return sides.map((sg) => {
						if (m.kind === 'dot') {
							if (proj.facing(m.th * sg, m.y) < 0.1) return null;
							const p = proj.at(m.th * sg, m.y, 1);
							return <circle key={`${i}${sg}`} cx={p[0]} cy={p[1]} r={m.r} fill={m.color ?? darken(skin, 0.45)} />;
						}
						const d = proj.decal(m.th * sg, m.y, 1);
						if (d.face < 0.1) return null;
						return (
							<g key={`${i}${sg}`} transform={d.m}>
								<Ink pts={m.pts.map(([x, y]) => [x * sg, y] as P)} o={{w: m.w ?? 2, taper: 0.9}} alpha={m.alpha ?? 0.5} />
							</g>
						);
					});
				})}
			</g>

			<Eye proj={proj} s={-1} f={f} e={e} look={look} blink={blink} light={light} />
			<Eye proj={proj} s={1} f={f} e={e} look={look} blink={blink} light={light} />
			<Brow proj={proj} s={-1} f={f} e={e} color={browC} />
			<Brow proj={proj} s={1} f={f} e={e} color={browC} />


			<Beard g={beardG} b={ch.beard} skullD={skullD} light={light} />
			<Nose proj={proj} S={S} f={f} light={light} yaw={pose.yaw} />
			<Mouth proj={proj} f={f} e={e} talk={talk} light={light} />
			<Moustache proj={proj} f={f} b={ch.beard} light={light} />
			{/* profile with a full beard: the mouth decal is edge-on there, so cut a lip notch into the beard silhouette */}
			{ch.beard.style !== 'none' && ch.beard.style !== 'stubble' && ch.beard.style !== 'moustache' && Math.abs(proj.facing(0, f.mouthY)) < 0.45 && (() => {
				const p0 = proj.at(0, f.mouthY + 2, 3);
				const inn = proj.at(0, f.mouthY + 2, -30);
				const v: P = [inn[0] - p0[0], inn[1] - p0[1]];
				const L = Math.hypot(v[0], v[1]) || 1;
				const u: P = [v[0] / L, v[1] / L];
				const n: P = [-u[1], u[0]];
				const at = (a: number, b: number): P => [p0[0] + u[0] * a + n[0] * b, p0[1] + u[1] * a + n[1] * b];
				const lip = tint(shadowTone(skin, '#8a3a26', 0.35), '#b8564a', 0.4);
				const lipPts = [at(-1, -9), at(9, -8), at(13, 0), at(9, 8), at(-1, 9), at(2, 0)];
				return (
					<g>
						<path d={smooth(lipPts, true, 0.4)} fill={lip} />
						<Ink pts={[at(1, 0), at(15, 0.5)]} o={{w: 3, taper: 0.7}} />
					</g>
				);
			})()}

			<HairFront g={hairG} h={ch.hair} f={f} proj={hproj} S={S} light={light} frame={frame} skullD={skullD} />
			{ch.acc?.cap && <Cap proj={proj} S={S} h={ch.hair} cap={ch.acc.cap} light={light} />}
			{ch.acc?.glasses && <Glasses proj={proj} f={f} g={ch.acc.glasses} />}
			{(ch.hair.length < 30 || ch.hair.style !== 'cap' || ch.hair.sides < 10) && (
				<>
					<Ear proj={proj} s={-1} f={f} light={light} front />
					<Ear proj={proj} s={1} f={f} light={light} front />
				</>
			)}

			{/* expression extras */}
			{e.tears > 0.01 &&
				([-1, 1] as const).map((s) => {
					const d = proj.decal(s * f.eyeTh, f.eyeY + 8, 1);
					if (d.face < 0.1) return null;
					return (
						<g key={s} transform={d.m} opacity={e.tears}>
							<path d="M -3,0 Q 4,26 -2,58 L 6,58 Q 10,26 5,0 Z" fill="#8fd3ff" opacity={0.85} />
							<circle cx={1} cy={12 + ((t * 70 + s * 20) % 46)} r={4.5} fill="#d8f2ff" stroke="#1a110e" strokeWidth={1.5} />
						</g>
					);
				})}
			{e.sweat > 0.01 && (() => {
				const p = proj.at(0.75, -60 + ((t * 25) % 28), 6);
				return (
					<g transform={`translate(${p[0]},${p[1]})`} opacity={e.sweat}>
						<path d="M 0,-13 Q 9,1 0,8 Q -9,1 0,-13 Z" fill="#b5e6ff" stroke="#1a110e" strokeWidth={2.5} />
						<circle cx={-2} cy={0} r={2} fill="#fff" />
					</g>
				);
			})()}
			{e.vein > 0.01 &&
				(() => {
					const p = proj.at(0.45, -68, 4);
					return (
						<g transform={`translate(${p[0]},${p[1]}) scale(${0.85 + 0.12 * Math.sin(t * 18)})`} opacity={e.vein} stroke="#d8322a" strokeWidth={4.5} fill="none" strokeLinecap="round">
							<path d="M -11,-3 Q -4,-4 -3,-11 M 11,-3 Q 4,-4 3,-11 M -11,3 Q -4,4 -3,11 M 11,3 Q 4,4 3,11" />
						</g>
					);
				})()}
		</g>
	);
};
