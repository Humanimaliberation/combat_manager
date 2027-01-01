/* Stats in Langform, gemeinsam für SL- und Spieler:innen-Ansicht. Leere Angaben werden weggelassen. */
(function () {
'use strict';
const { h } = UI, F = Codebuch.felder;
const komma = n => String(Math.round(n * 10) / 10).replace('.', ',');
/* s: { werte, waffen, ruestung, faehigkeiten }, uebernehmen(name) macht Namen anklickbar */
function stats(s, { paare = [], uebernehmen } = {}) {
  const wert = (f, w) => w !== null && w !== undefined && h('span', { title: F[f].tipp || F[f].lang }, F[f].kurz + ' ', h('b', {}, w));
  const name = (n, schaden) => (uebernehmen ? h('button', { type: 'button', class: 'verweis', title: 'In das Aktionsfeld übernehmen', onclick: () => uebernehmen(n, schaden) }, n) : h('b', {}, n));
  const eigenschaften = x => (x.eigenschaften || []).map(e => { const t = Codebuch.eigenschaft(e).text; return h('span', { class: 'eigenschaft', title: t, 'data-tipp': t && e + ': ' + t }, e); });
  const angriff = a => [punkte(a.wert != null && 'AW ' + a.wert, a.schaden), ' ', eigenschaften(a)];
  const waffe = x => {
    const an = x.angriffe || [], eins = an.length === 1 && !an[0].name;
    return [Codebuch.waffenkategorien[x.kategorie] && [UI.zeichen(x.kategorie), ' '], name(x.name, eins ? an[0].schaden : ''), stern(x), eins && angriff(an[0]), punkte(x.hinweis),
      an.length > 0 && !eins && h('ul', {}, an.map(a => h('li', {}, a.name ? name(x.name + ' (' + a.name + ')', a.schaden) : 'Angriff', angriff(a))))];
  };
  const stern = x => x.unikat && h('span', { class: 'unikat', title: 'Unikat' }, ' ★');
  const liste = (titel, eintraege, zeile) => eintraege.length > 0 && [h('h4', {}, titel), h('ul', {}, eintraege.map(e => h('li', {}, zeile(e))))];
  const punkte = (...t) => t.filter(Boolean).map(x => ' · ' + x);
  const w = s.werte;
  return [
    h('div', { class: 'werte' }, paare, w && [wert('handeln', w.handeln), wert('ruestungswert', w.ruestungswert), wert('ruestungsmalus', w.ruestungsmalus), wert('sw', w.sw)]),
    w && w.teile !== null && w.grund !== null && h('p', { class: 'summe' }, 'RW: ' + w.grund + ' Grundwert + ' + w.teile + ' aus den Teilen'),
    w && w.ohneHandeln && w.sw !== null && h('p', { class: 'summe' }, 'SW ohne Handeln, weil nicht handlungsfähig.'),
    liste('Waffen', s.waffen, waffe),
    liste('Rüstung', s.ruestung, t => [t.slot && h('small', {}, Codebuch.slots[t.slot] + ': '), h('b', {}, t.name), stern(t), punkte(t.rw != null && 'RW ' + t.rw, t.rw != null && 'RM ' + komma(Logik.teilMalus(t)), t.meisterhaft && 'meisterhaft', t.hinweis), ' ', eigenschaften(t)]),
    liste('Fertigkeiten und Zauber', s.faehigkeiten, x => [name(x.name), punkte(x.wert != null && 'FW ' + x.wert, x.hinweis)]),
  ];
}
UI.stats = stats;
})();
