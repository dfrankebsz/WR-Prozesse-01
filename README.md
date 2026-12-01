# CampusPrint – Prozesswelt Einkauf (Standalone-Pilot, Version 1)

**Neu entwickeltes, eigenständiges Lernspiel für WR UE 2**, nicht mit dem bisherigen UE-1-Spiel verbunden. Es ist eine vollständig browserbasierte, realistische Beschaffungssimulation für die Einkaufsabteilung von CampusPrint. Die bisherigen fünf Räume, Interviews und UE-1-Missionen sind bewusst **nicht** Teil dieser neuen Anwendung.

## Inhalt des Spiels

1. **Wissenscheck (4 Fragen):** Wiederholung der Einkaufsfunktionen aus UE 1.
2. **Einführungsprozess – Materialbedarf ermitteln (4 Entscheidungen):** E-Mail der Produktionsplanung zu 100 Hoodies M und 80 Hoodies L; Lagerterminal mit Beständen und Reservierungen; Prüfung der verfügbaren Mengen; Nachbestellbedarf 60 M + 60 L; Dokumentation im ERP.
3. **BPMN-Drag-and-drop:** Vier Tätigkeiten in ein vorstrukturiertes Schema mit Start, Aufgaben, XOR-Entscheidung, Ja-/Nein-Pfaden und zwei Enden einordnen. Drag-and-drop mit Maus, Auswahl + Platzieren für Touch/Keyboard.
4. **Anspruchsvollerer Prozess – Lieferung rechtzeitig sichern (6 Arbeitsstationen):** Beschaffungs-Mail; drei Lieferantenangebote; selbst erfasste Bestellung; unerwartete späte Lieferbestätigung; geeignete Alternative; Stornierung und Neubestellung; Bestätigung.
5. **BPMN auf Papier:** Die Lernenden zeichnen **nur den anspruchsvolleren Prozess** selbst auf Papier; kein fertiges BPMN wird vorab eingeblendet. Das Vorgangsprotokoll gibt nur die erlebten Fakten wieder. Freiwillige Diagrammstrukturhilfe erst **nach zwei ausdrücklichen Bestätigungen**; mit sieben noch einzusetzenden Aufgabenbegriffen.

### Fachliche Grundlage

Es geht um einen fiktiven Auftrag für unbedruckte Hoodies in verschiedenen Größen mit vorgegebener Lieferfrist. Die Lernenden prüfen reservierte Lagerbestände, ermitteln Fehlmengen und treffen Bestellentscheidungen unter Preis-, Qualitäts- und Terminvorgaben. Der zweite Prozess führt zu einer verspäteten Bestätigung und einer begründeten Ersatzbeschaffung.

Die **konkreten Ergebnisse, Antworten und aktualisierten Draw.io-Musterlösungen** liegen ausschließlich im getrennten Lehrkraftpaket. Für versierte Nutzer ist zu beachten, dass bei einer rein clientseitigen Webanwendung die Spiel- und Prüfregeln technisch einsehbar sind; eine vollständig serverseitig geheime Prüfung ist hier bewusst nicht realisiert.

## Bedienung und Technik

- **Desktop:** Auf die interaktiven Punkte im realistischen Einkaufsbüro klicken. Die Spielfigur bewegt sich automatisch zum jeweiligen Arbeitsplatz. Optional: WASD/Pfeiltasten zum Bewegen, **E oder Enter** in Arbeitsplatznähe.
- **Smartphone/Tablet:** Hotspots anklicken, die großen Stationskacheln unter dem Bild verwenden oder das eingeblendete Steuerkreuz. BPMN-Begriffe per Antippen auswählen und anschließend ins Ziel-Feld einfügen. Scrollbereiche für breite BPMN-Modelle.
- **Spielbarkeit:** Falsche Antworten dürfen korrigiert werden; keine Sackgassen. 5 Lernabschnitte, Prozesspunkte, automatisch erzeugtes Vorgangsprotokoll, Fortschrittsanzeige.
- **Datenschutz/Stand:** Speichert ausschließlich auf dem **aktuellen Gerät im Browser (localStorage)**. Keine Registrierung und **keine geräteübergreifende Cloud-Synchronisierung** in dieser eigenständigen Testversion. Es gibt keine Netlify Functions und keine versteckten Lösungspakete im Repository. Die BPMN-Hilfe ist als freiwilliger Schülerbestandteil enthalten.
- Kein externes JavaScript oder Framework; die zusätzlich verwendeten Webfonts sind optional, Systemschriften funktionieren ohne Verbindung.

## Lokal starten und Netlify deployen

1. ZIP **entpacken** und den Projektinhalt in ein **neues** GitHub-Repository hochladen (nicht über das alte CampusPrint-Projekt kopieren).
2. Netlify: Repository verbinden; Build: `npm run build`, Publish: `dist` (durch `netlify.toml` vorgegeben).
3. Node.js ≥ 18, keine `npm install`-Abhängigkeiten.
4. Für den lokalen Test: `npm run start` und im Browser `http://localhost:4173` öffnen. **Nicht** per Doppelklick auf `index.html` starten, da das Spiel ES-Module verwendet.
5. Tests: `npm test`. Build: `npm run build`.

### Dateistruktur

- `public/index.html` – neue Oberfläche der Prozesswelt
- `public/styles.css` – Desktop-/Tablet-/Smartphone-Layout und Softwareoberflächen
- `public/game.js` – Steuerung, Spiellogik, UI und BPMN-Interaktionen
- `public/model.js` – betriebliche Daten und Prozessschritte
- `public/assets/einkaufsbuero.webp` – Einkaufsbüro-Fotografik
- `scripts/build.mjs` – kopiert Quellprojekt nach `dist` für Netlify
- `tests/cases.test.mjs` – konsistente Mengen, Termine, Modellierungsanforderungen und Aufbau

## Bereits bekannte Grenze dieser Testversion

Der automatische Build und die Geschäftslogik sind prüfbar, aber ein vollständiger **visueller Browserdurchlauf in der Erstellungsumgebung ist durch eine Browserzugriffssperre nicht möglich**. Prüfen Sie deshalb nach dem Deployment insbesondere die tatsächliche Darstellung auf Ihrem Smartphone und die Eingabe per Touch. Benutzerkonten/Lehrerdashboard aus dem alten Spiel wurden bewusst nicht übernommen, weil dieses Spiel neu und unabhängig starten soll.
