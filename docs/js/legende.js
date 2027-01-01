/* Legende: vollständig im Fenster, als Kurzlegende im Randfeld nur mit dem, was gerade vorkommt. Beide nutzen dieselben Texte. */
(function () {
'use strict';
const { h, knopf } = UI;
const punkt = (z, t) => h('li', {}, h('span', { class: 'symbol' }, z), h('span', {}, t));
/* an: { waffen, klassen, tokens, gruppen, zeilen } als Sets. Ohne an wird alles gezeigt. */
const ZEILEN = { dran: ['▮', 'gefüllt: ist dran'], ausfall: [null, 'durchgestrichen: tot oder kampfunfähig'], tot: ['▯', 'durchsichtig: tot'], verborgen: ['┇', 'Farbstreifen gestrichelt: für Spieler:innen verborgen (??? oder unsichtbar)'], ereignis: ['⏱', 'Ereignis'] };
function abschnitte(an, sl) {
  const nur = (menge, alle) => alle.filter(x => !an || an[menge].has(x)), teil = (titel, punkte) => punkte.length > 0 && h('section', {}, h('h4', {}, titel), h('ul', {}, punkte));
  return [
    teil('Waffen', nur('waffen', Logik.WAFFENKATEGORIEN).map(k => punkt(UI.zeichen(k), Codebuch.waffenkategorien[k].lang))),
    teil('Rüstung', nur('klassen', Object.keys(Codebuch.ruestungsklassen)).map(k => punkt(UI.schild(k), k + ': ' + Codebuch.ruestungsklassen[k]))),
    ...[['Gegner-Tokens', true], ['Charakter-Tokens', false]].map(([titel, g]) => teil(titel, nur('tokens', Logik.TOKEN).filter(t => Logik.GEGNERTOKEN.includes(t) === g).map(t => punkt(UI.token({ symbol: t, nummer: null }), Codebuch.token[t])))),
    teil('Farben', nur('gruppen', Logik.GRUPPEN).map(g => punkt(h('span', { class: 'farbfeld ' + g }), Codebuch.gruppen[g]))),
    teil('Zeilen', nur('zeilen', Object.keys(ZEILEN).filter(z => sl || z !== 'verborgen')).map(z => punkt(ZEILEN[z][0] || h('s', {}, 'Ab'), ZEILEN[z][1]))),
    h('section', {}, h('h4', {}, 'Zustand nach übrigen TP bzw. GP'), UI.skala()),
  ];
}
function fenster(zurueck, sl) {
  const d = UI.dialog('Legende', [h('div', { class: 'erklaerung' }, abschnitte(null, sl)), zurueck && h('p', { class: 'hinweis' }, 'Spalten verschiebst du in der Kopfzeile durch Ziehen oder mit den Pfeiltasten. Die Breite änderst du an der Linie rechts neben dem Spaltennamen oder mit Umschalt und Pfeiltasten.'), zurueck && h('div', { class: 'reihe' }, knopf('Reihenfolge zurücksetzen', () => { zurueck.folge(); d.close(); }), knopf('Spaltenbreite zurücksetzen', () => { zurueck.breite(); d.close(); }))]);
  UI.gross(d, 'legende').querySelector('.dialoginhalt').scrollTop = 0;
}
/* chars: [{ art, gruppe, token, ausruestung: { waffen, klasse }, tot, besiegt, verborgen, dran }] */
function kurz(chars, sl) {
  const an = { waffen: new Set(), klassen: new Set(), tokens: new Set(), gruppen: new Set(), zeilen: new Set() };
  for (const c of chars) {
    if (c.dran) an.zeilen.add('dran');
    if (c.verborgen) an.zeilen.add('verborgen');
    if (c.art === 'ereignis') { an.zeilen.add('ereignis'); continue; }
    if (c.gruppe) an.gruppen.add(c.gruppe);
    if (c.token) an.tokens.add(c.token.symbol);
    if (c.ausruestung) { c.ausruestung.waffen.forEach(w => an.waffen.add(w)); if (c.ausruestung.klasse) an.klassen.add(c.ausruestung.klasse); }
    if (c.besiegt) an.zeilen.add('ausfall');
    if (c.tot) an.zeilen.add('tot');
  }
  return [h('div', { class: 'kurzlegende' }, abschnitte(an, sl)), h('p', {}, knopf('Ganze Legende', () => fenster(null, sl), { class: 'klein' }))];
}
UI.legende = { fenster, kurz };
})();
