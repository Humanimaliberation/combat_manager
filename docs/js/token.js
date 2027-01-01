/* Tokens und Waffensymbole anzeigen. Die Zeichnungen stehen in zeichnungen.js. */
(function () {
'use strict';
const { h, melde } = UI, NS = 'http://www.w3.org/2000/svg';
const s = (tag, attr, ...kinder) => { const e = document.createElementNS(NS, tag); for (const k in attr) if (attr[k]) e.setAttribute(k, attr[k]); e.append(...kinder); return e; };
const bild = (teile, p) => teile.map(x => (Array.isArray(x) ? s('path', { class: p + x[0], d: x[1], transform: x[2] }) : s('g', { transform: x.t }, ...bild(x.teile, p))));
function scheibe(symbol, gross) {
  const z = Zeichnungen.TOKEN[symbol];
  return s('svg', { viewBox: '0 0 64 64', 'aria-hidden': 'true', class: 'scheibe' + (Logik.GEGNERTOKEN.includes(symbol) ? ' gegner' : '') }, s('circle', { cx: 32, cy: 32, r: 30, class: 'holz' }), ...bild((gross && z.gross) || z.klein, 'z-'));
}
const nummer = t => t.nummer !== null && h('b', {}, Logik.roemisch(t.nummer));
const text = t => Codebuch.token[t.symbol] + (t.nummer !== null ? ' ' + Logik.roemisch(t.nummer) : '');

/* Blase neben einem Element, mit Maus beim Zeigen, mit Touch beim Antippen */
let blase = null, quelle = null;
const weg = () => { if (blase) blase.remove(); blase = quelle = null; };
function zeige(el, inhalt) {
  weg();
  const r = el.getBoundingClientRect();
  quelle = el; blase = h('div', { class: 'blase', role: 'tooltip' }, inhalt());
  (el.closest('dialog') || document.body).append(blase);
  const b = blase.getBoundingClientRect(), rechts = r.right + 8 + b.width < innerWidth;
  blase.style.setProperty('left', Math.max(8, rechts ? r.right + 8 : r.left - b.width - 8) + 'px');
  blase.style.setProperty('top', Math.max(8, Math.min(r.top - 20, innerHeight - b.height - 8)) + 'px');
}
function mitBlase(el, inhalt) {
  el.setAttribute('data-blase', '');
  el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') zeige(el, inhalt); });
  el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') weg(); });
  el.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') zeige(el, inhalt); });
  return el;
}
addEventListener('scroll', weg, true);
document.addEventListener('pointerdown', weg, true);
// Wird die Zeile neu gezeichnet, verschwindet auch ihre Blase
document.addEventListener('pointermove', e => { if (quelle && !quelle.isConnected && e.pointerType === 'mouse') weg(); });

/* Kleines Token in einer Zeile, die Blase zeigt die große Variante */
function token(t) {
  if (!t || !Codebuch.token[t.symbol]) return h('span', { class: 'token leer' });
  return mitBlase(h('span', { class: 'token', role: 'img', 'aria-label': 'Token ' + text(t) }, scheibe(t.symbol), nummer(t)), () => [h('span', { class: 'token gross' }, scheibe(t.symbol, true), nummer(t)), h('span', {}, text(t))]);
}
const waffenbild = k => s('svg', { viewBox: '0 0 48 48', class: 'waffe', 'aria-hidden': 'true' }, ...bild(Zeichnungen.WAFFEN[k], 'w-'));
/* Symbol eines Waffentyps */
const zeichen = k => Codebuch.waffenkategorien[k] && mitBlase(h('span', { class: 'waffenzeichen', role: 'img', 'aria-label': Codebuch.waffenkategorien[k].lang }, waffenbild(k)), () => [h('span', { class: 'waffegross' }, waffenbild(k)), h('span', {}, Codebuch.waffenkategorien[k].lang)]);
const schildbild = k => s('svg', { viewBox: '0 0 48 48', class: 'waffe', 'aria-hidden': 'true' }, ...bild(Zeichnungen.RUESTUNG[k], 'w-'));
/* Schild je Rüstungsklasse */
const schild = k => { const t = 'Rüstung ' + k + ' (' + Codebuch.ruestungsklassen[k] + ')'; return mitBlase(h('span', { class: 'waffenzeichen', role: 'img', 'aria-label': t }, schildbild(k)), () => [h('span', { class: 'waffegross' }, schildbild(k)), h('span', {}, t)]); };
/* Je Waffe Symbol und Name. Ist die Spalte zu schmal für Namen, bleiben die Symbole, jedes nur einmal (siehe app.css).
   Ohne waffen gibt es nur die Symbole aus a.waffen. */
const ausruestung = (a, waffen) => {
  const gesehen = new Set(), liste = a ? (waffen && a.waffen.length ? waffen : a.waffen.map(kategorie => ({ kategorie }))) : [];
  return h('span', { class: 'ausruestung' + (liste.length === 1 ? ' einzeln' : '') }, h('span', { class: 'ausruestungszeile' }, liste.map(w => {
    const doppelt = !w.kategorie || gesehen.has(w.kategorie); gesehen.add(w.kategorie);
    return h('span', { class: 'waffenpaar' + (doppelt ? ' doppelt' : '') }, w.kategorie && zeichen(w.kategorie), w.name && h('small', { class: 'waffenname', title: w.name }, w.name));
  }), a && a.klasse && h('span', { class: 'waffenpaar' }, schild(a.klasse), h('small', { class: 'klasse' }, a.klasse))));
};
/* Waffennamen dürfen Zeilen höher machen, solange die Liste ohne Scrollen passt. Sonst (eng) stehen sie nur dort, wo eine Zeile reicht. */
const platz = liste => { const rahmen = liste.parentElement; if (!rahmen) return; liste.classList.remove('eng'); liste.classList.toggle('eng', rahmen.scrollHeight > rahmen.clientHeight + 1); };
const beobachtePlatz = liste => requestAnimationFrame(() => new ResizeObserver(() => platz(liste)).observe(liste.parentElement));
const skala = () => h('table', { class: 'skala' }, h('tr', {}, h('th', {}, 'übrig'), h('th', {}, 'TP'), h('th', {}, 'GP')), Codebuch.zustaende.map(z => h('tr', {}, z.map(x => h('td', {}, x)))));
const zustand = t => (t ? mitBlase(h('span', { class: 'zustand' }, t), () => skala()) : h('span', { class: 'zustand' }));
/* Auswahl im Formular */
function tokenwahl(alt) {
  let symbol = alt ? alt.symbol : null;
  const nr = h('input', { class: 'kurz', inputmode: 'numeric', value: alt && alt.nummer !== null ? alt.nummer : '', placeholder: 'auto', 'aria-label': 'Token-Nummer' }), nrFeld = h('label', {}, 'Nummer ', nr);
  const waehlbar = w => h('button', { type: 'button', class: 'tokenknopf', 'data-symbol': w || '', title: w ? Codebuch.token[w] : 'Kein Token', 'aria-label': w ? Codebuch.token[w] : 'Kein Token', onclick: () => { symbol = w; zeichne(); } }, w ? h('span', { class: 'token' }, scheibe(w)) : '–');
  const gegner = Logik.GEGNERTOKEN.map(waehlbar), chars = Logik.TOKEN.filter(t => !Logik.GEGNERTOKEN.includes(t)).map(waehlbar), ohne = waehlbar(null);
  const zeichne = () => { for (const k of [ohne, ...gegner, ...chars]) k.setAttribute('aria-pressed', String((symbol || '') === k.dataset.symbol)); nrFeld.hidden = !Logik.NUMMERIERT.includes(symbol); };
  zeichne();
  return { el: h('fieldset', {}, h('legend', {}, 'Token auf der Battle Map'), h('div', { class: 'tokenreihe' }, ohne, gegner), h('div', { class: 'tokenreihe' }, chars), nrFeld), lies: () => {
    const t = nr.value.trim(), n = Logik.zahl(t);
    if (!nrFeld.hidden && t && (n === null || n < 1 || n > 99)) { melde('Die Token-Nummer muss zwischen 1 und 99 liegen.', 'fehler'); nr.focus(); return undefined; }
    return symbol ? { symbol, nummer: n } : null;
  } };
}
Object.assign(UI, { token, tokenwahl, zeichen, schild, ausruestung, platz, beobachtePlatz, zustand, skala });
})();
