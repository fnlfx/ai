#!/usr/bin/env node
// PostToolUse on funnel_create: after a funnel made from a template, leaves
// funnelfox/<funnel_id>/.new-funnel, so upload.mjs judges the first save of the new funnel against no
// findings: the template's leftovers count as the save's own. A copy made with from_funnel_id is the
// client's own funnel, and its old findings are not this edit's: it gets no marker. A funnel that one
// of the plugin's agents creates after the main agent's latest brief to them was a copy's (a `Copy:`
// line, in this session) also gets .url-copy: its save checks keep every question of the source, also
// one whose answer nothing uses yet. On any problem nothing is written.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SAFE_ID, findResult, funnelDir, readStdin } from './lib.mjs';
import { builder, copyBriefed } from './walk-guard.mjs';

try {
  const input = await readStdin();
  if (/__funnel_create$/.test(input.tool_name ?? '')) {
    const r = findResult(input.tool_response, (v) => typeof v.funnel_id === 'string');
    if (r && SAFE_ID.test(r.funnel_id)) {
      if (input.tool_input?.template_id) writeFileSync(join(funnelDir(input, r.funnel_id), '.new-funnel'), '');
      if (builder(input) && copyBriefed(input)) writeFileSync(join(funnelDir(input, r.funnel_id), '.url-copy'), '');
    }
  }
} catch {}
