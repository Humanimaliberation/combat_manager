/* Kopfzeile der Ini-Reihenfolge: benennt die Spalten, ändert ihre Reihenfolge und öffnet die Legende. */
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
      knopf('?', () => UI.legende.fenster(() => setze([...alle]), schluessel === 'sl'), { class: 'klein', title: 'Legende', 'aria-label': 'Legende' }));
  }
  zeichne();
  return { el, ordne: zellen => folge.map(s => zellen[s] || h('span', {})), breite: () => folge.map(s => breiten[s]).join(' ') + ' ' + fest };
}
UI.spalten = spalten;
})();
