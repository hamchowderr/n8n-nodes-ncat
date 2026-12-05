import { describe, expect, it } from 'vitest';
import { findRoute, operations, propertiesFor } from './helpers';

const ops = operations();

describe('operations', () => {
	it.each(ops)('$resource › $operation calls a route the fork serves', ({ method, url }) => {
		expect(url).toMatch(/^\/v1\//);
		expect(findRoute(method, url), `${method} ${url}`).toBeDefined();
	});

	it.each(ops)(
		'$resource › $operation sends only keys a strict route schema lists',
		({ resource, operation, method, url }) => {
			const route = findRoute(method, url);
			const schema = route?.schema as {
				properties?: Record<string, unknown>;
				additionalProperties?: boolean;
			} | null;
			// Only a schema with additionalProperties: false refuses unknown keys.
			if (!schema || typeof schema !== 'object' || !schema.properties) return;
			if (schema.additionalProperties !== false) return;
			const allowed = Object.keys(schema.properties);
			for (const property of propertiesFor(resource, operation)) {
				const key = property.routing?.send?.property;
				if (typeof key === 'string' && !key.includes('.')) {
					expect(allowed, `${property.name} → ${key}`).toContain(key);
				}
			}
		},
	);
});
