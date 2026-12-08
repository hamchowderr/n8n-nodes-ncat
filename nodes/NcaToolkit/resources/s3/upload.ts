import type { IDataObject, INodeProperties } from 'n8n-workflow';
import { bodyOf } from '../../shared/body';
import { moveToOptions } from '../../shared/versions';

const showForUpload = {
	operation: ['upload'],
	resource: ['s3'],
};

const fields: INodeProperties[] = [
	{
		displayName: 'File URL',
		name: 'fileUrl',
		type: 'string',
		displayOptions: {
			show: showForUpload,
		},
		default: '',
		required: true,
		placeholder: 'https://example.com/path/to/file.mp4',
		description: 'The URL of the file to upload to S3',
		routing: {
			send: {
				type: 'body',
				property: 'file_url',
			},
		},
	},
	{
		displayName: 'Filename',
		name: 'filename',
		type: 'string',
		displayOptions: {
			show: showForUpload,
		},
		default: '',
		placeholder: 'custom-name.mp4',
		description:
			'Custom filename to use for the uploaded file. If not provided, the original filename will be used.',
		routing: {
			send: {
				type: 'body',
				property: 'filename',
				value: '={{$value || undefined}}',
			},
		},
	},
	{
		displayName: 'Public',
		name: 'public',
		type: 'boolean',
		displayOptions: {
			show: showForUpload,
		},
		default: false,
		description: 'Whether to make the file publicly accessible. Defaults to false.',
		routing: {
			send: {
				type: 'body',
				property: 'public',
			},
		},
	},
	{
		displayName: 'Download Headers',
		name: 'downloadHeaders',
		type: 'fixedCollection',
		displayOptions: {
			show: showForUpload,
		},
		default: {},
		placeholder: 'Add Header',
		description:
			'Headers the toolkit sends when it downloads the file, for example to sign in to a private source',
		typeOptions: {
			multipleValues: true,
		},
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
				preSend: [
					async function (this, requestOptions) {
						const data = this.getNodeParameter('downloadHeaders', {}) as {
							headers?: Array<{ name: string; value: string }>;
						};
						const headers: IDataObject = {};
						for (const header of data.headers ?? []) {
							if (header.name) headers[header.name] = header.value;
						}
						if (Object.keys(headers).length) bodyOf(requestOptions).download_headers = headers;
						return requestOptions;
					},
				],
			},
		},
	},
];

export const uploadDescription: INodeProperties[] = moveToOptions(
	fields,
	['filename', 'public'],
	's3UploadOptions',
	showForUpload,
	{
		filename: 'filename',
		public: 'public',
	},
);
