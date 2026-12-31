/* Kleine Helfer für die Oberfläche. Texte gehen immer über textContent, nie als HTML. */
(function () {
'use strict';
function h(tag, attr, ...kinder) {
  const el = document.createElement(tag);
  for (const [k, w] of Object.entries(attr || {})) {
    if (w === null || w === undefined || w === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), w);
    else if (k === 'class') el.className = w;
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') el[k] = w;
    else el.setAttribute(k, w === true ? '' : w);
  }
  el.append(...kinder.flat(3).filter(x => x !== null && x !== undefined && x !== false).map(x => (x instanceof Node ? x : String(x))));
  return el;
}
const knopf = (text, onclick, attr = {}) => h('button', { type: 'button', onclick, ...attr }, text);

function melde(text, art = 'info') {
  const el = h('div', { class: 'meldung ' + art }, text);
  document.getElementById('meldungen').append(el);
  setTimeout(() => el.remove(), art === 'fehler' ? 8000 : 4500);
}

/* Dialog mit Formular. fertig() darf false liefern, dann bleibt er offen. */
function dialog(titel, inhalt, fertig, knopftext = 'Speichern') {
  const d = h('dialog', { 'aria-label': titel, onclose: () => d.remove() },
    h('form', { method: 'dialog', onsubmit: e => { e.preventDefault(); if (!fertig || fertig() !== false) d.close(); } },
      h('h2', {}, titel), h('div', { class: 'dialoginhalt' }, inhalt),
      h('div', { class: 'dialogfuss' }, knopf(fertig ? 'Abbrechen' : 'Schließen', () => d.close()), fertig && h('button', { type: 'submit', class: 'haupt' }, knopftext))));
  document.body.append(d);
  d.showModal();
  return d;
}
const frage = (titel, text, ja, knopftext) => dialog(titel, h('p', {}, text), () => { ja(); }, knopftext);
const feld = (beschriftung, eingabe, tipp) => h('label', { class: 'feld', title: tipp || null }, h('span', {}, beschriftung), eingabe);
const auswahl = (optionen, wert, attr = {}) => { const s = h('select', attr, optionen.map(([w, t]) => h('option', { value: w }, t))); s.value = wert; return s; };

function herunterladen(name, daten) {
  const url = URL.createObjectURL(new Blob([JSON.stringify(daten, null, 2)], { type: 'application/json' }));
  const a = h('a', { href: url, download: name });
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const dateiname = s => s.trim().toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'unbenannt';
function dateiWaehlen(fertig) {
  const i = h('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async () => {
    const f = i.files[0]; i.remove();
    if (!f) return;
    try { fertig(JSON.parse(await f.text())); } catch (e) { melde(e instanceof SyntaxError ? 'Die Datei enthält kein gültiges JSON.' : e.message, 'fehler'); }
  } });
  document.body.append(i); i.click();
}

const speicher = {
  lies(schluessel) { try { return JSON.parse(localStorage.getItem('cm.' + schluessel)); } catch { return null; } },
  schreib(schluessel, wert) {
    try { localStorage.setItem('cm.' + schluessel, JSON.stringify(wert)); return true; } catch { melde('Der Browser konnte nicht speichern. Bitte den Kampf als Datei sichern.', 'fehler'); return false; }
  },
};

