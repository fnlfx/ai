# Paywalls, plans, checkout and upsells

The screen the whole funnel pays for. The honesty rules behind every line here are in
`compliance.md`; timed and discounted offers are in `timed-offers.md`.

## Anatomy (top to bottom)

1. **The timer**, where the offer is timed. Its own button goes somewhere real, and when it runs
   out the offer really ends.
2. **The promise**, first and in the visitor's own goal words, not the product's features or name
   ("Your Spanish plan is ready" beats "Unlock Premium").
3. **The visual** the strategy chose: a before-and-after, a chart drawn from the visitor's numbers,
   a blurred version of their own result, an animation, or one image that
   reads in two seconds.
4. **The plan summary**, echoing two or three of the visitor's answers so the offer reads as
   theirs.
5. **The plan picker**: one plan preselected, the per-day price on the long plans, a struck-through
   price only where the discount is real, and the billing disclosure directly under the picker,
   one per plan.
6. **The call to action**, saying what the tap does, in the page right under the picker's
   disclosure and never pinned to the bottom, repeated lower down after a second copy of the
   picker for the visitor who scrolled past.
7. **The wallet buttons**: Apple Pay and Google Pay first, card after them.
8. **The promo code**, as the product's promo element, never faked out of a text field.
9. **The money-back badge**, only where the client offers one.
10. **Proof**: reviews and counts the user gave, else placeholder figures the designer names to
    replace.
11. **The questions**, three to five, the first one open, on every paywall by default. Leave the
    block out only when none of the brief's comparable funnels has one. Among them: can I cancel,
    how the personalisation works, and what makes this product different. Answers come from the
    context's FAQs and features.

The strategy sets the offer shape and the mechanics from the market brief: how many plans, an intro
offer or a trial, whether there is a timer at all. Prices and discounts come from the products or
the user. It does not change the order above or any rule of `compliance.md`.

## Offer mechanics

| Mechanic | Constraint |
|---|---|
| `plan-picker` | One plan preselected, each plan with its own disclosure, and the per-day price shown on the long plans. |
| `anchor-plan` | The anchor is a plan that can really be bought. |
| `timer` | Expiry changes what is offered (`timed-offers.md`). |
| `scratch-card`, `prize-wheel` | The prize is the discount the offer actually gives, applied at checkout. |
| `coupon-code` | The code works at checkout. |
| `exit-offer` | A genuinely different offer, not the same one restated. |

## Presenting plans

- 2–3 plans. More options slow the decision.
- Preselect the plan you recommend (`defaultPlan` on the Plans element) and mark it with one badge
  ("Most popular" or "Best value"). One badge per paywall. "Best value" follows from the prices
  shown. "Most popular" is placed and named to the client to confirm before going live.
- The billing amount is the most prominent price on each plan. A per-day, per-week or per-month
  equivalent is secondary. Never lead a plan card with an equivalent that hides an upfront charge
  ("$0.43 / day" in large type over a small "$79.99 billed today").
- Where plans show an equivalent, all of them use the same unit, so they compare at a glance.
- With a longer and a shorter plan, show what the longer one is worth: "Save 66%" against the
  shorter plan bought for the same time (12 × the monthly price), or its per-month equivalent
  ("$9.99 / mo") as secondary text. Compute from the prices shown, round down, keep it next to
  the plan it describes, never more prominent than the billed amount.
- A struck-through "was" price is a real price for the same period that is never charged (the
  monthly plan's price when showing the yearly plan per month). Never an invented reference price,
  and never a struck-through amount the visitor will be charged later.
- Product claims from the context (savings, outcomes) stay the product's claim, not a fact about
  users or this visitor: "Acme estimates members save about $X a year", never "You'll save $X".
- Put the recommended plan where the eye lands first; do not hide cheaper plans.
- Plan titles: plain durations ("1 month", "12 months"). Put the persuasion in the badge and the
  per-period price, not in the title.

## Trials and intro prices

- Name the trial and what happens after it on the plan itself: "7 days free, then $39.99 / year".
- An intro price (first period cheaper) always shows the renewal price and period next to it.
- "Cancel anytime" only when true and when the cancel path is stated in the legal copy.
- The CTA says what happens: "Start free trial" for a trial, "Start my plan" for a paid start.
  Never "Continue" when the tap charges.

## Proof on the paywall

- Reviews with names, from the user, else placeholder reviews the designer names to replace. Among
  them, an honest four-star one reads as realism.
- Proof next to a longer plan can move visitors to it, only when the claim is the client's and
  true.
- Award logos, media mentions and store-rating icons do little here, and another company's mark
  is not used at all (`compliance.md`).
- A paid-trial price-selection screen carries no proof and no promo.
- No guarantee or comparison screens before the paywall.

## Checkout

- Checkout is the Checkout element, on the paywall ("integrated", good for short funnels) or on its
  own screen right after it. Keep its providers and methods as configured.
- A separate checkout is one screen per plan, each with that plan's name, price, terms and
  disclosure.
- Billing terms and auto-renewal are visible before the charge. The total restates the period and
  what is bought; tax is included or shown as its own line.
- A short trust line at the top and payment logos reduce last-minute doubt.
- No new offers and no extra questions. A failed payment lands on a named screen.

## Upsells

- After the main purchase only. Describe what is bought, for how much, before the button, with its
  consent text.
- "No thanks" is as visible as the accept and works as well.
- Never sell something the plan already includes. A subscription upsell gets its own full checkout.

## Reviewing a paywall: checklist

- Does the promise speak to the visitor's goal, in their words?
- Is one plan preselected and badged, and do all equivalents use one unit?
- Is every number (price, saving, per-day figure, "was" price) true and consistent with the plans
  and disclosures?
- Is the billing amount the most prominent price on each plan?
- Does the longer plan show its value (savings % or per-month equivalent)?
- Does the CTA say what the tap does, sit in the page under the disclosure (not pinned), and
  repeat at the bottom on long screens?
- Is any urgency real (`timed-offers.md`)?
- Is every piece of proof one the user gave, or a placeholder figure the report names to replace?
- Is the legal copy intact, one disclosure per plan, above every buy button including wallets?

Use FunnelFox Experiments (https://funnelfox.com/docs/dashboard/experiments) to test paywall
variants instead of guessing; price localization is covered at
https://funnelfox.com/docs/editor/pricing-localization.
