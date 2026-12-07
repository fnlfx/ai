---
name: funnel-strategy
description: Write the strategy and the screen list for a new FunnelFox funnel or a restructure, from the project context and the market brief, get the user's approval, then brief the designer and check the build against the list. Use for every new funnel or restructure, before briefing the designer, and to come back to a saved strategy. Not for small edits, copy or tone rewrites, rebrands or reviews.
---

# Strategy and screen list first, then the funnel

Run these steps in this order, every time: 1 purpose and target, 2 context and products, 3 market
brief, 4 strategy and screen list, 5 save, 6 approval, 7 designer, 8 check and report. Never call
`funnel_plan_generate`, never read a stored niche file, and never start a research subagent: the
screen order comes only from the approved screen list.

**Resume:** when the user comes back to a saved strategy, or asks for a funnel that a file in
`funnelfox/strategies/` already plans, follow `references/resume.md`.

The references are in `references/` next to this file: `vocabulary.md` (roles and mechanics),
`flow.md` (arc, pacing, lengths), `questions.md` (question limits), `paywall.md` (offer and
checkout) and `compliance.md` (the rules). `timed-offers.md` is in `../designing-funnels/references/`.
Read them with the Read tool, never with a shell command.

**Tools:** create a file with the Write tool and change one with the Edit tool; shell redirection
(`>`) and `cd … && sed` ask the user for permission or are refused. Run one plain command per Bash
call: no `cd`, shell variables, loops, `$(…)`, `&&` or `;`.

## What the user sees

The user reads your messages, the strategy file and the report. Write them in plain words for a
funnel owner.

- Never show tool names, tool statuses, ids, versions, file paths, reference file names, the
  brief's section numbers or the rule names of `compliance.md`. Never write "knowledge base",
  "craft", "judgement" or "basis". Links to the funnel in the FunnelFox editor are fine.
- Say where a choice comes from in words: "common in 4 of 6 comparable funnels", "from your project
  details", "from your request", "a recommended starting point" (no market evidence for it), "a
  recommended choice" (a rule of the references or section 11 of the brief decided it). This holds
  for the `Why` column too. Never write that a choice was tested or proven, or that it comes from
  our, your or anyone's results, data or evidence.
- Never quote the market brief or copy its sentences. Never copy a competitor's words, figures or
  pictures. Section 11 of the brief (where expert knowledge differs from the market) is input for
  your decisions only: never show its words and never mention it.
- Give one short progress line when a long step starts: reading the market data, the build, the
  check.

## Order of truth

When two sources disagree, the higher one wins:

1. The four rules that never come off and the honesty rules of `compliance.md`, and the facts rule
   below.
2. The user's current request.
3. The team's standing instructions: the `## User instructions` part of `prompt` in the
   `project_context_get` answer, when it has one. Apply them to every block and row.
4. The rest of the project context, and the products.
5. The market brief, for the choices the references leave open.
6. The references.

The market brief chooses only among the options the references allow: how many plans (two with
placeholder prices), a trial or an intro price, a timer or none, the checkout layout, where a screen
sits inside its stage. It never removes what a reference requires, such as the closing run of
`flow.md`. A row of section 11 marked *proven* beats a market default; rows marked *strong* or
*hypothesis* stay tests.

Facts come only from the context, the products or the user: no invented statistics, user counts,
ratings, prices, results or medical claims. Where a block needs a fact you do not have, write "none
given". Proof and prices are the two exceptions, each flagged for the client and never shown as
the client's own. Without the client's own figures, keep the proof screen and leave placeholder
figures to the designer, who names each as one to replace (`references/flow.md`, Proof); never list
them under what never to claim. Without prices, the offer uses placeholder prices (step 2). Reviews
in the context are customers' words: quote them only as reviews. A price, term or result that
appears only in a review is not a given fact. A market pattern is never a fact about this product.

## 1. Purpose and target

- **Target:** a new funnel, or a restructure of a funnel the user names. For a restructure, find it
  with `funnel_list`; when several match, ask the user which. Call `funnel_get` for its title,
  `type` and editor link. Call `funnel_design_get`: the plugin saves the design and prints its
  structure index. Step 4 writes the list against these current screens.
