(function () {
'use strict';
const { h } = UI, app = document.getElementById('app');
function route() {
  const t = location.hash.slice(1);
  if (t === 'sl') return SL.oeffne(app);
  if (t === 'tisch') return Spieler.tisch(app);
  if (t === 'beitreten' || t.startsWith('raum=')) {
    const q = new URLSearchParams(t), r = q.get('raum') || '', v = q.get('verbindung');
    return Spieler.beitreten(app, Netz.raumName(r), ['peer', 'mqtt'].includes(v) ? v : 'beide');
  }
  app.replaceChildren(h('div', { class: 'karte' }, h('h1', {}, 'Combat Manager'), h('p', {}, 'Für How to be a Hero in Ebeäa.'),
    h('a', { class: 'grosslink', href: '#beitreten' }, h('b', {}, 'Als Spieler:in beitreten'), h('span', {}, 'Mit Raum und Passwort von der SL')),
    h('a', { class: 'grosslink', href: '#sl' }, h('b', {}, 'Kampf leiten (SL)'), h('span', {}, 'Alle Daten bleiben in deinem Browser')),
    h('p', {}, 'Link zum Source-Code:'),
    h('a', { href: 'https://github.com/humanimaliberation/combat_manager', target: '_blank' }, 'GitHub'),
  ));
}
// Neu laden trennt alte Verbindungen und Fensterkanäle sicher
addEventListener('hashchange', () => location.reload());
route();
})();
