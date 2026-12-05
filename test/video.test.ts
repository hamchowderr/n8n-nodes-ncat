import { describe, expect, it } from 'vitest';
import { bodyFor, propertiesFor } from './helpers';

describe('Video fork operations', () => {
	it('shows the video link on each new operation', () => {
		for (const operation of ['background', 'cutout', 'reframe', 'syncCheck', 'thumbnailFrames']) {
			const link = propertiesFor('video', operation).find(
				(property) => property.name === 'videoUrl',
			);
			expect(link?.routing?.send?.property, operation).toBe('video_url');
		}
	});

	it('sends the background as a nested object', () => {
		const sent = propertiesFor('video', 'background').map(
			(property) => property.routing?.send?.property,
		);
		expect(sent).toEqual(
			expect.arrayContaining([
				'background.type',
				'background.blur',
				'background.color',
				'background.url',
				'mask_url',
			]),
		);
	});

	it('parses the camera path for reframe', async () => {
		expect(
			await bodyFor('video', 'reframe', {
				reframeOptions: { path: '[{"time":0,"x":811}]', min_hold: 2 },
			}),
		).toEqual({ path: [{ time: 0, x: 811 }], min_hold: 2 });
	});

	it('sends segments, with output only when set, for sync check', async () => {
		expect(
			await bodyFor('video', 'syncCheck', {
				syncSegments: {
					segment: [
						{ start: 0.4, end: 6.2, output: -1 },
						{ start: 8.9, end: 15.1, output: 5.8 },
					],
				},
				syncOptions: { rate: 25, lead_frames: 4 },
			}),
		).toEqual({
			segments: [
				{ start: 0.4, end: 6.2 },
				{ start: 8.9, end: 15.1, output: 5.8 },
			],
			rate: 25,
			lead_frames: 4,
		});
	});

	it('sends times as numbers for thumbnail frames', async () => {
		expect(
			await bodyFor('video', 'thumbnailFrames', {
				thumbnailFramesOptions: { count: 3, times: '1, 2.5' },
			}),
		).toEqual({ count: 3, times: [1, 2.5] });
	});
});
