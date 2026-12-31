# ToDos:

Ini-Liste:
- [x] Ausgewählten Char abwählen bei Klick "ins Leere" unterhalb der Einträge von Chars/Ereignissen in der Ini-Liste zum leichter Abwählen.
- [x] Frage (zu evaluieren): Macht es Sinn bei der Spieler:innen Ansicht kenntlich zu machen, ob sich Stats anzeigen lassen oder nicht? Es irritiert etwas, dass manche Chars anklickbar sind, andere jedoch nicht. Default sollte sein, dass Verbündete und SC anklickbar sind und defaultmäßig deren Stats für Spieler:innen sichtbar sind. (Nachtrag: Ja, wurde auch hinzugefügt als Info-"i"-Symbol.)

Spieler:innen Ansicht:
- [a] [Nachtrag: ausgesetzt! Erstmal kein ToDo] Feld für Aktionen (und Effekte) zum Eintragen sichtbar und nutzbar machen, jedoch Ausgrauen, wenn kein Char/Verbündeter dran ist. 
- [x] Kurzregeln anzeigen lassen wie bei SL
- [x] Sichtbarkeit von Werten, Waffen und Fertigkeiten getrennt bestimmbar machen. Zusätzlich von Rüstungen (s. u.)(Waffen und Rüstungen default ja, Fertigkeiten bei Gegnern default nein, bei Verbündeten default ja.)
- [x] Mobile Ansicht, Spieler:innen Ansicht: Auswählen von Chars klappt, abwählennicht unbedingt (Touchscreen als Interface). Bug?

Allgemein
- [x] Farben einzelner Chars änderbar
- [x] Feld für Effekte sollte für Effekte und für Ereignisse gelten, Ereignisse (in SL-Ansicht) nur in der Ini Reihenfolge anzeigen, wenn sie in der aktuellen Runde passieren

ToolTips:
- [x] Short Keys z.B. STRG+Z für Undu und STRG+Y für Redo
- [x] Bei Farben: z.B. "Verbündete", "Gegner", "SC"
- [x] Bei TP-Angaben wie "schwer verletzt" Tooltip mit Skala aller Einstufungen in Prozent der Lebenspunkte
	
Kampflog, zu loggende Ereignisse:
- [x] Hinzufügen von Charakteren
- [x] Eintritt/Aufheben von Kampfunfähigkeit von Chars
- [x] Eintritt/Ende von Effekten
- [x] Änderung von TP oder GP

Kampflog, allgemin: 
- [x] Reihenfolge chronologisch von oben nach unten, automatisch ganz herunter scrollen, wenn der zuvor letzte Eintrag sichtbar war. (Nicht automatisch scrollen, wenn der zeitlich letzte Eintrag nicht sichtbar war.)

Stats:
- [x] Rüstung als Feld ähnlich wie Waffe hinzufügen (wird in Stats nur angezeigt, wenn ausgefüllt), Felder: 
	+ Rüstungsteil, 
	+ RW,
	+ meisterhaft (boolean); 
	+ RM (wird berechnet aus RW und Eigenschaft ob meisterhaft oder nicht)
	+ Gesamt-RW und RM aus Rüstungsteilen wird hier gesondert angegeben, zusätzlich und unabhängig(!) zu der allgemeinen Gesamtangabe von RW bzw. RM, welche nur zum Eintragen sind und nicht berechnet werden. (Nachtrag: Revision: Besser zusammenrechnen.)

Verbindung, Bug:
- [x] Von einem Zweitgerät lässt es sich aktuell nicht in eine laufende SL-Session einloggen, lediglich vom selben Gerät, von dem auch die SL-Session läuft, z.B. in einem anderen Browser. Beide Geräte befanden sich im gleichen WLAN. (Nachtrag: MQTT als Backup Lösung integriert.)

# ToDos 31.12.2026, Feedback Engelhard (Chris)

- [ ] Tokens neben Namen für Verbindung zwischen Eintrag und Token auf Battlemap (Foto, KI, SVG generieren); Tokenauswahl + Zahlauswahl
	+ Tokensymbole: Gekreuzte Schwerter, Gekreuzte Speere, Totenköpfe
- [ ] Legende für Ini-Reihenfolge Einträge
- [ ] Reihenfolge Einträge: änderbar in der Legende (Ini default weiter hinten); Token default am Anfang, danach Name
- [ ] Typ weg, wird ersetzt durch Token
- [x] Rüstungsbezeichnungen vereinheitlicht: Schutzwert = Handeln + Rüstungswert.
- [ ] Änderung: SW gilt immer, wenn kampffähig (nicht limitiert auf ersten Angriff pro Runde. Der Handelnwert wird immer reingerechnet, außer ein Char ist handlungsunfähig.)
- [ ] 0 TP = tot, bewusstlos streichen
- [ ] Rüstung: Slot: Kopf, Rumpf, Arme, Beine, Mantel, Schild (Slot kann angezeigt werden auch ohne sichtbare "Werte")
- [ ] Langfristig: DB mit Drop-Down zum hinzufügen (für Rüstungen und Waffen)
- [ ] Waffen: wie bei Rüstungen, Kategorien: Schwerter, Äxte, Hämmer, Stäbe, Bögen, Armbrüste, Schleudern, Schusswaffen, Sonstiges
- [ ] Waffen- und Rüstungseigenschaften in Kurzregeln ergänzen und im Combat Manager auswählbar machen sowie Tooltips erstellen
- [ ] Waffen: Kombioption mehrere AW und Schäden
- [ ] Tot besser visuell erkennbar machen (hintergrundfarbe der Zeile durchsichtig)
- [ ] Ereignisse sollen auchEffekte
- [ ] Würfelangaben statt Zahlenwerte z.B. bei TP Schaden
- Ini-Übersicht: Waffen-Emoji, Rüstung-leicht/mittel/schwer (RW: 1 bis 10 leicht; 11 bis 20 mittel; 21+ schwer )

- Waffentypen einführen, "Typ" sollte bei Waffen im Combat Manager dran kommen. Die Waffenkategorien sind:
	+ Dolche & Schwerter
	+ Äxte und Hämmer
	+ Stangenwaffen
	+ Hybridwaffen
	+ Sonstiges, Nahkampf
	+ Armbrüste
	+ Bögen
	+ Schleudern
	+ Schusswaffen
	+ Sonstiges, Fernkampf









