import type { INodeProperties } from 'n8n-workflow';
import { sendCollection } from '../../shared/send';

const show = { resource: ['media'], operation: ['look'] };

/** A list of strings with the blank entries left out. */
const strings = (value: unknown) =>
	(Array.isArray(value) ? value : [value])
		.map((entry) => String(entry ?? '').trim())
		.filter(Boolean);

export const lookDescription: INodeProperties[] = [
	{
		displayName: 'Media URL',
		name: 'mediaUrl',
		type: 'string',
		displayOptions: { show },
		default: '',
		placeholder: 'e.g. https://example.com/garage.mp4',
		description:
			"Link to a video or a picture to sample frames from. Give at least one of 'Media URL', 'Image URLs' or 'Texts'.",
		routing: { send: { type: 'body', property: 'media_url', value: '={{ $value || undefined }}' } },
	},
	{
		displayName: 'Options',
		name: 'lookOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Every',
				name: 'every',
				type: 'number',
				typeOptions: { minValue: 0.5, maxValue: 60, numberPrecision: 1 },
				default: 2,
				description: 'Seconds between sampled frames, 0.5 to 60. At most 40 frames are taken.',
			},
			{
				displayName: 'Find Cuts',
				name: 'cuts',
				type: 'boolean',
				default: false,
				description: "Whether to also find the video's camera cuts and dissolves, in seconds",
			},
			{
				displayName: 'Image URLs',
				name: 'image_urls',
				type: 'string',
				typeOptions: { multipleValues: true, multipleValueButtonText: 'Add Image URL' },
				default: [],
				description:
					'Links to up to 60 pictures, such as stock thumbnails, to get a vector for each',
			},
			{
				displayName: 'Sample Frames',
				name: 'frames',
				type: 'boolean',
				default: true,
				description:
					"Whether to sample frames of the media. Turn off with 'Find Cuts' on to get only the cuts.",
			},
			{
				displayName: 'Texts',
				name: 'texts',
				type: 'string',
				typeOptions: { multipleValues: true, multipleValueButtonText: 'Add Text' },
				default: [],
				description: 'Up to 200 texts to get a vector for each, such as "a coffee cup"',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [sendCollection('lookOptions', {}, { image_urls: strings, texts: strings })],
			},
		},
	},
];
