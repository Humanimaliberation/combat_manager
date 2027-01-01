/* Codebuch: Bezeichnungen, Abkürzungen und Tooltips an einer Stelle. */
window.Codebuch = {
  felder: {
    name: { lang: 'Name' },
    ini: { kurz: 'Ini', lang: 'Initiative', tipp: '1W10 + Handelnwert, ohne Rüstungsmalus. Nachkommastelle nur bei Gleichstand.' },
    tp: { kurz: 'TP', lang: 'Trefferpunkte', tipp: 'Körperliche Lebenspunkte. 0 = tot.' },
    tpMax: { kurz: 'TP max', lang: 'Trefferpunkte (Maximum)' },
    gp: { kurz: 'GP', lang: 'Geistige Lebenspunkte', tipp: '0 = kampfunfähig.' },
    gpMax: { kurz: 'GP max', lang: 'Geistige Lebenspunkte (Maximum)' },
    handeln: { kurz: 'Handeln', lang: 'Handelnwert', tipp: 'FW der Fertigkeitengruppe Handeln.' },
    ruestungswert: { kurz: 'RW', lang: 'Rüstungswert', tipp: 'Wert aus der Rüstung. Grundwert und Rüstungsteile werden zusammengerechnet.' },
    ruestungsmalus: { kurz: 'RM', lang: 'Rüstungsmalus', tipp: 'Malus auf Handeln-Würfe, nicht auf Schutzproben und Initiative: RW/3, bei meisterhafter Rüstung RW/6.' },
    sw: { kurz: 'SW', lang: 'Schutzwert', tipp: 'Rüstungswert + Handeln, höchstens 65, gilt bei jedem Angriff. Bei Kampf- oder Handlungsunfähigkeit zählt nur der Rüstungswert.' },
    notiz: { lang: 'Notiz (nur SL)' },
  },
  gruppen: { sc: 'SC', verbuendet: 'Verbündete', gegner: 'Gegner' },
  sichtbarkeit: {
    sichtbar: { lang: 'sichtbar', tipp: 'Spieler:innen sehen Name, Gruppe und Zustand.' },
    anonym: { lang: 'anonym (???)', tipp: 'Spieler:innen sehen nur ??? und den Ini-Wert.' },
    unsichtbar: { lang: 'ganz unsichtbar', tipp: 'Spieler:innen sehen nichts. Neue Aktionen sind automatisch geheim.' },
  },
  token: {
    schwerter: 'Gekreuzte Schwerter', pfeile: 'Zwei Pfeile', speere: 'Gekreuzte Speere', wolf: 'Wolf', schaedel: 'Schädel', schaedel2: 'Zwei Schädel', schaedel3: 'Drei Schädel', hornschaedel: 'Gehörnter Schädel (groß)', riesenschaedel: 'Vampirschädel mit Hörnern (riesig)', troll: 'Troll (groß)',
    kreuz: 'Heiliges Kreuz', auge: 'Auge', faust: 'Faust', schild: 'Schild', zauberstab: 'Zauberstab', kapuze: 'Kapuze', hexenhut: 'Hexenhut', blaetter: 'Drei Blätter', fluegel: 'Geflügeltes Schwert', pfote: 'Pfote', doppelaxt: 'Doppelaxt', laute: 'Laute',
  },
  waffenkategorien: {
    klingen: { lang: 'Dolche & Schwerter' }, aexte: { lang: 'Äxte und Hämmer' }, stangen: { lang: 'Stab- und Stangenwaffen' }, hybrid: { lang: 'Hybridwaffen' }, nahkampf: { lang: 'Sonstiges, Nahkampf' },
    armbrust: { lang: 'Armbrüste' }, bogen: { lang: 'Bögen' }, schleuder: { lang: 'Schleudern' }, schuss: { lang: 'Schusswaffen' }, fernkampf: { lang: 'Sonstiges, Fernkampf' },
  },
  slots: { kopf: 'Kopf', rumpf: 'Rumpf', arme: 'Arme', beine: 'Beine', mantel: 'Mantel', schild: 'Schild' },
  ruestungsklassen: { leicht: 'RW 1 bis 10', mittel: 'RW 11 bis 20', schwer: 'RW ab 21' },
  spalten: { token: 'Token', name: 'Name', tp: 'TP', gp: 'GP', zustand: 'Zustand', ausruestung: 'Ausrüstung', ini: 'Ini', sicht: 'Sichtbarkeit' },
  // Spalten: übrige TP bzw. GP, Zustand nach TP, Zustand nach GP
  zustaende: [['90–100 %', 'unversehrt', 'unversehrt'], ['60–<90 %', 'leicht verletzt', 'leicht entmutigt'], ['40–<60 %', 'verletzt', 'entmutigt'], ['10–<40 %', 'schwer verletzt', 'schwer entmutigt'], ['<10 %', 'dem Tode nahe', 'der Verzweiflung nahe'], ['0', 'tot', 'kampfunfähig']],
  zeige: { zustand: 'Zustand (z.B. „leicht verletzt“)', werte: 'Werte und Zahlen', waffen: 'Waffen', ruestung: 'Rüstung', faehigkeiten: 'Fertigkeiten und Zauber' },
  wertarten: [['tp-', 'TP Schaden'], ['tp+', 'TP Heilung'], ['gp-', 'GP Schaden'], ['gp+', 'GP Heilung']],
  wertTipp: 'Zahl oder Wurf, z.B. „16“, „5W10“, „5W10+3“, kritisch „5W10x2“',
  dauerTipp: '„3“ = 3 Runden, „10 min“, „1 h“ (1 min = 20 R), leer = unbegrenzt',
  kategorien: ['SC', 'Tiere', 'Mystische Kreaturen', 'Untote', 'Magiewirker', 'Kämpfer:innen (Nah)', 'Kämpfer:innen (Fern)', 'Heimliche', 'Sonstige'],
};
/* Waffen- und Schildeigenschaften stehen nur in kurzregeln.md. { Name: { text, x } }, x: hat eine Stärke wie „Flink 10“ */
Codebuch.eigenschaften = Object.fromEntries([...((window.KURZREGELN || '').split('### Waffen- und Schildeigenschaften')[1] || '').split(/\n#/)[0].matchAll(/^- \*\*(.+?)( X)?\*\*:? *(.*)$/gm)].map(m => [m[1], { text: m[3], x: !!m[2] }]));
/* „Flink 10“ → { name: 'Flink', wert: '10', text: '+10 auf den AW.' }, text ist null bei eigenen Eigenschaften */
Codebuch.eigenschaft = e => {
  const m = e.match(/^(.+?) (\d+)$/), mit = m && (Codebuch.eigenschaften[m[1]] || {}).x, r = Codebuch.eigenschaften[mit ? m[1] : e];
  return { name: mit ? m[1] : e, wert: mit ? m[2] : '', text: r ? (mit ? r.text.replace(/\bX\b/g, m[2]) : r.text) : null };
};
