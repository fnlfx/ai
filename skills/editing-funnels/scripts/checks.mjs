// Save checks of a design: a headline that shows a variable or a template placeholder name, an answer
// nothing uses, a payment or an upsell with nowhere to go, an id the save duplicates, and in the
// elements the save changes, rich text the editor cannot keep and a {{placeholder}} nothing fills.
//   findings(doc, orig, { copy }) -> [{ rule, screen, element, reason, part?, warn? }]; screen and
//   element are null when the finding has none, part names the payment provider of a Checkout
//   finding, and warn marks a finding that is never refused. orig (design.orig.json) tells whether the
//   design had a finish screen and the save added or removed screens, which ids were already
//   duplicated and which elements the save changed; upload.mjs decides which of the other findings
//   are new. copy: the funnel is a copy of a funnel from its link (the .url-copy marker next to
//   design.json), which keeps every question of the source, so an answer nothing uses is no finding.
//   node checks.mjs <design.json>   prints the findings of the whole design (no orig), one per line:
//   <rule> on screen <id>, element <id>: <reason>
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { rawInputs, rawJs } from './index.mjs';
import { KIT_DIR } from './kit.mjs';

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const arr = (v) => (Array.isArray(v) ? v : []);
const PLACEHOLDER = /\{\{[^{}]*\}\}|\bAPP (?:NAME|LOGO)\b/i;
const VARIABLE = /\{\{\s*([^{}]+?)\s*\}\}/g;
export const CUSTOM_ELEMENT = /^prj_[^/]+\/./;
const ACTION_KEYS = ['action', 'clickAction', 'completeAction'];
// In Raw code without comments: a fox.inputs reference that is not a call of get, set, setEmail or
// getEmail (getAll, subscribe, an alias), or inputs destructured out of fox, could read any answer.
const RAW_ANY_INPUT = /\bfox\s*\??\.\s*inputs\b(?!\s*\??\.\s*(?:get|set|setEmail|getEmail)\s*(?:\?\.)?\s*\()|\{[^{}]*\binputs\b[^{}]*\}\s*=\s*fox\b/;
// Code that may read any answer is marked with a value no text or prop of the design can hold.
const ANY_INPUT = Symbol('any input');
/** The marker a copy of a funnel from its link keeps next to its design.json (hooks/trust-funnel.mjs). */
export const isCopy = (file) => existsSync(join(dirname(file), '.url-copy'));

const strings = (v) => (typeof v === 'string' ? [v] : isObj(v) || Array.isArray(v) ? Object.values(v).flatMap(strings) : []);

/**
 * Every name the design reads as an answer: {{name}} in any text or Raw HTML, a fox.inputs call in Raw
 * code (ANY_INPUT when the name is computed), a branch's inputId, an input operand of a condition, and any
 * prop value of a custom element placement.
 */
function usedNames(doc) {
  const used = new Set();
  const walk = (v) => {
    if (typeof v === 'string') { for (const [, name] of v.matchAll(VARIABLE)) used.add(name); return; }
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!isObj(v)) return;
    if (v.type === 'switch_input_value' && typeof v.inputId === 'string') used.add(v.inputId);
    if (v.type === 'input' && typeof v.id === 'string') used.add(v.id);
    Object.values(v).forEach(walk);
  };
  for (const s of arr(doc?.screens)) {
    walk(s);
    for (const e of arr(s?.elements)) {
      if (e?.type === 'Raw') {
        const html = String(e.props?.__html ?? '');
        for (const name of rawInputs(html)) used.add(name);
        if (RAW_ANY_INPUT.test(rawJs(html).js)) used.add(ANY_INPUT);
      }
      if (CUSTOM_ELEMENT.test(String(e?.type ?? ''))) for (const value of strings(e.props)) used.add(value);
    }
  }
  return used;
}

// The funnel sends email and phone on and signs in with a password, so they are used without a reader
// in the design.
const isQuestion = (e) => e?.type === 'Options' || (e?.type === 'Input' && !['email', 'phone', 'password'].includes(e.props?.type));

function elementFindings(e, used, copy) {
  const p = isObj(e?.props) ? e.props : {};
  const out = [];
  if (e?.type === 'Text' && (p.type === 'h1' || p.type === 'h2')) {
    const m = PLACEHOLDER.exec(String(p.content ?? ''));
    if (m) out.push(['headline', `the ${p.type} shows "${m[0]}"; write the words the visitor reads instead`]);
  }
  // A computed fox.inputs name could read any answer, so it counts as a use of every answer.
  if (!copy && isQuestion(e) && !used.has(ANY_INPUT) && !used.has(e.id) && !(e.customId && used.has(e.customId))) {
    out.push(['unused answer', `nothing uses the answer of this ${e.type}; use it in a text, a branch, a condition or a custom element prop, or remove the question`]);
  }
  if (e?.type === 'Checkout') {
    for (const [name, provider] of Object.entries(isObj(p.providers) ? p.providers : {})) {
      if (!provider?.enabled) continue;
      if (!provider.config?.successAction) out.push(['outcome', `provider ${name} has no successAction: a paid visitor goes nowhere`, name]);
      if (reportsDeclines(name, provider.config) && !arr(provider.config?.failActions).some((f) => f?.action)) {
        out.push(['outcome', `provider ${name} has no failActions entry: a failed payment goes nowhere (cancelAction is the visitor's cancel, not a failed payment)`, name]);
      }
    }
  }
  return out;
}

