// Loaded into every page of the copy browser (the plugin's browser tool, --init-script). It reads the
// screen the visitor sees and returns it as data; it never clicks, types or sends anything.
//   window.__ffCapture(fp) -> the whole screen: blocks in page order with text, font, colour and box,
//                             options, inputs, buttons, images, progress, timers, colours and fonts.
//                             With the fingerprint of the last card: what that card read.
//   window.__ffCard(fp)    -> waits until the screen differs from fingerprint `fp` (when given) and
//                             settles, then returns a short card: headline, what the screen holds and
//                             every control and field with a ref ("c3", "i1") to tap or fill with the
//                             selector [data-ff=c3].
//   window.__ffScroll(i)   -> scrolls to slice i (0.65 of the viewport per slice) for the pictures of
//                             a long screen; returns the slice count.
//   window.__ffScratch(r)  -> strokes across a scratch card or a pad to draw on: the element of ref r,
//                             or the largest canvas on the screen (also inside a shadow root).
//   window.__ffHold(r, ms) -> presses and holds the element of ref r for ms (3000 by default).
//   window.__ffTap(r)      -> taps the control of ref r by script, when another element lies over it.
// The walk guard lets the walker run only these helpers in a page.

// A page of a walk, and every frame in it, never uses the computer's clipboard: it can neither put
// text there for someone to paste later nor read what is there.
(() => {
  const refuse = (what) => () => Promise.reject(new DOMException(`${what} permission denied.`, 'NotAllowedError'));
  const lock = (proto, name, value) => { try { Object.defineProperty(proto, name, { value, writable: false, configurable: false }); } catch {} };
  if (window.Clipboard) for (const name of ['read', 'readText', 'write', 'writeText']) lock(Clipboard.prototype, name, refuse(name.startsWith('read') ? 'Read' : 'Write'));
  const exec = Document.prototype.execCommand;
  if (exec) lock(Document.prototype, 'execCommand', function (command, ...rest) { return /^(?:copy|cut|paste)$/i.test(String(command)) ? false : exec.call(this, command, ...rest); });
})();

