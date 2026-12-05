import type { IDataObject, IExecuteSingleFunctions, IHttpRequestOptions } from 'n8n-workflow';
import { bodyOf } from './body';

type PreSend = (
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
) => Promise<IHttpRequestOptions>;

/** Whether a value counts as left empty: not sent to the toolkit. */
export function isEmpty(value: unknown): boolean {
	return (
		value === undefined ||
		value === null ||
		value === '' ||
		(Array.isArray(value) && value.length === 0) ||
		(typeof value === 'object' &&
			!Array.isArray(value) &&
			Object.keys(value as object).length === 0)
	);
}

/** Sets body[a][b] for the path 'a.b', creating the objects on the way. */
export function setPath(body: IDataObject, path: string, value: unknown) {
	const keys = path.split('.');
	let target = body;
	for (const key of keys.slice(0, -1)) {
		if (typeof target[key] !== 'object' || target[key] === null) target[key] = {};
		target = target[key] as IDataObject;
	}
	target[keys[keys.length - 1]] = value as IDataObject[keyof IDataObject];
}

/**
 * A preSend that copies a collection parameter into the body. Each option goes to
 * the body key named in `keys` (a dotted path for nested objects), or to its own
 * name. Empty options are left out. `convert` can reshape a value first.
 */
export function sendCollection(
	parameter: string,
	keys: Record<string, string> = {},
	convert: Record<string, (value: unknown) => unknown> = {},
): PreSend {
	return async function (this: IExecuteSingleFunctions, requestOptions: IHttpRequestOptions) {
		const values = this.getNodeParameter(parameter, {}) as IDataObject;
		const body = bodyOf(requestOptions);
		for (const [name, raw] of Object.entries(values)) {
			const value = convert[name] ? convert[name](raw) : raw;
			if (isEmpty(value)) continue;
			setPath(body, keys[name] ?? name, value);
		}
		return requestOptions;
	};
}

/**
 * A preSend that turns a multi-value fixedCollection into an array at `key`.
 * `item` builds each array entry; an entry it returns as undefined is skipped.
 */
export function sendList(
	parameter: string,
	group: string,
	key: string,
	item: (entry: IDataObject) => unknown,
): PreSend {
	return async function (this: IExecuteSingleFunctions, requestOptions: IHttpRequestOptions) {
		const values = this.getNodeParameter(parameter, {}) as IDataObject;
		const entries = (values[group] as IDataObject[] | undefined) ?? [];
		const list = entries.map(item).filter((entry) => entry !== undefined);
		if (list.length) setPath(bodyOf(requestOptions), key, list);
		return requestOptions;
	};
}

/** A preSend that turns a Name/Value fixedCollection into an object at `key`. */
export function sendNameValues(parameter: string, group: string, key: string): PreSend {
	return async function (this: IExecuteSingleFunctions, requestOptions: IHttpRequestOptions) {
		const values = this.getNodeParameter(parameter, {}) as IDataObject;
		const result: IDataObject = {};
		for (const entry of (values[group] as IDataObject[] | undefined) ?? []) {
			if (entry.name) result[entry.name as string] = entry.value;
		}
		if (Object.keys(result).length) setPath(bodyOf(requestOptions), key, result);
		return requestOptions;
	};
}

/** Comma-separated text as a list of trimmed, non-empty strings. */
export function commaList(value: unknown): string[] {
	if (Array.isArray(value)) return value.map(String);
	return String(value ?? '')
		.split(',')
		.map((part) => part.trim())
		.filter(Boolean);
}

/** A JSON parameter that may arrive as text or as an already-parsed value. */
export function parseJson(value: unknown): unknown {
	if (typeof value !== 'string') return value;
	if (value.trim() === '') return undefined;
	return JSON.parse(value);
}
