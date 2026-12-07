#!/usr/bin/env node
// PreToolUse on Bash: lets a funnel check run without a permission prompt. The check waits between
// retries of a busy check service, runs the save checks on the downloaded design and reads the view
// of a screen. Approves exactly `sleep <n>` with a whole number of seconds from 1 to 60,
// `node <this plugin's checks.mjs> funnelfox/<funnel_id>/design.json` and
// `node <this plugin's index.mjs> funnelfox/<funnel_id>/design.json --screen <id|n> [...]` with a plain
// funnel id and plain screen selectors and nothing else on the line; anything else (a second command,
// a pipe, a redirect, $(…), another file) gets no answer and the normal permission rules apply.
import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SAFE_ID, emit, readStdin } from './lib.mjs';

const DIR = 'skills/editing-funnels/scripts';
const SCRIPTS = ['checks.mjs', 'index.mjs'];

/** The spellings of this plugin's checks.mjs and index.mjs paths the agent may use, each to its file name. */
export function scriptPaths(env = process.env) {
  const paths = new Map();
  for (const name of SCRIPTS) {
    const own = fileURLToPath(new URL(`../${DIR}/${name}`, import.meta.url));
    paths.set(own, name);
    try { paths.set(realpathSync(own), name); } catch {}
    if (env.CLAUDE_PLUGIN_ROOT) paths.set(`${env.CLAUDE_PLUGIN_ROOT.replace(/\/+$/, '')}/${DIR}/${name}`, name);
  }
  return paths;
}

// A shell word that stays literal: pieces of plain characters, '…' with no quote inside, or "…"
// without $ ` \ " !.
const WORD = /^(?:[A-Za-z0-9_\-./:%=+,@]|'[^'\n]*'|"[^"$`\\!\n]*")+$/;
// Splits on spaces and tabs outside quotes; anything left over (a newline, an unclosed quote) fails.
const TOKEN = /(?:[^\s'"]|'[^']*'|"[^"]*")+/g;
// The value the shell passes for a WORD: quotes removed piece by piece, as in "a"'b'c → abc.
const literal = (w) => w.replace(/'([^']*)'|"([^"]*)"/g, (_, s, d) => s ?? d);

/**
 * True when `command` is exactly `sleep <1-60>`, `node <checks.mjs> funnelfox/<id>/design.json` or
 * `node <index.mjs> funnelfox/<id>/design.json --screen <id|n> [...]`.
 */
export function approves(command, paths) {
  const line = String(command ?? '').trim();
  if (!/^[ \t]*$/.test(line.replace(TOKEN, ''))) return false;
  const words = line.match(TOKEN) ?? [];
  if (!words.every((w) => WORD.test(w))) return false;
  const [cmd, a, b, ...rest] = words.map(literal);
  if (cmd === 'sleep') return b === undefined && /^[1-9]\d?$/.test(a ?? '') && Number(a) <= 60;
  if (cmd !== 'node') return false;
  const [top, id, file, ...more] = String(b ?? '').split('/');
  if (top !== 'funnelfox' || !SAFE_ID.test(id ?? '') || file !== 'design.json' || more.length) return false;
  const script = paths.get(a);
  if (script === 'checks.mjs') return !rest.length;
  const [flag, ...screens] = rest;
  return script === 'index.mjs' && flag === '--screen' && screens.length > 0 && screens.every((s) => SAFE_ID.test(s));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  try {
    const input = await readStdin();
    if (input.tool_name === 'Bash' && approves(input.tool_input?.command, scriptPaths())) {
      emit({ hookEventName: 'PreToolUse', permissionDecision: 'allow', permissionDecisionReason: 'FunnelFox check: a wait, the save checks or a screen view' });
    }
  } catch {}
}
