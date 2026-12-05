import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	INodeProperties,
} from 'n8n-workflow';
import { bodyOf } from '../../shared/body';
import { isEmpty, parseJson, sendCollection } from '../../shared/send';

const show = { resource: ['image'], operation: ['carousel'] };

/** Slide fields as the toolkit names them; empty ones are left out and 'items' is one per line. */
function slideOf(entry: IDataObject): IDataObject {
	const slide: IDataObject = {};
	for (const [key, raw] of Object.entries(entry)) {
		const value =
			key === 'items'
				? String(raw ?? '')
						.split('\n')
						.map((line) => line.trim())
						.filter(Boolean)
				: raw;
		if (!isEmpty(value)) slide[key] = value;
	}
	return slide;
}

async function sendSlides(
	this: IExecuteSingleFunctions,
	requestOptions: IHttpRequestOptions,
): Promise<IHttpRequestOptions> {
	const input = this.getNodeParameter('slidesInput', 'fields') as string;
	const slides =
		input === 'json'
			? parseJson(this.getNodeParameter('slidesJson', '[]'))
			: (
					((this.getNodeParameter('slides', {}) as IDataObject).slide as
						| IDataObject[]
						| undefined) ?? []
				).map(slideOf);
	bodyOf(requestOptions).slides = slides as IDataObject[];
	return requestOptions;
}

const color = (displayName: string, name: string, description: string): INodeProperties => ({
	displayName,
	name,
	type: 'color',
	default: '',
	description,
});

