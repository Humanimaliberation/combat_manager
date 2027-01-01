/* Spiellogik ohne Oberfläche. Läuft im Browser (window.Logik) und in Node (Tests). */
(function (wurzel) {
'use strict';

const SCHEMA = 4; // 3: Token statt Typ, Waffen mit Kategorie und mehreren Angriffen. 4: neue Tokens, Eigenschaften je Angriff
const GRUPPEN = ['sc', 'verbuendet', 'gegner'];
const SICHTBARKEITEN = ['sichtbar', 'anonym', 'unsichtbar'];
const GEGNERTOKEN = ['schwerter', 'pfeile', 'speere', 'wolf', 'schaedel', 'schaedel2', 'schaedel3', 'hornschaedel', 'riesenschaedel', 'troll'];
const TOKEN = [...GEGNERTOKEN, 'kreuz', 'auge', 'faust', 'schild', 'zauberstab', 'kapuze', 'hexenhut', 'blaetter', 'fluegel', 'pfote', 'doppelaxt', 'laute'];
const NUMMERIERT = ['schwerter', 'pfeile', 'speere', 'wolf', 'troll'];
const WAFFENKATEGORIEN = ['klingen', 'aexte', 'stangen', 'hybrid', 'nahkampf', 'armbrust', 'bogen', 'schleuder', 'schuss', 'fernkampf'];
const SLOTS = ['kopf', 'rumpf', 'arme', 'beine', 'mantel', 'schild'];
const STANDARDFARBEN = { sc: '#3f7fe0', verbuendet: '#a5dbff', gegner: '#f0862a' };
const LOGARTEN = ['aktion', 'beitritt', 'punkte', 'zustand', 'beginn', 'ende'];
const ZEIGE = ['zustand', 'werte', 'waffen', 'ruestung', 'faehigkeiten'];
const ZAHLFELDER = ['tp', 'tpMax', 'gp', 'gpMax', 'handeln', 'ruestungswert', 'ruestungsmalus'];

const neueId = () => 'x' + Array.from(globalThis.crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
const zahl = w => {
  if (typeof w === 'boolean') return null;
  if (w === null || w === undefined || w === '') return null;
  const n = Number(String(w).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
const text = (w, max = 2000) => (w === null || w === undefined ? '' : String(w)).slice(0, max);
const ausListe = (w, liste, sonst) => (liste.includes(w) ? w : sonst);
const liste = w => (Array.isArray(w) ? w : []);
const farbe = w => (/^#[0-9a-f]{6}$/i.test(w) ? w : null);
const mitLegacy = (o, neu, alt) => Object.prototype.hasOwnProperty.call(o, neu) ? o[neu] : o[alt];

/* Bis Version 2 gab es statt des Tokens einen Typ, in Version 3 Platzhalter. Werte: [Gegner, SC und Verbündete] */
const TOKEN_ALT = { boss: ['hornschaedel', 'fluegel'], fernkampf: ['pfeile', 'pfote'], magie: ['schaedel', 'zauberstab'], nahkampf: ['schwerter', 'schild'], totenkopf: ['schaedel', 'schaedel'], bogen: ['pfeile', 'pfote'], stern: ['schaedel', 'zauberstab'], krone: ['hornschaedel', 'fluegel'] };
function normToken(c) {
  const alt = s => (TOKEN_ALT[s] || [])[c.gruppe === 'sc' || c.gruppe === 'verbuendet' ? 1 : 0];
  const roh = c.token === undefined ? ['boss', 'fernkampf', 'magie', 'nahkampf'].find(t => liste(c.typen).includes(t)) : c.token && c.token.symbol;
  const symbol = TOKEN.includes(roh) ? roh : alt(roh), n = zahl(c.token && c.token.nummer);
  if (!symbol) return null;
  return { symbol, nummer: NUMMERIERT.includes(symbol) && n !== null && n >= 1 && n <= 99 ? Math.round(n) : null };
}
function roemisch(n) {
  let t = '';
  for (const [w, z] of [[90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]) while (n >= w) { t += z; n -= w; }
  return t;
}
const namen = w => [...new Set(liste(w).map(e => text(e, 40).trim()).filter(Boolean))];
function normWaffe(w) {
  w = w && typeof w === 'object' ? w : {};
  // bis Version 2 standen AW und Schaden direkt an der Waffe, bis Version 3 auch die Eigenschaften
  const alle = namen(w.eigenschaften);
  const angriffe = (Array.isArray(w.angriffe) && (w.angriffe.length || !alle.length) ? w.angriffe : [{ wert: w.wert, schaden: w.schaden }]).map(a => { a = a || {}; return { name: text(a.name, 40), wert: zahl(a.wert), schaden: text(a.schaden, 40), eigenschaften: namen([...alle, ...liste(a.eigenschaften)]) }; });
  return { name: text(w.name, 80), kategorie: ausListe(w.kategorie, WAFFENKATEGORIEN, null), unikat: !!w.unikat, angriffe: angriffe.filter(a => a.name || a.wert !== null || a.schaden || a.eigenschaften.length), hinweis: text(w.hinweis, 200) };
}
/* Waffe in der Datenbank: ohne AW, der gehört zum Char */
function ohneAw(w) {
  const n = normWaffe(w);
  n.angriffe = n.angriffe.map(a => ({ name: a.name, schaden: a.schaden, eigenschaften: a.eigenschaften })).filter(a => a.name || a.schaden || a.eigenschaften.length);
  return n;
}
function normRuestung(t) {
  t = t && typeof t === 'object' ? t : {};
  return { name: text(t.name, 80), slot: ausListe(t.slot, SLOTS, null), unikat: !!t.unikat, rw: zahl(mitLegacy(t, 'rw', 'rb')), meisterhaft: !!t.meisterhaft, eigenschaften: namen(t.eigenschaften), hinweis: text(t.hinweis, 200) };
}

/* ---------- Daten prüfen und vereinheitlichen (auch für importierte Dateien) ---------- */

function normChar(c) {
  c = c && typeof c === 'object' ? c : {};
  const gruppe = ausListe(c.gruppe, GRUPPEN, 'gegner');
  const n = {
    id: text(c.id, 40) || neueId(),
    name: text(c.name, 80) || 'Unbenannt',
    gruppe,
    kategorien: liste(c.kategorien).map(k => text(k, 40)),
    token: normToken(c),
    waffen: liste(c.waffen).map(normWaffe),
    faehigkeiten: liste(c.faehigkeiten).map(f => ({ name: text(f && f.name, 80), wert: zahl(f && f.wert), hinweis: text(f && f.hinweis, 200) })),
    ruestung: liste(c.ruestung).map(normRuestung),
    farbe: farbe(c.farbe),
    notiz: text(c.notiz),
  };
  for (const f of ZAHLFELDER) n[f] = zahl(f === 'ruestungswert' ? mitLegacy(c, 'ruestungswert', 'ruestungsbonus') : c[f]);
  return n;
}

/* Was Spieler:innen standardmäßig sehen: bei Gegnern nur Zustand sowie Waffen und Rüstung ohne Zahlen */
const standardZeige = gruppe => ({ zustand: true, werte: gruppe !== 'gegner', waffen: true, ruestung: true, faehigkeiten: gruppe !== 'gegner' });

function normKaempfer(c) {
  const n = normChar(c);
  n.art = c && c.art === 'ereignis' ? 'ereignis' : 'char';
  n.ini = zahl(c && c.ini) ?? 0;
  n.nurRunde = zahl(c && c.nurRunde);
  n.handlungsunfaehig = !!(c && c.handlungsunfaehig);
  const e = n.art === 'ereignis' && c.effekt && text(c.effekt.name, 80).trim() ? c.effekt : null;
  n.effekt = e ? { name: text(e.name, 80).trim(), dauer: zahl(e.dauer), ziele: liste(e.ziele).map(z => text(z, 40)), flaeche: !!e.flaeche, kommentar: text(e.kommentar, 500) } : null;
  n.ausgeloest = zahl(c && c.ausgeloest); // Runde, in der der Effekt zuletzt ausgelöst wurde
  n.sichtbarkeit = ausListe(c && c.sichtbarkeit, SICHTBARKEITEN, 'sichtbar');
  n.zeige = standardZeige(n.gruppe);
  if (c && c.zeige && typeof c.zeige === 'object') { for (const z of ZEIGE) if (typeof c.zeige[z] === 'boolean') n.zeige[z] = c.zeige[z]; }
  else if (c) { // Dateien aus Version 1. Waffen von Gegnern waren dort verborgen und bleiben es.
    if (c.zeigeZustand === false) n.zeige.zustand = false;
    if (c.zeigeStats === true) n.zeige.werte = n.zeige.faehigkeiten = true;
    if (c.zeigeStats === false && n.gruppe === 'gegner') n.zeige.waffen = false;
  }
  return n;
}

function normKampf(k) {
  if (!k || typeof k !== 'object' || !Array.isArray(k.kaempfer)) throw new Error('Das ist kein gespeicherter Kampf.');
  if (zahl(k.schemaVersion) > SCHEMA) throw new Error('Die Datei stammt aus einer neueren Version des Combat Managers.');
  const n = {
    schemaVersion: SCHEMA, art: 'kampf',
    name: text(k.name, 80),
    runde: Math.max(1, Math.round(zahl(k.runde) ?? 1)),
    amZug: null,
    farben: { ...STANDARDFARBEN },
    spielerEintraege: k.spielerEintraege !== false,
    kaempfer: k.kaempfer.map(c => ohneDoppelt(normKaempfer(c), k.schemaVersion)),
    effekte: liste(k.effekte).map(e => ({
      id: text(e.id, 40) || neueId(), name: text(e.name, 80), quelle: e.quelle ? text(e.quelle, 40) : null,
      ziele: liste(e.ziele).map(z => text(z, 40)), flaeche: !!e.flaeche,
      startRunde: zahl(e.startRunde) ?? 1, startIni: zahl(e.startIni), dauer: zahl(e.dauer),
      kommentar: text(e.kommentar, 500), geheim: !!e.geheim, beendet: !!e.beendet, logId: e.logId ? text(e.logId, 40) : null,
    })),
    log: liste(k.log).map(l => ({
      id: text(l.id, 40) || neueId(), runde: zahl(l.runde) ?? 1, fuerRunde: zahl(l.fuerRunde) ?? zahl(l.runde) ?? 1,
      ini: zahl(l.ini), wer: l.wer ? text(l.wer, 40) : null, was: text(l.was, 500),
      ziele: liste(l.ziele).map(z => text(z, 40)), flaeche: !!l.flaeche, ergebnis: text(l.ergebnis, 500), geheim: !!l.geheim,
      art: ausListe(l.art, LOGARTEN, 'aktion'), effektId: l.effektId ? text(l.effektId, 40) : null, von: text(l.von, 40),
      punkte: l.punkte && ['tp', 'gp'].includes(l.punkte.feld) ? { feld: l.punkte.feld, von: zahl(l.punkte.von) ?? 0, nach: zahl(l.punkte.nach) ?? 0 } : null,
      namen: l.namen && typeof l.namen === 'object' ? Object.fromEntries(Object.entries(l.namen).map(([a, b]) => [text(a, 40), { name: text(b && b.name, 80), sichtbarkeit: ausListe(b && b.sichtbarkeit, SICHTBARKEITEN, 'unsichtbar') }])) : {},
    })),
  };
  for (const g of GRUPPEN) if (k.farben && farbe(k.farben[g])) n.farben[g] = k.farben[g];
  if (n.kaempfer.some(c => c.id === k.amZug)) n.amZug = k.amZug;
  return n;
}

const neuerKampf = () => normKampf({ kaempfer: [] });

/* Bis Version 2 standen Gesamtwert und Teile unabhängig nebeneinander. Gleiche Summen nicht doppelt zählen. */
function ohneDoppelt(c, version) {
  const t = (zahl(version) ?? 1) < 3 && ruestungSumme(c);
  if (t && c.ruestungswert === t.rw) { c.ruestungswert = null; if (c.ruestungsmalus === t.rm) c.ruestungsmalus = null; }
  return c;
}
function normDb(d) {
  const chars = Array.isArray(d) ? d : d && d.chars;
  if (!Array.isArray(chars)) throw new Error('Das ist keine Char-Datenbank.');
  if (zahl(d.schemaVersion) > SCHEMA) throw new Error('Die Datei stammt aus einer neueren Version des Combat Managers.');
  return { schemaVersion: SCHEMA, art: 'char-db', chars: chars.map(c => ohneDoppelt(normChar(c), d.schemaVersion)) };
}
function normAusruestungDb(d, art) {
  const feld = art === 'waffen-db' ? 'waffen' : 'ruestung', e = Array.isArray(d) ? d : d && d[feld];
  if (!Array.isArray(e)) throw new Error(art === 'waffen-db' ? 'Das ist keine Waffen-Datenbank.' : 'Das ist keine Rüstungs-Datenbank.');
  if (zahl(d.schemaVersion) > SCHEMA) throw new Error('Die Datei stammt aus einer neueren Version des Combat Managers.');
  return { schemaVersion: SCHEMA, art, [feld]: e.map(art === 'waffen-db' ? ohneAw : normRuestung).filter(x => x.name) };
}

/* ---------- Reihenfolge und Züge ---------- */

const ordnung = k => k.kaempfer.map((c, i) => [c, i]).sort((a, b) => b[0].ini - a[0].ini || a[1] - b[1]).map(p => p[0]);
const finde = (k, id) => k.kaempfer.find(c => c.id === id) || null;
const findetStatt = (c, runde) => c.art !== 'ereignis' || c.nurRunde === null || c.nurRunde === runde;
/* Erkennt am Inhalt, was eine JSON-Datei enthält. Liefert { chars, waffen, ruestung } mit den vorhandenen Teilen. */
function deuteImport(d) {
  if (!d || typeof d !== 'object') throw new Error('Die Datei enthält keine Datenbank und keinen Eintrag.');
  if (d.kaempfer) throw new Error('Das ist ein gespeicherter Kampf. Öffne ihn über „Laden“.');
  if (zahl(d.schemaVersion) > SCHEMA) throw new Error('Die Datei stammt aus einer neueren Version des Combat Managers.');
  // Chars ohne eigene ID werden später über den Namen zugeordnet
  const chars = l => { const n = normDb({ schemaVersion: d.schemaVersion, chars: l }).chars; return { chars: n, ohneId: n.filter((c, i) => !(l[i] && l[i].id)).map(c => c.id) }; };
  const waffen = l => ({ waffen: normAusruestungDb(l, 'waffen-db').waffen }), ruestung = l => ({ ruestung: normAusruestungDb(l, 'ruestung-db').ruestung });
  if (d.art === 'gesamt-db' || d['char-db'] || d['waffen-db'] || d['ruestung-db']) {
    const teil = (n, f) => d[n] && deuteImport({ schemaVersion: d.schemaVersion, art: n, ...(Array.isArray(d[n]) ? { [f]: d[n] } : d[n]) });
    return { ...teil('char-db', 'chars'), ...teil('waffen-db', 'waffen'), ...teil('ruestung-db', 'ruestung') };
  }
  if (Array.isArray(d) || Array.isArray(d.chars)) return chars(Array.isArray(d) ? d : d.chars);
  if (d.art === 'waffe' || (!d.art && typeof d.name === 'string' && d.angriffe)) return waffen([d]);
  if (d.art === 'ruestungsteil' || (!d.art && typeof d.name === 'string' && 'slot' in d)) return ruestung([d]);
  if (d.art === 'char' || typeof d.name === 'string') return chars([d]);
  if (Array.isArray(d.waffen)) return waffen(d.waffen);
  if (Array.isArray(d.ruestung)) return ruestung(d.ruestung);
  throw new Error('Die Datei enthält keine Datenbank und keinen Eintrag.');
}
/* Neue Einträge ergänzen. Gleiche ID (Chars) oder gleicher Name (Waffen, Rüstung) ersetzt den alten Eintrag. */
function fuegeEin(alt, neu, ohneId) {
  const aus = [...alt], name = x => x.name.trim().toLowerCase();
  for (const n of neu) {
    const i = aus.findIndex(a => (n.id && !(ohneId || []).includes(n.id) ? a.id === n.id : name(a) === name(n)));
    if (i < 0) aus.push(n); else aus[i] = n.id ? { ...n, id: aus[i].id } : n;
  }
  return aus;
}
/* Import einzeln entscheiden. Liefert je neuem Eintrag { neu, i, gleich }, i ist die Stelle des bisherigen Eintrags oder -1. */
function vergleiche(alt, neu, ohneId) {
  const name = x => x.name.trim().toLowerCase(), kern = x => JSON.stringify({ ...x, id: null });
  return neu.map(n => {
    let i = n.id && !(ohneId || []).includes(n.id) ? alt.findIndex(a => a.id === n.id) : -1;
    if (i < 0) i = alt.findIndex(a => name(a) === name(n));
    return { neu: n, i, gleich: i >= 0 && kern(alt[i]) === kern(n) };
  });
}
/* wahl je Eintrag: 'alt' behält den bisherigen, 'neu' ersetzt ihn, 'beide' legt den neuen zusätzlich an */
function entscheide(alt, liste, wahl) {
  const aus = [...alt];
  liste.forEach(({ neu, i, gleich }, n) => {
    if (i < 0) aus.push(neu);
    else if (gleich || wahl[n] === 'alt') return;
    else if (wahl[n] === 'neu') aus[i] = neu.id ? { ...neu, id: aus[i].id } : neu;
    else {
      let name = neu.name + ' (Import)';
      for (let z = 2; aus.some(x => x.name.toLowerCase() === name.toLowerCase()); z++) name = neu.name + ' (Import ' + z + ')';
      aus.push({ ...neu, name, ...(neu.id ? { id: neueId() } : {}) });
    }
  });
  return aus;
}
const setztAus = (c, runde) => (c.art === 'ereignis' ? !findetStatt(c, runde) : c.tp !== null && c.tp <= 0);

function zugVor(k) {
  const o = ordnung(k);
  if (!o.length) return;
  let i = o.findIndex(c => c.id === k.amZug), r = k.runde;
  for (let n = 0; n <= o.length; n++) {
    if (++i >= o.length) { i = 0; r++; }
    if (!setztAus(o[i], r)) { k.amZug = o[i].id; k.runde = r; loeseAus(k, o[i]); return; }
  }
}
/* Ist ein Ereignis mit Effekt an der Reihe, beginnt der Effekt. Je Runde nur einmal, auch nach „Vorheriger Zug“. */
function loeseAus(k, c) {
  if (c.art !== 'ereignis' || !c.effekt || c.ausgeloest === k.runde) return;
  c.ausgeloest = k.runde;
  aktion(k, { wer: c.id, ziele: c.effekt.ziele, flaeche: c.effekt.flaeche, effekt: c.effekt });
}

function zugZurueck(k) {
  const o = ordnung(k);
  if (!o.length) return;
  let i = o.findIndex(c => c.id === k.amZug), r = k.runde;
  if (i < 0) i = 0;
  for (let n = 0; n <= o.length; n++) {
    if (--i < 0) { if (r <= 1) return; i = o.length - 1; r--; }
    if (!setztAus(o[i], r)) { k.amZug = o[i].id; k.runde = r; return; }
  }
}

function entferne(k, id) {
  const c = finde(k, id);
  if (!c) return;
  if (k.amZug === id) {
    const o = ordnung(k), i = o.findIndex(x => x.id === id);
    k.amZug = i > 0 ? o[i - 1].id : null;
  }
  // Namen festhalten, damit alte Logeinträge und Effekte lesbar bleiben
  const merke = { name: c.name, sichtbarkeit: c.sichtbarkeit };
  for (const l of k.log) if (l.wer === id || l.ziele.includes(id) || (l.was + l.ergebnis).includes('{' + id + '}')) l.namen[id] = merke;
  for (const e of k.effekte) {
    if (e.quelle === id) { e.startIni = c.ini; e.quelle = null; }
    const hatteZiel = e.ziele.includes(id);
    e.ziele = e.ziele.filter(z => z !== id);
    if (hatteZiel && !e.ziele.length && !e.flaeche) e.beendet = true;
  }
  k.kaempfer = k.kaempfer.filter(x => x.id !== id);
}

/* ---------- Zustände ---------- */

/* Einstufung nach übrigen TP bzw. GP in Prozent: ab, TP-Text, GP-Text */
const ZUSTAENDE = [[90, 'unversehrt', null], [60, 'leicht verletzt', 'leicht entmutigt'], [40, 'verletzt', 'entmutigt'], [10, 'schwer verletzt', 'schwer entmutigt'], [0, 'dem Tode nahe', 'der Verzweiflung nahe']];
const stufe = (w, max, i) => (!max || max <= 0 ? null : ZUSTAENDE.find(z => w / max * 100 >= z[0])[i]);
const zustandTp = c => (c.tp === null ? null : c.tp <= 0 ? 'tot' : stufe(c.tp, c.tpMax, 1));
const zustandGp = c => (c.gp === null ? null : c.gp <= 0 ? 'kampfunfähig' : stufe(c.gp, c.gpMax, 2));
const besiegt = c => c.art === 'char' && ((c.tp !== null && c.tp <= 0) || (c.gp !== null && c.gp <= 0));
/* Tot, kampf- oder handlungsunfähig, sonst null */
const ausfall = c => (c.art !== 'char' ? null : c.tp !== null && c.tp <= 0 ? 'tot' : c.gp !== null && c.gp <= 0 ? 'kampfunfähig' : c.handlungsunfaehig ? 'handlungsunfähig' : null);
const zustand = c => [zustandTp(c), zustandGp(c), ausfall(c) === 'handlungsunfähig' && 'handlungsunfähig'].filter(Boolean).join(', ');
/* Rüstungsmalus eines Teils (RW/3, meisterhaft RW/6). Gerundet wird erst die Summe, kaufmännisch. */
const teilMalus = t => (t.rw === null ? null : t.rw / (t.meisterhaft ? 6 : 3));
function ruestungSumme(c) {
  const teile = c.ruestung.filter(t => t.rw !== null);
  return teile.length ? { rw: teile.reduce((a, t) => a + t.rw, 0), rm: Math.round(teile.reduce((a, t) => a + teilMalus(t), 0) + 1e-9) } : null;
}
/* Grundwert und Rüstungsteile werden zusammengerechnet */
function gesamtRuestung(c) {
  const t = ruestungSumme(c), plus = (a, b) => (a === null && b === null ? null : (a || 0) + (b || 0));
  return { rw: plus(c.ruestungswert, t && t.rw), rm: plus(c.ruestungsmalus, t && t.rm), grund: c.ruestungswert, teile: t && t.rw };
}
/* Schutzwert = Rüstungswert + Handeln, ohne Handeln bei Kampf- oder Handlungsunfähigkeit */
const SW_MAX = 65; // nur situative Boni, Fähigkeiten und Zauber gehen darüber hinaus
function schutzwert(c) {
  const { rw } = gesamtRuestung(c);
  return ausfall(c) ? rw : rw === null || c.handeln === null ? null : Math.min(SW_MAX, rw + c.handeln);
}
function kampfwerte(c) {
  const g = gesamtRuestung(c);
  return { handeln: c.handeln, ruestungswert: g.rw, ruestungsmalus: g.rm, sw: schutzwert(c), grund: g.grund, teile: g.teile, ohneHandeln: !!ausfall(c) };
}
const ruestungsklasse = c => { const { rw } = gesamtRuestung(c); return rw === null || rw < 1 ? null : rw <= 10 ? 'leicht' : rw <= 20 ? 'mittel' : 'schwer'; };
const waffenarten = c => [...new Set(c.waffen.map(w => w.kategorie).filter(Boolean))];

/* ---------- Effekte: Ende = Beginn des x-ten folgenden Zugs der Quelle ---------- */

function effektStatus(k, e) {
  if (e.beendet) return { aktiv: false, text: 'beendet' };
  if (k.runde < e.startRunde) return { aktiv: false, zukunft: true, text: 'ab R' + e.startRunde };
  if (e.dauer === null) return { aktiv: true, text: 'unbegrenzt' };
  const ende = e.startRunde + e.dauer;
  let vorbei = k.runde > ende;
  if (k.runde === ende && k.amZug) {
    const o = ordnung(k), jetzt = o.findIndex(c => c.id === k.amZug), q = o.findIndex(c => c.id === e.quelle);
    vorbei = q >= 0 ? jetzt >= q : e.startIni === null || o[jetzt].ini <= e.startIni;
  }
  if (vorbei) return { aktiv: false, text: 'abgelaufen (R' + ende + ')' };
  const rest = ende - k.runde;
  return { aktiv: true, rest, text: rest > 0 ? 'noch ' + rest + ' R' : 'endet diese Runde' };
}

/* Dauer als Runden: "3", "3R", "10 min", "2 h". 1 Minute = 10 Runden. Leer = unbegrenzt. */
/* 1 R = 3 s, also 1 min = 20 R */
function parseDauer(t) {
  t = String(t ?? '').trim().toLowerCase();
  if (!t) return null;
  const m = t.match(/^(\d+)\s*(r|runden?|min|minuten?|h|std|stunden?)?$/);
  if (!m) return undefined;
  const e = m[2] || 'r';
  return Number(m[1]) * (e.startsWith('r') ? 1 : e.startsWith('m') ? 20 : 1200);
}

const wuerfle = seiten => 1 + Math.floor(Math.random() * seiten);
/* „16“, „5W10“, „5W10+3“ oder „5W10x2“ (kritischer Treffer). Liefert { wert, wurf } oder null. */
function wuerfelwert(t) {
  t = String(t ?? '').trim();
  const n = zahl(t);
  if (n !== null) return { wert: n, wurf: '' };
  const m = t.match(/^(\d{0,3})\s*[wd]\s*(\d{1,4})\s*([+-]\s*\d{1,4})?\s*(?:[x*]\s*(\d))?$/i);
  if (!m) return null;
  const anzahl = m[1] === '' ? 1 : Number(m[1]), seiten = Number(m[2]), plus = m[3] ? Number(m[3].replace(/\s/g, '')) : 0, mal = m[4] ? Number(m[4]) : 1;
  if (anzahl < 1 || anzahl > 100 || seiten < 2 || mal < 1) return null;
  let summe = plus;
  for (let i = 0; i < anzahl; i++) summe += wuerfle(seiten);
  const wurf = anzahl + 'W' + seiten + (plus ? (plus > 0 ? '+' : '') + plus : '');
  return { wert: Math.max(0, summe) * mal, wurf: mal > 1 ? '(' + wurf + ')x' + mal : wurf };
}

/* Eingaben in TP/GP-Feldern: "76" setzt, "-16"/"+5" rechnet an, "=-5" setzt negativ, "-5W10" würfelt. */
function rechne(alt, eingabe, max) {
  const t = String(eingabe).trim().replace(',', '.');
  if (t === '') return null;
  if (t[0] === '=') { const w = zahl(t.slice(1).trim()); return w === null ? alt : w; }
  const w = /^[+-]\s*\d*\s*[wd]/i.test(t) ? wuerfelwert(t.slice(1)) : null, n = w ? (t[0] === '-' ? -w.wert : w.wert) : zahl(t);
  if (n === null) return alt;
  if (t[0] !== '+' && t[0] !== '-') return n;
  if (alt === null) return alt;
  return n > 0 ? heile(alt, n, max) : alt + n;
}
const heile = (alt, n, max) => (max === null || max === undefined ? alt + n : Math.max(alt, Math.min(max, alt + n)));

/* ---------- Kampflog: Verweise {id} statt fester Namen ---------- */

const maskiere = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function mitVerweisen(k, t, nurSichtbare = false) {
  const cs = k.kaempfer.filter(c => c.name.trim() && (!nurSichtbare || c.sichtbarkeit === 'sichtbar')).sort((a, b) => b.name.length - a.name.length);
  if (!cs.length) return t;
  const re = new RegExp('(?<![\\p{L}\\p{N}{])(' + cs.map(c => maskiere(c.name)).join('|') + ')(s?)(?![\\p{L}\\p{N}}])', 'giu');
  return t.replace(re, (m, name, s) => '{' + cs.find(c => c.name.toLowerCase() === name.toLowerCase()).id + '}' + s);
}
const person = (k, l, id) => finde(k, id) || (l && l.namen[id]) || null;
const nameFuer = (p, spieler) => (!p ? '???' : !spieler || p.sichtbarkeit === 'sichtbar' ? p.name : '???');
const ohneVerweise = (k, l, t, spieler) => t.replace(/\{(x[0-9a-f]{12})\}/g, (m, id) => nameFuer(person(k, l, id), spieler));

function logText(k, l, spieler) {
  let s = '';
  if (l.wer) s += nameFuer(person(k, l, l.wer), spieler) + (['beitritt', 'zustand'].includes(l.art) ? ' ' : ': ');
  if (l.punkte) {
    const { feld, von, nach } = l.punkte, d = (nach > von ? '+' : '') + (nach - von);
    return s + (spieler ? d + ' ' + feld.toUpperCase() : feld.toUpperCase() + ' ' + von + ' → ' + nach + ' (' + d + ')'); // Spieler:innen sehen nie den Stand
  }
  s += ohneVerweise(k, l, l.was, spieler);
  // ganz unsichtbare Ziele fehlen für Spieler:innen, anonyme stehen als ??? da
  const ziele = l.ziele.map(id => person(k, l, id)).filter(p => !spieler || (p && p.sichtbarkeit !== 'unsichtbar')).map(p => nameFuer(p, spieler));
  if (l.flaeche) ziele.push('Fläche');
  if (ziele.length) s += ' → ' + ziele.join(', ');
  if (l.ergebnis) s += ' (' + ohneVerweise(k, l, l.ergebnis, spieler) + ')';
  return s;
}

function logNummern(k) {
  const je = {}, nr = {};
  for (const l of k.log) nr[l.id] = je[l.runde] = (je[l.runde] || 0) + 1;
  for (const l of k.log) nr[l.id] = String(nr[l.id]).padStart(je[l.runde] >= 100 ? 3 : 2, '0');
  return nr;
}
const iniText = n => (n === null || n === undefined ? '' : Number.isInteger(n) ? n + '.0' : String(n));
function logKopf(l, nr) {
  const zeit = [l.fuerRunde !== l.runde ? 'Nachtrag R' + l.fuerRunde : '', iniText(l.ini)].filter(Boolean).join(', ');
  return 'R' + l.runde + (nr ? '-' + nr : '') + (zeit ? '(' + zeit + ')' : '');
}

/* Eine Aktion: Logeintrag, optional TP/GP und Effekt. Gibt Hinweise für die SL zurück. */
function aktion(k, a) {
  const wer = finde(k, a.wer), hinweise = [];
  const ziele = liste(a.ziele).filter(id => finde(k, id));
  const geheim = typeof a.geheim === 'boolean' ? a.geheim : !!wer && wer.sichtbarkeit === 'unsichtbar';
  const fuerRunde = Math.max(1, zahl(a.fuerRunde) ?? k.runde);
  const gewuerfelt = wuerfelwert(a.wert), wert = gewuerfelt && gewuerfelt.wert, ergebnis = [];
  const verweise = (t, max) => mitVerweisen(k, text(t, max), !!a.von);
  if (a.ergebnis) ergebnis.push(verweise(a.ergebnis, 300));
  if (wert !== null && wert > 0) {
    const feld = a.wertArt === 'gp-' || a.wertArt === 'gp+' ? 'gp' : 'tp', plus = a.wertArt === 'tp+' || a.wertArt === 'gp+';
    ergebnis.push((gewuerfelt.wurf ? gewuerfelt.wurf + ' = ' : '') + wert + ' ' + (plus ? 'Heilung' : 'Schaden') + (feld === 'gp' ? ' GP' : ''));
    if (!ziele.length) hinweise.push('Kein Ziel gewählt, es wurden keine ' + feld.toUpperCase() + ' geändert.');
    for (const id of ziele) {
      const z = finde(k, id);
      if (z[feld] === null) { hinweise.push(z.name + ' hat keine ' + feld.toUpperCase() + ' eingetragen.'); continue; }
      z[feld] = plus ? heile(z[feld], wert, z[feld + 'Max']) : z[feld] - wert;
    }
  }
  const e = a.effekt && a.effekt.name ? a.effekt : null;
  if (e) ergebnis.push('Dauer ' + (e.dauer === null || e.dauer === undefined ? 'unbegrenzt' : e.dauer + ' R'));
  const l = {
    id: neueId(), runde: k.runde, fuerRunde, ini: wer ? wer.ini : null, wer: wer ? wer.id : null,
    was: verweise(a.was, 300) || (e ? 'wirkt ' + verweise(e.name, 80) : 'Aktion'),
    ziele, flaeche: !!a.flaeche, ergebnis: ergebnis.join(', '), geheim, namen: {},
    art: 'aktion', effektId: null, von: text(a.von, 40), punkte: null,
  };
  k.log.push(l);
  if (e) l.effektId = neueId();
  if (e) k.effekte.push({
    id: l.effektId, name: text(e.name, 80), quelle: l.wer, ziele: [...ziele], flaeche: !!a.flaeche, startRunde: fuerRunde,
    startIni: l.ini, dauer: e.dauer ?? null, kommentar: text(e.kommentar, 500), geheim, beendet: false, logId: l.id,
  });
  return hinweise;
}

/* Eintrag und Effekt gehören zusammen: beide auf- oder zudecken, auch Beginn und Ende im Log */
function setzeGeheim(k, id, geheim) {
  const l = k.log.find(x => x.id === id), e = k.effekte.find(x => x.id === id || (l && (x.id === l.effektId || x.logId === l.id)));
  if (l) l.geheim = geheim;
  if (!e) return;
  e.geheim = geheim;
  for (const x of k.log) if (x.effektId === e.id || x.id === e.logId) x.geheim = geheim;
}
function deckeAllesAuf(k, id) {
  for (const l of k.log) if (l.wer === id) setzeGeheim(k, l.id, false);
  for (const e of k.effekte) if (e.quelle === id) setzeGeheim(k, e.id, false);
}

/* ---------- Automatische Logeinträge: Lage vor und nach einer Änderung vergleichen ---------- */

const lage = k => ({
  chars: Object.fromEntries(k.kaempfer.map(c => [c.id, { tp: c.tp, gp: c.gp, ausfall: ausfall(c) }])),
  effekte: Object.fromEntries(k.effekte.map(e => { const s = effektStatus(k, e); return [e.id, s.aktiv ? 'aktiv' : s.zukunft ? 'zukunft' : 'vorbei']; })),
});
function protokolliere(vorher, k, { ohnePunkte = false } = {}) {
  const schreibe = l => k.log.push({ id: neueId(), runde: k.runde, fuerRunde: k.runde, ini: null, wer: null, was: '', ziele: [], flaeche: false, ergebnis: '', geheim: false, namen: {}, effektId: null, von: '', punkte: null, ...l });
  for (const c of ordnung(k)) {
    if (c.art !== 'char') continue;
    const v = vorher.chars[c.id], basis = { wer: c.id, ini: c.ini, geheim: c.sichtbarkeit === 'unsichtbar' };
    if (!v) { schreibe({ ...basis, art: 'beitritt', was: 'betritt den Kampf' }); continue; }
    // Schaden und Heilung aus einer Aktion stehen schon in deren Eintrag
    if (!ohnePunkte) for (const feld of ['tp', 'gp']) if (v[feld] !== null && c[feld] !== null && v[feld] !== c[feld]) schreibe({ ...basis, art: 'punkte', punkte: { feld, von: v[feld], nach: c[feld] } });
    const jetzt = ausfall(c);
    if (jetzt !== v.ausfall) schreibe({ ...basis, art: 'zustand', was: 'ist ' + (jetzt || 'wieder kampffähig') });
  }
  const jetzt = lage(k).effekte;
  for (const e of k.effekte) {
    const alt = vorher.effekte[e.id], neu = jetzt[e.id];
    if (!alt || alt === neu) continue;
    // Beim Zurückspringen verschwinden die automatischen Einträge wieder
    if (alt === 'vorbei') k.log = k.log.filter(l => !(l.effektId === e.id && l.art === 'ende'));
    if (neu === 'zukunft') k.log = k.log.filter(l => !(l.effektId === e.id && l.art === 'beginn'));
    const basis = { effektId: e.id, ziele: [...e.ziele], flaeche: e.flaeche, geheim: e.geheim };
    if (alt === 'zukunft') schreibe({ ...basis, art: 'beginn', was: e.name + ' beginnt' });
    if (neu === 'vorbei') schreibe({ ...basis, art: 'ende', was: e.name + ' endet' });
  }
}

/* ---------- Was Spieler:innen sehen dürfen. Nur das hier verlässt den Browser der SL. ---------- */

function spielerSicht(k) {
  const o = ordnung(k), sichtbar = c => c.sichtbarkeit !== 'unsichtbar';
  const imSpiel = c => sichtbar(c) && !setztAus(c, k.runde);
  let amZug = null, danach = null;
  const i = o.findIndex(c => c.id === k.amZug);
  if (i >= 0) {
    // Ist ein unsichtbarer Char dran, bleibt der letzte sichtbare markiert.
    for (let n = 0; n < o.length && !amZug; n++) { const c = o[(i - n + o.length) % o.length]; if (n === 0 ? sichtbar(c) : imSpiel(c)) amZug = c.id; }
    for (let n = 1; n < o.length && !danach; n++) { const c = o[(i + n) % o.length]; if (imSpiel(c) && c.id !== amZug) danach = c.id; }
  }
  const dran = finde(k, amZug);
  const offen = k.effekte.filter(e => !e.geheim && effektStatus(k, e).aktiv);
  const effekt = e => ({ name: e.name, rest: effektStatus(k, e).text });
  return {
    schemaVersion: SCHEMA, name: k.name, runde: k.runde, amZug, danach, farben: k.farben,
    // richtet sich nach dem angezeigten Char, damit ein geheimer Zug nicht am gesperrten Feld auffällt
    darf: k.spielerEintraege && !!dran && dran.art === 'char' && dran.sichtbarkeit === 'sichtbar' && dran.gruppe !== 'gegner',
    kaempfer: o.filter(c => sichtbar(c) && !(c.art === 'ereignis' && setztAus(c, k.runde))).map(c => {
      const s = { id: c.id, ini: c.ini, art: 'char', name: '???', gruppe: null, farbe: null, token: null, ausruestung: null, effekte: offen.filter(e => e.ziele.includes(c.id)).map(effekt) };
      if (c.sichtbarkeit === 'anonym') return s;
      Object.assign(s, { art: c.art, name: c.name, gruppe: c.art === 'char' ? c.gruppe : null, farbe: c.farbe, token: c.token });
      if (c.art === 'char' && c.zeige.zustand) {
        s.zustand = zustand(c);
        s.besiegt = besiegt(c); s.tot = ausfall(c) === 'tot';
      }
      if (c.art === 'char') {
        const z = c.zeige, w = z.werte; // ohne „Werte“ gehen von Waffen, Rüstung und Fertigkeiten nur die Namen hinaus
        const stats = {
          werte: w ? kampfwerte(c) : null,
          waffen: z.waffen ? c.waffen.map(x => (w ? x : { name: x.name, kategorie: x.kategorie })) : [],
          ruestung: z.ruestung ? c.ruestung.map(x => (w ? x : { name: x.name, slot: x.slot })) : [],
          faehigkeiten: z.faehigkeiten ? c.faehigkeiten.map(x => (w ? x : { name: x.name })) : [],
        };
        s.ausruestung = { waffen: z.waffen ? waffenarten(c) : [], klasse: z.ruestung ? ruestungsklasse(c) : null };
        if (w || stats.waffen.length || stats.ruestung.length || stats.faehigkeiten.length) s.stats = stats;
      }
      return s;
    }),
    flaechen: offen.filter(e => e.flaeche).map(effekt),
    log: k.log.filter(l => !l.geheim && (!['punkte', 'zustand'].includes(l.art) || !finde(k, l.wer) || finde(k, l.wer).zeige.zustand)).slice(-60).map(l => {
      const p = l.wer && person(k, l, l.wer);
      return { kopf: logKopf({ ...l, ini: p && p.sichtbarkeit === 'unsichtbar' ? null : l.ini }), text: logText(k, l, true) };
    }),
  };
}

/* Eintrag einer Spieler:in für den Char, der dran ist. Alles wird geprüft, denn die Daten kommen von außen. */
function spielerAktion(k, roh, von) {
  const v = spielerSicht(k), nein = t => ({ ok: false, text: t });
  roh = roh && typeof roh === 'object' ? roh : {};
  if (!v.darf) return nein('Gerade ist kein SC oder Verbündeter dran.');
  if (roh.wer !== v.amZug) return nein('Der Zug ist schon weiter.');
  const t = (w, max) => text(w, max).replace(/[{}]/g, '').trim(), sichtbare = v.kaempfer.filter(c => c.art === 'char').map(c => c.id);
  const wert = wuerfelwert(t(roh.wert, 20)), dauer = parseDauer(t(roh.dauer, 20)), was = t(roh.was, 200), name = t(roh.effekt, 80);
  if (roh.wert !== '' && roh.wert !== null && roh.wert !== undefined && !(wert && (wert.wurf || (wert.wert > 0 && wert.wert <= 9999)))) return nein('Der Wert muss eine positive Zahl oder ein Wurf wie „5W10+3“ sein.');
  if (dauer === undefined) return nein('Dauer bitte als „3“, „10 min“ oder „1 h“ angeben.');
  if (!was && !name && !wert) return nein('Bitte Aktion, Wert oder Effekt eintragen.');
  const ziele = [...new Set(liste(roh.ziele))].filter(z => sichtbare.includes(z));
  if (wert && !ziele.length) return nein('Bitte ein Ziel wählen.');
  aktion(k, {
    wer: v.amZug, was, ziele, flaeche: !!roh.flaeche, ergebnis: t(roh.ergebnis, 200), wert: t(roh.wert, 20), geheim: false, von: t(von, 40) || 'Ohne Namen',
    wertArt: ausListe(roh.wertArt, ['tp-', 'tp+', 'gp-', 'gp+'], 'tp-'), effekt: name ? { name, dauer } : null,
  });
  return { ok: true, text: 'Eingetragen.' };
}

/* ---------- Char-DB und Kampf ---------- */

const gleich = (a, b) => !!a && !!b && a.symbol === b.symbol && a.nummer === b.nummer;
function freieNummer(k, symbol) { let n = 1; while (n < 99 && k.kaempfer.some(c => c.token && c.token.symbol === symbol && c.token.nummer === n)) n++; return n; }

function inKampf(k, vorlage, anzahl = 1, ini = null) {
  const basis = normChar(vorlage).name, neu = [];
  for (let n = 0; n < anzahl; n++) {
    let name = basis;
    if (anzahl > 1 || k.kaempfer.some(c => c.name === basis)) { let i = 1; while (k.kaempfer.some(c => c.name === basis + ' ' + i)) i++; name = basis + ' ' + i; }
    const c = normKaempfer({ ...JSON.parse(JSON.stringify(vorlage)), id: neueId(), name });
    if (c.tp === null) c.tp = c.tpMax;
    if (c.gp === null) c.gp = c.gpMax;
    if (!c.token && c.gruppe === 'gegner') c.token = { symbol: 'schwerter', nummer: null };
    if (c.token && NUMMERIERT.includes(c.token.symbol) && (c.token.nummer === null || k.kaempfer.some(x => gleich(x.token, c.token)))) c.token.nummer = freieNummer(k, c.token.symbol);
    c.ini = ini ?? wuerfle(10) + (c.handeln ?? 0) - (gesamtRuestung(c).rm ?? 0);
    k.kaempfer.push(c); neu.push(c);
  }
  return neu;
}

/* Unscharfe Suche: erst Teilwort, sonst Buchstaben in richtiger Reihenfolge */
function passt(suche, ziel) {
  const s = suche.toLowerCase().replace(/\s+/g, ''), z = ziel.toLowerCase();
  if (!s || z.replace(/\s+/g, '').includes(s)) return true;
  let i = 0;
  for (const b of z) if (b === s[i]) i++;
  return s.length > 2 && i === s.length;
}

const Logik = {
  SCHEMA, ohneDoppelt, deuteImport, fuegeEin, vergleiche, entscheide, GEGNERTOKEN, NUMMERIERT, ZUSTAENDE, roemisch, TOKEN, WAFFENKATEGORIEN, SLOTS, normWaffe, ohneAw, normRuestung, normAusruestungDb, wuerfelwert, gesamtRuestung, kampfwerte, ruestungsklasse, waffenarten, zustand, freieNummer, ZEIGE, standardZeige, findetStatt, ausfall, teilMalus, ruestungSumme, lage, protokolliere, spielerAktion, GRUPPEN, SICHTBARKEITEN, STANDARDFARBEN, neueId, zahl, normChar, normKaempfer, normKampf, normDb, neuerKampf, ordnung, finde,
  zugVor, zugZurueck, entferne, zustandTp, zustandGp, besiegt, schutzwert, effektStatus, parseDauer, rechne, mitVerweisen, ohneVerweise,
  logText, logKopf, logNummern, iniText, aktion, setzeGeheim, deckeAllesAuf, spielerSicht, inKampf, passt,
};
if (typeof module !== 'undefined' && module.exports) module.exports = Logik; else wurzel.Logik = Logik;
})(globalThis);
