# CampusPrint – Prozesswelt V6

**WR UE 2 · Klasse 11 · fünf Abteilungen · 15 unabhängig startbare Geschäftsprozesse**  
Stand: 02.12.2026

Dieses Paket enthält den direkt in GitHub/Netlify einsetzbaren **Schülerkurs**. Grundlage ist die bisherige CampusPrint-Prozesswelt V5; die BPMN-Aufgaben berücksichtigen insbesondere die Grundlagen aus INFO UE 3/4 (XOR, AND, Rückführung, Pools, Nachrichten und Datenobjekte). Projekt- und Personennamen sowie Preise sind fiktive Unterrichtsdaten.

## Neu in V6

- **Anspruchsvolle Prozesse:** Je Abteilung genau **sechs unterschiedliche Bearbeitungsstationen**; pro BPMN-Muster sechs Tätigkeiten, **zwei XOR-Entscheidungen**. Die zusätzlichen Strukturmerkmale wurden beibehalten: Einkauf, Personal und Produktion mit Rückführung; Produktion mit AND-Aufspaltung und AND-Zusammenführung. Bei einer tatsächlich durchlaufenen Schleife kann eine vorhandene Station erneut geöffnet werden; das ist keine siebte unterschiedliche Station.
- **Einführungsprozesse und Bonusfälle:** Jeweils sieben Bearbeitungsschritte. Die Einführungsfälle schließen mit einer BPMN-Zuordnung ab, die anspruchsvollen mit eigenständiger Papiermodellierung; Bonusfälle bleiben freiwillig. Die bearbeiteten Abläufe erzeugen in der Regel **sechs bis acht** inhaltliche Protokolleinträge; bei den beiden wiederholten Kontrollen von Einkauf und Produktion sieben.
- **Sprache:** Aufgaben, Handlungsalternativen und Hinweise wurden für Klasse 11 vereinfacht, ohne die wichtigen Fachbegriffe (z. B. Freigabe, Teilzahlung, Rückschleife, XOR/AND) zu streichen. Es bleiben realistische, nicht offensichtlich unpassende Antwortmöglichkeiten.
- **Gerätewahl beim Kursstart:** **Handy** oder **PC/Tablet**. Die Auswahl wird **nur auf dem verwendeten Gerät** gespeichert und kann oben jederzeit geändert werden. Dadurch wird nicht versehentlich die Handy-Ansicht auf einen angemeldeten Schul-PC übertragen.
- **Handy-Ansicht:** kompakte einzelne Prozesskarten, direktes Öffnen des aktuellen Schritts ohne Spielfigurbewegung, größere Tippflächen, verständliche Abteilungsauswahl und direkt geöffnete Auswahllisten bei BPMN-Zuordnungen. Die Grafik bleibt horizontal verschiebbar.
- **PC-/Tablet-Ansicht:** Raumerkundung, Tastatur-/Maussteuerung und HTML-Drag-and-drop; Antippen und Auswahllisten sind ebenfalls möglich. Die gewählte Ansicht ist unabhängig von der Fensterbreite, wobei die Darstellung weiterhin responsiv ist.
- **Lösungen:** Aufgabenantworten und BPMN-Musterlösungen sind nach zwei Bestätigungen sichtbar. Eine bloße Anzeige zählt nicht als gelöste Aufgabe. Die separat bearbeitbaren `.drawio`-Lehrkraftdateien liegen in einem **anderen ZIP**.

## Fachliche Fälle

| Abteilung | Einführung | Anspruchsvoller Prozess (6 Stationen) | Bonus |
|---|---|---|---|
| Einkauf | Fehlmengen M/L berechnen | Verspätete Zusage, Ersatzlieferant, Freigabe, erneute Lieferprüfung | Mengenrabatt gegen Lagerraum und Kapitalbindung |
| Vertrieb | Kundenanfrage vervollständigen | Preis für Sonderfarbe, Liefertermin, zwei Kundenvarianten | Druckreklamation bearbeiten |
| Personal | Weiterbildung und Dienstplan | Bewerbungsnachweis nachfordern, Eignung prüfen, ggf. erneut nachfordern | Schichttausch und Qualifikation |
| Buchhaltung | Eingangsrechnung prüfen | Teilzahlung zu 1.500 €, Rest 600 €, belegte Nachzahlung oder Nachfrist | Skonto und Zahlungsfreigabe |
| Produktion/Qualität | Produktionsauftrag vorbereiten | Parallele Maschinen-/Materialprüfung, Probedruck, Korrektur und erneuter Test | Fehlerhafte Charge und Nacharbeit |

