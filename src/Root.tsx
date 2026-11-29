import React from 'react';
import {Composition, Folder} from 'remotion';
import {EpisodeView, episodeFrames} from './engine/Scene';
import {EPISODES} from './episodes';
import {Test} from './Test';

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
			<Composition id="RigTest" component={Test} durationInFrames={60} fps={30} width={1080} height={1920} />
		</Folder>
	</>
);
