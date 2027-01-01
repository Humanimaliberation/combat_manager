/* Fenster „Datenbank“, auch zum Ausrüsten eines Chars. Änderungen werden sofort im Browser gespeichert. */
(function () {
'use strict';
const { h, knopf, dialog, melde } = UI;
/* Gegenstände: Tabelle aus ausruestung.js, im Modus „Ausrüsten“ mit Knopf je Zeile */
const gegenstaende = was => ({ ausruesten }) => { const t = Ausruestung.tabelle(was, Daten.lies(was), { db: true, geaendert: () => Daten.schreib(was, t.lies(), t), ausruesten: ausruesten && (e => ausruesten(was, e)) }); return t; };
/* Ein Tab je Datenbank aus Daten.ARTEN. Eine Ansicht liefert { el, filterEl, suche(text), ersetze(liste), neu() }. */
const TABS = {
  chars: { titel: 'Chars', neu: 'Neuer Char', ansicht: o => charliste(o.inDenKampf) },
  waffen: { titel: 'Waffen', neu: 'Neue Waffe', ansicht: gegenstaende('waffen') },
  ruestung: { titel: 'Rüstung', neu: 'Neues Rüstungsteil', ansicht: gegenstaende('ruestung') },
};

function charliste(inDenKampf) {
  const filterEl = h('div', { class: 'marken' }), el = h('ul', { class: 'dbliste' }), filter = new Set();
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
  return { el, filterEl, ersetze: zeichne, suche: t => { sucht = t; zeichne(); }, neu: () => CharDb.formular(Logik.normChar(UI.startwerte()), { titel: 'Neuer Char', fertig: n => { Daten.schreib('chars', [...Daten.lies('chars'), n]); zeichne(); } }) };
}

/* inDenKampf(char, anzahl, ini) für den Knopf in der Char-Liste. ausruesten: { name, waffen(e), ruestung(e) } zeigt nur diese Tabs und rüstet den Char aus. */
function oeffne({ inDenKampf, ausruesten, tab } = {}) {
  const tabs = Object.keys(TABS).filter(was => !ausruesten || ausruesten[was]), dabei = [], status = h('p', { class: 'hinweis', role: 'status' }, 'Noch nichts ausgewählt. „Ausrüsten“ übernimmt eine Kopie, der AW kommt danach beim Char dazu.');
  const suche = h('input', { type: 'search', placeholder: 'Suchen …', 'aria-label': 'Suchen', oninput: () => ansichten[tab].suche(suche.value) });
  const optionen = { inDenKampf, ausruesten: ausruesten && ((was, e) => { ausruesten[was](e); dabei.push(e.name); status.textContent = 'Ausgerüstet: ' + dabei.join(', '); }) };
  const ansichten = Object.fromEntries(tabs.map(was => [was, TABS[was].ansicht(optionen)]));
  const reiter = tabs.map((was, i) => h('button', { type: 'button', role: 'tab', 'data-tab': was, onclick: () => zeige(was), onkeydown: e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { const n = (i + d + tabs.length) % tabs.length; zeige(tabs[n]); reiter[n].focus(); } } }, TABS[was].titel));
  const neu = knopf('', () => ansichten[tab].neu(), ausruesten ? {} : { class: 'haupt' });
  function zeige(was) {
    tab = was;
    reiter.forEach(r => { const an = r.dataset.tab === was; r.setAttribute('aria-selected', String(an)); r.tabIndex = an ? 0 : -1; });
    for (const w of tabs) ansichten[w].el.hidden = ansichten[w].filterEl.hidden = w !== was;
    neu.textContent = '+ ' + TABS[was].neu;
    ansichten[was].suche(suche.value);
  }
  // Änderungen aus anderen Fenstern übernehmen, z.B. „→ DB“ im Char-Formular
  const nachladen = e => { const a = ansichten[e.detail.was]; if (a && a !== e.detail.quelle) { a.ersetze(Daten.lies(e.detail.was)); ansichten[tab].suche(suche.value); } };
  function uebernimm(teile, titel) {
    const da = Object.keys(TABS).filter(was => teile[was]), text = da.map(was => Daten.zaehle(was, teile[was].length)).join(', ');
    const fertig = ersetzen => { Daten.uebernimm(teile, ersetzen); if (da.length === 1 && ansichten[da[0]]) zeige(da[0]); melde(text + ' übernommen.'); };
    const art = UI.auswahl([['dazu', 'Ergänzen, gleiche Einträge werden ersetzt'], ['einzeln', 'Ergänzen, bei gleichen Einträgen einzeln entscheiden'], ['ersetzen', 'Bisherigen Inhalt vorher löschen']], 'dazu', { 'aria-label': 'Art des Imports' });
    dialog(titel, [h('p', {}, 'Die Datei enthält: ' + text + '.'), UI.feld('Übernehmen', art), h('p', { class: 'hinweis' }, 'Betroffen: ' + da.map(was => Daten.ARTEN[was].lang).join(', ') + '. Gleich heißt bei Chars gleiche ID, sonst gleicher Name. Beim einzelnen Entscheiden werden auch gleichnamige Chars verglichen.')], () => { if (art.value === 'einzeln') einzeln(teile, da); else fertig(art.value === 'ersetzen'); }, 'Übernehmen');
  }
  function einzeln(teile, da) {
    Vergleich.oeffne(da.map(was => ({ was, alt: Daten.lies(was), liste: Logik.vergleiche(Daten.lies(was), teile[was], teile.ohneId) })), (ergebnis, text) => { for (const [was, liste] of ergebnis) Daten.schreib(was, liste); if (da.length === 1 && ansichten[da[0]]) zeige(da[0]); melde(text); });
  }
  const posten = (t, was, format) => knopf(t, e => { e.target.closest('details').open = false; Daten.exportiere(was, format); });
  const menue = h('details', { class: 'menue exportmenue' }, h('summary', {}, 'Exportieren ▾'), h('div', {}, posten('Gesamt-DB (JSON)', 'gesamt'), Object.keys(TABS).map(was => [posten(Daten.ARTEN[was].lang + ' (JSON)', was), posten(Daten.ARTEN[was].lang + ' (CSV)', was, 'csv')])));
  const d = dialog(ausruesten ? ausruesten.name + ' ausrüsten' : 'Datenbank', [
    h('div', { class: 'reihe dbkopf' }, h('div', { class: 'reiter', role: 'tablist' }, reiter), suche, neu,
      !ausruesten && knopf('Importieren', () => UI.dateiWaehlen((x, istText) => uebernimm(istText ? Csv.ausCsv(x) : Logik.deuteImport(x), 'Importieren'), true), { title: 'JSON oder CSV: Gesamt-DB, einzelne Datenbank oder einzelner Eintrag. Was drinsteht, wird erkannt.' }),
      !ausruesten && menue, !ausruesten && knopf('Beispiele', () => uebernimm(Logik.deuteImport(VORGABEN.gesamt), 'Beispiele laden'), { title: 'Mitgelieferte Beispiele laden' })),
    tabs.map(was => ansichten[was].filterEl), tabs.map(was => ansichten[was].el),
    ausruesten ? status : h('p', { class: 'hinweis' }, 'Änderungen werden sofort in diesem Browser gespeichert. Chars im Kampf und in der Char-DB haben eigene Kopien ihrer Waffen und Rüstung. Exportiere regelmäßig eine Gesamt-DB als Sicherung.')]);
  UI.gross(d, 'datenbank').classList.add('datenbank');
  document.addEventListener('daten', nachladen);
  d.addEventListener('close', () => document.removeEventListener('daten', nachladen));
  d.addEventListener('click', e => { if (!menue.contains(e.target)) menue.open = false; });
  // Enter übernimmt ein Feld und schließt nicht das Fenster
  d.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); e.target.blur(); } });
  zeige(tabs.includes(tab) ? tab : tabs[0]);
}
window.Datenbank = { oeffne };
})();
