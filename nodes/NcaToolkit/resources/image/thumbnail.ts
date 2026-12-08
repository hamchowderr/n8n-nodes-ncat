import type { INodeProperties } from 'n8n-workflow';
import { commaList, parseJson, sendCollection } from '../../shared/send';
import { current, legacy } from '../../shared/versions';

const show = { resource: ['image'], operation: ['thumbnail'] };

const layouts = [
	{
		name: 'Before and After',
		value: 'before_after',
		description: 'Two pictures side by side, tagged Before and After',
	},
	{
		name: 'Big Face',
		value: 'big_face',
		description: 'The person cut out, large, with the words big beside or above them',
	},
	{
		name: 'Big Number',
		value: 'big_number',
		description: 'The number in the words huge, with the person cut out beside it',
	},
	{
		name: 'Clean Cover',
		value: 'clean_cover',
		description: 'The whole frame with the logo, and the words if any',
	},
	{
		name: 'Episode',
		value: 'episode',
		description: 'A series cover with the title low and an episode badge',
	},
	{
		name: 'Headline Bar',
		value: 'headline_bar',
		description: 'The whole frame with one bold bar of words',
	},
	{
		name: 'Point At It',
		value: 'point_at',
		description: 'The whole frame with a ring around one spot and an arrow from the words',
	},
	{
		name: 'Sticker',
		value: 'sticker',
		description: 'The person cut out with a thick outline on a flat brand background',
	},
];

const color = (displayName: string, name: string): INodeProperties => ({
	displayName,
	name,
	type: 'color',
	default: '',
});

const wordsField: INodeProperties = {
	displayName: 'Words',
	name: 'words',
	type: 'string',
	displayOptions: { show },
	default: '',
	placeholder: 'e.g. 5 *easy* wins',
	description:
		'Up to 12 words. Wrap words in *stars* to draw them in the main color. Every layout but Clean Cover needs words.',
	routing: { send: { type: 'body', property: 'words', value: '={{ $value || undefined }}' } },
};

const layoutsNeedingWords = layouts
	.map((layout) => layout.value)
	.filter((value) => value !== 'clean_cover');

