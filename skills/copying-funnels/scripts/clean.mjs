// Text from another site's pages can carry characters nobody sees: control characters, bidi
// overrides, tag characters and variation selectors that hide words from a person but not from a
// model. cleanText drops them and keeps what the eye sees: emoji with their joiners, a flag's tag
// sequence and one emoji variation selector. capture.js, the walk guard and assemble.mjs use it.
// This file holds only ASCII: each character it removes is written as an escape.

// Removed: C0/C1 controls (not tab or line breaks), soft hyphen, combining grapheme joiner,
// Hangul fillers, Mongolian selectors, zero-width space, bidi embeddings, overrides and isolates,
// word joiner and invisible operators, BOM, interlinear annotations, invisible music formatting.
export const INVISIBLE = '[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F-\\u009F\\u00AD\\u034F\\u115F\\u1160\\u17B4\\u17B5\\u180B-\\u180F\\u200B\\u202A-\\u202E\\u2060-\\u2064\\u2066-\\u206F\\u3164\\uFE00-\\uFE0D\\uFEFF\\uFFA0\\uFFF0-\\uFFFB\\u{1D173}-\\u{1D17A}\\u{E0100}-\\u{E01EF}]';
const HIDDEN = new RegExp(INVISIBLE, 'gu');
// A run of tag characters is only kept as the tail of a flag (U+1F3F4 ... U+E007F).
const TAGS = /(\u{1F3F4}[\u{E0020}-\u{E007E}]{1,8}\u{E007F})|[\u{E0000}-\u{E007F}]+/gu;
// Joiners, direction marks and emoji selectors carry meaning one at a time, never in runs; the one
// pair that does is an emoji's selector before its joiner, as in the rainbow flag.
const RUNS = /[\u200C-\u200F\u061C\uFE0E\uFE0F]{2,}/gu;
const run = (m) => (/^[\uFE0E\uFE0F]\u200D$/u.test(m) ? m : m[0]);
// A zero-width space between two words reads as a space; anywhere else it goes.
const ZWSP = /(?:&#8203;|\u200B)+/gu;
const gap = (m, at, all) => (/\S/u.test(all[at - 1] ?? '') && /\S/u.test(all[at + m.length] ?? '') ? ' ' : '');

/** The text without the characters that hide words. */
export function cleanText(s) {
  return String(s ?? '').replace(TAGS, (m, flag) => flag || '').replace(HIDDEN, (c) => (c === '\u200B' ? c : '')).replace(ZWSP, gap).replace(RUNS, run);
}

/** Every string in a JSON value, keys included, cleaned; other values as they are. */
export function cleanDeep(v, depth = 0) {
  if (typeof v === 'string') return cleanText(v);
  if (!v || typeof v !== 'object' || depth > 40) return v;
  if (Array.isArray(v)) return v.map((x) => cleanDeep(x, depth + 1));
  return Object.fromEntries(Object.entries(v).map(([k, x]) => [cleanText(k), cleanDeep(x, depth + 1)]));
}
