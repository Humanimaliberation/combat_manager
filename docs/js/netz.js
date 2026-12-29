/* Verbindung zwischen SL und Spieler:innen: WebRTC über PeerJS, dazu BroadcastChannel für das zweite Fenster.
   Das Passwort wird nie übertragen: Die SL schickt eine Zufallszahl, zurück kommt deren HMAC. */
(function () {
'use strict';
const PRAEFIX = 'ebeaea-cm1-', MAX_PERSONEN = 20, KANAL = 'ebeaea-cm-tisch';
const zufall = (n, abc = 'abcdefghjkmnpqrstuvwxyz23456789') => {
  let s = '';
  while (s.length < n) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 256 - 256 % abc.length) s += abc[b % abc.length]; }
  return s;
};
const raumName = r => String(r).toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
async function antwort(passwort, raum, frage) {
  const enc = new TextEncoder();
  const roh = await crypto.subtle.importKey('raw', enc.encode(passwort.trim()), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(PRAEFIX + raum), iterations: 200000 }, roh, 256);
  const key = await crypto.subtle.importKey('raw', bits, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(frage)));
}
const FEHLER = {
  'browser-incompatible': 'Dieser Browser unterstützt keine Direktverbindung.',
  network: 'Der Vermittlungsdienst ist nicht erreichbar.', 'server-error': 'Der Vermittlungsdienst ist nicht erreichbar.',
  'socket-error': 'Der Vermittlungsdienst ist nicht erreichbar.', 'socket-closed': 'Die Verbindung zum Vermittlungsdienst wurde getrennt.',
  'unavailable-id': 'Der Raumname ist noch belegt.', 'peer-unavailable': 'Der Raum ist gerade nicht offen.', webrtc: 'Die Direktverbindung ist fehlgeschlagen.',
};

/* SL: Raum öffnen. hole() liefert den bereits gefilterten Stand. */
function oeffneRaum({ raum, passwort, hole, melde }) {
  let peer, zu = false, timer, falsch = 0;
  const drin = new Map();
  const stand = (t, ok) => melde({ text: t, offen: !!ok, personen: [...drin.values()].map(p => p.name) });
  const gut = () => stand('Sitzung ist offen', true);
  function start() {
    if (zu) return;
    stand('Verbinde …');
    peer = new Peer(PRAEFIX + raum, Konfig.peer);
    const dieser = peer;
    peer.on('open', gut);
    peer.on('disconnected', () => { if (!zu && peer === dieser && !dieser.destroyed) { stand('Vermittlung getrennt, verbinde neu …', false); setTimeout(() => { if (!zu && !dieser.destroyed && dieser.disconnected) dieser.reconnect(); }, 3000); } });
    peer.on('error', e => {
      if (zu || peer !== dieser || e.type === 'peer-unavailable') return;
      stand((FEHLER[e.type] || 'Fehler: ' + e.type) + ' Neuer Versuch in 5 Sekunden.');
      if (e.type === 'webrtc') return;
      clearTimeout(timer);
      timer = setTimeout(() => { if (dieser.destroyed || !dieser.open) { dieser.destroy(); start(); } else gut(); }, 5000);
    });
    peer.on('connection', c => {
      const frage = zufall(32);
      let versucht = false;
      const frist = setTimeout(() => { if (!drin.has(c)) c.close(); }, 20000);
      const begruesse = () => c.send({ art: 'frage', frage });
      if (c.open) begruesse(); else c.on('open', begruesse);
      c.on('data', async d => {
        if (!d || typeof d !== 'object') return;
        if (d.art !== 'antwort' || versucht) return;
        versucht = true;
        const soll = await antwort(passwort, raum, frage);
        if (d.antwort !== soll || drin.size >= MAX_PERSONEN) {
          const voll = d.antwort === soll;
          if (!voll) falsch++;
          setTimeout(() => { try { c.send({ art: 'abgelehnt', text: voll ? 'Der Raum ist voll.' : 'Das Passwort stimmt nicht.' }); } catch {} setTimeout(() => c.close(), 500); }, Math.min(10000, 500 * falsch));
          return;
        }
        clearTimeout(frist);
        drin.set(c, { name: String(d.name || 'Ohne Namen').slice(0, 40) });
        c.send({ art: 'stand', stand: hole() });
        gut();
      });
      const weg = () => { clearTimeout(frist); if (drin.delete(c)) gut(); };
      c.on('close', weg); c.on('error', weg);
    });
  }
  const sende = d => { for (const c of drin.keys()) if (c.open) try { c.send(d); } catch {} };
  const puls = setInterval(() => sende({ art: 'puls' }), 5000);
  start();
  return {
    aktualisiere: () => sende({ art: 'stand', stand: hole() }),
    schliesse() { sende({ art: 'ende' }); zu = true; clearInterval(puls); clearTimeout(timer); const p = peer; setTimeout(() => p.destroy(), 300); drin.clear(); stand('Sitzung ist geschlossen'); },
  };
}

/* Spieler:in: beitreten und bei Abbruch selbst neu verbinden */
function treteBei({ raum, passwort, name, stand, melde }) {
  let peer, conn, zu = false, timer, zuletzt = 0, dabei = false;
  const spaeter = (t, ms = 3000) => { if (zu) return; dabei = false; melde({ text: t + ' Neuer Versuch läuft …' }); clearTimeout(timer); timer = setTimeout(verbinde, ms); };
  const ende = t => { zu = true; clearTimeout(timer); clearInterval(wache); melde({ text: t, ende: true }); if (peer) peer.destroy(); };
  function verbinde() {
    if (zu) return;
    if (peer) peer.destroy();
    peer = new Peer(Konfig.peer);
    const dieser = peer;
    zuletzt = Date.now();
    peer.on('error', e => { if (peer === dieser && !dabei) spaeter(FEHLER[e.type] || 'Fehler: ' + e.type); });
    peer.on('open', () => {
      if (zu || peer !== dieser) return;
      const c = conn = dieser.connect(PRAEFIX + raum, { reliable: true });
      c.on('data', async d => {
        if (zu || c !== conn || !d) return;
        zuletzt = Date.now();
        if (d.art === 'frage') c.send({ art: 'antwort', name, antwort: await antwort(passwort, raum, String(d.frage)) });
        else if (d.art === 'stand') { dabei = true; melde({ text: 'Verbunden', offen: true }); stand(d.stand); }
        else if (d.art === 'abgelehnt') ende(String(d.text));
        else if (d.art === 'ende') ende('Die SL hat die Sitzung geschlossen.');
      });
      c.on('close', () => { if (c === conn) spaeter('Verbindung getrennt.'); });
    });
  }
  const wache = setInterval(() => { if (!zu && Date.now() - zuletzt > 25000) { zuletzt = Date.now(); spaeter('Keine Antwort von der SL.', 0); } }, 3000);
  melde({ text: 'Verbinde …' });
  verbinde();
  return { schliesse: () => ende('Sitzung verlassen.') };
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
