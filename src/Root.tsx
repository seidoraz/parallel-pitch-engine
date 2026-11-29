import React from 'react';
import {Composition, Folder} from 'remotion';
import {EpisodeView, episodeFrames} from './engine/Scene';
import {EPISODES} from './episodes';
import {Test} from './Test';
import {FaceTest} from './dev/FaceTest';
import {ModelSheet} from './dev/ModelSheet';

export const Root: React.FC = () => (
	<>
		<Folder name="Episodes">
			{EPISODES.map((ep) => {
				const vertical = (ep.format ?? 'vertical') === 'vertical';
				return (
					<Composition
						key={ep.id}
						id={ep.id}
						component={EpisodeView}
						defaultProps={{ep}}
						durationInFrames={episodeFrames(ep)}
						fps={ep.fps ?? 30}
						width={vertical ? 1080 : 1920}
						height={vertical ? 1920 : 1080}
					/>
				);
			})}
		</Folder>
		<Folder name="Dev">
			<Composition id="ModelSheet" component={ModelSheet} defaultProps={{yaw: 20, expr: 'happy', names: true}} durationInFrames={30} fps={30} width={1440} height={1080} />
			<Composition id="FaceTest" component={FaceTest} durationInFrames={30} fps={30} width={1080} height={1080} />
			<Composition id="RigTest" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
		</Folder>
	</>
);
