import { describe, expect, it } from 'vitest';
import { bodyFor, propertiesFor } from './helpers';

describe('Video motion', () => {
	it('builds pieces from the fields and resolves the sound choice', async () => {
		const body = await bodyFor('video', 'motion', {
			piecesInput: 'fields',
			motionPieces: {
				piece: [
					{
						type: 'lower_third',
						start: 1,
						title: 'Jane',
						subtitle: 'Founder',
						duration: 0,
						sound: '',
						design: 'box',
					},
					{
						type: 'checklist',
						start: 4,
						title: 'Steps',
						items: 'One\nTwo',
						sound: 'none',
						layer: 'front',
					},
					{
						type: 'wall',
						start: 8,
						images: 'https://e.com/a.jpg, https://e.com/b.jpg',
						sound: 'ding',
						duration: 3,
					},
				],
			},
		});
		expect(body.pieces).toEqual([
			{ type: 'lower_third', start: 1, title: 'Jane', subtitle: 'Founder', design: 'box' },
			{
				type: 'checklist',
				start: 4,
				title: 'Steps',
				items: ['One', 'Two'],
				sound: null,
				layer: 'front',
			},
			{
				type: 'wall',
				start: 8,
				images: ['https://e.com/a.jpg', 'https://e.com/b.jpg'],
				sound: 'ding',
				duration: 3,
			},
		]);
	});

	it('takes the pieces as JSON', async () => {
		const body = await bodyFor('video', 'motion', {
			piecesInput: 'json',
			piecesJson: '[{"type":"keyword","start":0,"title":"Wow","x":50}]',
		});
		expect(body.pieces).toEqual([{ type: 'keyword', start: 0, title: 'Wow', x: 50 }]);
	});

	it('sends a built-in sound or your own, and volume only when changed', async () => {
		const body = await bodyFor('video', 'motion', {
			motionSounds: {
				sound: [
					{ at: 1, sound: 'riser', sound_url: '', volume: 1, duration: 0 },
					{ at: 2, sound: 'whoosh', sound_url: 'https://e.com/logo.wav', volume: 0.5, duration: 2 },
				],
			},
		});
		expect(body.sounds).toEqual([
			{ at: 1, sound: 'riser' },
			{ at: 2, sound_url: 'https://e.com/logo.wav', volume: 0.5, duration: 2 },
		]);
	});

	it('nests the style and parses the JSON options', async () => {
		const body = await bodyFor('video', 'motion', {
			motionStyle: { look: 'neon', accent: '#ff2a6d' },
			motionOptions: { zooms: '[{"start":1,"duration":1.5}]', piece_sounds: false, outlines: '' },
		});
		expect(body).toEqual({
			style: { look: 'neon', accent: '#ff2a6d' },
			zooms: [{ start: 1, duration: 1.5 }],
			piece_sounds: false,
		});
	});

	it('shows no video link, webhook or job ID on the catalog', () => {
		const names = propertiesFor('video', 'motionCatalog').map((property) => property.name);
		expect(names).not.toContain('videoUrl');
		expect(names).not.toContain('webhookUrl');
		expect(names).not.toContain('customJobId');
	});
});
