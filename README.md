# combat_manager

## Demo

Interaktive Demo über Github Pages: [Demo-Link](https://humanimaliberation.github.io/combat_manager)

## Prototyp benutzen

Der Combat Manager ist eine statische Seite in `docs/`. Es müssen keine Dependencies installiert werden.
Es kann eine Online-Variante und eine Offline-Variante genutzt werden.

1. Combat Manager starten:
  + a) **Online**: [Github Pages Link](https://humanimaliberation.github.io/combat_manager) öffnen, ODER
  + b) **Offline**: 
    1. Repository klonen: `git clone https://github.com/humanimaliberation/combat_manager` (Oder über die GUI herunterladen.)
    2. im Browser `docs/index.html` öffnen.
2. Als **SL** eine Session via "_Kampf leiten (SL)_" starten. 
  + a) **Am Tisch**: Mit "_Spielerfenster_" eine zweite Ansicht für **Spieler:innen** öffnen. (Rein Offline!)
  + b) **Remote** (vgl. Abschnitt [Verbindung](#verbindung)): als **SL** eine "_Session öffnen_", als **Spieler:in** der geöffneten online Session beitreten (mit Raum und Passwort). (Online!)
3. **Ausprobieren**: Die Char-DB ist mit Beispielen vorgeladen, einen Beispielkampf gibt es unter "_Laden_". Herumexperimentieren.

Feedback und Anregungen bitte als Issues und Request Anfragen via Github. Danke.

### Verbindung

GitHub Pages liefert nur das Programm aus. Der Browser der SL hält den Kampf und schickt den anderen nur,
was sie sehen dürfen. Beim Öffnen einer Sitzung kann die SL den Verbindungsweg wählen:

1. **Nur PeerJS/WebRTC:** PeerJS vermittelt den Verbindungsaufbau über den PeerServer `0.peerjs.com`.
  Für WebRTC können außerdem Google STUN (`stun.l.google.com`) und PeerJS TURN-Server
  (`eu-0.turn.peerjs.com` / `us-0.turn.peerjs.com`) kontaktiert werden. Diese Drittanbieter verarbeitenSM-G766B
  Signalisierungs- und Verbindungsdaten. Bei der anschließenden Direktverbindung können die
  Teilnehmenden gegenseitig ihre IP-Adressen erkennen.
2. **Nur MQTT:** Die Verbindung läuft über den öffentlichen Broker `broker.emqx.io`. Die übertragenen
  Inhalte sind mit einem Schlüssel aus Raum und Passwort Ende-zu-Ende verschlüsselt; der Broker kann
  weiterhin Verbindungs- und Verkehrsdaten sehen. Der Broker ist ein Testdienst ohne Garantie, das
  Passwort sollte nicht zu erraten sein.
3. **Beide (Voreinstellung):** PeerJS wird zuerst versucht. Nach sechs Sekunden wird MQTT als Backup
  gestartet. Der Einladungslink enthält die gewählte Variante, damit Spieler:innen denselben Weg nutzen.

Der Knopf "Verbunden (...)" bei den Spieler:innen zeigt den benutzten Weg und Details zur Fehlersuche.
Beide Dienste lassen sich in `docs/js/konfig.js` austauschen (dann auch die Content-Security-Policy in `docs/index.html`).

**Schema**
```
GitHub Pages (docs/index.html) --> liefert nur das Programm an alle

Browser der SL (Kampfdaten, prüft Passwort, filtert)
   |-- zweites Fenster --> Bildschirm am Tisch/Screenshare
   |-- verschlüsselt ----> Browser Spieler:in 1 (via PeerJS+WebRTC/MQTT)
   +-- verschlüsselt ----> Browser Spieler:in 2 (via PeerJS+WebRTC/MQTT)
```
### Daten

Kampf und Char-DB liegen nur im Browser der SL. Mit "Speichern" und "DB exportieren" werden sie als JSON-Datei gesichert. Diese Dateien gehören nicht in das öffentliche Repository (`.gitignore` schließt `kampf_*.json`, `char_*.json` und `db_*.json` aus).

Der Ordner `docs/data/` enthält die Vorgaben. Er liegt in `docs/`, weil GitHub Pages nur diesen Ordner ausliefert:

- `char-db.json`, `waffen-db.json`, `ruestung-db.json`: werden beim ersten Start geladen.
  Eigene Änderungen im Browser haben danach Vorrang und werden nicht überschrieben.
- `gesamt-db.json`: enthält alle drei Datenbanken. Wird von `werkzeuge/einbetten.js` erzeugt, nicht von Hand ändern.
- `sessions/`: Vorschlag für den Session-Ordner. Im Repository liegt dort nur `beispiel.json`,
  alles andere schließt `.gitignore` aus.

Unter "Datenbank" gibt es die Tabs Chars, Waffen und Rüstung. "Importieren" erkennt selbst, was eine Datei enthält:

| Inhalt | JSON | CSV |
| --- | --- | --- |
| Gesamt-DB | `gesamt-db.json` | - |
| Char-DB, Waffen-DB, Rüstungs-DB | `char-db.json`, `waffen-db.json`, `ruestung-db.json` | `char-db.csv`, `waffen-db.csv`, `ruestung-db.csv` |
| Einzelner Eintrag | `char_*.json`, `waffe_*.json`, `ruestungsteil_*.json` | - |

Die Waffen-CSV hat eine Zeile je Angriff. Der AW steht nicht in der Waffen-DB, weil er zum Char gehört. In der Char-CSV stehen Waffen, Rüstung und Fertigkeiten als JSON in
einer Zelle, weil ein Char davon beliebig viele haben kann.

In Chrome und Edge (am Computer) lässt sich unter "Laden" einmal ein Session-Ordner wählen. "Speichern" schreibt dann
direkt hinein und "Laden" listet seine Dateien auf. Andere Browser speichern per Download.

Für die Entwicklung:
- Tests: `node --test`
- Nach Änderungen an `kurzregeln.md` oder `docs/data/`: `node werkzeuge/einbetten.js`
- `docs/js/logik.js` enthält die Regeln, `docs/js/netz.js` und `docs/js/mqtt.js` die Verbindung, `docs/js/codebuch.js` Begriffe und Tooltips.

## Abkürzungen

- AW: Angriffswert (FW zum Angreifen: Handeln + Skillpunkte + Sonstige Boni)
- Char: Charakter (vgl. NSC u. SC)
- FW: Fertigkeitswert
- GP: Geistige Lebenspunkte (äquivalent zu TP)
- Ini: Initiative
- NSC: Nicht-Spiel-Charakter (vgl. Char u. SC)
- RM: Rüstungsmalus
- RW: Rüstungswert
- SC: Spiel-Charakter (vgl. Char u. NSC)
- SL: Spielleitung (Gamemaster)
- SW: Schutzwert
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

### Tokens und Spalten

Jeder Eintrag kann ein Token passend zur Figur auf der Battle Map haben. Gegner-Tokens sind hell auf dunkel,
Charakter-Tokens dunkel auf hell. Ein Teil der Gegner-Tokens ist mit römischen Ziffern nummeriert.
Die große Ansicht (Maus darauf oder antippen) zeigt bei einigen Tokens mehr Details, z.B. einen Schädel.
Alle Zeichnungen stehen als SVG-Pfade in `docs/js/zeichnungen.js`.
Die Kopfzeile der Ini-Reihenfolge benennt die Spalten. Sie lassen sich ziehen oder mit den Pfeiltasten verschieben.

### Ideen für später

- Aktionen direkt über den Combat Manager ausführen:
	+ einfache Angriffe: Waffe und Zielperson wählen, optional Modifikatoren angeben,
	  Angriff, Verteidigung und Schaden würfeln
	+ "letzte Aktion wiederholen", z.B. "Angriff Waffe X auf Y (u. Z)"
- TP/GP anrechnen (+ oder -, je nachdem, ob Heilung oder Schaden)
- Fähigkeiten oder Waffen deaktivieren (z.B. bei Entwaffnen oder beim Zustand "stumm"
  für Zauber mit verbalem Zauberspruch)


## Entwürfe (ASCII-Skizzen) für verschiedene Anzeigen 

**Version vom 01.01.2027**:

```
SL-Ansicht
[+ Char] [Datenbank] [+ Ereignis] | [Speichern] [Laden] [Neu] | [Undo] [Redo]
[-1] R1 [+1] | [Sitzung öffnen] [Spielerfenster] [Einstellungen]
+------------------------------------------------------------------+------------------------------+
| Tok Name           TP      GP      Zustand    Ausr. Ini  Sicht ? | v [1] STATS                  |
+------------------------------------------------------------------+ Finn Thorwald   [Bearbeiten] |
|>(T) Finn Thorwald  100/100         unversehrt W W S 40.0 [v]  :  | TP, GP, Handeln, RW, RM, SW  |
| (T) Magierin       60/100  80/80   leicht v.  W S   35.0 [v]  :  | Waffen, Rüstung              |
|     {Hast 3 R}                                                   | Fertigkeiten und Zauber      |
| (T) Wachmann I     76/125          leicht v.  W W S 30.0 [v]  :  +------------------------------+
| (T) -Dieb I-       0/90            tot        W S   10.0 [v]  :  | v [2] KAMPFLOG               |
|                                                                  | R1-01(40.0) Finn Thorwald    |
+------------------------------------------------------------------+   greift Wachmann I an ...   |
| Finn Thorwald: [Aktion] [Ergebnis] [16 oder 5W10] [TP Schaden]   | R1-02(35.0) Magierin         |
| Ziele: (Finn Thorwald) (Magierin) (Wachmann I) (-Dieb I-)        |   wirkt Hast ...             |
|        (Fläche)                                                  +------------------------------+
| [Effekt] [Dauer] [Kommentar, nur SL] [Runde] [offen/geheim]      | [3 Effekte & Ereignisse]     |
|                                                    [Eintragen]   | [4 Regeln] [5 Legende]       |
+------------------------------------------------------------------+------------------------------+
[< Vorheriger Zug]                      Dran: Finn Thorwald                        [Nächster Zug >]

Spieler:innen-Ansicht
Runde 1                       Dran: Finn Thorwald   Danach: Magierin              [Verbunden (...)]
+------------------------------------------------------------------+------------------------------+
| Tok Name                   Zustand          Ausr.  Ini   ?       | STATS                        |
+------------------------------------------------------------------+ Char am Zug oder             |
|>(T) Finn Thorwald          unversehrt       W W S  40.0  (i)     | ausgewählter Char,           |
| (T) Magierin               leicht verletzt  W S    35.0  (i)     | soweit freigegeben           |
|     {Hast 3 R}                                                   +------------------------------+
|     ???                                            30.0          | KAMPFLOG                     |
| (T) -Dieb I-               tot              W S    10.0  (i)     | nur offene Einträge          |
|                                                                  +------------------------------+
+------------------------------------------------------------------+ > KURZREGELN                 |
| Aktion eintragen (wenn SC oder Verbündete dran sind)             +------------------------------+
| [Aktion] [Ergebnis] [Ziele] [Wert] [Effekt][Dauer] [Eintragen]   | > LEGENDE                    |
+------------------------------------------------------------------+------------------------------+

Zeichen:
>      ist dran (im Programm: gefüllte Zeile)   (T)    Token
-Name- tot oder kampfunfähig (durchgestrichen)  W / S  Waffensymbol / Schild je Rüstungsklasse
{...}  Effekt mit Restdauer                     [v]    Auswahl der Sichtbarkeit
???    anonymer Char                            :      Menü mit weiteren Aktionen
?      Legende                                  (i)    Stats anzeigen
```

**Alte Entwürfe**

SL und Spieler:innen haben verschiedene Layouts.

SL-Ansicht:
```
[Speichern] [Laden] [Char +] [Effekt +] [Undo] [Redo]      [Runde -1] R3 [Runde +1]
links: [Ini-Reihenfolge]    | rechts: [Stats]      (offen)
                            | rechts: [Kampflog]   (offen)
                            | rechts: [Effekte & Ereignisse] [Regeln] [Legende] (eingeklappt, in einer Zeile)
[vorheriger Zug]              Dran: Wachmann               [nächster Zug]
```

Spieler:innen-Ansicht:
```
Runde 3                       Dran: Wachmann               Danach: Dieb
links: [Ini-Reihenfolge, große Schrift] | rechts: [Stats des SC]
                                        | rechts: [Kampflog, letzte Einträge]
```

- Die rechten Felder lassen sich einzeln ein- und ausklappen (ähnlich wie bei `btop`).
  Eingeklappte Felder liegen als Knöpfe in einer gemeinsamen Zeile unten.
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
R1_  INI, Name [, TP] [, GP] [, Zustände] [, RW (SW)] [, Waffe]
  |  12.0 Wachmann, unverletzt (x/X), RW+15 (SW xx), Kurzbogen
  |  11.1 Dieb, verletzt (x/X), RW+0 (SW xx), kleine Armbrust 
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
Rüstung: SW+xx (RW+xx, RM-xx) [, ggf. Liste an Rüstungsteile]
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


TP|GP-Skala: übrige TP|GP in Prozent der maximalen TP|GP

| übrig | TP | GP |
| --- | --- | --- |
| 90 bis 100 % | unversehrt | unversehrt |
| 60 bis unter 90 % | leicht verletzt | leicht entmutigt |
| 40 bis unter 60 % | verletzt | entmutigt |
| 10 bis unter 40 % | schwer verletzt | schwer entmutigt |
| unter 10 % | dem Tode nahe | der Verzweiflung nahe |
| 0 | tot | kampfunfähig |

Ansicht für SC: Beschreibungstext
Ansicht für SL: Beschreibungstext (TP/TP-Max)|(GP/GP-Max)

z.B.: "leicht verletzt" für SC bzw. "leicht verletzt (76/125)" für SL
(76 von 125 TP übrig = 60,8 %)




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
