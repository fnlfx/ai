# Custom element source

Native elements carry the wiring: questions by default, the plan picker, checkout and email capture. Build a custom element for every visual native elements draw poorly (gauges, score and calorie rings, forecast charts, timelines, hero compositions, count-up proof blocks, loaders with steps, recap cards, animated or decorative buttons, infographics, badges) and for answers native inputs ask poorly: numbers with a unit toggle, wheels and rulers, options in a style of their own. `custom_element_list` lists this project's custom elements; reuse one before creating another.

A custom element is one HTML fragment:

1. A manifest block `<script type="application/json" data-ff-manifest>{ "schema": 1, "api": 1, "name": "…", "category": "custom", "engine": { "type": "html", "entry": "inline" }, "props": { … }, "styles": { … }, "ssr": "static" }</script>`. Do not write `id` or `version`; the library assigns them.
2. A `<style>` block. It is scoped to the element. Theme tokens: every theme value is inherited into the element as `--<section>-<key>` with the key in kebab-case — sections `app`, `button`, `input`, `card`, `option`, `image`, `link`, `loader`, `errorText`, `text` (paragraph), `h1`, `h2`, `h3`, `progressBar`; for example `var(--app-color-primary)`, `var(--app-color-text)`, `var(--app-background-color)`, `var(--app-border-radius-box)`, `var(--app-font-family)`, `var(--button-background-color)`, `var(--text-font-size)`; every hex color also has an `-rgb` twin (`--app-color-primary-rgb` is `248, 84, 93`). Prop tokens: every `color`, `number`, `enum` and `boolean` prop is available as `var(--p-<key>)` (numbers get their first unit, e.g. `2s`; booleans are `1` or `0`). Unlike theme tokens, prop and style tokens keep each key exactly as the manifest writes it: a `startColor` prop is `var(--p-startColor)`, and `var(--p-start-color)` is never set.
3. Markup with exactly one `data-ff-root` element. Bind visible text with `data-ff-prop="<textProp>"` (never write visible text literally — it would not be translated), attributes with `data-ff-attr="src:<prop> alt:<prop>"`, visibility with `data-ff-show="<boolProp>"`, and clicks with `data-ff-action="<actionProp>"` on the element the visitor presses. A boolean prop bound with `data-ff-attr` renders as a bare attribute when true (`data-glow`) and no attribute when false: select it with `[data-glow]`, never with `[data-glow="true"]` or `:not([data-glow=""])`. `data-ff-show` toggles the `hidden` attribute, and the host forces `[hidden]` to `display: none`, so a hidden node disappears whatever `display` your CSS gives it.
4. Optional `<script>` blocks. They run once, in strict mode, after the markup is in place, with `ff` and `root` in scope; `root` is the element's shadow root, query it instead of `document`. Scripts get `ff`, the host API; read "Host API" below before writing one. No `fetch`, no `<script src>`, no `import()`, no `eval`, no `localStorage`.
5. A `<script type="ff/migrate" data-from="N">` block when this version renames or retypes a prop or a style field of version N, the version you are replacing. Its body is a plain synchronous function body over `config` (a placement's props), `styles` and `ctx`: `ctx.move('heading', 'title')` renames a prop and carries its translations along; `ctx.move('styles.card.radius', 'styles.card.corner')` renames a style field; `config.showRing = config.ring !== 'off'` computes a retyped one. No `ff`, DOM, network, timers or `async`. Keep earlier blocks in the source; only the block from the previous version belongs to the version you save. Added props never need a block.

Props use these types: `text` (formats `plain`, `multiline`, `id`, `emoji`), `number` (`min`, `max`, `step`, `units`), `boolean`, `enum` (`values`), `color`, `asset` (`kind`: `image` | `video` | `lottie`), `ref` (`to`: `screen` | `element` with `of`, the element types it accepts, on the same screen | `variable`), `expression` (`kind`: `visibility`, a condition), `action` (`actions`: allowed action types; its `default` can only be `"navigate"`, which goes to the next screen — other action types take no default), `list` (`of` for object items), `group`, `variant`. Give every prop a `label`, and a sensible `default` where its type takes one. Lists start empty whatever their item fields default to, so a script must fall back when its list is empty.

What a script may do beyond reading its placement is declared in `"capabilities"`, each key optional: `reads` (variable names it reads), `writes` (variables it sets with `ff.vars.set`, each `{ "name", "type": "text" | "number" | "boolean", "default" }`; a `name` is letters and digits starting with a lowercase letter, `^[a-z][a-zA-Z0-9]*$`, so no `_` or `-`, and none of the reserved names of "Host API" below), `events` (names for `ff.track`), `navigates` (the `ff.actions.go` members the script calls, e.g. `["to", "next"]`), `storage: true` (`ff.storage`), `writable: { "value": "text" | "number" }` (`ff.field`, the element holds an answer) and `formGate: true` (`ff.form`). Declare only what the scripts use; "Host API" below says what each one unlocks.

Answers from earlier screens: an answer's name is the `customId` (else the `id`) of the Input, Options, DatePicker, … element that collects it in the design. Take them as `ref: 'variable'` props whose defaults are the names this funnel actually uses. Declare `preview.vars` samples for them, since the editor canvas reads variables from there. Score or branch on an Options answer by its option values (`ff.vars.values`, sampled in `preview.values`), not its labels, so translated variations keep working. Register a field (`writable` plus `ff.field`) when later screens must branch on the result; use `writes` plus `ff.vars.set` when the value only feeds text, where `{{name}}` shows it.

Styles are groups shown on the element's Styles tab: `"styles": { "<group>": { "kind": "group", "label": "Card", "fields": { "radius": { "type": "number", "label": "Corner radius", "default": 16, "units": ["px"] } } } }`. Style fields take the types `number`, `enum`, `color` and `boolean` only; no `base`, `controls` or `themeDefault`. Every style field is available as `var(--s-<group>-<key>)`, group and key as written (`var(--s-card-cornerRadius)`), with the same unit and boolean rules as prop tokens. Put visual knobs (colors, radii, sizes, toggles that only change looks) in styles and everything the copy or behaviour depends on in props. A placement stores them under `styles.<group>` as `{ "value": 16, "unit": "px" }` for numbers and colors, `{ "value": "cozy" }` for enums, and bare `true`/`false` for booleans;

# Host API (`ff`) v1

`ff` is the first parameter of every script: the host API, generation 1. It is frozen, and a name it does not have reads `undefined`. Scripts run on two tiers, which `ff.mode.tier` tells apart:

- **live**: a published funnel and its preview link, where calls act on the funnel.
- **editor**: the focused screen of the editor canvas, where actions, navigation and tracking do nothing, variables come from the manifest's `preview.vars` (`"preview": { "vars": { "height": 175 } }`) and every element reads visible. Each member below says where it differs.

These uses need the manifest's permission; every other member needs none:

| Use                    | Needs                                                       |
| ---------------------- | ----------------------------------------------------------- |
| `ff.vars.set(name, …)` | `name` declared in `capabilities.writes`                    |
| `ff.track(name, …)`    | `name` listed in `capabilities.events` and not reserved     |
| `ff.actions.go.*`      | the member's name listed in `capabilities.navigates`        |
| `ff.storage(…)`        | `capabilities.storage: true`                                |
| `ff.field`             | `capabilities.writable` with `value` `"text"` or `"number"` |
| `ff.form`              | `capabilities.formGate: true`                               |

The compiler checks the uses the source spells out (see "What the compiler checks"), and the host checks every call. The host refuses a call by throwing on the editor tier, so the script stops there and the console shows why, and by logging a warning on the live tier, where the call does nothing, so a published funnel keeps working. On the live tier a group without its capability is a stub: reading a property of it returns the stub again, and calling it returns `undefined`, so `ff.storage(…).get(key)` reached through an alias still throws.

Every `on…` method except `ff.lifecycle.onMount` and `onDestroy` returns an unsubscribe function. A render ends when the element renders again, leaves the screen or is hidden; the host then releases every subscription, field and rule it handed out, and removes the timers and listeners the script added through `setTimeout`, `window`, `document` or `root`, so `onDestroy` is only for anything else. A callback that throws is logged with the element's type and id, and the other callbacks still run; a callback registered after its render ended is never called, except that `ff.lifecycle.onDestroy(fn)` then runs `fn` at once.

### Element and mode

- `ff.api`: `1`, the generation `manifest.api` selects.
- `ff.element`: `{ id, customId, type, props, styles }`, a deep-frozen copy; `customId` is `undefined` when the placement has no ID. `props` are the placement's values over the version's defaults, already translated, with any `{{variable}}` left unfilled (fill it with `ff.vars.render`); `styles` are its style groups with their defaults filled in, plus `container`.
- `ff.onChange(cb)`: while at least one listener is registered, a change to the placement's props or styles (in the editor, as the inspector edits them) updates the bound nodes and the tokens in place, refreshes `ff.element` and calls `cb(element)`, and the scripts keep running. Without a listener, when the version changes, or when the editor switches language, the element renders again and its scripts rerun.
- `ff.mode`: `{ tier, sandbox, reduceMotion }`. `tier` is `"live"` or `"editor"`; `sandbox` is `true` in the editor and the preview link and `false` in a published funnel; `reduceMotion` is the funnel's reduced-motion flag.

### Variables: `ff.vars`

- `get(name)`: the variable `name`, so a dotted path such as `query.utm_source` reads a URL parameter, else `inputs.<name>`, which holds answers and written variables; `undefined` when unknown. An answer arrives as its formatted text (a number answer as a string, options as their labels joined by `, `), so parse numbers. Answers can be restored from the backend after the element mounts: subscribe with `on` instead of reading once. Editor: `preview.vars[name]`, or what this placement wrote.
- `values(name)`: the answer `name`'s untranslated values as an array of strings: for an Options answer, the selected options' `value`s in the element's option order (one item for a single choice, `[]` when answered with nothing selected); `undefined` when `name` is not an Options answer or holds no answer. Labels are translated per variation and values are not, so score or branch on these. `name` resolves as an answer does in `get` (customId, else element id); it reads answers, not variables, so a name written with `set` reads `undefined`. `on(name, cb)` fires when the answer changes: read `values(name)` inside it. Editor: `preview.values[name]` (`"preview": { "values": { "frequency": ["often"] } }`), else `undefined`.
- `set(name, value)`: writes `inputs.<name>`, which `{{name}}` in funnel texts and `ff.vars.get` in any element read until the page reloads. It is not an answer, so no condition can branch on it: a value a condition reads is an answer (`ff.field`). A name outside `capabilities.writes` is refused, and so is a value of another type than the one declared: a `number` takes a finite number or a numeric string (stored as the number), a `text` a string, a `boolean` `true` or `false`. Editor: writes an overlay over `preview.vars` that only this placement sees, until it renders again.
- `on(name, cb)`: `cb(value)` whenever the value of `name` changes, never at once.
- `render(template, opts?)`: fills `{{name}}` as funnel texts do. `opts.ignore` lists names left as written; `opts.default` replaces an unknown or empty variable, which otherwise stays as written and, live, is reported as missing unless `opts.silent` is `true`.
- `onRender(cb, opts?)`: calls `cb(render)` now and after every variable change; `render(template)` is `ff.vars.render` with `opts.ignore`.

Each name in `capabilities.writes` starts at its `default` (else `''`, `0` or `false` by its `type`) when the placement mounts, unless the variable already holds a value.

### Actions: `ff.actions`

Live behaviour below; in the editor every member does nothing.

- `run(action)`: runs an action the element's props hold, as a press on `data-ff-action` does: an `action` prop's value (`ff.element.props.next`) or one inside a list item; `null` does nothing. Any other action, such as one built in code, is refused, in the editor too: a target computed in code goes through `go`. The promise resolves once the action has run; a failure is logged, never thrown.
- `go.next()`, `go.back()`, `go.to(screenId)`: navigate to the next screen, back, or to a screen id (a `ref` prop with `"to": "screen"` holds one). Each needs its name listed in `capabilities.navigates` (`"navigates": ["next"]` for `go.next()`), and an unlisted one is refused in the editor too. The canvas draws an edge to each screen a `ref` prop with `"to": "screen"` holds and, for a listed `next`, to the next screen, and the publish check counts a listed `back` as a way back. List only the members the script calls. `go.to` with an unset target (`''`, which an empty `ref` prop holds, `null` or `undefined`) does nothing, as `run(null)` does; any other value that is not a string is refused.
- `go.external(url, newTab = true)`: opens `url` as the `link` action does, in a new tab unless `newTab` is `false`: its `{{variables}}` are filled, `https://` is put in front of any URL that does not start with `<scheme>://` (a `mailto:` or `tel:` URL becomes `https://mailto:…`), no session identifiers (fpid, fsid) are appended, and the click is recorded as `link_button_clicked`, as a link button's is, so it needs no event of its own. Needs `"external"` listed in `capabilities.navigates`, and the publish check counts a listed `external` as a way forward, as it does a `link` action with a URL.
- `visibility(elementId, value)`: shows (`'visible'`), hides (`'hidden'`) or toggles (`'toggle'`) any element, this one included; see "Hiding".
- `scroll(elementId)`: scrolls to that element.

`run`, `visibility` and `scroll` need no capability.

### Visibility: `ff.visibility`

Read-only: scripts show and hide elements with `ff.actions.visibility`. In the editor, `of` reads `true`, a rule reads `true` unless its `expr` is `false`, and no callback is called.

- `of(elementId)`: `true` while that element is visible, that is, while its condition and its parents' hold; `false` for an id the screen does not have.
- `onOf(elementId, cb)`: `cb(visible)` when that changes, never at once. It follows the condition, not the viewport.
- `rule(key, expr)`: evaluates a condition of the element's own, such as an `expression` prop's value (`undefined` counts as `true`), under the key `<element id>:<key>`, and again whenever the answers and variables it reads change. It returns `{ visible(), on(cb), destroy() }`: `visible()` reads `false` until the first evaluation, and `on` reports changes only.

### Hiding

- **Dismissal**: `ff.actions.visibility(ff.element.id, 'hidden')` unmounts the element, which ends its scripts, and keeps it hidden on every screen visit until the page reloads. A reload brings it back, so persist a dismissal with `ff.storage('element', 'local')` and hide again when the script starts.
- **A temporary hide** is done on the element's own markup (`button.hidden = true`): the element stays mounted and its scripts keep running.
- **State that must survive** the element being hidden and shown again, which mounts it afresh, goes in `ff.storage('element', 'memory')`; it lasts until the page reloads.
- **`ff.actions.visibility` replaces the target's condition** until the page reloads, on every visit to its screen: after `'visible'` the target shows even where its condition says to hide it (a hidden parent still hides it), and after `'hidden'` it stays hidden.

### Page: `ff.page`

- `id`, `index`: the current screen's id and its raw 0-based index in the funnel.
- `total`: the number of screens in the funnel.
- `progress()`: `{ position, total }` as the funnel's progress bar counts the current screen. With a paywall, the count runs up to and including it and restarts at 1 after the first checkout behind it (screens in between keep the last count), or right after the paywall when no checkout follows; without a paywall, it runs up to and including the first checkout and restarts after it; with neither, it counts the whole funnel. Without a progress-bar config: `{ position: min(index + 1, total), total }`.
- `modalOpen()`, `onModal(cb)`: whether a popup is open, and `cb(open)` when that changes. Editor: `false`, never called.
- `elements()`, `find(elementId)`: the current screen's elements as deep-frozen copies `{ id, customId, type, props, styles }` (`customId` `undefined` when the element has no ID), or the one with that id (`undefined` when absent); `find` resolves a `ref` prop with `"to": "element"`.

### Context and brand

- `ff.context`: a frozen snapshot, built anew on every read (`ff.context !== ff.context`): `locale` (the funnel's), `country`, `url.params` (the URL query parameters), `identity` (`{ profileId, sessionId }` once both are known), `experiment` (`{ id, variantId }` inside an experiment), `browser` (`{ name, os, inApp, locale }`, where `locale` is the browser's) and `paymentMethods()`, a promise of the payment methods available in this browser and project. Editor: only `locale`, an empty `url.params`, `browser.locale` (the funnel's) and `paymentMethods()` resolving `[]`.
- `ff.brand.tokens`: every custom property declared on the funnel's content wrapper, resolved and keyed with its `--` (`ff.brand.tokens['--app-color-primary']`): the theme tokens and layout values such as `--progress-bar-height`. It is read anew on every access, so theme edits show up, and is `{}` outside a content wrapper. Use it where CSS `var()` cannot reach, such as canvas drawing.

### Lifecycle, money and log

- `ff.lifecycle.onMount(fn)`: runs `fn` after all of the element's scripts have run; a function it returns runs when the render ends. An async `fn` cannot return one, and its rejection is logged. Call it while the script runs: a later call never runs.
- `ff.lifecycle.onDestroy(fn)`: runs `fn` when the render ends.
- `ff.money.format(amount, currency, opts?)`: `amount` as a price in `currency`, formatted for the funnel's locale (`en-US` without one), e.g. `$9.99`; `opts.minor: true` reads `amount` in minor units (cents).
- `ff.log.debug(…)`, `warn(…)`, `error(…)`: write to the console with a `[custom element]` prefix; the arguments are joined as text, so stringify objects.

### Tracking: `ff.track(name, payload?)`

Sends the custom event `name` with the object `payload` to the funnel's analytics destinations, except FunnelFox's own backend. A name `capabilities.events` does not list is refused, and so is a reserved name: the platform's tracking events (`screen_presented`, `purchase_completed_success`, …), Meta's standard events (`Purchase`, `Lead`, …) and TikTok's reserved event names, in any letter case. Editor: the same checks, and nothing is sent.

### Storage: `ff.storage(scope, persistence)`

Needs `capabilities.storage`. Returns `{ get(key), set(key, value), remove(key) }` over one namespace:

- `scope` `'element'` keeps keys for this placement (`ff:<funnelId>:e:<elementId>:<key>`); `'funnel'` shares them with every custom element in the funnel (`ff:<funnelId>:f:<key>`).
- `persistence` `'local'` keeps values in `localStorage`, across reloads; `'memory'` keeps them until the page reloads, across renders and screens. The editor, and a funnel without an id, always use memory.
- Values are stored as JSON, and `set(key, undefined)` removes the key. `get` returns `null` for a missing key or on an error, which it logs; `set` logs a `localStorage` error (such as a full quota) and throws it; `remove` logs one and carries on.

### Answers: `ff.field`

`ff.field.register(spec)` needs `capabilities.writable` and makes the placement hold an answer, as an Input does: conditions branch on it (the Input Value condition lists it as Text or Number), `{{name}}` and `ff.vars.get(name)` read it as text, and it reaches analytics and the backend like a native answer, with the custom type `prj_<projectId>/<slug>` as its element type in webhooks and the public API. In the editor the answer stays inside the placement.

The answer is named as a native's is: by the placement's ID (its customId), else its element id. The script cannot name it, so the editor's variable picker, `{{name}}`, analytics and the backend all use the name the inspector shows. The answer is stored under the element id and mirrored into `inputs.<name>` and `inputs.<element id>`. A placement whose ID is reserved holds no answer: `register` is refused (the editor does not flag that ID). The reserved names: `user`, `query`, `inputs`, `source_subscription`, `singular`, `element`, `custom`, `countdown`, `_USERID_`, `email`, `checkout`, `_password_`, `firebase-password`, `phone`, `password`, `zigzagid` and the members of `Object.prototype`. The reply names, `_USERID_` to `zigzagid`, are reserved in any letter case. The same names are reserved for `capabilities.writes`.

`spec`:

- `kind`: `'text'` or `'number'`, the same as `capabilities.writable.value`; another kind is refused.
- `required`: while the answer is empty and the element visible, `ff.form.canSubmit()` and `ff.form.submit()` report `false` and a native Button that navigates on the same screen is disabled, with or without `formGate`; the message to show for it comes from `validate`.
- `validate(value)`: synchronous; returns an error message, or `undefined` when the value is valid. An `async` one is refused at save (`E_ASYNC_VALIDATOR`); a validator that returns a promise anyway is ignored, with one warning. It runs on the handle's `validate()` and, live, whenever the screen's form is submitted: by `ff.form.submit()`, or by a press on a native Button that navigates, with or without `formGate`. An empty answer is validated only when `required` is set.
- `initial`: written when the placement holds no answer yet, so a restored answer wins, and so does one the visitor cleared.

A refused `register` throws in the editor and, live, logs a warning and returns a handle that does nothing. A placement registers one field: a second `register` returns the first handle until that one is destroyed. The handle:

- `set(value)`: a text field takes a string or `{ value, type?, consent? }` (`type: 'password'` is refused); a number field takes a finite number, a numeric string (`Number()` of the trimmed text, so `'4,2'` is refused) or `null`, and a blank string or `null` clears it. Another value is refused. A write clears the field's error.
- `get()`: the stored answer (`{ value, type?, consent? }` or a number), or `undefined`.
- `onValue(cb)`: `cb(value)` on every write, `set` included, and after answers are restored.
- `onError(cb)`: `cb(error)` when the error message changes, never at once.
- `validate()`: validates now, as leaving a native input does, and returns `true` when the answer passes `spec.validate` and, if `required`, is not empty. A destroyed handle, or one that does nothing, returns `true`.
- `destroy()`: unregisters the field and keeps the answer.

### Form: `ff.form`

Needs `capabilities.formGate`. A press on `data-ff-action` and the `ff.actions` calls navigate whatever the form says, so a custom submit button checks first: `if (await ff.form.submit()) ff.actions.run(ff.element.props.next)`.

- `submit()`: validates every field on the screen, native and custom, scrolls to the first one with an error, and resolves `true` when nothing failed and every visible required answer is present and valid. It does not navigate. Editor: resolves `true`.
- `canSubmit()`: `false` while a visible required answer on the screen is empty. Editor: `true`.
- `onCanSubmit(cb)`: `cb(can)` when `canSubmit()` changes, never at once, so read `canSubmit()` for the starting state. Editor: never called.

### What the compiler checks

The compiler reads scripts without running them, and checks only dotted names and direct calls:

- `ff.<name>` must be a generation 1 group (`E_HOST_API_UNAVAILABLE`), `ff.storage`, `ff.field` and `ff.form` need their capability, and each `ff.actions.go` member needs its name in `capabilities.navigates` (`E_CAPABILITY_MISSING`); `ff[…]` cannot be checked (`W_HOST_API_DYNAMIC`).
- A literal name is checked against the manifest: `ff.vars.set` (`E_UNDECLARED_WRITE`) and `ff.track` (`E_RESERVED_EVENT`, which wins over `E_UNDECLARED_EVENT`). A name that is neither a string literal nor a template literal without substitutions gets `W_DYNAMIC_NAME` and is enforced only at runtime.
- `ff.field.register({ … })` with an object literal: a literal `kind` other than `capabilities.writable.value` (`E_FIELD_KIND`), any `name` (`E_FIELD_NAME`: the placement's ID names the answer), a literal `initial` the field would refuse (`E_FIELD_INITIAL`) and an `async` `validate` (`E_ASYNC_VALIDATOR`). A property that a later spread or computed key could override is not judged.
- `ff.actions.run({ … })` with an object literal is `E_RUN_LITERAL`: the host runs only an action the element's props hold.
- An alias (`const { vars } = ff`), a computed member (`ff.actions['go']`) or `.call` is not checked; the host still refuses at runtime.
- A string or template literal holding `{{` is `W_VAR_IN_SCRIPT`, because scripts are not substituted: read the text from a text prop or fill it with `ff.vars.render`. The first argument of `.replace` or `.replaceAll` is exempt, so an element can fill a token of its own: `ff.vars.render(label, { ignore: ['step'] }).replace('{{step}}', String(step))`.
- Raw `localStorage` and `sessionStorage` get `W_RAW_STORAGE`, and `window.fox` gets `W_LEGACY_FOX`.

### Generations

`manifest.api` selects the `ff` generation, and `1` is the only one. A breaking change ships as generation 2 with a shim for generation 1, so a published element keeps the API it was written for.
