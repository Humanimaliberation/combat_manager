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

- [x] Tokens neben Namen für Verbindung zwischen Eintrag und Token auf Battlemap (Foto, KI, SVG generieren); Tokenauswahl + Zahlauswahl
	+ Tokensymbole: Gekreuzte Schwerter, Gekreuzte Speere, Totenköpfe
- [x] Legende für Ini-Reihenfolge Einträge
- [x] Reihenfolge Einträge: änderbar in der Legende (Ini default weiter hinten); Token default am Anfang, danach Name
- [x] Typ weg, wird ersetzt durch Token
- [x] Rüstungsbezeichnungen vereinheitlicht: Schutzwert = Handeln + Rüstungswert.
- [x] Änderung: SW gilt immer, wenn kampffähig (nicht limitiert auf ersten Angriff pro Runde. Der Handelnwert wird immer reingerechnet, außer ein Char ist handlungsunfähig.)
- [x] 0 TP = tot, bewusstlos streichen
- [x] Rüstung: Slot: Kopf, Rumpf, Arme, Beine, Mantel, Schild (Slot kann angezeigt werden auch ohne sichtbare "Werte")
- [x] Langfristig: DB mit Drop-Down zum hinzufügen (für Rüstungen und Waffen)
- [x] Waffen: wie bei Rüstungen, Kategorien: Schwerter, Äxte, Hämmer, Stäbe, Bögen, Armbrüste, Schleudern, Schusswaffen, Sonstiges
- [x] Waffen- und Rüstungseigenschaften in Kurzregeln ergänzen und im Combat Manager auswählbar machen sowie Tooltips erstellen
- [x] Waffen: Kombioption mehrere AW und Schäden
- [x] Tot besser visuell erkennbar machen (hintergrundfarbe der Zeile durchsichtig)
- [x] Ereignisse sollen auch Effekte (Nachtrag: umgesetzt als "können einen Effekt auslösen")
- [x] Würfelangaben statt Zahlenwerte z.B. bei TP Schaden
- [x] Ini-Übersicht: Waffen-Emoji, Rüstung-leicht/mittel/schwer (RW: 1 bis 10 leicht; 11 bis 20 mittel; 21+ schwer )

- [x] Waffentypen einführen, "Typ" sollte bei Waffen im Combat Manager dran kommen. Die Waffenkategorien sind:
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

Offen aus der Umsetzung:
- [x] Tokens: Platzhalter durch Zeichnungen nach dem Referenzbild (Holz-Tokens) ersetzen
- [x] Waffen- und Schildeigenschaften in `kurzregeln.md` nach dem Regelblatt
- [x] Eigenschaften den Schilden in `docs/data/` zuordnen (nach dem Katalog der Wandelkammer: Buckler, Fechtschild, Großschild)
- [x] Eigenschaften den Waffen in `docs/data/` zuordnen (Nachtrag: aus den vier Katalogen und der Exceltabelle)
- [x] Werte in `docs/data/ruestung-db.json` an typische Werte anpassen (etwas unter dem Katalog der Wandelkammer)
- [x] Werte in `docs/data/waffen-db.json` sind Beispielwerte (Nachtrag: Werte aus Katalogen und Exceltabelle. Einträge ohne Quelle wurden entfernt.)

# ToDos 01.01.2027

- [x] Doppelklick um "Char bearbeiten" zu öffnen
- [x] Waffeneigenschaften je Waffenangriff, nicht je Waffe. z.B. Kampfaxt: Axtblatt Flink 5, 5W10; Dorn Rüstungsbrechend 20, 4W10
- [x] Felder für Waffenangriffe schlanker gestalten und die Waffeneigenschaften dort einreihen mit einem [+] Button zum Hinzufügen einer Eigenschaft (Dropdown Auswahl an Eigenschaft), dann hinzufügen eines Feldes für die Waffeneigenschaft und (ggf.) ein Extrafeld für den zugehörigen Zahlenwert sowie ein [x] Button zum Entfernen der jeweiligen Eigenschaft. Gleiches gilt für Schildeigenschaften.

