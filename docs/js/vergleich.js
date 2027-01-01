/* Import: gleiche Einträge nebeneinander zeigen und einzeln entscheiden, welche Fassung bleibt */
(function () {
'use strict';
const { h, knopf, dialog, auswahl } = UI, F = Codebuch.felder;
const angriff = a => [a.name, a.wert != null && 'AW ' + a.wert, a.schaden, ...a.eigenschaften].filter(Boolean).join(', ');
const stern = x => (x.unikat ? ' ★' : ''), waffe = w => w.name + stern(w) + (w.angriffe.length ? ': ' + w.angriffe.map(angriff).join(' / ') : '') + (w.hinweis ? ' (' + w.hinweis + ')' : '');
const teil = t => [t.name + stern(t), t.rw !== null && 'RW ' + t.rw, t.meisterhaft && 'meisterhaft', ...t.eigenschaften, t.hinweis].filter(Boolean).join(', ');
const ja = w => (w ? 'ja' : 'nein'), mit = karte => w => karte[w] || '';
/* je Feld: [Name im Objekt, Beschriftung, Text]. Listen zeigen nur die Zeilen, die sich unterscheiden. */
const FELDER = {
  chars: [['name', 'Name'], ['gruppe', 'Gruppe', mit(Codebuch.gruppen)], ['kategorien', 'Kategorien', l => l.join(', ')], ['token', 'Token', t => (t ? Codebuch.token[t.symbol] + (t.nummer ? ' ' + t.nummer : '') : '')],
    ...['tp', 'tpMax', 'gp', 'gpMax', 'handeln', 'ruestungswert', 'ruestungsmalus'].map(f => [f, F[f].kurz]), ['waffen', 'Waffen', null, waffe], ['ruestung', 'Rüstung', null, teil],
    ['faehigkeiten', 'Fertigkeiten', null, x => [x.name, x.wert !== null && 'FW ' + x.wert, x.hinweis].filter(Boolean).join(', ')], ['farbe', 'Farbe'], ['notiz', 'Notiz']],
  waffen: [['name', 'Name'], ['kategorie', 'Typ', k => (k ? Codebuch.waffenkategorien[k].lang : '')], ['unikat', 'Unikat', ja], ['angriffe', 'Angriffe', null, angriff], ['hinweis', 'Anmerkung']],
  ruestung: [['name', 'Name'], ['slot', 'Slot', mit(Codebuch.slots)], ['unikat', 'Unikat', ja], ['rw', 'RW'], ['meisterhaft', 'meisterhaft', ja], ['eigenschaften', 'Eigenschaften', l => l.join(', ')], ['hinweis', 'Anmerkung']],
};
function unterschiede(was, a, b) {
  const aus = [];
  for (const [f, titel, text, zeile] of FELDER[was]) {
    if (JSON.stringify(a[f]) === JSON.stringify(b[f])) continue;
    const t = text || (w => (w === null || w === undefined ? '' : String(w)));
    if (!zeile) { aus.push([titel, t(a[f]) || '–', t(b[f]) || '–']); continue; }
    const x = a[f].map(zeile), y = b[f].map(zeile), nur = (l, m) => l.filter(z => !m.includes(z)).join('\n');
    aus.push([titel, nur(x, y) || (nur(y, x) ? '–' : 'andere Angaben oder Reihenfolge'), nur(y, x) || (nur(x, y) ? '–' : 'andere Angaben oder Reihenfolge')]);
  }
  return aus;
}
/* gruppen: [{ was, alt, liste }], liste aus Logik.vergleiche. fertig([[was, neue Liste]], Meldung) */
function oeffne(gruppen, fertig) {
  const wahlen = [], alle = gruppen.flatMap(g => g.liste), dazu = alle.filter(x => x.i < 0).length, gleich = alle.filter(x => x.gleich).length;
  const block = (g, x) => {
    const a = g.alt[x.i], kopf = [h('th', {}, 'Bisher'), h('th', {}, 'Import')], zeilen = unterschiede(g.was, a, x.neu).map(([t, l, r]) => [h('th', {}, t), h('td', {}, l), h('td', {}, r)]);
    const w = auswahl([['alt', 'Bisherige behalten'], ['neu', 'Importierte übernehmen'], ['beide', 'Beide behalten']], 'alt', { 'aria-label': 'Entscheidung für ' + a.name, onchange: zeige });
    function zeige() { for (const z of [[null, ...kopf], ...zeilen]) { z[1].classList.toggle('gewaehlt', w.value !== 'neu'); z[2].classList.toggle('gewaehlt', w.value !== 'alt'); } }
    // Klick auf eine Seite wählt sie, außer beim Markieren von Text
    const waehle = v => () => { if (getSelection().isCollapsed) { w.value = v; zeige(); } };
    for (const z of [[null, ...kopf], ...zeilen]) { z[1].addEventListener('click', waehle('alt')); z[2].addEventListener('click', waehle('neu')); }
    zeige(); wahlen.push([x, w, zeige]);
    return h('fieldset', {}, h('legend', {}, Daten.ARTEN[g.was].eins + ': ' + a.name), w, h('table', {}, h('tr', {}, h('th', {}), kopf), zeilen.map(z => h('tr', {}, z))));
  };
  const bloecke = gruppen.flatMap(g => g.liste.filter(x => x.i >= 0 && !x.gleich).map(x => block(g, x)));
  const schluss = () => {
    const wahl = new Map(wahlen.map(([x, w]) => [x, w.value])), n = v => wahlen.filter(z => z[1].value === v).length;
    fertig(gruppen.map(g => [g.was, Logik.entscheide(g.alt, g.liste, g.liste.map(x => wahl.get(x)))]), 'Import: ' + [dazu + n('beide') + ' ergänzt', n('neu') + ' ersetzt', gleich + n('alt') + ' unverändert'].join(', ') + '.');
  };
  if (!bloecke.length) { schluss(); return; }
  const setze = v => wahlen.forEach(([, w, zeige]) => { w.value = v; zeige(); });
  UI.gross(dialog('Import vergleichen', [h('p', {}, (bloecke.length === 1 ? '1 Eintrag unterscheidet' : bloecke.length + ' Einträge unterscheiden') + ' sich vom bisherigen Stand. Neu dazu kommen ' + dazu + ', identisch sind ' + gleich + '. Ein Klick auf eine Seite wählt sie aus.'),
    h('div', { class: 'reihe' }, 'Für alle: ', knopf('Bisherige behalten', () => setze('alt')), knopf('Importierte übernehmen', () => setze('neu'))), h('div', { class: 'vergleich' }, bloecke)], schluss, 'Übernehmen'), 'vergleich');
}
window.Vergleich = { oeffne };
})();
