/* Kopfzeile der Ini-Reihenfolge: benennt die Spalten, ändert ihre Reihenfolge und öffnet die Legende. */
(function () {
'use strict';
const { h, knopf, speicher } = UI;
const messer = document.createElement('canvas').getContext('2d');
const textbreite = (t, schrift) => { messer.font = schrift + ' ' + getComputedStyle(document.body).fontFamily; return messer.measureText(t).width; };
/* breiten: { spalte: CSS-Breite } in der Standardreihenfolge, null für die Spalten, die sich nach dem Inhalt richten. fest: Breite für Knöpfe am Zeilenende */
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
  /* Name und Zustand nur so breit wie nötig, der Rest geht an die Ausrüstung. Der Waffenname bekommt Platz, sobald alles andere hineinpasst.
     zeilen: [{ name, zustand }], px: Schriftgröße der Namen, anders: abweichende feste Breiten */
  function breite(zeilen, px, anders = {}) {
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), b = { ...breiten, ...anders };
    const max = (f, schrift, min, hoechstens) => Math.min(hoechstens, Math.max(min, ...zeilen.map(z => textbreite(z[f] || '', schrift) / rem + 0.9)));
    const name = max('name', '600 ' + px + 'px', 5, 16), zustand = max('zustand', 0.9 * rem + 'px', 4.6, 12), rest = [...alle.map(s => parseFloat((b[s] || '0').split(',').pop())), parseFloat(fest)].reduce((x, y) => x + y, 0) + alle.length * 0.5;
    Object.assign(b, { name: 'minmax(' + Math.min(name, 7.5 * px / rem) + 'rem,' + name + 'rem)', zustand: 'minmax(4.6rem,' + zustand + 'rem)', ausruestung: 'minmax(clamp(4.8rem,100% - ' + (rest + name + 4.6) + 'rem,8.4rem),1fr)' });
    return folge.map(s => b[s]).join(' ') + ' ' + fest;
  }
  zeichne();
  return { el, ordne: zellen => folge.map(s => zellen[s] || h('span', {})), breite };
}
UI.spalten = spalten;
})();
