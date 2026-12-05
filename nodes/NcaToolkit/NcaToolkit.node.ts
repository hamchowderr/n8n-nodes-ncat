import { NodeConnectionTypes, type INodeType, type INodeTypeDescription } from 'n8n-workflow';
import { mediaDescription } from './resources/media';
import { videoDescription } from './resources/video';
import { audioDescription } from './resources/audio';
import { s3Description } from './resources/s3';
import { statusDescription } from './resources/status';
import { codeDescription } from './resources/code';
import { ffmpegDescription } from './resources/ffmpeg';
import { gcpDescription } from './resources/gcp';
import { imageDescription } from './resources/image';
import { storageDescription } from './resources/storage';
import { webhookUrlField, customJobIdField } from './shared/descriptions';
import { simplifyFields } from './shared/output';

export class NcaToolkit implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'NCA Toolkit',
		name: 'ncaToolkit',
		icon: {
			light: 'file:../../icons/nca-toolkit.svg',
			dark: 'file:../../icons/nca-toolkit.dark.svg',
		},
		group: ['transform'],
		version: [1, 1.1],
		defaultVersion: 1.1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description:
			'Edit, caption, transcribe and convert video, audio and images, and manage files, with the No-Code Architects Toolkit',
		defaults: {
			name: 'NCA Toolkit',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'ncaToolkitApi',
				required: true,
			},
		],
		requestDefaults: {
			baseURL: '={{$credentials.baseUrl}}',
			headers: {
				Accept: 'application/json',
			},
		},
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Audio Processing',
						value: 'audio',
					},
					{
						name: 'Code',
						value: 'code',
					},
					{
						name: 'FFmpeg',
						value: 'ffmpeg',
					},
					{
						name: 'Google Cloud Storage',
						value: 'gcp',
					},
					{
						name: 'Image',
						value: 'image',
					},
					{
						name: 'Media Operation',
						value: 'media',
					},
					{
						name: 'S3',
						value: 's3',
					},
					{
						name: 'Status',
						value: 'status',
					},
					{
						name: 'Storage',
						value: 'storage',
					},
					{
						name: 'Video Processing',
						value: 'video',
					},
				],
				default: 'media',
			},
			...mediaDescription,
			...videoDescription,
			...audioDescription,
			...s3Description,
			...statusDescription,
			...codeDescription,
			...ffmpegDescription,
			...gcpDescription,
			...imageDescription,
			...storageDescription,
			// Storage requests and Get Health answer at once and accept neither field.
			{
				...webhookUrlField,
				displayOptions: {
					hide: {
						resource: ['storage'],
						operation: ['health', 'carouselCatalog', 'motionCatalog'],
					},
				},
			},
			{
				...customJobIdField,
				displayOptions: {
					hide: {
						resource: ['storage'],
						operation: ['health', 'carouselCatalog', 'motionCatalog'],
					},
				},
			},
			...simplifyFields,
		],
	};
}
