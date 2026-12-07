---
name: start
description: Your first FunnelFox result in two minutes. Pick a funnel, then get a conversion review, a copy rewrite in a new tone or a rebrand to your colors, checked on the FunnelFox server with pictures of its screens. Checks your sign-in first.
argument-hint: "[funnel name] [review | tone <tone> | rebrand <colors>]"
disable-model-invocation: true
allowed-tools: mcp__plugin_funnelfox_funnelfox__project_info mcp__plugin_funnelfox_funnelfox__project_list mcp__plugin_funnelfox_funnelfox__funnel_list mcp__plugin_funnelfox_funnelfox__funnel_get
---

# First win with FunnelFox

The user just installed the plugin. Get them from nothing to a visible result fast: few questions,
few tool calls, short messages. What they typed after the command: `$ARGUMENTS`. It may name a
funnel, an action, or both; skip every question it already answers.

## 1. Signed in?

The FunnelFox tools are the `mcp__plugin_funnelfox_funnelfox__*` ones. If they are missing, only an
`authenticate` tool is there, or the first call fails with an auth error (401, unauthorized,
needs authentication), stop and reply only:

> One step first: sign in to FunnelFox. Run `/mcp`, choose **plugin:funnelfox:funnelfox**, then
> **Authenticate**, and approve in the browser. Then run `/funnelfox:start` again.

Do not call `authenticate` yourself and do not show the raw error.

If a tool is refused for a missing permission later (`funnel_create` needs `funnel:edit`), say in
one line which permission is missing and how to add it: `/mcp` → **plugin:funnelfox:funnelfox** →
**Clear authentication**, then **Authenticate** again and tick it.

## 2. Pick a funnel

Call `project_list`. With several projects, pass each `project_id` to `funnel_list` (up to 5
projects; beyond that ask which project first). If the argument names a funnel, use `funnel_list`'s
`title` filter and go on if exactly one matches. Otherwise show at most 10 funnels as a numbered
list: title, and the project name when there are several projects. No ids. Ask which one.

No funnels at all: say so, and that they can create one in the FunnelFox dashboard, then stop.

## 3. Offer three actions

For the chosen funnel, offer exactly these (skip if the argument already chose one):

1. **Review it for conversion** (fastest, changes nothing): a check of the funnel with pictures of
   its screens, then the top fixes.
2. **Rewrite the copy in a new tone**: ask the tone if they did not say it (playful, premium, calm…).
3. **Rebrand it to your colors**: ask for the colors (hex codes or a brand name) and, optionally, a font.

## 4. Do it

Load the editing-funnels skill: its `references/check.md` says how to run the check and what the
reply says about it. The `designer` subagent does the funnel work. Brief it with the funnel's id
and title, the user's words verbatim, and the lines below; the editing-funnels and
designing-funnels skills tell it how.

- **Review:** first run the check of `references/check.md`, `Asked by: user`, on the funnel's
  latest saved version. Then brief the designer: "Design review only, do not save. Give the 3
  fixes most likely to raise conversion, each with the screen's visible title, what is wrong and
  the concrete change. Weigh these findings of the check:", followed by the reviewer's criticals,
  warnings and screens nobody looked at. When the reviewer reports `Unsaved edits:`, first ask the
  question of "Changes that were never saved" in `references/check.md`. When the check did not run
  for another reason, brief it without findings. Take no other action.
- **Tone or rebrand:** first call `funnel_create` with `from_funnel_id` and the title
  `<original title> (<tone or brand> draft)`, so the user's funnel stays untouched. Brief the
  designer on the new funnel id, not the original. Then follow `references/check.md` for its
  report: a tone rewrite or a rebrand changes several screens, so they are looked at.

If the funnel is in an older design format (`precondition_failed` about the scheme, from any tool),
stop and reply only this, with `[Title](editor_url)` from `funnel_get`:

> [Title](editor_url) uses an older design format. Open it in the FunnelFox editor, make any small
> edit and let it save (no publish needed), then run `/funnelfox:start` again.

## 5. Show the result

Reply in under ~15 lines:

- What was found or changed, by visible screen titles and text. A review: what the check found,
  then the three fixes.
- The pictures: the PNG files in the folder of the reviewer's `Pictures:` line, as paths the user
  can open. When there are none, do not retry or troubleshoot: say in one line why (the check did
  not run, or no picture was saved), and still give the rest, so the user can preview it in the
  editor.
- Ready, not ready or not checked, as `references/check.md` says under "The reply".
- Review: "Nothing changed yet. Want me to apply these fixes? I'll work on a copy and look at the
  changed screens." Applying works like a tone rewrite: on a copy, then what the check reference
  says for the designer's report.
- Tone or rebrand: "Saved as an unpublished copy. Your original funnel is untouched."
- A link to open it in the FunnelFox editor: `[Title](editor_url)`, with the `editor_url` from
  `funnel_create`, `funnel_design_get` or `funnel_get`. Never build the URL yourself.
- One line on what to try next: another of the three actions, or any change in plain words.
