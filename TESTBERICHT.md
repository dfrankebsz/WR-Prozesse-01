# CampusPrint V7 – technischer und didaktischer Prüfbericht

**Datum:** 02.12.2026  
**Basis:** CampusPrint V6 (5 Abteilungen, 15 Prozesse)

## Ergebnis

- **17/17 automatisierte Tests bestanden.**
- **`npm run build`: erfolgreich.**
- Die neue Hilfedatei enthält **100 individuell geschriebene Hinweise für 100 Arbeitsschritte**. Alle haben mindestens eine zur Aufgabe gehörende Begriffserklärung.
- Die ursprünglichen V6-Inhalte und die Struktur der BPMN-Modelle sind erhalten geblieben.

## Abgedeckte Prüfungen

| Prüfbereich | Ergebnis | Art |
|---|---|---|
| Alle 15 Prozessdurchläufe, einschließlich Berechnungen und Zweigen | bestanden | simulierte UI-Ereignisse |
| Entscheidungskorrektur bei falscher Auswahl | bestanden | simulierte UI-Ereignisse |
| Vorgänger-, XOR-, AND- und Schleifenstruktur | bestanden | graphbasierte strukturelle Prüfung |
| Zuordnung per Drag-and-drop, Antippen, Auswahlliste | bestanden | simulierte UI-Ereignisse |
| Papiermodellierung, BPMN-Hilfe und zweistufige Lösungsanzeige | bestanden | simulierte UI-Ereignisse |
| Neue Schaltflächen bei **allen** durchlaufenen Arbeitsschritten | bestanden | simulierte UI-Ereignisse |
| Individueller Hilfetext und mindestens ein erklärter Begriff je Aufgabe | 100/100 | Inhaltstest |
| Originalansicht und früheres Ergebnis im Rückblick | bestanden | simulierte UI-Ereignisse |
| **PO-2481-A:** Mengen M und L aus vorherigem Schritt nachlesen | bestanden | gezielter UI-Test |
| Rückblick und Hinweis verändern den aktuellen Fortschritt nicht | bestanden | UI- und Zustandstest |
| Kein Vermischen der Historie beim Wechsel von Abteilung/Fall | bestanden | Zustandstest |
| V6-Fortschritt und alte Protokolle übernehmen | bestanden | Migrationstest |
| Neue Schrittkennung und gewählte Eingabe durch Cloud-Sanitizing erhalten | bestanden | Servertest |
| Unbekannte zusätzliche Felder aus Cloud-Daten herausfiltern | bestanden | Servertest |
| Anmeldung, Netlify-Blobs-Simulation und Lehrerverwaltung | bestanden | Servertest |
| Test- und Projekt-Build | bestanden | lokal |

## Technische Funktionsweise

1. Beim erfolgreichen Bearbeiten eines Schrittes werden weiterhin Protokolltitel und Ergebnis gespeichert. **Neu:** die Schrittkennung und die vom Lernenden gewählte Antwort bzw. die eingetragenen Werte werden gespeichert und serverseitig kontrolliert übernommen.
2. Der Rückblick zeigt nur tatsächlich abgeschlossene Schritte des **aktuellen** Prozesses, in der Reihenfolge des realen Durchlaufs; Schleifendurchläufe werden nicht zusammengezogen.
3. Die früheren Ansichten werden aus der fachlich hinterlegten Schrittdatenbank rekonstruiert und zusammen mit dem gespeicherten Ergebnis dargestellt. Nicht zuordenbare ältere Einträge behalten wenigstens ihren Protokolltext.
4. Der Rückblick ist eine **eigene Ebene im bestehenden Aufgabenfenster**. Das darunterliegende Formular bleibt vorhanden. Der Zugriff auf dessen Steuerelemente ist solange gesperrt, bis die Hilfe geschlossen wird.
5. Der Hinweis ist fachlich bewusst von der vollständigen Musterlösung getrennt; die bestehende zweistufige Lösungsfreigabe bleibt unverändert.

## Grenzen und noch ausstehende Praxisprüfung

Ein tatsächlicher End-to-End-Test in Chrome/Chromium konnte **nicht** abgeschlossen werden. Die Browserumgebung verweigert Navigation zu lokalen bzw. externen Testseiten mit `net::ERR_BLOCKED_BY_ADMINISTRATOR`. Diese Sperre ist keine Aussage darüber, ob die Lernanwendung im Unterricht funktioniert; sie verhindert jedoch eine belastbare Aussage über Touch-Genauigkeit, Scrollverhalten, Zoom, sichtbare Überlagerungen und konkrete Mobilgeräte.

**Offene Prüfschritte vor Unterrichtseinsatz:** auf PC und Handy je einen Einführung-, Anspruchsvoll- und Bonusfall öffnen; in einem Zahlenfeld absichtlich einen unfertigen Wert eingeben, den Rückblick öffnen und wieder schließen; anschließend kontrollieren, ob der Wert weiterhin vorhanden ist. Bei PO-2481-A soll der Rückblick den 60/60-Bedarf aus der ursprünglichen Lieferantenprüfung zeigen. Das produktive GitHub-/Netlify-Deployment und die Kontosynchronisierung im echten Hosting bleiben separat zu prüfen.

Die fachliche Qualität aller 100 Hinweise wurde redaktionell auf Plausibilität geprüft, **nicht** durch eine Lehrkraft unabhängig abgenommen. Eine vollständige visuelle Barrierefreiheitsprüfung ist ebenfalls noch offen.
