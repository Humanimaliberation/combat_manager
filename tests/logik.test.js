const test = require('node:test'), assert = require('node:assert');
const L = require('../docs/js/logik.js');

function kampf() {
  const k = L.neuerKampf();
  const [w] = L.inKampf(k, { name: 'Wachmann', tpMax: 125, gruppe: 'verbuendet' }, 1, 12);
  const [m] = L.inKampf(k, { name: 'Marta', tpMax: 100, gruppe: 'sc' }, 1, 10);
  const [s] = L.inKampf(k, { name: 'Schattenmagier', tpMax: 80, notiz: 'GEHEIMNOTIZ' }, 1, 8);
  return { k, w, m, s };
}
const sicht = k => JSON.stringify(L.spielerSicht(k));

test('Züge laufen nach Ini und beginnen die Runde automatisch', () => {
  const { k, w, m, s } = kampf(), folge = [];
  for (let i = 0; i < 4; i++) { L.zugVor(k); folge.push([k.runde, k.amZug]); }
  assert.deepEqual(folge, [[1, w.id], [1, m.id], [1, s.id], [2, w.id]]);
  L.zugZurueck(k); assert.deepEqual([k.runde, k.amZug], [1, s.id]);
});
test('Tote werden übersprungen, Ereignisse nur in ihrer Runde aufgerufen', () => {
  const { k, w, m, s } = kampf();
  m.tp = 0;
  k.kaempfer.push(L.normKaempfer({ name: 'Decke stürzt ein', art: 'ereignis', ini: 11, nurRunde: 2 }));
  const namen = [];
  for (let i = 0; i < 5; i++) { L.zugVor(k); namen.push(L.finde(k, k.amZug).name); }
  assert.deepEqual(namen, ['Wachmann', 'Schattenmagier', 'Wachmann', 'Decke stürzt ein', 'Schattenmagier']);
});
test('Alle ausgeschaltet: kein Endlosdurchlauf', () => {
  const { k } = kampf(); k.kaempfer.forEach(c => (c.tp = 0)); L.zugVor(k); L.zugZurueck(k); assert.equal(k.amZug, null);
});
test('TP-Skala zählt verlorene TP', () => {
  assert.equal(L.zustandTp({ tp: 76, tpMax: 125 }), 'leicht verletzt');
  assert.equal(L.zustandTp({ tp: 1, tpMax: 125 }), 'dem Tode nahe');
  assert.equal(L.zustandTp({ tp: 0, tpMax: 125 }), 'tot');
  assert.equal(L.zustandTp({ tp: null, tpMax: 125 }), null);
});
test('Effektdauer: Marta wirkt in R1 Hast (3 R), Ende zu Beginn ihres Zugs in R4', () => {
  const { k, w, m, s } = kampf();
  k.amZug = m.id; L.aktion(k, { wer: m.id, ziele: [m.id], effekt: { name: 'Hast', dauer: 3 } });
  const e = k.effekte[0], an = (r, id) => { k.runde = r; k.amZug = id; return L.effektStatus(k, e).aktiv; };
  assert.equal(an(3, s.id), true); assert.equal(an(4, w.id), true); assert.equal(an(4, m.id), false); assert.equal(an(4, s.id), false);
  assert.equal(an(2, m.id), true, 'Zurückspringen macht den Effekt wieder aktiv');
});
test('Dauer und TP-Eingaben', () => {
  assert.deepEqual(['3', '3R', '10 min', '1 h', '', 'bald'].map(L.parseDauer), [3, 3, 200, 1200, null, undefined]);
  assert.deepEqual([L.rechne(100, '-16', 125), L.rechne(100, '+50', 125), L.rechne(100, '76', 125), L.rechne(5, '=-5', 125), L.rechne(5, '', 125), L.rechne(5, 'x', 125)], [84, 125, 76, -5, null, 5]);
});
test('Unsichtbare Chars, Werte und Notizen verlassen die SL-Ansicht nicht', () => {
  const { k, w, m, s } = kampf();
  s.sichtbarkeit = 'unsichtbar'; k.amZug = s.id;
  L.aktion(k, { wer: s.id, ziele: [s.id], effekt: { name: 'Magierrüstung', dauer: 10 } });
  L.aktion(k, { wer: w.id, was: 'greift an', ziele: [s.id] });
  const v = L.spielerSicht(k), t = sicht(k);
  for (const x of ['Schattenmagier', s.id, 'Magierrüstung', 'GEHEIMNOTIZ', '125', 'tpMax']) assert.ok(!t.includes(x), x);
  assert.equal(v.amZug, m.id, 'letzter sichtbarer Char bleibt markiert');
  assert.equal(v.log.length, 1);
});
test('Anonym zeigt nur ??? und Ini, Aufdecken nennt den Namen auch im alten Log', () => {
  const { k, s } = kampf();
  s.sichtbarkeit = 'anonym';
  L.aktion(k, { wer: s.id, was: 'Der Schattenmagier lacht', ergebnis: 'Schattenmagiers Stab leuchtet' });
  assert.ok(!sicht(k).includes('Schattenmagier')); assert.equal(L.spielerSicht(k).kaempfer[2].gruppe, null);
  s.sichtbarkeit = 'sichtbar';
  assert.equal(L.spielerSicht(k).log[0].text, 'Schattenmagier: Der Schattenmagier lacht (Schattenmagiers Stab leuchtet)');
});
test('Geheimes bleibt beim Aufdecken des Chars geheim, bis das Auge geöffnet wird', () => {
  const { k, s } = kampf();
  s.sichtbarkeit = 'unsichtbar';
  L.aktion(k, { wer: s.id, ziele: [s.id], effekt: { name: 'Magierrüstung', dauer: 10 } });
  s.sichtbarkeit = 'sichtbar';
  assert.ok(!sicht(k).includes('Magierrüstung'));
  L.setzeGeheim(k, k.log[0].id, false);
  const v = L.spielerSicht(k);
  assert.equal(v.log.length, 1); assert.equal(v.kaempfer[2].effekte[0].name, 'Magierrüstung');
});
test('Schaden, Nachtrag und Lognummern', () => {
  const { k, w, m } = kampf();
  k.runde = 3;
  L.aktion(k, { wer: w.id, was: 'Kurzbogen', ziele: [m.id], wert: 16, wertArt: 'tp-', fuerRunde: 2 });
  assert.equal(m.tp, 84);
  assert.equal(L.logKopf(k.log[0], L.logNummern(k)[k.log[0].id]) + ' ' + L.logText(k, k.log[0]), 'R3-01(Nachtrag R2, 12.0) Wachmann: Kurzbogen → Marta (16 Schaden)');
  for (let i = 0; i < 100; i++) L.aktion(k, { wer: w.id, was: 'x' });
  assert.equal(L.logNummern(k)[k.log[0].id], '001');
});
test('Entfernen lässt das Log lesbar und verrät Unsichtbare nicht', () => {
  const { k, w, s } = kampf();
  s.sichtbarkeit = 'unsichtbar';
  L.aktion(k, { wer: s.id, was: 'zischt', geheim: false }); L.entferne(k, s.id);
  assert.equal(L.logText(k, k.log[0]), 'Schattenmagier: zischt');
  assert.ok(!sicht(k).includes('Schattenmagier'));
});
test('Mehrere Kopien einer Vorlage sind unabhängig', () => {
  const k = L.neuerKampf(), v = { name: 'Wolf', tpMax: 40, waffen: [{ name: 'Biss' }] };
  const [a, b] = L.inKampf(k, v, 2); a.tp = 1; a.waffen[0].name = 'x';
  assert.deepEqual([a.name, b.name, b.tp, b.waffen[0].name], ['Wolf 1', 'Wolf 2', 40, 'Biss']);
});
test('Speichern und Laden ergibt denselben Kampf, Falsches wird abgelehnt', () => {
  const { k, w } = kampf(); k.amZug = w.id; L.aktion(k, { wer: w.id, was: 'wartet' });
  assert.deepEqual(L.normKampf(JSON.parse(JSON.stringify(k))), k);
  assert.throws(() => L.normKampf({ chars: [] })); assert.throws(() => L.normKampf({ kaempfer: [], schemaVersion: 99 })); assert.throws(() => L.normDb({ kaempfer: [] }));
});
test('Rüstungsfelder normalisieren Legacy-Schlüssel und erhalten 0', () => {
  const legacy = L.normChar({ ruestungsbonus: 15, ruestung: [{ name: 'Helm', rb: 5 }] });
  assert.equal(legacy.ruestungswert, 15); assert.equal(legacy.ruestung[0].rw, 5);
  assert.equal('ruestungsbonus' in legacy, false); assert.equal('rb' in legacy.ruestung[0], false);
  const kanonisch = L.normChar({ ruestungswert: 0, ruestungsbonus: 15, ruestung: [{ rw: 0, rb: 5 }] });
  assert.equal(kanonisch.ruestungswert, 0); assert.equal(kanonisch.ruestung[0].rw, 0);
  assert.equal(L.normChar({ ruestungswert: '' }).ruestungswert, null);
});
test('Unscharfe Suche', () => { assert.ok(L.passt('wchmn', 'Wachmann')); assert.ok(!L.passt('dieb', 'Wachmann')); });
test('Beispiel-Datenbank ist gültig, eingebettete Kurzregeln sind aktuell', () => {
  const fs = require('fs'), p = require('path'), w = p.join(__dirname, '..');
  assert.equal(L.normDb(JSON.parse(fs.readFileSync(p.join(w, 'docs/data/char-db.json'), 'utf8'))).chars.length, 13);
  assert.ok(fs.readFileSync(p.join(w, 'docs/js/kurzregeln.js'), 'utf8').includes(JSON.stringify(fs.readFileSync(p.join(w, 'kurzregeln.md'), 'utf8'))), 'node werkzeuge/einbetten.js ausführen');
});

