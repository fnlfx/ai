# Compliance rules for subscription funnels

The rules a funnel's own screens control, the topics that are the client's, and how a rule is set
aside. This is a working summary of public consumer-protection practice and platform policy, not
legal advice. Where law, platform rules and a niche's habits disagree, law and platform rules win.
A competitor doing something non-compliant is a risk, not a licence.

## The compliance level

- **Full compliance is the default.** Every rule below holds in every build. A broken rule is a
  critical in the review.
- **The user may set aside rules** from "Rules the funnel controls": one or more, or all of them
  as the least compliant level. Only the user's explicit request sets a rule aside. The rule names
  in the tables are for this file only. Toward the user, and in the strategy's `## Compliance`
  block, a rule is what it makes the funnel do, in plain words: "Set aside at your request: the
  first screen does not mention the subscription." Every other rule still holds.
- **Four rules never come off**, whatever is asked. Breaking them costs a client their payment
  provider. When asked to drop one, keep it, name it, say why, and offer the compliant alternative:
  the terms below the buy button with an unchecked checkbox that blocks payment, a real expiry or
  no timer, a genuinely random wheel or a plain discount, a result worked out from the answers or
  a screen that claims no analysis. The one exception is a copy of a funnel from its link: there
  the user may keep the source's version of a rule after a warning (copying-funnels), and the
  copy names it as kept at their request.
- **The honesty rules are not part of the level.** No level and no set-aside rule reaches them.
  When asked to drop one, keep it, name it, say why, and offer what the funnel can show instead:
  the client's own figures and proof, or a screen that needs none.
- **A figure written because the client had none is named in the report**, at every level, as
  one the client replaces before the funnel goes live.

### The four rules that never come off

| Rule name | What the funnel does |
|---|---|
| `charge-disclosed-before-payment` | The material terms are clear and conspicuous before billing details are taken: the recurring amount, how often, that it auto-renews, what triggers billing, the renewal price after an intro or trial, and how to cancel, quoted from the client's terms (without them: "until you cancel", and the report names the missing way to cancel). The disclosure sits directly above the buy button, or below it with an unchecked checkbox that blocks payment. It covers wallet buttons too, in contrasting type, never grey on grey. |
| `expired-countdown-ends-offer` | A countdown is bound to the device and really ends the discount, for good. It does not reset on reload or on a spin, and the discounted paywall is not reachable after it. A new visitor on a new device may get a fresh timer. Details in `timed-offers.md`. |
| `gamification-pays-out` | A wheel or scratch card that affects the price is genuinely random, and the discount it reveals is the one applied at checkout. |
| `worked-out-result-is-worked-out` | A result, score, plan or prediction presented as worked out depends on the visitor's answers. A loader or "analysing" screen reflects what actually happens. A screen that is the same whatever was answered breaks this rule. |

### Honesty rules

| Rule name | What the funnel does |
|---|---|
| `no-other-company-as-proof` | No press logo, publication, university or award the client cannot show it may use. |
| `only-client-brand` | Only the client's brand is named. A competitor or a brand from a reference never reaches a screen. |
| `facts-from-the-client` | Prices, deadlines and claims about the product come from the client or are not on the screen. The one exception is a placeholder written because the client had none, a proof figure or a price: the report names it as one to replace before going live. |

## Rules the funnel controls

| Rule name | What the funnel does |
|---|---|
| `subscription-on-first-screen` | The first screen mentions the subscription before the quiz starts: one noticeable line, merged into the value copy ("Answer a few quick questions to personalise your subscription"). |
| `real-personalisation` | Claims on the pre-paywall screen are substantiated, and its personalisation changes with the answers. A name shown over identical content is cosmetic. |
| `no-medical-claims` | No diagnosis, no treatment promise, no clinical "type" or "score" framing. Every study claim is substantiated. Assessment results carry a disclaimer; finance projections carry a regulatory one. |
| `respectful-transformation` | A transformation is one the product delivers, shown respectfully: never body-shaming, never extreme. |
| `billing-amount-most-prominent` | The billing amount is the most prominent price. A per-day price is allowed and visually secondary. |
| `strike-through-never-charged` | A struck-through price is a real price the visitor is never charged. Never strike through an amount that renews later. |
| `intro-terms-on-plan` | Each plan card shows the intro or trial price and the renewal price and period. |
| `badge-backed-by-data` | A "Most popular" or similar badge must be true. The strategy may place it; the approval message and the report ask the client to confirm their data backs it before going live. |
| `charge-cta` | A button that starts a charge, or a trial that turns into one, says so. It is not "Continue". The tap on it is the consent. |
| `no-pre-checked-consent` | No consent box is checked in advance, anywhere. |
| `disclosure-per-plan` | One billing disclosure per plan. Its amount, period and plan count match what the screen sells. When a price changes, change the title, price, charged-today, renewal label and disclosure together. |
| `legal-copy-survives` | Restyling, shortening or rewriting never deletes or dilutes a legal element. New copy on a legal element is merged, not replaced. |
| `checkout-restates-terms` | Billing terms and auto-renewal are visible before the charge. The total restates period and contents; tax is included or its own line. |
| `fair-upsell` | A one-time upsell describes what is bought before the button and carries consent text ("By clicking, we'll charge the payment method previously provided"). "No thanks" is as visible as the accept. It never sells what the plan already includes. A subscription upsell goes through a full checkout with its terms. |
| `guarantee-as-written` | A money-back guarantee appears only if the client offers one as part of the offer, and its conditions are on the paywall. A refund policy in the client's terms is not such a guarantee: the funnel does not quote it. |
| `program-is-a-subscription` | "Program", "challenge" or "printable" framing is fine only with the subscription terms on the plan card and at checkout. |
| `one-paywall-for-all-traffic` | Every visitor sees the same compliant paywall. Personalise by copy and offer within these rules, never by serving a non-compliant one to paid traffic. |

## The client's responsibility

The build neither adds, asks for, enforces nor blocks on these. Name them in the report when the
work touches them.

- **Ads and creatives:** claims, before-and-after pictures, medical wording, a clean version of
  every creative, no cloaking.
- **Account and cancellation screens:** a "Manage Subscription" button at the first level of the
  account settings, cancellation as easy as sign-up, win-back offers only after the cancellation is
  confirmed.
- **Refunds:** honouring a guarantee in practice and handling refund promises.
- **Support:** answering in reasonable time, never asking a user to justify a cancellation.
- **Renewal reminders** where a jurisdiction requires them.
- **The statement descriptor** on the card statement: clear is the compliant default.