- [x] "Emojis" (Minitokens) für ausgerüstete Waffen nach Waffentyp, wenn mit min. einem solchen Waffentyp ausgestattet, müssen zu den Kategorien passen:
	+ Dolche & Schwerter -> Ein Kurzschwert
	+ Äxte und Hämmer -> Eine Axt
	+ Stab- und Stangenwaffen -> Ein Speer (Hier den Waffentyp umbenennen, Kampfstäbe gehören hier hinein)
	+ Hybridwaffen -> Eine Hybridkampfaxt (Dorn an der Spitze, Hammerseite, Axtseite)
	+ Sonstiges, Nahkampf -> Duellhandschuh (weiß)
	+ Armbrüste -> Eine Armbrust (keine Zielscheibe!)
	+ Bögen -> Ein Bogen (passt)
	+ Schleudern -> Eine Schleuder (kein Bumerang!) (Eine Schleuder aus Leder, keine mit Gummiband)
	+ Schusswaffen -> Eine Schusswaffe (Revolver und Gewehr, keine Wasserpistole)
	+ Sonstiges, Fernkampf -> Ein Stein 

- [x] Die Char Tokens anpassen: (zwei Arten: Gegnertokens sind helle Symbole auf dunklem Hintergrund. Charaktertokens sind dunkle Symbole auf hellem Untergrund.)
	+ [x] Gegnertokens: (Numerrierung, falls numerriert, von I bis X in römischen Ziffern)
		* (nummeriert) klein: Gekreuzte Schwerter, groß: Schädel mit gekreuzten Schwertern -> klein: Gekreuzte Schwerter mit Klingen nach unten (x-förmig gekreuzt), groß: Schädel mittig davor 
		* (nummeriert) klein: Gekreuzte Pfeile, groß: Schädel mit gekreuzten Pfeilen -> klein: zwei Pfeile mit Spitze nach unten ungefähr im Winkel wie ein Slash und ein Backslash "/ \" mit Abstand dazwischen, wo in groß der Schädel ist
		* (nummeriert) klein: Gekreuzte Speere, groß zusätzlich mit Schädel -> klein: zwei Speere mit Spitze nach oben, etwas flacher als die Pfeile angewinkelt, mittig bei Großansicht der Schädel zwischen den Speeren*
		* (nummeriert) Wolf in Seitenansicht
		* ein Schädel
		* zwei kleine Schädel
		* drei kleine Schädel
		* ein großer Schädel, schmaler, mit mittellangen Hörern und eher spitzen Augenhöhlen, spitzen Oberkieferzähnen, ohne Unterkiefer (Token hätte nach D&D Maßstäben Größenkategorie groß)
		* ein riesiger Schädel, markanter, mit Hörnern und Vampirzähnen ohne Unterkiefer (Token hätte nach D&D Maßstäben Größenkategorie riesig)
		* (numerriert) ein Troll in groß (Nasenpiercing, Iro, Ohring, abstehende, schlappe, spitze Ohren, ausgepägte Unterkieferzähne, relativ flache Stirn)
	+ [x] Charakter Tokens:
		* 1. heiliges Kreuz auf Stab. Rautenförmige Kreuzenden (und Übergang des einen Kreuzbalkens in den Stab auch rautenförmig verdickt). In groß mit radialen Strahlen.
		* 2. offenes Auge mit einem 12-zackigen Kreis drumherum. Senkrechte Zacken etwas größer.
		* 3. Faust von vorne (wo zugeschlagen würde)
		* 4. Schild V-förmig mit ^-förmiger Oberseite. Dahinter (in groß) zwei gekreuzte Schwerter mit Klingen nach unten. 
		* 5. Zauberstab mit Flammen. 
		* 6. Kapuzenhaube/-gugel und zwei Augenschlitze darin
		* 7. Ein Hexer-/Hexenhut und (in groß) ein paar Sterne drumherum
		* 8. 3 Blätter, jeweils mit Blattadern, glatt, länglich oval aber spitz zulaufend und spitz anfangend. 
		* 9. Kurzschwert mit Klinge nach unten. Stilisierte, geöffnete/gespreizte Flügel die von der Klinge weg gehen.
		* 10. Ein Pfotenabdruck mit 4 Pfoten, dahinter (in Großansicht) zwei x-förmig gekreuzte Pfeile mit Spitze nach unten.
		* 11. Eine schwere Doppelaxt.
		* 12. Eine Laute von oben (in Groß zwei mit Balken verbundene Achtelnoten dazu)
