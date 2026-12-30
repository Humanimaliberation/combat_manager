/* Sehr kleiner MQTT-3.1.1-Client über WebSocket: verbinden, abonnieren, senden (QoS 0). Verbindet sich selbst neu. */
(function () {
'use strict';
const enc = new TextEncoder(), dec = new TextDecoder();
const kette = teile => { const a = new Uint8Array(teile.reduce((n, t) => n + t.length, 0)); let i = 0; for (const t of teile) { a.set(t, i); i += t.length; } return a; };
const wort = n => [n >> 8, n & 255];
const zeichen = t => { const b = enc.encode(t); return kette([wort(b.length), b]); };
function paket(kopf, ...teile) {
  const inhalt = kette(teile), laenge = [];
  let n = inhalt.length;
  do { laenge.push((n % 128) | (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n);
  return kette([[kopf], laenge, inhalt]);
}
function verbindeMqtt({ url, thema, bereit, nachricht, getrennt }) {
  let ws, zu = false, offen = false, puffer = new Uint8Array(0), ping, neu, warte = 1000, gehoert = 0;
  function lies() {
    for (;;) {
      let n = 0, faktor = 1, i = 1;
      for (;;) { if (i >= puffer.length) return; const b = puffer[i++]; n += (b & 127) * faktor; if (!(b & 128)) break; faktor *= 128; if (i > 5) { ws.close(); return; } }
      if (puffer.length < i + n) return;
      const typ = puffer[0] >> 4, qos = (puffer[0] >> 1) & 3, inhalt = puffer.slice(i, i + n);
      puffer = puffer.slice(i + n);
      if (typ === 2) { if (inhalt[1] !== 0) { ws.close(); return; } ws.send(paket(0x82, wort(1), zeichen(thema), [0])); }
      else if (typ === 9) { offen = true; warte = 1000; bereit(); }
      else if (typ === 3) { const l = inhalt[0] * 256 + inhalt[1]; nachricht(inhalt.slice(2 + l + (qos ? 2 : 0)), dec.decode(inhalt.slice(2, 2 + l))); }
    }
  }
  function start() {
    if (zu) return;
    puffer = new Uint8Array(0);
    try { ws = new WebSocket(url, 'mqtt'); } catch { getrennt(); return; }
    ws.binaryType = 'arraybuffer';
    const dieser = ws, frist = setTimeout(() => dieser.close(), 10000);
    ws.onopen = () => {
      gehoert = Date.now();
      const id = 'cm' + Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join('');
      dieser.send(paket(0x10, zeichen('MQTT'), [4, 2], wort(45), zeichen(id)));
      ping = setInterval(() => { if (Date.now() - gehoert > 50000) dieser.close(); else if (dieser.readyState === 1) dieser.send(new Uint8Array([0xc0, 0])); }, 20000);
    };
    ws.onmessage = e => { gehoert = Date.now(); clearTimeout(frist); puffer = kette([puffer, new Uint8Array(e.data)]); lies(); };
    ws.onclose = () => { clearTimeout(frist); clearInterval(ping); offen = false; if (zu) return; getrennt(); neu = setTimeout(start, warte); warte = Math.min(20000, warte * 2); };
  }
  start();
  return {
    get offen() { return offen; },
    sende(ziel, bytes) { if (offen && ws.readyState === 1) ws.send(paket(0x30, zeichen(ziel), bytes)); },
    schliesse() { zu = true; clearTimeout(neu); clearInterval(ping); offen = false; if (ws) { try { if (ws.readyState === 1) ws.send(new Uint8Array([0xe0, 0])); } catch {} ws.close(); } },
  };
}
window.verbindeMqtt = verbindeMqtt;
})();