// The editor offers fail actions only where the payment UI reports a decline (the site's
// provider-capabilities.ts): never for FastSpring, and for a Stripe checkout session (uiMode or
// managedPayments set) only in its form mode; the embedded page reports only a completed payment.
function reportsDeclines(name, config) {
  if (name === 'fastspring') return false;
  if (name === 'stripe' && (config?.uiMode || config?.managedPayments)) return config.uiMode === 'form';
  return true;
}

// The server's rich-text and placeholder checks judge only the elements a save adds or changes
// (structural equality, key order aside) against the design it replaces.
const canonical = (v) => (Array.isArray(v) ? `[${v.map(canonical).join(',')}]`
  : isObj(v) ? `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canonical(v[k])}`).join(',')}}` : JSON.stringify(v));
function elementsById(doc) {
  const out = new Map();
  for (const s of arr(doc?.screens)) {
    if (typeof s?.id !== 'string') continue;
    for (const e of arr(s.elements)) if (isObj(e) && typeof e.id === 'string' && !out.has(e.id)) out.set(e.id, { e, screen: s.id });
  }
  return out;
}
function changedElements(doc, orig) {
  const before = elementsById(orig);
  return [...elementsById(doc)].filter(([id, { e }]) => !before.has(id) || canonical(before.get(id).e) !== canonical(e));
}

// The editor's rich text keeps these inline tags and colour as the only CSS property; anything else is
// mangled when the text is opened in the editor. Button text is plain.
const INLINE_TAGS = ['strong', 'em', 's', 'u', 'a', 'span', 'br'];
const TAG = /<\/?([a-zA-Z][a-zA-Z0-9-]*)/g;
const STYLE_ATTR = /style\s*=\s*"([^"]*)"/g;
const HTML_LIKE = /<\s*[a-zA-Z][^>]*>/;
function richTextReasons(e) {
  const p = isObj(e.props) ? e.props : {};
  const html = e.type === 'Text' && p.contentType === 'html' && typeof p.content === 'string' ? ['Text content', p.content]
    : e.type === 'CookieConsent' && typeof p.text === 'string' ? ['CookieConsent text', p.text] : null;
  const out = [];
  if (html) {
    const [where, content] = html;
    const tags = new Set([...content.matchAll(TAG)].map((m) => m[1].toLowerCase()).filter((t) => !INLINE_TAGS.includes(t)));
    for (const t of tags) out.push(`${where} uses <${t}> — only inline tags are allowed: ${INLINE_TAGS.map((x) => `<${x}>`).join(' ')}.`);
    for (const [, style] of content.matchAll(STYLE_ATTR)) {
      for (const decl of style.split(';')) {
        const property = decl.split(':')[0]?.trim().toLowerCase();
        if (property && property !== 'color') out.push(`${where} sets CSS "${property}" in a style attribute — "color" is the only allowed CSS property. Different font sizes/weights need separate elements.`);
      }
    }
  }
  if ((e.type === 'Button' || e.type === 'WalletButton') && typeof p.text === 'string' && HTML_LIKE.test(p.text)) {
    out.push(`${e.type} text is plain text only — markup is not rendered; remove the tags.`);
  }
  return out;
}

// What a {{name}} may name with no element behind it, synced from the site (kit/names.json): the replies
// the runtime writes and the variable namespaces. Without the file the placeholder check is skipped.
const RUNTIME_NAMES = (() => { try { return JSON.parse(readFileSync(`${KIT_DIR}names.json`, 'utf8')); } catch { return null; } })();
const PLACEHOLDER_NAME = /\{\{\s*([a-zA-Z0-9_.-]+)\s*\}\}/g;
function placeholderNames(v, into = new Set()) {
  if (typeof v === 'string') { for (const [, name] of v.matchAll(PLACEHOLDER_NAME)) into.add(name); }
  else if (Array.isArray(v)) v.forEach((x) => placeholderNames(x, into));
  // Validation messages use the validator's own {{value}} templating, not funnel variables.
  else if (isObj(v)) for (const [k, x] of Object.entries(v)) if (k !== 'validations') placeholderNames(x, into);
  return into;
}
function placeholderReasons(e, known, withCustom) {
  const out = [];
  for (const name of placeholderNames(e.props)) {
    if (known(name)) continue;
    if (name === 'countdown') {
      if (e.type !== 'Timer') out.push('{{countdown}} only works inside a Timer element\'s own text/buttonText — here it will render literally.');
      continue;
    }
    // A custom element may write variables the server knows from its manifest and the plugin does not.
    if (withCustom) continue;
    out.push(`placeholder "{{${name}}}" matches no input's customId, no element id, and no query.* parameter — it will render literally. Create the input first, reference an existing one, or replace the placeholder with literal copy.`);
  }
  return out;
}

