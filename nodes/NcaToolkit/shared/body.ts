import type { IDataObject, IHttpRequestOptions } from 'n8n-workflow';

/** The request's JSON body as an object, created when routing has not set one yet. */
export function bodyOf(requestOptions: IHttpRequestOptions): IDataObject {
	if (
		requestOptions.body === undefined ||
		requestOptions.body === null ||
		typeof requestOptions.body !== 'object' ||
		Array.isArray(requestOptions.body)
	) {
		requestOptions.body = {};
	}
	return requestOptions.body as IDataObject;
}
