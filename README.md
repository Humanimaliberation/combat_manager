# combat_manager

## Demo

Interaktive Demo über Github Pages: [Demo-Link](https://humanimaliberation.github.io/combat_manager)

## Prototyp benutzen

Der Combat Manager ist eine statische Seite in `docs/`. Niemand muss etwas installieren.

- **Veröffentlichen:** Auf GitHub unter Settings > Pages "Deploy from a branch" wählen, dann `main` und `/docs`.
- **SL:** Seite öffnen, "Kampf leiten (SL)", dann "Sitzung öffnen". Link und Passwort an die Gruppe schicken.
- **Spieler:innen:** Link öffnen, Namen und Passwort eingeben.
- **Am Tisch:** "Spielerfenster" öffnet die Ansicht für den zweiten Bildschirm.
- **Ausprobieren:** Unter "Char-DB" die Datei `beispiele/db_beispiel.json` importieren.

### Verbindung

GitHub Pages liefert nur das Programm aus. Der Browser der SL hält den Kampf und schickt den anderen nur,
was sie sehen dürfen. Dafür gibt es zwei Wege:

1. **Direkt (WebRTC):** Der kostenlose Dienst PeerJS macht die Browser miteinander bekannt, danach reden sie direkt.
2. **Vermittelt (Ersatzweg):** Steht die Direktverbindung nach 6 Sekunden nicht, laufen die Daten über den
   öffentlichen MQTT-Broker `broker.emqx.io`. Sie sind mit einem Schlüssel aus Raum und Passwort Ende-zu-Ende
   verschlüsselt. Der Broker ist ein Testdienst ohne Garantie, das Passwort sollte nicht zu erraten sein.

Der Knopf "Verbunden (...)" bei den Spieler:innen zeigt den benutzten Weg und Details zur Fehlersuche.
Beide Dienste lassen sich in `docs/js/konfig.js` austauschen (dann auch die Content-Security-Policy in `docs/index.html`).

### Daten

Kampf und Char-DB liegen nur im Browser der SL. Mit "Speichern" und "DB exportieren" werden sie
als JSON-Datei gesichert. Diese Dateien gehören nicht in das öffentliche Repository
(`.gitignore` schließt `kampf_*.json`, `char_*.json` und `db_*.json` aus).

Für die Entwicklung:
- Tests: `node --test`
- Nach Änderungen an `kurzregeln.md`: `node werkzeuge/kurzregeln-einbetten.js`
- `docs/js/logik.js` enthält die Regeln, `docs/js/netz.js` und `docs/js/mqtt.js` die Verbindung, `docs/js/codebuch.js` Begriffe und Tooltips.

## Abkürzungen

- AW: Angriffswert (FW zum Angreifen)
- Char: Charakter (vgl. NSC u. SC)
- FW: Fertigkeitswert
- GP: Geistige Lebenspunkte (äquivalent zu TP)
- Ini: Initiative
- NSC: Nicht-Spiel-Charakter (vgl. Char u. SC)
- RB: Rüstungsbonus
- RM: Rüstungsmalus
- RW: Rüstungswert
- SC: Spiel-Charakter (vgl. Char u. NSC)
- SL: Spielleitung (Gamemaster)
- TP: Trefferpunkte (äquivalent zu GP, quasi körperliche Lebenspunkte)

## Grundidee

Interaktives HTML Board u.a. zum Tracken der:
- Initative-Reihenfolge,
- TP-Werte von Chars (SC/NSC),
- zeitabhängigen Effekte
- Kampflogs

Es soll zwei Ansichten geben, einmal die SL-Ansicht, einmal die Spieler:innen Ansicht.

## Funktionen

nach allgemeinen Buttons:
- Speichern/Laden (Kampf-Session)
- Char hinzufügen (blanko oder aus Datenbank)
- Char exportieren (nach Datenbank)
- Effekt hinzufügen
- nächster Zug
- vorheriger Zug
- Runde +1 / Runde -1
- Undo / Redo

nach Anzeigefeldern:
- Ini-Reihenfolge (eine Zeile je Char, Zeitabfolge von oben nach unten)
- Effekte (Liste wirkender zeitabhängiger Effekte)
- Kampflog
- Stats in Langform des aktuellen Charakters oder des ausgewählten Charakters


### Bearbeiten und Verbergen (SL)

- In der SL-Ansicht sind möglichst alle Einträge direkt bearbeitbar.
- Die SL kann Informationen verbergen, z.B. so, dass Spieler:innen nur sehen, dass bei
  diesem Ini-Wert ein Char dran ist, aber nicht, wer das ist oder welche Eigenschaften er hat.
- Sichtbarkeit je Char: "sichtbar", "anonym" ("???" mit Ini) oder "ganz unsichtbar".
- Log und Effekte verweisen auf den Char. Wird er von "anonym" auf "sichtbar" gestellt,
  erscheint sein Name auch in älteren Einträgen.

### Effekte

Ein Effekt hat Ursprung, ein oder mehrere Ziele (oder "Fläche"), Dauer und Kommentar.
Wer sich in einer Fläche aufhält, entscheidet die SL. Eine Battle Map ist vorerst nicht geplant.

### Farbliche Codierung

Farben sind wählbar. Die Voreinstellung vermeidet Rot gegen Grün:
- SC: dunkelblau
- Verbündete: hellblau
- Gegner: orange, später optional abgestuft nach Schwierigkeitsgrad

Der Typ (Nahkampf, Fernkampf, Magie, Heilung, Heimlich, Boss, ...) wird als Symbol angezeigt.

### Ideen für später

- Aktionen direkt über den Combat Manager ausführen:
	+ einfache Angriffe: Waffe und Zielperson wählen, optional Modifikatoren angeben,
	  Angriff, Verteidigung und Schaden würfeln
	+ "letzte Aktion wiederholen", z.B. "Angriff Waffe X auf Y (u. Z)"
- TP/GP anrechnen (+ oder -, je nachdem, ob Heilung oder Schaden)
- Fähigkeiten oder Waffen deaktivieren (z.B. bei Entwaffnen oder beim Zustand "stumm"
  für Zauber mit verbalem Zauberspruch)
- Tooltips für Waffen- und Rüstungseigenschaften, Zustände, Abkürzungen und
  Spielwerte (siehe Codebuch)
- Anzeigbare Kurzregeln


## Entwürfe (ASCII-Skizzen) für verschiedene Anzeigen 

SL und Spieler:innen haben verschiedene Layouts.

SL-Ansicht:
```
[Speichern] [Laden] [Char +] [Effekt +] [Undo] [Redo]      [Runde -1] R3 [Runde +1]
links: [Ini-Reihenfolge]    | rechts: [Stats]      (offen)
                            | rechts: [Kampflog]   (offen)
                            | rechts: [Effekte]    (eingeklappt)
                            | rechts: [Kurzregeln] (eingeklappt)
[vorheriger Zug]              Dran: Wachmann               [nächster Zug]
```

Spieler:innen-Ansicht:
```
Runde 3                       Dran: Wachmann               Danach: Dieb
links: [Ini-Reihenfolge, große Schrift] | rechts: [Stats des SC]
                                        | rechts: [Kampflog, letzte Einträge]
```

- Die rechten Felder lassen sich einzeln ein- und ausklappen (ähnlich wie bei `btop`).
  Offene Felder teilen sich die verfügbare Höhe, die Trennlinien sind verschiebbar.
- Die Zugsteuerung liegt in einer festen Leiste, "nächster Zug" hat zusätzlich eine Taste.
- Nach dem letzten Char beginnt mit "nächster Zug" automatisch die nächste Runde.
  "Runde +1" und "Runde -1" dienen zum Springen.
- Char-Aktionen (Exportieren, Verbergen, Entfernen) liegen in der Zeile des Chars, ggf. im Drop-Down.
- Der aktuelle Char hat eine gefüllte Zeile, der ausgewählte einen Rahmen.
  Die Auswahl der SL ist für Spieler:innen nicht sichtbar.
- Ini-Einträge ohne Char sind möglich (z.B. "Runde 5: Die Decke stürzt ein").
- Besiegte und kampfunfähige Chars bleiben stehen, nur ihr Text wird ausgegraut.


### Entwurf: Ini-Reihenfolge

Beispiel Entwurf der Ini-Übersicht mit einer Zeile je Char

Entwurf mit Buttons und Einträgen. (Runde, Chars, Beispiel Effekten, ...)

```
R1_  INI, Name [, TP] [, GP] [, Zustände] [, RB (RW)] [, Waffe]
  |  12.0 Wachmann, unverletzt (x/X), RB+15 (RW xx), Kurzbogen
  |  11.1 Dieb, verletzt (x/X), RB+0 (RW xx), kleine Armbrust 
Z |  11.0 ??? (verborgen)        ____/Dunkelheit 4R/
E |  8.0 Schattenwesen
I |  7.0 Magierin                ____/Magierrüstung 10R/
T |
  |
  |
  v
  - [vorheriger Zug] 						[nächster Zug]
```

TP/GP-Anzeige: vgl. Abschnitt "Entwurf Stats, Langformat".

### Entwurf: Kampflog

```
**Kampflog:** <Runde>-<Aktion-Nr>(<Ini>): <Beschreibung>
R1-01(12.0): Wachmann greift Dieb an (Treffer), Dieb verteidigt (Misserfolg), 16 Schaden
R1-02(11.1): Dieb greift Wachmann an (Misserfolg)
R1-03(11.0): ??? wirkt Dunkelheit (Dauer 4R)
R1-04(8.0): nichts
R1-05(7.0): Magierin wirkt Magierrüstung auf sich (Dauer 10R)
```

**Hinweis:** 
Die `<Aktion-Nr>` hat minimal 2 Ziffern (default). 
Sollte es 100 oder mehr Einträge in einer Runde geben, 
so werden die Einträge dieser Runde mit dreistelliger `<Aktion-Nr>` reformatiert.


### Entwurf: Stats (Langformat)

(Anzeige für SL: Stats des ausgewählten oder aktuell agierenden Chars)
(Anzeige für SC: Stats des ausgewählten oder aktuell agierenden SC)

```
STATS: <Name> 
TP: xx/XX	GP: xx/XX
Rüstung: RW+xx (RB+xx, RM-xx) [, ggf. Liste an Rüstungsteile]
[Waffe: AW+xx (Schaden) [, xx m] [, Waffeneigenschaften] [, Munition] [, Anmerkung]]
[Zauber: FW+xx ]

[wichtigsten Skills:]
Skill FW [(FW-Gruppe Fertigkeitsgruppe + Skillpunkte)] [, Anmerkung]

[Spezialfähigkeiten u. Zauber:]
Fähigkeit [, Anmerkung]
```

Anmerkungen:
- Nur Stats zu denen Daten verfügbar sind werden angezeigt.
- In der SL-Ansicht sind mehr Informationen ablesbar (z.B. TP auch in Zahlen, nicht nur als Beschreibung)
- SL kann Stats einzelner Chars auch ganz für Spieler:innen verbergen
- zeitabhängige Effekte


TP|GP-Skala: verlorene TP|GP in Prozent der maximalen TP|GP
(angezeigt werden immer die verbleibenden TP|GP)
- 0..25 % ("quasi unversehrt"), 
- 26..50 % ("leicht verletzt"|"leicht entmutigt"), 
- 51..75 % ("verletzt"|"entmutigt"), 
- 76..90 % ("schwer verletzt"|"schwer entmutigt"), 
- 91..99 % ("dem Tode nahe"|"der Verzweiflung nahe")

Ansicht für SC: Beschreibungstext
Ansicht für SL: Beschreibungstext (TP/TP-Max)|(GP/GP-Max)

z.B.: "leicht verletzt" für SC bzw. "leicht verletzt (76/125)" für SL
(76 von 125 TP übrig, also 49 Schaden = 39,2 %)




-------------------------------

# Char-Datenbank

Die Chars, welche im Combat Manager z.B. in der Ini-Reihenfolge angezeigt werden können, 
sollen im backend als JSON Dateien gespeichert werden. 

Die Datenbank ist demnach nur ein JSON-file mit einem Array aus Einträgen mit Char-Daten. 

## Ideen für Char Daten:

Allgemeines:
- (Möglichst?) alle Felder sollen optional sein, ein leeres Feld (`null`) ist nicht dasselbe wie `0`
- Die Einträge im Kampf sind Kopien und unabhängig von der Datenbank, Import und Export laufen über Funktionen
- Chars sollen grob kategorisiert werden können
- Es soll eine HTML-GUI geben, um:
	+ die Char-DB (JSON) zu laden/speichern à la `db_xy.json`, 
	+ Einträge zu erstellen/editieren/löschen,
	+ einzelne Einträge zu importieren/exportieren (JSON) à la `char_xy.json`
	+ Suchfeld für Chars mit Fuzzy-Text-Search, multi-Auswahl von Filtern z.B. nach Char-Kategorien
	
Char-Kategorien:
- SC
- NSC
	+ Tiere
	+ Mystische Kreaturen
	+ Untote
	+ Magiewirker
	+ Kämpferinnen (, Nah-)
	+ Kämpferinnen (, Fern-)
	+ Heimliche
	+ Sonstige

## Codebuch

Dictionary zum Transkribieren von JSON-Feldern und Werten zu Spielwerten/Informationen und vice versa.