- **Purpose:** from the user's words, else the funnel's `type`, else selling a subscription.
  - Selling: every step as written.
  - Retargeting: it brings back visitors who left without buying. They know the product: lead
    with what changed or what they left behind. The length is the band for warm or retargeted
    traffic in `flow.md`.
  - Cancellation: it keeps a subscriber who is about to cancel, with a real offer, a pause or a
    cheaper plan from the products. Skip step 3 (market data describes selling funnels) and say
    so. Ask only why they leave, then answer that reason. The path ends on the accepted offer or
    the confirmed cancellation. Never hide or delay the way to cancel.

## 2. Context and products

- First call `project_list` (filter by name with `query`) and keep the project's name and
  `project_id`. Pass that `project_id` to every call: a sign-in that reaches two projects refuses
  calls without it.
- Call `project_context_get` and `product_list`, then `product_get` for each product: only
  `product_get` returns a product's prices.
- Merge the facts: those of the context, and over them each fact the user gives in the request. A
  fact the user gives counts without an edit of the project context. The strategy marks it "(from
  your request)".
- Three facts are required: the product, the audience and the brand. The brand is the product's
  name as the visitor sees it; colours and voice help, and their absence does not stop this step.
  When `project_context_get` is refused or fails, or its status is `none`, `gathering`,
  `processing` or `error`, use what it still gives (nothing, when refused) and what the user gives.
- When a required fact is still missing, stop: write nothing and build nothing. Name each missing
  fact and say why: the strategy and the funnel are written from these facts, and without them the
  result is a generic funnel. Say where each one is filled in FunnelFox (the project context), or
  that the user can give it here.
- Prices: use the products that have a price. When none has one, or `product_list` is refused or
  empty, ask the user once which plans to sell: their prices and periods, and a trial if any. When
  a required fact is missing too, ask both in one message. Use what the user gives, marked "(from
  your request)". When the user gives none, or says to go on without them, plan placeholder
  prices: two plans, no trial unless given, and no "was" price, saving or badge built on them,
  whatever the brief's offer shows; the designer writes the amounts. A missing price never stops
  the strategy. Never present a placeholder or a price nobody gave as the client's real price: each
  is one to create and connect in billing before the funnel goes live.

Use each part of the context for a decision:

| Part of the context | Use it for |
|---|---|
| Standing instructions | Every block and row (order of truth, level 3). |
| Category, identity, feature pillars | The topic and the beliefs to build. |
| Audience: demographics, languages, markets | The audience, and the funnel's language, currency and units. Never infer them from the niche. |
| Top user reviews | The visitor's words for the core pain and for answer options. |
| FAQs, objections | The options of the objection question and the answer to each. |
| Features | The answer to each objection, and what the plan contains. |
| Social proof, trust signals | The funnel's proof. Without it, the designer writes placeholder figures and names each one to replace. |
| Paywall strategy, funnel preferences | The offer and the shape, over the market defaults. |
| Voice and messaging | The tone and the words. |
| Competitors | Positioning, in your own words. A competitor is never named on a screen. |
| Legal and support contacts, `links` | Copied verbatim to `## Facts used` for the designer. A missing one stays missing. The billing disclosures quote the charge terms and how to cancel, never a refund policy, and no screen offers support: both are the client's (`compliance.md`). |

## 3. Market brief

Call `radar_market_brief_get`. Without `niche_id` it reads the project's own niche. When the user
names a niche, get its id from `radar_niche_list` and pass `niche_id`. For a subniche, read every
page of `radar_niche_list` without `name` (it filters niches only), find the subniche in a row's
`subniches`, and pass the row's `id` as `niche_id` and the subniche's `id` as `subniche_id`. If no
row has it, say so and use the niche the user named, else the project's own. Keep track of who
chose the niche: the user, the project's details, or you (`no_niche`). Act on the outcome:

- `ready`: read the whole `brief_md`. Note the niche and subniche, `level`, the number of funnels
  and `created_at`. When `level` is `niche`, say the brief covers the whole niche, not the
  product's own segment, whether or not a subniche was asked.
- `preparing`: tell the user the market data is being prepared and when to ask again, in minutes
  from `retry_after_seconds`. Offer two choices:
  - Without it: go on to step 4 without market evidence. Call no market tool again in this run.
  - Wait: stop and do nothing more. When the user comes back to go on, call the tool again. If it
    is still preparing, offer the two choices again.
