#!/usr/bin/env node
// Validate a design with the kit (and check theme/themeId against design.orig.json next to it) and,
// only if both pass, PUT it to the upload URL.
//   node upload.mjs <design.json> <upload_url> [--allow-low-contrast] [--whole] [--warnings]
// Also refuses text/background pairs of the theme below WCAG AA (contrast.mjs); pass
// --allow-low-contrast only when the user asked for exactly those colours.
// Also refuses the save check findings (checks.mjs) that design.orig.json lacks and counts the others
// in one line (--warnings lists them); --whole, a missing design.orig.json or the .new-funnel marker
// judge every finding. With the .url-copy marker (a copy of a funnel from its link) a question whose
// answer nothing uses is no finding: the copy keeps the source's questions.
// Prints the HTTP status (expect 200), or the validation errors / HTTP error; exits non-zero on failure.
// After a successful upload it adds what the save touched (path-change.mjs), against design.orig.json:
//   path: touched | untouched
//   screens changed: <id>,<id>,… | all | none
// It also records what it sent to the link in funnelfox/.sent/ (sentFile), where the agents of a copy
// cannot write: before a copy saves an upload, the plugin checks that file's design.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { deepEqual } from '../../../hooks/lib.mjs';
import { sentFile } from '../../../hooks/walk-guard.mjs';
import { findings, isCopy, where } from './checks.mjs';
import { lowContrast } from './contrast.mjs';
import { KIT_DIR, kitMismatch } from './kit.mjs';
import { saveTouched } from './path-change.mjs';

const args = process.argv.slice(2);
const allowLowContrast = args.includes('--allow-low-contrast');
const whole = args.includes('--whole');
const listWarnings = args.includes('--warnings');
const [file, url] = args.filter((a) => !a.startsWith('--'));
if (!file || !/^https?:\/\//.test(url ?? '')) {
  console.error('usage: node upload.mjs <design.json> <upload_url> [--allow-low-contrast] [--whole] [--warnings]');
  process.exit(2);
}

let body, doc;
try {
  body = readFileSync(file);
  doc = JSON.parse(body);
} catch (e) {
  console.error(`not uploaded: cannot read ${file} as JSON: ${e.message}`);
  process.exit(1);
}

// The server refuses a changed theme snapshot or theme link against what funnel_design_get delivered;
// refuse it here first, with the same words. design.orig.json is that delivery (written by the hook or
// by the skill's manual steps); without it the server alone checks.
const themeErrors = [];
const origFile = join(dirname(file), 'design.orig.json');
if (existsSync(origFile)) {
  let orig = null;
  try { orig = JSON.parse(readFileSync(origFile, 'utf8')); } catch {}
  const fix = 'Put per-funnel look changes in localThemeOverrides; leave theme and themeId exactly as funnel_design_get delivered them (if the project theme changed since your read, re-read).';
  // Against design.orig.json only an edit can cause this (the server also catches a project theme
  // change since the read, and says so).
  if (orig && !deepEqual(orig.theme, doc?.theme)) themeErrors.push('theme: differs from what funnel_design_get delivered. Move those changes into localThemeOverrides and restore theme as delivered.');
  if (orig && (orig.themeId ?? null) !== (doc?.themeId ?? null)) themeErrors.push(`themeId: the theme link was changed. ${fix}`);
}
let refused = themeErrors.length > 0;
if (refused) console.error(themeErrors.join('\n'));

