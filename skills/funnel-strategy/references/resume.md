# Coming back to a saved strategy

Read this when the user comes back to a strategy, or asks for a funnel that a file in
`funnelfox/strategies/` already plans. Step numbers are those of the skill.

## Find the file

- Match the files by the strategy's funnel name (the `# Funnel strategy: <funnel name>` heading).
- When an approved file and a waiting file both match (`x.md` and `x-2.md`), take the waiting one.
  When more than one waiting file matches, or none and more than one approved, ask the user which.
- When no file matches, say so: the files are kept only in this working folder. Then start at
  step 1.

## A file that waits for approval

1. Call `project_context_get`, `product_list` and `product_get` for each product again, and merge
   the facts as step 2 says. If a required fact is now missing, stop as step 2 says.
2. Compare the facts with `## Facts used`. For each fact or price that changed, edit the strategy.
   Then check again what depends on it: the offer mechanics and the checkout rows, the count
   against the target, the market patterns, the questions and the feeds cells. Keep each choice
   the change does not touch as it is: write no new list.
3. When `## Status` names a funnel, it is a restructure. Call `funnel_get` on the funnel whose id
   follows `/funnels/` in its editor link. When the funnel is gone, say so and ask whether to build
   a new one. Else call `funnel_design_get` and update the current screens the list drops.
4. Save the edits in the same file: the `-2` suffix of step 5 is for a new strategy only. Show the
   file again with the edits marked, for approval (step 6).

## An approved file

- **Its funnel exists** (`## Status` names it): the file is not reopened. Treat the request as a
  restructure of that funnel and start at step 1.
- **Not built yet** ("new, not built yet"): find the funnel by the strategy's name with
  `funnel_list`. When one has that name, write its editor link to `## Status` and treat the
  request as a restructure of it. When several have it, ask the user which. When none has it,
  handle the file as a waiting one (above).
