/* Fenster „Datenbank“ mit den Tabs Chars, Waffen und Rüstung. Änderungen werden sofort im Browser gespeichert. */
(function () {
'use strict';
const { h, knopf, dialog, melde } = UI;
const TABS = [['chars', 'Chars'], ['waffen', 'Waffen'], ['ruestung', 'Rüstung']];

function charliste(inDenKampf, filterEl) {
  const el = h('ul', { class: 'dbliste' }), filter = new Set();
  let sucht = '';
  function zeichne() {
    const chars = Daten.lies('chars'), alle = [...new Set([...Codebuch.kategorien, ...chars.flatMap(c => c.kategorien)])].filter(k => chars.some(c => c.kategorien.includes(k)));
    filterEl.replaceChildren(...alle.map(k => knopf(k, () => { if (!filter.delete(k)) filter.add(k); zeichne(); }, { class: 'klein', 'aria-pressed': String(filter.has(k)) })));
    const treffer = chars.filter(c => (!filter.size || c.kategorien.some(k => filter.has(k))) && Logik.passt(sucht, c.name)).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    const bearbeite = c => CharDb.formular(c, { titel: 'Char bearbeiten', fertig: n => { Daten.schreib('chars', Daten.lies('chars').map(x => (x.id === c.id ? n : x))); zeichne(); } });
    el.replaceChildren(...treffer.map(c => {
      const anzahl = h('input', { type: 'number', min: 1, max: 30, value: 1, class: 'kurz', 'aria-label': 'Anzahl ' + c.name });
      const ini = h('input', { class: 'kurz', placeholder: 'würfeln', 'aria-label': 'Ini ' + c.name, title: 'Leer lassen, um 1W10 + Handeln - RM zu würfeln' });
      return h('li', { class: 'zeile ' + c.gruppe, ondblclick: e => { if (!e.target.closest('input,button')) bearbeite(c); } }, h('span', { class: 'name' }, UI.token(c.token), c.name, ' ', UI.ausruestung({ waffen: Logik.waffenarten(c), klasse: Logik.ruestungsklasse(c) }), h('small', {}, ' ' + c.kategorien.join(', '))),
        h('span', { class: 'reihe' }, h('label', {}, 'Anzahl ', anzahl), h('label', {}, 'Ini ', ini),
          knopf('In den Kampf', () => {
            if (ini.value.trim() && Logik.zahl(ini.value) === null) { melde('Ini muss eine Zahl sein.', 'fehler'); return; }
            inDenKampf(c, Math.max(1, Math.min(30, Math.round(Logik.zahl(anzahl.value) ?? 1))), Logik.zahl(ini.value));
          }, { class: 'haupt' }),
          knopf('Bearbeiten', () => bearbeite(c)), knopf('⤓', () => Daten.exportiereEintrag('chars', c), { title: 'Als JSON exportieren', 'aria-label': c.name + ' exportieren' }),
          knopf('✕', () => UI.frage('Char löschen?', '„' + c.name + '“ wird aus der Char-DB gelöscht.', () => { Daten.schreib('chars', Daten.lies('chars').filter(x => x.id !== c.id)); zeichne(); }, 'Löschen'), { 'aria-label': c.name + ' löschen' })));
    }));
    if (!treffer.length) el.append(h('li', { class: 'leer' }, chars.length ? 'Kein Treffer.' : 'Die Char-DB ist leer. Lege einen Char an oder importiere eine Datei.'));
  }
  return { el, ersetze: zeichne, suche: t => { sucht = t; zeichne(); }, neu: () => CharDb.formular(Logik.normChar(UI.startwerte()), { titel: 'Neuer Char', fertig: n => { Daten.schreib('chars', [...Daten.lies('chars'), n]); zeichne(); } }) };
}

function oeffne(inDenKampf) {
  let tab = 'chars';
  const filterEl = h('div', { class: 'marken' }), suche = h('input', { type: 'search', placeholder: 'Suchen …', 'aria-label': 'Suchen', oninput: () => ansichten[tab].suche(suche.value) });
  const gegenstaende = was => { const t = Ausruestung.tabelle(was, Daten.lies(was), { db: true, geaendert: () => Daten.schreib(was, t.lies()) }); return t; };
  const ansichten = { chars: charliste(inDenKampf, filterEl), waffen: gegenstaende('waffen'), ruestung: gegenstaende('ruestung') };
  const reiter = TABS.map(([was, t]) => h('button', { type: 'button', role: 'tab', 'data-tab': was, onclick: () => zeige(was), onkeydown: e => { const d = { ArrowLeft: 2, ArrowRight: 1 }[e.key]; if (d) { const i = (TABS.findIndex(x => x[0] === was) + d) % 3; zeige(TABS[i][0]); reiter[i].focus(); } } }, t));
  const neu = knopf('', () => ansichten[tab].neu(), { class: 'haupt' });
  function zeige(was) {
    tab = was;
    reiter.forEach(r => { const an = r.dataset.tab === was; r.setAttribute('aria-selected', String(an)); r.tabIndex = an ? 0 : -1; });
    for (const [w] of TABS) ansichten[w].el.hidden = w !== was;
    filterEl.hidden = was !== 'chars';
    neu.textContent = '+ ' + { chars: 'Neuer Char', waffen: 'Neue Waffe', ruestung: 'Neues Rüstungsteil' }[was];
    ansichten[was].suche(suche.value);
  }
  const allesNeu = () => { for (const [was] of TABS) ansichten[was].ersetze(Daten.lies(was)); ansichten[tab].suche(suche.value); };
  function uebernimm(teile, titel) {
    const da = TABS.map(t => t[0]).filter(was => teile[was]), text = da.map(was => Daten.zaehle(was, teile[was].length)).join(', ');
    const fertig = ersetzen => { Daten.uebernimm(teile, ersetzen); allesNeu(); if (da.length === 1) zeige(da[0]); melde(text + ' übernommen.'); };
    const art = UI.auswahl([['dazu', 'Ergänzen, gleiche Einträge werden ersetzt'], ['einzeln', 'Ergänzen, bei gleichen Einträgen einzeln entscheiden'], ['ersetzen', 'Bisherigen Inhalt vorher löschen']], 'dazu', { 'aria-label': 'Art des Imports' });
    dialog(titel, [h('p', {}, 'Die Datei enthält: ' + text + '.'), UI.feld('Übernehmen', art), h('p', { class: 'hinweis' }, 'Betroffen: ' + da.map(was => Daten.ARTEN[was].lang).join(', ') + '. Gleich heißt bei Chars gleiche ID, sonst gleicher Name. Beim einzelnen Entscheiden werden auch gleichnamige Chars verglichen.')], () => { if (art.value === 'einzeln') einzeln(teile, da); else fertig(art.value === 'ersetzen'); }, 'Übernehmen');
  }
  function einzeln(teile, da) {
    Vergleich.oeffne(da.map(was => ({ was, alt: Daten.lies(was), liste: Logik.vergleiche(Daten.lies(was), teile[was], teile.ohneId) })), (ergebnis, text) => { for (const [was, liste] of ergebnis) Daten.schreib(was, liste); allesNeu(); if (da.length === 1) zeige(da[0]); melde(text); });
  }
  const posten = (t, was, format) => knopf(t, e => { e.target.closest('details').open = false; Daten.exportiere(was, format); });
  const menue = h('details', { class: 'menue exportmenue' }, h('summary', {}, 'Exportieren ▾'), h('div', {}, posten('Gesamt-DB (JSON)', 'gesamt'), TABS.map(([was]) => [posten(Daten.ARTEN[was].lang + ' (JSON)', was), posten(Daten.ARTEN[was].lang + ' (CSV)', was, 'csv')])));
  const d = dialog('Datenbank', [
    h('div', { class: 'reihe dbkopf' }, h('div', { class: 'reiter', role: 'tablist' }, reiter), suche, neu,
      knopf('Importieren', () => UI.dateiWaehlen((x, istText) => uebernimm(istText ? Csv.ausCsv(x) : Logik.deuteImport(x), 'Importieren'), true), { title: 'JSON oder CSV: Gesamt-DB, einzelne Datenbank oder einzelner Eintrag. Was drinsteht, wird erkannt.' }),
      menue, knopf('Beispiele', () => uebernimm(Logik.deuteImport(VORGABEN.gesamt), 'Beispiele laden'), { title: 'Mitgelieferte Beispiele laden' })),
    filterEl, TABS.map(([was]) => ansichten[was].el),
    h('p', { class: 'hinweis' }, 'Änderungen werden sofort in diesem Browser gespeichert. Chars im Kampf und in der Char-DB haben eigene Kopien ihrer Waffen und Rüstung. Exportiere regelmäßig eine Gesamt-DB als Sicherung.')]);
  d.classList.add('breit', 'datenbank');
  d.addEventListener('click', e => { if (!menue.contains(e.target)) menue.open = false; });
  // Enter übernimmt ein Feld und schließt nicht das Fenster
  d.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); e.target.blur(); } });
  zeige('chars');
}
window.Datenbank = { oeffne };
})();
