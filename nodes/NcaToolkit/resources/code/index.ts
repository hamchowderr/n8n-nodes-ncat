import type { INodeProperties } from 'n8n-workflow';
import { moveToOptions } from '../../shared/versions';

const show = { resource: ['code'], operation: ['executePython'] };

const fields: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: { resource: ['code'] },
		},
		options: [
			{
				name: 'Execute Python',
				value: 'executePython',
				action: 'Execute python code',
				description: 'Run Python code on the toolkit server and return what it prints and returns',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/code/execute/python',
					},
				},
			},
		],
		default: 'executePython',
	},
	{
		displayName: 'Python Code',
		name: 'pythonCode',
		type: 'string',
		required: true,
		displayOptions: { show },
		typeOptions: { rows: 10 },
		default: '',
		placeholder: 'e.g. print("Hello")',
		description: 'The code to run. Output printed to stdout comes back in the response.',
		routing: {
			send: {
				type: 'body',
				property: 'code',
			},
		},
	},
	{
		displayName: 'Timeout',
		name: 'timeout',
		type: 'number',
		displayOptions: { show },
		typeOptions: { minValue: 1, maxValue: 300 },
		default: 30,
		description: 'Seconds the code may run before it is stopped, 1 to 300',
		routing: {
			send: {
				type: 'body',
				property: 'timeout',
			},
		},
	},
];

export const codeDescription: INodeProperties[] = moveToOptions(
	fields,
	['timeout'],
	'pythonOptions',
	show,
	{ timeout: 'timeout' },
);
