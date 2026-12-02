# CampusPrint – Prozesswelt V7

**WR UE 2 · Klasse 11 · fünf Abteilungen · 15 frei wählbare Prozesse**  
Stand: 02.12.2026

Dies ist die vollständige Schüleranwendung für GitHub und Netlify. Die Version baut auf der bestehenden **CampusPrint-Prozesswelt V6** auf. Die Prozessfälle, das Niveau der BPMN-Aufgaben und die bestehende Spiellogik wurden nicht vereinfacht.

## Neu: Bisherige Schritte ansehen

Während einer Aufgabe finden Lernende direkt unter dem Aufgabentext die Schaltfläche **„Bisherige Schritte“**. Es öffnet sich ein Rückblick auf den aktuellen Fall:

- ursprüngliche Aufgabenbeschreibung sowie frühere E-Mails, Kundenchats, Bestandslisten, Angebote, Tabellen und weitere Dokumente;
- damalige Aufgabenstellung, zuvor gespeicherte Entscheidung bzw. Eingabe und das protokollierte Ergebnis;
- bei Rückschleifen auch die erneuten Besuche eines bereits durchlaufenen Schritts in der tatsächlichen Reihenfolge;
- Angaben zum Gesamtauftrag (Prozess, Bedarf, Termin).

Frühere Einträge werden auf- und zugeklappt. Der Rückblick ersetzt nicht die aktuell offene Aufgabe: **offene Formularwerte und die Auswahloberfläche bleiben im Hintergrund unverändert erhalten**. Der Rückblick führt nicht zurück in den Spielablauf und verändert keine Entscheidungen, XP, Lösungen oder Lernstände.

Für das konkrete Beispiel **„Bestellung PO-2481-A erstellen“** kann die frühere Lieferantenprüfung mit **60 schwarzen Hoodies in M und 60 in L** geöffnet werden. Der Rückblick ist außerdem im Auftragsmonitor sowie bei der BPMN-Zuordnung und der eigenständigen Papiermodellierung zugänglich.

Die Prozesshistorie bleibt weiterhin nach Abteilung und Fall getrennt. Das ausführliche, kopierbare Prozessprotokoll bleibt zusätzlich bestehen.

## Neu: Hinweis & Begriffe

Jede der **100 einzelnen Aufgaben** in den 15 Prozessen enthält eine eigene Schaltfläche **„? Hinweis & Begriffe“**. Die Ansicht zeigt:

1. einen konkreten, schrittbezogenen Tipp, wie die Aufgabe bearbeitet werden kann;
2. passende Fachbegriffe mit einer kurzen Erklärung für Klasse 11;
3. einen Link zum Rückblick, wenn Daten aus älteren Arbeitsschritten fehlen.

Beispiele für erklärbare Begriffe: PO, ERP, CRM, Bestand, Reservierung, Fehlmenge, Freigabe, Fälligkeit, Nachfrist, Skonto, Kapitalbindung, Charge, Probedruck, XOR, AND und Rückschleife. Die Hinweise **geben nicht einfach die richtige Auswahl vor** und schließen keine Aufgabe automatisch ab. Bei BPMN-Zuordnung und Papiermodellierung gibt es ergänzend einen BPMN-Hinweis.

Die neue Hilfe bleibt in der vorhandenen **Handy- und PC/Tablet-Ansicht** verfügbar: große Antippflächen, scrollbarer Rückblick, einklappbare Originalunterlagen und eindeutig beschriftete Schließen-Schaltflächen. Der aktuelle Dialog wird dabei nicht neu aufgebaut.

## Beibehaltene Funktionen

