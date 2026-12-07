// What a save touched, for upload.mjs: whether it changed a path through the funnel (navigation,
// branches, conditions, the screens and their order, what a question records or requires, a custom
// element placement, Raw code that navigates or reads answers) and which screens it changed.
//   saveTouched(doc, orig) -> { path: boolean, screens: string[] | 'all' }
import { deepEqual } from '../../../hooks/lib.mjs';
import { CUSTOM_ELEMENT } from './checks.mjs';
import { arr, isObj, navigates, rawInputs, rawJs, rawNavigation } from './index.mjs';

// Without undefined values and empty lists, so a missing key and an empty one compare equal.
const pick = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && !(Array.isArray(v) && !v.length)));
const shownAlways = (v) => isObj(v) && v.type === 'const' && v.value === true;

/** The parts of an element a path depends on; {} for one that cannot change a path (a plain Text). */
function elementPath(e) {
  const p = isObj(e.props) ? e.props : {};
  const sig = { nav: navigates(e), visibility: shownAlways(e.visibility) ? undefined : e.visibility };
  if (e.type === 'Options') {
    Object.assign(sig, { customId: e.customId, required: p.required, multi: p.multi,
      options: arr(p.options).map((o) => pick({ id: o?.id, value: o?.value, visible: o?.visible })) });
  } else if (e.type === 'Input') {
    Object.assign(sig, { customId: e.customId, type: p.type, required: p.required, validations: p.validations, min: p.min, max: p.max });
  } else if (CUSTOM_ELEMENT.test(String(e.type ?? ''))) {
    Object.assign(sig, { type: e.type, version: e.version, props: e.props });
  } else if (e.type === 'Raw') {
    const html = p.__html;
    Object.assign(sig, { raw: rawNavigation(rawJs(html).js), inputs: rawInputs(html) });
  } else if (e.type === 'Checkout') {
    sig.outcomes = Object.entries(isObj(p.providers) ? p.providers : {})
      .map(([name, x]) => pick({ name, success: x?.config?.successAction, fail: x?.config?.failActions }));
  }
  return pick(sig);
}

function pathOf(doc) {
  const screens = arr(doc?.screens);
  const out = { order: screens.map((s) => s?.id), screens: {} };
  for (const s of screens) {
    if (!isObj(s)) continue;
    // Keyed by element id: the order of elements inside a screen is layout, not a path.
    const elements = {};
    for (const e of arr(s.elements)) {
      if (!isObj(e)) continue;
      const sig = elementPath(e);
      if (Object.keys(sig).length) elements[e.id] = sig;
    }
    out.screens[s.id] = pick({ customId: s.customId, type: s.props?.type, autoNavigation: s.props?.autoNavigation,
      nav: navigates({ ...s, elements: null }), elements });
  }
  return out;
}

export function saveTouched(doc, orig) {
  if (orig == null) return { path: true, screens: 'all' };
  const before = new Map(arr(orig.screens).map((s) => [s?.id, s]));
  const screens = deepEqual(doc?.localThemeOverrides, orig.localThemeOverrides)
    ? arr(doc?.screens).filter((s) => !before.has(s?.id) || !deepEqual(before.get(s?.id), s)).map((s) => s?.id)
    : 'all';
  return { path: !deepEqual(pathOf(doc), pathOf(orig)), screens };
}