**BPMN-Hinweis:** Die Musterlösungen sind übersichtliche Schulmodelle. Bei der Bewertung gelten auch andere fachlich korrekte Modellierungsvarianten, wenn Entscheidungen, Flüsse, Synchronisierung und Endbedingungen richtig sind.

## Fortschritt und Konten

Alle 15 Prozesse sind frei wählbar, einzeln zurücksetzbar und besitzen getrennte Protokolle und Lernstände. XP, Coins, Ausstattungen, Abzeichen und der freiwillige Wissenscheck bleiben erhalten. Im Gastmodus wird lokal gespeichert. Eine freiwillige Registrierung mit Nickname, Passwort und Lerngruppe nutzt Netlify Functions und Netlify Blobs. Der Lehrkraftbereich unter `/teacher.html` zeigt Fortschritte und erlaubt die bisherigen Konten- und Reset-Funktionen. Keine Klarnamen oder anderweitig verwendeten Passwörter eintragen.

**Spielstände aus V3/V4/V5:** Das gleiche Speicherformat und dieselbe Netlify-Blobs-Struktur werden weiter genutzt. Abgeschlossene ältere Prozesse bleiben als abgeschlossen gespeichert; bei erneuter Bearbeitung bitte den jeweiligen Fall zurücksetzen. **Nicht abgeschlossene V5-Fälle der Kategorie „anspruchsvoll“ starten wegen der geänderten Schrittfolge neu**, die übrigen unvollständigen Prozesse bleiben erhalten. Die Wahl der Geräteansicht wird nicht in die Cloud kopiert.

## GitHub und Netlify

1. ZIP **entpacken** und die Projektdateien direkt in das Hauptverzeichnis eines GitHub-Repositories hochladen.
2. In Netlify das GitHub-Repository verbinden. `netlify.toml` verwendet `npm run build`, veröffentlicht aus `dist` und nutzt `netlify/functions`.
3. Die Umgebungsvariable `TEACHER_ACCESS_CODE` als eigenes Geheimnis von **mindestens 12 Zeichen** festlegen.
4. Ggf. neu deployen. Keine Supabase- oder SQL-Einrichtung erforderlich.

`node_modules/`, `dist/`, Testbilder und die internen Draw.io-Musterlösungen gehören **nicht** in das Repository-Paket.

## Qualitätssicherung

```bash
npm test
npm run build
```

Die 12 automatisierten Tests prüfen alle 15 Fälle einschließlich Berechnungen, richtige/falsche Entscheidungen, Varianten und Schleifendurchläufe, sechs Stationen in jedem anspruchsvollen Prozess, BPMN-Graphen, Zuordnung per Drop/Antippen/Auswahlliste, Lösungsanzeige, Gerätewahl und simulierte Netlify-Cloudkonten. Einzelheiten und Grenzen stehen in `TESTBERICHT.md`.

**Noch ausstehend:** Eine zuverlässige Prüfung in realen Browsern/Geräten sowie des produktiven Netlify-Deployments. Die Browser-Navigation war in der Erstellungsumgebung gesperrt; daher sind tatsächliche Berührungsgenauigkeit, Scrollverhalten, Zoom und mobile Bildschirmdarstellung nicht abschließend verifiziert. Vor dem Unterricht einmal auf einem Schul-PC und einem Handy ausprobieren.

## KI-Nachweis

Im Footer des Schülerkurses, Stand **02.12.2026**, hinterlegt. Die abschließende fachliche, didaktische und redaktionelle Freigabe durch die Lehrkraft ist noch offen.
