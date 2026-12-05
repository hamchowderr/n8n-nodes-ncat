import type { IDataObject, INodeProperties } from 'n8n-workflow';
import { ffmpegOptions } from '../../shared/ffmpegOptions';
import { sendCollection, sendList } from '../../shared/send';

const show = { resource: ['ffmpeg'], operation: ['compose'] };

export const composeDescription: INodeProperties[] = [
	{
		displayName: 'Inputs',
		name: 'inputs',
		type: 'fixedCollection',
		required: true,
		displayOptions: { show },
		default: {},
		placeholder: 'Add Input',
		description:
			'The files FFmpeg reads, in order: the first is input 0, the next input 1, and so on',
		typeOptions: { multipleValues: true },
		options: [
			{
				name: 'input',
				displayName: 'Input',
				values: [
					{
						displayName: 'File URL',
						name: 'file_url',
						type: 'string',
						default: '',
						required: true,
						placeholder: 'e.g. https://example.com/video.mp4',
						description: 'Link to the input file',
					},
					{
						displayName: 'Input Options',
						name: 'options',
						type: 'string',
						default: '',
						placeholder: 'e.g. -ss 10 -t 20',
						description:
							'Options placed before this input. Written as on the FFmpeg command line, e.g. -ss 10 -t 20. Reading or writing files on the server is refused.',
					},
				],
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendList('inputs', 'input', 'inputs', (entry: IDataObject) => {
						const item: IDataObject = { file_url: entry.file_url };
						const options = ffmpegOptions(entry.options);
						if (options.length) item.options = options;
						return item;
					}),
				],
			},
		},
	},
	{
		displayName: 'Outputs',
		name: 'outputs',
		type: 'fixedCollection',
		required: true,
		displayOptions: { show },
		default: {},
		placeholder: 'Add Output',
		description: 'One entry per file FFmpeg writes. Each output is uploaded to your storage.',
		typeOptions: { multipleValues: true },
		options: [
			{
				name: 'output',
				displayName: 'Output',
				values: [
					{
						displayName: 'Output Options',
						name: 'options',
						type: 'string',
						default: '',
						placeholder: 'e.g. -c:v libx264 -crf 23 -f mp4',
						description:
							'Options for this output file. Written as on the FFmpeg command line, e.g. -ss 10 -t 20. Reading or writing files on the server is refused.',
					},
				],
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendList('outputs', 'output', 'outputs', (entry: IDataObject) => ({
						options: ffmpegOptions(entry.options),
					})),
				],
			},
		},
	},
	{
		displayName: 'Additional Fields',
		name: 'composeFields',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Field',
		options: [
			{
				displayName: 'Filters',
				name: 'filters',
				type: 'string',
				typeOptions: { multipleValues: true },
				default: [],
				placeholder: 'e.g. [0:v]scale=1280:720[v]',
				description: 'Filters for -filter_complex, one per entry, joined with semicolons',
			},
			{
				displayName: 'Global Options',
				name: 'global_options',
				type: 'string',
				default: '',
				placeholder: 'e.g. -y',
				description:
					'Options placed before all inputs. Written as on the FFmpeg command line, e.g. -ss 10 -t 20. Reading or writing files on the server is refused.',
			},
			{
				displayName: 'Include Metadata',
				name: 'metadata',
				type: 'multiOptions',
				options: [
					{ name: 'Bitrate', value: 'bitrate' },
					{ name: 'Duration', value: 'duration' },
					{ name: 'Encoder', value: 'encoder' },
					{ name: 'File Size', value: 'filesize' },
					{ name: 'Thumbnail', value: 'thumbnail' },
				],
				default: [],
				description: 'Details to return about each output file',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection(
						'composeFields',
						{},
						{
							filters: (value) =>
								((value as string[]) ?? []).filter(Boolean).map((filter) => ({ filter })),
							global_options: (value) => ffmpegOptions(value),
							metadata: (value) =>
								((value as string[]) ?? []).length
									? Object.fromEntries((value as string[]).map((key) => [key, true]))
									: undefined,
						},
					),
				],
			},
		},
	},
];
