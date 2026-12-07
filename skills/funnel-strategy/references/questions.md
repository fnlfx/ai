# Questions, inputs, feedback and copy

Roles and mechanics are the names in `vocabulary.md`. Where the arc puts each question block is in
`flow.md`; this file is about the screen itself.

## Question design

- One question per screen. A short question as the headline; an optional one-line subtitle for
  why you ask.
- Ask only what a later screen uses: a result, the plan, paywall copy, a branch. If nothing uses an
  answer, cut the question or start using it.
- Answers are short, parallel and mutually exclusive, and cover everyone. Add "Other" or
  "Something else" where the list could miss.
- Build yes-behaviour: easy questions the visitor agrees with, so the paywall is one more yes.
- Mix formats to keep momentum. A `statement-scale` question ("How true is this for you?")
  validates a pain without making the visitor type.
- Some friction is useful: a question that takes thought makes the plan feel earned. Data entry
  early in the funnel is not useful friction.
- Sensitive questions (health, money, relationships) get a short reason and neutral wording.
- Emoji icons on answers: all answers on a screen or none.

## Per mechanic

| Mechanic | Constraint |
|---|---|
| `single-choice` | Three to six options. No button: a tap moves on. |
| `multi-choice` | Four to eight options, a Continue button, and a "none of the above" where the list could miss. Say "choose all that apply" in the subtitle. |
| `chip-grid` | Ten to twenty options, all readable without scrolling. |
| `image-choice` | The pictures share one style and differ only on what the question varies. |
| `two-column-image` | An even number of options; two different subjects, not one subject twice. |
| `statement-scale` | At most two early in the funnel: more and the pace dies. A closing pack of four or five may come late in the quiz, before the `commitment-question`, with one `feedback` screen right after it that answers the statements the visitor agreed with; the pack's answers feed it. No pack without that screen. Each statement's role is what it validates: `pain-question`, `goal-question` or `habit-question`, never the `commitment-question`. |
| `numeric-input` | A unit toggle wherever two units are in use; the chosen unit is carried through every later screen. |
| `slider` | Only where the exact value does not matter. |
| `date-picker` | Only where the date is computed from. |
| `email-input` | One field, and validation that says what is wrong. |
| `skippable` | Named as skippable on the screen, not hidden. |
| `static-chart` | Never drawn as a picture, and never dressed up as the visitor's own data. |
| `computed-value` | Derived from a real answer, with the inputs visible. |
| `computed-chart` | The visitor's own start and target on the axes. |
| `conditional-block` | Every variant reachable; none left as the template's text. |
| `timed-loader` | The bar reaches the end before the screen moves on. |
| `loader-questions` | Two to three questions, each cheap to answer. |
| `rotating-proof` | Reviews the user gave, else placeholder reviews the designer names to replace. |
| `modal` | Dismissable, and the funnel works for the visitor who dismisses it. |

## Feedback screens

- A `feedback` screen reacts to the answer just given and quotes it. A reaction that fits any
  answer is not a reaction.
- The tone is "We hear you: this is common and fixable." Validate, do not judge.
- Match the niche: validating in dating, reassuring in language learning, empathetic in mental
  health.
- A segment echo ("people your age often…") is a `feedback` screen. It needs a fact the user gave;
  without one, reflect the answer instead of inventing a figure.

## Copy

- One message per screen, the question next to its answers.
- Simple words. Second person. Short headlines.
- Name the pain concretely, in the visitor's words. Keep the outcome and the plan vague: the
  curiosity gap is what the paywall opens.
- Speak to the outcome, not the feature: "Sleep through the night", not "Sleep tracking".
- Frame results as potential ("you could"), never as a verdict ("you are").
- Never judge or moralise about an answer. In sensitive niches, take the blame off the visitor:
  "Procrastination isn't laziness, it's a sign of something deeper."
- No diagnosis, no treatment promise, no medical claim in the quiz. A claim with a number needs
  the client's source.
- Pains named in the quiz come back on the results screen and in the paywall headline.
- Quiz screens use "Continue". The email screen's button asks for the plan ("Get my plan"), not
  for an account.
- Ask for the name only after the email, and only where a later screen uses it.

## Element settings

- **Email.** One field, validation that says what is wrong, and domain autocomplete on.
- **Options.** Every option has a visible label and a stored value. Later screens compare against
  the value, so set it before writing any condition against it.
- **Typed over spun.** Where the visitor knows their own number (weight, height, age, a target), a
  typed field beats a wheel or a picker, unless the strategy says the niche does otherwise.
- **Everything leads somewhere.** No button, option or payment control without a destination.
- **Conditions are the personalisation.** Where a screen can speak back to an earlier answer, it
  does. An answer that no later screen reads is a fault.
- **Screen kinds and the funnel's end** are set the way the product expects. Get them wrong and
  the client's events, integrations and reporting go quiet without anything looking broken.
- **After payment.** A failed payment, an upsell taken and an upsell refused each land on a named
  screen. Check this by reading the funnel.
