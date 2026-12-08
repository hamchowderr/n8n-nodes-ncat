import type { IExecuteSingleFunctions, INodeExecutionData } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { simplifyOutput } from '../nodes/NcaToolkit/shared/output';
import { description } from './helpers';

const context = (simplify: boolean) =>
	({
		getNodeParameter: () => simplify,
	}) as Partial<IExecuteSingleFunctions> as IExecuteSingleFunctions;

const envelope = (response: unknown): INodeExecutionData => ({
	json: { code: 200, job_id: 'j1', message: 'success', response } as INodeExecutionData['json'],
});

describe('Simplify', () => {
	it('returns the result object, or wraps a plain result', async () => {
		const items = await simplifyOutput.call(context(true), [
			envelope({ file_url: 'https://e.com/a.mp4' }),
			envelope('https://e.com/b.mp4'),
			envelope([1, 2]),
		]);
		expect(items.map((item) => item.json)).toEqual([
			{ file_url: 'https://e.com/a.mp4' },
			{ response: 'https://e.com/b.mp4' },
			{ response: [1, 2] },
		]);
	});

	it('leaves items without an envelope, and everything when off', async () => {
		const accepted = { json: { code: 202, job_id: 'j1', message: 'processing' } };
		const file = { json: { type: 'file', key: 'a.mp4' } };
		expect(await simplifyOutput.call(context(true), [accepted, file])).toEqual([accepted, file]);
		const full = envelope({ a: 1 });
		expect(await simplifyOutput.call(context(false), [full])).toEqual([full]);
	});

	it('is on from version 1.1 and off in version 1', () => {
		const fields = description.properties.filter((property) => property.name === 'simplify');
		expect(
			fields.map((field) => [field.displayOptions?.show?.['@version'], field.default]),
		).toEqual([
			[[1], false],
			[[{ _cnd: { gte: 1.1 } }], true],
		]);
		expect(description.version).toEqual([1, 1.1, 1.2]);
		expect(description.defaultVersion).toBe(1.2);
	});
});
