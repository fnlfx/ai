# Funnel flow, arc and screen roles

Roles and mechanics are the names in `vocabulary.md`. A rule written for a role or a mechanic
applies wherever that role or mechanic is used. Where the approved strategy departs from a rule
here, it says why, and the strategy wins. No rule of `compliance.md` yields to the market brief.

## Stages and their jobs

The path: ad → first screen → quiz → result and prediction → loader → email → paywall → checkout → upsell → app.

| Stage | Job | Typical failure |
|---|---|---|
| Ad | Picks the audience and makes a promise | A promise the funnel never continues |
| First screen | Continues the ad's message and gets one easy tap | A sign-up, a long intro, a new message |
| Quiz blocks (profile → pain → commitment) | Learn goals and barriers, build yes-behaviour, collect the inputs for computed values | Questions with no payoff; data entry too early; too many pains in a row |
| Interstitials | Reward the answers; add value and trust between question blocks | Generic motivation not tied to the answers; decorative screens that add exits |
| Result and prediction | The first value: predicted outcome, goal date, profile | Too much detail; a verdict ("you're a mess"); numbers not derived from the answers |
| Loader | Shows that the answers were processed and a plan is being built | Claims an analysis that does not happen |
| Email | An identifier for the app and one more step of investment | "Create account" framing; name or phone asked here; a bait bonus |
| Paywall and checkout | The offer as the way to the stated goal (`paywall.md`) | See `paywall.md` |
| After purchase | The next step and the handoff to the product | A funnel that ends on the payment |

## The three drops

Think in three drops, not in forty screens:

1. **First screen → second screen.** The biggest drop normally sits here. A bigger drop later is
   abnormal: find out why.
2. **Second screen → paywall shown.** The quiz drop.
3. **Paywall → purchase.**

- Reach to paywall is a trap metric. A quiz that filters out low-intent visitors can lower it and
  raise purchases. Judge by purchase rate and revenue per user.
- Fix in drop order: the ad and first-screen match, then early engagement, then loader, email and
  paywall, then pricing.

## The arc

The order is the same in every niche. A longer funnel buys nothing by itself.

- **Length**, counted from the first screen to the paywall. The market brief's target length,
  where it gives one; else the niche's row below; else 8–12 screens for warm or retargeted
  traffic, 20–28 for cold traffic and most products, 25–30 only where a thorough assessment is the
  product's own promise. Pain-driven quiz niches have at least 20 screens; when in doubt, longer.
- **Open low.** The first ask costs nothing: age, a preference, a single tap.
- **The goal is asked within the first three screens.** Its answer frames every later screen and
  the offer.
- **Proof lands within the first four screens**: the client's own, or placeholder figures the
  designer names to replace.
- **A screen between questions every three to five questions**: a reaction quoting something the
  visitor just answered, or proof, education, a chart or an expert, a different kind each time.
  This stops the middle of the funnel from leaking.
- **At most two `statement-scale` questions early**, then an optional closing pack (`questions.md`).
- **The closing run is fixed:** the value transition, `prediction`, `loader`, the optional `email`,
  the optional commitment device, then the `paywall`. The visitor decides on the prediction.
- **A commitment device** (hold a finger, sign a name) **is the last screen before the paywall**,
  never earlier, or it is one more screen of agreeing. In a screen list it is a `transition` row
  with `unnamed: hold` or `unnamed: sign`, never a `commitment-question`.
- **The funnel ends on a `final` screen** after checkout.
- **Every question earns its place.** If the visitor cannot see why the product needs the answer,
  cut the question rather than reword it.

### Typical lengths by niche (screens)

Used when the market brief gives no corridor. A length in the strategy that leaves both says why.

| Niche | Starting corridor | Notes |
|---|---|---|
| Weight loss (general, cold traffic) | 30–40 | short or retargeting 8–12; medical sub-type 18–25, symptom first |
| Fitness | ~40 | an ~80-screen funnel works only with a strong brand and very high need |
| Mental health, mindfulness | 20–28; 30–70 reported as normal | short funnels do not win here |
| Astrology | 20–28; deep hypnotherapy 28–35 | 20+ questions justify a "personalised reading" |
| Yoga, pilates | 25–32 body-focused; 20–25 meditation | |
| Dating, relationships, language learning | 15–22; language learning 24–36 | the profiling is the product |
| Productivity, career | 10–18 | professional audience, less patience |
| AI photo and video | 10–15 | photo upload is required |
| AI companions, social, utilities | 8–15 | high intent; every extra screen risks a drop |

## The screen

- **One job per screen.** A screen that asks two things is two screens.
- **The ask is reachable without scrolling** on a screen of about 375×700: the question, the first
  row of its options and the control that moves on.