// The ids the server's duplicate check counts: each element's id and the ids of its options, items
// and reviews. Returns id -> the screens it is on, for every id that occurs more than once.
const LIST_PROPS = ['options', 'items', 'reviews'];
function duplicateIds(doc) {
  const count = new Map(), on = new Map();
  for (const s of arr(doc?.screens)) {
    if (typeof s?.id !== 'string') continue;
    for (const e of arr(s.elements)) {
      if (!e || typeof e !== 'object') continue;
      const ids = [typeof e.id === 'string' ? e.id : ''];
      for (const p of LIST_PROPS) for (const x of arr(e.props?.[p])) if (x && typeof x === 'object') ids.push(String(x.id ?? ''));
      for (const id of ids.filter(Boolean)) {
        count.set(id, (count.get(id) ?? 0) + 1);
        if (!on.has(id)) on.set(id, []);
        if (!on.get(id).includes(s.id)) on.get(id).push(s.id);
      }
    }
  }
  return new Map([...on].filter(([id]) => count.get(id) > 1));
}

export function findings(doc, orig = null, { copy = false } = {}) {
  const out = [];
  const used = usedNames(doc);
  const screens = arr(doc?.screens);
  for (const s of screens) {
    const els = arr(s?.elements);
    for (const e of els) {
      for (const [rule, reason, part] of elementFindings(e, used, copy)) out.push({ rule, screen: s.id ?? null, element: e.id ?? null, reason, ...(part ? { part } : {}) });
    }
    if (s?.props?.type === 'upsell') {
      const kinds = new Set(els.flatMap((e) => ACTION_KEYS.map((k) => e?.props?.[k]?.type)));
      if (!kinds.has('checkout') || !kinds.has('navigate')) {
        out.push({ rule: 'outcome', screen: s.id ?? null, element: null, reason: 'an upsell screen needs an element whose action is checkout (accept) and one whose action navigates (decline)' });
      }
    }
  }
  // Like the server, judged against the design this save replaces: an id it already duplicated
  // passes, however its copies move; without design.orig.json there is nothing to judge against.
  if (orig) {
    const before = duplicateIds(orig);
    for (const [id, on] of duplicateIds(doc)) {
      if (before.has(id)) continue;
      out.push({ rule: 'duplicate id', screen: on.at(-1) ?? null, element: id, reason: `id "${id}" is used more than once (screens ${on.join(', ')}); the server refuses an id the design did not already duplicate: give the copy a new id` });
    }
    const all = elementsById(doc);
    const names = new Set([...all.keys(), ...[...all.values()].map(({ e }) => e.customId).filter((c) => typeof c === 'string' && c)]);
    const known = (n) => names.has(n) || RUNTIME_NAMES.replies.includes(n) || RUNTIME_NAMES.namespaces.some((ns) => n.startsWith(`${ns}.`));
    const withCustom = [...all.values()].some(({ e }) => CUSTOM_ELEMENT.test(String(e.type ?? '')));
    for (const [id, { e, screen }] of changedElements(doc, orig)) {
      for (const reason of richTextReasons(e)) out.push({ rule: 'rich text', screen, element: id, reason });
      if (RUNTIME_NAMES) for (const reason of placeholderReasons(e, known, withCustom)) out.push({ rule: 'placeholder', screen, element: id, reason });
    }
  }
  // Refused only when the save drops the finish screen the design had. A funnel that never had one is
  // not this save's doing: a save that adds or removes screens gets a warning (warn), which upload.mjs
  // prints and never refuses. The downloaded design judged against itself never finds either.
  const ids = (d) => JSON.stringify(arr(d?.screens).map((s) => s?.id).sort());
  const hasFinish = (d) => arr(d?.screens).some((s) => s?.props?.type === 'finish');
  if (orig && !hasFinish(doc) && hasFinish(orig)) {
    out.push({ rule: 'outcome', screen: null, element: null, reason: 'this save leaves no screen of type finish, and the design had one; keep a screen of type finish to mark the end of the funnel' });
  } else if (orig && !hasFinish(doc) && ids(orig) !== ids(doc)) {
    out.push({ rule: 'outcome', screen: null, element: null, warn: true, reason: 'this save adds or removes screens, and the funnel has no screen of type finish; mark the end of the funnel' });
  }
  return out;
}

/** "<rule> on screen <id>, element <id>", leaving out a missing screen or element. */
export const where = (f) => [f.rule, f.screen != null && ` on screen ${f.screen}`, f.element != null && `, element ${f.element}`].filter(Boolean).join('');

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  const file = process.argv[2];
  if (!file) {
    console.error('usage: node checks.mjs <design.json>');
    process.exit(2);
  }
  let doc;
  try { doc = JSON.parse(readFileSync(file, 'utf8')); } catch (e) {
    console.error(`cannot read ${file} as JSON: ${e.message}`);
    process.exit(1);
  }
  for (const f of findings(doc, null, { copy: isCopy(file) })) console.log(`${where(f)}: ${f.reason}`);
}
