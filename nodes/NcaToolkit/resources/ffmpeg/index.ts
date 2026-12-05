import type { INodeProperties } from 'n8n-workflow';
import { composeDescription } from './compose';

export const ffmpegDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: { resource: ['ffmpeg'] },
		},
		options: [
			{
				name: 'Compose',
				value: 'compose',
				action: 'Run an ffmpeg command',
				description:
					'Run FFmpeg on input files with your own options and filters, and upload the outputs',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/ffmpeg/compose',
					},
				},
			},
		],
		default: 'compose',
	},
	...composeDescription,
];
