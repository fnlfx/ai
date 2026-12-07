# FunnelFox for Claude Code

**Edit your web funnels at the speed of a prompt.**

Tell Claude Code what to change in your [FunnelFox](https://funnelfox.com) funnel: a headline, a
quiz question, a plan, a whole rebrand. Claude reads the funnel, makes the change, checks it with
the FunnelFox editor's own validator and saves it as an unpublished draft for you to review.

<!-- hero: before/after screenshot -->

## Get started in 2 minutes

1. Install the plugin in Claude Code:

   ```
   /plugin marketplace add fnlfx/ai
   /plugin install funnelfox
   ```

2. Sign in: run `/mcp`, choose `plugin:funnelfox:funnelfox`, then **Authenticate**. Your browser
   opens FunnelFox; pick the permissions and select **Approve**.
3. Run `/funnelfox:start`. Pick a funnel and get a conversion review, a copy rewrite in a new tone
   or a rebrand to your colors, checked on the FunnelFox server with pictures of the result.

## What you can ask

Name the funnel and say what you want, the way you'd brief a colleague:

- "In the *Sleep quiz* funnel, change the welcome headline to 'Sleep better in 7 days'."
- "Add a question after the age screen asking how many hours they sleep, with four options."
- "Review the paywall of *Keto 30* and tell me what would hurt conversion. Don't change anything yet."
- "Make a copy of *Keto 30* in our brand colors, #0B1F3A and #FF6B35, with the Inter font."
- "Rewrite the copy of *Sleep quiz* in a calmer, more premium tone."
- "Make every Continue button purple."
- "Check *Sleep quiz* and tell me what keeps it from going live."
- "Which plans and prices does the *Keto 30* paywall offer?"

Claude tells you which screens changed, by their titles, and links the funnel in the FunnelFox
editor. Preview it there and publish when you're happy.

## How it keeps you safe

- **Nothing goes live on its own.** Every save is a new unpublished version. Your live funnel
  changes only when you publish in the FunnelFox editor. `/funnelfox:start` goes further: tone
  rewrites and rebrands happen on a copy, so your original stays untouched.
- **Checked twice.** Claude validates every design locally with the editor's validator before
  uploading, and the FunnelFox server validates it again, so an invalid design is never saved.
- **You pick the permissions.** At sign-in you choose what Claude may see and do. A sign-in with
  only **View funnels** can read but never save.
- **Checked before it's called ready.** After Claude builds a funnel, or makes a change that can
  break a path through it (navigation, a branch, a condition, the screens or their order), a
  check runs on the saved version: FunnelFox's own funnel diagnostics, a walk of one path to the
  paywall, and a look at a picture of every screen by a reviewer that never edits. A funnel with
  an open problem is never called ready. After a rebrand or a copy change across screens, the
  changed screens are looked at; after a change of one screen, Claude offers the check. Ask for a
  check any time. The check needs no browser on your computer and uses none of your
  organization's AI usage. One check runs at a time in an organization: a check that follows
  Claude's own work waits up to 8 minutes for a running one; a check you ask for while another
  runs is refused, and Claude asks you to try again when it ends.

## Reference

### What's in the plugin

| Part | What it does |
|---|---|
| FunnelFox MCP server | Connects Claude Code to `https://mcp.funnelfox.com/mcp` with your FunnelFox sign-in. Lists funnels, reads and saves designs, copies funnels; checks a saved funnel (the product's funnel diagnostics, and a walk of one path to the paywall on the FunnelFox server with a picture of every screen); reads the project's themes and custom elements, points a funnel at one of its themes, creates and updates custom elements, and generates images into a funnel's image slots (image generation counts against your organization's AI usage); with the matching permissions, reads products, customer profiles, sessions and transactions. |
| `/funnelfox:start` | A guided first run: checks your sign-in, lists your funnels, and runs a review, tone rewrite or rebrand on the one you pick. |
| `editing-funnels` skill | How to change a design safely: work on a local copy, touch only what the goal needs, keep the links between screens and answers, navigation, prices and legal copy intact, validate before saving. Bundles a structure-overview script and the editor's validator. |
| `designing-funnels` skill | What makes a funnel convert without hurting trust: screen order, quiz questions, paywalls, honest urgency and pricing. Loads for "improve / design / review this funnel" requests, not for plain edits. |
| `funnel-strategy` skill | Before a new funnel or a restructure, checks that the project context names your product, audience and brand, asks for your plans and prices when no product has a price (or plans placeholder prices, flagged for you to set up in billing before going live), reads the market brief of your niche from FunnelFox Radar when your organization has one, and writes a strategy and a screen list for your product (who it is for, the questions that matter, how each answer is used, what not to ask, the offer, how far the funnel follows the compliance rules). Follows your team's standing instructions from the project context. Always asks you to approve or edit the list, then builds the funnel from it and checks the result against it. |
| `designer` subagent | Does the funnel work in its own context, so large designs stay out of your conversation, and returns a short report of what changed. Uses the same model as your session. |
| `reviewer` subagent | Checks a saved funnel and never changes it: runs the diagnostics, walks it, looks at the picture of every screen and returns the problems that keep it from being ready. A new one runs for each check, with the same model as your session. |
| Hooks | After Claude reads a funnel's design, save it and a structure overview to your project folder. After a check, save its pictures there. Let the check's waits and its save checks run without a permission prompt. |

### Install and sign-in details

From a shell, install with `claude plugin marketplace add fnlfx/ai` and
`claude plugin install funnelfox@funnelfox`. To pin a version, add the marketplace at a tag:
`claude plugin marketplace add fnlfx/ai#<tag>`.

Sign in from a shell with `claude mcp login plugin:funnelfox:funnelfox`. In the browser, log in to
FunnelFox if you aren't already and pick the organization if you're in more than one. Claude Code
keeps the credential in your system's secure credential store (the macOS Keychain on a Mac), and
`/mcp` shows the server as connected.

### Permissions

Grant only what you need. For editing funnels, **View funnels** plus **Edit funnels** is enough.

| Permission at sign-in | Allows |
|---|---|
| (always) | See the organization, your permissions and how many projects the sign-in reaches; find projects by name. |
| **View funnels** | List funnels, read their details, languages and designs, check a saved funnel (diagnostics, pictures and a walk), list FunnelFox templates and ready-made screens, read the project context (product, audience, brand, voice, your team's standing instructions and links), the project's themes and its custom elements. |
| **Edit funnels** | Save a design as a new unpublished version; create a new draft funnel from a template or as a copy of another; add a language to a funnel; point a funnel at one of the project's themes; create custom elements, save new versions of them and hide or show them in the palette; generate an image into a funnel's image slot, which counts against your organization's AI usage. Each change to a funnel is a new unpublished version. This is the only permission that writes. |
| **View products** | Read products and their prices. Read-only. |
| **View Market Radar** | For organizations with FunnelFox Radar: read market data. The funnel strategy uses the market brief of your niche (what competitor funnels in the niche do) and the list of niches. Read-only. |
| **View customers** | Read end-user profiles (email, identifiers, country, the funnel they came from), their funnel sessions, and purchases, renewals and refunds. Read-only. |
| **View analytics** | List funnels and read transactions. Read-only. |
| **View experiments** | List funnels. Read-only. |

The sign-in never does more than you can do yourself in FunnelFox. It shows up in your project's
**Settings → API keys → MCP tokens**; revoke it there at any time. To sign out on your machine, use
**Clear authentication** in `/mcp` (or `claude mcp logout plugin:funnelfox:funnelfox`).

### What runs on your machine

So you can review it before installing:

- **Network**: the MCP connection goes to `https://mcp.funnelfox.com/mcp`, with the credential Claude Code stores. Designs are downloaded from, and
  uploaded to, short-lived signed URLs that the FunnelFox server returns in its tool
  results (FunnelFox file storage). The pictures of a check are downloaded from the short-lived
  https addresses the FunnelFox server returns with them. The check itself runs on the FunnelFox
  server: no browser is needed on your computer, and the walk never pays and blocks analytics and
  tracking requests. The plugin sends data nowhere else and collects no telemetry.
- **Files**: the plugin saves its files in a `funnelfox` folder in your project directory, and so
  does Claude when it writes a funnel strategy:
  - a `.gitignore` file, written once when the folder is created, so git ignores everything in it;
  - per funnel: the copy Claude edits, the untouched download (for diffs) and the structure
    overview. When the funnel changed on the server while you had unsaved edits, your edits are
    moved to a separate file, never overwritten;
  - the pictures of each check, per funnel and saved version; the last 3 versions per funnel are
    kept;
  - funnel strategies, one file per strategy: the strategy, the screen list, the facts it uses, the
    market evidence, the compliance level, and whether you approved it.

  Delete the folder whenever you like.
- **Hooks**: four Node.js scripts. One runs after Claude reads a funnel's design and saves the
  files above. It fails open: if anything goes wrong it steps aside and Claude downloads the files
  itself. The second runs after Claude creates a funnel from a template and marks it, so its first
  save is checked whole. The third runs after Claude reads the result of a check and saves its
  pictures: only https answers that are PNG images, under plain file names. The fourth runs before
  shell commands and approves exactly three: `sleep` for 1 to 60 seconds, the wait between a
  check's retries, and `node` running this plugin's save checks or its view of a screen on a design
  in the `funnelfox` folder. Everything else gets your normal permission rules.
- **Scripts**: run locally with `node` on the design file: the structure overview, the save checks,
  the upload (it validates the design, then uploads it to the signed address) and the FunnelFox
  editor's validator, generated from the editor's source. All scripts ship in the plugin, so you
  can read them before you install it.

### Privacy

The plugin runs locally and talks only to FunnelFox. Whatever the FunnelFox tools return enters
the model's context and goes to the model provider you use with Claude Code, like any other tool
result: funnel designs and, if you granted it, product data, customer profiles (including email
addresses), sessions and transactions. Leave **View products** and **View customers** unchecked at
sign-in if Claude should not see that data.

What FunnelFox does with your data is covered by the
[FunnelFox privacy policy](https://funnelfox.com/privacy-policy/). Revoke the sign-in in project
**Settings → API keys → MCP tokens** to cut off access immediately.

### Other MCP clients

The FunnelFox MCP server works without this plugin in any client that supports remote
(streamable HTTP) MCP servers with OAuth sign-in. The server sends its core editing rules to every
client, so the essentials apply everywhere; the skills, subagents, hooks and local validation are
Claude Code plugin features and are not available in other clients.

Add the server URL `https://mcp.funnelfox.com/mcp` in the client; it opens the same browser sign-in
on first use. In Claude Code without the plugin:

```sh
claude mcp add --transport http funnelfox https://mcp.funnelfox.com/mcp
```

then `/mcp` → `funnelfox` → **Authenticate**.

### Troubleshooting

- **`/mcp` shows the server as needing authentication, or tools answer 401**: you haven't signed
  in yet, or the sign-in was revoked. In `/mcp`, select `plugin:funnelfox:funnelfox` and choose
  **Authenticate**.
- **Saves are refused with a permission error**: the sign-in lacks **Edit funnels**. In `/mcp`,
  choose **Clear authentication**, then **Authenticate** again and grant **Edit funnels**.
- **A funnel is in an older design format**: open it once in the FunnelFox editor. That upgrades
  it; no edit or publish needed.
- **The hooks do nothing**: check that `node --version` prints 20 or later in the shell Claude Code
  uses.

### Requirements

- Claude Code (tested with 2.1.284).
- Node.js 20 or later on your `PATH`. The hooks and bundled scripts run with `node`.
- A FunnelFox account with access to the project you want to edit.

### License

Proprietary: © Adapty / FunnelFox, all rights reserved. You may install and use the plugin only
together with a FunnelFox account; redistribution and modification are not permitted. See
[`LICENSE`](LICENSE).
