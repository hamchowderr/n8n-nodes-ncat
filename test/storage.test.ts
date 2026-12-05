import type {
	IExecuteSingleFunctions,
	IN8nHttpFullResponse,
	INodePropertyOptions,
} from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { bodyFor, description } from './helpers';

const operation = description.properties.find(
	(property) =>
		property.name === 'operation' && property.displayOptions?.show?.resource?.[0] === 'storage',
);
const list = (operation?.options as INodePropertyOptions[]).find(
	(option) => option.value === 'list',
);

describe('Storage', () => {
	it('sends the folder filters, and 1,000 keys a page when returning all', async () => {
		expect(
			await bodyFor('storage', 'list', {
				returnAll: true,
				listFilters: { prefix: 'uploads/', folders: true },
			}),
		).toEqual({ prefix: 'uploads/', folders: true, max_keys: 1000 });
		expect(await bodyFor('storage', 'list', { returnAll: false, listFilters: {} })).toEqual({});
	});

	it('keeps the filters on every page and adds the next token', () => {
		const pagination = list?.routing?.operations?.pagination as {
			properties: { request: { body: string } };
		};
		expect(pagination.properties.request.body).toContain('$request.body');
		expect(pagination.properties.request.body).toContain('next_token');
	});

	it('returns one item per folder and file', async () => {
		const postReceive = list?.routing?.output?.postReceive?.[0] as (
			this: IExecuteSingleFunctions,
			items: [],
			response: IN8nHttpFullResponse,
		) => Promise<Array<{ json: unknown }>>;
		const items = await postReceive.call({} as IExecuteSingleFunctions, [], {
			statusCode: 200,
			headers: {},
			body: {
				response: { files: [{ key: 'a/b.mp4', size: 1 }], folders: ['a/c/'], next_token: null },
			},
		});
		expect(items.map((item) => item.json)).toEqual([
			{ type: 'folder', key: 'a/c/' },
			{ type: 'file', key: 'a/b.mp4', size: 1 },
		]);
	});

	it('sends sign options only when set', async () => {
		expect(
			await bodyFor('storage', 'sign', { signOptions: { expires_in: 600, download_name: '' } }),
		).toEqual({
			expires_in: 600,
		});
	});
});
