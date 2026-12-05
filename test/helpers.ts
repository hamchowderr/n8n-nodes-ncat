import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeProperties,
	INodePropertyOptions,
} from 'n8n-workflow';
import { NcaToolkit } from '../nodes/NcaToolkit/NcaToolkit.node';
import routes from '../docs/research/nca-toolkit-routes.json';

export const description = new NcaToolkit().description;

export interface Route {
	path: string;
	method: string;
	file: string;
	schema: unknown;
}

/** Each alias path the toolkit serves for the same route as the one in routes.json. */
const aliases: Record<string, string> = {
	'/v1/media/convert/mp3': '/v1/media/transform/mp3',
	'/v1/image/convert/video': '/v1/image/transform/video',
};

export function findRoute(method: string, url: string): Route | undefined {
	const path = aliases[url] ?? url;
	return (routes as Route[]).find((route) => route.path === path && route.method === method);
}

/** Every operation: resource, operation value, HTTP method and URL. */
export function operations() {
	const result: Array<{ resource: string; operation: string; method: string; url: string }> = [];
	for (const property of description.properties) {
		if (property.name !== 'operation') continue;
		const resource = (property.displayOptions?.show?.resource as string[])[0];
		for (const option of (property.options ?? []) as INodePropertyOptions[]) {
			const request = option.routing?.request;
			result.push({
				resource,
				operation: option.value as string,
				method: (request?.method as string) ?? 'GET',
				url: request?.url as string,
			});
		}
	}
	return result;
}

/** Top-level properties shown for an operation. */
export function propertiesFor(resource: string, operation: string): INodeProperties[] {
	return description.properties.filter((property) => {
		const hidden = property.displayOptions?.hide;
		if (
			hidden &&
			((hidden.resource as string[] | undefined)?.includes(resource) ||
				(hidden.operation as string[] | undefined)?.includes(operation))
		)
			return false;
		const show = property.displayOptions?.show;
		if (!show) return true;
		const resources = show.resource as string[] | undefined;
		const ops = show.operation as string[] | undefined;
		return (!resources || resources.includes(resource)) && (!ops || ops.includes(operation));
	});
}

/** Runs every preSend of the operation's properties with the given parameters; returns the body. */
export async function bodyFor(
	resource: string,
	operation: string,
	parameters: IDataObject,
): Promise<IDataObject> {
	const getNodeParameter = (name: string, fallback?: unknown) =>
		name in parameters ? parameters[name] : fallback;
	const partial: Partial<IExecuteSingleFunctions> = {
		getNode: () => ({
			id: 'node-1',
			name: 'NCA Toolkit',
			type: 'n8n-nodes-ncat.ncaToolkit',
			typeVersion: 1,
			position: [0, 0],
			parameters: {},
		}),
		getItemIndex: () => 0,
		getNodeParameter: getNodeParameter as IExecuteSingleFunctions['getNodeParameter'],
	};
	const ctx = partial as IExecuteSingleFunctions;
	let options: IHttpRequestOptions = { url: '', body: {} };
	for (const property of propertiesFor(resource, operation)) {
		if (!(property.name in parameters)) continue;
		for (const preSend of property.routing?.send?.preSend ?? []) {
			options = await preSend.call(ctx, options);
		}
	}
	return options.body as IDataObject;
}
