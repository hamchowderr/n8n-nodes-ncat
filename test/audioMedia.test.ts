import { describe, expect, it } from 'vitest';
import { bodyFor, propertiesFor } from './helpers';

/** The body key each top-level field of an operation is sent as. */
function sentAs(resource: string, operation: string) {
	return Object.fromEntries(
		propertiesFor(resource, operation)
			.filter((property) => property.routing?.send?.property)
			.map((property) => [property.name, property.routing?.send?.property]),
	);
}

describe('Audio align and beats', () => {
	it('sends both links for align, and only the options given', async () => {
		expect(sentAs('audio', 'align')).toMatchObject({
			referenceUrl: 'reference_url',
			mediaUrl: 'media_url',
		});
		expect(await bodyFor('audio', 'align', { alignOptions: { max_shift: 30 } })).toEqual({
			max_shift: 30,
		});
	});

	it('sends the tempo range and bar length for beats', async () => {
		expect(sentAs('audio', 'beats')).toMatchObject({ mediaUrl: 'media_url' });
		expect(
			await bodyFor('audio', 'beats', {
				beatsOptions: { min_bpm: 80, max_bpm: 160, beats_per_bar: 3 },
			}),
		).toEqual({ min_bpm: 80, max_bpm: 160, beats_per_bar: 3 });
	});
});

describe('Media check and look', () => {
	it('sends the media link and limit for check', async () => {
		expect(sentAs('media', 'check')).toMatchObject({ mediaUrl: 'media_url' });
		expect(await bodyFor('media', 'check', { checkOptions: { max_seconds: 60 } })).toEqual({
			max_seconds: 60,
		});
	});

	it('drops blank list entries for look', async () => {
		expect(
			await bodyFor('media', 'look', {
				lookOptions: { texts: ['a garage', ' ', 'a coffee cup'], image_urls: [] },
			}),
		).toEqual({ texts: ['a garage', 'a coffee cup'] });
	});

	it('sends cuts without frames for look', async () => {
		expect(
			await bodyFor('media', 'look', { lookOptions: { cuts: true, frames: false, every: 1 } }),
		).toEqual({ cuts: true, frames: false, every: 1 });
	});

	it('shows only the optional media link on look', () => {
		const links = propertiesFor('media', 'look').filter((property) => property.name === 'mediaUrl');
		expect(links).toHaveLength(1);
		expect(links[0].required).toBeFalsy();
	});
});
