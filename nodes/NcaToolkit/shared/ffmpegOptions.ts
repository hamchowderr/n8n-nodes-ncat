import type { IDataObject } from 'n8n-workflow';

/** Splits FFmpeg command-line text into words, keeping quoted parts together. */
function words(text: string): string[] {
	const result: string[] = [];
	const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
	let match: RegExpExecArray | null;
	while ((match = pattern.exec(text)) !== null) {
		result.push(match[1] ?? match[2] ?? match[3]);
	}
	return result;
}

/** An option name such as -c:v or -filter_complex, not a negative number. */
const isOption = (word: string) => /^-[A-Za-z]/.test(word);

/**
 * FFmpeg options written as on the command line ("-ss 10 -t 20 -an") as the
 * toolkit's list of { option, argument } objects. An option followed by another
 * option (or nothing) has no argument. Numbers stay numbers.
 */
export function ffmpegOptions(text: unknown): IDataObject[] {
	const list = words(String(text ?? ''));
	const result: IDataObject[] = [];
	for (let index = 0; index < list.length; index++) {
		const word = list[index];
		if (!isOption(word)) {
			// An argument with no option before it: keep it as its own option.
			result.push({ option: word });
			continue;
		}
		const next = list[index + 1];
		if (next !== undefined && !isOption(next)) {
			result.push({ option: word, argument: /^-?\d+(\.\d+)?$/.test(next) ? Number(next) : next });
			index++;
		} else {
			result.push({ option: word });
		}
	}
	return result;
}