export const thumbnailDescription: INodeProperties[] = [
	{
		displayName: 'Source',
		name: 'thumbnailSource',
		type: 'options',
		displayOptions: { show },
		options: [
			{ name: 'Still Image', value: 'frame', description: 'Draw from a still you give' },
			{ name: 'Video', value: 'video', description: 'Take the still from a video' },
		],
		default: 'video',
	},
	{
		displayName: 'Frame URL',
		name: 'frameUrl',
		type: 'string',
		required: true,
		displayOptions: { show: { ...show, thumbnailSource: ['frame'] } },
		default: '',
		placeholder: 'e.g. https://example.com/still.jpg',
		description: 'Link to the still to draw from',
		routing: { send: { type: 'body', property: 'frame_url' } },
	},
	{
		displayName: 'Video URL',
		name: 'videoUrl',
		type: 'string',
		required: true,
		displayOptions: { show: { ...show, thumbnailSource: ['video'] } },
		default: '',
		placeholder: 'e.g. https://example.com/video.mp4',
		description: "Link to the video. Without 'Second', the best frames are picked.",
		routing: { send: { type: 'body', property: 'video_url' } },
	},
	{
		displayName: 'Layout',
		name: 'thumbnailLayout',
		type: 'options',
		required: true,
		displayOptions: { show },
		options: layouts,
		default: 'headline_bar',
		description: 'How the thumbnail looks',
		routing: { send: { type: 'body', property: 'layout' } },
	},
	{
		displayName: 'Platforms',
		name: 'platforms',
		type: 'multiOptions',
		required: true,
		displayOptions: { show },
		options: [
			{ name: 'Facebook (1920 × 1080)', value: 'facebook' },
			{ name: 'Instagram Reels (1080 × 1920)', value: 'instagram_reels' },
			{ name: 'LinkedIn (1920 × 1080)', value: 'linkedin' },
			{ name: 'TikTok (1080 × 1920)', value: 'tiktok' },
			{ name: 'YouTube (3840 × 2160)', value: 'youtube' },
			{ name: 'YouTube Podcast (3000 × 3000)', value: 'youtube_podcast' },
			{ name: 'YouTube Shorts (2160 × 3840)', value: 'youtube_shorts' },
		],
		default: ['youtube'],
		description: 'One picture is made for each platform, at its size and kept clear of its buttons',
		routing: { send: { type: 'body', property: 'platforms' } },
	},
	legacy(wordsField),
	// Version 1.2: every layout but Clean Cover needs words, so the field is required there.
	current({
		...wordsField,
		required: true,
		displayOptions: { show: { ...show, thumbnailLayout: layoutsNeedingWords } },
		description: 'Up to 12 words. Wrap words in *stars* to draw them in the main color.',
	}),
	current({
		...wordsField,
		displayOptions: { show: { ...show, thumbnailLayout: ['clean_cover'] } },
		description:
			'Up to 12 words, drawn on the cover if given. Wrap words in *stars* to draw them in the main color.',
	}),
	{
		displayName: 'Brand',
		name: 'thumbnailBrand',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Brand Field',
		options: [
			color('Accent Color', 'accent'),
			color('Background Color', 'background'),
			{
				displayName: 'Body Font',
				name: 'body_font',
				type: 'string',
				default: '',
				description: 'A font name. Ones the toolkit lacks are fetched from Google Fonts.',
			},
			{
				displayName: 'Heading Font',
				name: 'heading_font',
				type: 'string',
				default: '',
				description: 'A font name. Ones the toolkit lacks are fetched from Google Fonts.',
			},
			{
				displayName: 'Light Logo URL',
				name: 'light_logo_url',
				type: 'string',
				default: '',
				description: 'Link to a logo for dark backdrops',
			},
			{
				displayName: 'Logo URL',
				name: 'logo_url',
				type: 'string',
				default: '',
			},
			color('Primary Color', 'primary'),
			color('Text Color', 'text'),
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection('thumbnailBrand', {
						accent: 'brand.accent',
						background: 'brand.background',
						body_font: 'brand.body_font',
						heading_font: 'brand.heading_font',
						light_logo_url: 'brand.light_logo_url',
						logo_url: 'brand.logo_url',
						primary: 'brand.primary',
						text: 'brand.text',
					}),
				],
			},
		},
	},
	{
		displayName: 'Options',
		name: 'thumbnailOptions',
		type: 'collection',
		displayOptions: { show },
		default: {},
		placeholder: 'Add Option',
		options: [
			{
				displayName: 'After Frame URL',
				name: 'after_frame_url',
				type: 'string',
				default: '',
				description: 'Before and After: link to the after picture',
			},
			{
				displayName: 'After Second',
				name: 'after_second',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'Before and After from a video: when to take the after picture, in seconds',
			},
			{
				displayName: 'All Caps',
				name: 'all_caps',
				type: 'boolean',
				default: true,
				description: 'Whether to write the words in capitals',
			},
			{
				displayName: 'Episode',
				name: 'episode',
				type: 'string',
				default: '',
				placeholder: 'e.g. EP 12',
				description:
					'Episode: the badge, such as EP 12. Up to 10 letters, numbers, spaces and the marks # . -.',
			},
			{
				displayName: 'Face Box (JSON)',
				name: 'face',
				type: 'json',
				default: '',
				description:
					'The face box from Video › Pick Thumbnail Frames, such as {"x":0.4,"y":0.2,"width":0.2,"height":0.3}, to pick the person to cut out',
			},
			{
				displayName: 'Font Weight',
				name: 'weight',
				type: 'options',
				options: [
					{ name: '600', value: 600 },
					{ name: '700', value: 700 },
					{ name: '800', value: 800 },
					{ name: '900', value: 900 },
				],
				default: 800,
			},
			{
				displayName: 'More Layouts',
				name: 'layouts',
				type: 'multiOptions',
				options: layouts.map(({ name, value }) => ({ name, value })),
				default: [],
				description:
					"Up to 3 more layouts: version 2 uses the first, and so on, taking turns with 'Layout'",
			},
			{
				displayName: 'Outline',
				name: 'outline',
				type: 'boolean',
				default: true,
				description: 'Whether to outline the words',
			},
			{
				displayName: 'Point X',
				name: 'point_x',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 1, numberPrecision: 2 },
				default: 0.6,
				description:
					"Point At It: where the ring goes across the picture, 0 to 1. Set 'Point Y' too.",
			},
			{
				displayName: 'Point Y',
				name: 'point_y',
				type: 'number',
				typeOptions: { minValue: 0, maxValue: 1, numberPrecision: 2 },
				default: 0.6,
				description:
					"Point At It: where the ring goes down the picture, 0 to 1. Set 'Point X' too.",
			},
			{
				displayName: 'Return PNG',
				name: 'png',
				type: 'boolean',
				default: false,
				description: 'Whether to also return a PNG of each picture',
			},
			{
				displayName: 'Second',
				name: 'second',
				type: 'number',
				typeOptions: { minValue: 0 },
				default: 0,
				description: 'When in the video to take the still, in seconds',
			},
			{
				displayName: 'Times',
				name: 'times',
				type: 'string',
				default: '',
				placeholder: 'e.g. 12.5, 40, 61',
				description:
					"Moments in the video to consider as well, in seconds, comma-separated. Used without 'Second'.",
			},
			{
				displayName: 'Versions',
				name: 'versions',
				type: 'number',
				typeOptions: { minValue: 1, maxValue: 3 },
				default: 1,
				description: 'How many versions to make, 1 to 3, for YouTube Test & Compare',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					sendCollection(
						'thumbnailOptions',
						{
							all_caps: 'text_style.all_caps',
							outline: 'text_style.outline',
							weight: 'text_style.weight',
							point_x: 'point.x',
							point_y: 'point.y',
						},
						{
							face: parseJson,
							times: (value) => commaList(value).map(Number),
						},
					),
				],
			},
		},
	},
];
