/* Char-Formular und Char-Datenbank. Die Datenbank liegt nur in diesem Browser. */
(function () {
'use strict';
const { h, knopf, feld, auswahl, dialog, melde } = UI, F = Codebuch.felder;
let db = Logik.normDb(VORGABEN.chars); // gilt, bis im Browser eine eigene Char-DB liegt
try { const roh = UI.speicher.lies('db'); if (roh) db = Logik.normDb(roh); } catch (e) { melde(e.message, 'fehler'); }
const sichere = () => UI.speicher.schreib('db', db);

function listeneditor(titel, eintraege, spalten) {
  const box = h('div', { class: 'listeneditor' });
  const zeile = e => {
    const felder = spalten.map(([k, t, typ]) => typ === 'haken' ? h('label', { class: 'haken' }, h('input', { type: 'checkbox', checked: !!e[k], 'data-k': k }), t) : h('input', { 'aria-label': t, placeholder: t, value: e[k] ?? '', 'data-k': k, class: typ || null, inputmode: typ === 'kurz' && k !== 'schaden' ? 'numeric' : null }));
    const z = h('div', { class: 'reihe' }, felder, knopf('✕', () => z.remove(), { 'aria-label': 'Entfernen', class: 'klein' }));
    return z;
  };
  box.append(...eintraege.map(zeile));
  return {
    el: h('fieldset', {}, h('legend', {}, titel), box, knopf('+ Zeile', () => { const z = zeile({}); box.append(z); z.querySelector('input').focus(); }, { class: 'klein' })),
    lies: () => [...box.children].map(z => Object.fromEntries([...z.querySelectorAll('input')].map(i => [i.dataset.k, i.type === 'checkbox' ? i.checked : i.value.trim()]))).filter(e => e.name),
  };
}

/* Formular für Datenbank und Kampf. imKampf blendet Ini und Sichtbarkeit ein. */
function formular(c, { imKampf = false, titel, fertig }) {
  const ein = {}, zahlfeld = k => feld(F[k].kurz, ein[k] = h('input', { value: c[k] ?? '', class: 'kurz', inputmode: 'text' }), F[k].tipp || F[k].lang);
  ein.name = h('input', { value: c.name === 'Unbenannt' ? '' : c.name, required: true, maxlength: 80 });
  ein.gruppe = auswahl(Object.entries(Codebuch.gruppen), c.gruppe);
  ein.notiz = h('textarea', { rows: 3 }); ein.notiz.value = c.notiz;
  const haken = (optionen, gewaehlt) => { const el = optionen.map(([w, t]) => h('label', { class: 'haken' }, h('input', { type: 'checkbox', value: w, checked: gewaehlt.includes(w) }), t)); return { el, lies: () => el.map(l => l.firstChild).filter(i => i.checked).map(i => i.value) }; };
  const token = UI.tokenwahl(c.token);
  const kategorien = haken([...new Set([...Codebuch.kategorien, ...c.kategorien])].map(k => [k, k]), c.kategorien);
  const waffen = Ausruestung.editor('waffen', c.waffen), ruestung = Ausruestung.editor('ruestung', c.ruestung, { titel: 'Rüstung (RM wird berechnet: RW/3, meisterhaft RW/6)' });
  const faehigkeiten = listeneditor('Fertigkeiten und Zauber', c.faehigkeiten, [['name', 'Name'], ['wert', 'FW', 'kurz'], ['hinweis', 'Anmerkung']]);
  const unfaehig = h('input', { type: 'checkbox', checked: !!c.handlungsunfaehig }), summe = h('p', { class: 'hinweis' });
  const rechne = () => {
    const w = Logik.kampfwerte(Logik.normKaempfer({ ...c, handlungsunfaehig: unfaehig.checked, ruestung: ruestung.lies(), ...Object.fromEntries(['tp', 'gp', 'handeln', 'ruestungswert', 'ruestungsmalus'].map(k => [k, ein[k].value])) }));
    summe.textContent = 'Zusammen mit den Rüstungsteilen: RW ' + (w.ruestungswert ?? '–') + ', RM ' + (w.ruestungsmalus ?? '–') + ', SW ' + (w.sw ?? '–') + '. Leere Felder gelten als unbekannt, nicht als 0.';
  };
  const eigene = h('input', { type: 'checkbox', checked: !!c.farbe }), farbe = h('input', { type: 'color', value: c.farbe || Logik.STANDARDFARBEN[c.gruppe], 'aria-label': 'Farbe', oninput: () => { eigene.checked = true; } });
  const zeige = {}, beruehrt = new Set();
  if (imKampf) for (const z of Logik.ZEIGE) zeige[z] = h('input', { type: 'checkbox', checked: c.zeige[z], onchange: () => beruehrt.add(z) });
  ein.gruppe.addEventListener('change', () => {
    if (!eigene.checked) farbe.value = Logik.STANDARDFARBEN[ein.gruppe.value];
    const s = Logik.standardZeige(ein.gruppe.value);
    if (imKampf) for (const z of Logik.ZEIGE) if (!beruehrt.has(z)) zeige[z].checked = s[z];
  });
  const d = dialog(titel, [
    h('div', { class: 'reihe' }, feld('Name', ein.name), feld('Gruppe', ein.gruppe), h('label', { class: 'haken' }, eigene, 'Eigene Farbe ', farbe), imKampf && zahlfeld('ini')),
    h('div', { class: 'reihe' }, ['tp', 'tpMax', 'gp', 'gpMax', 'handeln', 'ruestungswert', 'ruestungsmalus'].map(zahlfeld)),
    summe, imKampf && h('label', { class: 'haken', title: 'Dann zählt beim SW nur der Rüstungswert.' }, unfaehig, 'handlungsunfähig (z.B. gefesselt)'), token.el, waffen.el, ruestung.el, faehigkeiten.el,
    imKampf && h('fieldset', {}, h('legend', {}, 'Für Spieler:innen sichtbar'), Logik.ZEIGE.map(z => h('label', { class: 'haken' }, zeige[z], Codebuch.zeige[z])), h('p', { class: 'hinweis' }, 'Ohne „Werte und Zahlen“ sehen Spieler:innen von Waffen, Rüstung und Fertigkeiten nur die Namen.')),
    h('fieldset', {}, h('legend', {}, 'Kategorien'), kategorien.el), feld(F.notiz.lang, ein.notiz),
  ], () => {
    const t0 = token.lies();
    if (t0 === undefined) return false;
    const n = { ...c, name: ein.name.value.trim(), gruppe: ein.gruppe.value, notiz: ein.notiz.value, token: t0, handlungsunfaehig: unfaehig.checked, kategorien: kategorien.lies(), waffen: waffen.lies(), faehigkeiten: faehigkeiten.lies(), ruestung: ruestung.lies(), farbe: eigene.checked ? farbe.value : null };
    for (const k of ['tp', 'tpMax', 'gp', 'gpMax', 'handeln', 'ruestungswert', 'ruestungsmalus', ...(imKampf ? ['ini'] : [])]) {
      const t = ein[k].value.trim();
      if (t && Logik.zahl(t) === null) { melde(F[k].kurz + ' muss eine Zahl sein.', 'fehler'); ein[k].focus(); return false; }
      n[k] = Logik.zahl(t);
    }
    if (imKampf) n.zeige = Object.fromEntries(Logik.ZEIGE.map(z => [z, zeige[z].checked]));
    return fertig(imKampf ? Logik.normKaempfer(n) : Logik.normChar(n));
  });
  d.classList.add('breit');
  for (const x of ['input', 'click', 'change']) d.addEventListener(x, () => { if (d.isConnected) rechne(); });
  rechne();
}

function speichereChar(c) {
  const neu = Logik.normChar({ ...c, id: null }), alt = db.chars.find(x => x.name.toLowerCase() === neu.name.toLowerCase());
  const ablegen = () => { sichere(); melde(neu.name + ' liegt in der Char-DB.'); };
  if (!alt) { db.chars.push(neu); ablegen(); return; }
  UI.frage('Eintrag ersetzen?', '„' + alt.name + '“ gibt es in der Char-DB schon. Mit den Werten aus dem Kampf überschreiben?', () => { db.chars[db.chars.indexOf(alt)] = { ...neu, id: alt.id }; ablegen(); }, 'Überschreiben');
}

function oeffne(inDenKampf) {
  const suche = h('input', { type: 'search', placeholder: 'Suchen …', 'aria-label': 'Chars suchen', oninput: () => zeichne() });
  const filter = new Set(), filterEl = h('div', { class: 'marken' }), listeEl = h('ul', { class: 'dbliste' });
  function zeichne() {
    const alle = [...new Set([...Codebuch.kategorien, ...db.chars.flatMap(c => c.kategorien)])].filter(k => db.chars.some(c => c.kategorien.includes(k)));
    filterEl.replaceChildren(...alle.map(k => knopf(k, () => { if (!filter.delete(k)) filter.add(k); zeichne(); }, { class: 'klein', 'aria-pressed': String(filter.has(k)) })));
    const treffer = db.chars.filter(c => (!filter.size || c.kategorien.some(k => filter.has(k))) && Logik.passt(suche.value, c.name)).sort((a, b) => a.name.localeCompare(b.name, 'de'));
    listeEl.replaceChildren(...treffer.map(c => {
      const anzahl = h('input', { type: 'number', min: 1, max: 30, value: 1, class: 'kurz', 'aria-label': 'Anzahl ' + c.name });
      const ini = h('input', { class: 'kurz', placeholder: 'würfeln', 'aria-label': 'Ini ' + c.name, title: 'Leer lassen, um 1W10 + Handeln - RM zu würfeln' });
      return h('li', { class: 'zeile ' + c.gruppe }, h('span', { class: 'name' }, UI.token(c.token), c.name, ' ', UI.ausruestung({ waffen: Logik.waffenarten(c), klasse: Logik.ruestungsklasse(c) }), h('small', {}, ' ' + c.kategorien.join(', '))),
        h('span', { class: 'reihe' }, h('label', {}, 'Anzahl ', anzahl), h('label', {}, 'Ini ', ini),
          knopf('In den Kampf', () => {
            if (ini.value.trim() && Logik.zahl(ini.value) === null) { melde('Ini muss eine Zahl sein.', 'fehler'); return; }
            inDenKampf(c, Math.max(1, Math.min(30, Math.round(Logik.zahl(anzahl.value) ?? 1))), Logik.zahl(ini.value));
          }, { class: 'haupt' }),
          knopf('Bearbeiten', () => formular(c, { titel: 'Char bearbeiten', fertig: n => { db.chars[db.chars.findIndex(x => x.id === c.id)] = n; sichere(); zeichne(); } })),
          knopf('Export', () => UI.herunterladen('char_' + UI.dateiname(c.name) + '.json', { schemaVersion: Logik.SCHEMA, art: 'char', ...c })),
          knopf('✕', () => UI.frage('Char löschen?', '„' + c.name + '“ wird aus der Char-DB gelöscht.', () => { db.chars = db.chars.filter(x => x.id !== c.id); sichere(); zeichne(); }, 'Löschen'), { 'aria-label': c.name + ' löschen' })));
    }));
    if (!treffer.length) listeEl.append(h('li', { class: 'leer' }, db.chars.length ? 'Kein Treffer.' : 'Die Char-DB ist leer. Lege einen Char an oder importiere eine Datei.'));
  }
  const importiere = d => {
    const einzeln = d && !Array.isArray(d) && !d.chars && typeof d.name === 'string' && !d.kaempfer;
    const neu = einzeln ? [Logik.ohneDoppelt(Logik.normChar(d), d.schemaVersion)] : Logik.normDb(d).chars;
    for (const c of neu) { const i = db.chars.findIndex(x => x.id === c.id); if (i >= 0) db.chars[i] = c; else db.chars.push(c); }
    sichere(); zeichne(); melde(neu.length + (neu.length === 1 ? ' Char' : ' Chars') + ' importiert. Einträge mit gleicher ID wurden ersetzt.');
  };
  dialog('Char-Datenbank', [
    h('div', { class: 'reihe' }, suche, knopf('+ Neuer Char', () => formular(Logik.normChar({}), { titel: 'Neuer Char', fertig: n => { db.chars.push(n); sichere(); zeichne(); } }), { class: 'haupt' }),
      knopf('Importieren', () => UI.dateiWaehlen(importiere)), knopf('DB exportieren', () => UI.herunterladen('db_chars.json', db)),
      knopf('Beispiele laden', () => importiere(VORGABEN.chars), { title: 'Beispiel-Chars ergänzen, eigene bleiben erhalten' }),
      h('span', { class: 'gruppe' }, knopf('Waffen-DB', () => Ausruestung.oeffne('waffen')), knopf('Rüstungs-DB', () => Ausruestung.oeffne('ruestung')))),
    filterEl, listeEl, h('p', { class: 'hinweis' }, 'Die Char-DB liegt nur in diesem Browser. Exportiere sie regelmäßig als Datei.')]).classList.add('breit');
  zeichne();
}
window.CharDb = { oeffne, formular, speichereChar };
})();
