/* Waffen und Rüstung: Editoren für das Char-Formular und eigene Datenbanken. Vorgeladen wird aus docs/data/. */
(function () {
'use strict';
const { h, knopf, auswahl, dialog, melde } = UI;
const ARTEN = {
  waffen: { art: 'waffen-db', titel: 'Waffen', datei: 'waffen-db.json', gruppe: 'kategorie', gruppen: Object.fromEntries(Object.entries(Codebuch.waffenkategorien).map(([k, w]) => [k, w.lang])), norm: Logik.normWaffe },
  ruestung: { art: 'ruestung-db', titel: 'Rüstung', datei: 'ruestung-db.json', gruppe: 'slot', gruppen: Codebuch.slots, norm: Logik.normRuestung },
};
function lies(was) {
  const a = ARTEN[was], roh = UI.speicher.lies(was);
  try { if (roh) return Logik.normAusruestungDb(roh, a.art)[was]; } catch (e) { melde(e.message, 'fehler'); }
  return Logik.normAusruestungDb(VORGABEN[was], a.art)[was];
}
const sichere = (was, liste) => UI.speicher.schreib(was, Logik.normAusruestungDb(liste, ARTEN[was].art));

const eingabe = (k, t, wert, attr = {}) => h('input', { 'aria-label': t, placeholder: t, value: wert ?? '', 'data-k': k, ...attr });
const wertVon = (el, k) => el.querySelector('[data-k=' + k + ']').value.trim();
function eigenschaftswahl(gewaehlt) {
  const an = new Map(gewaehlt.map(e => { const x = Codebuch.eigenschaft(e); return [x.name, x.wert]; }));
  const kopf = h('summary', {});
  const zeilen = [...new Set([...Object.keys(Codebuch.eigenschaften), ...an.keys()])].map(name => {
    const r = Codebuch.eigenschaften[name] || {}, haken = h('input', { type: 'checkbox', checked: an.has(name), onchange: () => { zeichne(); if (x && haken.checked) x.focus(); } });
    const x = r.x && h('input', { class: 'xwert', inputmode: 'numeric', maxlength: 3, placeholder: 'X', value: an.get(name) || '', 'aria-label': name + ' X', oninput: () => { x.value = x.value.replace(/\D/g, ''); if (x.value) haken.checked = true; zeichne(); } });
    return { el: h('span', { class: 'haken', title: r.text || null }, h('label', { class: 'haken' }, haken, name), x), wert: () => haken.checked && (x && x.value ? name + ' ' + Number(x.value) : name) };
  });
  const lies = () => zeilen.map(z => z.wert()).filter(Boolean), zeichne = () => { kopf.textContent = 'Eigenschaften: ' + (lies().join(', ') || 'keine'); };
  zeichne();
  return { el: h('details', { class: 'eigenschaftswahl' }, kopf, zeilen.map(z => z.el)), lies };
}
function angriffszeile(a, weg) {
  const z = h('div', { class: 'reihe angriff' }, eingabe('aname', 'Angriff, z.B. Wurf (optional)', a.name), eingabe('wert', 'AW', a.wert, { class: 'kurz', inputmode: 'numeric' }), eingabe('schaden', 'Schaden', a.schaden, { class: 'kurz', title: 'z.B. 5W10' }), knopf('✕', () => weg(z), { class: 'klein', 'aria-label': 'Angriff entfernen' }));
  return z;
}
function eintrag(was, e, entfernt) {
  const a = ARTEN[was], eig = eigenschaftswahl(e.eigenschaften);
  const gruppe = auswahl([['', was === 'waffen' ? 'Kategorie …' : 'Slot …'], ...Object.entries(a.gruppen)], e[a.gruppe] || '', { 'aria-label': was === 'waffen' ? 'Kategorie' : 'Slot' });
  const name = eingabe('name', was === 'waffen' ? 'Waffe' : 'Rüstungsteil', e.name, { maxlength: 80 }), hinweis = eingabe('hinweis', 'Anmerkung', e.hinweis);
  const weg = knopf('✕', () => { el.remove(); entfernt(); }, { class: 'klein', 'aria-label': 'Entfernen' });
  let el, daten;
  if (was === 'waffen') {
    const an = h('div', { class: 'angriffe' }), dazu = x => an.append(angriffszeile(x, z => z.remove()));
    (e.angriffe.length ? e.angriffe : [{}]).forEach(dazu);
    el = h('div', { class: 'gegenstand' }, h('div', { class: 'reihe' }, name, gruppe, hinweis, weg), an, h('div', { class: 'reihe' }, knopf('+ Angriff', () => { dazu({}); an.lastChild.querySelector('input').focus(); }, { class: 'klein', title: 'Weiterer AW und Schaden, z.B. Stoß und Wurf' }), eig.el));
    daten = () => ({ angriffe: [...an.children].map(z => ({ name: wertVon(z, 'aname'), wert: wertVon(z, 'wert'), schaden: wertVon(z, 'schaden') })) });
  } else {
    const rw = eingabe('rw', 'RW', e.rw, { class: 'kurz', inputmode: 'numeric' }), m = h('input', { type: 'checkbox', checked: e.meisterhaft });
    el = h('div', { class: 'gegenstand' }, h('div', { class: 'reihe' }, gruppe, name, rw, h('label', { class: 'haken' }, m, 'meisterhaft'), weg), h('div', { class: 'reihe' }, eig.el, hinweis));
    daten = () => ({ rw: rw.value.trim(), meisterhaft: m.checked });
    // Eigenschaften gibt es nur für Schilde
    const nurSchild = () => { eig.el.hidden = gruppe.value !== 'schild' && !eig.lies().length; };
    gruppe.addEventListener('change', nurSchild); nurSchild();
  }
  return { el, lies: () => a.norm({ name: name.value.trim(), [a.gruppe]: gruppe.value, eigenschaften: eig.lies(), hinweis: hinweis.value.trim(), ...daten() }) };
}
/* Liste zum Bearbeiten. Mit ausDb gibt es eine Auswahl, die fertige Gegenstände als Kopie einfügt. */
function editor(was, eintraege, { titel = ARTEN[was].titel, ausDb = true } = {}) {
  const a = ARTEN[was], box = h('div', { class: 'listeneditor' });
  let alle = [];
  const dazu = (e, vorn) => { const x = eintrag(was, a.norm(e), () => { alle = alle.filter(y => y !== x); }); if (vorn) { alle.unshift(x); box.prepend(x.el); } else { alle.push(x); box.append(x.el); } return x; };
  eintraege.forEach(e => dazu(e));
  const db = ausDb ? lies(was).sort((x, y) => x.name.localeCompare(y.name, 'de')) : [];
  const gruppen = [...Object.entries(a.gruppen), [null, 'Ohne Zuordnung']].map(([k, t]) => [t, db.filter(e => e[a.gruppe] === k)]).filter(g => g[1].length);
  const wahl = h('select', { 'aria-label': a.titel + ' aus der Datenbank', onchange: () => { if (wahl.value !== '') { dazu(db[Number(wahl.value)]); wahl.value = ''; } } }, h('option', { value: '' }, 'Aus Datenbank hinzufügen …'), gruppen.map(([t, l]) => h('optgroup', { label: t }, l.map(e => h('option', { value: db.indexOf(e) }, e.name)))));
  return {
    el: h('fieldset', {}, h('legend', {}, titel), !ausDb && knopf('+ Neuer Eintrag', () => dazu({}, true).el.querySelector('input').focus(), { class: 'klein' }), box, ausDb && h('div', { class: 'reihe' }, wahl, knopf('+ Eigener Eintrag', () => dazu({}).el.querySelector('input').focus(), { class: 'klein' }))),
    lies: () => alle.map(x => x.lies()).filter(e => e.name), ersetze: l => { alle = []; box.replaceChildren(); l.forEach(e => dazu(e)); },
  };
}
function oeffne(was) {
  const a = ARTEN[was], e = editor(was, lies(was), { titel: 'Einträge', ausDb: false });
  dialog(a.titel + '-Datenbank', [
    h('div', { class: 'reihe' },
      knopf('Importieren', () => UI.dateiWaehlen(d => { const l = Logik.normAusruestungDb(d, a.art)[was]; e.ersetze(l); melde(l.length + ' Einträge geladen. „Speichern“ übernimmt sie.'); })),
      knopf('Exportieren', () => UI.herunterladen(a.datei, Logik.normAusruestungDb(e.lies(), a.art))),
      knopf('Vorgaben laden', () => { e.ersetze(Logik.normAusruestungDb(VORGABEN[was], a.art)[was]); melde('Vorgaben geladen. „Speichern“ übernimmt sie.'); })),
    e.el, h('p', { class: 'hinweis' }, 'Chars bekommen Kopien. Änderungen hier wirken nicht auf Chars, die den Gegenstand schon haben.')], () => sichere(was, e.lies())).classList.add('breit');
}
window.Ausruestung = { editor, oeffne };
})();
