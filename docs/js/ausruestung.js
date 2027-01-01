/* Waffen und Rüstung als Tabelle: eine Zeile je Angriff bzw. Rüstungsteil. Genutzt im Char-Formular und in der Datenbank. */
(function () {
'use strict';
const { h, knopf, auswahl } = UI;
const ARTEN = {
  waffen: { titel: 'Waffe', gruppe: 'kategorie', gruppen: Object.fromEntries(Object.entries(Codebuch.waffenkategorien).map(([k, w]) => [k, w.lang])), norm: Logik.normWaffe,
    spalten: [['name', 'Waffe'], ['kategorie', 'Typ'], ['aname', 'Angriff'], ['wert', 'AW'], ['schaden', 'Schaden'], ['eigenschaften', 'Eigenschaften'], ['hinweis', 'Anmerkung']] },
  ruestung: { titel: 'Rüstungsteil', gruppe: 'slot', gruppen: Codebuch.slots, norm: Logik.normRuestung,
    spalten: [['name', 'Rüstungsteil'], ['slot', 'Slot'], ['rw', 'RW'], ['meisterhaft', 'meisterhaft'], ['eigenschaften', 'Eigenschaften'], ['hinweis', 'Anmerkung']] },
};
const neuerAngriff = () => ({ name: '', wert: null, schaden: '', eigenschaften: [] });
/* Mittlerer Schaden, damit 5W6 vor 3W10+20 einsortiert wird */
const mittel = t => { const m = String(t).match(/^\s*(\d*)\s*[wd]\s*(\d+)\s*([+-]\s*\d+)?/i); return m ? Number(m[1] || 1) * (Number(m[2]) + 1) / 2 + Number((m[3] || '0').replace(/\s/g, '')) : Logik.zahl(t); };
const SORTWERT = {
  name: e => e.name.toLowerCase(), hinweis: e => e.hinweis.toLowerCase(), kategorie: (e, a) => a.gruppen[e.kategorie] || null, slot: (e, a) => a.gruppen[e.slot] || null, rw: e => Logik.zahl(e.rw), meisterhaft: e => (e.meisterhaft ? 0 : 1),
  aname: e => e.angriffe.map(x => x.name.toLowerCase()).find(Boolean) || null, schaden: e => max(e.angriffe.map(x => mittel(x.schaden))),
  eigenschaften: e => [e, ...(e.angriffe || [])].flatMap(x => x.eigenschaften || []).map(x => x.toLowerCase()).sort()[0] || null,
};
const max = l => { const z = l.filter(x => x !== null); return z.length ? Math.max(...z) : null; };

/* Eigenschaften als Marken: [+] öffnet die Auswahl, Felder nur für Eigenschaften mit Stärke X */
function eigenschaften(o, geaendert) {
  const el = h('span', { class: 'eigenschaften' });
  const setze = (neu, fokus) => { o.eigenschaften = neu; zeichne(); geaendert(); const f = el.querySelector(fokus); if (f) f.focus(); };
  function zeichne() {
    const da = o.eigenschaften.map(Codebuch.eigenschaft), frei = Object.keys(Codebuch.eigenschaften).filter(n => !da.some(d => d.name === n));
    el.replaceChildren(...da.map((d, i) => h('span', { class: 'eigenschaft', title: d.text || null }, d.name,
      (Codebuch.eigenschaften[d.name] || {}).x && h('input', { class: 'xwert', inputmode: 'numeric', maxlength: 3, placeholder: 'X', value: d.wert, 'aria-label': d.name + ' X', oninput: e => { e.target.value = e.target.value.replace(/\D/g, ''); o.eigenschaften[i] = d.name + (e.target.value ? ' ' + Number(e.target.value) : ''); }, onchange: geaendert }),
      h('button', { type: 'button', class: 'weg', 'aria-label': d.name + ' entfernen', onclick: () => setze(o.eigenschaften.filter((_, j) => j !== i), '.dazu') }, '✕'))),
      frei.length ? h('select', { class: 'dazu', title: 'Eigenschaft hinzufügen', 'aria-label': 'Eigenschaft hinzufügen', onchange: e => setze([...o.eigenschaften, e.target.value], '.eigenschaft:last-of-type .xwert') }, h('option', { value: '' }, '+'), frei.map(n => h('option', { value: n, title: Codebuch.eigenschaften[n].text }, n))) : '');
  }
  zeichne();
  return el;
}

/* db: true zeigt Sortierköpfe und Einzelexport, sonst einen Knopf zum Ablegen in der Datenbank */
function tabelle(was, eintraege, { db = false, geaendert = () => {} } = {}) {
  const a = ARTEN[was], el = h('div', { class: 'tabellenrahmen' }), kopf = h('tr', {}), tab = h('table', { class: 'ausruestungstabelle ' + was }, h('thead', {}, kopf));
  let alle = [], sort = { nach: null, ab: false }, sucht = '';
  const norm = db && was === 'waffen' ? Logik.ohneAw : a.norm, spalten = a.spalten.filter(s => !db || s[0] !== 'wert'); // der AW gehört zum Char, nicht in die Datenbank
  const kopie = e => { const n = JSON.parse(JSON.stringify(a.norm(e))); if (was === 'waffen' && !n.angriffe.length) n.angriffe.push(neuerAngriff()); return n; };
  const feld = (o, k, t, attr = {}) => h('input', { 'aria-label': t, placeholder: db ? null : t, value: o[k] ?? '', 'data-k': k, oninput: e => { o[k] = e.target.value; }, onchange: geaendert, ...attr });
  const zahlfeld = (o, k, t) => feld(o, k, t, { class: 'zahl', inputmode: 'numeric', onchange: e => { const w = e.target.value.trim(), n = Logik.zahl(w); if (w && n === null) { UI.melde(t + ' muss eine Zahl sein.', 'fehler'); e.target.value = ''; } o[k] = n; geaendert(); } });
  function gegenstand(e) {
    const el = h('tbody', {}), neu = fokus => { zeichne(); geaendert(); const f = fokus && el.querySelector(fokus); if (f) f.focus(); };
    const gruppe = () => auswahl([['', '–'], ...Object.entries(a.gruppen)], e[a.gruppe] || '', { 'aria-label': was === 'waffen' ? 'Typ' : 'Slot', onchange: x => { e[a.gruppe] = x.target.value || null; neu('select'); } });
    const ende = () => h('td', { class: 'knoepfe' },
      was === 'waffen' && knopf('+ Angriff', () => { e.angriffe.push(neuerAngriff()); neu('tr:last-child input'); }, { title: 'Weiterer Angriff mit eigenem ' + (db ? '' : 'AW, ') + 'Schaden und Eigenschaften', 'aria-label': 'Angriff hinzufügen' }),
      db ? knopf('⤓', () => Daten.exportiereEintrag(was, norm(e)), { title: 'Als JSON exportieren', 'aria-label': e.name + ' exportieren' })
        : knopf('→ DB', () => { const n = was === 'waffen' ? Logik.ohneAw(e) : a.norm(e); if (!n.name) { UI.melde('Der Eintrag braucht einen Namen.', 'fehler'); return; } Daten.lege(was, n); }, { title: 'In die ' + Daten.ARTEN[was].lang + ' übernehmen' + (was === 'waffen' ? ' (ohne AW, der gehört zum Char)' : ''), 'aria-label': 'In Datenbank übernehmen' }),
      knopf('✕', () => { const weg = () => { alle = alle.filter(x => x.e !== e); el.remove(); geaendert(); }; if (db && e.name) UI.frage('Eintrag löschen?', '„' + e.name + '“ wird aus der ' + Daten.ARTEN[was].lang + ' gelöscht.', weg, 'Löschen'); else weg(); }, { title: 'Entfernen', 'aria-label': (e.name || 'Eintrag') + ' entfernen' }));
    function zeichne() {
      const name = feld(e, 'name', a.titel, { maxlength: 80, class: 'breit' });
      if (was === 'ruestung') {
        el.replaceChildren(h('tr', {}, h('td', {}, name), h('td', {}, gruppe()), h('td', {}, zahlfeld(e, 'rw', 'RW')), h('td', { class: 'mitte' }, h('input', { type: 'checkbox', checked: e.meisterhaft, 'aria-label': 'meisterhaft', onchange: x => { e.meisterhaft = x.target.checked; geaendert(); } })), h('td', {}, eigenschaften(e, geaendert)), h('td', {}, feld(e, 'hinweis', 'Anmerkung', { title: e.hinweis || null })), ende()));
        return;
      }
      el.replaceChildren(...e.angriffe.map((x, i) => h('tr', { class: i ? 'folge' : null },
        h('td', {}, !i && h('span', { class: 'mitsymbol' }, UI.zeichen(e.kategorie) || h('span', { class: 'waffe' }), name)), h('td', {}, !i && gruppe()),
        h('td', {}, h('span', { class: 'mitsymbol' }, feld(x, 'name', 'Angriff', { 'data-k': 'aname', placeholder: e.angriffe.length > 1 ? 'z.B. Dorn' : db ? null : 'Angriff' }), e.angriffe.length > 1 && knopf('✕', () => { e.angriffe.splice(i, 1); neu(); }, { class: 'weg', 'aria-label': 'Angriff entfernen', title: 'Angriff entfernen' }))),
        !db && h('td', {}, zahlfeld(x, 'wert', 'AW')), h('td', {}, feld(x, 'schaden', 'Schaden', { class: 'zahl', title: 'z.B. 5W10' })), h('td', {}, eigenschaften(x, geaendert)), h('td', {}, !i && feld(e, 'hinweis', 'Anmerkung', { title: e.hinweis || null })), i ? h('td', {}) : ende())));
    }
    zeichne();
    return { e, el };
  }
  function zeichneKopf() {
    kopf.replaceChildren(...spalten.map(([k, t]) => h('th', { 'aria-sort': sort.nach === k ? (sort.ab ? 'descending' : 'ascending') : null }, db ? knopf(t + (sort.nach === k ? (sort.ab ? ' ▾' : ' ▴') : ''), () => sortiere(k), { title: 'Nach ' + t + ' sortieren' }) : t)), h('th', {}));
  }
  function sortiere(k, ab = sort.nach === k && !sort.ab) {
    sort = { nach: k, ab };
    const w = x => SORTWERT[k](x.e, a), vgl = (x, y) => (typeof x === 'string' ? x.localeCompare(y, 'de') : x - y);
    // leere Werte immer ans Ende
    alle.sort((x, y) => { const p = w(x), q = w(y); return p === null || q === null ? (p === null) - (q === null) : (ab ? -1 : 1) * vgl(p, q) || x.e.name.localeCompare(y.e.name, 'de'); });
    alle.forEach(x => tab.append(x.el)); zeichneKopf();
  }
  function suche(t) {
    sucht = t; const klein = t.trim().toLowerCase();
    for (const x of alle) x.el.hidden = !!klein && !Logik.passt(t, x.e.name) && ![a.gruppen[x.e[a.gruppe]] || '', x.e.hinweis || '', ...[x.e, ...(x.e.angriffe || [])].flatMap(y => y.eigenschaften || [])].some(y => y.toLowerCase().includes(klein));
  }
  const dazu = (e, vorn) => { const x = gegenstand(kopie(e)); if (vorn) { alle.unshift(x); tab.tHead.after(x.el); } else { alle.push(x); tab.append(x.el); } return x; };
  const neuerEintrag = () => { const x = dazu({}, db); x.el.querySelector('[data-k=name]').focus(); geaendert(); };
  const ersetze = l => { for (const x of alle) x.el.remove(); alle = []; l.forEach(e => dazu(e)); if (sort.nach) sortiere(sort.nach, sort.ab); suche(sucht); };
  ersetze(eintraege); zeichneKopf(); if (db) sortiere('name', false);
  el.append(tab);
  return { el, dazu: e => { dazu(e); geaendert(); }, neu: neuerEintrag, ersetze, suche, lies: () => alle.map(x => norm(x.e)).filter(e => e.name) };
}

/* Feld im Char-Formular: Tabelle und Auswahl aus der Datenbank. Eingefügt werden Kopien. */
function editor(was, eintraege, titel) {
  const a = ARTEN[was], t = tabelle(was, eintraege), wahl = h('select', { 'aria-label': (was === 'waffen' ? 'Waffen' : 'Rüstung') + ' aus der Datenbank', onchange: () => { if (wahl.value !== '') t.dazu(db[Number(wahl.value)]); wahl.value = ''; } });
  const db = [...Daten.lies(was)].sort((x, y) => x.name.localeCompare(y.name, 'de'));
  const gruppen = [...Object.entries(a.gruppen), [null, 'Ohne Zuordnung']].map(([k, n]) => [n, db.filter(e => e[a.gruppe] === k)]).filter(g => g[1].length);
  wahl.append(h('option', { value: '' }, 'Aus Datenbank hinzufügen …'), ...gruppen.map(([n, l]) => h('optgroup', { label: n }, l.map(e => h('option', { value: db.indexOf(e) }, e.name)))));
  return { el: h('fieldset', {}, h('legend', {}, titel), t.el, h('div', { class: 'reihe' }, wahl, knopf('+ Eigener Eintrag', t.neu, { class: 'klein' }))), lies: t.lies };
}
window.Ausruestung = { editor, tabelle };
})();
