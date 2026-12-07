# Timed offers and the full-price twin

A paywall that shows a countdown Timer together with a discount (a struck-through price, a promo
bar, "50% OFF") promises a limited-time offer. If the countdown ends and the visitor still gets the
same discounted price, the urgency is fake: misleading to buyers and a legal exposure for the
merchant, the same class of problem as broken legal copy. So the offer must really expire into the
full price. FunnelFox's own editor does this with a **full-price twin**
(https://funnelfox.com/docs/elements/timer).

## When it applies

Whenever you build or edit a paywall that has both a Timer and a discount, whatever is asked: an
expired countdown always ends the offer, and a request for a timer that restarts or never ends is
refused with that reason (offer a real expiry, or no timer). Skip the twin only when one already
exists (a screen titled "… (no discount)" that the Timer's completion leads to). Never create a
second twin; update the existing one when prices change.

## The discounted paywall

- Timer text says what ends: "Your 50% discount ends in {{countdown}}" — not a vague "Hurry!".
  A few minutes (e.g. 10–15) is typical.
- The discounted plan shows the discounted amount as the charged price; the headline or badge
  states the real discount, correctly computed. Strike the full price through (`oldPrice`) only
  when the discount lasts for every period. A discount on the first period only shows the full
  price as the renewal price next to it, never struck through: a struck-through price is never
  charged.
- Billing disclosures quote the discounted amount actually charged today and the renewal price
  (full price if the discount is for the first period only). Follow editing-funnels's legal rules.
- The discount the user asked for is a price the user gave. When no product has that price yet,
  build the offer anyway and name, under "Needs a decision", the price to create in billing and
  connect to the discounted plan before publishing: until then checkout charges the product's own
  price.

## Building the twin (use editing-funnels for the mechanics)

1. **Clone** the discounted paywall, and any separate checkout screen it navigates to, with fresh
   ids throughout (editing-funnels "Duplicate a screen"). Title each clone "<title> (no discount)".
2. **Strip the offer on the twin**: remove the Timer and any promo-code element; delete every
   `oldPrice` (plan props and `priceBlock`); make the full price the charged price; rewrite
   discount wording in headlines, badges and billing disclosures to the full price. Its legal
   elements stay, with amounts matching what the twin charges.
3. **Place** the twins at the end of the funnel (end of `screens[]` and `tree`). Give every action on
   a twin an explicit screen target (for example the twin checkout, then the original after-purchase
   screen); a screen at the end must not rely on `null` "next screen".
4. **Wire expiry** on the original paywall's Timer:
   `props.completeAction = { "type": "navigate", "payload": { "type": "const", "value": "<twin id>" } }`,
   `props.persistent = true` (the countdown survives reloads and returns),
   `props.synchronizedCountdown = false`.
   A returning visitor whose countdown has ended lands on the full-price twin.
5. Validate, and report that the funnel now has a "(no discount)" screen and why; users sometimes
   delete it thinking it is a stray copy.

## Never

- A countdown that restarts on every visit, or expires into the same price.
- "Only N left", "N people are viewing this", or any scarcity the funnel cannot back.
- A discount percentage computed from an invented "original" price.
