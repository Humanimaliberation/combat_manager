/* Verbindung zwischen SL und Spieler:innen.
   Weg 1 „direkt“:     WebRTC, aufgebaut über den PeerJS-Dienst. Der Browser der SL prüft das Passwort.
   Weg 2 „vermittelt“: verschlüsselt über einen MQTT-Broker, wenn Weg 1 nach einigen Sekunden nicht steht.
   Aus Raum und Passwort entstehen Schlüssel. Das Passwort selbst wird nie übertragen.
   Dazu BroadcastChannel für das zweite Fenster am selben Rechner. */
(function () {
'use strict';
const PRAEFIX = 'ebeaea-cm2-', MAX_PERSONEN = 20, KANAL = 'ebeaea-cm-tisch', ERSATZ_NACH = 6000;
const enc = new TextEncoder(), dec = new TextDecoder();
const zufall = (n, abc = 'abcdefghjkmnpqrstuvwxyz23456789') => {
  let s = '';
  while (s.length < n) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 256 - 256 % abc.length) s += abc[b % abc.length]; }
  return s;
};
const raumName = r => String(r).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');

async function schluessel(passwort, raum) {
  const roh = await crypto.subtle.importKey('raw', enc.encode(passwort.trim()), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(PRAEFIX + raum), iterations: 300000 }, roh, 512);
  const mac = await crypto.subtle.importKey('raw', bits.slice(0, 32), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const aes = await crypto.subtle.importKey('raw', bits.slice(32), 'AES-GCM', false, ['encrypt', 'decrypt']);
  const hmac = async t => hex(await crypto.subtle.sign('HMAC', mac, enc.encode(t)));
  return {
    antwort: frage => hmac('frage:' + frage),
    thema: PRAEFIX.slice(0, -1) + '/' + (await hmac('thema')).slice(0, 32), // nur mit Passwort zu erraten
    async zu(richtung, d) {
      const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(richtung) }, aes, enc.encode(JSON.stringify(d))));
      const a = new Uint8Array(12 + c.length); a.set(iv); a.set(c, 12); return a;
    },
    async auf(richtung, b) { try { return JSON.parse(dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12), additionalData: enc.encode(richtung) }, aes, b.slice(12)))); } catch { return null; } },
  };
}
const FEHLER = {
  'browser-incompatible': 'Dieser Browser unterstützt keine Direktverbindung.',
  network: 'Der Vermittlungsdienst ist nicht erreichbar.', 'server-error': 'Der Vermittlungsdienst ist nicht erreichbar.',
  'socket-error': 'Der Vermittlungsdienst ist nicht erreichbar.', 'socket-closed': 'Die Verbindung zum Vermittlungsdienst wurde getrennt.',
  'unavailable-id': 'Der Raumname ist noch belegt.', 'peer-unavailable': 'Der Raum ist gerade nicht offen.', webrtc: 'Die Direktverbindung ist fehlgeschlagen.',
  'negotiation-failed': 'Die Direktverbindung ist fehlgeschlagen.',
};