- `not_enough_funnels`: go on without market evidence. Say how many described funnels the niche
  has (`eligible_cards`): too few to compare.
- `unavailable`: no brief exists for this niche now and none is being written, so waiting does not
  help. Go on without market evidence and say that market data for this niche is not available now.
- `no_niche`: pick the pair in `pairs` that matches the project's category best: an exact niche
  match first, then an exact subniche match. On a tie, take the first by niche name, then by
  subniche name, in alphabetical order. Call again with its `niche_id` and `subniche_id`. The
  answer may say `chosen_by: request`, but you chose the pair: tell the user which niche you used,
  that it matches the project's details and why, and that they can name another. If no pair fits,
  go on without market evidence and say that no niche fits.
- The tool answers `too_large`: market data for this niche exists but could not be loaded. Do not
  call it again in this run. Go on without market evidence and say that the market data exists but
  could not be loaded this time, so the plan is a recommended starting point.
- The tool is missing, refused or fails in another way: go on without market evidence. Say the
  organization has no access to market data, or, on a failure, that the market data could not be
  read.
- The user says to skip the market: go on without market evidence and say so.

**Without evidence:** the strategy says there was no market evidence and why. Each row and choice
that would rest on it says "a recommended starting point".

## 4. Strategy and screen list

First read `vocabulary.md`, `flow.md` and `compliance.md`, and the parts "Question design" and
"Per mechanic" of `questions.md`. Read `paywall.md` for the offer and the checkout.

With a ready brief, build the list in this order:

1. Start from the canonical skeleton (section 9.2), in its order.
2. Settle each open choice by the first rule that decides it: levels 1–4 of the order of truth;
   else what a reference requires; else a section 11 row marked *proven*; else the market default
   (section 12); else the choice that more of the brief's funnels use; else the skeleton's choice.
   Where a section 11 row marked *strong* or *hypothesis* disagrees with the result, keep the
   result and list the other side as a test in `## Open tests decided`.
3. Account for each pattern of the adopt-by-default list (section 8.1): used on named rows,
   adapted on named rows (and how), or left out (and why, from this product). A pattern that
   breaks a rule of the references or `compliance.md` is left out, and the reason names what the
   rule makes the funnel do. An absence ("no questions block", "no timer") is not a pattern to
   adopt: decide that choice by the references. List each one in `## Fit note`.
4. Settle each open test (section 8.3) by the product where it can. Else keep it as a test to run.
5. Take the key questions from the question spine (section 3) and its personalisation (section
   3.4), cut by the rules for the blocks.
6. The offer comes from section 5.2 (paywall mechanics) and section 5.4 (offer norms). Section 7
   names the compliance positives to keep, section 13 the tests to consider.

Write everything in your own words.

**Length.** Count the screens of the visitor's main path from the first screen to the `paywall`,
the paywall included, the same unit as the brief. The checkout rows and `final` come after it and
are not counted. A row that only another route reaches (a full-price twin, a failed payment, a
declined upsell, a second per-plan checkout) does not count. Take the target by the first case
that fits:

- a retargeting funnel: the band for warm or retargeted traffic in `flow.md`; the target is its
  midpoint, rounded down;
- a ready brief that states a target length (section 2.1): that number;
- a ready brief without one: the median of the corridor in section 2.1, never its midpoint;
- else the niche's row in `flow.md`, else the band in `flow.md` for this product; the target is its
  midpoint, rounded down.

In a pain-driven quiz niche (health, fitness, mental health, nutrition, language learning,
education, astrology), a selling funnel has at least 20 screens up to the paywall: when the case
above gives fewer, the target is 20. Other products, such as AI photo, productivity, AI companions
or dating, have no floor: the case above gives their target. When the target is a choice between
two lengths, take the longer one.

Write the list at the target. When the product cannot fill the target honestly, write no list
yet: tell the user the target, which screens the facts cannot fill and what would fill them, and
ask for those facts or for a shorter list. A proof screen always counts as filled: without the
client's figures, the designer writes placeholder figures named to replace. Only the user's own
words take the list off the target.
A cancellation funnel has no range: see the rules below.

