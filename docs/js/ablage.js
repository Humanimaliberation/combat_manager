/* Kampfstände als Datei. In Chrome und Edge direkt in einem gewählten Session-Ordner, sonst über Download und Dateiauswahl. */
(function () {
'use strict';
const { h, knopf, dialog, frage, melde } = UI, kann = typeof window.showDirectoryPicker === 'function';
let ordner = null, zuletzt = null;
/* Den Verweis auf den Ordner merkt sich der Browser in IndexedDB */
const db = tat => new Promise((ok, nein) => {
  const o = indexedDB.open('cm-ablage', 1);
  o.onupgradeneeded = () => o.result.createObjectStore('ablage');
  o.onerror = () => nein(o.error);
  o.onsuccess = () => { const t = o.result.transaction('ablage', 'readwrite'), r = tat(t.objectStore('ablage')); t.oncomplete = () => { o.result.close(); ok(r.result); }; t.onerror = () => nein(t.error); };
});
const bereit = kann ? db(s => s.get('ordner')).then(o => { ordner = o || null; }).catch(() => {}) : Promise.resolve();
const erlaubt = async o => (await o.queryPermission({ mode: 'readwrite' })) === 'granted' || (await o.requestPermission({ mode: 'readwrite' })) === 'granted';
async function waehle() {
  try { ordner = await showDirectoryPicker({ id: 'cm-sessions', mode: 'readwrite' }); } catch (e) { if (e.name !== 'AbortError') melde('Der Ordner lässt sich nicht öffnen: ' + e.message, 'fehler'); return false; }
  zuletzt = null;
  await db(s => s.put(ordner, 'ordner')).catch(() => melde('Der Ordner gilt nur, bis du die Seite neu lädst.'));
  return true;
}
const dateiname = k => 'kampf_' + UI.dateiname(k.name || 'ebeaea') + '.json';
async function schreibe(name, k) {
  const d = await ordner.getFileHandle(name, { create: true }), w = await d.createWritable();
  await w.write(JSON.stringify(k, null, 2)); await w.close();
  zuletzt = name; melde('Gespeichert: ' + ordner.name + '/' + name);
}
async function speichere(k) {
  await bereit;
  const name = dateiname(k);
  if (!ordner) { UI.herunterladen(name, k); return; }
  try {
    if (!await erlaubt(ordner)) throw new Error('kein Zugriff');
    const da = name !== zuletzt && await ordner.getFileHandle(name).then(() => true, e => { if (e.name === 'NotFoundError') return false; throw e; });
    if (da) frage('Datei ersetzen?', '„' + name + '“ gibt es im Session-Ordner schon. Den Namen des Kampfs änderst du unter ⚙.', () => { schreibe(name, k).catch(fehlschlag(name, k)); }, 'Ersetzen');
    else await schreibe(name, k);
  } catch (e) { fehlschlag(name, k)(e); }
}
const fehlschlag = (name, k) => e => { melde('Der Session-Ordner ist nicht erreichbar (' + e.message + '). Der Kampf wird stattdessen heruntergeladen.', 'fehler'); UI.herunterladen(name, k); };
/* fertig(daten) übernimmt den Kampf und wirft bei ungültigen Daten */
async function lade(fertig) {
  await bereit;
  const liste = h('ul', { class: 'dbliste' }), kopf = h('p', { class: 'hinweis' });
  const nimm = (daten, name) => { try { fertig(daten); zuletzt = name; d.close(); } catch (e) { melde(e.message, 'fehler'); } };
  async function zeichne() {
    if (!kann) { kopf.textContent = 'Einen Session-Ordner unterstützen nur Chrome und Edge am Computer. In diesem Browser speicherst und lädst du einzelne Dateien.'; return; }
    if (!ordner) { kopf.textContent = 'Wähle einmal einen Ordner, z.B. „docs/data/sessions“ in deiner Kopie des Repos. „Speichern“ schreibt dann direkt hinein.'; liste.replaceChildren(); return; }
    kopf.textContent = 'Session-Ordner: ' + ordner.name;
    try {
      if (!await erlaubt(ordner)) throw new Error('kein Zugriff');
      const dateien = [];
      for await (const [name, x] of ordner.entries()) if (x.kind === 'file' && name.endsWith('.json')) dateien.push({ name, datei: await x.getFile() });
      dateien.sort((a, b) => b.datei.lastModified - a.datei.lastModified);
      liste.replaceChildren(...dateien.map(({ name, datei }) => h('li', { class: 'zeile' }, h('span', { class: 'name' }, name, h('small', {}, ' ' + new Date(datei.lastModified).toLocaleString('de-DE', { dateStyle: 'short', timeStyle: 'short' }))), knopf('Laden', async () => { try { nimm(JSON.parse(await datei.text()), name); } catch { melde('Die Datei enthält kein gültiges JSON.', 'fehler'); } }, { class: 'haupt', 'aria-label': name + ' laden' }))));
      if (!dateien.length) liste.append(h('li', { class: 'leer' }, 'Noch keine Dateien in diesem Ordner.'));
    } catch (e) { kopf.textContent = 'Der Session-Ordner „' + ordner.name + '“ ist nicht erreichbar (' + e.message + '). Wähle ihn neu.'; liste.replaceChildren(); }
  }
  const d = dialog('Kampf laden', [kopf, liste, h('div', { class: 'reihe' },
    kann && knopf('Session-Ordner wählen', async () => { if (await waehle()) zeichne(); }),
    knopf('Datei wählen', () => UI.dateiWaehlen(x => nimm(x, null))), knopf('Beispielkampf', () => nimm(VORGABEN.beispiel, null)))]);
  await zeichne();
}
window.Ablage = { speichere, lade };
})();
