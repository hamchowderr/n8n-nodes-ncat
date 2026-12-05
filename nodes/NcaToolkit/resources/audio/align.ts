import type { INodeProperties } from 'n8n-workflow';
import { sendCollection } from '../../shared/send';

const show = { resource: ['audio'], operation: ['align'] };

export const alignDescription: INodeProperties[] = [
	{
		displayName: 'Reference URL',
		name: 'referenceUrl',
		type: 'string',
		required: true,
		displayOptions: { show },
		default: '',
		placeholder: 'e.g. https://example.com/camera.mp4',
		description: 'Link to the recording to line up against, such as the camera video',
		routing: { send: { type: 'body', property: 'reference_url' } },
	},
	{
		displayName: 'Media URL',
		name: 'mediaUrl',
		type: 'string',
		required: true,
		displayOptions: { show },
		default: '',
		placeholder: 'e.g. https://example.com/mic.wav',
		description:
			"Link to the recording to line up with 'Reference URL', such as a separate mic recording",
		routing: { send: { type: 'body', property: 'media_url' } },
	},
	{
		displayName: 'Options',
		name: 'alignOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Max Seconds',
				name: 'max_seconds',
				type: 'number',
				typeOptions: { minValue: 10, maxValue: 7200 },
				default: 1800,
				description: 'Read at most this many seconds of each recording, 10 to 7200',
			},
			{
				displayName: 'Max Shift',
				name: 'max_shift',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 3600 },
				default: 600,
				description:
					'The furthest apart, in seconds, the two recordings may have started, 1 to 3600',
			},
		],
		routing: { send: { type: 'body', preSend: [sendCollection('alignOptions')] } },
	},
];
