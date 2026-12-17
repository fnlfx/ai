---
name: designing-funnels
description: What makes a FunnelFox web funnel convert, and how to change one without hurting trust. Use when the user asks to improve, design, build, optimize or review a funnel, quiz, paywall or checkout for conversion; to add screens, offers, discounts, countdowns, social proof, personalization or a results screen; or asks why a funnel underperforms. Not needed for plain mechanical edits such as "change this text to X" or "set the price to $9.99".
---

# What makes a funnel good

A FunnelFox funnel is a mobile web quiz that sells a subscription. The visitor answers questions,
sees that the product fits them, and pays. Every screen must either learn something the funnel
uses later, build trust, or move the visitor toward paying. Cut or merge screens that do none.

**Mechanics live in the `editing-funnels` skill**: how to read and save the design, ids, tree and
screen order, navigation, visibility, `{{variables}}`, plans and prices, and the legal-copy rules.
Load it before changing anything. This skill decides *what* to change; editing-funnels decides *how*.

## Before you change anything

1. Read the funnel's structure (editing-funnels index) and name its stages: entry, questions,
   value/proof, results, email, paywall, checkout, after purchase. See `references/flow.md`.
2. Call `project_context_get`: what the user told FunnelFox about the product, audience, brand and
   voice, and their own instructions, which you follow. Check it against the funnel's own copy and
   match both. Never switch the product's name, claims or tone.
3. Collect the facts you may use: prices, plan names, stats, reviews, press quotes, guarantees,
   links. Everything a new screen states must come from the funnel, the project context, the
   products (`product_list`, and `product_get` for prices) or the user.
4. Building from a copy of another funnel (a template, or an earlier draft of this one)? Everything
   in it is a leftover until you have checked it: every line of copy, every claim and price, every
   element style, against these rules and the brand. A template gives a layout only: no word,
   picture, link or placeholder name of it ("APP NAME", "APP LOGO", `{{…}}`) stays on a saved
   screen, and a new funnel keeps only the screens the approved list names. A graphic that only
   shapes the layout (a divider, laurels, stars, the payment card logos) may stay.
