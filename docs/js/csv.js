/* CSV für Char-, Waffen- und Rüstungs-DB. Trennzeichen ist das Semikolon, damit Excel und LibreOffice die Datei auf Deutsch direkt öffnen. */
(function () {
'use strict';
const L = typeof Logik !== 'undefined' ? Logik : require('./logik.js'), B = typeof Codebuch !== 'undefined' ? Codebuch : null;
/* Texte, die eine Tabellenkalkulation als Formel lesen würde, bekommen ein ' davor */
const schutz = t => (/^[=+@\t\r]/.test(t) || (t[0] === '-' && L.zahl(t) === null) || t[0] === "'" ? "'" + t : t);
const zelle = w => { const t = schutz(w === null || w === undefined ? '' : String(w)); return /[";\n\r]/.test(t) || t !== t.trim() ? '"' + t.replace(/"/g, '""') + '"' : t; };
const schreibe = zeilen => '\ufeff' + zeilen.map(z => z.map(zelle).join(';')).join('\r\n') + '\r\n';
function lies(t) {
  t = t.replace(/^\ufeff/, '');
  const kopf = t.split(/\r?\n/, 1)[0], tr = [';', '\t', ','].sort((a, b) => kopf.split(b).length - kopf.split(a).length)[0], aus = [[]];
  let z = '', quote = false;
  const ende = () => { aus[aus.length - 1].push(/^'[=+@\-\t\r']/.test(z) ? z.slice(1) : z); z = ''; };
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quote) { if (c === '"' && t[i + 1] === '"') { z += '"'; i++; } else if (c === '"') quote = false; else z += c; }
    else if (c === '"' && !z) quote = true;
    else if (c === tr) ende();
    else if (c === '\n') { ende(); aus.push([]); }
    else if (c !== '\r') z += c;
  }
  if (z || aus[aus.length - 1].length) ende(); else aus.pop();
  return aus.filter(r => r.some(x => x.trim()));
}
const schluessel = (karte, t) => { t = (t || '').trim().toLowerCase(); const e = Object.entries(karte).find(([k, w]) => k.toLowerCase() === t || w.toLowerCase() === t); return e ? e[0] : null; };
const kategorien = () => Object.fromEntries(L.WAFFENKATEGORIEN.map(k => [k, B ? B.waffenkategorien[k].lang : k])), slots = () => (B ? B.slots : Object.fromEntries(L.SLOTS.map(s => [s, s])));
const gruppen = () => (B ? B.gruppen : Object.fromEntries(L.GRUPPEN.map(g => [g, g])));
const ja = t => /^(ja|j|x|1|true|wahr|yes)$/i.test((t || '').trim()), teile = t => (t || '').split(',').map(x => x.trim()).filter(Boolean);
const CHARZAHLEN = [['TP', 'tp'], ['TP max', 'tpMax'], ['GP', 'gp'], ['GP max', 'gpMax'], ['Handeln', 'handeln'], ['RW', 'ruestungswert'], ['RM', 'ruestungsmalus']];
const LISTEN = [['Waffen (JSON)', 'waffen'], ['Rüstung (JSON)', 'ruestung'], ['Fertigkeiten (JSON)', 'faehigkeiten']];
const KOPF = {
  waffen: ['Name', 'Kategorie', 'Angriff', 'Schaden', 'Eigenschaften', 'Unikat', 'Anmerkung'],
  ruestung: ['Name', 'Slot', 'RW', 'Meisterhaft', 'Eigenschaften', 'Unikat', 'Anmerkung'],
  chars: ['Name', 'Gruppe', 'Kategorien', 'Token', 'Nummer', ...CHARZAHLEN.map(z => z[0]), 'Farbe', 'Notiz', ...LISTEN.map(z => z[0]), 'ID'],
};
const ZEILEN = {
  // eine Zeile je Angriff, Name und Kategorie stehen in jeder Zeile, damit Sortieren im Tabellenprogramm nichts zerreißt
  waffen: w => (w.angriffe.length ? w.angriffe : [{ name: '', schaden: '', eigenschaften: [] }]).map(a => [w.name, kategorien()[w.kategorie], a.name, a.schaden, a.eigenschaften.join(', '), w.unikat ? 'ja' : '', w.hinweis]),
  ruestung: t => [[t.name, slots()[t.slot], t.rw, t.meisterhaft ? 'ja' : '', t.eigenschaften.join(', '), t.unikat ? 'ja' : '', t.hinweis]],
  chars: c => [[c.name, gruppen()[c.gruppe], c.kategorien.join(', '), c.token && c.token.symbol, c.token && c.token.nummer, ...CHARZAHLEN.map(z => c[z[1]]), c.farbe, c.notiz, ...LISTEN.map(z => (c[z[1]].length ? JSON.stringify(c[z[1]]) : '')), c.id]],
};
const alsCsv = (was, eintraege) => schreibe([KOPF[was], ...eintraege.flatMap(ZEILEN[was])]);
/* Erkennt die Tabelle an ihrer Kopfzeile und liefert dasselbe wie Logik.deuteImport */
function ausCsv(t) {
  const [kopf = [], ...zeilen] = lies(t), k = kopf.map(x => x.trim().toLowerCase()), hat = x => k.includes(x.toLowerCase());
  const was = hat('Gruppe') ? 'chars' : hat('Slot') ? 'ruestung' : hat('Angriff') || hat('Schaden') ? 'waffen' : null;
  if (!hat('Name') || !was) throw new Error('Die CSV-Datei passt zu keiner Datenbank. Die erste Zeile muss die Spaltennamen enthalten, wie beim Export.');
  const objekte = zeilen.map((z, i) => Object.assign(n => (z[k.indexOf(n.toLowerCase())] || '').trim(), { nr: i + 2 }));
  const zahl = (o, n) => { const w = o(n); if (w && L.zahl(w) === null) throw new Error('Zeile ' + o.nr + ': „' + w + '“ in Spalte ' + n + ' ist keine Zahl.'); return w; };
  const wahl = (o, n, karte) => { const w = o(n), s = schluessel(karte, w); if (w && !s) throw new Error('Zeile ' + o.nr + ': „' + w + '“ in Spalte ' + n + ' ist unbekannt.'); return s; };
  if (was === 'waffen') {
    const aus = [];
    for (const o of objekte) {
      let w = o('Name') ? aus.find(x => x.name.toLowerCase() === o('Name').toLowerCase()) : aus[aus.length - 1];
      if (!w) { if (!o('Name')) continue; aus.push(w = { name: o('Name'), kategorie: null, unikat: false, hinweis: '', angriffe: [] }); }
      w.kategorie = w.kategorie || wahl(o, 'Kategorie', kategorien()); w.hinweis = w.hinweis || o('Anmerkung'); w.unikat = w.unikat || ja(o('Unikat'));
      w.angriffe.push({ name: o('Angriff'), schaden: o('Schaden'), eigenschaften: teile(o('Eigenschaften')) });
    }
    return L.deuteImport({ art: 'waffen-db', waffen: aus });
  }
  const mitName = objekte.filter(o => o('Name'));
  if (was === 'ruestung') return L.deuteImport({ art: 'ruestung-db', ruestung: mitName.map(o => ({ name: o('Name'), slot: wahl(o, 'Slot', slots()), rw: zahl(o, 'RW'), meisterhaft: ja(o('Meisterhaft')), eigenschaften: teile(o('Eigenschaften')), unikat: ja(o('Unikat')), hinweis: o('Anmerkung') })) });
  return L.deuteImport({ schemaVersion: L.SCHEMA, art: 'char-db', chars: mitName.map(o => {
    const c = { id: o('ID'), name: o('Name'), gruppe: wahl(o, 'Gruppe', gruppen()), kategorien: teile(o('Kategorien')), token: o('Token') ? { symbol: o('Token'), nummer: o('Nummer') } : null, farbe: o('Farbe'), notiz: o('Notiz') };
    for (const [n, f] of CHARZAHLEN) c[f] = zahl(o, n);
    for (const [n, f] of LISTEN) { try { c[f] = o(n) ? JSON.parse(o(n)) : []; } catch { throw new Error('Zeile ' + o.nr + ': Die Spalte ' + n + ' enthält kein gültiges JSON.'); } }
    return c;
  }) });
}
const api = { alsCsv, ausCsv };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else window.Csv = api;
})();
