# Kurzregeln - Ebeäa Kampagne

Basierend auf How-to-be-a-hero. 

## Abkürzungen

- FW: Fertigkeitswert
- GP: Geistige Lebenspunkte
- Ini: Initiative
- RM: Rüstungsmalus
- RW: Rüstungswert
- SW: Schutzwert
- TP: Trefferpunkte

## Allgemein

Kaufmännisch runden (0,5 -> 1; 0,4 -> 0)

Proben mit W100 (0 bis 99, "00" und "0" zusammen zählen als 0, nicht als 100):
- **0 ist immer ein krit. Erfolg, 99 immer ein krit. Misserfolg**, egal wie hoch der FW ist.
- Sonst gilt:
	+ krit. Erfolg bei W100 <= FW/10
	+ Erfolg bei W100 <= FW
	+ Misserfolg bei W100 > FW
	+ krit. Misserfolg bei W100 > 99 - (100 - FW)/10

Klassenloses System mit 4 **Fertigkeitengruppen**:
- Handeln
- Soziales
- Wissen
- Marrs (Magie)

**Fertigkeitswerte** (FW):
- FW-Gruppenwert = 10 % der Summe aller Skillpunkte einer Fertigkeitengruppe
- FW = Skillpunkte + FW-Gruppenwert

Bei Proben wird mit einem spezifischen FW gewürfelt. 
Falls keine passende Fertigkeit trainiert ist, wird mit dem passenden FW der FW-Gruppe gewürfelt.

**Achtung**: Handeln-Malus durch Rüstung (RM):

- _normale_ Rüstungsteile machen RW/3 Malus auf Handeln-Würfe (außer SW-Proben)
- _meisterhafte_ Rüstungsteile machen RW/6 Malus auf Handeln-Würfe

## Kampf

Initiative:
- 1W10 + Handelnwert - RM
- Bei Gleichstand wettwürfeln. Die Nachkommastelle hält nur diese Reihenfolge fest (z.B. 11.1 vor 11.0).

Angriff: 
- Waffen-FW Probe (sonst Handeln-FW Probe), bei Erfolg Treffer.
- SW-Probe kann Treffer abwenden, bei Misserfolg wird Schaden gewürfelt

Verteidigung:
- Schutzwert (SW) = Rüstungswert (RW) + Handeln
- Schutzprobe: Probe auf SW, bei jedem Angriff und beliebig oft pro Runde
- Wer kampf- oder handlungsunfähig ist, würfelt nur auf RW (ohne Handeln).
- Ein krit. Erfolg beim Angriff macht doppelten Schaden. Eine erfolgreiche Verteidigung
  senkt ihn auf einen regulären Erfolg (einfacher Schaden).

Typischer Schaden: 5W10

Zustände bei niedrigen TP/GP:
- 0 TP oder weniger: tot
- 0 GP: kampfunfähig (z.B. Flucht oder Schockstarre, SL entscheidet)

Dauer von Effekten: 
Ein Effekt mit Dauer x R endet zu Beginn des x-ten folgenden Zugs der wirkenden Person. 
Beispiel: Marta wirkt in R1 Hast (3 R), der Effekt endet zu Beginn ihres Zugs in R4.

## Magie

Zusammenfassung aus dem Modul "Die Magie der Marrs". 

Ablauf: Zauber und Material wählen, Probe auf Solmarrs bzw. Nemarrs, ggf. Rettungswurf 
der Zielperson (Handeln, Wissen oder Soziales, SL entscheidet), dann Einheiten (E) abziehen. 
Bei misslungener Probe wird trotzdem 1 E verbraucht. 

**Zauberslots**: 1 Slot je 10 Punkte in "Kunst der Marrs" 
(Slot 1-5: Grad 1, Slot 6-8: Grad 2, Slot 9-10: Grad 3). 
Höhere Slots können auch Zauber niedrigerer Grade enthalten.

**Verbrauch**:

| Quelle | Grad 1 | Grad 2 | Grad 3 |
| --- | --- | --- | --- |
| Solmarrs: Gold | 2 E | 4 E | 8 E |
| Solmarrs: Platin | 1 E | 3 E | 6 E |
| Solmarrs: Iridium | 1 E | 2 E | 4 E |
| Solmarrs: Osmium | 1 E | 2 E | 3 E |
| Nemarrs: Vakuum | 1 E | 2 E | 3 E |

**Nemarrs-Behälter** (max. 2, wieder auffüllbar): 
Glas 8 E (nur Grad 1 und 2), Platin 10 E, Iridium 14 E, Osmium 18 E. 

**Nemarrs-Umgebung**: ohne Dunkelheit -10 %, ohne Kälte -10 % auf den Nemarrswert; 
ohne Vakuum nicht möglich.

**Dauer**: 1 Minute = 10 Runden

## Gegenstands-Modifikatoren

Entwurf, noch nicht abgestimmt:

### Waffeneigenschaften

- **Zweihändig**: Braucht beide Hände, ein Schild ist nicht möglich.
- **Lange Reichweite**: Trifft im Nahkampf auch Ziele in 2 m Entfernung.
- **Schützend**: 1x pro Runde darf die Schutzprobe für eine benachbarte Person gewürfelt werden.
- **Durchdringend**: Der RW des Ziels zählt bei der Schutzprobe nur zur Hälfte.
- **Nachladen**: Nach jedem Schuss kostet das Nachladen eine Aktion.
- **Werfbar**: Kann auch geworfen werden, dafür gilt ein eigener AW.

### Rüstungseigenschaften

- **Laut**: -10 auf Proben, um unbemerkt zu bleiben.
- **Wärmend**: Schützt vor Kälte.
- **Hinderlich**: -10 auf Klettern, Schwimmen und Springen.
