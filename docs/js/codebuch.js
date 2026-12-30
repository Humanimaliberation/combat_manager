/* Codebuch: Bezeichnungen, Abkürzungen und Tooltips an einer Stelle. */
window.Codebuch = {
  felder: {
    name: { lang: 'Name' },
    ini: { kurz: 'Ini', lang: 'Initiative', tipp: '1W10 + Handelnwert - Rüstungsmalus. Nachkommastelle nur bei Gleichstand.' },
    tp: { kurz: 'TP', lang: 'Trefferpunkte', tipp: 'Körperliche Lebenspunkte. 0 = bewusstlos, -10 = tot.' },
    tpMax: { kurz: 'TP max', lang: 'Trefferpunkte (Maximum)' },
    gp: { kurz: 'GP', lang: 'Geistige Lebenspunkte', tipp: '0 = kampfunfähig.' },
    gpMax: { kurz: 'GP max', lang: 'Geistige Lebenspunkte (Maximum)' },
    handeln: { kurz: 'Handeln', lang: 'Handelnwert', tipp: 'FW der Fertigkeitengruppe Handeln.' },
    ruestungsbonus: { kurz: 'RB', lang: 'Rüstungsbonus', tipp: 'Passive Verteidigung: Probe auf RB, beliebig oft pro Runde.' },
    ruestungsmalus: { kurz: 'RM', lang: 'Rüstungsmalus', tipp: 'Malus auf Handeln-Würfe und Initiative: RB/3, bei meisterhafter Rüstung RB/6.' },
    ruestungswert: { kurz: 'RW', lang: 'Rüstungswert', tipp: 'RB + Handeln. Aktive Verteidigung, 1x pro Runde.' },
    notiz: { lang: 'Notiz (nur SL)' },
  },
  gruppen: { sc: 'SC', verbuendet: 'Verbündete', gegner: 'Gegner' },
  sichtbarkeit: {
    sichtbar: { lang: 'sichtbar', tipp: 'Spieler:innen sehen Name, Gruppe und Zustand.' },
    anonym: { lang: 'anonym (???)', tipp: 'Spieler:innen sehen nur ??? und den Ini-Wert.' },
    unsichtbar: { lang: 'ganz unsichtbar', tipp: 'Spieler:innen sehen nichts. Neue Aktionen sind automatisch geheim.' },
  },
  typen: {
    nahkampf: { zeichen: '⚔️', lang: 'Nahkampf' }, fernkampf: { zeichen: '🏹', lang: 'Fernkampf' }, magie: { zeichen: '✨', lang: 'Magie' },
    heilung: { zeichen: '➕', lang: 'Heilung' }, heimlich: { zeichen: '🌙', lang: 'Heimlich' }, boss: { zeichen: '👑', lang: 'Boss' },
  },
  zustandsTipp: ['Einstufung nach übrigen TP:', 'quasi unversehrt: 75 bis 100 %', 'leicht verletzt: 50 bis unter 75 %', 'verletzt: 25 bis unter 50 %', 'schwer verletzt: 10 bis unter 25 %', 'dem Tode nahe: unter 10 %', 'bewusstlos: 0 TP oder weniger', 'tot: -10 TP oder weniger', 'Für GP gilt dieselbe Skala (entmutigt), bei 0 GP kampfunfähig.'].join('\n'),
  zeige: { zustand: 'Zustand (z.B. „leicht verletzt“)', werte: 'Werte und Zahlen', waffen: 'Waffen', ruestung: 'Rüstung', faehigkeiten: 'Fertigkeiten und Zauber' },
  wertarten: [['tp-', 'TP Schaden'], ['tp+', 'TP Heilung'], ['gp-', 'GP Schaden'], ['gp+', 'GP Heilung']],
  dauerTipp: '„3“ = 3 Runden, „10 min“, „1 h“, leer = unbegrenzt',
  kategorien: ['SC', 'Tiere', 'Mystische Kreaturen', 'Untote', 'Magiewirker', 'Kämpfer:innen (Nah)', 'Kämpfer:innen (Fern)', 'Heimliche', 'Sonstige'],
};
