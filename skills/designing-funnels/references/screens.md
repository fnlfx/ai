# Screen ideas

Ideas for every screen type, gathered from top web-to-app funnels. They are a bank to choose from,
not templates: pick what fits this brand, audience and story, mix two ideas, or invent your own.
Two funnels for different products should not look alike. The firm rules every screen meets are
in the skill ("Marketing-grade screens", "Visual quality"); nothing here overrides them, the theme,
the strategy or the compliance rules. Roles and mechanics are the names of the screen list.

## How to choose

- **Let the brand set the style**, once for the whole funnel. Playful or young: illustrations,
  bright cards, emoji, chips. Premium or calm: photography, line icons in soft circles, more white
  space. Expert or clinical: numbers, charts, authority cards.
- **Vary the layouts.** The first idea in a list is not the default. Never more than four
  questions in a row with the same layout; screens that are not questions change the kind of
  visual from one to the next.
- **One series of pictures.** Generated photos share light, crop, outfit and background across the
  funnel; illustrations share one style.
- **Echo and personalise.** A reaction's headline quotes the answer it reacts to; from the third
  screen on, use what the visitor said (age band, goal) where the strategy allows it.

## Sizes that read well

Defaults for a 375–390 px wide screen; the theme's values come first.

- Side padding 16–20 px. Headline 24–28 px, weight 600–700, about 24 px below the header; subtitle
  16 px in a muted text colour; captions and legal copy 12 px.
- First option 24–32 px under the headline block. Option cards 64–80 px high, radius 16–20, gaps
  8–12 px; a 56 px tile holding a 32 px icon, or an emoji of 24–48 px.
- Cards: radius 16–24, padding 12–24; white cards on a lightly tinted screen, or tinted cards on
  white.
- Pinned button 48–56 px high, full width, in the thumb zone; a soft fade or a thin top border where
  content scrolls under it.
