import { describe, expect, it } from 'vitest';
import { NcaToolkitApi } from '../credentials/NcaToolkitApi.credentials';

const credential = new NcaToolkitApi();

describe('NcaToolkitApi', () => {
	it('tests against the authenticate route', () => {
		expect(credential.test.request).toMatchObject({
			method: 'GET',
			url: '/v1/toolkit/authenticate',
		});
	});

	it('marks only the API key as secret', () => {
		const secret = credential.properties
			.filter((property) => property.typeOptions?.password)
			.map((property) => property.name);
		expect(secret).toEqual(['apiKey']);
	});

	it('sends the key in the X-API-Key header', () => {
		expect(credential.authenticate).toMatchObject({
			type: 'generic',
			properties: { headers: { 'x-api-key': '={{$credentials.apiKey}}' } },
		});
	});
});