- 5 Abteilungen: Einkauf, Vertrieb, Personal, Buchhaltung, Produktion & Qualitätsmanagement.
- 15 unabhängig startbare Fälle: Einführung, anspruchsvoller Fall und freiwilliger Bonus je Abteilung.
- Fünf anspruchsvolle Prozesse mit **jeweils maximal sechs unterschiedlichen Spielstationen**; ihre XOR-Entscheidungen und gegebenenfalls AND-Parallelität bzw. Rückschleifen bleiben unverändert.
- Einführung mit BPMN-Zuordnung; anspruchsvolle Prozesse mit eigenständiger BPMN-Modellierung auf Papier; freiwillige Strukturhilfe und getrennte Musterlösungen.
- Zwei Bestätigungen vor Anzeige der vollständigen Musterlösung.
- Gerätewahl Handy oder PC/Tablet; alternative Touch-/Auswahllisten-Bedienung.
- Unabhängige Lernstände, Einzelreset, XP/Coins/Avatar, Quiz, Gastmodus, freiwillige Schülerkonten und Lehrerbereich.
- Netlify Functions und Netlify Blobs; **kein Supabase**.

## Bestehende Spielstände

Die bisherige lokale Speicherkennung `campusprint-prozesswelt-v3` bleibt bewusst unverändert. **V6-Spielstände und abgeschlossene bzw. begonnene V6-Prozesse werden ohne Zurücksetzen übernommen.** Das Servermodell speichert bei neuen Protokolleinträgen zusätzlich eine interne Schrittkennung und die zuvor gewählte Antwort bzw. eingegebene Werte. Für ältere V6-Protokolle wird die ursprüngliche Aufgabenansicht anhand der vorhandenen Protokolleinträge und V6-Schritttexte rekonstruiert. Bei sehr alten, nicht eindeutig zuordenbaren Einträgen kann gegebenenfalls nur der ursprüngliche Protokolltext angezeigt werden.

Die Gerätewahl wird weiterhin nur auf dem jeweiligen Gerät gespeichert, nicht in der Cloud.

## GitHub und Netlify

1. Diese ZIP entpacken; Dateien und Ordner direkt ins Hauptverzeichnis eines GitHub-Repositories übernehmen.
2. Das Repository mit Netlify verbinden beziehungsweise die vorhandene Seite neu deployen.
3. `netlify.toml` verwendet `npm run build`, veröffentlicht aus `dist` und stellt Funktionen aus `netlify/functions` bereit.
4. Die vorhandene Umgebungsvariable `TEACHER_ACCESS_CODE` bleibt gültig. Mindestlänge: **12 Zeichen**.
5. Das separate Lehrkraft-ZIP mit `.drawio`-Musterlösungen **nicht öffentlich** in GitHub hochladen.

Die ZIP enthält bewusst weder `node_modules/` noch das generierte Verzeichnis `dist/`.

## Tests

```bash
npm test
npm run build
```

**17 von 17 automatisierten Tests bestanden.** Neben den bisherigen Abläufen, Berechnungen, Verzweigungen, BPMN-Zuordnungen und der simulierten Netlify-Verwaltung prüfen die neuen Tests alle 100 Aufgaben auf individuelle Lernhilfen, Begriffserklärungen und die Rückblickfunktion während des gesamten 15-Fälle-Durchlaufs. Auch die Migration der V6-Protokolle und die Speicherung der neuen Historienfelder werden geprüft.

**Testgrenzen:** Ein echter End-to-End-Browsertest konnte nicht abgeschlossen werden, da in der Ausführungsumgebung die Navigation des Chromium-Browsers durch eine administrative Richtlinie gesperrt ist (`ERR_BLOCKED_BY_ADMINISTRATOR`). Daher ist die tatsächliche grafische Darstellung und Touchbedienung auf realen Geräten noch nicht abschließend verifiziert. Auch die produktive Netlify-Veröffentlichung wurde nicht durchgeführt. Der Unterrichtseinsatz sollte zunächst auf mindestens einem Schul-PC und einem Handy stichprobenartig geprüft werden.

## KI-Nachweis

Der vorhandene KI-Nachweis im Kurs-Footer bleibt erhalten (02.12.2026). Eine abschließende fachliche, didaktische und redaktionelle Freigabe durch die Lehrkraft wurde nicht als bereits erfolgt ausgewiesen.
