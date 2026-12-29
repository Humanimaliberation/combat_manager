/* Spieler:innen-Ansicht. Kennt nur den gefilterten Stand (Logik.spielerSicht). */
(function () {
'use strict';
const { h, knopf, feld, typZeichen } = UI;
let auswahlId = null, letzter = null;

function stats(c) {
  const s = c.stats, F = Codebuch.felder, werte = [];
  const zeile = (k, w) => { if (w !== null && w !== undefined) werte.push(h('span', { title: F[k].tipp || F[k].lang }, F[k].kurz + ' ', h('b', {}, w))); };
  zeile('handeln', s.handeln); zeile('ruestungsbonus', s.ruestungsbonus); zeile('ruestungsmalus', s.ruestungsmalus); zeile('ruestungswert', Logik.ruestungswert(s));
  return [
    h('div', { class: 'werte' }, werte),
    s.waffen.length > 0 && [h('h4', {}, 'Waffen'), h('ul', {}, s.waffen.map(w => h('li', {}, h('b', {}, w.name), w.wert !== null && ' AW ' + w.wert, w.schaden && ' · ' + w.schaden, w.hinweis && ' · ' + w.hinweis)))],
    s.faehigkeiten.length > 0 && [h('h4', {}, 'Fertigkeiten und Zauber'), h('ul', {}, s.faehigkeiten.map(f => h('li', {}, h('b', {}, f.name), f.wert !== null && ' FW ' + f.wert, f.hinweis && ' · ' + f.hinweis)))],
  ];
}
const effektMarke = e => h('span', { class: 'marke' }, e.name, h('small', {}, ' ' + e.rest));

function zeichne(ziel, v, status) {
  letzter = v;
  if (!v) { ziel.replaceChildren(h('div', { class: 'warten' }, h('h1', {}, 'Combat Manager'), h('p', {}, status || 'Warte auf die SL …'))); return; }
  UI.farbenSetzen(v.farben);
  const name = id => (v.kaempfer.find(c => c.id === id) || {}).name || '–';
  const mitStats = v.kaempfer.filter(c => c.stats);
  const gezeigt = mitStats.find(c => c.id === auswahlId) || mitStats.find(c => c.id === v.amZug) || mitStats[0];
  const log = h('ol', { class: 'log', reversed: true }, [...v.log].reverse().map(l => h('li', {}, h('small', {}, l.kopf + ' '), l.text)));
  ziel.replaceChildren(h('div', { class: 'spieler' },
    h('header', { class: 'kopf' }, h('strong', {}, 'Runde ' + v.runde), h('span', { class: 'dran' }, 'Dran: ', h('b', {}, name(v.amZug))), h('span', {}, 'Danach: ' + name(v.danach)), status && h('span', { class: 'status' }, status)),
    h('div', { class: 'spielerraster' },
      h('section', { class: 'tafel', 'aria-label': 'Ini-Reihenfolge' }, h('ol', { class: 'ini gross' }, v.kaempfer.map(c =>
        h('li', { class: ['zeile', c.gruppe || 'unbekannt', c.id === v.amZug && 'aktuell', c.besiegt && 'besiegt', c.stats && gezeigt === c && 'gewaehlt'].filter(Boolean).join(' '), 'aria-current': c.id === v.amZug ? 'true' : null, onclick: c.stats ? () => { auswahlId = c.id; zeichne(ziel, letzter, status); } : null },
          h('span', { class: 'iniwert' }, Logik.iniText(c.ini)), h('span', { class: 'name' }, c.art === 'ereignis' && '⏱ ', c.name, ' ', typZeichen(c.typen)),
          h('span', { class: 'zustand' }, c.zustand || ''), h('span', { class: 'marken' }, c.effekte.map(effektMarke))))),
        v.kaempfer.length === 0 && h('p', { class: 'leer' }, 'Noch kein Kampf.'),
        v.flaechen.length > 0 && h('p', { class: 'marken' }, 'Fläche: ', v.flaechen.map(effektMarke))),
      h('div', { class: 'rechts' },
        gezeigt && h('section', { class: 'tafel' }, h('h3', {}, gezeigt.name), stats(gezeigt)),
        h('section', { class: 'tafel wachse' }, h('h3', {}, 'Kampflog'), log)))));
}

function beitreten(ziel, raum) {
  const letzte = UI.speicher.lies('beitritt') || {};
  const r = h('input', { value: raum || letzte.raum || '', required: true, autocomplete: 'off', autocapitalize: 'none' });
  const n = h('input', { value: letzte.name || '', required: true, maxlength: 40, autocomplete: 'nickname' });
  const p = h('input', { type: 'password', required: true, autocomplete: 'off' });
  const hinweis = h('p', { class: 'fehlertext', role: 'alert' });
  ziel.replaceChildren(h('form', { class: 'karte', onsubmit: e => {
    e.preventDefault();
    if (!window.crypto?.subtle) { hinweis.textContent = 'Bitte die Seite über https:// öffnen.'; return; }
    const daten = { raum: Netz.raumName(r.value), name: n.value.trim() };
    UI.speicher.schreib('beitritt', daten);
    let v = null, status = 'Verbinde …';
    zeichne(ziel, null, status);
    Netz.treteBei({ ...daten, passwort: p.value, stand: s => { v = s; zeichne(ziel, v, status); }, melde: m => {
      status = m.offen ? null : m.text;
      if (m.ende) { beitreten(ziel, daten.raum); ziel.querySelector('.fehlertext').textContent = m.text; } else zeichne(ziel, v, status);
    } });
  } }, h('h1', {}, 'Sitzung beitreten'), h('p', {}, 'Raum und Passwort bekommst du von der SL.'), feld('Dein Name', n), feld('Raum', r), feld('Passwort', p), hinweis, h('div', { class: 'reihe' }, h('button', { type: 'submit', class: 'haupt' }, 'Beitreten'), h('a', { href: '#' }, 'Zurück'))));
  (r.value ? (n.value ? p : n) : r).focus();
}
window.Spieler = { zeichne, beitreten, tisch(ziel) { zeichne(ziel, null, 'Warte auf die SL-Ansicht im anderen Fenster …'); Netz.tischEmpfaenger(s => zeichne(ziel, s)); } };
})();