- Chips: about 24 px high, radius 8, 12 px text with a small icon ("⏱ 3-minute quiz", "✓ Reviewed
  by an expert").

## First screen (`landing`)

The first screen is already a question; there is no separate start screen.

- **Answer cards as the hero:** two tall photo cards (gender) with a label chip at the bottom; a 2×2
  grid of age cards, each a photo with a label bar ("Age: 30–39 →"); list cards with a cut-out photo
  of someone that age on the left. The cards fill at least half of the first view, with the same
  model or outfit across them.
- **A custom hero:** the product's picture in a soft circle or frame with three or four floating
  benefit chips, each with an emoji, above age tiles with emoji.
- An eyebrow chip ("⏱ 3-minute quiz") over a promise of two or three lines, one short subtitle, and
  the legal line small at the bottom.

## Single choice (`single-choice`)

Tap moves on. One kind of leading visual per screen: an emoji or icon in a soft tile, a line icon
in a tinted circle, a 3D emoji image, or a photo crop flush to the card edge (age, body area,
food). Text only when every answer is a long phrase.

- **Icon list**, the workhorse: 3–6 cards, a 16 px semibold label, an optional second line in muted
  14 px, an optional radio or chevron on the right.
- **Narrow options beside a figure:** options in the left half, a cut-out photo of a person or the
  product on the right, bleeding off the edge; the pose or object matches the question.
- **Photo above a 2×2 grid:** a rounded photo, four short text options in two columns, a helper line
  ("1 glass is about 8 oz").
- **Low options:** two to four short options in the thumb zone under an illustration.
- **Two columns** only for labels of about 8 characters (age bands, Yes and No).
- **A custom answer element** now and then (illustrated tiles, a `slider`, `swipe` cards) where the
  brand's style asks for a look options cannot reach; it holds its answer like any custom question.

## Picture choices (`image-choice`, `two-column-image`)

- 2×2 photo cards with the label and a radio on a bar under the photo.
- Two cards whose cut-out figure pops out above the card top, a label bar, and a small text link
  under them ("Prefer not to say").
- For anything visual: body type, style, food, place. One photo series: same light, outfit, crop.

## Several answers (`multi-choice`, `chip-grid`)

"Pick all that apply" in the subtitle, the pinned Continue waits for one answer, and a "None of
these" option has its own icon.

- An icon list with a square checkbox on the right; or no checkbox and a tint on the selected card
  (a light brand tint and a 1–2 px brand border).
- Cards with a photo flush right (body areas, foods) and no checkbox.
- 2×2 picture cards with a checkbox.
- Chips in two or three columns, a check badge on a selected chip's corner; a chip can open
  follow-up chips (a second option set shown by `visible-if`).
- An "Other" card with a text field for what the list misses.
- One option per row when a label is longer than about 8 characters; a long list scrolls under the
  pinned button.

## Statements and scales (`statement-scale`, `emoji-scale`, `true-false`)

- The statement in a quote card (a big quote mark in the primary colour), a 1–5 scale as five
  joined squares, "Not me" and "Totally me" under its ends.
- Icons on the steps (👎 … 👍), or emoji whose size grows with the intensity.
- After the tap: the chosen step tinted and a reaction card under the scale (a bold fact and one
  sentence, with a star or an emoji), one per answer by `visible-if`; then Continue.
- `true-false`: the statement in a quote card and two big options with ✅ and ❌.
- After four statements in a row, a reaction or a different kind of question.

## Inputs (`numeric-input`, `slider`, `date-picker`, `email-input`, `text-input`)

- **A number with a unit** (height, weight, goal weight): a custom element that holds the answer: a
  unit toggle (a two-option segmented control), one big borderless number (32–40 px) with its unit
  and a thin rule under it, the allowed range ("from 90 to 243 cm"), a line on why it is asked;
  Continue waits for a valid value.
- **Pickers:** a wheel for age or height, a ruler that slides for weight, always with the value shown
  large.
- **Age:** tiles with emoji or photos, or a wheel.
- **Email or name:** a headline with an accent phrase about what arrives ("Where should we send your
  plan?"), a 56 px field with an icon, a lock and the privacy line, the button right under the field
  so the keyboard does not hide it, and a trust block below it (rating, awards, user count) instead
  of empty space.

## Reactions and other screens between questions

Each has one visual taking a third of the screen or more, short copy and the pinned button.

- **Answer echo** (`feedback`): a headline that quotes the answer, a small icon tile, two lines. The
  only screen led by text.
- **Week-by-week timeline:** three or four cards on a vertical line, the last one highlighted.
- **Before and after card**, or a **stat card** with one big number.
- **Education** (`educational`, `transition`): a left-aligned headline, two short paragraphs with a
  bold phrase, a rounded image under them.
- **Photo with a bottom sheet:** a full-width photo on top, a white sheet with rounded top corners
  over its lower part, then headline, body and a three-row checklist.
- **Product mockup:** a phone frame showing the visitor's plan, with rows wider than the frame
  (photo, name, "480 kcal · 8 min") running over its edges.
- **Comparison chart** (`static-chart`): a grey up-and-down curve for the usual way against the
  brand's smooth curve with an area fill.
- **Authority** (`expert`): a hero image with an expert card overlapping its bottom (avatar, "✓
  Reviewed by an expert", name, role) and a quote; or rows of experts with photo, name and
  credentials. Placeholders are named in the report.
- **Proof** (`social-proof`, `rotating-proof`): a big figure that counts up, avatars, stars and a
  rotating review card; rows of short review pills drifting sideways; a tinted panel with the
  number, a quote card and the logos the client gave. Personalise it ("people in their 30s").
- **Welcome:** a mascot or a photo, a left-aligned headline, two or three lines.

## Results, prediction and loader

- **A worked-out value** (`computed-result` with `computed-value`): a semicircle gauge or a ring
  with the value large in the middle, a coloured category pill, the inputs it used in two small
  tiles, one kind sentence; or a gradient scale (Low to High) with a "Your level" marker. A target
  (calories, minutes a day) is a ring with the number and its split as bars.
- **A profile summary:** a hero card, then the answers that matter as 2×2 fact tiles (icon, small
  label, value). Keep any warning to two lines.
- **Prediction** (`computed-chart`): "you could reach **160 lb by April 9**", a curve from today to
  the goal with both ends labelled, month labels, a goal zone, a footnote that results vary; or
  bars that change colour toward the goal.
- **Loader** (`timed-loader`, `loader-questions`): a ring or labelled bars that fill, three to five
  named steps that tick, review cards under it (the next card peeking), and a yes/no question card
  that pops up two to four times along the way; when done, a checklist and the button.
- **Plan ready** (`pre-paywall`): a stacked headline ("Your personal / plan name / is ready") over
  the personal graph, or a recap card of the answers and what the plan includes, each row with an
  emoji.

## Offer (`gift`, `paywall`, `checkout`)

Parts and order follow `paywall.md`. A countdown or a discount only when the offer really has one,
built by `timed-offers.md`; a scratch card or a wheel only for a `gift` the strategy plans, and it
reveals the discount that checkout applies.

- A recap card "Built from your answers" (emoji, label and answer rows), or the profile's fact
  tiles.
- Now and goal side by side: the same person before and after, or the visitor's numbers today and
  at the goal, with two or three small metrics.
- A sample of what the visitor gets, as cards (meals, lessons, workouts).
- Plan cards with a radio, the per-day price large in its own box, the billed amount and the
  renewal line; one badge on the preselected plan.
- The button, the billing disclosure, a "Pay safe and secure" line and card logos.
- Sections that open with an emoji in a soft tile above the heading: what is included (rows with
  check icons), reviews, a FAQ accordion, a money-back card only if the client offers one; then the
  plans and the button again.
- Checkout: a summary card (the plan, the amount due today large, the per-day price small), the
  disclosure, the Checkout element.

## Final (`final`)

A generated image, an eyebrow with an emoji ("YOU'RE IN 🎉"), a headline that welcomes them, three
numbered steps on a card, the store or product button pinned.

## Chapters

The header's progress bar belongs to the theme; never rebuild it as content. Show chapters with the
eyebrow instead: one section name ("YOUR GOAL", "YOUR HABITS", "ALMOST DONE") for each of three to
five blocks across the funnel. Screens between questions can leave it out.
