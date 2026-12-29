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
test('Bewusstlose werden übersprungen, Ereignisse nur in ihrer Runde aufgerufen', () => {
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
  assert.equal(L.zustandTp({ tp: 0, tpMax: 125 }), 'bewusstlos');
  assert.equal(L.zustandTp({ tp: -9, tpMax: 125 }), 'bewusstlos');
  assert.equal(L.zustandTp({ tp: -10, tpMax: 125 }), 'tot');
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
  assert.deepEqual(['3', '3R', '10 min', '1 h', '', 'bald'].map(L.parseDauer), [3, 3, 100, 600, null, undefined]);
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
test('Leer ist nicht null', () => { assert.equal(L.normChar({ ruestungsbonus: '' }).ruestungsbonus, null); assert.equal(L.normChar({ ruestungsbonus: 0 }).ruestungsbonus, 0); });
test('Unscharfe Suche', () => { assert.ok(L.passt('wchmn', 'Wachmann')); assert.ok(!L.passt('dieb', 'Wachmann')); });
test('Beispiel-Datenbank ist gültig, eingebettete Kurzregeln sind aktuell', () => {
  const fs = require('fs'), p = require('path'), w = p.join(__dirname, '..');
  assert.equal(L.normDb(JSON.parse(fs.readFileSync(p.join(w, 'beispiele/db_beispiel.json'), 'utf8'))).chars.length, 4);
  assert.ok(fs.readFileSync(p.join(w, 'docs/js/kurzregeln.js'), 'utf8').includes(JSON.stringify(fs.readFileSync(p.join(w, 'kurzregeln.md'), 'utf8'))), 'node werkzeuge/kurzregeln-einbetten.js ausführen');
});
