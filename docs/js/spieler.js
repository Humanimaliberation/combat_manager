/* Spieler:innen-Ansicht. Kennt nur den gefilterten Stand (Logik.spielerSicht). */
(function () {
'use strict';
const { h, knopf, feld, auswahl } = UI;
const effektMarke = e => h('span', { class: 'marke' }, e.name, h('small', {}, ' ' + e.rest));

/* Eintragen für den Char, der dran ist. sende(daten) liefert {ok, text}. */
function aktionsfeld(sende) {
  const ziele = new Set();
  let v = null, laeuft = false;
  const e = (platzhalter, name, attr = {}) => h('input', { placeholder: platzhalter, 'aria-label': name, ...attr });
  const was = e('Aktion, z.B. Kurzbogen', 'Aktion', { class: 'breitfeld', maxlength: 200 }), ergebnis = e('Ergebnis, z.B. Treffer (optional)', 'Ergebnis', { class: 'breitfeld', maxlength: 200 });
  const wert = e('16 oder 5W10', 'Schaden oder Heilung', { class: 'mittel', title: Codebuch.wertTipp }), art = auswahl(Codebuch.wertarten, 'tp-', { 'aria-label': 'Art' });
  const effekt = e('Effekt (optional)', 'Effekt', { maxlength: 80 }), dauer = e('Dauer (optional)', 'Dauer des Effekts', { class: 'mittel', title: Codebuch.dauerTipp });
  const wer = h('strong', {}), zielEl = h('div', { class: 'marken' }), hinweis = h('p', { class: 'hinweis' });
  const gruppe = h('fieldset', { class: 'aktionsgruppe' }, h('legend', {}, 'Aktion eintragen'),
    h('div', { class: 'reihe' }, wer, was, ergebnis), h('div', { class: 'reihe' }, h('span', {}, 'Ziele (optional):'), zielEl),
    h('div', { class: 'reihe' }, wert, art, effekt, dauer, h('button', { type: 'submit', class: 'haupt' }, 'Eintragen')));
  const el = h('form', { class: 'tafel aktion', onsubmit: async x => {
    x.preventDefault();
    if (laeuft || !v || !v.darf) return;
    laeuft = true; zeichne();
    const q = await sende({ wer: v.amZug, was: was.value, ergebnis: ergebnis.value, wert: wert.value.trim(), wertArt: art.value, effekt: effekt.value, dauer: dauer.value, ziele: [...ziele].filter(z => z !== 'flaeche'), flaeche: ziele.has('flaeche') });
    laeuft = false;
    if (q.ok) { for (const i of [was, ergebnis, wert, effekt, dauer]) i.value = ''; ziele.clear(); } else UI.melde(q.text, 'fehler');
    zeichne();
  } }, gruppe, hinweis);
  function zeichne() {
    const c = v && v.kaempfer.find(x => x.id === v.amZug), an = !!(v && v.darf);
    gruppe.disabled = !an || laeuft;
    wer.textContent = an ? c.name + ':' : '';
    hinweis.textContent = laeuft ? 'Wird gesendet …' : an ? '' : 'Eintragen geht, wenn ein SC oder Verbündeter dran ist.';
    const alle = v ? v.kaempfer.filter(x => x.art === 'char') : [];
    for (const z of ziele) if (z !== 'flaeche' && !alle.some(x => x.id === z)) ziele.delete(z);
    const ziel = (id, name, klasse, aus) => knopf(name, () => { if (!ziele.delete(id)) ziele.add(id); zeichne(); }, { class: 'marke ' + klasse + (aus ? ' ausgefallen' : ''), title: aus ? 'tot oder kampfunfähig' : null, 'aria-pressed': String(ziele.has(id)) });
    zielEl.replaceChildren(...alle.map(x => ziel(x.id, x.name, x.gruppe || '', x.besiegt)), ziel('flaeche', 'Fläche', ''));
  }
  return { el, zeige(neu) { v = neu; zeichne(); } };
}

/* Baut die Ansicht einmal auf. Danach werden nur Inhalte ersetzt, damit Eingaben und Scrollstand bleiben. */
function ansicht(ziel, sende) {
  let v = null, gewaehlt = null;
  const runde = h('strong', {}), dran = h('span', { class: 'dran' }), danach = h('span', {}), status = h('button', { type: 'button', class: 'status', title: 'Verbindungsdetails', onclick: () => UI.dialog('Verbindung', h('p', { class: 'notiz' }, details)) });
  const FELDER = [['stats', 'Stats'], ['log', 'Kampflog'], ['regeln', 'Regeln'], ['legende', 'Legende']];
  const ini = h('ol', { class: 'ini gross' }), leer = h('p', { class: 'leer' }, 'Noch kein Kampf.'), flaechen = h('p', { class: 'marken' });
  UI.beobachtePlatz(ini);
  const spalten = UI.spalten('spieler', { token: '3rem', name: null, zustand: null, ausruestung: null, ini: '3.4rem' }, '1.8rem', () => zeichne());
  const aktion = sende ? aktionsfeld(sende) : null;
  let details = '';
  const abwaehlen = () => { if (gewaehlt) { gewaehlt = null; zeichne(); } };
  const rahmen = UI.seitenfelder({ schluessel: 'layout.spieler', felder: FELDER, offen: ['stats', 'log'], links: 60, linksInhalt: [
    h('section', { class: 'tafel wachse', 'aria-label': 'Ini-Reihenfolge', onclick: e => { if (!e.target.closest('.zeile,.legende')) abwaehlen(); } }, spalten.el, ini, leer, flaechen), aktion && aktion.el] });
  const { stats: statsEl, log: logBox, regeln, legende } = rahmen.inhalt, log = h('ol', { class: 'log' });
  logBox.append(log); UI.logHaften(logBox); regeln.append(h('div', { class: 'regeln' }, UI.markdown(window.KURZREGELN)));
  const wurzel = h('div', { class: 'spieler' }, h('header', { class: 'kopf' }, runde, dran, danach, status, knopf('Design', () => UI.setzeDesign(UI.design() ? '' : 'pergament'), { class: 'klein designknopf', title: 'Design wechseln: dunkel oder Pergament', 'aria-label': 'Design wechseln' })), rahmen.raster);

  function zeichne() {
    if (!v) return;
    UI.farbenSetzen(v.farben);
    const name = id => (v.kaempfer.find(c => c.id === id) || {}).name || '–';
    if (!v.kaempfer.some(c => c.id === gewaehlt && c.stats)) gewaehlt = null;
    const gezeigt = v.kaempfer.find(c => c.stats && c.id === (gewaehlt || v.amZug));
    runde.textContent = 'Runde ' + v.runde; dran.replaceChildren('Dran: ', h('b', {}, name(v.amZug))); danach.textContent = 'Danach: ' + name(v.danach);
    const waehle = c => { gewaehlt = gewaehlt === c.id ? null : c.id; zeichne(); };
    const breite = spalten.breite(v.kaempfer, parseFloat(getComputedStyle(ini).fontSize));
    for (const x of [ini, spalten.el]) x.style.setProperty('--spalten', breite);
    ini.replaceChildren(...v.kaempfer.map(c => {
      const li = h('li', { class: ['zeile', c.gruppe || 'unbekannt', c.id === v.amZug && 'aktuell', c.besiegt && 'besiegt', c.tot && 'tot', c.id === gewaehlt && 'gewaehlt', c.stats && 'klickbar'].filter(Boolean).join(' '), 'aria-current': c.id === v.amZug ? 'true' : null, onclick: c.stats ? e => { if (!UI.tippGemeint(e)) waehle(c); } : null },
        UI.streifen(c.art === 'ereignis' ? undefined : c.gruppe), spalten.ordne({
          token: c.art === 'ereignis' ? h('span', { class: 'token leer' }, '⏱') : UI.token(c.token), name: h('span', { class: 'name' }, c.name),
          zustand: UI.zustand(c.zustand), ausruestung: UI.ausruestung(c.ausruestung, c.stats && c.stats.waffen), ini: h('span', { class: 'iniwert' }, Logik.iniText(c.ini)),
        }), c.stats ? h('button', { type: 'button', class: 'statsknopf', title: 'Stats anzeigen', 'aria-label': 'Stats von ' + c.name, 'aria-pressed': String(c.id === gewaehlt) }, 'i') : h('span', {}),
        c.effekte.length > 0 && h('span', { class: 'marken' }, c.effekte.map(effektMarke)));
      if (c.farbe) li.style.setProperty('--farbe', c.farbe);
      return li;
    }));
    leer.hidden = v.kaempfer.length > 0; flaechen.hidden = !v.flaechen.length; flaechen.replaceChildren('Fläche: ', ...v.flaechen.map(effektMarke));
    UI.platz(ini);
    statsEl.replaceChildren(...(gezeigt ? [h('h3', {}, UI.token(gezeigt.token), ' ', gezeigt.name), ...UI.stats(gezeigt.stats).flat(9).filter(Boolean)] : [h('p', { class: 'leer' }, 'Zeilen mit „i“ zeigen Stats beim Auswählen.')]));
    UI.logFuellen(logBox, log, v.log.map(l => h('li', {}, h('small', {}, l.kopf + ' '), l.text)));
    legende.replaceChildren(...UI.legende.kurz(v.kaempfer.map(c => ({ ...c, dran: c.id === v.amZug })), false));
    if (aktion) aktion.zeige(v);
  }
  document.addEventListener('design', () => { if (wurzel.isConnected) zeichne(); });
  const warten = h('div', { class: 'warten' }, h('h1', {}, 'Combat Manager'), h('p', {}), h('p', { class: 'notiz hinweis' }));
  ziel.replaceChildren(warten);
  return {
    stand(neu) { v = neu; if (!wurzel.isConnected) { ziel.replaceChildren(wurzel); zeichne(); logBox.scrollTop = logBox.scrollHeight; } else zeichne(); },
    status(text, ok, mehr = '') { details = text + '\n' + mehr; status.textContent = text; status.classList.toggle('ok', !!ok); status.hidden = !text; warten.children[1].textContent = text; warten.children[2].textContent = mehr; },
  };
}

function beitreten(ziel, raum, verbindung = 'beide') {
  const letzte = UI.speicher.lies('beitritt') || {};
  const r = h('input', { value: raum || letzte.raum || '', required: true, autocomplete: 'off', autocapitalize: 'none' });
  const n = h('input', { value: letzte.name || '', required: true, maxlength: 40, autocomplete: 'nickname' });
  const p = h('input', { type: 'password', required: true, autocomplete: 'off' });
  const hinweis = h('p', { class: 'fehlertext', role: 'alert' });
  const verbindungsInfo = {
    peer: 'PeerJS nutzt 0.peerjs.com zur Signalisierung und kann Google STUN sowie PeerJS TURN kontaktieren. Teilnehmende können gegenseitig ihre IP-Adressen erkennen.',
    mqtt: 'Die Verbindung läuft über den öffentlichen Broker broker.emqx.io. Die Nutzdaten sind verschlüsselt; der Broker sieht Verbindungs- und Verkehrsdaten.',
    beide: 'PeerJS nutzt 0.peerjs.com zur Signalisierung und kann Google STUN sowie PeerJS TURN kontaktieren. MQTT über broker.emqx.io startet nach sechs Sekunden als Backup; dessen Broker sieht Verbindungs- und Verkehrsdaten, nicht die verschlüsselten Nutzdaten. Teilnehmende können gegenseitig ihre IP-Adressen erkennen.',
  }[verbindung] || 'PeerJS und MQTT über Drittanbieter werden als Verbindungswege genutzt.';
  ziel.replaceChildren(h('form', { class: 'karte', onsubmit: e => {
    e.preventDefault();
    if (!window.crypto?.subtle) { hinweis.textContent = 'Bitte die Seite über https:// öffnen.'; return; }
    const daten = { raum: Netz.raumName(r.value), name: n.value.trim() };
    UI.speicher.schreib('beitritt', daten);
    let netz = null;
    const a = ansicht(ziel, d => netz.aktion(d));
    netz = Netz.treteBei({ ...daten, passwort: p.value, stand: a.stand, melde: m => {
      if (m.ende) { beitreten(ziel, daten.raum, verbindung); ziel.querySelector('.fehlertext').textContent = m.text; } else a.status(m.offen ? 'Verbunden (' + m.weg + ')' : m.text, m.offen, m.details);
    }, verbindung });
  } }, h('h1', {}, 'Sitzung beitreten'), h('p', {}, 'Raum und Passwort bekommst du von der SL.'),
    h('p', { class: 'hinweis' }, 'Verbindungsweg: ' + ({ peer: 'nur PeerJS/WebRTC', mqtt: 'nur MQTT', beide: 'PeerJS zuerst, MQTT als Backup' }[verbindung] || 'PeerJS zuerst, MQTT als Backup') + '. ' + verbindungsInfo),
    feld('Dein Name', n), feld('Raum', r), feld('Passwort', p), hinweis, h('div', { class: 'reihe' }, h('button', { type: 'submit', class: 'haupt' }, 'Beitreten'), h('a', { href: '#' }, 'Zurück'))));
  (r.value ? (n.value ? p : n) : r).focus();
}
window.Spieler = { beitreten, tisch(ziel) { const a = ansicht(ziel, null); a.status('Warte auf die SL-Ansicht im anderen Fenster …'); Netz.tischEmpfaenger(s => { a.status(''); a.stand(s); }); } };
})();