(() => {
  if (window.top !== window || window.__ffCapture) return;

  const MAX_BLOCKS = 500;
  const MAX_TEXT = 2000;
  const EMOJI = /^\s*(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*)/u;
  const CLOCK = /\b\d{1,2}\s*[:：]\s*\d{2}(?:\s*[:：]\s*\d{2})?\b/g;
  const PRICE = /(?:[$€£¥₹₽]|\b(?:USD|EUR|GBP|CAD|AUD)\b)\s?\d[\d.,]*|\d[\d.,]*\s?(?:[$€£¥₹₽]|\b(?:USD|EUR|GBP|CAD|AUD)\b)/g;

  // Any CSS colour as #rrggbb, or #rrggbbaa when see-through; null when transparent. Colours other
  // than rgb() (color(srgb …), oklch(), lab() …) are painted on a 1×1 canvas and read back.
  let paint = null;
  const painted = new Map();
  const viaCanvas = (c) => {
    if (painted.has(c)) return painted.get(c);
    let px = null;
    try {
      paint = paint || document.createElement('canvas').getContext('2d', { willReadFrequently: true });
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = '#010203';
      paint.fillStyle = c;
      if (paint.fillStyle !== '#010203') { paint.fillRect(0, 0, 1, 1); px = [...paint.getImageData(0, 0, 1, 1).data]; px[3] /= 255; }
    } catch {}
    painted.set(c, px);
    return px;
  };
  const hex = (c) => {
    if (!c || c === 'transparent' || c === 'none') return null;
    const m = /^rgba?\(([^)]+)\)$/.exec(c.trim());
    const px = m ? m[1].split(/[\s,/]+/).filter(Boolean).map(Number) : viaCanvas(c);
    if (!px) return null;
    const [r, g, b, a = 1] = px;
    if (a < 0.05) return null;
    const h = '#' + [r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
    return a < 0.99 ? `${h}${Math.round(a * 255).toString(16).padStart(2, '0')}` : h;
  };
  // Characters that hide words from a person but not from a model go, as clean.mjs drops them
  // (keep INVISIBLE the same in both files); emoji keep their joiners and a flag its tags.
  const INVISIBLE = '[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\u007F-\\u009F\\u00AD\\u034F\\u115F\\u1160\\u17B4\\u17B5\\u180B-\\u180F\\u200B\\u202A-\\u202E\\u2060-\\u2064\\u2066-\\u206F\\u3164\\uFE00-\\uFE0D\\uFEFF\\uFFA0\\uFFF0-\\uFFFB\\u{1D173}-\\u{1D17A}\\u{E0100}-\\u{E01EF}]';
  const HIDDEN = new RegExp(INVISIBLE, 'gu');
  const TAGS = /(\u{1F3F4}[\u{E0020}-\u{E007E}]{1,8}\u{E007F})|[\u{E0000}-\u{E007F}]+/gu;
  const RUNS = /[\u200C-\u200F\u061C\uFE0E\uFE0F]{2,}/gu;
  const unhide = (t) => String(t || '').replace(/&#8203;/g, ' ').replace(TAGS, (m, flag) => flag || '').replace(HIDDEN, (c) => (c === '\u200B' ? ' ' : '')).replace(RUNS, (m) => (/^[\uFE0E\uFE0F]\u200D$/u.test(m) ? m : m[0]));
  const clean = (t) => unhide(t).replace(/[ \t\u00A0]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim();
  const cut = (t, n = MAX_TEXT) => (t.length > n ? `${t.slice(0, n)}…` : t);
  // The element that scrolls the screen: the page itself, or a large inner block on sites that
  // scroll inside a full-height container. Heights, slices and positions follow it.
  const scroller = () => {
    const doc = document.scrollingElement || document.documentElement;
    if (doc.scrollHeight > window.innerHeight + 40) return doc;
    let best = doc;
    let bestArea = 0;
    for (const el of document.body ? document.body.querySelectorAll('*') : []) {
      if (el.scrollHeight <= el.clientHeight + 40 || el.clientHeight < window.innerHeight * 0.5) continue;
      if (!/(auto|scroll|overlay)/.test(getComputedStyle(el).overflowY)) continue;
      const r = el.getBoundingClientRect();
      if (r.width < window.innerWidth * 0.6) continue;
      if (r.width * r.height > bestArea) { best = el; bestArea = r.width * r.height; }
    }
    return best;
  };
  const scrollTopOf = (sc) => (sc === (document.scrollingElement || document.documentElement) ? window.scrollY : window.scrollY + sc.scrollTop);
  let offsetY = 0;
  // An element drawn with display: contents has no box of its own: its box is that of what it holds.
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    if (r.width || r.height || getComputedStyle(el).display !== 'contents') return r;
    const range = document.createRange();
    range.selectNodeContents(el);
    return range.getBoundingClientRect();
  };
  const box = (el) => {
    const r = rectOf(el);
    return [Math.round(r.left), Math.round(r.top + offsetY), Math.round(r.width), Math.round(r.height)];
  };
  const shown = (el) => {
    if (!(el instanceof Element)) return false;
    const r = rectOf(el);
    if (r.width < 2 || r.height < 2) return false;
    if (r.right < 0 || r.left > window.innerWidth) return false;
    const s = getComputedStyle(el);
    if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) < 0.05) return false;
    for (let p = el.parentElement, i = 0; p && p !== document.body; p = p.parentElement, i++) {
      const ps = getComputedStyle(p);
      if (ps.display === 'none' || ps.visibility === 'hidden' || Number(ps.opacity) < 0.05) return false;
      if (i < 4 && ps.display !== 'contents' && ps.overflow !== 'visible' && ps.overflowY !== 'auto' && ps.overflowY !== 'scroll') {
        const pr = p.getBoundingClientRect();
        if (r.bottom <= pr.top + 1 || r.top >= pr.bottom - 1 || r.right <= pr.left + 1 || r.left >= pr.right - 1) return false;
      }
    }
    return true;
  };
  const font = (s) => ({
    family: s.fontFamily.split(',')[0].replace(/["']/g, '').trim(),
    size: parseFloat(s.fontSize),
    weight: Number(s.fontWeight) || s.fontWeight,
    style: s.fontStyle === 'normal' ? undefined : s.fontStyle,
    color: hex(s.color),
    align: s.textAlign === 'start' ? 'left' : s.textAlign,
    lineHeight: s.lineHeight === 'normal' ? undefined : parseFloat(s.lineHeight),
    letterSpacing: s.letterSpacing === 'normal' ? undefined : parseFloat(s.letterSpacing),
    transform: s.textTransform === 'none' ? undefined : s.textTransform,
    decoration: /line-through|underline/.test(s.textDecorationLine) ? s.textDecorationLine : undefined,
    // words painted with a gradient: the background shows through the letters
    gradient: /text/.test(s.webkitBackgroundClip || s.backgroundClip || '') && /gradient/.test(s.backgroundImage) ? s.backgroundImage.slice(0, 200) : undefined,
  });
  // Words inside a text in another colour, gradient or weight than the text around them, at most four.
  const accents = (host, f) => {
    const out = [];
    for (const c of host.querySelectorAll('span,b,strong,em,i,a,mark,u,s')) {
      const t = clean(c.innerText || '');
      if (!t || t.length > 120 || out.some((o) => o.text === t)) continue;
      const g = font(getComputedStyle(c));
      const weight = Number(g.weight) || 400, base = Number(f.weight) || 400;
      if (!g.gradient && g.color === f.color && weight === base && !g.decoration) continue;
      out.push({ text: t, color: g.gradient ? undefined : g.color, gradient: g.gradient, weight: weight !== base ? weight : undefined, decoration: g.decoration });
      if (out.length >= 4) break;
    }
    return out.length ? out : undefined;
  };
  // A ring of inset shadow with no offset or blur draws a border: "rgb(231, 235, 238) 0px 0px 0px 1px inset".
  const ring = (shadow) => {
    const m = /(rgba?\([^)]+\))\s+0px\s+0px\s+0px\s+([\d.]+)px\s+inset/.exec(shadow || '');
    return m && hex(m[1]) && parseFloat(m[2]) > 0 ? `${parseFloat(m[2])}px ${hex(m[1])}` : undefined;
  };
  const look = (s) => {
    const out = {
      background: hex(s.backgroundColor),
      gradient: /gradient/.test(s.backgroundImage) ? s.backgroundImage.slice(0, 300) : undefined,
      radius: parseFloat(s.borderTopLeftRadius) || undefined,
      border: parseFloat(s.borderTopWidth) > 0 && hex(s.borderTopColor) ? `${parseFloat(s.borderTopWidth)}px ${hex(s.borderTopColor)}` : ring(s.boxShadow),
      shadow: s.boxShadow !== 'none' ? s.boxShadow.slice(0, 120) : undefined,
      padding: [s.paddingTop, s.paddingRight, s.paddingBottom, s.paddingLeft].map((v) => Math.round(parseFloat(v))).join(' '),
    };
    for (const k of Object.keys(out)) if (out[k] === undefined || out[k] === null) delete out[k];
    return out;
  };
  // An answer card is often painted by an element inside it, or by a frame of the same size around it.
  const drawn = (s) => !!(hex(s.backgroundColor) || /gradient/.test(s.backgroundImage) || (parseFloat(s.borderTopWidth) > 0 && hex(s.borderTopColor)) || ring(s.boxShadow));
  const lookOf = (el, s) => {
    if (drawn(s)) return look(s);
    const r = el.getBoundingClientRect();
    const fits = (x, tall = 0.9) => { const xr = x.getBoundingClientRect(); return xr.width >= r.width * 0.9 && xr.height >= r.height * tall && xr.width <= r.width + 8 && xr.height <= r.height + 8; };
    const p = el.parentElement;
    if (p && p !== document.body && fits(p) && drawn(getComputedStyle(p))) {
      // The frame paints the card, the element holds the words: the padding is how far its content
      // sits from the frame's edges, not the frame's own padding.
      const out = look(getComputedStyle(p));
      const pr = p.getBoundingClientRect();
      const px = (v) => parseFloat(v) || 0;
      out.padding = [r.top - pr.top + px(s.paddingTop), pr.right - r.right + px(s.paddingRight), pr.bottom - r.bottom + px(s.paddingBottom), r.left - pr.left + px(s.paddingLeft)]
        .map((v) => Math.max(0, Math.round(v))).join(' ');
      return out;
    }
    // a card in a grid row grows to the row's tallest card while the box painted inside it does not
    for (const d of el.querySelectorAll('*')) if (fits(d, 0.8) && drawn(getComputedStyle(d))) return look(getComputedStyle(d));
    return look(s);
  };
  const urlOf = (u) => {
    if (!u) return undefined;
    if (u.startsWith('data:')) return `${u.slice(0, u.indexOf(',') > 0 ? Math.min(u.indexOf(','), 40) : 40)}… (inline, ${u.length} chars)`;
    try { return new URL(u, location.href).href; } catch { return u; }
  };
  const bgUrl = (s) => {
    const m = /url\(["']?([^"')]+)["']?\)/.exec(s.backgroundImage || '');
    return m ? urlOf(m[1]) : undefined;
  };
  const isFixed = (el) => {
    for (let p = el; p && p !== document.body; p = p.parentElement) {
      const pos = getComputedStyle(p).position;
      if (pos === 'fixed' || pos === 'sticky') return pos;
    }
    return undefined;
  };
  // A field to fill in: text, number, email, date, a text area or a list.
  const FIELD = 'input:not([type=radio],[type=checkbox],[type=hidden],[type=submit],[type=button],[type=image],[type=reset]),textarea,select';
  // A see-through radio or checkbox laid over most of a box: the way many sites draw their own answers.
  const overlays = (input, box) => {
    if (Number(getComputedStyle(input).opacity) >= 0.05) return false;
    const a = input.getBoundingClientRect(), b = box.getBoundingClientRect();
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    return w > 0 && h > 0 && w * h >= 0.8 * b.width * b.height;
  };
  const clickable = (el) => {
    const tag = el.tagName;
    if (tag === 'BUTTON' || tag === 'A' || tag === 'SELECT' || tag === 'SUMMARY') return true;
    // The label of a radio or a checkbox, inside it or tied by for=, is an answer.
    if (tag === 'LABEL' && /^(radio|checkbox)$/.test(el.control?.type || '')) return true;
    if (tag === 'INPUT' && /^(radio|checkbox|submit|button)$/.test(el.type)) return true;
    const role = el.getAttribute('role');
    if (role && /^(button|radio|checkbox|option|tab|link|switch|menuitem)$/.test(role)) return true;
    if (el.hasAttribute('onclick')) return true;
    // A box with a see-through radio or checkbox laid over it is the answer that input stands for.
    if ([...el.children].some((c) => c.matches('input[type=radio],input[type=checkbox]') && overlays(c, el))) return true;
    // A box around a field to fill (a <label> that wraps it or names it, a styled frame) is not a tap
    // target: the field is its own block, and the box's words are its label.
    if (el.querySelector(FIELD) || (tag === 'LABEL' && el.control?.matches(FIELD))) return false;
    const s = getComputedStyle(el);
    if (s.cursor === 'pointer') {
      const parent = el.parentElement;
      return !(parent && getComputedStyle(parent).cursor === 'pointer' && parent.innerText === el.innerText);
    }
    return buttonLike(el, s);
  };
  // A box that looks like a button: filled or outlined, rounded, button-sized, a few words, nothing
  // clickable inside. Sites that wire their buttons in script give no other sign of one.
  const buttonLike = (el, s) => {
    if ((parseFloat(s.borderTopLeftRadius) || 0) < 6) return false;
    if (!hex(s.backgroundColor) && !/gradient/.test(s.backgroundImage) && !(parseFloat(s.borderTopWidth) >= 1 && hex(s.borderTopColor))) return false;
    const r = el.getBoundingClientRect();
    if (r.height < 36 || r.height > 90 || r.width < 60 || r.width > window.innerWidth) return false;
    const t = clean(el.innerText);
    if (!t || t.length > 40 || t.split(/\s+/).length > 6 || !/\p{L}{2,}/u.test(t)) return false;
    return !el.querySelector('a,button,input,select,textarea,[role=button],[onclick]');
  };
  const choiceOf = (el) => (el.matches('input') ? el : el.tagName === 'LABEL' && /^(radio|checkbox)$/.test(el.control?.type || '') ? el.control : el.querySelector('input[type=radio],input[type=checkbox]'));
  const selectedOf = (el) => {
    const input = choiceOf(el);
    if (input) return input.checked;
    for (const a of ['aria-checked', 'aria-selected', 'aria-pressed']) {
      const v = el.getAttribute(a);
      if (v !== null) return v === 'true';
    }
    return /(^|[\s_-])(selected|active|checked|is-selected|is-active)([\s_-]|$)/i.test(el.className?.baseVal ?? el.className ?? '') || undefined;
  };
  // A unit beside a field ("cm", "lbs") is its unit, never its label or the screen's headline.
  const UNIT_ONLY = /^(?:kg|lbs?|cm|ft|in|st|years?|yrs?|y\.o\.)$/i;
  // The words of a box that hug a field: just above it (12px at most) or beside it. A line under the
  // field (a consent), the screen's question further up and a unit alone are not its label.
  const wordsBy = (el, input) => {
    const f = input.getBoundingClientRect();
    const words = [];
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const t = clean(n.textContent);
      if (!t || UNIT_ONLY.test(t)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      const r = range.getBoundingClientRect();
      if (r.height && r.top < f.bottom - 2 && r.bottom >= f.top - 12) words.push(t);
    }
    return clean(words.join(' '));
  };
  const labelOf = (input) => {
    for (const l of input.labels || []) {
      // a label around the field can hold the whole screen, its button or its consent: only its
      // words by the field count; a label of its own under the field is a consent, not a label
      const t = l.contains(input) ? wordsBy(l, input)
        : l.getBoundingClientRect().top < input.getBoundingClientRect().bottom - 2 ? clean(l.innerText) : '';
      if (t && t.length < 120 && !UNIT_ONLY.test(t)) return t;
    }
    const aria = input.getAttribute('aria-label');
    if (aria) return aria;
    const by = input.getAttribute('aria-labelledby');
    if (by) return clean(by.split(/\s+/).map((id) => document.getElementById(id)?.innerText || '').join(' '));
    // the words by the field in a small box around it; a box that also holds another field or a
    // checkbox speaks for more than this field
    let p = input.parentElement;
    for (let i = 0; p && p !== document.body && i < 3; i++, p = p.parentElement) {
      if (p.querySelectorAll('input:not([type=hidden]),select,textarea').length > 1) break;
      const t = wordsBy(p, input);
      if (t && t.length < 120) return t;
    }
    return undefined;
  };
  const unitNear = (input) => {
    const box = input.parentElement;
    if (!box) return undefined;
    // a unit word of its own in the field's box ("cm"), else one in a short label ("Height (cm)"):
    // a word in a sentence ("keep this in mind") is no unit
    const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      const t = clean(n.textContent);
      if (UNIT_ONLY.test(t)) return t.toLowerCase();
    }
    const t = clean(box.innerText || '');
    const m = t.length <= 40 && /\b(kg|lbs?|cm|ft|in|st|years?|yrs?|y\.o\.)\b/i.exec(t);
    return m ? m[1].toLowerCase() : undefined;
  };
  const imageIn = (el) => {
    const img = el.querySelector('img');
    if (img && shown(img)) return { src: urlOf(img.currentSrc || img.src), alt: img.alt || undefined };
    const svg = el.querySelector('svg');
    if (svg && shown(svg)) {
      const html = svg.outerHTML;
      return html.length <= 2500 ? { svg: html } : { svg: `(inline svg, ${html.length} chars)` };
    }
    for (const c of el.querySelectorAll('*')) {
      const u = bgUrl(getComputedStyle(c));
      if (u && shown(c)) return { src: u, background: true };
    }
    return undefined;
  };
  // A radio dot or a box beside an answer: a small square or round shape without text near one
  // edge. Its `sig` lets the printer tell a mark, the same beside most answers, from a picture.
  // An svg that draws a box or a ring: its visible shapes span most of it. An arrow or a chevron
  // spans a narrow strip; a shape with no fill and no stroke (an icon set's spacer) is not seen.
  const spans = (svg, r) => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of svg.querySelectorAll('path, circle, rect, ellipse, polygon, polyline, line, use')) {
      const ps = getComputedStyle(p);
      if (ps.fill === 'none' && (ps.stroke === 'none' || !parseFloat(ps.strokeWidth))) continue;
      const b = p.getBoundingClientRect();
      x0 = Math.min(x0, b.left); y0 = Math.min(y0, b.top); x1 = Math.max(x1, b.right); y1 = Math.max(y1, b.bottom);
    }
    return x1 - x0 >= r.width * 0.6 && y1 - y0 >= r.height * 0.6;
  };
  const markOf = (el) => {
    const o = el.getBoundingClientRect();
    for (const c of el.querySelectorAll('*')) {
      const r = c.getBoundingClientRect();
      if (r.width < 12 || r.width > 32 || Math.abs(r.width - r.height) > 3) continue;
      if (r.left - o.left > 56 && o.right - r.right > 56) continue;
      if (clean(c.textContent) || !shown(c)) continue;
      const tag = c.tagName.toLowerCase();
      const s = getComputedStyle(c);
      const border = parseFloat(s.borderTopWidth) >= 1 && s.borderTopStyle !== 'none';
      const named = tag === 'img' && /check|radio|box|tick|circle|select/i.test(`${c.currentSrc || c.src} ${c.alt}`);
      if (!(tag === 'input' ? /^(radio|checkbox)$/.test(c.type) : border || named || (tag === 'svg' && spans(c, r)))) continue;
      const round = (tag === 'input' ? c.type === 'radio' : parseFloat(s.borderTopLeftRadius) >= r.width * 0.4) || (tag === 'svg' && !!c.querySelector('circle'));
      const src = tag === 'img' ? urlOf(c.currentSrc || c.src) : '';
      return {
        shape: round ? 'round' : 'square',
        sig: `${tag} ${Math.round(r.width)} ${src || (tag === 'svg' ? c.innerHTML.length : hex(s.borderTopColor))}`,
        image: el.querySelector(tag) === c && (tag === 'svg' || tag === 'img') || undefined,
      };
    }
    return undefined;
  };
  // A picture that loads when it scrolls into view keeps its address in a data attribute; until then
  // its src is a see-through stand-in.
  const lazySrc = (im) => im.getAttribute('data-src') || im.getAttribute('data-lazy-src') || im.getAttribute('data-original')
    || (im.getAttribute('data-srcset') || '').trim().split(/\s+/)[0].replace(/,+$/, '') || undefined;
  // A big picture that paints nothing, a see-through image laid over the page, is no picture.
  const blank = (im) => {
    if (im.tagName !== 'IMG' || !im.complete || !im.naturalWidth || lazySrc(im)) return false;
    try {
      const w = Math.min(im.naturalWidth, 256), h = Math.min(im.naturalHeight, 256);
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      const g = cv.getContext('2d', { willReadFrequently: true });
      g.drawImage(im, 0, 0, w, h);
      const px = g.getImageData(0, 0, w, h).data;
      for (let i = 3; i < px.length; i += 4) if (px[i] > 8) return false;
      return true;
    } catch { return false; }
  };

  // Progress bars: thin painted strips near the top, one track or a row of segments. A segment is
  // full, empty, or filled in part by a strip of another colour inside it. They are read before the
  // other blocks, so a row of segments is one bar and its parts are not taken for boxes.
  const progressBars = (all, covered) => {
    const out = [];
    const paint = (el) => { const s = getComputedStyle(el); return hex(s.backgroundColor) || (/gradient/.test(s.backgroundImage) ? s.backgroundImage.slice(0, 120) : null); };
    const thin = (el) => { const r = rectOf(el); return r.height >= 2 && r.height <= 12 && r.width >= 12 && (r.top + offsetY < 260 || (r.top < 120 && !!isFixed(el))); };
    // a light grey: the colour of an empty track
    const light = (c) => {
      const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(c || '');
      const [r, g, b] = m ? m.slice(1).map((x) => parseInt(x, 16)) : [0, 0, 0];
      return Math.max(r, g, b) - Math.min(r, g, b) < 24 && (r + g + b) / 3 > 150;
    };
    const across = (c, r) => Math.max(0, Math.min(c.right, r.right) - Math.max(c.left, r.left)) / (r.width || 1);
    // the widest strip of another colour inside a segment, as high as the segment or a little lower
    const fillIn = (seg) => {
      const own = paint(seg);
      const sr = rectOf(seg);
      let best = null;
      for (const c of seg.querySelectorAll('*')) {
        const cc = paint(c);
        if (!cc || cc === own || !shown(c)) continue;
        const cr = rectOf(c);
        if (cr.height > sr.height + 2 || cr.height < sr.height * 0.5) continue;
        const part = across(cr, sr);
        if (!best || part > best.part) best = { part, color: cc };
      }
      return best;
    };
    const tracks = [];
    for (const el of all) {
      if (!thin(el) || !paint(el) || !shown(el)) continue;
      let t = el;
      while (t.parentElement && t.parentElement !== document.body && thin(t.parentElement)) t = t.parentElement;
      if (!tracks.includes(t)) tracks.push(t);
    }
    const roots = tracks.filter((t) => !tracks.some((o) => o !== t && o.contains(t)));
    const used = new Set();
    for (const t of roots) {
      if (used.has(t)) continue;
      const r0 = rectOf(t);
      const row = roots.filter((o) => !used.has(o) && Math.abs(rectOf(o).top - r0.top) <= 3 && Math.abs(rectOf(o).height - r0.height) <= 3);
      for (const o of row) used.add(o);
      const rs = row.map(rectOf);
      const left = Math.min(...rs.map((x) => x.left)), right = Math.max(...rs.map((x) => x.right));
      if (right - left < window.innerWidth * 0.4) continue;
      let segs = row;
      let fills = null;
      if (row.length === 1 && !paint(t)) {
        // an unpainted track: the segments in it, or the one strip in it that fills it
        const kids = [...t.querySelectorAll('*')].filter((c) => thin(c) && paint(c) && shown(c));
        segs = kids.filter((c) => !kids.some((o) => o !== c && o.contains(c)));
        // one strip: the track itself when a strip of another colour fills it, else the fill of the bare
        // track; a light or see-through strip as wide as the track, with nothing in it, is an empty track
        // or a line, not a full bar
        if (segs.length === 1 && !fillIn(segs[0])) {
          const part = across(rectOf(segs[0]), r0), c = paint(segs[0]);
          const empty = light(c) || (c.length === 9 && parseInt(c.slice(7), 16) < 128);
          if (part < 0.95 || !empty) { fills = [{ part, color: c }]; segs = [t]; }
        }
      }
      if (!segs.length || segs.length > 12) continue;
      fills = fills || segs.map(fillIn);
      const own = segs.map(paint);
      let done = fills.find(Boolean)?.color;
      let parts;
      if (done) parts = segs.map((s, k) => (fills[k] ? fills[k].part : own[k] === done ? 1 : 0));
      else if (segs.length >= 2 && new Set(own).size === 2) { done = own[0]; parts = own.map((c) => (c === done ? 1 : 0)); }
      else if (segs.length >= 3 && new Set(own).size === 1) {
        // segments all of one colour: empty when a light grey, else full
        parts = own.map(() => (light(own[0]) ? 0 : 1));
        if (!light(own[0])) done = own[0];
      } else continue; // one painted strip with nothing in it: a line, not a bar
      const ws = segs.map((s) => rectOf(s).width);
      const total = ws.reduce((a, w) => a + w, 0) || 1;
      const aria = t.closest('[role=progressbar],progress') || t.querySelector('[role=progressbar],progress');
      const now = aria ? Number(aria.getAttribute('aria-valuenow') ?? aria.value) : NaN;
      const max = aria ? Number(aria.getAttribute('aria-valuemax') ?? aria.max ?? 100) : NaN;
      out.push({
        kind: 'progress', percent: Math.round((parts.reduce((a, p, k) => a + p * ws[k], 0) / total) * 100),
        value: Number.isFinite(now) ? now : undefined, max: Number.isFinite(now) && Number.isFinite(max) ? max : undefined,
        fill: done || undefined, track: segs.map((s, k) => (fills[k] ? own[k] : parts[k] === 0 ? own[k] : null)).find(Boolean) || undefined,
        segments: segs.length > 1 ? segs.length : undefined, parts: segs.length > 1 ? parts.map((p) => Math.round(p * 100)) : undefined,
        look: look(getComputedStyle(segs[0])), box: [Math.round(left), Math.round(r0.top + offsetY), Math.round(right - left), Math.round(r0.height)],
      });
      if (aria) covered.add(aria);
      for (const o of row) { covered.add(o); for (const d of o.querySelectorAll('*')) covered.add(d); }
    }
    return out;
  };

  const capture = () => {
    const blocks = [];
    const covered = new Set();
    let refs = 0;
    const mark = (el, prefix) => { const ref = `${prefix}${++refs}`; el.setAttribute('data-ff', ref); return ref; };
    // A block covers what it holds, except a field to fill: that stays a block of its own.
    const cover = (el) => { for (const d of el.querySelectorAll('*')) if (!d.matches(FIELD)) covered.add(d); };
    for (const old of document.querySelectorAll('[data-ff]')) old.removeAttribute('data-ff');
    const sc = scroller();
    offsetY = scrollTopOf(sc);
    const counts = { text: new Map(), font: new Map(), background: new Map() };
    const bump = (m, k, w = 1) => { if (k) m.set(k, (m.get(k) || 0) + w); };
    const all = document.body ? document.body.querySelectorAll('*') : [];
    const bars = progressBars(all, covered);

    for (const el of all) {
      if (blocks.length >= MAX_BLOCKS) break;
      if (covered.has(el)) continue;
      const tag = el.tagName;
      if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|META|LINK|HEAD|IFRAME)$/.test(tag)) {
        if (tag === 'IFRAME' && shown(el)) blocks.push({ kind: 'frame', src: urlOf(el.src), title: el.title || undefined, box: box(el) });
        continue;
      }
      if (!shown(el)) continue;
      const s = getComputedStyle(el);

      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        if (tag === 'INPUT' && /^(radio|checkbox|hidden|submit|button)$/.test(el.type)) continue;
        const b = {
          kind: 'input', ref: mark(el, 'i'), tag: tag.toLowerCase(), type: el.type || undefined, name: el.name || undefined,
          label: labelOf(el), placeholder: el.placeholder || undefined, unit: unitNear(el),
          autocomplete: el.autocomplete || undefined, required: el.required || undefined,
          min: el.min || undefined, max: el.max || undefined, step: el.step || undefined,
          value: /password|cc-|card/i.test(`${el.type} ${el.autocomplete} ${el.name}`) ? (el.value ? '(hidden)' : '') : el.value || undefined,
          options: tag === 'SELECT' ? [...el.options].slice(0, 50).map((o) => o.text) : undefined,
          font: font(s), look: look(s), box: box(el),
        };
        blocks.push(b);
        continue;
      }

      if (clickable(el)) {
        const text = cut(clean(el.innerText));
        const img = imageIn(el);
        if (!text && !img) continue;
        const input = choiceOf(el);
        const emoji = EMOJI.exec(text)?.[1];
        const textOnly = el.querySelector('*') ? el : null;
        let inner = el;
        if (textOnly) {
          let best = null;
          for (const c of el.querySelectorAll('*')) if (shown(c) && [...c.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) { best = c; break; }
          inner = best || el;
        }
        // A card with texts in several styles (a plan: its name, a badge, the old and the new price):
        // each text with its own style, at most eight.
        const runs = [];
        for (const c of [el, ...el.querySelectorAll('*')]) {
          if (runs.length >= 8) break;
          const t = clean([...c.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(' '));
          if (!t || !shown(c)) continue;
          const cs = getComputedStyle(c);
          runs.push({ text: cut(t, 200), font: font(cs), look: c !== el && drawn(cs) ? look(cs) : undefined });
        }
        const styled = (f) => `${f.size}|${f.weight}|${f.color}|${f.decoration}|${f.transform}|${f.gradient}`;
        blocks.push({
          kind: tag === 'A' && !/button/i.test(el.className?.baseVal ?? el.className ?? '') && !el.getAttribute('role') ? 'link' : 'control',
          ref: mark(el, 'c'), tag: tag.toLowerCase(), role: el.getAttribute('role') || undefined,
          input: input ? input.type : undefined, text, emoji, image: img, mark: markOf(el),
          href: tag === 'A' ? urlOf(el.getAttribute('href')) : undefined,
          selected: selectedOf(el), disabled: el.disabled || el.getAttribute('aria-disabled') === 'true' || undefined,
          // under the pointer since the last tap: its look here and in the picture may be its hover look
          hover: el.matches(':hover') || undefined,
          fixed: isFixed(el), font: font(getComputedStyle(inner)), look: lookOf(el, s), box: box(el),
          parts: new Set(runs.map((x) => styled(x.font))).size >= 2 ? runs : undefined,
        });
        cover(el);
        bump(counts.background, hex(s.backgroundColor), 3);
        continue;
      }

      if (tag === 'IMG' || tag === 'VIDEO' || tag === 'CANVAS' || tag === 'PICTURE' || tag === 'LOTTIE-PLAYER' || tag === 'DOTLOTTIE-PLAYER') {
        // a <picture> keeps its address and size in the <img> inside it
        const im = tag === 'PICTURE' ? el.querySelector('img') || el : el;
        const r = im.getBoundingClientRect();
        if (r.width < 16 || r.height < 16) continue;
        if (r.width * r.height >= window.innerWidth * window.innerHeight * 0.3 && blank(im)) { cover(el); continue; }
        const fit = getComputedStyle(im).objectFit;
        // the stand-in is inline, or a picture of one pixel
        const later = (/^data:/.test(im.currentSrc || im.src || '') || (im.complete && im.naturalWidth <= 1)) && lazySrc(im);
        blocks.push({
          kind: tag === 'VIDEO' ? 'video' : tag === 'CANVAS' ? 'canvas' : /LOTTIE/.test(tag) ? 'animation' : 'image',
          src: urlOf(later || im.currentSrc || im.src || im.getAttribute('src') || el.poster), alt: im.alt || el.getAttribute('aria-label') || undefined,
          natural: !later && im.naturalWidth ? [im.naturalWidth, im.naturalHeight] : undefined, fit: fit !== 'fill' ? fit : undefined,
          look: look(getComputedStyle(im)), box: box(im),
        });
        for (const d of el.querySelectorAll('*')) covered.add(d);
        continue;
      }
      if (tag === 'svg' || tag === 'SVG') {
        const r = el.getBoundingClientRect();
        for (const d of el.querySelectorAll('*')) covered.add(d);
        if (r.width < 16 || r.height < 16) continue;
        const html = el.outerHTML;
        // the words a chart or a picture writes in its own text elements
        const words = clean([...el.querySelectorAll('text')].map((x) => x.textContent).join(' / '));
        blocks.push({ kind: r.width > 120 ? 'illustration' : 'icon', svg: html.length <= 2500 ? html : `(inline svg, ${html.length} chars)`, words: words ? cut(words, 300) : undefined, look: look(s), box: box(el) });
        continue;
      }

      const bg = bgUrl(s);
      if (bg) {
        const r = el.getBoundingClientRect();
        if (r.width >= 40 && r.height >= 40) blocks.push({ kind: 'image', background: true, src: bg, size: s.backgroundSize, look: look(s), box: box(el) });
      }

      const role = el.getAttribute('role');
      if (role === 'progressbar' || tag === 'PROGRESS') {
        const now = Number(el.getAttribute('aria-valuenow') ?? el.value);
        const max = Number(el.getAttribute('aria-valuemax') ?? el.max ?? 100);
        blocks.push({ kind: 'progress', value: Number.isFinite(now) ? now : undefined, max: Number.isFinite(max) ? max : undefined, look: look(s), box: box(el) });
        continue;
      }
      const r = rectOf(el);
      const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
      if (!own) {
        if (hex(s.backgroundColor) && r.width >= window.innerWidth * 0.5 && r.height >= 40) bump(counts.background, hex(s.backgroundColor), (r.width * r.height) / 10000);
        continue;
      }
      let host = el;
      while (host.parentElement && host.parentElement !== document.body && /^(inline|contents)/.test(getComputedStyle(host).display) && !clickable(host.parentElement)) host = host.parentElement;
      if (covered.has(host) || blocks.some((b) => b._el === host)) { covered.add(el); continue; }
      const hs = getComputedStyle(host);
      const text = cut(clean(host.innerText));
      if (!text) continue;
      const f = font(host === el ? s : getComputedStyle(el));
      blocks.push({
        kind: 'text', tag: host.tagName.toLowerCase(), text,
        html: host.querySelector('b,strong,em,i,span,a,br') ? cut(host.innerHTML.replace(/\s(class|style|data-[\w-]+)="[^"]*"/g, '').replace(/<!--.*?-->/g, ''), 3000) : undefined,
        timer: CLOCK.test(text) || undefined, prices: text.match(PRICE) || undefined,
        accents: accents(host, f), fixed: isFixed(host), font: f, look: look(hs), box: box(host), _el: host, _parent: host.parentElement,
      });
      CLOCK.lastIndex = 0;
      cover(host);
      const weight = box(host)[1] - offsetY < window.innerHeight * 1.5 ? text.length : text.length * 0.2;
      bump(counts.text, f.color, weight);
      bump(counts.font, `${f.family}|${f.weight}`, weight);
    }

    for (let i = blocks.length - 1; i > 0; i--) {
      const a = blocks[i - 1], b = blocks[i];
      if (a.kind !== 'text' || b.kind !== 'text' || a._parent !== b._parent) continue;
      if (JSON.stringify(a.font) !== JSON.stringify(b.font)) continue;
      const gap = b.box[1] - (a.box[1] + a.box[3]);
      if (gap < -2 || gap > a.font.size * 0.8) continue;
      a.text = `${a.text}\n${b.text}`;
      if (a.html || b.html) a.html = `${a.html || a.text}<br>${b.html || b.text}`;
      a.box = [Math.min(a.box[0], b.box[0]), a.box[1], Math.max(a.box[0] + a.box[2], b.box[0] + b.box[2]) - Math.min(a.box[0], b.box[0]), b.box[1] + b.box[3] - a.box[1]];
      blocks.splice(i, 1);
    }
    // The progress bars, each in its place from the top.
    for (const b of bars) { const at = blocks.findIndex((x) => x.box && x.box[1] >= b.box[1] - 2); if (at >= 0) blocks.splice(at, 0, b); else blocks.push(b); }
    // Carousels: three or more slides of one width in a row that runs past the screen's side or its
    // frame. The visibility test drops the slides out of view, so each slide's words and picture are
    // read here, also from the slides nobody has swiped to yet.
    const tracks = [];
    for (const track of all) {
      if (blocks.length >= MAX_BLOCKS) break;
      if (track.children.length < 3 || tracks.some((t) => t.contains(track))) continue;
      // The frame is the track itself when it scrolls or clips sideways, else its parent.
      const frameEl = getComputedStyle(track).overflowX !== 'visible' ? track : track.parentElement;
      if (!shown(frameEl)) continue;
      const kids = [...track.children].filter((c) => { const r = c.getBoundingClientRect(); return r.width >= 60 && r.height >= 40; });
      if (kids.length < 3) continue;
      const rs = kids.map((c) => c.getBoundingClientRect());
      if (!rs.every((r) => Math.abs(r.top - rs[0].top) < 4 && Math.abs(r.width - rs[0].width) < 4)) continue;
      const frame = frameEl.getBoundingClientRect();
      const right = Math.min(window.innerWidth, frame.right), left = Math.max(0, frame.left);
      if (!rs.some((r) => r.right > right + 4 || r.left < left - 4)) continue;
      tracks.push(track);
      const seen = new Set();
      const slides = [];
      for (const c of kids) {
        const img = c.querySelector('img');
        const words = (c.innerText || c.textContent || '').replace(/[ \t]+/g, ' ').replace(/\s*\n\s*/g, '\n').trim().slice(0, 300);
        const slide = { text: words || undefined, img: img ? urlOf(img.currentSrc || img.src) : undefined };
        const key = `${slide.text}|${slide.img}`;
        if (!seen.has(key) && slides.length < 12) { seen.add(key); slides.push(slide); }
      }
      // The slides in view were also read as loose texts and pictures: the carousel holds them now,
      // and keeps the style of their text. Buttons, links and fields stay: the walker taps them.
      const ks = kids.map(box);
      const within = (x) => x.box && ks.some((k) => x.box[0] >= k[0] - 2 && x.box[1] >= k[1] - 2 && x.box[0] + x.box[2] <= k[0] + k[2] + 2 && x.box[1] + x.box[3] <= k[1] + k[3] + 2);
      const pictured = (x) => /^(text|image|video|canvas|animation|icon|illustration)$/.test(x.kind);
      const inside = blocks.filter((x) => pictured(x) && (x._el ? track.contains(x._el) : within(x)));
      for (const x of inside) blocks.splice(blocks.indexOf(x), 1);
      const b = { kind: 'carousel', slides, font: inside.find((x) => x.kind === 'text')?.font, look: look(getComputedStyle(kids[0])), box: box(frameEl) };
      const at = blocks.findIndex((x) => x.box && x.box[1] >= b.box[1] - 2);
      if (at >= 0) blocks.splice(at, 0, b); else blocks.push(b);
    }
    for (const b of blocks) { delete b._el; delete b._parent; }
    const sorted = (m) => [...m.entries()].sort((a, b) => b[1] - a[1]).map(([k]) => k);
    // The headline: the largest worded text of the first screen, below the progress bar when there is
    // one, so a sale banner above the quiz ("60%") is not taken for it. A loader's own bar sits under
    // its title, and a unit beside a field ("lbs") is never the headline.
    const texts = blocks.filter((b) => b.kind === 'text');
    const prefer = (pool, test) => { const kept = pool.filter(test); return kept.length ? kept : pool; };
    const bar = !loading() && blocks.find((b) => b.kind === 'progress' && b.box[1] < 300);
    let pool = texts.filter((b) => b.box[1] < window.innerHeight * 1.2);
    if (bar) pool = prefer(pool, (b) => b.box[1] > bar.box[1]);
    pool = prefer(pool, (b) => /\p{L}{3,}/u.test(b.text) && !UNIT_ONLY.test(b.text));
    const top = [...pool].sort((a, b) => b.font.size - a.font.size || a.box[1] - b.box[1]);
    const headline = (pool.find((b) => /^h1$/.test(b.tag)) || top[0] || texts[0])?.text;
    const controls = blocks.filter((b) => b.kind === 'control');
    // A button's gradient is its colour when an opaque stop covers the flat colour under it; through a
    // see-through gloss or shade the flat colour shows.
    const fill = (b) => {
      const stops = (String(b.look.gradient || '').match(/rgba?\([^)]+\)/g) || []).map(hex).filter(Boolean);
      return stops.find((c) => c.length === 7) || b.look.background || stops[0];
    };
    // The page colour is what shows behind the content at the screen's side edges; the body's own
    // colour is often hidden under a full-screen wrapper.
    const opaqueAt = (x, y) => {
      for (const el of document.elementsFromPoint(x, y)) { const c = hex(getComputedStyle(el).backgroundColor); if (c && c.length === 7) return c; }
      return undefined;
    };
    const midY = Math.round(window.innerHeight * 0.6);
    const pageColor = opaqueAt(2, midY) || opaqueAt(window.innerWidth - 3, midY) || hex(getComputedStyle(document.body).backgroundColor)
      || hex(getComputedStyle(document.documentElement).backgroundColor) || sorted(counts.background)[0] || '#ffffff';
    // Two or more wide look-alike controls are a set of answers or plans, never the main button.
    const sets = new Map();
    for (const b of blocks) {
      if ((b.kind !== 'control' && b.kind !== 'link') || b.box[2] < window.innerWidth * 0.5) continue;
      const k = `${b.box[2]}|${JSON.stringify(b.look)}`;
      sets.set(k, (sets.get(k) || 0) + 1);
    }
    const keyed = (b) => (sets.get(`${b.box[2]}|${JSON.stringify(b.look)}`) || 0) >= 2;
    // The answer under the pointer may wear its hover look: it still belongs to its set.
    // A button that stays on screen is never one of the answers that scroll.
    const inSet = (b) => keyed(b) || (!!b.hover && blocks.some((x) => x !== b && !x.hover && x.tag === b.tag && !!x.fixed === !!b.fixed && Math.abs(x.box[2] - b.box[2]) <= 16 && Math.abs(x.box[3] - b.box[3]) <= 12 && keyed(x)));
    const rgb = (h) => { const n = parseInt(String(h).slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const apart = (a, b) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
    const ctaScore = (b) => b.box[2] * b.box[3] * (apart(fill(b), pageColor) > 60 ? 4 : 1)
      * (/\b(continue|next|start|get|try|claim|buy|subscribe|join|unlock|see|show|take|begin|reveal|go)\b/i.test(b.text) ? 2 : 1)
      * (b.fixed ? 1.5 : 1) * (b.input || b.selected !== undefined ? 0.3 : 1);
    // A disabled button, or one see-through until the screen is answered, does not show the colour.
    const solid = (c) => c.length !== 9 || parseInt(c.slice(7), 16) >= 128;
    const cta = [...controls].filter((b) => fill(b) && solid(fill(b)) && !b.disabled && b.text && b.text.length <= 40 && b.box[2] >= 120 && !inSet(b))
      .sort((a, b) => ctaScore(b) - ctaScore(a))[0];
    const fonts = new Set();
    try { for (const f of document.fonts) if (f.status === 'loaded') fonts.add(`${f.family.replace(/["']/g, '')} ${f.weight}`); } catch {}
    const fontSources = [];
    try {
      for (const sheet of document.styleSheets) {
        let rules;
        try { rules = sheet.cssRules; } catch { if (sheet.href) fontSources.push(sheet.href); continue; }
        for (const rule of rules || []) if (rule.type === 5) fontSources.push(`${rule.style.getPropertyValue('font-family')} ${rule.style.getPropertyValue('src').slice(0, 200)}`);
      }
    } catch {}
    const meta = (n) => document.querySelector(`meta[name="${n}"],meta[property="${n}"]`)?.content || undefined;
    const allText = clean(document.body?.innerText || '');

    // A plain JSON value, so the browser tool saves it as JSON: no undefined fields, no -0.
    return JSON.parse(JSON.stringify({
      url: location.href,
      title: document.title,
      lang: document.documentElement.lang || undefined,
      viewport: [window.innerWidth, window.innerHeight],
      height: Math.round(window.innerHeight + sc.scrollHeight - sc.clientHeight),
      scrollY: Math.round(offsetY),
      headline,
      fingerprint: fingerprint(),
      colors: {
        page: pageColor,
        text: sorted(counts.text)[0],
        primary: cta && fill(cta),
        onPrimary: cta?.font.color,
        // the main button was under the pointer: these may be its hover colours
        primaryHover: cta?.hover || undefined,
        backgrounds: sorted(counts.background).slice(0, 6),
        texts: sorted(counts.text).slice(0, 6),
      },
      fonts: { used: sorted(counts.font).slice(0, 6), loaded: [...fonts].slice(0, 12), sources: fontSources.slice(0, 12) },
      prices: [...new Set(allText.match(PRICE) || [])].slice(0, 40),
      timers: [...new Set(allText.match(CLOCK) || [])].slice(0, 5),
      legal: [...document.querySelectorAll('a[href]')].filter((a) => /terms|privacy|policy|cookie|subscription|refund|cancel/i.test(`${a.innerText} ${a.href}`)).slice(0, 12).map((a) => ({ text: clean(a.innerText), href: urlOf(a.getAttribute('href')) })),
      meta: { siteName: meta('og:site_name'), description: meta('description'), ogImage: urlOf(meta('og:image')), themeColor: meta('theme-color'), icon: urlOf(document.querySelector('link[rel~="icon"]')?.getAttribute('href')) },
      blocks,
    }));
  };

  const fingerprint = () => {
    const all = clean(document.body?.innerText || '').replace(CLOCK, '#').replace(/\d+/g, '#');
    // the head and the tail of a long page: a sheet opened over a page adds its words at the end
    const t = all.length > 5500 ? `${all.slice(0, 4000)}${all.slice(-1500)}` : all;
    let h = 0;
    for (let i = 0; i < t.length; i++) h = (Math.imul(31, h) + t.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  };

  const sleep = (ms) => new Promise((f) => setTimeout(f, ms));
  const loading = () => {
    const t = clean(document.body?.innerText || '');
    return t.length < 300 && /loading|please wait|^\s*\d{1,3}\s*%\s*$/im.test(t) && ![...document.querySelectorAll('input:not([type=hidden]),button,[role=button],[role=radio],[role=checkbox]')].some(shown);
  };
  const settle = async (fp) => {
    const t0 = Date.now();
    while (Date.now() - t0 < 8000 && document.readyState !== 'complete') await sleep(200);
    if (fp) while (Date.now() - t0 < 8000 && fingerprint() === fp) await sleep(250);
    while (Date.now() - t0 < 10000 && !clean(document.body?.innerText || '')) await sleep(300);
    let busy = false;
    await new Promise((resolve) => {
      let timer;
      const obs = new MutationObserver(() => { clearTimeout(timer); timer = setTimeout(done, 400); });
      const done = () => { obs.disconnect(); clearTimeout(cap); clearTimeout(timer); resolve(); };
      const cap = setTimeout(() => { busy = true; done(); }, 2500);
      obs.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true });
      timer = setTimeout(done, 400);
    });
    // Words typed out letter by letter: wait while the text still grows, up to 5 more seconds.
    if (busy) {
      let len = clean(document.body?.innerText || '').length;
      for (const t2 = Date.now(); Date.now() - t2 < 5000;) {
        await sleep(300);
        const grown = clean(document.body?.innerText || '').length;
        if (grown <= len) break;
        len = grown;
      }
    }
    try { await Promise.race([document.fonts.ready, sleep(1500)]); } catch {}
    // Pictures in view finish loading before the screen is pictured, for up to 3 seconds.
    const inView = (img) => { const r = img.getBoundingClientRect(); return r.bottom > 0 && r.top < window.innerHeight && shown(img); };
    const t1 = Date.now();
    while (Date.now() - t1 < 3000 && [...document.images].some((img) => !img.complete && inView(img))) await sleep(200);
  };

  const email = () => {
    const make = () => `alex.morgan.${[...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join('')}@gmail.com`;
    try {
      let e = sessionStorage.getItem('__ffEmail');
      if (!e) { e = make(); sessionStorage.setItem('__ffEmail', e); }
      return e;
    } catch { return make(); }
  };
  const PAYMENT = /stripe|braintree|adyen|checkout\.com|paddle|solidgate|primer|recurly|chargebee|paypal|klarna|apple-?pay|google-?pay|payments?\./i;
  const CAPTCHA = /recaptcha|hcaptcha|turnstile|captcha|challenges\.cloudflare/i;
  let lastCard = null;
  const card = async (fp) => {
    await settle(fp);
    const c = capture();
    lastCard = c;
    const now = c.fingerprint;
    const vh = window.innerHeight;
    const q = (t, n = 80) => JSON.stringify(cut(t.replace(/\n+/g, ' / '), n));
    const lines = [`url ${c.url}`, `fp ${now}${fp ? (now === fp ? ' (same screen as before)' : ' (new screen)') : ''}`];
    if (c.headline) lines.push(`headline ${q(c.headline, 160)}`);
    const tall = c.height / vh;
    if (c.height > vh + 40) lines.push(`long: ${tall.toFixed(1)} screens tall, ${slicesOf()} slices`);
    const seen = [];
    if (c.prices.length) seen.push(`prices ${c.prices.slice(0, 6).join(', ')}`);
    if (c.timers.length) seen.push(`timer ${c.timers[0]}`);
    const progress = c.blocks.find((b) => b.kind === 'progress');
    const pct = progress && (progress.percent ?? (progress.value != null ? Math.round((progress.value / (progress.max || 100)) * 100) : null));
    if (progress) seen.push(pct != null ? `progress ${pct}%` : 'progress bar');
    const inputs = c.blocks.filter((b) => b.kind === 'input');
    if (inputs.some((b) => /cc-|card|cvc|cvv|expir/i.test(`${b.autocomplete} ${b.name} ${b.placeholder} ${b.label}`))) seen.push('CARD FIELDS');
    if (inputs.some((b) => b.type === 'password')) seen.push('PASSWORD FIELD');
    for (const f of c.blocks.filter((b) => b.kind === 'frame')) {
      if (PAYMENT.test(`${f.src} ${f.title}`)) seen.push('PAYMENT FORM');
      else if (CAPTCHA.test(`${f.src} ${f.title}`)) seen.push('CAPTCHA');
    }
    const body = clean(document.body?.innerText || '').slice(0, 3000);
    if (loading()) seen.push('LOADER');
    if (bigCanvas()) seen.push('CANVAS');
    if (/verify (that )?you are (a )?human|are you a robot/i.test(body)) seen.push('CAPTCHA');
    if (/not (yet )?available in your (country|region)|access denied|403 forbidden/i.test(body)) seen.push('BLOCKED');
    if (seen.length) lines.push(`holds ${[...new Set(seen)].join(' · ')}`);
    const texts = c.blocks.filter((b) => b.kind === 'text' && b.box[1] < c.scrollY + vh && b.text !== c.headline).map((b) => b.text.replace(/\n+/g, ' '));
    if (texts.length) lines.push(`text ${q(texts.join(' / '), 400)}`);
    let shownRefs = 0;
    for (const b of c.blocks) {
      if (shownRefs >= 45) { lines.push('… more controls further down'); break; }
      if (b.kind === 'input') {
        lines.push(`${b.ref} field ${b.type || b.tag}${b.label ? ` ${q(b.label)}` : ''}${b.placeholder ? ` placeholder ${q(b.placeholder)}` : ''}${b.unit ? ` unit ${b.unit}` : ''}${b.options ? ` options ${q(b.options.join(', '), 160)}` : ''}${b.value ? ` value ${q(b.value)}` : ''}${/e-?mail/i.test(`${b.type} ${b.name} ${b.label} ${b.placeholder} ${b.autocomplete}`) ? ` (use ${email()})` : ''}`);
        shownRefs++;
      } else if (b.kind === 'control' || b.kind === 'link') {
        const legal = /terms|privacy|policy|cookie|refund|cancel/i.test(`${b.text} ${b.href || ''}`);
        const what = b.input || /^(radio|checkbox|option|switch)$/.test(b.role || '') ? 'option' : b.kind === 'link' ? 'link' : 'button';
        const flags = [b.selected && 'selected', b.disabled && 'disabled', b.fixed && 'stays on screen', legal && 'legal',
          b.image && 'picture', !b.text && `icon at ${b.box[1] - c.scrollY < 120 ? 'top' : 'middle'} ${b.box[0] < 130 ? 'left' : b.box[0] > 260 ? 'right' : 'centre'}`,
          b.box[1] - c.scrollY > vh && 'below the fold'].filter(Boolean);
        lines.push(`${b.ref} ${what}${b.text ? ` ${q(b.text)}` : ''}${flags.length ? ` (${flags.join(', ')})` : ''}`);
        shownRefs++;
      }
    }
    return lines;
  };

  const stepOf = (sc) => Math.round(sc.clientHeight * 0.65) || 1;
  const slicesOf = (sc = scroller()) => Math.max(1, Math.ceil((sc.scrollHeight - sc.clientHeight) / stepOf(sc)) + 1);
  const scrollTo = (i) => {
    const sc = scroller();
    const slices = slicesOf(sc);
    const k = Math.max(0, Math.min(Number(i) || 0, slices - 1));
    sc.scrollTop = Math.min(k * stepOf(sc), sc.scrollHeight - sc.clientHeight);
    return { slice: k, slices };
  };

  // Scratch cards, pads to draw on and buttons to press and hold take a gesture a tap cannot give:
  // pointer, mouse and touch events at the element, as a finger would make them.
  const canvases = (root = document, out = []) => {
    for (const el of root.querySelectorAll('*')) {
      if (el.tagName === 'CANVAS') out.push(el);
      if (el.shadowRoot) canvases(el.shadowRoot, out);
    }
    return out;
  };
  const area = (el) => { const r = el.getBoundingClientRect(); return r.width * r.height; };
  // A canvas that lets touches through (confetti, a backdrop) is not a pad to scratch or draw on.
  const bigCanvas = (root) => canvases(root).filter((c) => { const r = c.getBoundingClientRect(); return r.width >= 60 && r.height >= 40 && getComputedStyle(c).pointerEvents !== 'none'; }).sort((a, b) => area(b) - area(a))[0] || null;
  const byRef = (ref) => (ref ? document.querySelector(`[data-ff="${CSS.escape(String(ref))}"]`) : null);
  const gesture = (el) => (type, x, y) => {
    const down = type !== 'up';
    const o = { bubbles: true, cancelable: true, composed: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'touch', isPrimary: true, buttons: down ? 1 : 0, pressure: down ? 0.5 : 0 };
    el.dispatchEvent(new PointerEvent(`pointer${type}`, o));
    el.dispatchEvent(new MouseEvent(`mouse${type}`, o));
    try {
      const touch = new Touch({ identifier: 1, target: el, clientX: x, clientY: y });
      const now = down ? [touch] : [];
      el.dispatchEvent(new TouchEvent({ down: 'touchstart', move: 'touchmove', up: 'touchend' }[type], { bubbles: true, cancelable: true, composed: true, touches: now, targetTouches: now, changedTouches: [touch] }));
    } catch {}
  };
  const scratch = async (ref) => {
    const at = byRef(ref);
    const el = !at ? bigCanvas() : at.tagName === 'CANVAS' ? at : bigCanvas(at) || (at.shadowRoot && bigCanvas(at.shadowRoot)) || at;
    if (!el) return ref ? 'no element with that ref' : 'no canvas on the screen';
    el.scrollIntoView({ block: 'center' });
    await sleep(150);
    const r = el.getBoundingClientRect();
    const fire = gesture(el);
    for (let row = 0; row < 10; row++) {
      const y = r.top + 8 + ((r.height - 16) * row) / 9;
      const x = (i) => r.left + 8 + ((r.width - 16) * (row % 2 ? 20 - i : i)) / 20;
      fire('down', x(0), y);
      for (let i = 1; i <= 20; i++) fire('move', x(i), y);
      fire('up', x(20), y);
      await sleep(40);
    }
    return 'scratched';
  };
  const hold = async (ref, ms = 3000) => {
    const el = byRef(ref);
    if (!el) return 'no element with that ref';
    el.scrollIntoView({ block: 'center' });
    await sleep(150);
    const r = el.getBoundingClientRect();
    const fire = gesture(el);
    fire('down', r.left + r.width / 2, r.top + r.height / 2);
    await sleep(Math.min(Math.max(Number(ms) || 3000, 500), 10000));
    fire('up', r.left + r.width / 2, r.top + r.height / 2);
    return 'held';
  };
  // A tap by script, for a control a normal tap cannot reach because another element lies over it
  // (a see-through link over a button): the element on top at the control's centre is clicked.
  const tap = async (ref) => {
    const el = byRef(ref);
    if (!el) return 'no element with that ref';
    el.scrollIntoView({ block: 'center' });
    await sleep(150);
    const r = el.getBoundingClientRect();
    const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) || el;
    const target = top.closest('a, button, [role=button], label, input, select, [onclick]') || top;
    target.click();
    return `tapped ${target.tagName.toLowerCase()}`;
  };

  // With the card's fingerprint: what that card read, even when the screen moved on since (a loader).
  Object.defineProperty(window, '__ffCapture', { value: (fp) => (fp && lastCard?.fingerprint === fp ? lastCard : capture()) });
  Object.defineProperty(window, '__ffCard', { value: card });
  Object.defineProperty(window, '__ffScroll', { value: scrollTo });
  Object.defineProperty(window, '__ffScratch', { value: scratch });
  Object.defineProperty(window, '__ffHold', { value: hold });
  Object.defineProperty(window, '__ffTap', { value: tap });
})();
