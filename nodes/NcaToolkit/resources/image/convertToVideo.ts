import type { INodeProperties } from 'n8n-workflow';
import { sendCollection } from '../../shared/send';

const show = { resource: ['image'], operation: ['convertToVideo'] };

export const convertToVideoDescription: INodeProperties[] = [
	{
		displayName: 'Image URL',
		name: 'imageUrl',
		type: 'string',
		required: true,
		displayOptions: { show },
		default: '',
		placeholder: 'e.g. https://example.com/photo.jpg',
		description: 'Link to the image',
		routing: { send: { type: 'body', property: 'image_url' } },
	},
	{
		displayName: 'Options',
		name: 'imageVideoOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Frame Rate',
				name: 'frame_rate',
				type: 'number',
				typeOptions: { minValue: 15, maxValue: 60 },
				default: 30,
				description: 'Frames per second, 15 to 60',
			},
			{
				displayName: 'Length',
				name: 'length',
				type: 'number',
				typeOptions: { minValue: 0.1, maxValue: 400, numberPrecision: 1 },
				default: 5,
				description: 'Length of the video in seconds',
			},
			{
				displayName: 'Zoom Speed',
				name: 'zoom_speed',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 100 },
				default: 3,
				description: 'How fast the image zooms in, 0 (none) to 100',
			},
		],
		routing: { send: { type: 'body', preSend: [sendCollection('imageVideoOptions')] } },
	},
];
