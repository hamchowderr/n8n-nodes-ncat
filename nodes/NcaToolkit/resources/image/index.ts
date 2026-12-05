import type { INodeProperties } from 'n8n-workflow';
import { convertToVideoDescription } from './convertToVideo';
import { carouselDescription } from './carousel';
import { screenshotDescription } from './screenshot';
import { thumbnailDescription } from './thumbnail';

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
				name: 'Create Carousel',
				value: 'carousel',
				action: 'Create a carousel',
				description:
					'Draw social media carousel slides as PNGs and a PDF, with the brand filled in',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/image/carousel',
					},
				},
			},
			{
				name: 'Create Thumbnail',
				value: 'thumbnail',
				action: 'Create a thumbnail',
				description:
					'Draw a branded thumbnail or cover from a still of a video, once for each platform',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/image/thumbnail',
					},
				},
			},
			{
				name: 'Get Carousel Catalog',
				value: 'carouselCatalog',
				action: 'Get the carousel catalog',
				description: 'List the carousel layouts, slide kinds and sizes this toolkit draws',
				routing: {
					request: {
						method: 'GET',
						url: '/v1/image/carousel/catalog',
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
	...carouselDescription,
	...screenshotDescription,
	...thumbnailDescription,
];
