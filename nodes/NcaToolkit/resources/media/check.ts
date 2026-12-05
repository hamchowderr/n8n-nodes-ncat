import type { INodeProperties } from 'n8n-workflow';
import { sendCollection } from '../../shared/send';

const show = { resource: ['media'], operation: ['check'] };

export const checkDescription: INodeProperties[] = [
	{
		displayName: 'Options',
		name: 'checkOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Max Seconds',
				name: 'max_seconds',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 7200 },
				default: 1200,
				description: 'Read at most this many seconds of the file, 1 to 7200',
			},
		],
		routing: { send: { type: 'body', preSend: [sendCollection('checkOptions')] } },
	},
];
