# Screen roles and mechanics

One closed vocabulary for the strategy, the screen list and the build. Each row of a screen list
names one role and one or more mechanics from this file, so a word means the same thing at every
step. Do not invent a role or a mechanic, and do not use a plural or a topic name ("questions",
"motivation") in their place.

## Roles

One role per screen. A screen that would take two roles is two screens, or the role that carries
its main job wins.

| Role | What the screen is for |
|---|---|
| `landing` | The first screen after the ad. Carries the message match and the first ask. |
| `social-proof` | User counts, media logos, awards, reviews, ratings. |
| `profile-question` | Who the visitor is: age, gender, body, situation, level. |
| `goal-question` | What they want to achieve. |
| `pain-question` | What is in the way: barriers, symptoms, failures so far. |
| `habit-question` | What they do now: routine, frequency, lifestyle, diet, sleep. |
| `commitment-question` | Readiness, willingness, a promise to themselves. Builds yes-behaviour. |
| `measure-input` | A number or a date the funnel will compute from: height, weight, target, event date. |
| `feedback` | Reacts to the answers just given. Includes segment echo ("x% of people your age…"). |
| `transition` | Opens or closes a block of questions. Pacing, not information. |
| `educational` | Explains the mechanism or the science behind the method. |
| `expert` | Authority: who built this, which method, which credentials. |
| `computed-result` | A score, level, BMI, profile or summary worked out from the answers and shown back. |
| `prediction` | The expected outcome: goal date, curve, projected result. |
| `gift` | A discount revealed as a reward before the paywall. |
| `loader` | Visible processing: the plan is being built. |
| `email` | Email capture. |
| `name` | Name capture. |
| `account` | Account creation or sign-in. |
| `pre-paywall` | The "your plan is ready" screen between email and the offer. |
| `paywall` | The offer and the plans. |
| `checkout` | Payment details. |
| `upsell` | An offer after the purchase, or a cheaper one after a decline. |
| `final` | App download, activation, handoff to the product. Never a support contact. |

## Mechanics

One or more per screen, from this list. Where a screen combines two, name both. `skippable`
always rides on another mechanic: write it next to the mechanic it modifies, never alone.

A screen whose mechanic has no name here stays unnamed: describe it in plain words in the row and
say that the vocabulary has no name for it. Do not force it into the nearest name.

### Question mechanics

| Mechanic | How it behaves |
|---|---|
| `single-choice` | One option, taps straight through. |
| `multi-choice` | Several options, a Continue button. |
| `chip-grid` | 10–20 compact options in a grid. |
| `image-choice` | Options carried by pictures, in rows or a grid. |
| `two-column-image` | Two picture options side by side. |
| `statement-scale` | "How much does this describe you", 1–5. |
| `emoji-scale` | A scale drawn as faces or emoji. |
| `true-false` | A statement accepted or rejected. |
| `ranking` | Options put in order. |

### Input mechanics

| Mechanic | How it behaves |
|---|---|
| `numeric-input` | A typed number, often with a unit toggle. |
| `slider` | A value chosen on a range. |
| `date-picker` | A date. |
| `text-input` | Free text, a name among it. |
| `email-input` | An email field. |
| `card-form` | Payment details. |
| `skippable` | The screen can be passed without answering. Always used with another mechanic. |

### Display mechanics

| Mechanic | How it behaves |
|---|---|
| `static` | Copy and pictures, one button on. |
| `static-chart` | A chart that illustrates, drawn the same for everyone. |
| `computed-echo` | An answer formatted and shown back ("Energy level: low"). |
| `computed-value` | A number derived from the answers (BMI, percentage, goal date). |
| `computed-chart` | A chart drawn from the visitor's own numbers. |
| `conditional-block` | Several variants on one screen, one shown by a rule. |
| `timed-loader` | A progress bar that runs for a set time. |
| `loader-questions` | A loader interrupted by one or more questions. |
| `rotating-proof` | Reviews or counts that cycle while the screen is open. |
| `modal` | Content over the screen: a sheet, a pop-up, a sequence of them. |
| `swipe` | Cards or slides moved by hand. |

### Offer mechanics

| Mechanic | How it behaves |
|---|---|
| `plan-picker` | Plans listed and selectable, one preselected. |
| `anchor-plan` | A plan priced to make another look better. |
| `timer` | A countdown tied to the offer. |
| `scratch-card` | A discount uncovered by scratching. |
| `prize-wheel` | A discount won by spinning. |
| `coupon-code` | A code shown and carried into checkout. |
| `exit-offer` | A different offer shown on an attempt to leave. |

The rules each role and mechanic must meet are in `flow.md` (roles), `questions.md` (question,
input and display mechanics) and `paywall.md` (offer mechanics).
