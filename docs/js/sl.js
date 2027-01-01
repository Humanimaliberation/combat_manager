/* SL-Ansicht: hält den Kampf, speichert im Browser und schickt nur Logik.spielerSicht() hinaus. */
(function () {
'use strict';
const { h, knopf, feld, auswahl, dialog, frage, melde, speicher } = UI, F = Codebuch.felder, L = Logik;
const FELDER = [['stats', 'Stats'], ['log', 'Kampflog'], ['effekte', 'Effekte & Ereignisse'], ['regeln', 'Regeln'], ['legende', 'Legende']];
const SCHRITTE = 50;
let k = L.neuerKampf(), zurueck = [], vor = [], gewaehlt = null, app, raum = null, sitzung = null, sendeTisch = () => {}, netz = { text: 'Keine Sitzung', offen: false, personen: [] };
const layout = Object.assign({ offen: { stats: true, log: true, effekte: false, regeln: false }, links: 58, hoehe: {} }, speicher.lies('layout'));
const el = { felder: {} };

function sende() { if (raum) raum.aktualisiere(); sendeTisch(); }
function nachher() { speicher.schreib('kampf', k); sende(); plane(); }
/* log: true = automatisch protokollieren, 'ohnePunkte' bei Aktionen, false beim Laden */
function aendere(tat, log = true) {
  const vorher = JSON.stringify(k), lage = L.lage(k);
  const r = tat(k);
  if (log) L.protokolliere(lage, k, { ohnePunkte: log === 'ohnePunkte' });
  if (JSON.stringify(k) !== vorher) { zurueck.push(vorher); if (zurueck.length > SCHRITTE) zurueck.shift(); vor = []; }
  nachher();
  return r;
}
const undo = () => { if (zurueck.length) { vor.push(JSON.stringify(k)); k = JSON.parse(zurueck.pop()); nachher(); } };
const redo = () => { if (vor.length) { zurueck.push(JSON.stringify(k)); k = JSON.parse(vor.pop()); nachher(); } };
const naechster = () => aendere(L.zugVor), voriger = () => aendere(L.zugZurueck);
const aktiver = () => L.finde(k, gewaehlt) || L.finde(k, k.amZug);

/* Verzögert zeichnen und den Fokus behalten, damit Tab durch die Zahlenfelder funktioniert */
let geplant = false;
function plane() { if (!geplant) { geplant = true; setTimeout(() => { geplant = false; zeichne(); }, 0); } }

function eingabe(id, k1, wert, setze, attr = {}) {
  return h('input', { value: wert ?? '', 'data-f': id + '.' + k1, onfocus: e => e.target.select(), onkeydown: e => { if (e.key === 'Enter') e.target.blur(); }, onchange: e => setze(e.target.value), ...attr });
}
const zahlTipp = 'Zahl setzt den Wert, „-16“ oder „+5“ rechnet an, „-5W10“ würfelt';

function zeile(c) {
  const aend = tat => aendere(() => { const x = L.finde(k, c.id); if (x) tat(x); });
  const ereignis = c.art === 'ereignis', aktiveEffekte = k.effekte.filter(e => e.ziele.includes(c.id) && L.effektStatus(k, e).aktiv);
  const punkte = f => [eingabe(c.id, f, c[f], w => aend(x => { x[f] = L.rechne(x[f], w, x[f + 'Max']); }), { class: 'punkte', title: F[f].tipp + ' ' + zahlTipp, 'aria-label': F[f].kurz + ' ' + c.name }), h('small', {}, '/' + (c[f + 'Max'] ?? '–') + ' ' + F[f].kurz)];
  const menue = h('details', { class: 'menue' }, h('summary', { 'aria-label': 'Aktionen für ' + c.name }, '⋮'), h('div', {},
    knopf('Bearbeiten', () => bearbeite(c)),
    !ereignis && knopf('In Char-DB speichern', () => CharDb.speichereChar(c)),
    !ereignis && knopf(c.handlungsunfaehig ? 'Wieder handlungsfähig' : 'Handlungsunfähig', () => aend(x => { x.handlungsunfaehig = !x.handlungsunfaehig; }), { title: 'Dann zählt beim SW nur der Rüstungswert.' }),
    knopf('Alles Geheime aufdecken', () => aendere(() => L.deckeAllesAuf(k, c.id))),
    knopf('Entfernen', () => { if (gewaehlt === c.id) gewaehlt = null; aendere(() => L.entferne(k, c.id)); })));
  const li = h('li', {
    class: ['zeile', ereignis ? 'ereignis' : c.gruppe, c.id === k.amZug && 'aktuell', c.id === gewaehlt && 'gewaehlt', L.besiegt(c) && 'besiegt', L.ausfall(c) === 'tot' && 'tot', c.sichtbarkeit !== 'sichtbar' && 'verborgen'].filter(Boolean).join(' '),
    'aria-current': c.id === k.amZug ? 'true' : null, 'data-id': c.id,
    onclick: e => { if (UI.tippGemeint(e) || e.target.closest('input,select,button,details')) return; gewaehlt = gewaehlt === c.id ? null : c.id; plane(); },
  },
    UI.streifen(ereignis ? undefined : c.gruppe, c.sichtbarkeit),
    el.spalten.ordne({
      token: ereignis ? h('span', { class: 'token leer' }, '⏱') : UI.token(c.token),
      name: h('span', { class: 'name' }, eingabe(c.id, 'name', c.name, w => aend(x => { if (w.trim()) x.name = w.trim(); }), { 'aria-label': 'Name', size: Math.max(6, c.name.length) }), ereignis && c.nurRunde !== null && h('small', { class: 'lp' }, ' R' + c.nurRunde)),
      tp: h('span', { class: 'lp' }, !ereignis && punkte('tp')), gp: h('span', { class: 'lp' }, !ereignis && c.gpMax !== null && punkte('gp')),
      zustand: UI.zustand(ereignis ? '' : L.zustand(c)),
      ausruestung: ereignis ? h('small', {}, c.effekt && '→ ' + c.effekt.name) : UI.ausruestung({ waffen: L.waffenarten(c), klasse: L.ruestungsklasse(c) }, c.waffen),
      ini: eingabe(c.id, 'ini', L.iniText(c.ini), w => aend(x => { const n = L.zahl(w); if (n !== null) x.ini = n; }), { class: 'iniwert', title: F.ini.tipp, 'aria-label': 'Ini ' + c.name }),
      sicht: auswahl(L.SICHTBARKEITEN.map(s => [s, Codebuch.sichtbarkeit[s].lang]), c.sichtbarkeit, { class: 'sicht', 'data-f': c.id + '.sicht', title: Codebuch.sichtbarkeit[c.sichtbarkeit].tipp, 'aria-label': 'Sichtbarkeit ' + c.name, onchange: e => { const s = e.target.value; aend(x => { x.sichtbarkeit = s; }); } }),
    }),
    menue,
    aktiveEffekte.length > 0 && h('span', { class: 'marken' }, aktiveEffekte.map(e => h('button', { type: 'button', class: 'marke' + (e.geheim ? ' geheim' : ''), title: e.kommentar || null, onclick: () => bearbeiteEffekt(e) }, e.geheim && '🔒 ', e.name, h('small', {}, ' ' + L.effektStatus(k, e).text)))));
  if (c.farbe) li.style.setProperty('--farbe', c.farbe);
  return li;
}

function bearbeite(c) {
  if (c.art === 'ereignis') return ereignisDialog(c);
  CharDb.formular(c, { imKampf: true, titel: 'Char bearbeiten', fertig: n => { aendere(() => { const i = k.kaempfer.findIndex(x => x.id === c.id); if (i >= 0) k.kaempfer[i] = n; }); } });
}
function neuerChar() {
  CharDb.formular(L.normKaempfer({}), { imKampf: true, titel: 'Neuer Char im Kampf', fertig: n => { aendere(() => { if (n.tp === null) n.tp = n.tpMax; if (n.gp === null) n.gp = n.gpMax; if (n.token && n.token.nummer === null && n.gruppe === 'gegner') n.token.nummer = L.freieNummer(k, n.token.symbol); k.kaempfer.push(n); }); } });
}
const zielname = c => (L.besiegt(c) ? h('s', { class: 'leise', title: L.ausfall(c) }, c.name) : c.name);
function ereignisDialog(c) {
  const name = h('input', { value: c ? c.name : '', required: true, maxlength: 80, placeholder: 'Die Decke stürzt ein' });
  const ini = h('input', { value: c ? c.ini : 10, class: 'kurz' }), r = h('input', { value: c ? c.nurRunde ?? '' : k.runde + 1, class: 'kurz' });
  const alt = (c && c.effekt) || { name: '', dauer: null, ziele: [], flaeche: false, kommentar: '' };
  const eName = h('input', { value: alt.name, maxlength: 80, placeholder: 'z.B. Schlechte Sicht' }), eDauer = h('input', { value: alt.dauer ?? '', placeholder: 'unbegrenzt', class: 'kurz' }), eKommentar = h('input', { value: alt.kommentar }), eFlaeche = h('input', { type: 'checkbox', checked: alt.flaeche });
  const eZiele = L.ordnung(k).filter(x => x.art === 'char').map(x => h('label', { class: 'haken' }, h('input', { type: 'checkbox', value: x.id, checked: alt.ziele.includes(x.id) }), zielname(x)));
  dialog(c ? 'Ereignis bearbeiten' : 'Ereignis in der Ini-Reihenfolge', [feld('Was passiert?', name), h('div', { class: 'reihe' }, feld('Ini', ini), feld('Nur in Runde (leer = jede)', r)),
    h('fieldset', {}, h('legend', {}, 'Effekt, der dann beginnt (optional)'), h('div', { class: 'reihe' }, feld('Effekt', eName), feld('Dauer (3, 10 min, 1 h)', eDauer), feld('Kommentar (nur SL)', eKommentar)), h('div', {}, eZiele, h('label', { class: 'haken' }, eFlaeche, 'Fläche'))), !c && h('p', { class: 'hinweis' }, 'Neue Ereignisse sind für Spieler:innen zunächst unsichtbar.')], () => {
    if (L.zahl(ini.value) === null || (r.value.trim() && L.zahl(r.value) === null)) { melde('Ini und Runde müssen Zahlen sein.', 'fehler'); return false; }
    const d = L.parseDauer(eDauer.value);
    if (d === undefined) { melde('Dauer bitte als „3“, „10 min“ oder „1 h“ angeben.', 'fehler'); return false; }
    aendere(() => {
      const werte = { name: name.value.trim(), ini: L.zahl(ini.value), nurRunde: L.zahl(r.value), effekt: eName.value.trim() ? { name: eName.value.trim(), dauer: d, kommentar: eKommentar.value.trim(), flaeche: eFlaeche.checked, ziele: eZiele.map(l => l.firstChild).filter(i => i.checked).map(i => i.value) } : null };
      if (c) Object.assign(L.finde(k, c.id) || {}, werte); else k.kaempfer.push(L.normKaempfer({ ...werte, art: 'ereignis', sichtbarkeit: 'unsichtbar' }));
    });
  });
}
function bearbeiteEffekt(e) {
  const name = h('input', { value: e.name, required: true }), dauer = h('input', { value: e.dauer ?? '', placeholder: 'unbegrenzt', class: 'kurz' }), start = h('input', { value: e.startRunde, class: 'kurz' });
  const kommentar = h('input', { value: e.kommentar }), geheim = h('input', { type: 'checkbox', checked: e.geheim }), flaeche = h('input', { type: 'checkbox', checked: e.flaeche });
  const ziele = L.ordnung(k).filter(c => c.art === 'char').map(c => h('label', { class: 'haken' }, h('input', { type: 'checkbox', value: c.id, checked: e.ziele.includes(c.id) }), zielname(c)));
  dialog('Effekt bearbeiten', [feld('Name', name), h('div', { class: 'reihe' }, feld('Dauer (3, 10 min, 1 h)', dauer), feld('Beginn in Runde', start)), h('fieldset', {}, h('legend', {}, 'Ziele'), ziele, h('label', { class: 'haken' }, flaeche, 'Fläche')), feld('Kommentar (nur SL)', kommentar), h('label', { class: 'haken' }, geheim, 'Geheim')], () => {
    const d = L.parseDauer(dauer.value), s = L.zahl(start.value);
    if (d === undefined || s === null) { melde('Dauer bitte als „3“, „10 min“ oder „1 h“ und Beginn als Zahl angeben.', 'fehler'); return false; }
    aendere(() => {
      const x = k.effekte.find(y => y.id === e.id);
      if (!x) return;
      Object.assign(x, { name: name.value.trim(), dauer: d, startRunde: s, kommentar: kommentar.value, flaeche: flaeche.checked, geheim: geheim.checked, ziele: ziele.map(l => l.firstChild).filter(i => i.checked).map(i => i.value) });
      L.setzeGeheim(k, x.id, geheim.checked);
    });
  });
}
function bearbeiteLog(l) {
  const klar = t => L.ohneVerweise(k, l, t, false);
  const was = h('input', { value: klar(l.was), required: true }), erg = h('input', { value: klar(l.ergebnis) });
  dialog('Logeintrag bearbeiten', [feld('Aktion', was), feld('Ergebnis', erg), h('p', { class: 'hinweis' }, 'Ändert nur den Text. TP, GP und Effekte bleiben, wie sie sind.')], () => { aendere(() => { const x = k.log.find(y => y.id === l.id); if (x) { x.was = L.mitVerweisen(k, was.value.trim()); x.ergebnis = L.mitVerweisen(k, erg.value.trim()); } }); });
}
const auge = (geheim, klick, was) => knopf(geheim ? '🔒' : '👁', klick, { class: 'klein auge', 'aria-pressed': String(!geheim), title: geheim ? 'Geheim. Klick deckt ' + was + ' auf.' : 'Offen. Klick verbirgt ' + was + '.', 'aria-label': geheim ? 'aufdecken' : 'verbergen' });

/* ---------- Aktion eintragen: Log, TP/GP und Effekt in einem Formular ---------- */
const form = { ziele: new Set(), geheim: null };
function aktionsformular() {
  const f = form;
  f.wer = h('strong', {});
  f.was = h('input', { placeholder: 'Aktion, z.B. Kurzbogen', 'aria-label': 'Aktion', class: 'breitfeld' });
  f.ergebnis = h('input', { placeholder: 'Ergebnis, z.B. Treffer (optional)', 'aria-label': 'Ergebnis' });
  f.wert = h('input', { placeholder: '16 oder 5W10', 'aria-label': 'Schaden oder Heilung', class: 'mittel', title: Codebuch.wertTipp });
  f.art = auswahl(Codebuch.wertarten, 'tp-', { 'aria-label': 'Art' });
  f.effekt = h('input', { placeholder: 'Effekt (optional)', 'aria-label': 'Effekt' });
  f.dauer = h('input', { placeholder: 'Dauer (optional)', 'aria-label': 'Dauer des Effekts', class: 'mittel', title: Codebuch.dauerTipp });
  f.kommentar = h('input', { placeholder: 'Kommentar, nur SL (optional)', 'aria-label': 'Kommentar zum Effekt' });
  f.runde = h('input', { class: 'kurz', 'aria-label': 'Für Runde', title: 'Für Nachträge: Runde, in der die Aktion im Spiel passiert ist' });
  f.zielEl = h('div', { class: 'marken' }); f.augeEl = h('span', {});
  return h('form', { class: 'tafel aktion', 'aria-label': 'Aktion eintragen', onsubmit: e => {
    e.preventDefault();
    const c = aktiver(), dauer = L.parseDauer(f.dauer.value), wert = f.wert.value.trim(), r = f.runde.value.trim();
    if (dauer === undefined) return melde('Dauer bitte als „3“, „10 min“ oder „1 h“ angeben.', 'fehler');
    if (wert && !(L.zahl(wert) > 0) && !(L.zahl(wert) === null && L.wuerfelwert(wert))) return melde('Der Wert muss eine positive Zahl oder ein Wurf wie „5W10+3“ sein.', 'fehler');
    if (r && !(L.zahl(r) >= 1)) return melde('Die Runde muss eine Zahl ab 1 sein.', 'fehler');
    if (!f.was.value.trim() && !f.effekt.value.trim() && !wert) return melde('Bitte Aktion, Wert oder Effekt eintragen.', 'fehler');
    const flaeche = f.ziele.has('flaeche');
    const hinweise = aendere(() => L.aktion(k, { wer: c && c.id, was: f.was.value.trim(), ziele: [...f.ziele].filter(z => z !== 'flaeche'), flaeche, wert, wertArt: f.art.value, ergebnis: f.ergebnis.value.trim(), geheim: f.geheim ?? undefined, fuerRunde: r || null, effekt: f.effekt.value.trim() ? { name: f.effekt.value.trim(), dauer, kommentar: f.kommentar.value.trim() } : null }), 'ohnePunkte');
    hinweise.forEach(t => melde(t));
    for (const x of ['was', 'ergebnis', 'wert', 'effekt', 'dauer', 'kommentar', 'runde']) f[x].value = '';
    f.ziele.clear(); f.geheim = null; f.was.focus();
  } },
    h('div', { class: 'reihe' }, f.wer, f.was, f.ergebnis, f.wert, f.art), h('div', { class: 'reihe' }, h('span', {}, 'Ziele (optional):'), f.zielEl),
    h('div', { class: 'reihe' }, f.effekt, f.dauer, f.kommentar, h('label', {}, 'Runde (optional) ', f.runde), f.augeEl, h('button', { type: 'submit', class: 'haupt' }, 'Eintragen')));
}
function zeichneAktion() {
  const f = form, c = aktiver();
  f.wer.textContent = c ? c.name + ':' : 'Ohne Char:';
  f.runde.placeholder = 'R' + k.runde;
  for (const z of f.ziele) if (z !== 'flaeche' && !L.finde(k, z)) f.ziele.delete(z);
  const ziel = (id, name, klasse, aus) => knopf(name, () => { if (!f.ziele.delete(id)) f.ziele.add(id); zeichneAktion(); }, { class: 'marke ' + klasse + (aus ? ' ausgefallen' : ''), title: [Codebuch.gruppen[klasse], aus].filter(Boolean).join(', ') || null, 'aria-pressed': String(f.ziele.has(id)) });
  f.zielEl.replaceChildren(...L.ordnung(k).filter(x => x.art === 'char').map(x => ziel(x.id, x.name, x.gruppe, L.besiegt(x) && L.ausfall(x))), ziel('flaeche', 'Fläche', ''));
  const geheim = f.geheim ?? !!(c && c.sichtbarkeit === 'unsichtbar');
  f.augeEl.replaceChildren(auge(geheim, () => { f.geheim = !geheim; zeichneAktion(); }, 'die neue Aktion'));
}

/* ---------- Rechte Felder ---------- */
function statsInhalt() {
  const c = aktiver();
  if (!c) return h('p', { class: 'leer' }, 'Kein Char ausgewählt.');
  if (c.art === 'ereignis') return [h('h3', {}, c.name), c.effekt && h('p', {}, 'Löst aus: ', h('b', {}, c.effekt.name), ' (Dauer ' + (c.effekt.dauer === null ? 'unbegrenzt' : c.effekt.dauer + ' R') + ')'), c.notiz];
  const paar = f => c[f] !== null && h('span', { title: F[f].tipp }, F[f].kurz + ' ', h('b', {}, c[f] + '/' + (c[f + 'Max'] ?? '–')));
  return [h('h3', {}, c.name, ' ', UI.token(c.token), ' ', knopf('Bearbeiten', () => bearbeite(c), { class: 'klein' })),
    h('p', { class: 'zustand' }, Codebuch.gruppen[c.gruppe], L.zustand(c) && ' · ', UI.zustand(L.zustand(c))),
    UI.stats({ werte: L.kampfwerte(c), waffen: c.waffen, ruestung: c.ruestung, faehigkeiten: c.faehigkeiten }, { paare: [paar('tp'), paar('gp')], uebernehmen: (n, schaden) => { form.was.value = n; if (schaden) { form.wert.value = L.wuerfelwert(schaden) ? schaden : ''; form.art.value = 'tp-'; } form.ergebnis.focus(); } }),
    c.notiz && [h('h4', {}, 'Notiz (nur SL)'), h('p', { class: 'notiz' }, c.notiz)]];
}
function zeichneLog() {
  const nr = L.logNummern(k);
  UI.logFuellen(el.felder.log.inhalt, el.log, k.log.map(l => h('li', { class: [l.geheim && 'geheim', l.art !== 'aktion' && 'auto'].filter(Boolean).join(' ') || null },
    auge(l.geheim, () => aendere(() => L.setzeGeheim(k, l.id, !l.geheim)), l.effektId ? 'Eintrag und Effekt' : 'den Eintrag'),
    h('span', {}, h('small', {}, L.logKopf(l, nr[l.id]) + ' '), L.logText(k, l, false), l.von && h('small', {}, ' von ' + l.von)),
    h('span', { class: 'rand' }, l.art === 'aktion' && knopf('✎', () => bearbeiteLog(l), { class: 'klein', 'aria-label': 'Eintrag bearbeiten' }), knopf('✕', () => aendere(() => { k.log = k.log.filter(x => x.id !== l.id); for (const e of k.effekte) if (e.logId === l.id) e.logId = null; }), { class: 'klein', 'aria-label': 'Eintrag löschen' })))));
  el.logLeer.hidden = k.log.length > 0;
}
function effekteInhalt() {
  const alle = k.effekte.map(e => [e, L.effektStatus(k, e)]);
  const zeileE = ([e, s]) => h('li', { class: e.geheim ? 'geheim' : null },
    auge(e.geheim, () => aendere(() => L.setzeGeheim(k, e.id, !e.geheim)), 'Effekt und Eintrag'),
    h('span', {}, h('b', {}, e.name), ' ' + s.text, h('small', {}, ' ' + [e.quelle && L.finde(k, e.quelle) ? 'von ' + L.finde(k, e.quelle).name : '', [...e.ziele.map(z => (L.finde(k, z) || {}).name).filter(Boolean), e.flaeche && 'Fläche'].filter(Boolean).join(', ')].filter(Boolean).join(' → '), e.kommentar && ' · ' + e.kommentar)),
    h('span', { class: 'rand' }, knopf('✎', () => bearbeiteEffekt(e), { class: 'klein', 'aria-label': 'Effekt bearbeiten' }), knopf(e.beendet ? '↺' : '■', () => aendere(() => { const x = k.effekte.find(y => y.id === e.id); x.beendet = !x.beendet; }), { class: 'klein', title: e.beendet ? 'Wieder aktivieren' : 'Beenden' }), knopf('✕', () => aendere(() => { k.effekte = k.effekte.filter(x => x.id !== e.id); }), { class: 'klein', 'aria-label': 'Effekt löschen' })));
  const an = alle.filter(x => x[1].aktiv).sort((a, b) => (a[1].rest ?? 1e9) - (b[1].rest ?? 1e9)), aus = alle.filter(x => !x[1].aktiv);
  const ereignisse = k.kaempfer.filter(c => c.art === 'ereignis').sort((a, b) => (a.nurRunde ?? 0) - (b.nurRunde ?? 0) || b.ini - a.ini);
  const zeileR = c => h('li', { class: [c.sichtbarkeit === 'unsichtbar' && 'geheim', c.nurRunde !== null && c.nurRunde < k.runde && 'vorbei'].filter(Boolean).join(' ') || null },
    h('span', {}, '⏱ ', h('b', {}, c.name), ' ' + (c.nurRunde === null ? 'jede Runde' : 'R' + c.nurRunde) + ', Ini ' + L.iniText(c.ini), c.effekt && ' → ' + c.effekt.name, c.sichtbarkeit !== 'sichtbar' && h('small', {}, ' ' + Codebuch.sichtbarkeit[c.sichtbarkeit].lang)),
    h('span', { class: 'rand' }, knopf('✎', () => ereignisDialog(c), { class: 'klein', 'aria-label': 'Ereignis bearbeiten' }), knopf('✕', () => aendere(() => L.entferne(k, c.id)), { class: 'klein', 'aria-label': 'Ereignis löschen' })));
  return [h('h4', {}, 'Effekte'), an.length ? h('ul', { class: 'log' }, an.map(zeileE)) : h('p', { class: 'leer' }, 'Keine aktiven Effekte.'), aus.length > 0 && h('details', { class: 'alt' }, h('summary', {}, 'Inaktiv (' + aus.length + ')'), h('ul', { class: 'log' }, aus.map(zeileE))),
    h('h4', {}, 'Ereignisse'), ereignisse.length ? h('ul', { class: 'log' }, ereignisse.map(zeileR)) : h('p', { class: 'leer' }, 'Keine Ereignisse.')];
}
const legendeInhalt = () => UI.legende.kurz(k.kaempfer.filter(c => L.findetStatt(c, k.runde)).map(c => ({ ...c, ausruestung: { waffen: L.waffenarten(c), klasse: L.ruestungsklasse(c) }, tot: L.ausfall(c) === 'tot', besiegt: L.besiegt(c), verborgen: c.sichtbarkeit !== 'sichtbar', dran: c.id === k.amZug })), true);
const INHALT = { stats: statsInhalt, effekte: effekteInhalt, legende: legendeInhalt };

function layoutAnwenden() {
  el.raster.style.setProperty('--links', layout.links + '%');
  const offen = FELDER.filter(([f]) => layout.offen[f]);
  for (const [f] of FELDER) {
    const p = el.felder[f], an = layout.offen[f];
    p.wurzel.hidden = !an; p.marke.hidden = !!an;
    p.wurzel.style.flexGrow = an ? layout.hoehe[f] || 1 : 0;
    p.griff.hidden = !an || offen[offen.length - 1][0] === f;
  }
  el.leiste.hidden = offen.length === FELDER.length;
}
const klappe = f => { layout.offen[f] = !layout.offen[f]; speicher.schreib('layout', layout); const fokus = [el.felder[f].kopf, el.felder[f].marke].includes(document.activeElement); layoutAnwenden(); if (fokus) el.felder[f][layout.offen[f] ? 'kopf' : 'marke'].focus(); };
function ziehen(griff, start) {
  griff.addEventListener('pointerdown', e => {
    e.preventDefault(); griff.setPointerCapture(e.pointerId);
    const bewege = start(e), stopp = () => { griff.removeEventListener('pointermove', bewege); speicher.schreib('layout', layout); };
    griff.addEventListener('pointermove', bewege); griff.addEventListener('pointerup', stopp, { once: true }); griff.addEventListener('pointercancel', stopp, { once: true });
  });
}
function felderBauen() {
  const felder = FELDER.map(([f, titel], i) => {
    const kopf = knopf([h('kbd', {}, i + 1), ' ' + titel], () => klappe(f), { class: 'feldkopf', title: 'Einklappen, Taste ' + (i + 1), 'aria-expanded': 'true' }), inhalt = h('div', { class: 'feldinhalt', tabindex: 0, 'aria-label': titel }), griff = h('div', { class: 'griff quer', title: 'Höhe ändern' });
    ziehen(griff, e => {
      const offen = FELDER.map(x => x[0]).filter(x => layout.offen[x]), unten = offen[offen.indexOf(f) + 1], a = el.felder[f].wurzel.offsetHeight, b = el.felder[unten].wurzel.offsetHeight, summe = (layout.hoehe[f] || 1) + (layout.hoehe[unten] || 1);
      return m => { const t = Math.min(0.9, Math.max(0.1, (a + m.clientY - e.clientY) / (a + b))); layout.hoehe[f] = summe * t; layout.hoehe[unten] = summe * (1 - t); layoutAnwenden(); };
    });
    const marke = knopf([h('kbd', {}, i + 1), ' ' + titel], () => klappe(f), { class: 'feldmarke', title: 'Ausklappen, Taste ' + (i + 1), 'aria-expanded': 'false' });
    el.felder[f] = { kopf, marke, inhalt, griff, wurzel: h('section', { class: 'tafel klappfeld' }, kopf, inhalt, griff) };
    return el.felder[f].wurzel;
  });
  // eingeklappte Felder liegen als Knöpfe in einer gemeinsamen Zeile
  el.leiste = h('div', { class: 'feldleiste' }, FELDER.map(([f]) => el.felder[f].marke));
  return [felder, el.leiste];
}

/* ---------- Sitzung ---------- */
function sitzungOeffnen(s) {
  sitzung = { ...s, verbindung: ['peer', 'mqtt'].includes(s.verbindung) ? s.verbindung : 'beide' };
  speicher.schreib('sitzung', { ...sitzung, offen: true });
  raum = Netz.oeffneRaum({ ...sitzung, hole: () => L.spielerSicht(k), aktion: (von, daten) => { let q; aendere(() => { q = L.spielerAktion(k, daten, von); }, 'ohnePunkte'); return q; }, melde: m => { netz = m; zeichneNetz(); } });
}
function zeichneNetz() {
  el.netz.replaceChildren(h('span', { class: 'punkt' + (netz.offen ? ' an' : '') }), raum ? (netz.offen ? 'Raum offen · ' + netz.personen.length + ' verbunden' : netz.text) : 'Sitzung öffnen');
  if (el.sitzungsliste) el.sitzungsliste.replaceChildren(h('p', {}, netz.text), h('ul', {}, netz.personen.map(p => h('li', {}, p.name, h('small', {}, ' ' + p.weg)))), h('p', { class: 'hinweis notiz' }, (netz.wege || []).join('\n')));
}
function sitzungDialog() {
  if (raum) {
    const link = location.href.split('#')[0] + '#raum=' + encodeURIComponent(sitzung.raum) + '&verbindung=' + sitzung.verbindung, kopiere = async t => { try { await navigator.clipboard.writeText(t); melde('Kopiert.'); } catch { melde('Kopieren ging nicht, bitte von Hand markieren.', 'fehler'); } };
    const d = dialog('Offene Sitzung', [
      feld('Link', h('input', { value: link, readonly: true, onfocus: e => e.target.select() })), feld('Raum', h('input', { value: sitzung.raum, readonly: true })), feld('Passwort', h('input', { value: sitzung.passwort, readonly: true, onfocus: e => e.target.select() })),
      h('div', { class: 'reihe' }, knopf('Einladung kopieren', () => kopiere('Combat Manager: ' + link + '\nPasswort: ' + sitzung.passwort), { class: 'haupt' }), knopf('Sitzung schließen', () => { raum.schliesse(); raum = null; speicher.schreib('sitzung', { ...sitzung, offen: false }); d.close(); zeichneNetz(); })),
      el.sitzungsliste = h('div', {}), h('p', { class: 'hinweis' }, 'Dieser Tab muss während der Sitzung offen bleiben.')]);
    zeichneNetz(); return;
  }
  if (!window.crypto?.subtle) return melde('Sitzungen brauchen https://. Bitte die veröffentlichte Seite öffnen.', 'fehler');
  const alt = speicher.lies('sitzung') || {}, r = h('input', { value: alt.raum || Netz.zufall(8), required: true }), p = h('input', { value: alt.passwort || Netz.zufall(10), required: true, minlength: 8 });
  const verbindung = auswahl([['beide', 'PeerJS zuerst, MQTT als Backup'], ['peer', 'Nur PeerJS/WebRTC'], ['mqtt', 'Nur MQTT']], alt.verbindung || 'beide');
  dialog('Sitzung öffnen', [feld('Raum', r), feld('Passwort (mindestens 8 Zeichen)', p), feld('Verbindungsweg', verbindung),
    h('p', { class: 'hinweis' }, 'Bei PeerJS kontaktiert dein Browser den PeerServer 0.peerjs.com zur Signalisierung. Für WebRTC können außerdem Google STUN und PeerJS TURN-Server kontaktiert werden. Dabei werden Verbindungsdaten verarbeitet; Teilnehmende können gegenseitig ihre IP-Adressen erkennen. MQTT nutzt den öffentlichen Broker broker.emqx.io. Die übertragenen Inhalte sind verschlüsselt, der Broker sieht aber Verbindungs- und Verkehrsdaten. Bei beiden Wegen startet MQTT nach sechs Sekunden als Backup. Diese Dienste werden von Drittanbietern betrieben.'),
    h('p', { class: 'hinweis' }, 'Der Verbindungsweg wird im Einladungslink gespeichert. Verwende ein Passwort, das niemand erraten kann.')], () => {
    const raumname = Netz.raumName(r.value);
    if (raumname.length < 4) { melde('Der Raumname braucht mindestens 4 Zeichen (a-z, 0-9).', 'fehler'); return false; }
    sitzungOeffnen({ raum: raumname, passwort: p.value.trim(), verbindung: verbindung.value });
  }, 'Öffnen');
}

/* ---------- Kampf speichern, laden, Einstellungen ---------- */
const laden = () => Ablage.lade(d => { const neu = L.normKampf(d); aendere(() => { k = neu; }, false); gewaehlt = null; melde('Kampf geladen. Undo holt den vorherigen zurück.'); });
const neu = () => frage('Neuen Kampf beginnen?', 'Der aktuelle Kampf wird geleert. Undo holt ihn zurück, solange der Tab offen ist.', () => { aendere(() => { k = { ...L.neuerKampf(), farben: k.farben, spielerEintraege: k.spielerEintraege }; }, false); gewaehlt = null; }, 'Neuer Kampf');
function einstellungen() {
  const name = h('input', { value: k.name, maxlength: 80 }), farben = L.GRUPPEN.map(g => [g, h('input', { type: 'color', value: k.farben[g] })]);
  const darf = h('input', { type: 'checkbox', checked: k.spielerEintraege });
  dialog('Einstellungen', [feld('Name des Kampfs', name), h('label', { class: 'haken' }, darf, 'Spieler:innen dürfen Aktionen eintragen, wenn ein SC oder Verbündeter dran ist'), h('div', { class: 'reihe' }, farben.map(([g, i]) => feld(Codebuch.gruppen[g], i))), knopf('Standardfarben', () => farben.forEach(([g, i]) => { i.value = L.STANDARDFARBEN[g]; })),
    h('p', { class: 'hinweis' }, 'Tasten: N nächster Zug, V vorheriger Zug, 1 bis 5 Felder rechts, Doppelklick auf eine Zeile bearbeitet den Char, Strg+Z Undo, Strg+Y Redo.')], () => { aendere(() => { k.name = name.value.trim(); k.spielerEintraege = darf.checked; for (const [g, i] of farben) k.farben[g] = i.value; }); });
}
const runde = d => aendere(() => { k.runde = Math.max(1, k.runde + d); });

function zeichne() {
  const fokus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.f : null, rollt = el.ini.scrollTop;
  UI.farbenSetzen(k.farben);
  el.ini.style.setProperty('--spalten', el.spalten.breite()); el.spalten.el.style.setProperty('--spalten', el.spalten.breite());
  el.ini.replaceChildren(...L.ordnung(k).filter(c => L.findetStatt(c, k.runde)).map(zeile), k.kaempfer.length ? '' : h('li', { class: 'leer' }, 'Noch keine Chars. Füge oben einen Char hinzu.'));
  el.ini.scrollTop = rollt;
  for (const f in INHALT) { const b = el.felder[f].inhalt, s = b.scrollTop; b.replaceChildren(...[INHALT[f]()].flat(9).filter(Boolean)); b.scrollTop = s; }
  zeichneLog();
  zeichneAktion();
  const c = L.finde(k, k.amZug);
  el.runde.textContent = 'R' + k.runde;
  el.dran.replaceChildren('Dran: ', h('b', {}, c ? c.name : '–'), c && c.sichtbarkeit === 'unsichtbar' ? ' (geheim, Spieler:innen sehen diesen Zug nicht)' : '');
  el.undo.disabled = !zurueck.length; el.redo.disabled = !vor.length;
  if (fokus) { const e = document.querySelector('[data-f="' + CSS.escape(fokus) + '"]'); if (e) e.focus(); }
}

function oeffne(ziel) {
  app = ziel;
  try { const roh = speicher.lies('kampf'); if (roh) k = L.normKampf(roh); } catch (e) { melde(e.message, 'fehler'); }
  el.spalten = UI.spalten('sl', { token: '2.9rem', name: 'minmax(7.5rem,1.6fr)', tp: '6.3rem', gp: '6.1rem', zustand: 'minmax(4.6rem,1fr)', ausruestung: 'minmax(4.8rem,.8fr)', ini: '3.6rem', sicht: '6.6rem' }, '1.6rem', () => plane());
  // Doppelklick öffnet das Formular. In Zahlenfeldern markiert er weiter den Text.
  el.ini = h('ol', { class: 'ini', ondblclick: e => {
    const z = e.target.closest('.zeile'), c = z && L.finde(k, z.dataset.id);
    if (!c || e.target.closest('button,select,details') || (e.target.matches('input') && !e.target.closest('.name'))) return;
    e.preventDefault(); document.activeElement.blur(); gewaehlt = c.id; plane(); bearbeite(c);
  } }); el.runde = h('strong', {}); el.dran = h('span', { class: 'dran' }); el.netz = knopf('', sitzungDialog, { class: 'netz' });
  el.undo = knopf('Undo', undo, { title: 'Strg+Z' }); el.redo = knopf('Redo', redo, { title: 'Strg+Y oder Strg+Umschalt+Z' });
  const trenner = h('div', { class: 'griff laengs', title: 'Breite ändern' });
  ziehen(trenner, () => m => { const r = el.raster.getBoundingClientRect(); layout.links = Math.min(80, Math.max(30, (m.clientX - r.left) / r.width * 100)); layoutAnwenden(); });
  el.raster = h('div', { class: 'raster' }, h('div', { class: 'links' }, h('section', { class: 'tafel wachse', 'aria-label': 'Ini-Reihenfolge', onclick: e => { if (gewaehlt && !e.target.closest('.zeile,.legende') && e.target.isConnected) { gewaehlt = null; plane(); } } }, el.spalten.el, el.ini), aktionsformular()), trenner, h('div', { class: 'rechts' }, felderBauen()));
  app.replaceChildren(h('div', { class: 'sl' },
    h('header', { class: 'kopf' }, knopf('+ Char', neuerChar), knopf('Datenbank', () => Datenbank.oeffne((v, n, ini) => { const c = aendere(() => L.inKampf(k, v, n, ini)); melde(c.map(x => x.name + ' (Ini ' + x.ini + ')').join(', ') + ' hinzugefügt.'); }), { title: 'Chars, Waffen und Rüstung' }), knopf('+ Ereignis', () => ereignisDialog(null)),
      h('span', { class: 'gruppe' }, knopf('Speichern', () => Ablage.speichere(k), { title: 'Kampf als Datei sichern: im Session-Ordner, sonst als Download' }), knopf('Laden', laden), knopf('Neu', neu)), h('span', { class: 'gruppe' }, el.undo, el.redo),
      h('span', { class: 'gruppe rundenwahl' }, knopf('-1', () => runde(-1), { 'aria-label': 'Runde zurück' }), el.runde, knopf('+1', () => runde(1), { 'aria-label': 'Runde vor' })),
      h('span', { class: 'gruppe' }, el.netz, knopf('Spielerfenster', () => window.open(location.href.split('#')[0] + '#tisch', 'cm-tisch', 'width=1100,height=750'), { title: 'Für den zweiten Bildschirm' }), knopf('⚙', einstellungen, { 'aria-label': 'Einstellungen' }))),
    el.raster, h('footer', { class: 'fuss' }, knopf('‹ Vorheriger Zug', voriger, { title: 'Taste V' }), el.dran, knopf('Nächster Zug ›', naechster, { class: 'haupt', title: 'Taste N' }))));
  el.log = h('ol', { class: 'log' }); el.logLeer = h('p', { class: 'leer' }, 'Noch keine Aktionen.'); el.felder.log.inhalt.append(el.logLeer, el.log); UI.logHaften(el.felder.log.inhalt);
  el.felder.regeln.inhalt.append(h('div', { class: 'regeln' }, UI.markdown(window.KURZREGELN)));
  layoutAnwenden();
  sendeTisch = Netz.tischSender(() => L.spielerSicht(k)); sendeTisch();
  zeichne(); zeichneNetz();
  const s = speicher.lies('sitzung');
  if (s && s.offen && window.crypto?.subtle) sitzungOeffnen({ raum: s.raum, passwort: s.passwort, verbindung: s.verbindung });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,textarea,select,dialog') || document.querySelector('dialog[open]')) return;
    const t = e.key.toLowerCase();
    if (e.ctrlKey || e.metaKey) { if (t === 'z' && !e.shiftKey) { e.preventDefault(); undo(); } else if (t === 'y' || t === 'z') { e.preventDefault(); redo(); } return; }
    if (e.altKey) return;
    if (t === 'n') naechster(); else if (t === 'v') voriger(); else if (FELDER[t - 1]) klappe(FELDER[t - 1][0]);
  });
  document.addEventListener('click', e => { for (const d of document.querySelectorAll('.menue[open]')) if (!d.contains(e.target)) d.open = false; });
  addEventListener('storage', e => { if (e.key === 'cm.kampf') melde('Der Kampf wurde in einem anderen Tab geändert. Bitte nur einen SL-Tab benutzen.', 'fehler'); });
}
window.SL = { oeffne };
})();
