/* Codebuch: Bezeichnungen, Abkürzungen und Tooltips an einer Stelle. */
window.Codebuch = {
  felder: {
    name: { lang: 'Name' },
    ini: { kurz: 'Ini', lang: 'Initiative', tipp: '1W10 + Handelnwert - Rüstungsmalus. Nachkommastelle nur bei Gleichstand.' },
    tp: { kurz: 'TP', lang: 'Trefferpunkte', tipp: 'Körperliche Lebenspunkte. 0 = tot.' },
    tpMax: { kurz: 'TP max', lang: 'Trefferpunkte (Maximum)' },
    gp: { kurz: 'GP', lang: 'Geistige Lebenspunkte', tipp: '0 = kampfunfähig.' },
    gpMax: { kurz: 'GP max', lang: 'Geistige Lebenspunkte (Maximum)' },
    handeln: { kurz: 'Handeln', lang: 'Handelnwert', tipp: 'FW der Fertigkeitengruppe Handeln.' },
    ruestungswert: { kurz: 'RW', lang: 'Rüstungswert', tipp: 'Wert aus der Rüstung. Grundwert und Rüstungsteile werden zusammengerechnet.' },
    ruestungsmalus: { kurz: 'RM', lang: 'Rüstungsmalus', tipp: 'Malus auf Handeln-Würfe und Initiative: RW/3, bei meisterhafter Rüstung RW/6.' },
    sw: { kurz: 'SW', lang: 'Schutzwert', tipp: 'Rüstungswert + Handeln, gilt bei jedem Angriff. Bei Kampf- oder Handlungsunfähigkeit zählt nur der Rüstungswert.' },
    notiz: { lang: 'Notiz (nur SL)' },
  },
  gruppen: { sc: 'SC', verbuendet: 'Verbündete', gegner: 'Gegner' },
  sichtbarkeit: {
    sichtbar: { lang: 'sichtbar', tipp: 'Spieler:innen sehen Name, Gruppe und Zustand.' },
    anonym: { lang: 'anonym (???)', tipp: 'Spieler:innen sehen nur ??? und den Ini-Wert.' },
    unsichtbar: { lang: 'ganz unsichtbar', tipp: 'Spieler:innen sehen nichts. Neue Aktionen sind automatisch geheim.' },
  },
  // Tokens: gegner = nummerierte Standard-Tokens, groß mit Totenkopf. Die übrigen sind Platzhalter für die Klassen der SC.
  token: {
    schwerter: { lang: 'Gekreuzte Schwerter', gegner: true }, pfeile: { lang: 'Gekreuzte Pfeile', gegner: true }, speere: { lang: 'Gekreuzte Speere', gegner: true }, totenkopf: { lang: 'Totenkopf', gegner: true },
    schild: { lang: 'Schild (Klasse, Platzhalter)' }, bogen: { lang: 'Bogen (Klasse, Platzhalter)' }, stern: { lang: 'Stern (Klasse, Platzhalter)' }, krone: { lang: 'Krone (Klasse, Platzhalter)' },
  },
  waffenkategorien: {
    klingen: { zeichen: '🗡️', lang: 'Dolche & Schwerter' }, aexte: { zeichen: '🪓', lang: 'Äxte und Hämmer' }, stangen: { zeichen: '🔱', lang: 'Stangenwaffen' }, hybrid: { zeichen: '⚔️', lang: 'Hybridwaffen' }, nahkampf: { zeichen: '👊', lang: 'Sonstiges, Nahkampf' },
    armbrust: { zeichen: '🎯', lang: 'Armbrüste' }, bogen: { zeichen: '🏹', lang: 'Bögen' }, schleuder: { zeichen: '🪃', lang: 'Schleudern' }, schuss: { zeichen: '🔫', lang: 'Schusswaffen' }, fernkampf: { zeichen: '☄️', lang: 'Sonstiges, Fernkampf' },
  },
  slots: { kopf: 'Kopf', rumpf: 'Rumpf', arme: 'Arme', beine: 'Beine', mantel: 'Mantel', schild: 'Schild' },
  ruestungsklassen: { leicht: 'RW 1 bis 10', mittel: 'RW 11 bis 20', schwer: 'RW ab 21' },
  spalten: { token: 'Token', name: 'Name', tp: 'TP', gp: 'GP', zustand: 'Zustand', ausruestung: 'Ausrüstung', ini: 'Ini', sicht: 'Sichtbarkeit' },
  zustandsTipp: ['Einstufung nach übrigen TP:', 'quasi unversehrt: 75 bis 100 %', 'leicht verletzt: 50 bis unter 75 %', 'verletzt: 25 bis unter 50 %', 'schwer verletzt: 10 bis unter 25 %', 'dem Tode nahe: unter 10 %', 'tot: 0 TP oder weniger', 'Für GP gilt dieselbe Skala (entmutigt), bei 0 GP kampfunfähig.'].join('\n'),
  zeige: { zustand: 'Zustand (z.B. „leicht verletzt“)', werte: 'Werte und Zahlen', waffen: 'Waffen', ruestung: 'Rüstung', faehigkeiten: 'Fertigkeiten und Zauber' },
  wertarten: [['tp-', 'TP Schaden'], ['tp+', 'TP Heilung'], ['gp-', 'GP Schaden'], ['gp+', 'GP Heilung']],
  wertTipp: 'Zahl oder Wurf, z.B. „16“, „5W10“, „5W10+3“, kritisch „5W10x2“',
  dauerTipp: '„3“ = 3 Runden, „10 min“, „1 h“, leer = unbegrenzt',
  kategorien: ['SC', 'Tiere', 'Mystische Kreaturen', 'Untote', 'Magiewirker', 'Kämpfer:innen (Nah)', 'Kämpfer:innen (Fern)', 'Heimliche', 'Sonstige'],
};
/* Waffen- und Rüstungseigenschaften stehen nur in kurzregeln.md: { Name: Beschreibung } */
Codebuch.eigenschaften = (() => {
  const lies = titel => Object.fromEntries([...((window.KURZREGELN || '').split('### ' + titel)[1] || '').split(/\n#/)[0].matchAll(/^- \*\*(.+?)\*\*:? *(.*)$/gm)].map(m => [m[1], m[2]]));
  return { waffen: lies('Waffeneigenschaften'), ruestung: lies('Rüstungseigenschaften') };
})();