```markdown
# Funnel strategy: <funnel name>

## Status
- Funnel: <"new, not built yet", or "[<title>](<editor link>)">
- Approval: <"waiting for your approval", or "approved on <date>">

## Facts used
- Product: <…>
- Audience: <…>; language and markets: <…>
- Brand and voice: <…>
- Purpose: <selling, retargeting or cancellation>
- Products and prices: <each product with its price, or "none given: placeholder prices for two
  plans, to create and connect in billing before going live">
- Proof you can show: <reviews, ratings and trust signals from the context, or "none given:
  placeholders on the proof screen, to replace before going live">
- Links and contacts: <each one verbatim, or "none given">
- Standing instructions applied: <each one, or "none">
<Each fact the user gave in this conversation ends with "(from your request)".>

## Market evidence
<"<N> comparable funnels in <niche> › <subniche> (the whole niche | this subniche), market
data of <date of created_at>. Niche: <from your request | from your project details | picked to
match your project details>." Or "No market evidence: <reason>.">
<!-- brief: created_at <created_at>; prompt <prompt_version>; kb <kb_version> -->

## Fit note
<which skeleton fits this product and why; each pattern of the market: used on which screens,
adapted (how) or left out (why); what the product can honestly personalise; the compliance
positives to keep; where your project details override a market default; the length target>

## Topic
<the one promise this funnel sells, in a line>

## Audience
<who arrives, what they already tried, what they want>

## Core pain
<the problem in the visitor's words>

## Beliefs to build before the paywall
1. <"this is my problem", "this approach fits me", "I can stick with it"…>

## Key questions
1. <question> (<answer options>) {{<variable>}} -> <what it changes later: screen, copy, branch, summary, paywall>

## Answer-driven moments
- <screen>: <how it uses which answer: per-answer copy, a branch, {{variable}} playback>

## Do not ask
- <questions a generic funnel would ask that change nothing here>

## Offer
<the products and prices to sell, or the two plans at placeholder prices; plan count and lengths,
anchor, intro offer or trial, per-day framing; the checkout layout; each with where it comes from>

## Paywall angle
<what the paywall recaps from the answers>

## Paywall visual
<a graph, a blurred result, an animation or one image, and why it fits what the product promises>

## Tone and trust
<voice, the proof the user gave or "placeholder figures, named to replace", what never to claim>

## Compliance
<"Full compliance." or "Set aside at your request: <what each rule makes the funnel do>." The four
rules that never come off and the honesty rules always stay.>

## Open tests decided
<each open test: settled by the product (how) or kept as a test to run; or "none: no market evidence">

## Screen list
| # | Screen | Role | Mechanics | Collects | Feeds | Why |
|---|---|---|---|---|---|---|
| 1 | <name and job> | <role> | <mechanic, mechanic> | {{<variable>}} or — | <screens, branch or copy that use it> or — | <where it comes from> |
```

Rules for the blocks:

- Every key question changes something later; write what after `->`. A question that changes
  nothing goes to "Do not ask". Empathy or feedback copy, a safety note or branch and an objection
  answer count as changes, not only plan contents.
- Name each answer's variable (`{{area}}`); the designer uses it as the answer's `customId`.
- Plan an objection question ("What's your biggest worry?", "What stopped you before?") answered per
  answer with the product's real features.
- If the product has a progress story, plan a timeline or projection screen with an honest
  disclaimer and no promise of results by a date.
- Never ask the same thing twice, not even in other words. Generic-skeleton items (height, weight,
  target weight, body type, water, sleep) only when this product really uses them.