export const carouselDescription: INodeProperties[] = [
	{
		displayName: 'Slides Input',
		name: 'slidesInput',
		type: 'options',
		displayOptions: { show },
		options: [
			{ name: 'Using Fields Below', value: 'fields' },
			{ name: 'Using JSON', value: 'json' },
		],
		default: 'fields',
		description: 'How to give the slides',
		routing: { send: { type: 'body', preSend: [sendSlides] } },
	},
	{
		displayName: 'Slides',
		name: 'slides',
		type: 'fixedCollection',
		typeOptions: { multipleValues: true },
		displayOptions: { show: { ...show, slidesInput: ['fields'] } },
		default: {},
		placeholder: 'Add Slide',
		description: 'The slides in order, 1 to 20',
		options: [
			{
				displayName: 'Slide',
				name: 'slide',
				values: [
					{
						displayName: 'Body',
						name: 'body',
						type: 'string',
						typeOptions: { rows: 3 },
						default: '',
						description:
							'Smaller words under the title, up to 500 characters. Used by hook, point, number and call-to-action slides.',
					},
					{
						displayName: 'Image URL',
						name: 'image',
						type: 'string',
						default: '',
						placeholder: 'e.g. https://example.com/photo.jpg',
						description: 'Link to a picture for the slide',
					},
					{
						displayName: 'Items',
						name: 'items',
						type: 'string',
						typeOptions: { rows: 4 },
						default: '',
						description:
							'For a list slide: up to 6 items, one per line. They are numbered for you.',
					},
					{
						displayName: 'Kicker',
						name: 'kicker',
						type: 'string',
						default: '',
						placeholder: 'e.g. Tip one',
						description:
							'A short label above the title, up to 40 characters. Used by hook, point and call-to-action slides.',
					},
					{
						displayName: 'Kind',
						name: 'kind',
						type: 'options',
						options: [
							{ name: 'Call to Action', value: 'cta' },
							{ name: 'Hook', value: 'hook' },
							{ name: 'List', value: 'list' },
							{ name: 'Number', value: 'number' },
							{ name: 'Point', value: 'point' },
							{ name: 'Quote', value: 'quote' },
						],
						default: 'point',
						description: 'What the slide is',
					},
					{
						displayName: 'Number',
						name: 'number',
						type: 'string',
						default: '',
						placeholder: 'e.g. 40%',
						description: 'For a number slide: the big number, up to 12 characters',
					},
					{
						displayName: 'Title',
						name: 'title',
						type: 'string',
						default: '',
						description: 'The big line, up to 200 characters. On a quote slide, the quote itself.',
					},
					{
						displayName: 'Who',
						name: 'who',
						type: 'string',
						default: '',
						description: 'For a quote slide: who said it',
					},
				],
			},
		],
	},
	{
		displayName: 'Slides (JSON)',
		name: 'slidesJson',
		type: 'json',
		displayOptions: { show: { ...show, slidesInput: ['json'] } },
		default: '[\n  { "kind": "hook", "title": "Five things nobody tells you" }\n]',
		description:
			'A list of 1 to 20 slides. Each has a "kind" (hook, point, list, quote, number or cta) and any of "title", "body", "kicker", "items", "number", "who" and "image".',
	},
	{
		displayName: 'Layout',
		name: 'carouselLayout',
		type: 'options',
		displayOptions: { show },
		options: [
			{ name: 'Frame Above', value: 'frame-above' },
			{ name: 'Full Bleed', value: 'full-bleed' },
			{ name: 'Headline', value: 'headline' },
			{ name: 'Magazine', value: 'magazine' },
			{ name: 'Minimal Dark', value: 'minimal-dark' },
			{ name: 'Notebook', value: 'notebook' },
		],
		default: 'headline',
		description: 'How the slides look',
		routing: { send: { type: 'body', property: 'layout' } },
	},
	{
		displayName: 'Size',
		name: 'carouselSize',
		type: 'options',
		displayOptions: { show },
		options: [
			{ name: '4:5 (1080 × 1350)', value: '4:5' },
			{ name: '1:1 (1080 × 1080)', value: '1:1' },
		],
		default: '4:5',
		description:
			'Slide size. Instagram crops every slide to the first one, so a carousel has one size.',
		routing: { send: { type: 'body', property: 'size' } },
	},
	{
		displayName: 'Brand',
		name: 'carouselBrand',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Brand Field',
		options: [
			color(
				'Accent Color',
				'accent',
				"A second color for numbers, labels and the progress bar. Empty uses 'Primary Color'.",
			),
			color('Background Color', 'background', 'Page color for the Frame Above layout'),
			{
				displayName: 'Body Font',
				name: 'body_font',
				type: 'string',
				default: '',
				description: 'An installed font name for the smaller words',
			},
			{
				displayName: 'Handle',
				name: 'handle',
				type: 'string',
				default: '',
				placeholder: 'e.g. @otakusolutions',
				description: 'Shown in the footer and as the button on the call-to-action slide',
			},
			{
				displayName: 'Heading Font',
				name: 'heading_font',
				type: 'string',
				default: '',
				description: 'An installed font name for the titles',
			},
			{
				displayName: 'Headshot URL',
				name: 'headshot',
				type: 'string',
				default: '',
				description: 'Link to a picture shown round in the footer',
			},
			{
				displayName: 'Logo URL',
				name: 'logo',
				type: 'string',
				default: '',
				description: 'Link to a logo for the footer',
			},
			{
				displayName: 'Name',
				name: 'name',
				type: 'string',
				default: '',
				description: 'Shown in the footer',
			},
			color(
				'Primary Color',
				'primary',
				'Brand color. The Headline layout paints the slide with it; the others use it as the accent.',
			),
			color('Text Color', 'text', 'Word color for the Frame Above layout'),
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection('carouselBrand', {
						accent: 'brand.accent',
						background: 'brand.background',
						body_font: 'brand.body_font',
						handle: 'brand.handle',
						heading_font: 'brand.heading_font',
						headshot: 'brand.headshot',
						logo: 'brand.logo',
						name: 'brand.name',
						primary: 'brand.primary',
						text: 'brand.text',
					}),
				],
			},
		},
	},
	{
		displayName: 'Options',
		name: 'carouselOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'Formats',
				name: 'formats',
				type: 'multiOptions',
				options: [
					{ name: 'PDF', value: 'pdf' },
					{ name: 'PNG', value: 'png' },
					{ name: 'ZIP', value: 'zip' },
				],
				default: [],
				description:
					'What to save. Empty saves a PNG per slide and one PDF. ZIP puts every PNG in one file.',
			},
			{
				displayName: 'Show Footer',
				name: 'footer',
				type: 'boolean',
				default: true,
				description: 'Whether to show the name, handle, headshot or logo at the foot of each slide',
			},
			{
				displayName: 'Show Progress Bar',
				name: 'progress',
				type: 'boolean',
				default: true,
				description: 'Whether to show a thin progress bar at the foot',
			},
			{
				displayName: 'Show Slide Numbers',
				name: 'numbers',
				type: 'boolean',
				default: true,
				description: 'Whether to show the slide number, such as 3/8',
			},
			{
				displayName: 'Show Swipe Hint',
				name: 'swipe',
				type: 'boolean',
				default: true,
				description: 'Whether to show a swipe hint on the hook slide',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection('carouselOptions', {
						footer: 'show.footer',
						progress: 'show.progress',
						numbers: 'show.numbers',
						swipe: 'show.swipe',
					}),
				],
			},
		},
	},
];
