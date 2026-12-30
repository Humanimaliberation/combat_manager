/* Stats in Langform, gemeinsam für SL- und Spieler:innen-Ansicht. Leere Angaben werden weggelassen. */
(function () {
'use strict';
const { h } = UI, F = Codebuch.felder;
const komma = n => String(Math.round(n * 10) / 10).replace('.', ',');
/* s: { werte, waffen, ruestung, faehigkeiten }, uebernehmen(name) macht Namen anklickbar */
function stats(s, { paare = [], uebernehmen } = {}) {
  const wert = (f, w) => w !== null && w !== undefined && h('span', { title: F[f].tipp || F[f].lang }, F[f].kurz + ' ', h('b', {}, w));
  const name = n => (uebernehmen ? h('button', { type: 'button', class: 'verweis', title: 'In das Aktionsfeld übernehmen', onclick: () => uebernehmen(n) }, n) : h('b', {}, n));
  const liste = (titel, eintraege, zeile) => eintraege.length > 0 && [h('h4', {}, titel), h('ul', {}, eintraege.map(e => h('li', {}, zeile(e))))];
  const punkte = (...t) => t.filter(Boolean).map(x => ' · ' + x);
  const w = s.werte, summe = s.ruestung.some(t => t.rb !== null && t.rb !== undefined) ? Logik.ruestungSumme(s) : null;
  return [
    h('div', { class: 'werte' }, paare, w && [wert('handeln', w.handeln), wert('ruestungsbonus', w.ruestungsbonus), wert('ruestungsmalus', w.ruestungsmalus), wert('ruestungswert', Logik.ruestungswert(w))]),
    liste('Waffen', s.waffen, x => [name(x.name), punkte(x.wert != null && 'AW ' + x.wert, x.schaden, x.hinweis)]),
    liste('Rüstung', s.ruestung, t => [h('b', {}, t.name), punkte(t.rb != null && 'RB ' + t.rb, t.rb != null && 'RM ' + komma(Logik.teilMalus(t)), t.meisterhaft && 'meisterhaft')]),
    summe && h('p', { class: 'summe', title: 'Berechnet aus den Rüstungsteilen, der Malus wird erst in der Summe gerundet. Unabhängig vom eingetragenen Gesamtwert oben.' }, 'Summe der Teile: ', h('b', {}, 'RB ' + summe.rb), ', ', h('b', {}, 'RM ' + summe.rm)),
    liste('Fertigkeiten und Zauber', s.faehigkeiten, x => [name(x.name), punkte(x.wert != null && 'FW ' + x.wert, x.hinweis)]),
  ];
}
UI.stats = stats;
})();