- [x] Waffenexport von Chars in Waffen-DB, respektive Rüstungsexport für Rüstungs-DB
- [x] Sortieren in Waffen-DB/Rüstungs-DB
- [x] Einzeilige Einträge in Waffen-DB/Rüstungs-DB, übersichtlicher, eher wie Exceltabelle
- [x] Warum Farbe gestrichelt? (Bug?) (Nachtrag: Kein Bug. Gestrichelt heißt, dass der Eintrag für Spieler:innen verborgen ist. Steht jetzt in der Legende und im Tooltip.)
- [x] Datenbank -> Char-DB, Waffen-DB, Rüstungs-DB als "Unter"-Datenbänke. Möglichkeiten jeweils einzeln oder gebündelt alle drei als Gesamt-DB zu exportieren/importieren, auch einheitlicher vom Menü
- [x] Legende als Extrafeld nach den Kurzregeln, als Kurzlegende nur mit Elementen, die gerade vorkommen
- [x] Zustände nach TP/GP: neue Stufen (90/60/40/10 %), Tooltip als ausgerichtete Tabelle
- [x] Import/Export: Gesamt-DB (JSON), einzelne DBs (JSON und CSV), einzelne Einträge (JSON)

# ToDos 01.01.2027, zweite

- [x] AW (Angriffswert) = FW (Fertigkeitswert) zum Angreifen, d.h. _Handeln_ + _Skillpunkte_ (Nahkampf o. Fernkampf) + _Sonstige Boni_ (z.B. durch Waffeneigenschaften), d.h. AW ist keine Waffeneigenschaft und gehört nicht in die Waffen-DB
- [x] Beim Feld zum Effekte Eintragen: Ziele ausgrauen, wenn diese tot/kampfunfähig sind. Oder durchstreichen o. ä.. Eventuell wie die Einträge mit transparenter Hintergrundfarbe und nur noch dünn umstrichelt (Nachtrag: durchsichtig, gestrichelt umrandet und durchgestrichen, bleibt für Heilung anklickbar)
- [x] Offene Regelfrage (muss extern noch abgestimmt werden): Wenn mehrere Ziele betroffen sind, einzeln Schaden würfeln oder einmal für alle? (Nachtrag: Das Programm würfelt derzeit einmal für alle Ziele.)
	+ Nachtrag: Einmal würfeln, alle betroffenen erhalten den gleichen Schaden. (Umgesetzt: Das Programm rechnete schon so, die Regel steht jetzt auch in den Kurzregeln.)
- [ ] Langfristig (noch nicht umsetzen): Zauber-DB, Überlegungen zu Feldern für Zauber: 
	+ art: Solmarrs | Nemarrs
	+ grad: 1 | 2 | 3
	+ ziel: fläche | selbst | berührung | n ziel(e) | sonst
	+ dauer: in R oder min
- [x] Zeitumrechnung: 1 min = 20 R; 1 R = 3 s; anders als z.B. in D&D (Nachtrag: war mit 10 R je Minute falsch, in Kurzregeln und Programm korrigiert)
- [ ] Offene Frage: Bewegungsrate (BR) typisch: muss extern noch geklärt werden
- [ ] Offene Frage: Aktionen pro Runde, z.B. Waffe ziehen (vorbereiten); Angreifen; Rennen; was eher nicht geht ist voll bewegen und dann angreifen in einer Runde ... Muss extern noch geklärt werden.
- [x] Evaluieren, ob sinnvoll/übersichtlich: Wenn der Platz in der Ini Ansicht neben dem Waffentypentoken noch reicht, zusätzlich den Waffennamen anzeigen, außer ein Char hat mehrere Waffen (in dem Fall nur die Waffenarttokens anzeigen). Aktell sind das Waffentoken und das Schild token schön nebeneinander. (Nachtrag: umgesetzt, der Name erscheint nur bei genau einer Waffe und ausreichender Spaltenbreite)
- [x] Leichte Variation bei den Schildtokens für leichte, mittlere und schwere Rüstung. Eventuell von eher hölzern zu metallen zu schwarzmetallen? Erst Evaluieren, dann ggf. umsetzen. (Nachtrag: umgesetzt als runder Holzschild, Metallschild und schwarzer Großschild)
- [x] Eingeklappte Felder ander Seite in der Gesamtansicht ([1] Stats, [2] Kampflog, [3] Effekte und Ereignisse, [4] Kurzregeln, [5] Legende) nebeneinander positionieren, statt untereinander. Um weniger Platz wegzunehmen. Dafür die Bezeichnungen etwas abkürzen: [1] Stats, [2] Log, [3] Effekte & Ereignisse (hier sind Verbesserungsvorschläge willkommen, falls nötig/angebracht. Aktuell ist es zumindest eindeutig, wenn auch etwas lang.), [4] Regeln, [5] Legende. Bitte kurz evaluieren, ob der Vorschlag sinnvoll ist in der Form umgesetzt werden sollte. (Z.B. wegen dem Coding im Hintergrund. Bzw. der Übersichtlichkeit insgesamt. Klar muss sein, dass ie Felder ein-/ausklappbar sein sollen.) Möglicherweise auch doch Kampflog statt Log belassen. Hier bin ich etwas unschlüssig, was der beste Ansatz ist. Daher gerne auch erst einmal Vorschläge machen vor der Umsetzung. (Nachtrag: umgesetzt. "Kampflog" bleibt, weil "Log" kaum Platz spart.)

