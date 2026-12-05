import type { IDataObject, INodeProperties, INodePropertyOptions } from 'n8n-workflow';
import { bodyOf } from '../../shared/body';

const showForConcatenate = {
	operation: ['concatenate'],
	resource: ['video'],
};

/** The toolkit's transition types (services/v1/video/transitions.py). */
const transitionTypes: INodePropertyOptions[] = [
	{ name: 'Circle Close', value: 'circle_close' },
	{ name: 'Circle Open', value: 'circle_open' },
	{ name: 'Crossfade', value: 'crossfade' },
	{ name: 'Cut (None)', value: 'cut' },
	{ name: 'Dip to Colour', value: 'dip' },
	{ name: 'Dissolve', value: 'dissolve' },
	{ name: 'Fade Grey', value: 'fade_grey' },
	{ name: 'Pixelate', value: 'pixelate' },
	{ name: 'Push Left', value: 'push_left' },
	{ name: 'Push Up', value: 'push_up' },
	{ name: 'Radial', value: 'radial' },
	{ name: 'Reveal Left', value: 'reveal_left' },
	{ name: 'Slice', value: 'slice' },
	{ name: 'Slide Down', value: 'slide_down' },
	{ name: 'Slide Left', value: 'slide_left' },
	{ name: 'Slide Right', value: 'slide_right' },
	{ name: 'Slide Up', value: 'slide_up' },
	{ name: 'Smooth Left', value: 'smooth_left' },
	{ name: 'Smooth Up', value: 'smooth_up' },
	{ name: 'Squeeze', value: 'squeeze' },
	{ name: 'Whip', value: 'whip' },
	{ name: 'Wind', value: 'wind' },
	{ name: 'Wipe Left', value: 'wipe_left' },
	{ name: 'Wipe Right', value: 'wipe_right' },
	{ name: 'Zoom Through', value: 'zoom_through' },
];

/** A transition object from n8n fields, or undefined when no type is chosen. */
function transition(type: unknown, duration: unknown, color: unknown): IDataObject | undefined {
	if (!type) return undefined;
	const result: IDataObject = { type };
	if (typeof duration === 'number' && duration > 0) result.duration = duration;
	if (type === 'dip' && typeof color === 'string' && color) result.color = color;
	return result;
}

export const concatenateDescription: INodeProperties[] = [
	{
		displayName: 'Video URLs',
		name: 'videoUrls',
		type: 'fixedCollection',
		displayOptions: {
			show: showForConcatenate,
		},
		required: true,
		default: {},
		placeholder: 'Add Video URL',
		typeOptions: {
			multipleValues: true,
		},
		options: [
			{
				name: 'videos',
				displayName: 'Videos',
				values: [
					{
						displayName: 'Video URL',
						name: 'video_url',
						type: 'string',
						default: '',
						required: true,
						placeholder: 'https://example.com/video1.mp4',
						description: 'URL of the video file',
					},
					{
						displayName: 'Transition After',
						name: 'transition_type',
						type: 'options',
						options: [{ name: 'Default', value: '' }, ...transitionTypes],
						default: '',
						description:
							"The transition into the next video. Default uses the node's 'Transition'.",
					},
					{
						displayName: 'Transition Seconds',
						name: 'transition_duration',
						type: 'number',
						typeOptions: { minValue: 0, maxValue: 2, numberPrecision: 1 },
						default: 0,
						description:
							'Length of that transition, 0.1 to 2 seconds. 0 uses the toolkit default (0.5).',
					},
					{
						displayName: 'Dip Color',
						name: 'transition_color',
						type: 'color',
						default: '',
						description: 'The colour a Dip to Colour transition fades through. Empty uses black.',
					},
				],
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					async function (this, requestOptions) {
						const videoData = this.getNodeParameter('videoUrls') as {
							videos?: Array<{
								video_url: string;
								transition_type?: string;
								transition_duration?: number;
								transition_color?: string;
							}>;
						};
						if (videoData.videos && videoData.videos.length > 0) {
							bodyOf(requestOptions).video_urls = videoData.videos.map((video) => {
								const item: IDataObject = { video_url: video.video_url };
								const join = transition(
									video.transition_type,
									video.transition_duration,
									video.transition_color,
								);
								if (join) item.transition = join;
								return item;
							});
						}
						return requestOptions;
					},
				],
			},
		},
	},
	{
		displayName: 'Transition',
		name: 'transition',
		type: 'collection',
		displayOptions: {
			show: showForConcatenate,
		},
		default: {},
		placeholder: 'Add Transition',
		description:
			'The transition between videos, unless a video sets its own. Without one the videos are joined as they are, with no re-encode.',
		options: [
			{
				displayName: 'Dip Color',
				name: 'color',
				type: 'color',
				default: '#000000',
				description: 'The colour a Dip to Colour transition fades through',
			},
			{
				displayName: 'Seconds',
				name: 'duration',
				type: 'number',
				typeOptions: { minValue: 0.1, maxValue: 2, numberPrecision: 1 },
				default: 0.5,
				description:
					'Length of each transition. Never longer than half of either video next to it.',
			},
			{
				displayName: 'Type',
				name: 'type',
				type: 'options',
				options: transitionTypes,
				default: 'crossfade',
			},
		],
		routing: {
			send: {
				type: 'body',
				preSend: [
					async function (this, requestOptions) {
						const value = this.getNodeParameter('transition', {}) as IDataObject;
						const join = transition(
							value.type ?? (Object.keys(value).length ? 'crossfade' : undefined),
							value.duration,
							value.color,
						);
						if (join) bodyOf(requestOptions).transition = join;
						return requestOptions;
					},
				],
			},
		},
	},
];
