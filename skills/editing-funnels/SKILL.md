---
name: editing-funnels
description: How to read, check and change a FunnelFox funnel design safely with the FunnelFox MCP tools. Use whenever the user asks to look at, check, change, fix, copy or restructure a FunnelFox funnel or any part of one (screens, paywalls, quiz questions and options, copy and text, prices and plans, buttons, navigation and branching, visibility rules, legal text, colours, fonts and rebrands), or when funnel_design_get or funnel_design_update is involved.
---

# Editing a FunnelFox funnel

A funnel design is one JSON document (up to several MB). You work on it as a local file with scripts;
the document never enters the conversation. Scripts live in this skill's base directory:
`scripts/index.mjs` (structure index), `scripts/upload.mjs` (validate, then upload) and
`kit/validate.cjs` (the editor's validator).

**In the main conversation, when the `designer` subagent does the funnel work:**

- Read `funnelfox/<funnel_id>/index.txt` first, if it exists, before you brief the designer or
  answer a structural question ("is there a paywall?", "what is the last screen?"). The plugin's
  hook writes it on every `funnel_design_get`: a screen-by-screen overview (screen types, plans,
  options, navigation), a few KB.
- Never read or query `design.json` yourself, not even to double-check a report. Trust the report
  or send the designer a follow-up. The one exception is the build check of the funnel-strategy
  skill, which reads single fields as that skill says.
- Relay the designer's **To replace**, **Compliance** and **Needs a decision** lines with each
  figure's exact text. Never summarise them.
- Brief it with the funnel id or name, the project as `Project: <name> (<project_id>)` (find the
  id with `project_list` when you do not have it), the user's goal verbatim and facts you know. Add
  no requirements or constraints the user did not state.
- After the designer reports a save, follow `references/check.md` for its `Path:` and
  `Changed screens:` lines: the check, a look at the changed screens, or the offer "Run the
  check?". When the user asks for a check, run it the same way. Never relay the agent-only lines
  of the designer and the reviewer that `references/check.md` names: they are for you.
- Reply to the user as step 7 says: the funnel as `[Title](editor_url)`, screens and elements by
  their visible title or text, no ids or version numbers.

## Workflow

Aim for few turns: every tool call costs seconds. When several reads are independent, do them in
one `node -e` script that prints all of them.

1. **Find the funnel.** `funnel_list` resolves names to ids. `project_id` is the id from
   `project_list` (filter by name with `query`), never the project's alias.
2. **Get it.** Call `funnel_design_get`. If the funnelfox plugin's hook is active, a note follows the
   result with the local path (`funnelfox/<funnel_id>/design.json`), the version and the structure
   index. Use it: do not download again and do not re-run the index overview. Without that note, do
   it yourself:
   ```sh
   curl -fsS --create-dirs -o funnelfox/<funnel_id>/design.json "<download_url>"
   curl -fsS -o funnelfox/<funnel_id>/design.orig.json "<download_url>"   # untouched copy for diffs
   node <skill dir>/scripts/index.mjs funnelfox/<funnel_id>/design.json
   ```
   Keep a separate directory per funnel; never use shared fixed names like `/tmp/design.json`.
   Below, `design.json` means that file.
3. **Pick the screens** the goal touches from the index. Look at the screen you will edit with
   `node <skill dir>/scripts/index.mjs design.json --screen <screen id or n>` (a plain number: an
   unquoted `#` starts a shell comment). It shows element ids,
   types, text previews, `LEGAL` marks, nesting and navigation. Print raw JSON only for the one
   element you are about to change:
   `jq -c '.screens[] | select(.id=="S") | .elements[] | select(.id=="E")' design.json`.
   Which prop or style key controls something (colours, background image, padding, fonts, button
   look): `references/props.md`. Its first 16 lines explain the `!` marks of required keys and the
   value shapes, so read them once before writing props or styles; each type's section marks its
   own `!` keys. Never query or read `kit/prototype.schema.json`.
4. **Edit only what the goal needs.** Change the file in place with a short `node` script
   (see below). Keep every id you did not create, keep `schemeVersion`, and leave other screens alone.
5. **Upload:** `node <skill dir>/scripts/upload.mjs design.json "<upload_url>"`. It validates the file
   with the kit and uploads it only if it is valid. On success it prints `200`, then two lines:
   `path: touched` or `path: untouched`, whether the save changed a path (navigation, a branch, a
   condition, the screens or their order, the first screen, what a question records or requires,
   a custom element, or Raw code that navigates or reads answers), and `screens changed:` with the
   ids of the screens the save changed, `all` (the funnel's own look changed) or `none`. Otherwise
   it prints the validation errors or the HTTP error, uploads nothing, and exits non-zero. Fix and
   run it again. There is no separate validate step.
   It also refuses what your edit would leave broken, one line per finding:
   `refused: <rule> on screen <id>, element <id>: <reason>`. Fix the finding, not the check:
   - a `{{…}}` or a template name ("APP NAME", "APP LOGO") in an `h1` or `h2` Text: write the
     headline without it (an answer can be played back in a line below);
   - a question whose answer nothing uses: use the answer (copy, a branch, a visibility rule, a
     custom element's `ref` prop) or remove the question;
   - a checkout provider without `successAction`, or without a `failActions` entry where its payment
     form reports a decline (`references/logic.md`), an upsell without both an accept and a
     decline, or a save that drops the design's `finish` screen: give the outcome its destination,
     or mark the end. A funnel that never had a `finish` screen gets a warning when the save adds
     or removes screens, not a refusal;
   - an element, option, item or review id the save puts twice: give the copy a new id;
   - in an element the save adds or changes, rich text the editor cannot keep: a tag other than
     `strong`, `em`, `s`, `u`, `a`, `span`, `br`, CSS other than `color` in a `style` attribute, or
     markup in a Button's text (`references/content.md`): another size or weight is its own element;
   - in an element the save adds or changes, a `{{name}}` that no answer, element or `query.*`
     parameter fills, or `{{countdown}}` outside a Timer: name an existing answer or write the words.
   Only findings the downloaded design did not have refuse. Older ones print as one count line
   (`--warnings` lists each): leave them unless the goal touches them, and give the count in your
   report. A funnel
   created from a template with `funnel_create` in this session is judged whole on its first save,
   so template leftovers refuse; a copy made with `from_funnel_id` is judged like any edit. `--whole` judges the whole design by hand, for example when you saved a new
   funnel's design yourself.
6. **Save:** `funnel_design_update` with `funnel_id`, `version` and `upload_id` from step 2. The
   server validates again. Send `dry_run: true` first only for bulk or
   structural edits (adding, removing or moving screens, rewiring navigation across screens, edits
   on many screens). A single-element change goes straight to the real save.
7. **Report** which screens and elements changed, anything you repaired that was broken before, and
   that the save is a new **unpublished** version. Nothing is live until someone publishes it in the
   FunnelFox editor. Name the funnel as `[Title](editor_url)` when the tool gave an editor_url and
   describe screens and elements by their visible title or text (the Intro screen's "Get started"
   button). No funnel, screen, element or upload ids or version numbers in anything meant for the
   user; ids belong only in tool calls and briefs between agents.

### Editing recipes

```sh
node -e '
const fs = require("fs"), f = process.argv[1], d = JSON.parse(fs.readFileSync(f, "utf8"));
const s = d.screens.find((s) => s.id === "S");
s.elements.find((e) => e.id === "E").props.content = "New heading";
fs.writeFileSync(f, JSON.stringify(d));' funnelfox/<funnel_id>/design.json
```

A script too long for `node -e` (a build or a check) is written with the Write tool under
`funnelfox/<funnel_id>/`, never in `/tmp` or another folder.

Find things with `jq` (read-only), for example every button text on a screen:
`jq -r '.screens[] | select(.id=="S") | .elements[] | select(.type=="Button") | "\(.id) \(.props.text)"' design.json`.

**Bulk edits** (every button, all copy, many screens): write one script that loops over
`d.screens` and changes exactly the targeted fields. Never hand-edit dozens of screens through the
conversation. Verify the result with one `node -e` check script (or `--screen` on a sample screen) and
`upload.mjs`, not by reading the file.

**Add a language:** `locale_create` with the funnel, a country and a language adds the locale (the
same as **Add locale** in the editor) and returns its id and the new version; `funnel_get` lists a
funnel's locales under `locales`. Download the design at that version and write the translations in
`locales["<locale id>"].strings`, a flat map from key to translated text: `<element id>.<props path>`
(e.g. `el_ab12.content`), `__screen.<screen id>.<path>`, `__funnel.<path>`. A key left out shows the
default text. Save with `funnel_design_update` as usual. Never ask the user to add the locale by hand.

**New funnel from a template:** `template_list`, then `funnel_create` with `template_id` and a title.
The template gives the starting layout only: replace every word, picture, link and placeholder
name it brings, and remove its screens the goal does not need (designing-funnels).

**Add a standard screen** (question, social proof, loader, email, paywall, checkout…): start from
`screen_template_list`/`screen_template_get`. The returned `screen` is complete and has fresh ids:
follow `meta.instructions` (they override generic habits), insert it into `screens[]` and `tree`,
then adapt the copy to the product. The template gives a layout only: reshape, merge or drop its
elements to fit the goal (`__llm.legal` elements stay); keep none just because it came with the
template, and none of its words, pictures, links or placeholder names ("APP NAME", "APP LOGO",
`{{…}}`). A graphic that only shapes the layout (a divider, laurels, stars, the payment card logos)
may stay.
- Leave `__llm` markers in place. `__llm.legal` text stays (Hard rules), its prices matching the
  screen's plans.
- An image (Image elements, option images) arrives with an empty `url` or with the template's own
  picture. Keep a slot the screen needs: write its brief into `alt`, save, then fill it with
  `funnel_image_generate` (designing-funnels "Images"), or with one of the client's own images
  already in the funnel, never one the template brought. Remove a slot the screen does not need.
  Never invent a URL.
- `__llm.imageGroup: "transform-pair"` images (before/after) show one subject in one style: brief
  both as one set or remove both.
- Ids are remapped only within the screen. Logic that reads another screen's answer (weight screens
  reading the height screen's unit choice) must be re-pointed to that element in this funnel.

## Hard rules

- Run one command per Bash call, without `;`, `&&` or `|| echo` chains: permission rules usually
  allow single `curl`, `jq` and `node` commands only. Read exit codes from the tool result. A
  refused chain is not a refused shell: run each part as its own command.
- Upload only with `scripts/upload.mjs`: it validates, then PUTs. A raw `curl` PUT skips the local
  check, so errors surface only at `funnel_design_update`.
- Never `cat` or Read the design, print a whole screen, or put design JSON in a tool argument. Image
  urls can be multi-megabyte inline data.
- Order lives in `screens[]`. `tree` must list the same screen ids in the same order; groups may wrap
  them. When you add, move or remove a screen, change both. See `references/structure.md`.
- Ids are opaque. Never rename existing ids. New ids must be unique: screen, element, option, list
  item and review ids.
- Elements marked `__llm.legal` (shown as `LEGAL`) carry required disclosures. Never delete them or
  drop their disclosures as a side effect, and keep their prices in sync with the plans. The one
  exception is a rule set aside at the user's request (designing-funnels, Compliance), such as
  removing the first screen's subscription line. See `references/content.md`.
<!-- s5:theme -->
- Funnel-wide look (colours, fonts, corner radius) goes in `localThemeOverrides`. Never change
  `theme` or `themeId` in the file: the upload is refused. A funnel moves to another project theme
  only through `funnel_theme_update`. Read `references/theme.md` first.
<!-- /s5:theme -->
- Never say how something looks from the design file: only the check's pictures show it.
- Do not invent URLs, emails or store links. Use ones already in the funnel or given by the user.
- `funnel_theme_update` and every `funnel_image_generate` save a new version: call
  `funnel_design_get` again before the next edit or upload.
- Upload URLs expire after 15 minutes. If yours expired, call `funnel_design_get` again for fresh
  ones. The hook keeps your unsaved edits when the version has not changed.
- Errors: see `references/errors.md`. In short:
  - `validation_failed`: read `details.errors`, fix minimally (including damage that predates your
    edit), PUT again and retry with the same `upload_id`, then tell the user what you repaired.
    To drop a refused change instead of fixing it, run `cp design.orig.json design.json` before
    the next edit, then re-apply only what you keep: the hook keeps unsaved edits on the same
    version.
  - `precondition_failed` for a stale version: get the design again, re-apply your edit to the
    fresh file, and save.
  - `precondition_failed` about the scheme: do not retry. Tell the user; an old funnel is upgraded
    by opening it once in the FunnelFox editor.

## References (read the one the task needs)

- `references/structure.md`: screens, elements, hierarchy, tree and ids; adding, duplicating,
  moving and deleting screens and elements; header and layout.
- `references/logic.md`: actions, navigation, branching, conditional visibility, `{{variables}}`.
- `references/content.md`: text and rich text, plans and prices, legal copy, element notes.
- `references/custom-elements.md`: the project's custom elements: the source format, the manifest
  and the `ff` v1 API, for writing or changing one.
- `references/raw.md`: Raw (custom HTML) elements: how their code runs, the `fox` API (answers,
  variables, navigation), editing their code.
<!-- s5:theme -->
- `references/theme.md`: rebrand, colours and fonts funnel-wide: `localThemeOverrides`, the key
  set to change, font leaves, what wins over the theme.
<!-- /s5:theme -->
- `references/props.md`: every element type's props and style keys, and screen-level styles
  (background colour and image, padding, header).
- `references/errors.md`: what the validator and the server check, and how to handle each error.
- `references/check.md`: for the main conversation: what runs after a save (the check, a look at
  the changed screens or the offer of a check), how to brief the reviewer, the fix rounds and what
  the reply says.