Aus der Umsetzung:
- [x] Eigenschaften für alle Rüstungsteile auswählbar, nicht nur für Schilde (z.B. Enterarmzeug mit Abfangen)
- [x] Beispielchar nach Charakterbogen in der Char-DB (Finn Thorwald)
- [x] Regelfrage: RM bei RW 22. Katalog und Charakterbogen nennen 8, kaufmännisch gerundet sind es 7 (22/3 = 7,33) -> Nachtrag: War ein Tipp- oder Rechenfehler. Müssten eigentlich 7 sein. Beim Charakterbogen könnte es sein, dass meisterhafte Gegenstände dabei sind oder es sich um einen Übertragungsfehler handelt. (Umgesetzt: RM 7 bei Finn)

# ToDos 01.01.2027, dritte

- [x] Spieler:innen-Ansicht: Seitenfelder mit Tasten [1] bis [4] auf-/einklappen, eingeklappt nebeneinander
- [x] Spieler:innen-Ansicht: Breite links/rechts justierbar
- [x] Info-Satz bei Stats gekürzt
- [x] Ini-Reihenfolge: Spaltenbreite nach Inhalt, damit nach dem Namen kein Platz verloren geht

# Ideen für später (aus der README übernommen)

- [ ] Angriffe über den Combat Manager auswürfeln: Waffe und Ziel wählen, optional Modifikatoren, dann Angriff, Verteidigung und Schaden
- [ ] "Letzte Aktion wiederholen", z.B. "Angriff Waffe X auf Y (u. Z)"
- [ ] Fähigkeiten oder Waffen deaktivieren (z.B. bei Entwaffnen oder "stumm" bei Zaubern mit Zauberspruch)
- [ ] Gegnerfarben abgestuft nach Schwierigkeitsgrad

# ToDos 01.01.2027, vierte

- [x] Default TP und GP (Nachtrag: 100/100 als Vorbelegung für neue Chars, in den Einstellungen änderbar)
- [x] DB Importieren, statt alle gleich benannten Einträge überschreiben zu lassen, zusätzlich die Option, einzeln zu vergleichen und einzeln zu entscheiden, welche Version beibehalten werden soll (Nachtrag: auch "Beide behalten" möglich)
- [x] In den Einstellungen die Keyshortcuts etwas hervorheben, z.B. durch Fettdruck **Key-Shortcuts**: und dann die Liste. 
- [x] In den Einstellungen ein Link zum Sourcecode für mehr Infos.
- [x] In den Einstellungen zwei verschiedene Themes für den Combat Manager. Einer soll eher "mittelalterlich" typisch fantasymäßig wirken, z.B. in hell-beigen pergamentfarbenem Hintergrund. Eventuell auch die Schriftart leicht angepasst. Überlege vorher, ob das stimmig gut machbar ist und überhaupt vom Themre gut passt, wegen all der Buttons und dem recht modernen Interface. (Nachtrag: umgesetzt als Design "Pergament". Nur Farben und Schriften ändern sich, der Aufbau bleibt.)

# ToDos 01.01.2027, fünfte

