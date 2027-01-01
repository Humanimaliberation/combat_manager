# Combat Manager

Kampfübersicht im Browser für P&P-Runden nach How-to-be-a-Hero in der Welt Ebeäa: Ini-Reihenfolge, TP/GP, Effekte,
Kampflog und Stats. Die SL leitet den Kampf, Spieler:innen sehen nur, was für sie freigegeben ist.

(SL: Spielleitung, SC/NSC: Spiel-/Nicht-Spiel-Charakter, Char: beides, Ini: Initiative, TP/GP: körperliche/geistige Lebenspunkte)

**[Combat Manager öffnen](https://humanimaliberation.github.io/combat_manager)**, ohne Installation und ohne Konto

![SL-Ansicht](bilder/sl-ansicht.png)

<details>
<summary>Spieler:innen-Ansicht (Screenshot)</summary>

![Spieler:innen-Ansicht](bilder/spieler-ansicht.png)

</details>

<details>
<summary>Aufbau beider Ansichten (ASCII)</summary>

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
| Tok Name                   Zustand          Ausr.  Ini   ?       | v [1] STATS                  |
+------------------------------------------------------------------+ Char am Zug oder             |
|>(T) Finn Thorwald          unversehrt       W W S  40.0  (i)     | ausgewählter Char,           |
| (T) Magierin               leicht verletzt  W S    35.0  (i)     | soweit freigegeben           |
|     {Hast 3 R}                                                   +------------------------------+
|     ???                                            30.0          | v [2] KAMPFLOG               |
| (T) -Dieb I-               tot              W S    10.0  (i)     | nur offene Einträge          |
|                                                                  |                              |
+------------------------------------------------------------------+                              |
| Aktion eintragen (wenn SC oder Verbündete dran sind)             +------------------------------+
| [Aktion] [Ergebnis] [Ziele] [Wert] [Effekt][Dauer] [Eintragen]   | [3 Regeln] [4 Legende]       |
+------------------------------------------------------------------+------------------------------+

Zeichen:
>      ist dran (im Programm: gefüllte Zeile)   (T)    Token
-Name- tot oder kampfunfähig (durchgestrichen)  W / S  Waffensymbol / Schild je Rüstungsklasse
{...}  Effekt mit Restdauer                     [v]    Auswahl der Sichtbarkeit
???    anonymer Char                            :      Menü mit weiteren Aktionen
?      Legende                                  (i)    Stats anzeigen
```

</details>

## Loslegen

1. Seite online öffnen. Offline geht es auch: Repository herunterladen und `docs/index.html` im Browser öffnen.
2. Als SL "_Kampf leiten (SL)_" wählen. Unter "_Laden_" gibt es einen Beispielkampf, unter "_Datenbank_" Beispiel-Chars.
3. Spieler:innen dazuholen:
	+ **Am Tisch:** "_Spielerfenster_" öffnet die zweite Ansicht, z.B. für einen zweiten Bildschirm. Geht auch offline.
	+ **Online:** "_Sitzung öffnen_" und die Einladung (Link und Passwort) verschicken. Der Tab der SL muss offen bleiben.

## Funktionen

- **Ini-Reihenfolge:** Werte direkt in der Zeile ändern. TP und GP verstehen auch `-16`, `+5` oder `-5W10`.
  Ein Doppelklick öffnet den ganzen Char. Spalten lassen sich verschieben und in der Breite ziehen.
- **Aktionen:** Angriffe, Schaden, Heilung und Effekte in einem Formular eintragen. Der Schaden wird auf Wunsch
  gewürfelt und abgezogen, Log und Effektdauer laufen mit. Angriffs- und Schutzproben würfelt ihr selbst.
- **Verbergen:** Jeder Char ist sichtbar, anonym ("???") oder unsichtbar. Einzelne Angaben, Logeinträge und Effekte
  lassen sich ebenfalls verbergen. Von Gegnern sehen Spieler:innen zunächst nur den Zustand in Worten sowie Waffen
  und Rüstung ohne Zahlen.
- **Ereignisse:** Einträge ohne Char, z.B. "Runde 5: Die Decke stürzt ein", auf Wunsch mit Effekt.
- **Datenbank:** Chars, Waffen und Rüstung anlegen, suchen und in den Kampf übernehmen. Beim Import lassen sich
  gleichnamige Einträge einzeln vergleichen. Unikate tragen einen Stern (★), gezeigt werden zuerst nur Standardgegenstände.
- **Design:** dunkel oder Pergament, für die SL in den Einstellungen (⚙), für Spieler:innen über "_Design_" oben rechts.
- **Nachschlagen:** Kurzregeln und Legende stehen in beiden Ansichten bereit.

Die Felder rechts klappen in beiden Ansichten mit den Zifferntasten auf und zu. Breite und Höhe lassen sich an den Trennlinien ziehen.

Weitere Tasten der SL: `N` nächster Zug, `V` vorheriger Zug, `Strg+Z` Undo, `Strg+Y` Redo.

## Daten sichern

Kampf und Datenbanken liegen nur im Browser der SL. Deshalb regelmäßig sichern:

- **Kampf:** "_Speichern_" und "_Laden_" (JSON). In Chrome und Edge am Computer geht das auch direkt in einen Ordner.
- **Datenbanken:** unter "_Datenbank_" exportieren und importieren, alles zusammen oder einzelne Einträge als JSON,
  einzelne Datenbanken auch als CSV für Excel oder LibreOffice.

Eigene Spielstände gehören nicht in dieses öffentliche Repository.

## Verbindung und Datenschutz

```
GitHub Pages (docs/index.html) --> liefert nur das Programm an alle

Browser der SL (Kampfdaten, prüft Passwort, filtert)
   |-- zweites Fenster --> Bildschirm am Tisch/Screenshare
   |-- verschlüsselt ----> Browser Spieler:in 1 (via PeerJS+WebRTC/MQTT)
   +-- verschlüsselt ----> Browser Spieler:in 2 (via PeerJS+WebRTC/MQTT)
```

Online-Sitzungen laufen über öffentliche Dienste von Drittanbietern. Die SL wählt den Weg beim Öffnen:

| Weg | Dienst | Gut zu wissen |
| --- | --- | --- |
| PeerJS/WebRTC | `0.peerjs.com`, dazu STUN von Google und TURN von PeerJS | meist direkte Verbindung, Teilnehmende können gegenseitig ihre IP-Adresse erkennen |
| MQTT | `broker.emqx.io` | Inhalte Ende-zu-Ende verschlüsselt, der Broker sieht Verbindungsdaten. Testdienst ohne Garantie |
| Beide (Voreinstellung) | PeerJS, nach 6 Sekunden zusätzlich MQTT | |

Bitte ein Passwort wählen, das niemand erraten kann.

## Entwicklung

Statische Seite aus HTML, CSS und JavaScript in `docs/`, ohne Build und ohne weitere Pakete.

- Tests: `node --test`
- Nach Änderungen an `kurzregeln.md` oder `docs/data/`: `node werkzeuge/einbetten.js`
- `docs/data/`: Beispieldaten für den ersten Start. `gesamt-db.json` und `docs/js/vorgaben.js` werden erzeugt, nicht von Hand ändern.
- `docs/js/`: `logik.js` Regeln, `codebuch.js` Begriffe, `netz.js` und `mqtt.js` Verbindung, `konfig.js` Dienste

Regeln und Spielwerte stehen in [kurzregeln.md](kurzregeln.md), offene Punkte in [todo.md](todo.md).
Feedback gerne als Issue oder Pull Request.
