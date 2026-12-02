# Testbericht – CampusPrint Prozesswelt V5

**Datum:** 02.12.2026  
**Prüfumfang:** 15 Prozesse in fünf Abteilungen, BPMN-Modellierung auf dem Niveau der Informatikkurse UE 3/4, Lehrerkonten und Cloud-Schnittstellen.

## Tatsächlich durchgeführte automatisierte Prüfungen

| Prüffeld | Umfang und Ergebnis |
|---|---|
| Struktur der Lehrfälle | Alle 15 Prozesse bestehen aus 7–8 Tätigkeiten, besitzen 1–2 Entscheidungen und eigene Vorgangsprotokolle; bestanden |
| Fachliche Fallrechnungen | Einkauf (Fehlmengen, Mengenvorteil, Mehrkosten), Vertrieb (2.850 €), Personal (Budget), Buchhaltung (Rechnung, Skonto, Teilforderung); bestanden |
| Ablaufsteuerung | Alle 15 Prozesse vollständig aus der Benutzeroberfläche durchlaufen; bestanden |
| Alternativen | Beide Wege jeder wählbaren Alternative sowie situativ andere Sachtexte/Protokolle durchgespielt; bestanden |
| Fehlerkorrektur | Fehlerhafte erste Entscheidungen und rechnerisch falsche Formulare pro Fall geprüft: kein unerlaubter Fortschritt; bestanden |
| BPMN-Zuordnung | Richtige Zuordnung in allen fünf Einführungsfällen; Drag-and-drop-Ereignisse, Antippen und Auswahllisten anhand der tatsächlichen JavaScript-Handler simuliert; bestanden |
| BPMN-Diagramm | 15 Graphen auf Verbindungsreferenzen, XOR, ggf. AND-Aufspaltung/-Synchronisierung, Rückführung, Nachrichtenfluss und Datenobjekte geprüft; bestanden |
| Lösungen und Unterstützung | Zweistufige Lösungsabfrage, Modellanzeige, zweistufige freiwillige Strukturhilfe und Nicht-Abschluss bei bloßem Aufruf; bestanden |
| Lernstände und Lehrkraftbereich | Getrennte Prozessstände, einzelne Zurücksetzungen, Versionsübernahme aus V3/V4, Login-/Konten-/Admin-Endpunkte mit nachgebildetem Netlify-Blobs-Speicher; bestanden |
| Build | `npm run build`: erfolgreich, `public/` nach `dist/` kopiert |
| Bearbeitbare Lehrkraftmodelle | 15 Draw.io-Dateien erstellt und als XML auf editierbare Zellen, Kanten und Grundstruktur geprüft |

**Automatisierte Testläufe:** `npm test` mit **11 bestandenen Tests, 0 Fehlern** (Node.js-Testumgebung, simuliertes DOM und In-Memory-Nachbildung des Cloud-Speichers). Alle 15 Fälle wurden jeweils in einem regulären sowie einem alternativen Durchlauf geprüft; die Tests prüfen nicht nur Datenfelder, sondern rufen die implementierten Ereignishandler auf.

## Visuelle und fachliche Prüfung

- Die CSS-Stile für Text, Antworten, Formulare und BPMN-Slots wurden vergrößert; mobile Umbrüche und Scrollbereiche sind definiert. BPMN-SVG-Grafiken wurden ergänzend mit einem lokalen SVG-Renderer als Bild ausgegeben und stichprobenartig auf die Darstellung von XOR/AND, Rückpfeilen und Alternativen geprüft.
- Die Antwortalternativen wurden inhaltlich überarbeitet, insbesondere die vorher offensichtlich sachfremden Ablenkungen; Fallvarianten werden im Vorgangsprotokoll nachvollziehbar fortgeführt.
- Fachbegriffe, Geschäftsbeziehungen und fiktive Berechnungen wurden anhand der bereitgestellten Informatik- und Wirtschaftsunterrichtsmaterialien abgeglichen. Der Kurs ist dennoch **keine rechtsverbindliche betriebliche Handlungsanweisung**; die Unterrichtsfreigabe liegt bei der Lehrkraft.

## Grenzen der Prüfung – vor Einsatz beachten

1. **Kein vollständiger echter Browsertest:** Die Ausführung eines realen Chromium-Browsers auf den bereitgestellten HTML-Dateien wurde durch Beschränkungen der Testumgebung blockiert. Die automatische Ereignisprüfung ist aussagekräftig für die Logik, aber kein Nachweis für pixelgenaue Darstellung oder zuverlässiges HTML5-Drag-and-drop in jedem Browser.
2. **Keine physischen Geräte:** Windows/macOS/iOS/Android und Touch-Ziehen auf echten Endgeräten konnten nicht überprüft werden. Die alternative Antippbedienung und die Auswahl-Listen reduzieren das Risiko, ersetzen aber den Praxistest nicht.
3. **Kein echtes Netlify-Deployment:** Cloud-Funktionen und Netlify-Blobs wurden mit lokalen Tests simuliert, nicht in der produktiven Netlify-Umgebung ausgeführt.
4. **BPMN-Modellierungsentscheidung:** Die Musterdiagramme sind didaktische Schemata. Sie weisen Zuständigkeiten aus, modellieren diese aber nicht in allen Fällen als grafisch getrennte Lanes. Vor einer Benotung alternative richtige Fachmodelle zulassen.

**Empfohlener Abnahmetest:** Im veröffentlichten Kurs die fünf Einführungs-BPMN-Aufgaben einmal mit Maus (Ziehen und Ablegen) und einmal auf einem Smartphone (Karte antippen, Feld antippen, Auswahl-Liste) bearbeiten; einen schwierigen Prozess jeder Abteilung mit zweitem Entscheidungsweg durchlaufen, danach Prozessprotokoll und Draw.io-Musterlösung vergleichen. Anschließend Kontozugriff/Lehrerbereich mit Testprofilen unter echten Netlify Functions prüfen.
