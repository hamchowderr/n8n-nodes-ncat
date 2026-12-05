import type { INodeProperties } from 'n8n-workflow';
import { convertToVideoDescription } from './convertToVideo';
import { screenshotDescription } from './screenshot';

export const imageDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: { resource: ['image'] },
		},
		options: [
			{
				name: 'Convert to Video',
				value: 'convertToVideo',
				action: 'Convert an image to video',
				description: 'Make a video from a still image with a slow zoom',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/image/convert/video',
					},
				},
			},
			{
				name: 'Screenshot Webpage',
				value: 'screenshotWebpage',
				action: 'Screenshot a webpage',
				description: 'Take a screenshot of a web page or of HTML you provide',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/image/screenshot/webpage',
					},
				},
			},
		],
		default: 'convertToVideo',
	},
	...convertToVideoDescription,
	...screenshotDescription,
];
