/* Tokens als kleine Holzscheiben. Die Zeichnungen sind Platzhalter: BILDER austauschen genügt. */
(function () {
'use strict';
const { h, melde } = UI, NS = 'http://www.w3.org/2000/svg';
/* Alle Zeichnungen liegen in einem Feld von 48 x 48. l = Linie, f = Fläche, w = Aussparung */
const schaedel = [['f', 'M24 6C14 6 8 13 8 21c0 5 2 9 6 11v6h20v-6c4-2 6-6 6-11C40 13 34 6 24 6Z'], ['w', 'M17 18a4.5 4.5 0 1 0 .1 0ZM31 18a4.5 4.5 0 1 0 .1 0ZM24 27l-2.5 5h5Z'], ['r', 'M20 38v-4M24 38v-4M28 38v-4']];
const BILDER = {
  schwerter: [['l', 'M10 8 34 34M38 8 14 34'], ['l', 'M28 36 36 28M20 36 12 28M34 34l5 5M14 34l-5 5']],
  pfeile: [['r2', 'M10 10 38 38M38 10 10 38'], ['f', 'M5 5h11L5 16ZM43 5v11L32 5Z'], ['r2', 'M27 33h9M31 37h9M33 27v9M37 31v9M21 33h-9M17 37H8M15 27v9M11 31v9']],
  speere: [['l', 'M16 16 41 41M32 16 7 41'], ['f', 'M4 4 19 9 21 21 9 19ZM44 4 29 9 27 21 39 19Z']],
  totenkopf: schaedel,
  schild: [['f', 'M24 7 38 11v11c0 9-6 15-14 19C16 37 10 31 10 22V11Z'], ['r', 'M24 12v24M15 20h18']],
  bogen: [['l', 'M14 7c20 4 20 30 0 34'], ['r2', 'M14 7v34M8 24h30'], ['f', 'M42 24l-9-5v10Z']],
  stern: [['f', 'M24 6l5 13 13 5-13 5-5 13-5-13-13-5 13-5Z']],
  krone: [['f', 'M8 36V15l9 8 7-13 7 13 9-8v21Z']],
};
const s = (tag, attr, ...kinder) => { const e = document.createElementNS(NS, tag); for (const k in attr) e.setAttribute(k, attr[k]); e.append(...kinder); return e; };
const bild = teile => teile.map(([art, d]) => s('path', { d, class: 'z-' + art }));
/* gross: Gegner-Tokens zeigen dann wie auf der Battle Map einen Totenkopf mit dem Waffensymbol */
function scheibe(t, gross) {
  const mitKopf = gross && Codebuch.token[t.symbol].gegner && t.symbol !== 'totenkopf';
  const inhalt = mitKopf ? [s('g', { transform: 'translate(6 7) scale(1.08)' }, ...bild(BILDER[t.symbol])), s('g', { transform: 'translate(16 15) scale(.68)', class: 'kopf-vorn' }, ...bild(schaedel))] : [s('g', { transform: 'translate(10.5 10.5) scale(.9)' }, ...bild(BILDER[t.symbol]))];
  return s('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true' }, s('circle', { cx: 32, cy: 32, r: 30, class: 'holz' }), s('circle', { cx: 32, cy: 32, r: 26, class: 'ring' }), ...inhalt);
}
const text = t => Codebuch.token[t.symbol].lang + (t.nummer !== null ? ' ' + t.nummer : '');
function vorschau(t) {
  return h('span', { class: 'token gross' }, scheibe(t, true), t.nummer !== null && h('b', {}, t.nummer));
}
let blase = null;
const weg = () => { if (blase) blase.remove(); blase = null; };
function zeige(e, t) {
  weg();
  const r = e.currentTarget.getBoundingClientRect();
  blase = h('div', { class: 'tokenblase', role: 'tooltip' }, vorschau(t), h('span', {}, text(t)));
  (e.currentTarget.closest('dialog') || document.body).append(blase);
  blase.style.setProperty('left', Math.min(r.right + 8, innerWidth - 170) + 'px');
  blase.style.setProperty('top', Math.max(8, Math.min(r.top - 40, innerHeight - 190)) + 'px');
}
addEventListener('scroll', weg, true);
document.addEventListener('pointerdown', weg);
/* Das kleine Token in einer Zeile. Beim Zeigen darauf oder Antippen erscheint die große Variante. */
function token(t) {
  if (!t || !Codebuch.token[t.symbol]) return h('span', { class: 'token leer' });
  return h('span', { class: 'token', role: 'img', 'aria-label': 'Token ' + text(t), onpointerenter: e => zeige(e, t), onpointerleave: e => { if (e.pointerType === 'mouse') weg(); } }, scheibe(t, false), t.nummer !== null && h('b', {}, t.nummer));
}
/* Auswahl im Formular */
function tokenwahl(alt) {
  let symbol = alt ? alt.symbol : null;
  const nr = h('input', { class: 'kurz', inputmode: 'numeric', value: alt && alt.nummer !== null ? alt.nummer : '', placeholder: 'auto', 'aria-label': 'Token-Nummer' });
  const knoepfe = [null, ...Logik.TOKEN].map(w => h('button', { type: 'button', class: 'tokenknopf', title: w ? Codebuch.token[w].lang : 'Kein Token', 'aria-label': w ? Codebuch.token[w].lang : 'Kein Token', onclick: () => { symbol = w; zeichne(); } }, w ? h('span', { class: 'token' }, scheibe({ symbol: w }, false)) : '–'));
  const zeichne = () => knoepfe.forEach((k, i) => k.setAttribute('aria-pressed', String(symbol === (i ? Logik.TOKEN[i - 1] : null))));
  zeichne();
  return { el: h('fieldset', {}, h('legend', {}, 'Token auf der Battle Map'), h('div', { class: 'reihe' }, knoepfe, h('label', {}, 'Nummer ', nr))), lies: () => {
    const t = nr.value.trim(), n = Logik.zahl(t);
    if (t && (n === null || n < 0 || n > 99)) { melde('Die Token-Nummer muss zwischen 0 und 99 liegen.', 'fehler'); nr.focus(); return undefined; }
    return symbol ? { symbol, nummer: n } : null;
  } };
}
Object.assign(UI, { token, tokenwahl });
})();
