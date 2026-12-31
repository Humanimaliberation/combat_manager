/* Kopfzeile der Ini-Reihenfolge: benennt die Spalten, ändert ihre Reihenfolge und öffnet die Zeichenerklärung. */
(function () {
'use strict';
const { h, knopf, speicher } = UI;
/* breiten: { spalte: CSS-Breite } in der Standardreihenfolge. fest: Breite für Knöpfe am Zeilenende */
function spalten(schluessel, breiten, fest, geaendert) {
  const alle = Object.keys(breiten), merke = 'spalten.' + schluessel, gemerkt = speicher.lies(merke);
  let folge = Array.isArray(gemerkt) ? gemerkt.filter((s, i) => alle.includes(s) && gemerkt.indexOf(s) === i) : [];
  for (const s of alle) if (!folge.includes(s)) folge.push(s);
  let gezogen = null;
  const el = h('div', { class: 'legende', role: 'group', 'aria-label': 'Legende und Spaltenreihenfolge' });
  function setze(neu, fokus) { folge = neu; speicher.schreib(merke, folge); zeichne(); geaendert(); if (fokus) el.querySelector('[data-s=' + fokus + ']').focus(); }
  function verschiebe(s, ziel) { const i = folge.indexOf(s); if (ziel < 0 || ziel >= folge.length || i === ziel) return; const neu = folge.filter(x => x !== s); neu.splice(ziel, 0, s); setze(neu, s); }
  function zeichne() {
    el.replaceChildren(...folge.map((s, i) => h('button', { type: 'button', 'data-s': s, draggable: 'true', title: Codebuch.spalten[s] + ': ziehen oder mit den Pfeiltasten verschieben',
      onkeydown: e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); verschiebe(s, i + d); } },
      ondragstart: e => { gezogen = s; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', s); }, ondragend: () => { gezogen = null; },
      ondragover: e => { if (gezogen) e.preventDefault(); }, ondrop: e => { e.preventDefault(); if (gezogen) verschiebe(gezogen, i); } }, Codebuch.spalten[s])),
      knopf('?', () => erklaerung(() => setze([...alle])), { class: 'klein', title: 'Zeichenerklärung', 'aria-label': 'Zeichenerklärung' }));
  }
  zeichne();
  return { el, ordne: zellen => folge.map(s => zellen[s] || h('span', {})), breite: () => folge.map(s => breiten[s]).join(' ') + ' ' + fest };
}
function erklaerung(zurueck) {
  const punkt = (z, t) => h('li', {}, z, ' ', t), gruppe = g => punkt(h('span', { class: 'farbfeld ' + g }), Codebuch.gruppen[g]);
  const d = UI.dialog('Legende', [
    h('div', { class: 'erklaerung' },
      h('section', {}, h('h4', {}, 'Farben'), h('ul', {}, Logik.GRUPPEN.map(gruppe))),
      h('section', {}, h('h4', {}, 'Tokens'), h('ul', {}, Logik.TOKEN.map(s => punkt(UI.token({ symbol: s, nummer: null }), Codebuch.token[s].lang)))),
      h('section', {}, h('h4', {}, 'Waffen'), h('ul', {}, Logik.WAFFENKATEGORIEN.map(k => punkt(UI.zeichen(k), Codebuch.waffenkategorien[k].lang)))),
      h('section', {}, h('h4', {}, 'Rüstung'), h('ul', {}, Object.entries(Codebuch.ruestungsklassen).map(([k, t]) => punkt('🛡️ ' + k + ':', t))), h('h4', {}, 'Zeilen'), h('ul', {}, punkt('', 'Gefüllt: ist dran'), punkt('', 'Durchgestrichen: tot oder kampfunfähig'), punkt('', 'Durchsichtig: tot'), punkt('⏱', 'Ereignis'))),
      h('section', { class: 'quer' }, h('h4', {}, 'Zustand'), h('p', { class: 'notiz' }, Codebuch.zustandsTipp))),
    h('p', { class: 'hinweis' }, 'Spalten verschiebst du in der Kopfzeile durch Ziehen oder mit den Pfeiltasten.'), knopf('Reihenfolge zurücksetzen', () => { zurueck(); d.close(); })]);
  d.classList.add('breit');
}
UI.spalten = spalten;
})();
