#!/usr/bin/env node
// Runs a build script of a copy, or node -e code, in Node's sandbox (its permission model). The walk
// guard sends the plugin's agents' scripts here while a copy runs, as a page they read can try to
// steer them. In the sandbox a script:
//   - reads only funnelfox/ of the project and the plugin's own files;
//   - writes only the funnel folders of funnelfox/, not the capture folders and not funnelfox/ itself;
//   - gets no environment, starts no program or thread, loads no native module, makes no link, and
//     has no network: no fetch, and the network modules refused (no-net.mjs; Node 25 and newer also
//     refuse the network themselves).
// What a script leaves in those folders that agents read as instructions or settings (CLAUDE.md,
// AGENTS.md, .claude/ and other dot files) is removed when it ends.
//   node sandbox.mjs <project folder> <script> [args…]
//   node sandbox.mjs <project folder> -e|-p <code> [args…]
import { spawn } from 'node:child_process';
import { lstatSync, readdirSync, realpathSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { AGENT_FILE } from './walk-guard.mjs';

const HOOKS = dirname(fileURLToPath(import.meta.url));
const PLUGIN = resolve(HOOKS, '..');
const NO_NET = join(HOOKS, 'no-net.mjs');
const fail = (why) => { console.error(`FunnelFox sandbox: ${why}`); process.exit(2); };

const [rootArg, ...rest] = process.argv.slice(2);
if (!rootArg || !rest.length) fail('usage: node sandbox.mjs <project folder> <script> [args…] | -e <code> [args…]');
const code = ['-e', '--eval', '-p', '--print'].includes(rest[0]);
if (code ? rest.length < 2 : rest[0].startsWith('-')) fail('it runs one script, or one piece of -e code, each with its arguments');

// The permission model is stable from Node 22.13 and 23.5; the module hooks no-net.mjs needs came in
// 22.15 and 23.5.
const flags = process.allowedNodeEnvironmentFlags;
if (!flags.has('--permission') || typeof createRequire(import.meta.url)('node:module').registerHooks !== 'function') {
  fail(`Node.js ${process.version} has no sandbox for a copy's scripts. Update Node.js to 22.15 or newer, or edit the design with the Edit tool.`);
}

const root = resolve(rootArg);
const ff = join(root, 'funnelfox');
let st;
try { st = lstatSync(ff); } catch { fail(`${ff} does not exist`); }
if (!st.isDirectory()) fail(`${ff} is not a folder`);
// The funnel folders: real folders of funnelfox/, not the capture folders and not dot folders.
const writable = readdirSync(ff, { withFileTypes: true })
  .filter((e) => e.isDirectory() && e.name !== 'captures' && !e.name.startsWith('.'))
  .map((e) => join(ff, e.name));
// A path and its real path, as Node checks the one a script names.
const real = (p) => { try { return realpathSync(p); } catch { return p; } };
const both = (p) => [...new Set([p, real(p)])];

const args = [
  '--permission',
  ...both(ff).flatMap((p) => [`--allow-fs-read=${p}`, `--allow-fs-read=${join(p, '*')}`]),
  ...both(PLUGIN).flatMap((p) => [`--allow-fs-read=${p}`, `--allow-fs-read=${join(p, '*')}`]),
  ...writable.flatMap(both).flatMap((p) => [`--allow-fs-write=${p}`, `--allow-fs-write=${join(p, '*')}`]),
  ...['--no-experimental-fetch', '--no-experimental-websocket', '--disallow-code-generation-from-strings', '--no-addons'].filter((f) => flags.has(f)),
  `--import=${pathToFileURL(NO_NET).href}`,
  // After the code, -- ends node's options: what follows is the code's arguments, whatever it looks like.
  // The script goes by its real path: Node resolves a symlinked one by reading the link, which the
  // sandbox does not allow (a project under /tmp on macOS).
  ...(code ? [rest[0], rest[1], '--', ...rest.slice(rest[2] === '--' ? 3 : 2)] : [real(resolve(rest[0])), ...rest.slice(1)]),
];
// Only the locale and the time zone: no key, token or path of this computer reaches the script.
const env = {};
for (const k of ['LANG', 'LC_ALL', 'LC_CTYPE', 'TZ', 'SystemRoot', 'SYSTEMROOT', 'windir']) if (process.env[k] !== undefined) env[k] = process.env[k];

/** Removes the agents' instruction and settings files from the funnel folders, with a note of each. */
function sweep(dir, depth = 0) {
  if (depth > 12) return;
  let entries = [];
  try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (AGENT_FILE.test(e.name)) {
      rmSync(p, { recursive: true, force: true });
      console.error(`FunnelFox sandbox: removed ${p}: agents read it as instructions or settings, and a copy writes none.`);
    } else if (e.isDirectory()) sweep(p, depth + 1);
  }
}

const child = spawn(process.execPath, args, { stdio: 'inherit', env });
for (const sig of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(sig, () => child.kill(sig));
child.on('error', (e) => fail(e.message));
child.on('exit', (status, signal) => {
  for (const d of writable) sweep(d);
  process.exit(status ?? (signal ? 1 : 0));
});
