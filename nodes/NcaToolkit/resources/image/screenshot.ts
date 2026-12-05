import type { IDataObject, INodeProperties } from 'n8n-workflow';
import { sendCollection, sendList, sendNameValues } from '../../shared/send';

const show = { resource: ['image'], operation: ['screenshotWebpage'] };

export const screenshotDescription: INodeProperties[] = [
	{
		displayName: 'Source',
		name: 'screenshotSource',
		type: 'options',
		displayOptions: { show },
		options: [
			{ name: 'URL', value: 'url', description: 'Open a web page by its address' },
			{ name: 'HTML', value: 'html', description: 'Render HTML you provide' },
		],
		default: 'url',
	},
	{
		displayName: 'Page URL',
		name: 'pageUrl',
		type: 'string',
		required: true,
		displayOptions: { show: { ...show, screenshotSource: ['url'] } },
		default: '',
		placeholder: 'e.g. https://example.com',
		routing: { send: { type: 'body', property: 'url' } },
	},
	{
		displayName: 'HTML',
		name: 'html',
		type: 'string',
		required: true,
		displayOptions: { show: { ...show, screenshotSource: ['html'] } },
		typeOptions: { rows: 6 },
		default: '',
		placeholder: 'e.g. <h1>Hello</h1>',
		routing: { send: { type: 'body', property: 'html' } },
	},
	{
		displayName: 'Options',
		name: 'screenshotOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Clip Area',
				name: 'clip',
				type: 'string',
				default: '',
				placeholder: 'e.g. 0,0,800,600',
				description: 'Only this rectangle of the page: x, y, width, height in pixels',
			},
			{
				displayName: 'Color Scheme',
				name: 'color_scheme',
				type: 'options',
				options: [
					{ name: 'Dark', value: 'dark' },
					{ name: 'Light', value: 'light' },
				],
				default: 'light',
				description: 'The colour scheme the page sees (prefers-color-scheme)',
			},
			{
				displayName: 'CSS',
				name: 'css',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				description: 'CSS added to the page before the screenshot',
			},
			{
				displayName: 'Delay',
				name: 'delay',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'Milliseconds to wait after the page loads',
			},
			{
				displayName: 'Device Scale Factor',
				name: 'device_scale_factor',
				type: 'number',
				typeOptions: { minValue: 0.1, numberPrecision: 1 },
				default: 1,
				description: 'Pixel density, e.g. 2 for a sharp retina screenshot',
			},
			{
				displayName: 'Format',
				name: 'format',
				type: 'options',
				options: [
					{ name: 'JPEG', value: 'jpeg' },
					{ name: 'PNG', value: 'png' },
				],
				default: 'png',
			},
			{
				displayName: 'Full Page',
				name: 'full_page',
				type: 'boolean',
				default: false,
				description: 'Whether to capture the whole scrollable page instead of the viewport',
			},
			{
				displayName: 'JavaScript',
				name: 'js',
				type: 'string',
				typeOptions: { rows: 4 },
				default: '',
				description: 'JavaScript run on the page before the screenshot',
			},
			{
				displayName: 'Omit Background',
				name: 'omit_background',
				type: 'boolean',
				default: false,
				description: 'Whether to make the default white background transparent (PNG only)',
			},
			{
				displayName: 'Quality',
				name: 'quality',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 100 },
				default: 80,
				description: 'JPEG quality, 0 to 100',
			},
			{
				displayName: 'Selector',
				name: 'selector',
				type: 'string',
				default: '',
				placeholder: 'e.g. #pricing',
				description: 'Capture only the element this CSS selector matches',
			},
			{
				displayName: 'Timeout',
				name: 'timeout',
				type: 'number',
				typeOptions: { minValue: 100 },
				default: 30000,
				description: 'Milliseconds to wait for the page before giving up',
			},
			{
				displayName: 'User Agent',
				name: 'user_agent',
				type: 'string',
				default: '',
			},
			{
				displayName: 'Viewport Height',
				name: 'viewport_height',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1080,
			},
			{
				displayName: 'Viewport Width',
				name: 'viewport_width',
				type: 'number',
				typeOptions: { minValue: 1 },
				default: 1920,
			},
			{
				displayName: 'Wait For Selector',
				name: 'wait_for_selector',
				type: 'string',
				default: '',
				placeholder: 'e.g. .loaded',
				description: 'Wait until an element matching this CSS selector appears',
			},
			{
				displayName: 'Wait Until',
				name: 'wait_until',
				type: 'options',
				options: [
					{ name: 'DOM Content Loaded', value: 'domcontentloaded' },
					{ name: 'Load', value: 'load' },
					{ name: 'Network Idle', value: 'networkidle' },
					{ name: 'Network Idle (2 Connections)', value: 'networkidle2' },
				],
				default: 'load',
				description: 'When the page counts as loaded',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection(
						'screenshotOptions',
						{ color_scheme: 'emulate.color_scheme' },
						{
							clip: (value) => {
								const parts = String(value ?? '')
									.split(',')
									.map((part) => part.trim())
									.filter(Boolean)
									.map(Number);
								if (parts.length !== 4 || parts.some(Number.isNaN)) return undefined;
								const [x, y, width, height] = parts;
								return { x, y, width, height };
							},
						},
					),
				],
			},
		},
	},
	{
		displayName: 'Cookies',
		name: 'cookies',
		type: 'fixedCollection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Cookie',
		description: 'Cookies set before the page opens, for example to be signed in',
		typeOptions: { multipleValues: true },
		options: [
			{
				name: 'cookie',
				displayName: 'Cookie',
				values: [
					{ displayName: 'Name', name: 'name', type: 'string', default: '' },
					{
						displayName: 'Value',
						name: 'value',
						type: 'string',
						typeOptions: { password: true },
						default: '',
					},
					{
						displayName: 'Domain',
						name: 'domain',
						type: 'string',
						default: '',
						placeholder: 'e.g. example.com',
					},
					{ displayName: 'Path', name: 'path', type: 'string', default: '/' },
				],
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendList('cookies', 'cookie', 'cookies', (entry: IDataObject) =>
						entry.name ? { ...entry, path: entry.path || '/' } : undefined,
					),
				],
			},
		},
	},
	{
		displayName: 'Headers',
		name: 'pageHeaders',
		type: 'fixedCollection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Header',
		description: 'Extra HTTP headers sent with the page request',
		typeOptions: { multipleValues: true },
		options: [
			{
				name: 'header',
				displayName: 'Header',
				values: [
					{ displayName: 'Name', name: 'name', type: 'string', default: '' },
					{ displayName: 'Value', name: 'value', type: 'string', default: '' },
				],
			},
		],
		routing: {
			send: { type: 'body', preSend: [sendNameValues('pageHeaders', 'header', 'headers')] },
		},
	},
];
