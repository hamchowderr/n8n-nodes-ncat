import type { INodeProperties } from 'n8n-workflow';
import { moveToOptions, unlessZero } from '../../shared/versions';

const showForConvertMp3 = {
	operation: ['convertMp3'],
	resource: ['media'],
};

const fields: INodeProperties[] = [
	{
		displayName: 'Bitrate',
		name: 'bitrate',
		type: 'string',
		displayOptions: {
			show: showForConvertMp3,
		},
		default: '128k',
		placeholder: '192k',
		description: 'Audio bitrate for the MP3 file (e.g., 128k, 192k, 320k)',
		routing: {
			send: {
				type: 'body',
				property: 'bitrate',
			},
		},
	},
	{
		displayName: 'Sample Rate',
		name: 'sampleRate',
		type: 'number',
		displayOptions: {
			show: showForConvertMp3,
		},
		default: 0,
		placeholder: 'e.g. 44100',
		description: 'Sample rate of the MP3 in Hz. 0 keeps the source rate.',
		routing: {
			send: {
				type: 'body',
				property: 'sample_rate',
				value: '={{$value || undefined}}',
			},
		},
	},
];

export const convertMp3Description: INodeProperties[] = moveToOptions(
	fields,
	['bitrate', 'sampleRate'],
	'convertMp3Options',
	showForConvertMp3,
	{ bitrate: 'bitrate', sampleRate: 'sample_rate' },
	{ sampleRate: unlessZero },
);
