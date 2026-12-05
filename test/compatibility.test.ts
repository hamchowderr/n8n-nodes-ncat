import type { INodeProperties } from 'n8n-workflow';
import { describe, expect, it } from 'vitest';
import { NcaToolkitApi } from '../credentials/NcaToolkitApi.credentials';
import v018 from './fixtures/v0.1.8.json';
import { description } from './helpers';

interface Snapshot {
	path: string;
	type: string;
	resource: string[] | null;
	operation: string[] | null;
	values?: string[];
	default?: unknown;
}

/** Every parameter of the current node, keyed by its path and where it shows. */
function current(): Snapshot[] {
	const out: Snapshot[] = [];
	const walk = (properties: INodeProperties[], prefix: string) => {
		for (const property of properties) {
			const show = property.displayOptions?.show ?? {};
			out.push({
				path: prefix + property.name,
				type: property.type,
				resource: (show.resource as string[]) ?? null,
				operation: (show.operation as string[]) ?? null,
				values:
					property.type === 'options' && Array.isArray(property.options)
						? property.options.map((option) => (option as { value: string }).value)
						: undefined,
				default: typeof property.default === 'object' ? undefined : property.default,
			});
			if (
				Array.isArray(property.options) &&
				property.type !== 'options' &&
				property.type !== 'multiOptions'
			) {
				for (const option of property.options as Array<
					INodeProperties & { values?: INodeProperties[] }
				>) {
					if (option.values) walk(option.values, `${prefix}${property.name}.${option.name}.`);
					else if (option.type) walk([option], `${prefix}${property.name}.`);
				}
			}
		}
	};
	walk(description.properties, '');
	return out;
}

const now = current();
const old = (v018 as { parameters: Snapshot[] }).parameters;

describe('0.1.8 compatibility', () => {
	it('keeps the node and credential names', () => {
		expect(description.name).toBe(v018.name);
		expect(description.credentials?.map((c) => c.name)).toEqual(v018.credentials);
		expect(new NcaToolkitApi().name).toBe('ncaToolkitApi');
		expect(new NcaToolkitApi().properties.map((p) => p.name)).toEqual(
			expect.arrayContaining(['apiKey', 'baseUrl']),
		);
	});

	it.each(old)('keeps $path ($type)', (parameter) => {
		const matches = now.filter((p) => p.path === parameter.path && p.type === parameter.type);
		expect(matches.length, parameter.path).toBeGreaterThan(0);
		// Each resource/operation the old parameter showed for still shows it.
		for (const resource of parameter.resource ?? [null]) {
			for (const operation of parameter.operation ?? [null]) {
				const shown = matches.some(
					(p) =>
						(resource === null || !p.resource || p.resource.includes(resource)) &&
						(operation === null || !p.operation || p.operation.includes(operation)),
				);
				expect(shown, `${parameter.path} for ${resource}/${operation}`).toBe(true);
			}
		}
		// Option values only grow, and defaults never change.
		for (const value of parameter.values ?? []) {
			expect(
				matches.some((p) => p.values?.includes(value)),
				`${parameter.path} = ${value}`,
			).toBe(true);
		}
		if (parameter.default !== undefined) {
			expect(
				matches.some((p) => p.default === parameter.default),
				`${parameter.path} default`,
			).toBe(true);
		}
	});
});
