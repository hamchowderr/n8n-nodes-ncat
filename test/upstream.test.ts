import { describe, expect, it } from 'vitest';
import { ffmpegOptions } from '../nodes/NcaToolkit/shared/ffmpegOptions';
import { bodyFor } from './helpers';

describe('FFmpeg options text', () => {
	it('pairs options with their arguments and keeps numbers as numbers', () => {
		expect(ffmpegOptions('-ss 10 -t 20.5 -c:v libx264 -an -y')).toEqual([
			{ option: '-ss', argument: 10 },
			{ option: '-t', argument: 20.5 },
			{ option: '-c:v', argument: 'libx264' },
			{ option: '-an' },
			{ option: '-y' },
		]);
	});

	it('keeps quoted arguments and negative numbers together', () => {
		expect(ffmpegOptions('-vf "scale=320:-2,fps=30" -itsoffset -0.5')).toEqual([
			{ option: '-vf', argument: 'scale=320:-2,fps=30' },
			{ option: '-itsoffset', argument: -0.5 },
		]);
	});

	it('is empty for empty text', () => {
		expect(ffmpegOptions('')).toEqual([]);
		expect(ffmpegOptions(undefined)).toEqual([]);
	});
});

describe('upstream operations', () => {
	it('FFmpeg Compose builds inputs, outputs, filters and metadata', async () => {
		const body = await bodyFor('ffmpeg', 'compose', {
			inputs: { input: [{ file_url: 'https://example.com/1.mp4', options: '-t 2' }] },
			outputs: { output: [{ options: '-f mp4' }] },
			composeFields: { filters: ['hflip', ''], metadata: ['duration'], global_options: '' },
		});
		expect(body).toEqual({
			inputs: [{ file_url: 'https://example.com/1.mp4', options: [{ option: '-t', argument: 2 }] }],
			outputs: [{ options: [{ option: '-f', argument: 'mp4' }] }],
			filters: [{ filter: 'hflip' }],
			metadata: { duration: true },
		});
	});

	it('Media Download nests its options the way the toolkit reads them', async () => {
		const body = await bodyFor('media', 'download', {
			downloadOptions: {
				quality: 'best',
				audio_extract: true,
				subtitles_languages: 'en, es',
				max_filesize: 0,
				cloud_upload: false,
			},
		});
		expect(body).toEqual({
			format: { quality: 'best' },
			audio: { extract: true },
			subtitles: { languages: ['en', 'es'], download: true },
			cloud_upload: false,
		});
	});

	it('Screenshot Webpage sends the clip area, colour scheme and cookies', async () => {
		const body = await bodyFor('image', 'screenshotWebpage', {
			screenshotOptions: { clip: '0, 0, 800, 600', color_scheme: 'dark' },
			cookies: { cookie: [{ name: 'a', value: 'b', domain: 'example.com', path: '' }] },
			pageHeaders: { header: [{ name: 'X-Test', value: '1' }] },
		});
		expect(body).toEqual({
			clip: { x: 0, y: 0, width: 800, height: 600 },
			emulate: { color_scheme: 'dark' },
			cookies: [{ name: 'a', value: 'b', domain: 'example.com', path: '/' }],
			headers: { 'X-Test': '1' },
		});
	});

	it('Generate ASS reads segments from JSON text', async () => {
		const body = await bodyFor('media', 'generateAss', {
			assFields: {
				segments: '[{"start":0,"end":1,"words":[]}]',
				canvas_width: 1080,
				canvas_height: 1920,
			},
		});
		expect(body).toEqual({
			segments: [{ start: 0, end: 1, words: [] }],
			canvas_width: 1080,
			canvas_height: 1920,
		});
	});
});
