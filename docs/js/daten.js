/* Char-, Waffen- und Rüstungs-DB. Liegen im Browser, vorgeladen wird aus docs/data/. */
(function () {
'use strict';
const ARTEN = {
  chars: { platz: 'db', art: 'char-db', einzeln: 'char', feld: 'chars', lang: 'Char-DB', eins: 'Char', mehr: 'Chars' },
  waffen: { platz: 'waffen', art: 'waffen-db', einzeln: 'waffe', feld: 'waffen', lang: 'Waffen-DB', eins: 'Waffe', mehr: 'Waffen' },
  ruestung: { platz: 'ruestung', art: 'ruestung-db', einzeln: 'ruestungsteil', feld: 'ruestung', lang: 'Rüstungs-DB', eins: 'Rüstungsteil', mehr: 'Rüstungsteile' },
};
const norm = (was, d) => (was === 'chars' ? Logik.normDb(d) : Logik.normAusruestungDb(d, ARTEN[was].art));
/* Vor der Kennzeichnung gespeicherte Einträge übernehmen sie von den gleichnamigen Beispielen */
const ergaenze = (was, d) => { const art = ARTEN[was].art, u = new Set(was === 'chars' ? [] : VORGABEN.gesamt[art][ARTEN[was].feld].filter(x => x.unikat).map(x => x.name)); for (const x of (u.size && d[ARTEN[was].feld]) || []) if (x && x.unikat === undefined) x.unikat = u.has(x.name); return d; };
const stand = {};
for (const was in ARTEN) {
  const a = ARTEN[was], roh = UI.speicher.lies(a.platz);
  try { if (roh) stand[was] = norm(was, ergaenze(was, roh))[a.feld]; } catch (e) { UI.melde(a.lang + ': ' + e.message, 'fehler'); }
  if (!stand[was]) stand[was] = norm(was, VORGABEN.gesamt[a.art])[a.feld];
}
const alsDb = was => norm(was, { schemaVersion: Logik.SCHEMA, [ARTEN[was].feld]: stand[was] });
const lies = was => stand[was];
/* Offene Datenbankfenster hören auf das Ereignis „daten“. quelle: Ansicht, die selbst geändert hat und nicht neu laden muss */
function schreib(was, liste, quelle) { stand[was] = liste; const ok = UI.speicher.schreib(ARTEN[was].platz, alsDb(was)); document.dispatchEvent(new CustomEvent('daten', { detail: { was, quelle } })); return ok; }
const alsGesamt = () => ({ schemaVersion: Logik.SCHEMA, art: 'gesamt-db', ...Object.fromEntries(Object.keys(ARTEN).map(was => [ARTEN[was].art, alsDb(was)])) });
function exportiere(was, format) {
  if (was === 'gesamt') UI.herunterladen('gesamt-db.json', alsGesamt());
  else if (format === 'csv') UI.herunterladen(ARTEN[was].art + '.csv', Csv.alsCsv(was, stand[was]), 'text/csv;charset=utf-8');
  else UI.herunterladen(ARTEN[was].art + '.json', alsDb(was));
}
const exportiereEintrag = (was, e) => UI.herunterladen(ARTEN[was].einzeln + '_' + UI.dateiname(e.name) + '.json', { schemaVersion: Logik.SCHEMA, art: ARTEN[was].einzeln, ...e });
/* teile: Ergebnis von Logik.deuteImport. ersetzen leert die betroffenen Datenbanken vorher. */
function uebernimm(teile, ersetzen) {
  for (const was in ARTEN) if (teile[was]) schreib(was, Logik.fuegeEin(ersetzen ? [] : stand[was], teile[was], teile.ohneId));
}
const zaehle = (was, n) => n + ' ' + (n === 1 ? ARTEN[was].eins : ARTEN[was].mehr);
/* Einzelnen Gegenstand oder Char ablegen, bei gleichem Namen nachfragen */
function lege(was, e, fertig = () => {}) {
  const alt = stand[was].find(x => x.name.trim().toLowerCase() === e.name.trim().toLowerCase());
  const ablegen = () => { schreib(was, alt ? stand[was].map(x => (x === alt ? (alt.id ? { ...e, id: alt.id } : e) : x)) : [...stand[was], e]); UI.melde(e.name + ' liegt in der ' + ARTEN[was].lang + '.'); fertig(); };
  if (alt) UI.frage('Eintrag ersetzen?', '„' + alt.name + '“ gibt es in der ' + ARTEN[was].lang + ' schon. Mit den aktuellen Werten überschreiben?', ablegen, 'Überschreiben');
  else ablegen();
}
window.Daten = { ARTEN, lies, schreib, exportiere, exportiereEintrag, uebernimm, zaehle, lege };
})();
