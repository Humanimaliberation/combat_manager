// Erzeugt docs/js/kurzregeln.js aus kurzregeln.md. Aufruf: node werkzeuge/kurzregeln-einbetten.js
const fs = require('fs'), path = require('path'), w = path.join(__dirname, '..');
const md = fs.readFileSync(path.join(w, 'kurzregeln.md'), 'utf8');
fs.writeFileSync(path.join(w, 'docs/js/kurzregeln.js'), '/* Automatisch erzeugt aus kurzregeln.md, nicht von Hand ändern. */\nwindow.KURZREGELN = ' + JSON.stringify(md) + ';\n');