- **The primary action is pinned to the bottom**, in the same place on every screen. The paywall
  and the checkout are the exception: their buy button stays in the page, under the plans and the
  billing disclosure (`paywall.md`).
- **Exactly one way forward.** Where tapping an option advances, no button; else exactly one.
- **Content starts under the header.** Never push it toward the middle with padding. A short
  screen that asks nothing carries a visual; a question keeps its options under the headline,
  with the space below them empty.
- **One typography per block.** Two sizes means two blocks.
- **One spacing scale:** 4, 8, 12, 16, 24, 32, 48. Never use spacing to position something.
- **The header is the header's.** Never rebuild a progress bar, back arrow, step counter or logo
  as content.
- **Option sets are uniform.** Every option carries an icon or a picture, one kind per screen
  (text only when every answer is a long phrase); a grid takes an even number of options.
- **Progress is coarse:** three to five named stages across the funnel, never one tick per screen.

## Per role

| Role | What the screen must get right |
|---|---|
| `landing` | Carries the message of the ad. The first ask is on it or one screen later. |
| `social-proof` | One claim, one piece of evidence: counts for a large product, reviews for a well-reviewed one. The client's own proof first, else placeholder figures the designer names to replace; never another company. |
| `profile-question` | Asked only where the answer changes a later screen. Gender only where personalisation turns on it. |
| `goal-question` | Options are this product's outcomes in the visitor's words. Its answer is quoted again later. |
| `pain-question` | Names the barrier the product removes. Has a "none of these" option where the list could miss. |
| `habit-question` | Asks about today, not about intentions. |
| `commitment-question` | One per funnel: the last question of the quiz, directly before the closing run, after the closing statement pack and its `feedback` screen when there is one. Not the commitment device of the arc. |
| `measure-input` | Collects the number a later `computed-value` or `computed-chart` needs. |
| `feedback` | Quotes the answer it reacts to. A reaction that fits any answer is not a reaction. |
| `transition` | Opens or closes a block. No new question and no new claim. |
| `educational` | Explains the mechanism, not the product. |
| `expert` | A real person and credentials the user gave, else a placeholder expert voice the designer names to replace; never a real institution the client cannot show. |
| `computed-result` | Shows the working, or at least the inputs it used. |
| `prediction` | The visitor's own numbers and dates, the direction matching the metric. A disclaimer where the outcome is not guaranteed. |
| `gift` | Revealed as earned, with a value and a code the client controls. |
| `loader` | Three to five steps naming what is being built. Its length comes from the strategy. |
| `email` | Framed around what arrives ("where should we send your plan?"). Carries the privacy line. |
| `pre-paywall` | Four to six attributes derived from the answers, then five to seven things the plan includes. |
| `paywall` | The parts and order in `paywall.md`. One offer, one call to action. |
| `checkout` | See `paywall.md`. No new offer and no new question. A failed payment lands on a named screen. |
| `upsell` | After the main purchase, clearly optional, with a "No thanks" as visible as the accept (`compliance.md`). |
| `final` | What happens next and the one action to take (a store button, "check your email"). Only links in the funnel or given by the user, and never a support contact: support is the client's. |

## When to add a screen, when to edit

- The stage exists (there is already a proof screen, a results screen): **edit it**, do not add a
  second one next to it.
- The stage is missing: **add one screen** at the stage's position, built by duplicating a similar
  screen in this funnel (same header, spacing, button style).
- The user names a position ("right before the paywall"): put it exactly there, and make sure
  the neighbours' navigation still flows through it.
- Do not add screens that only repeat what the next screen says.

## Personalization and playback

- Play answers back with `{{customId}}` variables (an Options answer renders its label). Give the quiz's
  Options elements readable `customId`s if they have none, and use each only after it is answered.
- Write around the label so it reads well whatever the choice: "Language: {{language}}" or a list
  of "label: answer" rows is safer than weaving a label into a sentence.
- Projections ("where you could be in 12 weeks") are framed as possible, not guaranteed, and use
  a chart drawn from the visitor's numbers, not an image.
- The paywall can echo the goal below a headline free of `{{…}}`: "Built for your goal: {{goal}}".

## Proof

- Use the proof the user or the funnel gave first: the client's own rating, user count, named
  reviews, quotes in the funnel. Never another company, publication, university or award.
- Put one proof screen within the first four screens and optionally one closer to the paywall,
  where doubt peaks.
- Tie it to the visitor: "People learning Spanish like you…" reads better than a generic boast, as
  long as the claim stays true.
- Without the client's figures, keep the screen: the designer writes plausible ones (a count, a
  rating, a review, an expert voice), each named in its report to replace. The strategy writes none.
