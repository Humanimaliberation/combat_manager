/* Formular für Chars, im Kampf und in der Char-DB */
(function () {
'use strict';
const { h, knopf, feld, auswahl, dialog, melde } = UI, F = Codebuch.felder;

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
  const ausDb = tab => Datenbank.oeffne({ tab, ausruesten: { name: ein.name.value.trim() || 'Char', waffen: e => { waffen.dazu(e); rechne(); }, ruestung: e => { ruestung.dazu(e); rechne(); } } });
  const waffen = Ausruestung.editor('waffen', c.waffen, 'Waffen', ausDb), ruestung = Ausruestung.editor('ruestung', c.ruestung, 'Rüstung (RM wird berechnet: RW/3, meisterhaft RW/6)', ausDb);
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
  UI.gross(d, 'char');
  for (const x of ['input', 'click', 'change']) d.addEventListener(x, () => { if (d.isConnected) rechne(); });
  rechne();
}

const speichereChar = c => Daten.lege('chars', Logik.normChar({ ...c, id: null }));
window.CharDb = { formular, speichereChar };
})();