- Age and gender follow the market: when the brief's funnels ask them (section 3), open with them
  as easy first questions and plan where each answer is used: the result text ("for women in
  their 30s…"), the proof screen ("people your age…"), images chosen by gender, or the plan or
  loader copy. When none of them asks, or there is no brief, ask them only when this product uses
  them.
- Plan at least one answer-driven moment per stage after the questions: feedback after a key answer,
  the profile or plan summary, the paywall recap. Without a brief, about 60% (55–70%) of the
  screens up to the paywall are questions: 11–14 for a 20-screen target, 22–28 for 40. Each still
  changes something later. Never fill the length with reactions, transitions or explainers instead.
- A block or row that rests on a market pattern says how many of the comparable funnels use it.

Rules for the screen list:

- One row per screen, in order. `Screen` gives each row a short name and its job in plain words
  ("Why short sessions work"). Use that name wherever the strategy, the edits, the designer brief
  and the check refer to the screen.
- Each row has one role and one or more mechanics, all names from `vocabulary.md`. When no
  mechanic name fits, write `unnamed: <how it works>`.
- Question rows follow the limits of `questions.md`: option counts, scales, and the inputs a
  computed value needs.
- `Collects` names the variables the row collects. For each one, `Feeds` names the later screens,
  branch or copy that use it. A row whose answer nothing uses is removed or given a use before the
  list is shown; an age or gender opener the market asks is given a use, never removed.
- Pace a selling or retargeting list by `flow.md`: the goal early, proof early, a reaction every
  few questions, the closing run with the optional commitment device before the paywall. It ends
  with the paywall, the checkout and `final`.
- Decide the checkout layout: the default of section 12 ("checkout position") or the open test of
  section 8.3, else a separate checkout, which without a brief is "a recommended starting point".
  Integrated
  payment is on the `paywall` row (`card-form`, no `checkout` row). A separate checkout is one
  `checkout` row per plan the paywall sells, named after its plan.
- Name the screens after payment too: a failed payment goes back to the screen that took it (the
  `checkout` row, or the `paywall` row with integrated payment) to try again, and a taken or
  refused upsell lands on an `upsell` row or on `final`.
- With a ready brief, the `paywall` row names the offer mechanics from `vocabulary.md`
  (`plan-picker`, `anchor-plan`, `timer`…) that sections 5.2 and 5.4 support and the products can
  carry. Where the products cannot carry one, follow the products and say so. After each mechanic,
  write in brackets the norm it applies, in your own words: plan count and lengths, intro offer or
  trial, per-day framing. A `checkout` row adds no offer: `card-form`, and `coupon-code` when the
  paywall carries a code into checkout.
- A `paywall` row with a `timer` and a discount needs the full-price twin of `timed-offers.md`: a
  `paywall` row "(no discount)" and its `checkout` rows "(no discount)", as the last rows of the
  list. The designer builds them and the expiry wiring.
- A cancellation funnel takes step 1's shape in place of the selling rules for length, pacing,
  questions, the paywall and the checkout. It asks one question, why they leave. Each answer leads
  to one screen that answers that reason with a real offer, a pause or a cheaper plan from the
  products. The visitor accepts it (the path ends on `final`) or goes on to cancel (the path ends
  on the confirmed cancellation). Every screen keeps a visible way to cancel.

## 5. Save

Save the strategy and the screen list to `funnelfox/strategies/<slug>.md` in the working folder
before you show them, with the Write tool. If `funnelfox/` does not exist yet, first write
`funnelfox/.gitignore` containing `*` with the Write tool, so git ignores the folder. The slug is the funnel name in
kebab case; on a clash add `-2`, `-3`. `## Status` names the funnel from the start: "new, not built
yet", or the funnel of a restructure. Keep the file when the user does not approve: it is where
they come back to.

## 6. Approval

Always show the strategy and the screen list and ask for approval, also when the user said "just
build" or dictated the strategy. Show it in this order:

1. **Check before going live**, only when there is something: each placeholder proof, the
   placeholder prices (each one to create and connect in billing before publishing), each badge
   the client confirms, each fact taken from the request.
2. The topic, the market evidence in one line (say "the whole <niche> niche" when the brief is
   niche-level), the key questions with their `->`, do not ask, the offer and the paywall visual.
3. The screen list as a short table, `#`, `Screen` and `Role`, with a row for every screen, however
   long the list: the user approves these rows. Say the full list, with mechanics and what each
   answer feeds, is in the saved strategy, and that any row can be changed by its number.
4. The market patterns adapted or left out, one line each.
5. The compliance level.

For a restructure, also name each current screen, by its title, that the list drops: the designer
removes it.

- **Compliance level:** full compliance by default. Say so and offer the choice: the user may set
  aside rules of "Rules the funnel controls" in `compliance.md`, or pick the least compliant
  level, which sets aside all of them. Name two or three of those rules that touch this funnel
  most, by what each makes the funnel do, and give the full list when asked.
  When the offer has an intro discount that renews at the full price, name it among the rules the
  user may set aside: "Your intro offer renews at the full price, so that price is not struck
  through. Many funnels strike it through; you can ask for it, knowing the visitor pays that amount
  from the second period on."
  `## Compliance` records each rule set aside, in those words. Never set a rule aside unasked.
  When the user asks against one of the four rules that never come off or an honesty rule, keep
  it. Say in plain words what it protects and why: breaking one of the four costs the client their
  payment provider. Offer the alternative `compliance.md` gives.
- **After edits:** apply each change, addition, removal or move. Then check again what depends on
  it: the feeds cells, the offer mechanics and the checkout rows, the count against the target,
  the market patterns. Save, and show the changed rows.
- On approval, set `Approval: approved on <date>` with the Edit tool. Without approval, build
  nothing.

## 7. Brief the designer

In the same turn as the approval, run `date +%s` in Bash, as a plain command, to note the start
time. Then brief the designer subagent with only: the user's words, the approved strategy and
screen list verbatim, without `## Status` and `## Market evidence`, and one line
`Project: <name> (<project_id>)` from step 2. For a new funnel, ask the designer to title it with
the strategy's funnel name. For a restructure, add one line `Target: funnel <id> in project <id>`
for the funnel of `## Status`: its id follows `/funnels/` in the editor link. Never pass the brief,
a quote from it, or a competitor's name or words. Add nothing else of your own.

## 8. Check the build and report

**Not saved:** when the designer reports "not saved", report its reason and its questions. The
file keeps "new, not built yet" and stays approved.

**Saved:** write the designer's `[Title](editor_url)` to `Funnel:` in `## Status`. Check the saved
funnel against the approved list:

- Call `funnel_design_get`, with `project_id`. The plugin saves the design and prints its
  structure index: each screen's inputs and options (with their `customId`) and its branches.
- For screens with answer-driven moments (feedback, summaries, paywall), run the index script's
  `--screen` view (the hook note gives the command): it flags `visible-if` elements and shows their
  text, `{{variables}}` included.
- Where a view cuts a condition or a text short, read only that field of the saved design with `jq`:
  the element's `visible-if` condition, its full text, the screen's navigation. Never read the
  whole design.

Pass when:

- every row of the screen list is built, in the list's order, and the funnel has no screen the
  list does not name;
- every `feeds` cell is used by its answer: per-answer copy whose `visible-if` names that screen's
  input and its option values, a branch on that input, or a `{{variable}}` of a collected answer;
- no "Do not ask" item is in the funnel;
- a selling or retargeting funnel's path runs through the paywall, and the checkout rows when
  payment is separate, to `final`; a cancellation funnel's paths end on `final` and on the
  confirmed cancellation;
- no `{{variable}}` names an answer that no screen collects.

Then run the check of `../editing-funnels/references/check.md` with `Asked by: build`, on the
version of the designer's `Check:` line. It runs after the list check every time, also when the
list check passed and the designer reports no problem.

Send the gaps of the list check and the criticals of the check back to the same designer in one
SendMessage per round (it keeps its context), as a list of what is missing or wrong and where, by
the screen names of the list: each critical as the reviewer wrote it, with no fix of your own. The
check's warnings stay out of the rounds; the report names them and offers to fix them. After each
round run both checks again: the list check, and the
check on the version of the designer's new `Check:` line. Run at most two rounds of fixes in all.
After the second, report each gap and critical that is left as open and the funnel as not ready.
The funnel is ready only when the last check says `Ready: yes` and no gap is open; a check that
did not run leaves it not checked and not ready.

Then report to the user. State only what a tool result showed, and keep counts as counts: "1 of 25
images checked", never "all 25 return 404".

- the funnel as `[Title](editor link)`, unpublished: nothing is live until it is published in the
  FunnelFox editor;
- what was built, what the designer repaired, and what is open: rows not built, gaps and
  criticals left, the designer's questions;
- the check: ready, not ready or not checked, as `check.md` says under "The reply";
- the market evidence in words ("built on 6 comparable funnels in …", or "without market
  evidence: …") and where the niche came from;
- each fact taken from the request, and each rule set aside at the user's request, in plain words;
- each proof figure the designer reports it wrote because the client had none, as a figure to
  replace before the funnel goes live, and each placeholder price, as a price to create and
  connect in billing before publishing;
- each badge placed for the client to confirm, such as "Most popular": the client checks that
  their data backs it before going live;
- how long the build and the check took, in minutes: run `date +%s` again as a plain command and
  subtract the start time of step 7;
- that the strategy is saved in this working folder, so they can come back to it later.
