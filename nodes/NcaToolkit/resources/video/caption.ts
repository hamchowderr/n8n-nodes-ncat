import type { INodeProperties } from 'n8n-workflow';
import { captionStyleProperties } from '../../shared/captionStyle';

const showForCaption = {
	operation: ['caption'],
	resource: ['video'],
};

export const captionDescription: INodeProperties[] = [
	{
		displayName: 'Captions',
		name: 'captions',
		type: 'string',
		displayOptions: {
			show: showForCaption,
		},
		default: '',
		placeholder: 'Raw text, SRT URL, or ASS URL',
		description:
			'Raw caption text, URL to SRT file, URL to ASS file, or leave empty for auto-transcription',
		routing: {
			send: {
				type: 'body',
				property: 'captions',
				value: '={{$value || undefined}}',
			},
		},
	},
	{
		displayName: 'Language',
		name: 'language',
		type: 'string',
		displayOptions: {
			show: showForCaption,
		},
		default: 'auto',
		placeholder: 'auto',
		description: 'Language code for captions (e.g., en, fr). Defaults to auto.',
		routing: {
			send: {
				type: 'body',
				property: 'language',
			},
		},
	},
	...captionStyleProperties(showForCaption),
];
