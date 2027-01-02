/* Some words put together, for each place that looks for them in what somebody wrote or said. */
/** Some words, each of them whole. */
export const asWords = (some: string) => new RegExp(String.raw`\b(?:${some})\b`, 'u');
/** With nothing before them. */
export const asStart = (some: string) => new RegExp(String.raw`^ *(?:${some})\b`, 'u');
/** Those words, one by one. */
export const setOf = (words: string) => new Set(words.split(/\s+/u));