// Only pairs this edit made fail: a theme that already failed before is the user's, not this edit's.
const pair = (l) => l.replace(/ #\S+/g, '').replace(/ = .*/, '');
let origLow = [];
try { origLow = existsSync(origFile) ? lowContrast(JSON.parse(readFileSync(origFile, 'utf8'))).map(pair) : []; } catch {}
const low = lowContrast(doc).filter((l) => !origLow.includes(pair(l)));
if (low.length) {
  console.error(`low contrast (WCAG AA) on the rendered look:\n${low.map((l) => `  - ${l}`).join('\n')}\n` +
    'Pick a text colour that passes for each pair (often the dark text colour on a light or saturated fill), ' +
    'or a darker fill. Only if the user asked for exactly these colours, rerun with --allow-low-contrast and tell them.');
  if (!allowLowContrast) refused = true;
}

// validate.cjs is a CLI only (it reads argv and exits on load), so it runs as a child process and
// its report is relayed as-is: VALID on stdout with exit 0, or INVALID plus the errors on stderr.
const mismatch = kitMismatch(doc?.schemeVersion);
if (mismatch) {
  console.error(`local validation skipped: ${mismatch}; the server still validates on funnel_design_update`);
} else {
  const v = spawnSync(process.execPath, [`${KIT_DIR}validate.cjs`, file], { encoding: 'utf8', timeout: 30_000 });
  if (v.status !== 0) {
    process.stderr.write(v.stderr || v.error?.message || 'validator failed\n');
    if (/expected object, received (?:string|number)/.test(v.stderr ?? '')) {
      console.error('hint: a style value (and a len prop such as Timer duration) is an object like {"value":700} or {"unit":"px","value":12}; see "Value shapes" in references/props.md');
    }
    if (/received undefined/.test(v.stderr ?? '')) {
      console.error('hint: a required key is missing: add every key marked ! in references/props.md, also inside a required style group');
    }
    refused = true;
  }
}
// Save checks: refuse only what this save added; a finding the downloaded design already had is the
// funnel's, not this edit's. trust-funnel.mjs marks a funnel made from a template with funnel_create,
// whose first save must not keep the template's leftovers; a copy of a funnel is judged like any edit.
const marker = join(dirname(file), '.new-funnel');
let origDoc = null;
try { origDoc = existsSync(origFile) ? JSON.parse(readFileSync(origFile, 'utf8')) : null; } catch {}
// A Checkout finding is judged per payment provider: an old one of one provider hides no new one of another.
const key = (f) => `${f.rule}|${f.screen}|${f.element}|${f.part ?? ''}`;
const copy = { copy: isCopy(file) };
const oldKeys = new Set(whole || !origDoc || existsSync(marker) ? [] : findings(origDoc, origDoc, copy).map(key));
// Old findings are one count line by default: one line each made agents pipe the output to read it.
const old = [];
for (const f of findings(doc, origDoc, copy)) {
  if (f.warn) console.error(`warning: ${where(f)}: ${f.reason}`);
  else if (oldKeys.has(key(f))) old.push(`warning: ${where(f)}: ${f.reason} (already in the downloaded design)`);
  else { console.error(`refused: ${where(f)}: ${f.reason}`); refused = true; }
}
if (listWarnings) old.forEach((w) => console.error(w));
else if (old.length) console.error(`${old.length} finding${old.length === 1 ? ' was' : 's were'} already in the downloaded design, not from this edit; --warnings lists them`);

if (refused) {
  console.error('not uploaded: fix the errors above and run upload.mjs again');
  process.exit(1);
}

// The record of what went to this link goes before the upload, so a failed or cut-off upload leaves
// none, and comes back only once the upload is done.
const sent = sentFile(file, url);
if (sent) {
  try { rmSync(sent, { force: true }); } catch (e) {
    console.error(`not uploaded: the record of an earlier upload to this link could not be removed (${e.message})`);
    process.exit(1);
  }
}

try {
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body,
    signal: AbortSignal.timeout(60_000),
  });
  console.log(res.status);
  if (!res.ok) {
    console.error((await res.text()).slice(0, 500));
    process.exit(1);
  }
  if (sent) {
    try {
      mkdirSync(dirname(sent), { recursive: true });
      // Upload links last minutes: records older than a day go.
      for (const f of readdirSync(dirname(sent))) { const p = join(dirname(sent), f); if (Date.now() - statSync(p).mtimeMs > 864e5) rmSync(p, { force: true }); }
      writeFileSync(sent, JSON.stringify({ file: resolve(file), sha256: createHash('sha256').update(body).digest('hex') }));
    } catch (e) {
      console.error(`warning: this upload could not be recorded (${e.message}); during a copy, funnel_design_update refuses it`);
    }
  }
  const { path, screens } = saveTouched(doc, origDoc);
  console.log(`path: ${path ? 'touched' : 'untouched'}\nscreens changed: ${screens === 'all' ? 'all' : screens.join(',') || 'none'}`);
  rmSync(marker, { force: true });
} catch (e) {
  console.error(`upload failed: ${e.cause?.message ?? e.message}`);
  process.exit(1);
}
