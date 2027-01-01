// Bettet kurzregeln.md und docs/data/*.json in docs/js/ ein, damit die Seite auch per Doppelklick ohne Server läuft.
// Nach jeder Änderung daran aufrufen: node werkzeuge/einbetten.js
const fs = require('fs'), path = require('path'), w = path.join(__dirname, '..');
const lies = p => fs.readFileSync(path.join(w, p), 'utf8'), json = n => JSON.parse(lies('docs/data/' + n));
// gesamt-db.json fasst die drei Datenbanken zusammen und wird hier erzeugt
fs.writeFileSync(path.join(w, 'docs/data/gesamt-db.json'), JSON.stringify({ schemaVersion: json('char-db.json').schemaVersion, art: 'gesamt-db', 'char-db': json('char-db.json'), 'waffen-db': json('waffen-db.json'), 'ruestung-db': json('ruestung-db.json') }, null, 2) + '\n');
const schreib = (datei, quelle, name, wert) => fs.writeFileSync(path.join(w, 'docs/js', datei), '/* Automatisch erzeugt aus ' + quelle + ', nicht von Hand ändern. */\nwindow.' + name + ' = ' + JSON.stringify(wert) + ';\n');
schreib('kurzregeln.js', 'kurzregeln.md', 'KURZREGELN', lies('kurzregeln.md'));
schreib('vorgaben.js', 'docs/data/', 'VORGABEN', { gesamt: json('gesamt-db.json'), beispiel: json('sessions/beispiel.json') });
