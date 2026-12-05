import type {
	IDataObject,
	IExecuteSingleFunctions,
	INodeExecutionData,
	INodeProperties,
} from 'n8n-workflow';

/**
 * postReceive: with 'Simplify' on, an item holding the toolkit's envelope
 * ({ code, job_id, response, ... }) becomes its `response`. A result that is not an
 * object is returned as { response }. Items without an envelope (an accepted webhook job,
 * a catalog, storage files) are left as they are.
 */
export async function simplifyOutput(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
	if (!this.getNodeParameter('simplify', false)) return items;
	return items.map((item) => {
		const json = item.json;
		if (!('response' in json) || !('job_id' in json)) return item;
		const result = json.response;
		const simplified =
			result !== null && typeof result === 'object' && !Array.isArray(result)
				? (result as IDataObject)
				: { response: result as IDataObject[keyof IDataObject] };
		return { ...item, json: simplified };
	});
}

const simplify: INodeProperties = {
	displayName: 'Simplify',
	name: 'simplify',
	type: 'boolean',
	default: true,
	description:
		"Whether to return only the toolkit's result instead of the full response with job details",
	routing: { output: { postReceive: [simplifyOutput] } },
};

/** On by default from version 1.1; off in version 1, so 0.1.8 workflows keep their output. */
export const simplifyFields: INodeProperties[] = [
	{ ...simplify, default: false, displayOptions: { show: { '@version': [1] } } },
	{
		...simplify,
		default: true,
		displayOptions: { show: { '@version': [{ _cnd: { gte: 1.1 } }] } },
	},
];
