# The check

For the main conversation. A check runs the product's funnel diagnostics on a saved version, walks
one path to the paywall on the FunnelFox server and looks at the picture of every screen. The
`reviewer` subagent does it and never changes the funnel. It needs no browser on the user's
computer and uses none of the organization's AI allowance. One check runs at a time in an
organization.

## What runs after a save

| After | What runs |
|---|---|
| A build from an approved screen list (funnel-strategy, step 8) | the check, `Asked by: build` |
| A copy of a funnel from its link (copying-funnels) | the check, `Asked by: build`, with the `Copy:` line |
| A change whose designer report says `Path: touched`, or a saved change whose report has no `Path:` line | the check, `Asked by: change` |
| A change with `Path: untouched` and `Changed screens:` naming more than one screen, or `all` | a look at those screens, `Asked by: look` |
| A change with `Path: untouched` and one screen changed, or none | nothing: end the reply with "Run the check?" |
| The user asks for a check, or for a review that needs one | the check, `Asked by: user` |
| The designer did not save | nothing |
| The save of a fix round | nothing of its own: the loop below runs the next check |

A change of a button's target, a branch, a condition, a question's answers, the screens or their
order, a custom element or Raw code that navigates is `Path: touched`, however small. A rebrand or
a copy pass across screens is a look. A colour or a headline on one screen is the offer.

## Brief a new reviewer each time

Start a new `reviewer` subagent for every check and every check again; never send a follow-up to
an earlier one. Before it starts, tell the user in one line that the check runs: diagnostics, a
picture of every screen and a walk to the paywall, a few minutes, longer when another check of the
organization is running (a look: the changed screens are looked at). Brief it with these lines
only:

```
Project: <name> (<project_id>)
Check: funnel <funnel_id> version <version>
Strategy: funnelfox/strategies/<file>.md
To replace: <the designer's To replace line>
Compliance: <the designer's Compliance line>
Asked by: build | change | look | user
Changed screens: <the designer's Changed screens line>
Copy: funnelfox/captures/<name>/
```

- `Check:` is the designer's `Check:` line. A check the user asks for takes
  `Check: funnel <funnel_id> latest saved`.
- `Strategy:` is the file in `funnelfox/strategies/` whose `## Status` names this funnel, or
  `Strategy: none`.
- Leave out `To replace:` and `Compliance:` when there is no designer report,
  `Changed screens:` except for a look, and `Copy:` except for a copy of a funnel from its link
  (the capture folder the copy was built from).

## The loop (build, change, look)

- `Ready: yes`: report, except a copy that still differs from its source (below).
- `Ready: no`: send the criticals to the same designer with SendMessage, by screen title, and ask
  it to fix them, save and report again. Pass each critical as the reviewer wrote it, the screen
  and the fault, with no fix of your own such as "pin the button" or "centre the content": the
  designer picks the fix by its rules. Warnings stay out of the round, except in a copy (below),
  and never become criticals. After a build, the same message carries the gaps of the screen-list
  check (funnel-strategy, step 8). Then start a new reviewer on the version of the designer's new
  `Check:` line. Run at most two rounds of fixes. After the second, report each critical and gap
  left as open, and the funnel as not ready.
- A copy of a funnel from its link (`Copy:`): the round's message also carries the reviewer's
  differences from the source, to bring closer where the designer can and never blocking, and
  says that a fix keeps what the source does (the copy rules, "Fixes after the check"). Closeness
  to the source is the default of a copy, not an offer: the first check with `Ready: yes` whose
  warnings name differences from the source gets one such round as well, and the check after it
  ends the loop unless it finds a critical. Run rounds while each leaves fewer criticals than the
  one before, at most four. Then report each critical left as open, with the designer's reason
  when it kept the source's version, and each difference left in short, with the designer's
  reason.
- A look again covers the screens of the change and of its fixes. When a fix report says
  `Path: touched`, the next run is the check, `Asked by: change`.
- `Ready: not checked`: no fix round. Report it, or with an `Unsaved edits:` line ask the question
  of "Changes that were never saved".

The funnel is ready only when its last check ran with `Ready: yes` and, after a build, no gap of
the screen-list check is open.

## A check the user asks for

Run it on the latest saved version, report what it found and offer to fix it ("Want me to fix
these?"). It changes nothing by itself. When the user says yes, brief the designer with the
criticals as a change, then follow "What runs after a save" for its report.

## Changes that were never saved

A reviewer that reports `Unsaved edits: design.json` stopped before the check: the funnel's local
copy holds changes that were never saved, such as a change the designer reported as not saved.
Ask the user before any check runs: "<funnel title> has changes that were never saved. Save them
first, or drop them and check the saved funnel?"

- Save: brief the designer to save them as a change, then follow "What runs after a save" for its
  report. When the user had asked for a check and the designer saved, run it, `Asked by: user`,
  whatever its `Path:` line says. When it did not save, report its reason and offer to drop the
  changes.
- Drop: run `cp funnelfox/<funnel_id>/design.orig.json funnelfox/<funnel_id>/design.json`, then
  brief a new reviewer with the same lines.

## The reply

Never relay the reviewer's `Pictures:` and `Unsaved edits:` lines or the designer's `Path:`,
`Changed screens:`, `Check:` and `Next:` lines: they are for you. Name screens by their visible
title, with no ids or versions.
Give the picture files in that folder only when the user asks for them or a skill says so.

- **Ready:** say it is checked and ready. Add the warnings in short, each screen nobody looked at
  and each figure to replace.
- **Not ready:** say it is not ready, with each open critical (screen and fault), after a build
  each open gap, each screen nobody looked at and the walk's verdict. Add the warnings in short
  and offer to fix them.
- **To set up:** with the reviewer's `To set up:` line, say the funnel takes no payment until the
  client connects products and a payment provider in billing, and name its screens. It is the
  client's setup, never a fix round, and the funnel goes live only after it.
- **Not checked:** say it is not checked and so not ready, and why:
  - the check never ran: another check of the organization kept running for 8 minutes; the user
    can ask for the check later;
  - the check service was busy or ran out of time: run the check again later;
  - a check the user asked for while another runs: another check of the organization is running;
    wait for it to finish, then ask again;
  - any other reason the reviewer gives, in plain words.
- When the check waited for another check of the organization, say how long.
- A walk that stopped at a screen it cannot pass (a custom element, a sign-in): name the screen,
  say the rest of the path was not walked and ask the user to check it by hand in the preview.
- After a change of one screen with no path touched: end with "Run the check?".
