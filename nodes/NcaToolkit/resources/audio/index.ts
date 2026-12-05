import type { INodeProperties } from 'n8n-workflow';
import { alignDescription } from './align';
import { beatsDescription } from './beats';
import { concatenateDescription } from './concatenate';

const showOnlyForAudio = {
	resource: ['audio'],
};

export const audioDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForAudio,
		},
		options: [
			{
				name: 'Align',
				value: 'align',
				action: 'Align two recordings',
				description:
					'Find how far apart two recordings of the same moment are, such as a mic recording and the camera sound',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/audio/align',
					},
				},
			},
			{
				name: 'Concatenate',
				value: 'concatenate',
				action: 'Concatenate audio files',
				description: 'Combine multiple audio files into one',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/audio/concatenate',
					},
				},
			},
			{
				name: 'Find Beats',
				value: 'beats',
				action: 'Find the beats of a song',
				description: 'Find the tempo, beats and bars of a song so an edit can cut on them',
				routing: {
					request: {
						method: 'POST',
						url: '/v1/audio/beats',
					},
				},
			},
		],
		default: 'concatenate',
	},
	...alignDescription,
	...beatsDescription,
	...concatenateDescription,
];
