import { describe, expect, it } from 'vitest';
import { bodyFor } from './helpers';

describe('fork changes to existing operations', () => {
	it('sends Words Per Line as words_per_line (0.1.8 sent an unknown key)', async () => {
		const body = await bodyFor('media', 'transcribe', { outputOptions: { max_words_per_line: 4 } });
		expect(body).toEqual({ words_per_line: 4 });
	});

	it('leaves empty Replace and Exclude Time Ranges out of a caption request', async () => {
		const body = await bodyFor('video', 'caption', { replace: {}, excludeTimeRanges: {} });
		expect(body).toEqual({});
	});

	it('joins videos as they are when no transition is set', async () => {
		const body = await bodyFor('video', 'concatenate', {
			videoUrls: { videos: [{ video_url: 'https://example.com/1.mp4', transition_type: '' }] },
			transition: {},
		});
		expect(body).toEqual({ video_urls: [{ video_url: 'https://example.com/1.mp4' }] });
	});

	it('sends a transition for all joins and one per video', async () => {
		const body = await bodyFor('video', 'concatenate', {
			videoUrls: {
				videos: [
					{
						video_url: 'https://example.com/1.mp4',
						transition_type: 'dip',
						transition_duration: 0.8,
						transition_color: '#1F3A2E',
					},
					{
						video_url: 'https://example.com/2.mp4',
						transition_type: 'whip',
						transition_color: '#FFFFFF',
					},
				],
			},
			transition: { duration: 0.5 },
		});
		expect(body).toEqual({
			video_urls: [
				{
					video_url: 'https://example.com/1.mp4',
					transition: { type: 'dip', duration: 0.8, color: '#1F3A2E' },
				},
				{ video_url: 'https://example.com/2.mp4', transition: { type: 'whip' } },
			],
			transition: { type: 'crossfade', duration: 0.5 },
		});
	});

	it('turns Download Headers into an object', async () => {
		const body = await bodyFor('s3', 'upload', {
			downloadHeaders: { headers: [{ name: 'Authorization', value: 'Bearer test-key-000' }] },
		});
		expect(body).toEqual({ download_headers: { Authorization: 'Bearer test-key-000' } });
	});
});
