/* Zweispaltiges Raster mit Seitenfeldern rechts, gemeinsam für SL- und Spieler:innen-Ansicht.
   Offene Felder teilen sich die Höhe, eingeklappte liegen als Knöpfe in einer Zeile. Breite, Höhen und Zustand merkt sich der Browser. */
(function () {
'use strict';
const { h, knopf, speicher } = UI;
/* felder: [[id, Titel]], offen: anfangs offene Felder, links: Breite der linken Spalte in %, linksInhalt: Elemente der linken Spalte */
function seitenfelder({ schluessel, felder, offen, links, linksInhalt }) {
  const layout = Object.assign({ offen: Object.fromEntries(offen.map(f => [f, true])), links, hoehe: {} }, speicher.lies(schluessel));
  const merke = () => speicher.schreib(schluessel, layout), teile = {}, auf = () => felder.map(x => x[0]).filter(f => layout.offen[f]);
  function anwenden() {
    raster.style.setProperty('--links', layout.links + '%');
    const da = auf();
    for (const [f] of felder) {
      const p = teile[f], an = !!layout.offen[f];
      p.wurzel.hidden = !an; p.marke.hidden = an;
      p.wurzel.style.flexGrow = an ? layout.hoehe[f] || 1 : 0;
      p.griff.hidden = !an || da[da.length - 1] === f;
    }
    leiste.hidden = da.length === felder.length;
  }
  function klappe(f) {
    const fokus = [teile[f].kopf, teile[f].marke].includes(document.activeElement);
    layout.offen[f] = !layout.offen[f]; merke(); anwenden();
    if (fokus) teile[f][layout.offen[f] ? 'kopf' : 'marke'].focus();
  }
  function ziehen(griff, start) {
    griff.addEventListener('pointerdown', e => {
      e.preventDefault(); griff.setPointerCapture(e.pointerId);
      const bewege = start(e), stopp = () => { griff.removeEventListener('pointermove', bewege); merke(); };
      griff.addEventListener('pointermove', bewege); griff.addEventListener('pointerup', stopp, { once: true }); griff.addEventListener('pointercancel', stopp, { once: true });
    });
  }
  felder.forEach(([f, titel], i) => {
    const text = () => [h('kbd', {}, i + 1), ' ' + titel];
    const kopf = knopf(text(), () => klappe(f), { class: 'feldkopf', title: 'Einklappen, Taste ' + (i + 1), 'aria-expanded': 'true' }), marke = knopf(text(), () => klappe(f), { class: 'feldmarke', title: 'Ausklappen, Taste ' + (i + 1), 'aria-expanded': 'false' });
    const inhalt = h('div', { class: 'feldinhalt', tabindex: 0, 'aria-label': titel }), griff = h('div', { class: 'griff quer', title: 'Höhe ändern' });
    ziehen(griff, e => {
      const da = auf(), unten = da[da.indexOf(f) + 1], a = teile[f].wurzel.offsetHeight, b = teile[unten].wurzel.offsetHeight, summe = (layout.hoehe[f] || 1) + (layout.hoehe[unten] || 1);
      return m => { const t = Math.min(0.9, Math.max(0.1, (a + m.clientY - e.clientY) / (a + b))); layout.hoehe[f] = summe * t; layout.hoehe[unten] = summe * (1 - t); anwenden(); };
    });
    teile[f] = { kopf, marke, inhalt, griff, wurzel: h('section', { class: 'tafel klappfeld' }, kopf, inhalt, griff) };
  });
  const leiste = h('div', { class: 'feldleiste' }, felder.map(([f]) => teile[f].marke)), trenner = h('div', { class: 'griff laengs', title: 'Breite ändern' });
  const raster = h('div', { class: 'raster' }, h('div', { class: 'links' }, linksInhalt), trenner, h('div', { class: 'rechts' }, felder.map(([f]) => teile[f].wurzel), leiste));
  ziehen(trenner, () => m => { const r = raster.getBoundingClientRect(); layout.links = Math.min(80, Math.max(30, (m.clientX - r.left) / r.width * 100)); anwenden(); });
  document.addEventListener('keydown', e => {
    if (!raster.isConnected || e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input,textarea,select,dialog') || document.querySelector('dialog[open]')) return;
    if (felder[e.key - 1]) klappe(felder[e.key - 1][0]);
  });
  anwenden();
  return { raster, inhalt: Object.fromEntries(felder.map(([f]) => [f, teile[f].inhalt])) };
}
UI.seitenfelder = seitenfelder;
})();
