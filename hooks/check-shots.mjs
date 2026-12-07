#!/usr/bin/env node
// PostToolUse on task_get: when the answer is a finished funnel walk, save its pictures to
// funnelfox/<funnel_id>/check/<version>/<screen_id>.png (and <screen_id>-full.png for the full page)
// under the project dir, keep the three newest version folders, and tell the model which files it
// saved and which screens it did not save, and why. Only https answers of type image/png are saved,
// and only for plain ids, so a result cannot write outside that folder.
// Fails open: any problem → exit 0 with no output.
import { mkdirSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SAFE_ID, emit, findResult, funnelDir, readStdin } from './lib.mjs';

const PARALLEL = 6;
const FILE_MS = 20_000;
// Well under the hook's 120 s timeout, so the note still goes out.
const DEADLINE_MS = 100_000;
const KEEP = 3;

/** The PNG bytes at url, or why it was not saved. */
async function download(url, fetch, signal) {
  if (!/^https:\/\//i.test(String(url))) return { why: 'not an https link' };
  try {
    const res = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(FILE_MS)]) });
    if (!res.ok) return { why: `HTTP ${res.status}` };
    if (!/^image\/png\b/i.test(res.headers.get('content-type') ?? '')) return { why: 'not a PNG' };
    return { bytes: Buffer.from(await res.arrayBuffer()) };
  } catch (e) {
    return { why: ['TimeoutError', 'AbortError'].includes(e?.name) ? 'timed out' : 'download failed' };
  }
}

/** Remove all but the KEEP newest version folders under check/. */
function prune(checkDir) {
  const dirs = readdirSync(checkDir, { withFileTypes: true }).filter((d) => d.isDirectory())
    .map((d) => ({ path: join(checkDir, d.name), mtime: statSync(join(checkDir, d.name)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime);
  for (const d of dirs.slice(KEEP)) rmSync(d.path, { recursive: true, force: true });
}

/** The note for the model about the pictures of a walk result in `input`, or null when it holds none. */
export async function checkShots(input, { fetch = globalThis.fetch } = {}) {
  const walk = findResult(input.tool_response, (v) => typeof v.verdict === 'string' && Array.isArray(v.screens));
  if (!walk) return null;
  const funnelId = String(walk.funnel_id ?? ''), version = String(walk.version ?? '');
  if (!SAFE_ID.test(funnelId) || !SAFE_ID.test(version)) {
    return 'No picture of this check was saved: the funnel id or the version in the result is not a plain id (letters, digits, _ and -). Its screens were not looked at.';
  }

  const checkDir = join(funnelDir(input, funnelId), 'check');
  const dir = join(checkDir, version);
  const notSaved = [];
  const jobs = [];
  // The main pictures first: the reviewer opens a full page only when its lower part decides a fault.
  const full = [];
  for (const s of walk.screens) {
    const id = String(s?.screen_id ?? '');
    if (!SAFE_ID.test(id)) { notSaved.push(`screen ${JSON.stringify(id)}: not a plain id`); continue; }
    jobs.push({ label: `screen ${id}`, file: `${id}.png`, url: s.url });
    if (s.full_url != null) full.push({ label: `screen ${id}, full page`, file: `${id}-full.png`, url: s.full_url });
  }
  jobs.push(...full);

  const saved = [];
  const deadline = AbortSignal.timeout(DEADLINE_MS);
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const job = jobs[next++];
      const { bytes, why } = await download(job.url, fetch, deadline);
      if (why) { notSaved.push(`${job.label}: ${why}`); continue; }
      mkdirSync(dir, { recursive: true });
      writeFileSync(join(dir, job.file), bytes);
      saved.push(job.file);
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));

  const lines = [];
  if (saved.length) {
    prune(checkDir);
    const order = new Map(jobs.map((j, i) => [j.file, i]));
    saved.sort((a, b) => order.get(a) - order.get(b));
    lines.push(`The FunnelFox plugin saved the pictures of this check in ${dir}:`, ...saved.map((f) => `  ${f}`));
  } else {
    lines.push(`No picture of this check was saved (folder ${dir}). Its screens were not looked at.`);
  }
  if (notSaved.length) lines.push('Not saved:', ...notSaved.map((n) => `  - ${n}`));
  return lines.join('\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === realpathSync(process.argv[1])) {
  try {
    const note = await checkShots(await readStdin());
    if (note) emit({ hookEventName: 'PostToolUse', additionalContext: note });
  } catch {}
}