/* SL: Raum öffnen. hole() liefert den bereits gefilterten Stand, aktion(name, daten) prüft und übernimmt Einträge. */
function oeffneRaum({ raum, passwort, verbindung = 'beide', hole, aktion, melde }) {
  const nutztPeer = verbindung !== 'mqtt', nutztMqtt = verbindung !== 'peer';
  let peer, zu = false, timer, ersatzTimer, falsch = 0, sch = null, broker = null, direktOk = false, direktText = 'Verbinde …', nr = 0;
  const epoche = Date.now(), drin = new Map(), fern = new Map(), erledigt = new Map();
  const stand = () => { nr++; return { art: 'stand', epoche, nr, stand: hole() }; };
  const personen = () => { const p = new Map(); for (const x of fern.values()) p.set(x.id, { name: x.name, weg: 'vermittelt' }); for (const x of drin.values()) p.set(x.id, { name: x.name, weg: 'direkt' }); return [...p.values()]; };
  const sag = () => {
    if (zu) return;
    const vermittelt = !!broker && broker.offen;
    const offen = nutztPeer && direktOk || nutztMqtt && vermittelt;
    const text = offen ? 'Sitzung ist offen' : nutztPeer ? direktText : !Konfig.vermittler ? 'MQTT-Broker ist nicht konfiguriert' : 'Verbinde mit MQTT-Broker …';
    melde({ offen, text, personen: personen(),
      wege: ['PeerJS/WebRTC: ' + (!nutztPeer ? 'ausgeschaltet' : direktOk ? 'bereit' : direktText), 'MQTT: ' + (!nutztMqtt ? 'ausgeschaltet' : !Konfig.vermittler ? 'ausgeschaltet' : vermittelt ? 'bereit' : verbindung === 'beide' ? 'Backup wartet' : 'nicht erreichbar')] });
  };
  const direktStand = (ok, t) => { direktOk = ok; direktText = t || 'bereit'; sag(); };
  const funk = async d => { if (broker && sch) { const b = await sch.zu('sl', d); if (broker) broker.sende(sch.thema + '/alle', b); } };
  const direkt = d => { for (const c of drin.keys()) if (c.open) try { c.send(d); } catch {} };

  function bearbeite(name, d) { // doppelt zugestellte Aktionen nur einmal ausführen
    if (typeof d.id !== 'string' || d.epoche !== epoche) return { art: 'quittung', id: String(d.id).slice(0, 40), ok: false, text: 'Die Sitzung wurde neu gestartet. Bitte noch einmal eintragen.' };
    if (!erledigt.has(d.id)) { erledigt.set(d.id, aktion(name, d.daten)); if (erledigt.size > 500) erledigt.delete(erledigt.keys().next().value); }
    return { art: 'quittung', id: d.id, ...erledigt.get(d.id) };
  }

  function start() {
    if (zu) return;
    direktStand(false, 'Verbinde …');
    peer = new Peer(PRAEFIX + raum, Konfig.peer);
    const dieser = peer;
    peer.on('open', () => direktStand(true));
    peer.on('disconnected', () => { if (!zu && peer === dieser && !dieser.destroyed) { direktStand(false, 'Vermittlung getrennt, verbinde neu …'); setTimeout(() => { if (!zu && !dieser.destroyed && dieser.disconnected) dieser.reconnect(); }, 3000); } });
    peer.on('error', e => {
      if (zu || peer !== dieser || ['peer-unavailable', 'webrtc', 'negotiation-failed'].includes(e.type)) return;
      direktStand(false, (FEHLER[e.type] || 'Fehler: ' + e.type) + ' Neuer Versuch folgt.');
      clearTimeout(timer);
      timer = setTimeout(() => { if (dieser.destroyed || !dieser.open) { dieser.destroy(); start(); } else direktStand(true); }, 5000);
    });
    peer.on('connection', c => {
      const frage = zufall(32);
      let versucht = false;
      const frist = setTimeout(() => { if (!drin.has(c)) c.close(); }, 30000);
      const begruesse = () => c.send({ art: 'frage', frage });
      if (c.open) begruesse(); else c.on('open', begruesse);
      c.on('data', async d => {
        if (!d || typeof d !== 'object') return;
        if (drin.has(c)) { if (d.art === 'aktion') c.send(bearbeite(drin.get(c).name, d)); return; }
        if (d.art !== 'antwort' || versucht) return;
        versucht = true;
        const stimmt = d.antwort === await sch.antwort(frage);
        if (!stimmt || drin.size >= MAX_PERSONEN) {
          if (!stimmt) falsch++;
          setTimeout(() => { try { c.send({ art: 'abgelehnt', text: stimmt ? 'Der Raum ist voll.' : 'Das Passwort stimmt nicht.' }); } catch {} setTimeout(() => c.close(), 500); }, Math.min(10000, 500 * falsch));
          return;
        }
        clearTimeout(frist);
        const id = String(d.id).slice(0, 40);
        drin.set(c, { id, name: String(d.name || 'Ohne Namen').slice(0, 40) }); fern.delete(id);
        c.send(stand()); sag();
      });
      const weg = () => { clearTimeout(frist); if (drin.delete(c)) sag(); };
      c.on('close', weg); c.on('error', weg);
    });
  }
  function ersatzweg() {
    if (!nutztMqtt || broker || !Konfig.vermittler) return;
    broker = verbindeMqtt({
      url: Konfig.vermittler, thema: sch.thema + '/sl', bereit: sag, getrennt: sag,
      nachricht: async b => {
        const d = await sch.auf('spieler', b);
        if (zu || !d || typeof d.id !== 'string') return;
        const id = d.id.slice(0, 40), name = String(d.name || 'Ohne Namen').slice(0, 40);
        if (d.art === 'tschuess') { if (fern.delete(id)) sag(); return; }
        if (!fern.has(id) && fern.size >= MAX_PERSONEN) return;
        const neu = !fern.has(id);
        fern.set(id, { id, name, zeit: Date.now() });
        if (neu) sag();
        if (d.art === 'hallo' || neu) funk(stand());
        if (d.art === 'aktion') funk({ ...bearbeite(name, d.aktion || {}), an: id });
      },
    });
    sag();
  }
  const puls = setInterval(() => {
    direkt({ art: 'puls' });
    let weg = false;
    for (const [id, p] of fern) if (Date.now() - p.zeit > 35000) { fern.delete(id); weg = true; }
    if (weg) sag();
    if (fern.size) funk({ art: 'puls', epoche, nr });
  }, 5000);
  let sammel = null;
  schluessel(passwort, raum).then(s => {
    if (zu) return;
    sch = s;
    if (nutztPeer) start();
    if (verbindung === 'mqtt') ersatzweg();
    else if (verbindung === 'beide') ersatzTimer = setTimeout(ersatzweg, ERSATZ_NACH);
  });
  return {
    aktualisiere() { clearTimeout(sammel); sammel = setTimeout(() => { if (zu || !sch) return; const s = stand(); direkt(s); if (fern.size) funk(s); }, 60); },
    schliesse() {
      direkt({ art: 'ende' }); if (fern.size) funk({ art: 'ende', epoche });
      zu = true; clearInterval(puls); clearTimeout(timer); clearTimeout(ersatzTimer); clearTimeout(sammel);
      const p = peer, b = broker; setTimeout(() => { if (p) p.destroy(); if (b) b.schliesse(); }, 500);
    },
  };
}

