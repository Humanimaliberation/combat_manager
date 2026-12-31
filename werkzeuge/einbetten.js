// Bettet kurzregeln.md und docs/data/*.json in docs/js/ ein, damit die Seite auch per Doppelklick ohne Server läuft.
// Nach jeder Änderung daran aufrufen: node werkzeuge/einbetten.js
const fs = require('fs'), path = require('path'), w = path.join(__dirname, '..');
const lies = p => fs.readFileSync(path.join(w, p), 'utf8'), json = n => JSON.parse(lies('docs/data/' + n));
const schreib = (datei, quelle, name, wert) => fs.writeFileSync(path.join(w, 'docs/js', datei), '/* Automatisch erzeugt aus ' + quelle + ', nicht von Hand ändern. */\nwindow.' + name + ' = ' + JSON.stringify(wert) + ';\n');
schreib('kurzregeln.js', 'kurzregeln.md', 'KURZREGELN', lies('kurzregeln.md'));
schreib('vorgaben.js', 'docs/data/', 'VORGABEN', { chars: json('char-db.json'), waffen: json('waffen-db.json'), ruestung: json('ruestung-db.json'), beispiel: json('sessions/beispiel.json') });
