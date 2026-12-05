import { describe, expect, it } from 'vitest';
import { bodyFor } from './helpers';

describe('Image carousel', () => {
	it('builds slides from the fields, one list item per line, empty fields left out', async () => {
		const body = await bodyFor('image', 'carousel', {
			slidesInput: 'fields',
			slides: {
				slide: [
					{ kind: 'hook', title: 'Five tips', body: '', kicker: 'Read on', items: '', image: '' },
					{ kind: 'list', title: 'The list', items: 'One\n\n Two \nThree' },
				],
			},
		});
		expect(body.slides).toEqual([
			{ kind: 'hook', title: 'Five tips', kicker: 'Read on' },
			{ kind: 'list', title: 'The list', items: ['One', 'Two', 'Three'] },
		]);
	});

	it('takes the slides as JSON', async () => {
		const body = await bodyFor('image', 'carousel', {
			slidesInput: 'json',
			slidesJson: '[{"kind":"quote","title":"Ship it","who":"Me"}]',
		});
		expect(body.slides).toEqual([{ kind: 'quote', title: 'Ship it', who: 'Me' }]);
	});

	it('nests the brand and the show switches', async () => {
		const body = await bodyFor('image', 'carousel', {
			slidesInput: 'json',
			slidesJson: '[{"kind":"hook"}]',
			carouselBrand: { primary: '#112233', handle: '@me', logo: '' },
			carouselOptions: { swipe: false, formats: ['png', 'zip'] },
		});
		expect(body).toEqual({
			slides: [{ kind: 'hook' }],
			brand: { primary: '#112233', handle: '@me' },
			show: { swipe: false },
			formats: ['png', 'zip'],
		});
	});
});

describe('Image thumbnail', () => {
	it('nests text style and point, and parses times and the face box', async () => {
		const body = await bodyFor('image', 'thumbnail', {
			thumbnailBrand: { primary: '#ff0000', logo_url: 'https://example.com/logo.png' },
			thumbnailOptions: {
				all_caps: false,
				weight: 900,
				point_x: 0.3,
				point_y: 0.7,
				times: '12.5, 40',
				face: '{"x":0.4,"y":0.2,"width":0.2,"height":0.3}',
				versions: 2,
			},
		});
		expect(body).toEqual({
			brand: { primary: '#ff0000', logo_url: 'https://example.com/logo.png' },
			text_style: { all_caps: false, weight: 900 },
			point: { x: 0.3, y: 0.7 },
			times: [12.5, 40],
			face: { x: 0.4, y: 0.2, width: 0.2, height: 0.3 },
			versions: 2,
		});
	});
});