/* Spieler:in: beitreten und bei Abbruch selbst neu verbinden */
function treteBei({ raum, passwort, name, verbindung = 'beide', stand, melde }) {
  const id = zufall(16), offen = new Map(), kandidaten = new Set();
  let sch = null, peer = null, conn = null, broker = null, zu = false, weg = null, zuletzt = Date.now(), timer, ersatz, letzte = { epoche: 0, nr: 0 }, eis = '', grund = '', seit = Date.now(), fragt;
  const nutztPeer = verbindung !== 'mqtt', nutztMqtt = verbindung !== 'peer';
  const details = () => ['Weg: ' + (weg || 'noch keiner'), 'PeerJS/WebRTC: ' + (!nutztPeer ? 'ausgeschaltet' : eis || grund || 'nicht versucht'), 'Eigene Adressen: ' + ([...kandidaten].join(', ') || 'keine'), 'MQTT: ' + (!nutztMqtt ? 'ausgeschaltet' : !Konfig.vermittler ? 'ausgeschaltet' : !broker ? 'nicht benutzt' : broker.offen ? 'erreichbar' : 'nicht erreichbar')].join('\n');
  const sag = (text, mehr = {}) => melde({ text, details: details(), ...mehr });
  const funk = async d => { if (broker && sch) { const b = await sch.zu('spieler', { ...d, id, name }); if (broker) broker.sende(sch.thema + '/sl', b); } };
  const direktWeg = () => { const p = peer; peer = conn = null; if (p) p.destroy(); };
  const ersatzWeg = () => { const b = broker; clearInterval(fragt); if (b) { funk({ art: 'tschuess' }); broker = null; setTimeout(() => b.schliesse(), 500); } };
  const ende = t => { if (zu) return; zu = true; clearTimeout(timer); clearTimeout(ersatz); clearInterval(wache); sag(t, { ende: true }); direktWeg(); ersatzWeg(); };

  function empfange(d, ueber) {
    zuletzt = Date.now();
    if (d.art === 'stand') {
      if (d.epoche < letzte.epoche || (d.epoche === letzte.epoche && d.nr <= letzte.nr)) return;
      letzte = { epoche: d.epoche, nr: d.nr };
      if (weg !== ueber) { weg = ueber; clearTimeout(ersatz); clearTimeout(timer); if (ueber === 'direkt') ersatzWeg(); else direktWeg(); }
      sag('Verbunden', { offen: true, weg }); stand(d.stand);
    } else if (d.art === 'quittung') { const w = offen.get(d.id); if (w) w(d); }
    else if (d.art === 'puls' && ueber === 'vermittelt' && d.epoche >= letzte.epoche && (d.epoche > letzte.epoche || d.nr > letzte.nr)) funk({ art: 'hallo' });
    else if (d.art === 'ende' && (ueber === 'direkt' || d.epoche === letzte.epoche)) ende('Die SL hat die Sitzung geschlossen.');
  }
  function direktVersuch() {
    if (zu || weg || !nutztPeer) return;
    direktWeg();
    eis = '';
    const dieser = peer = new Peer(Konfig.peer);
    const nochmal = t => { grund = t; if (zu || peer !== dieser || weg === 'vermittelt') return; if (weg) { weg = null; neuStart(); return; } sag(t + ' Neuer Versuch läuft …'); clearTimeout(timer); timer = setTimeout(direktVersuch, 4000); };
    dieser.on('error', e => nochmal(FEHLER[e.type] || 'Fehler: ' + e.type));
    dieser.on('open', () => {
      if (zu || peer !== dieser) return;
      const c = conn = dieser.connect(PRAEFIX + raum, { reliable: true });
      const pc = c.peerConnection;
      if (pc) {
        pc.addEventListener('icecandidate', e => { if (e.candidate && e.candidate.candidate) kandidaten.add({ host: 'lokal', srflx: 'öffentlich (STUN)', relay: 'Relay (TURN)' }[e.candidate.type] || 'andere'); });
        pc.addEventListener('iceconnectionstatechange', () => { eis = { checking: 'wird geprüft', connected: 'steht', completed: 'steht', failed: 'fehlgeschlagen', disconnected: 'unterbrochen' }[pc.iceConnectionState] || eis; });
      }
      c.on('data', async d => {
        if (zu || c !== conn || !d || typeof d !== 'object') return;
        if (d.art === 'frage') { zuletzt = Date.now(); c.send({ art: 'antwort', id, name, antwort: await sch.antwort(String(d.frage)) }); }
        else if (d.art === 'abgelehnt') ende(String(d.text)); else empfange(d, 'direkt');
      });
      c.on('close', () => { if (c === conn) nochmal('Verbindung getrennt.'); });
    });
  }
  function ersatzStart() {
    if (zu || weg || broker || !nutztMqtt || !Konfig.vermittler) return;
    sag('Direktverbindung klappt nicht, versuche den Ersatzweg …');
    broker = verbindeMqtt({
      url: Konfig.vermittler, thema: sch.thema + '/alle', bereit: () => funk({ art: 'hallo' }), getrennt: () => {},
      nachricht: async b => { const d = await sch.auf('sl', b); if (!zu && broker && d && (!d.an || d.an === id)) empfange(d, 'vermittelt'); },
    });
    fragt = setInterval(() => funk({ art: weg ? 'puls' : 'hallo' }), 8000);
  }
  function neuStart() {
    seit = zuletzt = Date.now(); sag('Verbinde …'); clearTimeout(ersatz);
    if (!nutztPeer) ersatzStart();
    else { direktVersuch(); if (nutztMqtt) ersatz = setTimeout(ersatzStart, ERSATZ_NACH); }
  }
  const wache = setInterval(() => {
    if (zu) return;
    if (weg && Date.now() - zuletzt > 25000) { weg = null; direktWeg(); ersatzWeg(); neuStart(); }
    else if (!weg && Date.now() - seit > 20000) sag('Keine Antwort. Ist die Sitzung offen, und stimmen Raum und Passwort? Neuer Versuch läuft …');
  }, 3000);
  sag('Verbinde …');
  schluessel(passwort, raum).then(s => { if (!zu) { sch = s; neuStart(); } });
  return {
    schliesse: () => ende('Sitzung verlassen.'),
    /* Eintrag senden, bis zu dreimal. Die SL führt ihn wegen der ID trotzdem nur einmal aus. */
    aktion(daten) {
      const d = { art: 'aktion', id: zufall(16), epoche: letzte.epoche, daten };
      return new Promise(fertig => {
        let n = 0;
        const los = () => { if (n++ >= 3) { clearInterval(t); offen.delete(d.id); fertig({ ok: false, text: 'Keine Antwort von der SL. Bitte im Kampflog prüfen, ob der Eintrag angekommen ist.' }); return; } if (weg === 'direkt' && conn && conn.open) conn.send(d); else if (weg === 'vermittelt') funk({ art: 'aktion', aktion: d }); };
        const t = setInterval(los, 3000);
        offen.set(d.id, q => { clearInterval(t); offen.delete(d.id); fertig(q); });
        los();
      });
    },
  };
}

/* Zweites Fenster am selben Rechner, bekommt ebenfalls nur den gefilterten Stand */
function tischSender(hole) {
  const k = new BroadcastChannel(KANAL);
  k.onmessage = e => { if (e.data === 'hallo') sende(); };
  const sende = () => k.postMessage({ stand: hole() });
  return sende;
}
function tischEmpfaenger(stand) {
  const k = new BroadcastChannel(KANAL);
  k.onmessage = e => { if (e.data && e.data.stand) stand(e.data.stand); };
  k.postMessage('hallo');
}
window.Netz = { oeffneRaum, treteBei, tischSender, tischEmpfaenger, zufall, raumName };
})();