- [x] Fenster was sich z.B. beim nutzen der Datenbank(en) öffnet nicht in der möglichen Breite maximal begrezen. Das Fenster, was sich im Vordergrund auftut sollte auch bei breiten Bildschirmen und breitem Browserfenster die volle Breite nutzen können. Praktisch wäre noch eine optionale Verstellbarkeit der Größe mit dem Mauszeiger durch klicken, gedrückt halten und ziehen, am Fensterrand. (Nachtrag: am Rand oder an der Ecke ziehen, Doppelklick auf den Rand setzt zurück)
- [x] Alter, elfischer Dolch bitte korrekt aus Waffen-DB löschen. (Nachtrag: stand noch in den erzeugten Dateien `gesamt-db.json` und `vorgaben.js`. Im eigenen Browser mit ✕ löschen.)
- [x] Die Spaltenbreite bei der Ini-Reihenfolge variabel gestalten. Bei der Legende hinter dem "?" soll es neben dem "Reihenfolge zurücksetzen" auch einen Button geben für "Spaltenbreite zurücksetzen". (Nachtrag: in beiden Ansichten)
- [x] Beim Import von DB, wenn individuell entschieden wird, welche Version übernommen werden soll (falls Eintrge gleich heißen, aber unterschiedliche Werte haben), soll die Auswahl auch über einen klick auf die jeweilige Seite des jeweiligen Eintrags möglich sein. Nicht nur über das Dropdown Menü darüber. Die Auswahl im Dropdown Menü und das Highlighten soll sich dann entsprechend auch ändern.
- [x] Kennzeichnung von Unikaten bei Waffen und Rüstungen mit Sternchen, Möglichkeit zum Filtern nach Unikaten und Standardwaffen; In der Default Ansicht sollten nur die Standardwaffen gezeigt werden z.B., wenn bei Charakteren eine Waffe hinzugefügt wird. (Nachtrag: Was in der Exceltabelle steht, gilt als Standard, auch wenn es in der Krummen Kiste vorkommt.)
- [x] Standardwaffen aus der Excel Tabelle umsetzen (Nachtrag: auch die Rüstungen. "Neun Lagen" bleibt als Unikat mit dem Katalogwert 5W10+10, die Tabelle nennt 5W10+1.)
- [x] Hinzufügen von Waffen und Rüstungen aus DB beim Editieren von Charakteren anders gestalten: Im Idealfall öffnet sich zusätzlich ein DB-Fenster (gleiche Gestaltung des DB-Fensters wie bisher mit Tabs in dem Fall für Waffen oder Rüstungen und Möglichkeiten zum Sortieren, Textsuche, mehrere Spalten für Eigenschaften und Zeilen für Waffen wie in einem Spreadsheet. Einziger Unterschied: Mit einer Art "Ausrüsten"-Button, um den Char damit auszurüsten.) Die Möglichkeit sollte derart gestaltet sein, dass sie später erweiterbar ist, genauso wie das DB-Fenster um einen zukünftigen zusätzlichen "Zauber" Tab. Bitte evaluiere, ob dies eine gute Möglichkeit ist und ob sich diese elegan (auch code-technisch) umsetzen lässt. Falls ja, setze Sie bereits um. (Nachtrag: umgesetzt. Es ist dasselbe Fenster mit anderen Tabs und einem Knopf "Ausrüsten", ein Tab "Zauber" lässt sich später ergänzen.)

Aus der Umsetzung:
- [x] Regelfrage: Gilt der RM auch für die Initiative? Die Exceltabelle nimmt Initiative, Parade, Lauschen und Trinken aus, das Programm rechnet Ini = 1W10 + Handeln - RM.
	+ Antwort: Kein Einfluss. (Umgesetzt: Ini = 1W10 + Handeln)
- [x] Damaskusmesser: "20 Flink" laut Tabelle noch prüfen, eingetragen als Flink 20 (Nachtrag: passt.)
- [x] Panzerbrecher: Waffentyp offen
	+ Nachtrag: Ist ein Degen (Rapiere u. ä. werden zu Dolchen und Schwertern gezählt.)
- [x] Kurzbogen: "Genau +5" ist keine Eigenschaft aus den Kurzregeln, steht nur in der Anmerkung
	+ Nachtrag: Legacy-Relikt, sollte geändert werden und eigentlich "Flink +5" heißen. Bitte korrigieren. (Umgesetzt: Flink 5)

# ToDos 01.01.2027, sechste

- [x] Bitte die geklärten offenen Fragen (s. Nachträge oben) abarbeiten.
- [x] Beispiel-Chars mit stimmigeren Werten und Ausrüstung aus der Datenbank, auch im Beispielkampf

# ToDos 01.01.2027, siebte

- [x] In der Ini-Reihenfolge auch bei mehreren Waffen die Namen anzeigen, falls der Platz es hergibt. (Nachtrag: nebeneinander oder untereinander. Ist die Spalte zu schmal oder müsste die Liste dadurch scrollen, bleiben nur die Symbole.)