/* So arbeitet die SL-Ansicht: Lage merken, ändern, automatisch protokollieren */
const mit = (k, tat, o) => { const v = L.lage(k), r = tat(k); L.protokolliere(v, k, o); return r; };
const texte = (k, spieler) => k.log.map(l => L.logText(k, l, spieler));

test('Automatisches Log: Beitritt, TP, Ausfall. Spieler:innen sehen nur die Differenz', () => {
  const { k, w } = kampf();
  mit(k, () => (w.tp = 76)); mit(k, () => (w.tp = 0)); mit(k, () => (w.tp = 10)); mit(k, () => L.inKampf(k, { name: 'Wolf', tpMax: 40 }, 1, 5));
  assert.deepEqual(texte(k), ['Wachmann: TP 125 → 76 (-49)', 'Wachmann: TP 76 → 0 (-76)', 'Wachmann ist tot', 'Wachmann: TP 0 → 10 (+10)', 'Wachmann ist wieder kampffähig', 'Wolf betritt den Kampf']);
  assert.equal(L.spielerSicht(k).log[0].text, 'Wachmann: -49 TP');
  w.zeige.zustand = false; assert.deepEqual(L.spielerSicht(k).log.map(l => l.text), ['Wolf betritt den Kampf']);
});
test('Schaden aus einer Aktion wird nicht doppelt protokolliert, der Ausfall schon', () => {
  const { k, w, m } = kampf();
  mit(k, () => L.aktion(k, { wer: m.id, was: 'Schwert', ziele: [w.id], wert: 125, wertArt: 'tp-' }), { ohnePunkte: true });
  assert.deepEqual(texte(k), ['Marta: Schwert → Wachmann (125 Schaden)', 'Wachmann ist tot']);
});
test('Effektende wird einmal geloggt und verschwindet beim Zurückspringen', () => {
  const { k, w, m } = kampf();
  k.amZug = m.id; mit(k, () => L.aktion(k, { wer: m.id, ziele: [m.id], effekt: { name: 'Hast', dauer: 1 } }));
  mit(k, () => L.zugVor(k)); mit(k, () => L.zugVor(k)); assert.equal(k.log.length, 1);
  mit(k, () => L.zugVor(k)); assert.equal(texte(k)[1], 'Hast endet → Marta'); assert.equal(k.log.length, 2);
  mit(k, () => L.zugZurueck(k)); assert.equal(k.log.length, 1);
  mit(k, () => L.zugVor(k)); mit(k, () => L.zugVor(k)); assert.equal(k.log.length, 2);
  assert.equal(w.name, 'Wachmann');
});
test('Geheimer Effekt: auch sein Ende bleibt geheim und wird gemeinsam aufgedeckt', () => {
  const { k, m, s } = kampf();
  s.sichtbarkeit = 'unsichtbar'; k.amZug = m.id;
  mit(k, () => L.aktion(k, { wer: s.id, ziele: [m.id], effekt: { name: 'Fluch', dauer: 1 } })); mit(k, () => (k.runde = 3));
  assert.equal(k.log.length, 2); assert.ok(!sicht(k).includes('Fluch'));
  L.setzeGeheim(k, k.effekte[0].id, false); assert.equal(L.spielerSicht(k).log.length, 2);
});
test('Rüstungsteile: Malus je Teil, Summe erst am Ende gerundet, Grundwert kommt dazu', () => {
  const c = L.normChar({ ruestungswert: 99, ruestung: [{ name: 'Helm', rw: 5 }, { name: 'Harnisch', rw: 5 }, { name: 'Schienen', rw: '5' }, { name: 'Schild', rw: 6, meisterhaft: true }, { name: 'Umhang' }] });
  assert.deepEqual(L.ruestungSumme(c), { rw: 21, rm: 6 }); assert.equal(c.ruestungswert, 99);
  const g = L.gesamtRuestung(c); assert.deepEqual([g.rw, g.rm], [120, 6]);
  assert.equal(L.ruestungSumme(L.normChar({ ruestung: [{ name: 'Umhang' }] })), null);
});
test('Gegner zeigen Waffen und Rüstung ohne Zahlen, Fertigkeiten nicht', () => {
  const k = L.neuerKampf(), v = { waffen: [{ name: 'Axt', wert: 61, schaden: '5W10' }], ruestung: [{ name: 'Helm', rw: 17 }], faehigkeiten: [{ name: 'Lauern', wert: 62 }] };
  L.inKampf(k, { ...v, name: 'Ork' }, 1, 5); L.inKampf(k, { ...v, name: 'Freund', gruppe: 'verbuendet' }, 1, 4);
  const [o, f] = L.spielerSicht(k).kaempfer;
  assert.deepEqual(o.stats, { werte: null, waffen: [{ name: 'Axt', kategorie: null }], ruestung: [{ name: 'Helm', slot: null }], faehigkeiten: [] });
  assert.deepEqual(o.ausruestung, { waffen: [], klasse: 'mittel' }); assert.equal(f.stats.werte.sw, null);
  assert.equal(f.stats.faehigkeiten[0].wert, 62); assert.equal(f.stats.ruestung[0].rw, 17);
});
test('Dateien aus Version 1 lassen sich laden und verraten keine Gegnerwaffen', () => {
  const k = L.normKampf({ schemaVersion: 1, kaempfer: [{ name: 'Ork', gruppe: 'gegner', zeigeStats: false, waffen: [{ name: 'Axt' }] }, { name: 'M', gruppe: 'sc', zeigeStats: true }] });
  assert.equal(L.spielerSicht(k).kaempfer[0].stats, undefined); assert.ok(L.spielerSicht(k).kaempfer[1].stats);
});
test('Spieler:innen dürfen nur für den angezeigten SC oder Verbündeten eintragen', () => {
  const { k, w, m, s } = kampf(), ein = (o, wer = m.id) => L.spielerAktion(k, { wer, was: 'Schwert', ziele: [w.id], ...o }, 'Anna');
  assert.equal(ein().ok, false, 'niemand dran');
  k.amZug = m.id;
  assert.equal(ein({}, w.id).ok, false); assert.equal(ein({ wert: '-5' }).ok, false); assert.equal(ein({ wert: 'viel' }).ok, false); assert.equal(ein({ dauer: 'bald' }).ok, false); assert.equal(k.log.length, 0);
  assert.equal(ein({ wert: '20', wertArt: 'tp-' }).ok, true); assert.equal(w.tp, 105); assert.equal(k.log[0].von, 'Anna');
  s.sichtbarkeit = 'unsichtbar'; k.amZug = s.id;
  assert.equal(L.spielerSicht(k).darf, true, 'geheimer Zug fällt nicht auf');
  assert.equal(ein({ was: 'sucht Schattenmagier {' + s.id + '}', ziele: [s.id] }).ok, true); assert.deepEqual(k.log[1].ziele, []);
  assert.equal(L.spielerSicht(k).log[1].text, 'Marta: sucht Schattenmagier ' + s.id, 'Raten eines Namens wird nicht bestätigt');
  s.sichtbarkeit = 'sichtbar'; assert.equal(L.spielerSicht(k).darf, false, 'Gegner dran');
  k.amZug = m.id; k.spielerEintraege = false; assert.equal(ein().ok, false);
});
test('Schutzwert: immer RW + Handeln, bei Kampf- oder Handlungsunfähigkeit nur RW', () => {
  const c = o => L.normKaempfer({ handeln: 40, ruestung: [{ rw: 21 }], tp: 50, gp: 50, ...o });
  assert.equal(L.schutzwert(c()), 61); assert.equal(L.schutzwert(c({ handeln: 50 })), 65); assert.equal(L.schutzwert(c({ gp: 0 })), 21); assert.equal(L.schutzwert(c({ handlungsunfaehig: true })), 21);
  assert.equal(L.schutzwert(c({ ruestung: [] })), null); assert.equal(L.schutzwert(c({ handeln: null })), null);
});
test('Rüstungsklassen', () => {
  assert.deepEqual([null, 0, 1, 10, 11, 20, 21].map(rw => L.ruestungsklasse(L.normChar({ ruestungswert: rw }))), [null, null, 'leicht', 'leicht', 'mittel', 'mittel', 'schwer']);
});
test('Würfelangaben', () => {
  for (let i = 0; i < 300; i++) {
    const a = L.wuerfelwert('5W10+3'), b = L.wuerfelwert('2w6 x2'), c = L.rechne(100, '-1W6', 100);
    assert.ok(a.wert >= 8 && a.wert <= 53 && a.wurf === '5W10+3'); assert.ok(b.wert >= 4 && b.wert <= 24 && b.wert % 2 === 0); assert.ok(c >= 94 && c <= 99);
  }
  assert.deepEqual(L.wuerfelwert('16'), { wert: 16, wurf: '' }); for (const x of ['', 'viel', '0W6', '5W1', '999W10', '5W10x0']) assert.equal(L.wuerfelwert(x), null, x);
  const { k, w, m } = kampf(); L.aktion(k, { wer: m.id, was: 'Schwert', ziele: [w.id], wert: '5W10', wertArt: 'tp-' });
  assert.match(L.logText(k, k.log[0]), new RegExp('\\(5W10 = ' + (125 - w.tp) + ' Schaden\\)'));
});
test('Waffen: alte Dateien und mehrere Angriffe', () => {
  assert.deepEqual(L.normWaffe({ name: 'Bogen', wert: '55', schaden: '5W10' }).angriffe, [{ name: '', wert: 55, schaden: '5W10', eigenschaften: [] }]);
  const w = L.normWaffe({ name: 'Wurfspeer', kategorie: 'hybrid', angriffe: [{ name: 'Stoß', wert: 50 }, { name: 'Wurf', wert: 40, schaden: '3W10' }, {}] });
  assert.equal(w.angriffe.length, 2); assert.equal(L.normWaffe({ kategorie: 'quatsch' }).kategorie, null);
  // Version 3: Eigenschaften der Waffe gelten danach für jeden Angriff
  assert.deepEqual(L.normWaffe({ name: 'Axt', eigenschaften: ['Flink 5'], angriffe: [{ name: 'Blatt' }, { name: 'Dorn', eigenschaften: ['Exakt'] }] }).angriffe.map(a => a.eigenschaften), [['Flink 5'], ['Flink 5', 'Exakt']]);
  assert.equal(L.normWaffe({ name: 'Keule', eigenschaften: ['Grob 5'], angriffe: [] }).angriffe[0].eigenschaften[0], 'Grob 5');
});
test('Token: aus altem Typ, Nummern beim Hinzufügen eindeutig', () => {
  assert.deepEqual(L.normChar({ typen: ['magie', 'boss'] }).token, { symbol: 'hornschaedel', nummer: null });
  assert.deepEqual(L.normChar({ gruppe: 'sc', token: { symbol: 'stern', nummer: 3 } }).token, { symbol: 'zauberstab', nummer: null });
  assert.deepEqual([1, 4, 9, 10, 14, 49, 99].map(L.roemisch), ['I', 'IV', 'IX', 'X', 'XIV', 'XLIX', 'XCIX']);
  const k = L.neuerKampf(), v = { name: 'Wolf', token: { symbol: 'wolf', nummer: 1 } };
  L.inKampf(k, v, 2, 5); L.inKampf(k, v, 1, 5); L.inKampf(k, { name: 'Held', gruppe: 'sc' }, 1, 5);
  assert.deepEqual(k.kaempfer.map(c => c.token && c.token.nummer), [1, 2, 3, null]);
});
test('Ereignis löst seinen Effekt einmal je Runde aus', () => {
  const { k, w } = kampf();
  k.kaempfer.push(L.normKaempfer({ name: 'Nebel', art: 'ereignis', ini: 11, nurRunde: 1, sichtbarkeit: 'unsichtbar', effekt: { name: 'Sicht -20', dauer: 2, flaeche: true } }));
  L.zugVor(k); assert.equal(k.effekte.length, 0); L.zugVor(k); assert.equal(k.effekte.length, 1); assert.equal(k.effekte[0].geheim, true);
  L.zugZurueck(k); L.zugVor(k); assert.equal(k.effekte.length, 1); assert.equal(w.id, L.ordnung(k)[0].id);
});
test('Vorgaben in docs/data sind gültig und passen zur eingebetteten Fassung', () => {
  const fs = require('fs'), p = require('path'), d = p.join(__dirname, '../docs'), lies = n => JSON.parse(fs.readFileSync(p.join(d, 'data', n), 'utf8'));
  const waffen = L.normAusruestungDb(lies('waffen-db.json'), 'waffen-db').waffen, ruestung = L.normAusruestungDb(lies('ruestung-db.json'), 'ruestung-db').ruestung;
  assert.ok(waffen.every(w => w.kategorie && w.angriffe.length)); assert.ok(ruestung.every(t => t.slot)); L.normKampf(lies('sessions/beispiel.json'));
  const md = fs.readFileSync(p.join(d, '../kurzregeln.md'), 'utf8');
  const cb = { KURZREGELN: md };
  let C; new Function('window', 'merke', fs.readFileSync(p.join(d, 'js/codebuch.js'), 'utf8').replace('window.Codebuch =', 'const Codebuch =') + ';merke(Codebuch)')(cb, c => { C = c; });
  assert.deepEqual(Object.keys(C.eigenschaften), ['Flink', 'Grob', 'Exakt', 'Rüstungsbrechend', 'Nachsetzen', 'Taumeln', 'Umlenken', 'Abfangen', 'Stoßen']);
  assert.deepEqual(C.eigenschaft('Flink 10'), { name: 'Flink', wert: '10', text: '+10 auf den AW.' }); assert.equal(C.eigenschaft('Exakt').wert, ''); assert.equal(C.eigenschaft('Eigenes 5').text, null);
  for (const e of [...waffen.flatMap(w => w.angriffe), ...ruestung].flatMap(x => x.eigenschaften)) assert.ok(C.eigenschaft(e).text, 'Eigenschaft fehlt in kurzregeln.md: ' + e);
  const g = {}; new Function('window', fs.readFileSync(p.join(d, 'js/vorgaben.js'), 'utf8'))(g);
  const gesamt = lies('gesamt-db.json');
  for (const n of ['char-db', 'waffen-db', 'ruestung-db']) assert.deepEqual(gesamt[n], lies(n + '.json'), 'node werkzeuge/einbetten.js ausführen');
  const z = {}; new Function('window', fs.readFileSync(p.join(d, 'js/zeichnungen.js'), 'utf8'))(z);
  assert.deepEqual(Object.keys(z.Zeichnungen.TOKEN), L.TOKEN); assert.deepEqual(Object.keys(C.token), L.TOKEN);
  assert.deepEqual(Object.keys(z.Zeichnungen.WAFFEN), L.WAFFENKATEGORIEN); assert.deepEqual(Object.keys(C.waffenkategorien), L.WAFFENKATEGORIEN);
  assert.deepEqual(g.VORGABEN, { gesamt, beispiel: lies('sessions/beispiel.json') }, 'node werkzeuge/einbetten.js ausführen');
});
test('Alte Dateien: Gesamtwert, der den Teilen entspricht, zählt nicht doppelt', () => {
  const alt = { name: 'A', ruestungsbonus: 10, ruestungsmalus: 3, ruestung: [{ name: 'Helm', rb: 10 }] };
  assert.equal(L.gesamtRuestung(L.normDb({ schemaVersion: 2, chars: [alt] }).chars[0]).rw, 10);
  assert.equal(L.gesamtRuestung(L.normKampf({ schemaVersion: 2, kaempfer: [alt] }).kaempfer[0]).rw, 10);
  assert.equal(L.gesamtRuestung(L.normDb({ schemaVersion: 3, chars: [alt] }).chars[0]).rw, 20);
});
test('Zustand nach übrigen TP und GP', () => {
  const tp = n => L.zustandTp({ tp: n, tpMax: 100 }), gp = n => L.zustandGp({ gp: n, gpMax: 100 });
  assert.deepEqual([100, 90, 89, 60, 59, 40, 39, 10, 9, 1, 0].map(tp), ['unversehrt', 'unversehrt', 'leicht verletzt', 'leicht verletzt', 'verletzt', 'verletzt', 'schwer verletzt', 'schwer verletzt', 'dem Tode nahe', 'dem Tode nahe', 'tot']);
  assert.deepEqual([90, 60, 40, 10, 9, 0].map(gp), [null, 'leicht entmutigt', 'entmutigt', 'schwer entmutigt', 'der Verzweiflung nahe', 'kampfunfähig']);
});
test('Import erkennt Gesamt-DB, einzelne Datenbanken und einzelne Einträge', () => {
  const g = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../docs/data/gesamt-db.json'), 'utf8')), t = L.deuteImport(g);
  assert.deepEqual([t.chars.length, t.waffen.length, t.ruestung.length], [13, 64, 88]);
  assert.deepEqual(L.deuteImport(g['waffen-db']), { waffen: t.waffen }); assert.deepEqual(L.deuteImport(g['ruestung-db']), { ruestung: t.ruestung }); assert.equal(L.deuteImport(g['char-db']).chars.length, 13);
  assert.equal(L.deuteImport({ art: 'waffe', ...t.waffen[0] }).waffen.length, 1); assert.equal(L.deuteImport({ art: 'ruestungsteil', ...t.ruestung[0] }).ruestung.length, 1);
  assert.equal(L.deuteImport({ name: 'Alt', waffen: [], ruestung: [] }).chars[0].name, 'Alt');
  for (const x of [null, 5, {}, { kaempfer: [] }, { art: 'gesamt-db', schemaVersion: 99 }]) assert.throws(() => L.deuteImport(x));
  const axt = { ...t.waffen[3], hinweis: 'neu' }; assert.equal(L.fuegeEin(t.waffen, [axt]).length, 64); assert.equal(L.fuegeEin(t.waffen, [axt])[3].hinweis, 'neu');
  const o = L.deuteImport([{ name: 'schütze', tpMax: 7 }]), c = L.fuegeEin(t.chars, o.chars, o.ohneId); assert.equal(c.length, 13); assert.equal(c[1].tpMax, 7); assert.equal(c[1].id, t.chars[1].id);
});
test('Beispielchar Finn Thorwald rechnet wie sein Charakterbogen', () => {
  const g = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../docs/data/char-db.json'), 'utf8')), f = L.normDb(g).chars.find(c => c.name === 'Finn Thorwald'), w = L.kampfwerte(f);
  assert.deepEqual([w.ruestungswert, w.ruestungsmalus, w.sw, w.handeln - w.ruestungsmalus, f.waffen[0].angriffe[0].wert], [22, 7, 45, 16, 95]);
});
test('CSV: Export und Import ergeben dieselben Daten', () => {
  const C = require('../docs/js/csv.js'), g = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../docs/data/gesamt-db.json'), 'utf8')), t = L.deuteImport(g);
  t.waffen.push(L.ohneAw({ name: '=SUMME(A1); "böse"', hinweis: '-x\nzweite Zeile', angriffe: [{ name: "'s", schaden: '5W10' }] })); t.chars[0].notiz = 'a;b\n"c"';
  for (const was of ['waffen', 'ruestung', 'chars']) assert.deepEqual(C.ausCsv(C.alsCsv(was, t[was]))[was], t[was], was);
  assert.ok(C.alsCsv('waffen', t.waffen).includes("'=SUMME"), 'keine Formel im Tabellenprogramm');
  const w = C.ausCsv('Name,Kategorie,Angriff,AW,Schaden,Eigenschaften\nAxt,hybrid,Blatt,50,5W10,"Flink 5, Exakt"\n,,Dorn,,4W10,\n').waffen;
  // AW gehört zum Char: alte Dateien mit AW bleiben lesbar, der Wert entfällt
  assert.deepEqual(w[0].angriffe, [{ name: 'Blatt', schaden: '5W10', eigenschaften: ['Flink 5', 'Exakt'] }, { name: 'Dorn', schaden: '4W10', eigenschaften: [] }]);
  assert.ok(!C.alsCsv('waffen', t.waffen).includes('AW')); assert.ok(!JSON.stringify(g['waffen-db']).includes('"wert"'));
  assert.throws(() => C.ausCsv('Foo;Bar\n1;2')); assert.throws(() => C.ausCsv('Name;Slot;RW\nHelm;kopf;viel'), /Zeile 2/); assert.throws(() => C.ausCsv('Name;Slot\nHelm;Nase'), /unbekannt/);
});
test('Import einzeln entscheiden: behalten, ersetzen, beide, identische auslassen', () => {
  const alt = L.normDb({ schemaVersion: 4, chars: [{ id: 'a', name: 'Ork', tpMax: 10 }, { id: 'b', name: 'Elf', tpMax: 20 }, { id: 'c', name: 'Zwerg' }] }).chars;
  const d = L.deuteImport({ schemaVersion: 4, chars: [{ id: 'a', name: 'Ork', tpMax: 99 }, { name: 'elf', tpMax: 5 }, { id: 'z', name: 'Zwerg' }, { id: 'n', name: 'Neu' }] }), v = L.vergleiche(alt, d.chars, d.ohneId);
  assert.deepEqual(v.map(x => [x.i, x.gleich]), [[0, false], [1, false], [2, true], [-1, false]]);
  const erg = w => L.entscheide(alt, v, w).map(c => [c.name, c.tpMax]);
  assert.deepEqual(erg(['alt', 'neu']), [['Ork', 10], ['elf', 5], ['Zwerg', null], ['Neu', null]]);
  const beide = L.entscheide(alt, v, ['beide', 'alt']); assert.deepEqual(beide.map(c => c.name), ['Ork', 'Elf', 'Zwerg', 'Ork (Import)', 'Neu']);
  assert.equal(new Set(beide.map(c => c.id)).size, 5); assert.equal(L.entscheide(alt, v, ['alt', 'neu'])[1].id, 'b'); assert.equal(alt[0].tpMax, 10);
});
test('Unikate: Kennzeichnung übersteht Normalisierung, Datenbank und CSV', () => {
  const C = require('../docs/js/csv.js');
  assert.equal(L.normWaffe({ name: 'A' }).unikat, false); assert.equal(L.ohneAw({ name: 'A', unikat: true }).unikat, true); assert.equal(L.normRuestung({ name: 'B', unikat: 1 }).unikat, true);
  for (const [was, e] of [['waffen', L.ohneAw({ name: 'A', unikat: true, angriffe: [{ schaden: '1W10' }, { name: 'Dorn', schaden: '2W10' }] })], ['ruestung', L.normRuestung({ name: 'B', slot: 'kopf', rw: 2, unikat: true })]]) assert.deepEqual(C.ausCsv(C.alsCsv(was, [e]))[was], [e]);
});
test('Initiative ohne Rüstungsmalus, Flächenschaden einmal gewürfelt', () => {
  const k = L.normKampf({ kaempfer: [] }), [a, b] = L.inKampf(k, L.normChar({ name: 'Ritter', handeln: 30, tpMax: 100, ruestung: [{ name: 'Platte', rw: 30 }] }), 2);
  for (const c of [a, b]) { assert.ok(c.ini >= 31 && c.ini < 41, String(c.ini)); c.tp = 100; }
  L.aktion(k, { was: 'Feuer', ziele: [a.id, b.id], flaeche: true, wert: '5W10', wertArt: 'tp-' });
  const [x, y] = k.kaempfer; assert.ok(x.tp < 100); assert.equal(x.tp, y.tp);
});
