// Loaded by sandbox.mjs before a copy's script: the script gets only the Node modules a build uses (no
// network, process, thread, module-loader or debugger module), no network globals, no way to stop or
// signal other programs, and no hard links. Node 25 and newer also refuse the network themselves; on
// earlier versions this is the bar, together with the permission model.
import { syncBuiltinESMExports } from 'node:module';
import fs from 'node:fs';
import Module from 'node:module';

const ALLOWED = new Set([
  'assert', 'assert/strict', 'async_hooks', 'buffer', 'console', 'constants', 'crypto', 'events', 'fs', 'fs/promises',
  'os', 'path', 'path/posix', 'path/win32', 'perf_hooks', 'process', 'punycode', 'querystring', 'readline',
  'readline/promises', 'stream', 'stream/consumers', 'stream/promises', 'stream/web', 'string_decoder', 'timers',
  'timers/promises', 'url', 'util', 'util/types', 'zlib',
]);
const denied = (what) => Object.assign(new Error(`FunnelFox sandbox: a copy's script does not use ${what}`), { code: 'ERR_ACCESS_DENIED' });
const builtin = (id) => String(id).replace(/^node:/, '');
const isBuiltin = (id) => String(id).startsWith('node:') || Module.isBuiltin(String(id));
const check = (id) => { if (isBuiltin(id) && !ALLOWED.has(builtin(id))) throw denied(`node:${builtin(id)}`); };

Module.registerHooks({
  resolve(specifier, context, next) {
    check(specifier);
    const r = next(specifier, context);
    if (r?.url?.startsWith('node:')) check(r.url);
    return r;
  },
});
const load = Module._load;
Module._load = function (request, ...rest) { check(request); return load.call(this, request, ...rest); };

const lock = (obj, key, value) => Object.defineProperty(obj, key, { value, writable: false, configurable: false, enumerable: false });
const refuse = (what) => () => { throw denied(what); };
const getBuiltin = process.getBuiltinModule?.bind(process);
lock(process, 'getBuiltinModule', (id) => { check(id); return getBuiltin(id); });
for (const k of ['registerHooks', 'register']) lock(Module, k, refuse('module hooks'));
for (const k of ['kill', '_kill', '_debugProcess', '_debugEnd', '_startProfilerIdleNotifier', 'setuid', 'setgid', 'seteuid', 'setegid', 'setgroups', 'initgroups', 'dlopen', 'binding', '_linkedBinding']) {
  if (k in process) lock(process, k, refuse(`process.${k}`));
}
for (const k of ['fetch', 'WebSocket', 'EventSource', 'XMLHttpRequest']) {
  if (k in globalThis) lock(globalThis, k, undefined);
}
// A hard link would let a later write change a file outside the funnel folders.
for (const k of ['link', 'linkSync']) lock(fs, k, refuse(`fs.${k}`));
lock(fs.promises, 'link', refuse('fs.promises.link'));
syncBuiltinESMExports();
