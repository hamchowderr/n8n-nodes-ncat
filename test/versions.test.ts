import { describe, expect, it } from 'vitest';
import { NodeHelpers, type INode, type INodeParameters } from 'n8n-workflow';
import { bodyFor, description } from './helpers';

/** The parameters n8n keeps for a node of the given version, as the editor and runtime do. */
function resolve(typeVersion: number, values: INodeParameters): INodeParameters {
	return NodeHelpers.getNodeParameters(
		description.properties,
		values,
		false,
		false,
		{ typeVersion },
		description,
	) as INodeParameters;
}

function issues(typeVersion: number, values: INodeParameters) {
	const parameters = NodeHelpers.getNodeParameters(
		description.properties,
		values,
		true,
		false,
		{ typeVersion },
		description,
	) as INodeParameters;
	const node: INode = {
		id: 'node-1',
		name: 'NCA Toolkit',
		type: 'n8n-nodes-ncat.ncaToolkit',
		typeVersion,
		position: [0, 0],
		parameters,
	};
	return NodeHelpers.getNodeParametersIssues(description.properties, node, description);
}

describe('Version 1.2 collections', () => {
	it('keeps the top-level fields of saved version 1.1 workflows', () => {
		const saved = {
			resource: 'media',
			operation: 'convertMp3',
			mediaUrl: 'https://example.com/a.mp4',
			bitrate: '192k',
			webhookUrl: 'https://example.com/hook',
			customJobId: 'job-1',
		};
		const kept = resolve(1.1, saved);
		expect(kept.bitrate).toBe('192k');
		expect(kept.webhookUrl).toBe('https://example.com/hook');
		expect(kept.customJobId).toBe('job-1');
		expect(kept.jobOptions).toBeUndefined();
		expect(kept.convertMp3Options).toBeUndefined();
	});

	it('shows the fields as collection options in version 1.2', () => {
		const kept = resolve(1.2, {
			resource: 'media',
			operation: 'convertMp3',
			mediaUrl: 'https://example.com/a.mp4',
			bitrate: '192k',
			webhookUrl: 'https://example.com/hook',
			convertMp3Options: { bitrate: '256k' },
			jobOptions: { customJobId: 'job-2' },
		});
		expect(kept.bitrate).toBeUndefined();
		expect(kept.webhookUrl).toBeUndefined();
		expect(kept.convertMp3Options).toEqual({ bitrate: '256k' });
		expect(kept.jobOptions).toEqual({ customJobId: 'job-2' });
	});

	it('has no top-level optional field left that n8n asked to move', () => {
		const moved = [
			'webhookUrl',
			'customJobId',
			'language',
			'responseType',
			'bitrate',
			'sampleRate',
			'captions',
			'second',
			'maskUrl',
			'follow',
			'filename',
			'public',
			'sinceSeconds',
			'timeout',
			'contentType',
		];
		for (const property of description.properties) {
			if (!moved.includes(property.name)) continue;
			expect(property.displayOptions?.show?.['@version'], property.name).toEqual([1, 1.1]);
		}
	});
});

describe('Create Thumbnail words', () => {
	const base = {
		resource: 'image',
		operation: 'thumbnail',
		thumbnailSource: 'video',
		videoUrl: 'https://example.com/a.mp4',
		platforms: ['youtube'],
	};

	it('are required in version 1.2 for every layout but Clean Cover', () => {
		const missing = issues(1.2, { ...base, thumbnailLayout: 'headline_bar' });
		expect(missing?.parameters?.words).toBeDefined();
		expect(
			issues(1.2, { ...base, thumbnailLayout: 'clean_cover' })?.parameters?.words,
		).toBeUndefined();
		const given = issues(1.2, { ...base, thumbnailLayout: 'big_face', words: 'Five wins' });
		expect(given?.parameters?.words).toBeUndefined();
	});

	it('are kept for Clean Cover in version 1.2', () => {
		const kept = resolve(1.2, { ...base, thumbnailLayout: 'clean_cover', words: 'Cover words' });
		expect(kept.words).toBe('Cover words');
	});

	it('stay optional in version 1.1', () => {
		expect(
			issues(1.1, { ...base, thumbnailLayout: 'headline_bar' })?.parameters?.words,
		).toBeUndefined();
	});
});

describe('Version 1.2 collection bodies', () => {
	it('sends job options under the toolkit keys', async () => {
		const body = await bodyFor('media', 'convertMp3', {
			jobOptions: { webhookUrl: 'https://example.com/hook', customJobId: 'job-3' },
		});
		expect(body).toEqual({ webhook_url: 'https://example.com/hook', id: 'job-3' });
	});

	it('sends options only when added, and a zero sample rate as not set', async () => {
		expect(await bodyFor('media', 'convertMp3', { convertMp3Options: {} })).toEqual({});
		const body = await bodyFor('media', 'convertMp3', {
			convertMp3Options: { bitrate: '256k', sampleRate: 0 },
		});
		expect(body).toEqual({ bitrate: '256k' });
	});

	it('maps renamed keys', async () => {
		expect(
			await bodyFor('status', 'jobsStatus', { jobsStatusOptions: { sinceSeconds: 60 } }),
		).toEqual({
			since_seconds: 60,
		});
		expect(
			await bodyFor('storage', 'uploadStart', { uploadStartOptions: { contentType: 'video/mp4' } }),
		).toMatchObject({ content_type: 'video/mp4' });
	});
});