/* Für kurzregeln.md: Überschriften, Listen, Tabellen, fett und kursiv */
function markdown(md) {
  const inline = t => t.split(/(\*\*[^*]+\*\*|(?<![\p{L}\p{N}])_[^_]+_(?![\p{L}\p{N}]))/u).map(s => (s.startsWith('**') && s.length > 4 ? h('strong', {}, s.slice(2, -2)) : /^_.+_$/.test(s) ? h('em', {}, s.slice(1, -1)) : s));
  const aus = [], z = md.split('\n');
  let liste = null, absatz = null;
  for (let i = 0; i < z.length; i++) {
    const t = z[i], m = t.match(/^(\s*)[-+*] (.*)/), u = t.match(/^(#+) (.*)/);
    if (u) { liste = absatz = null; aus.push(h('h' + Math.min(6, u[1].length + 2), {}, inline(u[2]))); }
    else if (m) { absatz = null; if (!liste) aus.push(liste = h('ul', {})); liste.append(h('li', { class: m[1] ? 'tief' : null }, inline(m[2]))); }
    else if (t.startsWith('|')) {
      const zeilen = [];
      for (; i < z.length && z[i].startsWith('|'); i++) if (!/^\|[\s|:-]+$/.test(z[i])) zeilen.push(z[i].split('|').slice(1, -1).map(c => c.trim()));
      i--; liste = absatz = null;
      aus.push(h('table', {}, zeilen.map((r, n) => h('tr', {}, r.map(c => h(n ? 'td' : 'th', {}, inline(c)))))));
    } else if (!t.trim()) { liste = absatz = null; }
    else if (liste && /^\s/.test(t)) liste.lastChild.append(' ', ...inline(t.trim()));
    else { liste = null; if (!absatz) aus.push(absatz = h('p', {})); else absatz.append(h('br', {})); absatz.append(...inline(t.trim())); }
  }
  return aus;
}
function farbenSetzen(f) { for (const g of Logik.GRUPPEN) if (f && /^#[0-9a-f]{6}$/i.test(f[g])) document.documentElement.style.setProperty('--' + g, f[g]); }
/* Waffen-Emojis und Rüstungsklasse für die Ini-Reihenfolge */
const zeichen = k => { const w = Codebuch.waffenkategorien[k]; return w && h('span', { role: 'img', title: w.lang, 'aria-label': w.lang }, w.zeichen); };
const ausruestung = a => h('span', { class: 'ausruestung' }, a && a.waffen.map(zeichen), a && a.klasse && h('small', { title: 'Rüstung ' + a.klasse + ' (' + Codebuch.ruestungsklassen[a.klasse] + ')' }, '🛡️\u202f' + a.klasse));

/* Farbstreifen am linken Rand, mit Gruppe als Tooltip */
const streifen = gruppe => h('span', { class: 'streifen', role: 'img', title: Codebuch.gruppen[gruppe] || 'unbekannt', 'aria-label': Codebuch.gruppen[gruppe] || 'unbekannt' });
const zustand = t => h('span', { class: 'zustand', title: t ? Codebuch.zustandsTipp : null, 'data-tipp': t ? Codebuch.zustandsTipp : null }, t || '');
/* Liste neu füllen und nur mitscrollen, wenn der bisher letzte Eintrag zu sehen war */
function logFuellen(box, liste, eintraege) {
  const letzte = liste.lastElementChild, unten = !letzte || !box.clientHeight || letzte.getBoundingClientRect().top < box.getBoundingClientRect().bottom - 4, vorher = box.scrollTop;
  liste.replaceChildren(...eintraege);
  box.scrollTop = unten ? box.scrollHeight : vorher;
}
/* Am Ende bleiben, wenn sich die Höhe des Felds ändert */
function logHaften(box) {
  let unten = true;
  box.addEventListener('scroll', () => { unten = box.scrollHeight - box.scrollTop - box.clientHeight < 8; });
  new ResizeObserver(() => { if (unten) box.scrollTop = box.scrollHeight; }).observe(box);
}
/* Tippen auf einen Text mit Tooltip soll ihn zeigen, nicht die Zeile auswählen */
const tippGemeint = e => !!e.pointerType && e.pointerType !== 'mouse' && !!e.target.closest('[data-tipp]');
// Tooltips gibt es auf Touchscreens nicht, dort zeigt Antippen den Text
document.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') { const t = e.target.closest('[data-tipp]'); if (t) melde(t.dataset.tipp); } });

window.UI = { h, knopf, melde, dialog, frage, feld, auswahl, herunterladen, dateiname, dateiWaehlen, speicher, markdown, farbenSetzen, zeichen, ausruestung, streifen, zustand, logFuellen, logHaften, tippGemeint };
})();
