# CampusPrint V6 – Technischer und fachlicher Testbericht

**Stand:** 02.12.2026  
**Basis:** Vorhandener CampusPrint-V5-Kurs, fachliche und didaktische Vorgaben zu WR UE 2 und INFO UE 3/4.

## Testumfang und Ergebnisse

| Bereich | Tatsächlich geprüft | Ergebnis |
|---|---|---|
| Prozessumfang | Alle 15 Fälle; fünf anspruchsvolle Prozesse mit je genau 6 Spielstationen und sechs BPMN-Tätigkeiten | Bestanden |
| BPMN-Struktur | Je zwei XOR-Entscheidungen; bei Einkauf/Personal/Produktion je eine Rückführung; Produktion zusätzlich AND-Aufspaltung/-Zusammenführung; Datenobjekte und ggf. Nachrichtenflüsse | Bestanden (Graph- und Referenztests) |
| Interaktive Schleifen | Einkauf: Ersatzbestellung → neue Lieferbestätigung; Produktion: korrigierter Probedruck → Nachprüfung; Personal: unvollständiger Nachweis → erneute Anforderung | Bestanden (simulierte Ereignishandler) |
| Arbeitsschritte und Fachrechnen | 15 vollständige normale Prozessdurchläufe, alternative Pfade; Berechnungen von Bedarf, Preisen, Nachfrist/Restschuld und Skonto | Bestanden |
| Fehlentscheidungen | Falsche Antwort oder Zahl verhindert Fortschritt; erneuter Versuch ist möglich | Bestanden |
| Zuordnen | Fünf BPMN-Einführungen: Drag-and-drop, Karte/Slot antippen sowie Select-Fallback im simulierten DOM | Bestanden (Logik, kein realer Touchtest) |
| Gerätewahl | Erste Geräteabfrage, Wechsel Handy ↔ PC/Tablet, gerätebezogene Speicherung der Auswahl, direkte Aufgabensteuerung | Bestanden (DOM-Logik) |
| Lösungsanzeige | Zweistufige Rückfrage, richtige Modell-/Aufgabenlösung und kein automatisch gesetzter Abschluss | Bestanden |
| Papierhilfe | Zwei Rückfragen und freiwillige strukturelle BPMN-Zuordnung | Bestanden |
| Cloud/Lehrkraft | Registrierung, Login, getrennte Fortschritte, Passwortwechsel/Reset, Löschung und Lehrkraftzugang mit lokalem Netlify-Blobs-Mock | Bestanden (simulierte Schnittstellen) |
| Draw.io-Lehrkraftpaket | 15 editierbare XML-Dateien, je korrekte Anzahl von Aktivitäten sowie zwei XOR-Gateways | Bestanden (XML-Prüfung) |
| Deployment-Build | `npm run build`, Kopie `public/` nach `dist/` | Bestanden |

**Automatisierte Tests:** `npm test` – **12 bestanden, 0 fehlgeschlagen** (Node.js-Testumgebung, JavaScript-Handler und lokaler Mock der Netlify-Blobs-API).

## Didaktisch-fachliche Kontrolle

- Die fünf anspruchsvollen Fälle wurden auf **sechs verschiedene Spielstationen** verkürzt. Zwei fachliche Entscheidungen bleiben jeweils erhalten. Die Rückführungen erscheinen nicht nur im Diagramm, sondern lösen wiederholte Prüfungen im interaktiven Ablauf aus.
- Die Antwortoptionen wurden auf realistische betriebliche Handlungen ausgerichtet. Die korrekten Lösungen ergeben sich aus den Fallinformationen statt aus offensichtlich sachfremden Ablenkungsantworten.
- Vorhandene Rechnungen wurden geprüft: Einkauf 60 M + 60 L; Mehrkosten 120 × 0,70 € = 84 €; Vertrieb 140 × 20 € + 25 × 2 € = 2.850 €; Buchhaltung 1.500 € − 900 € = 600 €.
- Auch nach der Verkürzung enden die anspruchsvollen Abläufe mit einer selbstständigen BPMN-Papiermodellierung; die Modelllösung ist optional.

## Grenzen dieser Prüfung

1. **Echter Browsertest nicht möglich:** Der verfügbare Chromium-Browser blockiert hier die Navigation auf `file:`, `http://localhost` und `data:` (`ERR_BLOCKED_BY_ADMINISTRATOR`). Aus dieser Umgebung ist deshalb kein seriöser Nachweis für die tatsächliche grafische Darstellung oder funktionierendes Touch-Drag-and-drop in Android, iOS, Windows oder macOS möglich.
2. **Kein echtes Netlify-Deployment:** Cloud-Funktionen wurden mit einem In-Memory-Nachbau von Netlify Blobs getestet, nicht gegen einen produktiven Account.
3. **Grafische Kontrolle:** Fünf gerenderte fortgeschrittene BPMN-Diagramme wurden als SVG/PNG erzeugt. Eine vollständige visuelle Interaktion konnte nicht abgenommen werden.
4. **Didaktische Bewertung:** Realistische Fallkonstruktionen und Sprache wurden kontrolliert, jedoch nicht mit einer Schülergruppe erprobt. Die abschließende Unterrichtsfreigabe bleibt Aufgabe der Lehrkraft.

**Empfohlener Abnahmetest:** Im veröffentlichten Kurs Handy und PC/Tablet auswählen, mindestens einen anspruchsvollen Fall jeder Abteilung beenden, bei Einkauf/Personal/Produktion die Rückführung auslösen und an einem Touchgerät eine Einführung vollständig über die geöffneten Auswahllisten lösen. Anschließend Lösungshilfen und Protokolle vergleichen sowie den Lehrkraftbereich mit einem Testkonto prüfen.
