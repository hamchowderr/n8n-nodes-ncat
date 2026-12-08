import type { INodeProperties } from 'n8n-workflow';
import { sendNameValues } from '../../shared/send';
import { moveToOptions } from '../../shared/versions';

const show = { resource: ['gcp'], operation: ['upload'] };

const fields: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: { resource: ['gcp'] },
		},
		options: [
			{
				name: 'Upload',
				value: 'upload',
				action: 'Upload a file to google cloud storage',
				description: "Stream a file from a link into the toolkit's Google Cloud Storage bucket",
				routing: {
					request: {
						method: 'POST',
						url: '/v1/gcp/upload',
					},
				},
			},
		],
		default: 'upload',
	},
	{
		displayName: 'File URL',
		name: 'fileUrl',
		type: 'string',
		required: true,
		displayOptions: { show },
		default: '',
		placeholder: 'e.g. https://example.com/video.mp4',
		description: 'Link to the file to upload',
		routing: { send: { type: 'body', property: 'file_url' } },
	},
	{
		displayName: 'Filename',
		name: 'filename',
		type: 'string',
		displayOptions: { show },
		default: '',
		placeholder: 'e.g. videos/intro.mp4',
		description: "Name in the bucket. Empty keeps the file's own name.",
		routing: { send: { type: 'body', property: 'filename', value: '={{$value || undefined}}' } },
	},
	{
		displayName: 'Public',
		name: 'public',
		type: 'boolean',
		displayOptions: { show },
		default: false,
		description: 'Whether anyone with the link can open the uploaded file',
		routing: { send: { type: 'body', property: 'public' } },
	},
	{
		displayName: 'Download Headers',
		name: 'downloadHeaders',
		type: 'fixedCollection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Header',
		description:
			'Headers the toolkit sends when it downloads the file, for example to sign in to a private source',
		typeOptions: { multipleValues: true },
		options: [
			{
				name: 'headers',
				displayName: 'Headers',
				values: [
					{
						displayName: 'Name',
						name: 'name',
						type: 'string',
						default: '',
						placeholder: 'e.g. Authorization',
					},
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						typeOptions: { password: true },
						default: '',
					},
				],
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [sendNameValues('downloadHeaders', 'headers', 'download_headers')],
			},
		},
	},
];

export const gcpDescription: INodeProperties[] = moveToOptions(
	fields,
	['filename', 'public'],
	'gcpUploadOptions',
	show,
	{
		filename: 'filename',
		public: 'public',
	},
);
