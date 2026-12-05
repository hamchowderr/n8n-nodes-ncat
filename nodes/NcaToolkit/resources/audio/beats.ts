import type { INodeProperties } from 'n8n-workflow';
import { sendCollection } from '../../shared/send';

const show = { resource: ['audio'], operation: ['beats'] };

export const beatsDescription: INodeProperties[] = [
	{
		displayName: 'Media URL',
		name: 'mediaUrl',
		type: 'string',
		required: true,
		displayOptions: { show },
		default: '',
		placeholder: 'e.g. https://example.com/background.mp3',
		description: 'Link to the song, or to a video whose sound is music',
		routing: { send: { type: 'body', property: 'media_url' } },
	},
	{
		displayName: 'Options',
		name: 'beatsOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Beats Per Bar',
				name: 'beats_per_bar',
				type: 'options',
				options: [
					{ name: '3', value: 3 },
					{ name: '4', value: 4 },
				],
				default: 4,
				description: "Beats in a bar, used for the 'downbeats' in the result",
			},
			{
				displayName: 'Max BPM',
				name: 'max_bpm',
				type: 'number',
				typeOptions: { minValue: 30, maxValue: 300 },
				default: 210,
				description:
					'Fastest tempo to look for, in beats a minute. Narrow the range when a song comes back at half or double its tempo.',
			},
			{
				displayName: 'Max Seconds',
				name: 'max_seconds',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 3600 },
				default: 600,
				description: 'Read at most this many seconds, 1 to 3600',
			},
			{
				displayName: 'Min BPM',
				name: 'min_bpm',
				type: 'number',
				typeOptions: { minValue: 30, maxValue: 300 },
				default: 50,
				description: 'Slowest tempo to look for, in beats a minute',
			},
		],
		routing: { send: { type: 'body', preSend: [sendCollection('beatsOptions')] } },
	},
];