5. Building a new funnel or a restructure: before the first save, also read `product_list` (and
   `product_get` for each product's prices), `theme_list` and `custom_element_list` (see Theme and Elements below), then build the rows of
   the approved list in their order.

## Rules

- **Edit before you add.** Improve an existing screen when it already has the job (a proof screen,
  a results screen). Add a screen only for a missing stage, and put it where that stage belongs.
  Copy the structure and styles of a similar screen in the same funnel so it looks native.
- **Facts come from the client.** Every price, deadline and claim about the product comes from the
  strategy, the project context, the products, the funnel or the user. One that none of them gives
  is not written: say in your report what is missing. No made-up percentages, press mentions,
  awards, guarantees, discounts or URLs, and no trust badges or assurances nobody gave ("trusted
  by …", "most popular", "bank-grade security", "cancel anytime", "no fees", "free forever"). A
  figure you believe is public ("50M+ customers", "160+ countries") is not the client's either.
- **Proof the client lacks is written and named.** Use the client's own proof first. A screen asked
  to reassure or build trust is a proof screen: it shows proof, not promises about the process or
  the billing that the client did not give. Where the
  strategy or the request calls for proof the client does not have, write a plausible user count,
  rating, review or expert voice for this product. Never use another company, publication,
  university or award as proof. Name each written figure in your report as one the client
  replaces before the funnel goes live.
- **Only the client's brand.** Name no company, product or app but the client's, including the
  template's sample name. Asked to copy a named competitor, say you will not reuse their words,
  numbers, pictures, expert names or brand, and offer their structure, mechanics and offer shape.
  Words, prices and claims the user quotes from a competitor stay the competitor's: never use them
  as the client's. A competitor's name or logo never reaches a screen, unless the user asked
  for a copy of that funnel from its link and approved it after the warning (copying-funnels).
  In a copy, the copy rules say which of these rules give way to the source.
- **Honest urgency only.** A countdown or "limited-time" offer must really end: when it expires the
  visitor sees the full price, whatever is asked. Use the full-price twin in
  `references/timed-offers.md`. Never fake scarcity ("only 3 spots left"), never reset a timer to
  fake a deadline. A wheel or scratch card that changes the price is genuinely random, and the
  discount it shows is the one checkout charges; a discount no product has yet is built as "No
  prices you were not given" says, and the report names its price to connect before publishing.
- **No prices you were not given.** Never use list prices you remember or "free forever". When the
  project has products, the plans show the client's real products and their prices from
  `product_get`. Never write a payment id (a provider's product or price id) into a design: the
  client connects plans to prices in the payment settings. A price the user gives (a discount, a
  new plan) that no product has yet is still built; name the price to create and connect before
  publishing. When a new funnel or a restructure
  needs a paywall and no prices are given and the project has no products, still build the
  paywall and checkout with placeholder prices: 2 plans, no trial unless given, no "was" prices,
  savings or badges built on them. Flag them in your report as placeholders to replace before
  publishing. Fees, limits, rates and speeds: describe what the product does, never promise a
  figure or a guarantee.
- **Prices stay true.** Show every plan in the same unit (all per week, all per month or all per
  day) so they compare at a glance; the billed amount stays on each plan. A struck-through "was"
  price must be a real price for the same period that this plan never charges; an invented one is
  removed, not replaced. Savings, per-day and per-week figures must be correct arithmetic from
  real prices. Round down savings, never up.
  A longer plan shows its value next to a shorter one, and a product claim from the context stays
  the product's claim, never a fact about users (`references/paywall.md`).
- **Legal copy is untouchable except for accuracy.** Follow editing-funnels's legal-copy rules; every
  price or plan change updates the disclosures that quote it. Keep every disclosure whole when you
  rewrite a screen, with one billing disclosure per plan whose amounts and periods match what the
  screen charges. A button that charges says what tapping it does ("Start my plan for $9.99"),
  never just "Continue". The full set of rules a funnel keeps: Compliance below.
- **Personalize with real answers.** When the funnel personalises, play back what the visitor chose
  using `{{customId}}` variables from the quiz (see the caveat under Copy). Do not claim analysis
  the funnel does not do.
- **One primary action per screen.** One clear button; do not stack competing CTAs.
- **No dark patterns.** No pre-checked add-ons, hidden renewal terms, confirm-shaming ("No, I don't
  want to get better"), fake close buttons, or a cancel path that is hidden or misrepresented.

## Copy and images on mobile

- Screens are about 375 px wide. Headlines: one idea, up to ~8 words, two lines at most. Body: one
  or two short sentences. Buttons: 1–3 words that say what happens next ("Continue", "See my plan",
  "Start my plan").
- Address the visitor as "you". Lead with their outcome, not features. Plain words, no hype.
- Keep the funnel's language, spelling and capitalization style.
- Answer options are parallel in form, do not overlap, and cover the range ("Rarely" next to
  "A few times a year" makes the visitor guess).
- Every image gets a specific `alt` describing what it shows. Reuse images already in the funnel,
  fill new image slots by generation (Images below), and never invent image URLs.
- Say each thing once. A plan's price in its title and again in its price tag, or a subtitle that
  repeats the headline, reads as a template leftover. Remove template elements the new content does
  not need (placeholder badges, sample reviews, links to another product).
- `{{variables}}` render literally (`{{goal}}`) wherever there is no answer yet: in previews,
  screenshots and for a visitor who lands mid-funnel, so a screen that uses one looks broken to
  anyone reviewing it. Use `{{…}}` only when the goal asks for personalisation; otherwise write
  copy that fits every answer, and remove placeholders a copied template or draft brought along.
  Never in a headline, eyebrow or chip: the upload refuses `{{…}}` in an `h1` or `h2` Text.

## Marketing-grade screens

When the goal is a new funnel, a redesign or "make it look like <brand>", each screen should look
like the brand's own marketing, not a filled-in template.

- **Firm rules, free looks.** Every screen meets the rules of this section and of "Visual
  quality". How it looks is your choice: `references/screens.md` is a bank of ideas for every
  screen type, not templates. Read it before the first row, then pick, mix or invent what fits this
  brand, audience and story, so that funnels for different products do not look alike. Let the
  brand set one style for the whole funnel: playful (illustrations, emoji, chips), premium or calm
  (photography, line icons, more space), expert (numbers, charts, authority cards). A screen made
  of a headline and paragraphs only is not finished.
- **Vary the layouts.** No more than four questions in a row with the same layout. Screens that
  are not questions change the kind of visual from one to the next: a photo, a chart, a mockup,
  an expert card, a proof block, a timeline.
- **A visual on every screen that is not a question**, taking a third of the screen or more: a
  generated image, a custom element, a chart or a mockup.
- **Show, don't tell.** Headline up to ~8 words, three lines at most; subtitle up to ~12 words. A
  question screen has at most one helper line; any other screen but the paywall at most two short
  paragraphs and about 45 words, with one or two key phrases in bold. What is longer becomes a visual: a card,
  chips, rows with icons, a timeline, a gauge or a chart. One accent per headline: the one to three
  words that carry the promise in the primary colour (`contentType: "html"` with
  `<span style="color: #RRGGBB">…</span>`) or in bold.
- **One focal point.** A short, large headline; one or two lines of support; one primary button
  pinned to the bottom of the viewport, so it is always visible without scrolling: a top-level
  Button with `styles.container.position` = `{ "value": "fixed" }` and `spacingBottom` for its
  gap, no `top`/`bottom` (editing-funnels, `references/structure.md`, Layout). Question screens whose options advance on tap need no extra
  button. The paywall and the checkout are the exception: their buy button stays in the page,
  right under the plans and the billing disclosure, never pinned (`references/paywall.md`).
- **Content starts at the top.** The block sits right under the header on every screen. Never
  push it down toward the middle with the screen's `paddingTop` or a gap above its first element.
  A question whose options advance on tap keeps them right under the headline, and the space
  below the last one stays empty: that is how a quiz screen looks. A short screen that asks
  nothing gets its visual (an Image slot, a custom element, a card of rows) and a larger headline
  (36–44 px), never padding. On list and question screens use options or cards of 64–80 px and
  gaps of 8–12 px; options taller than ~80 px for one line of text look padded, not premium. The
  visual is a generated image in an Image slot (Images below), or one built from type, colour and
  components (see Craft without images below), never an invented image URL. Ideas that fill a
  short screen: narrow options beside a figure, a photo above a 2×2 grid, options low in the
  thumb zone under an illustration, a trust block under an input (`references/screens.md`).
- **Value and benefit screens** (a short list above a pinned button) end up top-heavy most
  often. Give the list its visual above it and room between rows (row gap 20–28 px, card padding
  24 px); never centre the block with padding. Write each row as what the visitor gets ("Spend
  abroad like a local"), not a feature name ("Currency exchange"), in rows of similar length. The
  headline breaks into two balanced lines or fits on one.
- **Icons on every option and row.** Bare text rows read as a form, not a product. Give every
  option of a choice question an icon or a picture that says the option at a glance, a different
  one per option: an emoji in the option's `image` (`{ "type": "emoji", "emoji": "🥗" }`, never
  inside the text), an icon image, a line icon in a tinted circle ("Craft without images"), or a
  picture (`image-choice`) where the answer is visual (food, body, style, place). One kind per
  screen, in the style the brand calls for. Text-only answers only when every answer is a long
  phrase; scales and numeric inputs take no icons. Benefit, recap and step rows carry an emoji or
  an icon each, too. Use the same treatment on every question screen: one screen with icons next
  to one with bare text rows looks unfinished.
- **Every screen has its one primary action, the last one too.** A finish screen's button does the
  honest next step: a `link` to a URL the user or the funnel gave for the product, or, for a
  well-known brand the user named, its homepage root (`https://www.<brand>.com`, no deep or
  app-store links) named in your report for the user to confirm. It never offers support
  (Compliance): without a product link, link the root of the client's own site from their terms
  or privacy link and ask for the right link in your report. Only a client with none of these
  links gets a finish screen without a button: it says what happens next, invents no URL, and your
  report asks for the link.
<!-- s5:theme -->
- **Every theme-driven part in brand colours**, including the ones that are easy to miss: the
  back arrow and progress bar, loaders and spinners, selected and unselected options, price tags
  and badges, inputs. See editing-funnels `references/theme.md`.
<!-- /s5:theme -->
- **Craft without images.** Flat grey boxes and bare text rows read as a template. What the static
  components can do (all render the same in screenshots, the editor and the live page):
  - *Line icons as inline SVG.* A 24×24, stroke-only icon (Lucide/Feather style: `fill="none"`,
    `stroke` = the brand's primary colour, `stroke-width="2"`, round caps) as a data URL:
    `"data:image/svg+xml," + encodeURIComponent(svg)` built in a `node` script. Use it as an
    option's `image` (`{ "type": "file", "url": "<data URL>" }`), a List item's `marker`
    (`{ "type": "image", "src": "<data URL>" }`, size via `styles.markerImage.width/height`), or an
    Image element's `url` for one larger emblem. Draw only simple shapes you are sure of; one icon
    style across the funnel; in an option set, every option has an icon or none does.
  - *Tap affordance.* Options that advance on tap can carry a small chevron as `rightImage` (same
    data-URL form, a muted text colour) so they read as buttons, not static tiles.
  - *Aligned options.* An option already pads its text by 16 px; `styles.option.paddingHorizontal`
    adds to that. Leave it unset (or ≤ 8 px) so option text lines up with the headline instead of
    floating behind an empty-looking indent.
  - *Checklists that hang.* A List is a two-column grid, so wrapped lines stay aligned with the
    text column. Benefit rows read richer with a distinct icon per row (what each benefit is)
    than with the same checkmark four times, and each row says what the visitor gets, not a
    feature name. Give its container a background, radius and padding to make one card of benefit
    rows; never fake checkmarks with a glyph and spaces inside a Text.
  - *A hero from shapes.* A custom element with static inline SVG (no external URLs) can draw a
    composition in brand colours: layered or tilted cards, a gradient panel, soft circles,
    the product name set in the brand font. Keep it abstract: no fake UI with numbers or balances,
    no imitation of a logo you were not given.
  - *Depth.* A soft shadow (`shadowOffsetY` 8–16, blur 24–40, a low-alpha dark colour) or a tinted
    card on a white screen separates layers better than a grey border.
- **Short funnels** (a few screens): hook, one to three questions whose answers shape what follows,
  value or proof, then the next step. Every screen earns its place.

## Theme

A project's themes hold its brand: colours, fonts, corner radius. A funnel follows one of them
(`themeId`) and keeps its own look in `localThemeOverrides` (editing-funnels `references/theme.md`).

- **A new funnel** gets a theme before you style any screen. `theme_list` gives each theme's `id`,
  `name` and `is_default`: take the theme the user names, else the default. Read it with
  `theme_get`, then point the funnel at it with `funnel_theme_update` (`funnel_id`, `theme_id`,
  the funnel's current `version`). The switch keeps `localThemeOverrides` and saves a new
  unpublished version: call `funnel_design_get` again and edit that. The template's own colour and
  font overrides are template look, not layout: remove them so the theme shows, and override only
  what a screen needs beyond the theme.
- **A project without a theme:** put the brand from the project context (colours, font) into the
  funnel's `localThemeOverrides` (the rebrand key set of `references/theme.md`). Report that the
  brand lives in this funnel only, and that **Create Default Theme** in the FunnelFox editor makes
  it the project's theme.
- **An edit** keeps the funnel's theme. Switch only when the user names a theme, the same way.
- No tool creates, changes or re-defaults a theme. `theme` and `themeId` in the file change only
  through `funnel_theme_update`; an upload that changes them is refused. A stale `version`
  (`conflict`): read the design again and repeat the switch.
- Report the theme used and how it was chosen: named by the user, the project's default, or none.

## Elements: native wiring, custom visuals

- **Wiring stays native; some answers are custom.** The plan picker (Plans), checkout and email
  capture are native elements. Questions are native Options or Input by default: they carry
  answers, analytics and branching with no extra work. A question is a custom element that holds
  its answer where that makes a clearly better screen: a number with a unit (height, weight, goal
  weight: a unit toggle and a large value), a wheel or a ruler (age, height, weight), a time of day
  no native element asks, and now and then options in a style native options cannot reach
  (illustrated tiles, a slider, swipe cards). It is built by the steps below: it declares
  `writable` and registers the answer with `ff.field` (editing-funnels
  `references/custom-elements.md`), and its placement's ID is the row's variable. Never ask a worse
  native question in its place: a missing native element never makes the funnel worse.
- **Display mechanics are custom elements.** What the visitor looks at rather than answers is
  where a funnel looks designed or generic, and native elements draw it poorly. Build a custom
  element for each display mechanic of the screen list, in the form that fits the brand
  (`references/screens.md` has ideas): `computed-value` (a gauge, a ring or a level scale with the
  value, its category and the inputs used), `computed-chart` (start and goal labelled, the dates),
  `timed-loader` and `loader-questions` (progress, named steps that tick, yes/no cards),
  `rotating-proof`, a `feedback` screen's visual, a landing hero, a recap card. Write each element
  generic enough to reuse across screens of the same mechanic. At least one custom element every
  four screens; a 25-screen funnel usually has 6 to 10. Other visuals or behaviours native
  elements cannot draw (a meter, a score card, comparison bars, a calculator, a chart the Chart
  element cannot draw) are custom elements too.
  1. `custom_element_list` lists the project's palette: `type` (`prj_<projectId>/<slug>`), `slug`,
     `name`, `latest_version`. Place a fitting element; `custom_element_get(slug)` gives its
     manifest. Reuse no hidden element.
  2. Nothing fits: read editing-funnels `references/custom-elements.md` (the source format and the
     `ff` v1 API), write the source and call `custom_element_create(name, source)`. Name it by what
     it does ("Goal progress meter"): it joins the client's palette. `warnings` do not block.
     `invalid_argument` lists each compile error as line:column: fix the source and create again,
     three tries in all. After the third failure the row is not built.
  3. An element you create reads every answer through a `ref` prop of its manifest
     (`"variable": { "type": "ref", "to": "variable" }`), set in the placement to the answer's
     `customId`. The save check cannot read an element's source: an answer read only inside the
     script counts as unused, and the save is refused.
  4. Place it like any element (editing-funnels `references/structure.md`):
     `{ "id", "customId"?, "type": "prj_<projectId>/<slug>", "version": <number>, "props": <the
     manifest's defaults with your values>, "styles": { "container"? }, "visibility"? }`, and save
     with `funnel_design_update` as usual.
  5. A funnel keeps the version it placed. To change an element: `custom_element_get(slug)`, then
     `custom_element_update(slug, version, name, source)`, which saves the next version; on
     `conflict`, read it again, re-apply and retry. A placement moves to the new version only when
     you set its `version` and rewrite its props to that version's manifest. Hide or show an
     element in the palette (`custom_element_listing_update`) only when the user asks. There is no
     delete.
  6. Style it on the theme's variables and fit it to a 375 px screen.
     The facts and compliance rules apply inside its code and props too.
- **A result worked out for real.** A screen that presents a score, a measure or a result from
  the answers gets an element that computes it from those answers: two different sets of answers
  give two different results. Never the same result for everyone presented as an analysis.
- **Raw only where a custom element cannot do it** (editing-funnels `references/raw.md`). An
  existing Raw element is edited in place. Never for the question itself.
- Report each custom element you created, by name, so the client can hide it in the palette.

## Images

A build fills every image slot by generation, without asking the user. An edit generates only for
the slots it adds or the user asks to change; a copy, price or style edit generates nothing.

- **Slots** (`path`): an Image's `url`; an Options element's `options.<n>.image.url` or
  `options.<n>.rightImage.url`; the header logo, `props.header.image`, with no `element_id`.
  Backgrounds, list markers, checkout and button icons and custom elements are not slots: use the
  theme or inline SVG icons there (Craft without images).
- **Save first**, with each slot in place: an empty `url` and its brief as `alt`. Then one
  `funnel_image_generate` per slot (`funnel_id`, `screen_id`, `element_id`, `path`, `brief`).
- **The brief** says what the image shows for this product and this audience, in the brand's style
  and colours: subject, setting, mood, framing; no text, and no logo or brand but the client's.
  `aspect_ratio` fits the slot's shape (9:16 to 21:9, default 4:3). `quality` stays `standard`
  unless the user asked for a better one. `reference_url` only for an image the user or the
  funnel gave.
- **Sets are honest.** A before-and-after pair is one subject under one light and style, showing
  only a change the product delivers, shown respectfully and never extreme. Option images share
  one style and differ only on what the option varies; options that stand for different people
  show visibly different people.
- **At most four requests in flight:** send up to four calls in one message. Each takes up to a
  minute. A request answered `unavailable` ("too many images…") waits about a minute and is sent
  again.
- **Refusals:** `brief_blocked`: rewrite the brief once, then leave the slot. `reference_unavailable`:
  generate without the reference. `provider_failed`: try once more, then leave the slot.
  `spending_limit` (`forbidden`): request no further image in this task.
- **An empty slot** keeps its brief as `alt`; your report names it with the reason.
- Each image saves a new unpublished version, and its description becomes the slot's `alt`. After
  the images, call `funnel_design_get` again before any further edit.
- Report how many images were generated: they count against the organization's AI usage.

## Compliance

Every funnel you build or change follows the rules of `../funnel-strategy/references/compliance.md`
(from this skill's base directory). Read it once per task that writes copy, prices, a paywall, a
checkout, a timer, a wheel or an upsell.

- **The level** is the brief's `## Compliance` section. Without one (an edit, a brief without a
  strategy), full compliance.
- **A rule comes off only on request:** when `## Compliance` sets it aside, or the user asks for
  the change the rule forbids ("drop the subscription line from the first screen"). Make that
  change without asking again, and name each rule in your report, in plain words, as set aside at
  the user's request. Every other rule holds.
- **Never off, whatever is asked:** the four rules that never come off (the charge terms in
  contrasting type directly above every buy button, wallet buttons included, or below it only with
  an unchecked box that blocks payment; a countdown that really ends the offer; a wheel or scratch
  card that pays out what it shows; a result that really comes from the answers) and the honesty
  rules. Keep the rule, say in plain words what it protects and why, offer the alternative
  `compliance.md` gives, and do the rest of the goal.
- **What a fully compliant funnel shows:** one noticeable line on the first screen that the funnel
  leads to a subscription; on the paywall, each plan's renewal price and period, a per-day price
  only smaller than the billed amount, no struck-through amount that is charged, and the
  auto-renewal terms before the payment controls; a charging button that says so; one billing
  disclosure per plan; an upsell that says what is bought, carries a consent line and weighs
  "No thanks" as much as the accept, and never sells what the plan includes.
- **Not the funnel's to handle:** ads, account and cancellation screens, refunds, support, renewal
  reminders and the card statement name. Add nothing, ask nothing and refuse nothing over them,
  even when the project context names them. A billing disclosure carries the charge terms and
  how to cancel, and nothing else: it says the plan renews until cancelled, quotes how to cancel
  only from the client's own terms and never invents a way. It adds no refund policy, guarantee or
  support contact beyond the way to cancel those terms give, even when the brief or the terms put
  them in the same sentence.
- **An edit** applies full compliance to what it writes, and puts back nothing the user removed
  elsewhere (a subscription line they dropped stays dropped).
- Toward the user, a rule is what it makes the funnel do, never its name in the file.

## Wiring every outcome

- A checkout's every enabled provider has a `successAction`, and a `failActions` entry where its
  payment form reports a decline (editing-funnels `references/logic.md`): a failed payment goes
  back to the screen that took it, to try again. `cancelAction` is the visitor's cancel, not a
  failed payment.
- An `upsell` screen has an accept (a `checkout` action) and a decline (a navigation), each landing
  on a named screen.
- A screen of kind `finish` marks the end. Each screen's `props.type` says what it is (`default`,
  `paywall`, `checkout`, `upsell`, `finish`, `auth`).
- No button, tap-to-advance option or timer is left without a destination. The upload refuses a
  provider without a failure destination, an upsell without both ways out, and a changed screen
  set without a `finish` screen.

## Visual quality (build every screen to this)

Build every screen of a new funnel, a redesign, a rebrand or a layout change to this list, like a
strict art director. After a build or a change of several screens, the plugin's check looks at
the pictures of the saved funnel and sends back what falls short. Check each screen for:

- **Hierarchy:** the eye lands on the headline first, then the answer options or the offer, then
  the button. One idea per screen.
- **One clear primary action:** one button that stands out; secondary links look secondary.
- **Contrast:** text readable on its background everywhere, including selected options, button
  labels, cards, inputs and small print. Brand colours on a dark or saturated background often fail.
- **Spacing:** even gaps, nothing touching the screen edge, nothing cramped or floating alone; the
  main content and button fit without scrolling where the screen type allows it (the paywall
  scrolls); content starts under the header, and a short screen that asks nothing carries a visual
  rather than padding.
- **Brand consistency:** the same colours, font and corner radius on every screen; no leftover
  screens or elements in the old colours, no dark icons or back arrow on a dark background, no
  loader or gradient fading into an off-brand colour, no emoji inside a headline.
- **Richness:** every option set carries icons or pictures (text only when every answer is a
  long phrase); every screen that is not a question has a visual taking a third of the screen or
  more, never text alone; no paragraph over ~30 words and no more than ~45 words of body on a
  screen, legal copy and the paywall aside; no empty band taller than about a quarter of a screen
  that asks nothing; no label that breaks mid-word or runs to three lines in a tile (two columns
  only for labels of about 8 characters); at least one custom element every four screens; no more
  than four questions in a row with the same layout.
- **Line breaks:** no headline, list row or paragraph whose last line is one short word
  (reword it or change the size); headlines break into balanced lines.
- **Leftovers:** no literal `{{…}}` in a headline, no duplicated prices or text, no template
  components the content does not use.
- **Honest content:** the redesign added no claims, numbers, badges or reviews the funnel did not
  already have, except written proof figures that the report names as figures to replace.

Never describe how the funnel looks from the JSON alone: only the check's pictures show it.

## References (read the one the task needs)

- `references/screens.md`: ideas for every screen type (layouts, visuals, icon styles, sizes),
  a bank to pick from and mix, not templates. Read it before building or redesigning screens.
- `references/flow.md`: funnel stages and order, quiz question design, transitions, social proof,
  personalization and results screens, the after-purchase screen, when to add a screen.
- `references/paywall.md`: paywall anatomy, plan presentation, anchoring, trials, checkout,
  what to review on a paywall.
- `references/timed-offers.md`: countdown and discount paywalls, and the full-price twin procedure.
- `../funnel-strategy/references/compliance.md`: the compliance rules (Compliance above).
- editing-funnels `references/custom-elements.md`: writing a custom element (Elements above).

## Report back

Tell the user what you changed and why it should help, which facts you reused, anything you did not
add because it would need data they have not given (prices, claims, links), each written proof
figure to replace, each rule set aside at their request, each request you refused with its
alternative, and that the result is an unpublished version. Suggest an A/B test in FunnelFox Experiments for changes whose effect is
uncertain (https://funnelfox.com/docs/dashboard/experiments). Name the funnel as `[Title](editor_url)`
when the tool gave an editor_url, and describe screens and elements by their visible title or text,
never by funnel, screen, element or upload ids or version numbers.
