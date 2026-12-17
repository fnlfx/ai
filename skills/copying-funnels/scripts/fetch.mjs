#!/usr/bin/env node
// Downloads a picture of a walked funnel into a funnel folder, to look at it up close.
//   node fetch.mjs <file> <link>
// It opens only http and https links of public sites: each step, a redirect included (at most 3),
// looks up the host and refuses an address on this computer or the local network, and connects to
// the address it checked, so a name that points elsewhere a moment later is not followed. At most
// 25 MB within 30 seconds; the file appears only when all of it arrived. It connects directly, not
// through a proxy. FUNNELFOX_WALK_LOCAL=1 lets it open local addresses, as it lets a walk.
// While a copy runs, the plugin lets its agents download only a link the walk saw or FunnelFox gave.
import { lookup as dnsLookup } from 'node:dns';
import { mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import { dirname, resolve } from 'node:path';
import { localHost, privateAddress } from '../../../hooks/walk-guard.mjs';

const MAX = 25 << 20;
const HOPS = 3;
const LOCAL = 'it never opens an address on this computer or the local network';
const local = process.env.FUNNELFOX_WALK_LOCAL === '1';

const fail = (why) => { console.error(`not downloaded: ${why}`); process.exit(1); };
const [file, link, ...extra] = process.argv.slice(2);
if (!file || !link || extra.length) {
  console.error('usage: node fetch.mjs <file> <link>');
  process.exit(2);
}
setTimeout(() => fail('it took over 30 seconds'), 30_000).unref();

/** The lookup of each connection: a host with an address on this computer or the local network is refused. */
function lookup(host, options, done) {
  dnsLookup(host, { ...options, all: true }, (err, all) => {
    if (err) return done(err);
    if (!all.length) return done(new Error(`${host} has no address`));
    if (!local && all.some((a) => privateAddress(a.address))) return done(new Error(LOCAL));
    return options?.all ? done(null, all) : done(null, all[0].address, all[0].family);
  });
}

function get(url, hops) {
  return new Promise((ok, no) => {
    let u;
    try { u = new URL(url); } catch { return no(new Error('the link is not a web address')); }
    if (!/^https?:$/.test(u.protocol)) return no(new Error('it opens only http and https links'));
    if (u.username || u.password) return no(new Error('the link carries a user name or a password'));
    if (!local && localHost(u.hostname)) return no(new Error(LOCAL));
    const headers = { accept: 'image/*,*/*;q=0.8', 'user-agent': 'Mozilla/5.0' };
    const req = (u.protocol === 'https:' ? https : http).get(u, { lookup, headers, timeout: 20_000 }, (res) => {
      const code = res.statusCode ?? 0;
      if (code >= 300 && code < 400 && res.headers.location) {
        res.resume();
        if (hops >= HOPS) return no(new Error(`it follows at most ${HOPS} redirects`));
        let next;
        try { next = new URL(res.headers.location, u).href; } catch { return no(new Error('a redirect to something that is not a web address')); }
        return get(next, hops + 1).then(ok, no);
      }
      if (code !== 200) { res.resume(); return no(new Error(`the server answered ${code}`)); }
      if (Number(res.headers['content-length']) > MAX) { res.destroy(); return no(new Error('it is over 25 MB')); }
      const parts = [];
      let size = 0;
      res.on('data', (c) => { size += c.length; if (size > MAX) res.destroy(new Error('it is over 25 MB')); else parts.push(c); });
      res.on('end', () => ok(Buffer.concat(parts)));
      res.on('error', no);
    });
    req.on('timeout', () => req.destroy(new Error('the server sent nothing for 20 seconds')));
    req.on('error', no);
  });
}

try {
  const body = await get(link, 0);
  const out = resolve(file);
  mkdirSync(dirname(out), { recursive: true });
  const part = `${out}.${process.pid}.part`;
  try {
    writeFileSync(part, body, { flag: 'wx' });
    renameSync(part, out);
  } finally { rmSync(part, { force: true }); }
  console.log(`saved ${file} (${Math.max(1, Math.round(body.length / 1024))} KB)`);
  process.exit(0);
} catch (e) {
  fail(e.message);
}
