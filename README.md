# CampusPrint – Prozesswelt Einkauf V2

Eigenständiger, browserbasierter Lernkurs für das Berufliche Gymnasium: realistische Einkaufsprozesse erleben, Entscheidungen treffen, einen Einführungsprozess durch Drag-and-drop in BPMN zuordnen und den anspruchsvolleren Prozess eigenständig auf Papier modellieren. **Nur die Abteilung Einkauf** ist enthalten.

## Inhalt der neuen Version

1. **Freiwilliger Wiederholungscheck:** vier Quizfragen zu den Aufgaben/Zielen/Berufen aus WR UE 1. Jede Frage oder das gesamte Quiz ist überspringbar.
2. **Einführungsfall:** E-Mail zum Bedarf (100 × M, 80 × L) lesen, verfügbare und reservierte Bestände unterscheiden, Fehlmengen M 60 und L 60 berechnen, Bedarfsliste im Bestellsystem erstellen.
3. **BPMN-Werkbank:** vier Tätigkeiten per Drag-and-drop oder Touch-Zuordnung in eine vorgezeichnete Prozessstruktur einfügen.
4. **Anspruchsvoller Fall:** Angebote vergleichen, zunächst TextilNord auswählen, Bestellung über 120 Hoodies eingeben, verspätete Bestellbestätigung erkennen, zurück zum Lieferantenportal, rechtzeitigen Ersatz FairWear auswählen, **zusätzliche Entscheidung zur Mehrkostenfreigabe** bei 84 € (Grenze: 50 €), alte Bestellung stornieren und neue bestellen, Bestätigung prüfen. Die bestehende Rückschleife bleibt erhalten. Zwei XOR-Entscheidungen im Modell.
5. **BPMN auf Papier:** eigenständig zeichnen; vollständige Lösung nicht im öffentlichen Kurs. Optionaler Vorlagenassistent mit **zwei bewussten Rückfrage-Hürden** und Drag-and-drop-Einordnung (8 Aufgabenfelder).
6. **Freiwilliger Bonusfall:** 300er-Mengenrabatt gegen 120er-Bedarf, 150 freie Lagerplätze und Kapitalbindung abwägen. Eigener Abschluss mit Abzeichen.
7. **Gamification:** XP, Coins, Coin-Shop für Avatarfarben, Abzeichen und Fortschrittsanzeige.

## GitHub → Netlify: Einrichtung

1. **ZIP entpacken** und alle enthaltenen Dateien und Ordner im **Stammverzeichnis eines neuen GitHub-Repositories** hochladen. Nicht die ZIP als einzelne Datei committen.
2. In Netlify **Add new project → Import an existing project → GitHub** wählen und das Repository auswählen.
3. Build-Befehl: **`npm run build`**, Veröffentlichungsverzeichnis: **`dist`**. Das Projekt enthält eine `netlify.toml` mit diesen Einstellungen sowie dem Functions-Verzeichnis `netlify/functions`.
4. Unter **Project configuration / Environment variables** eine Variable **`TEACHER_ACCESS_CODE`** mit Ihrem eigenen geheimen Code mit **mindestens 12 Zeichen** anlegen. Den Code nicht in GitHub, README oder Client-Dateien eintragen. Danach den Netlify-Deploy neu auslösen.
5. Spiel starten: `https://IHRE-SEITE.netlify.app/`.
6. Lehrkraftbereich: `https://IHRE-SEITE.netlify.app/teacher.html` und dort den zuvor in Netlify hinterlegten Code eingeben.

### Server und Anmeldung

- **Keine Supabase-Datenbank, kein SQL-Editor, keine allgemeine `AUTH`-Variable.** Netlify Functions verwenden `@netlify/blobs` zur Speicherung von Nutzern, Sitzungen, Anmeldeversuchen und Fortschritten.
- Schüler wählen **Klasse/Lerngruppe, Nickname und Passwort**; Standard-Lerngruppe im Formular: `Einkauf`. Das Passwort wird serverseitig mit **scrypt und individuellem Salt** gespeichert, nicht im Klartext.
- Anmeldung ist **freiwillig**. Gäste spielen ohne Login; ihr Fortschritt liegt in `localStorage` dieses Browsers. Bei Registrierung wird ein vorhandener Gast-Spielstand übertragen.
- Angemeldete Lernende erhalten einen sicheren `HttpOnly`, `Secure`, `SameSite=Lax` Session-Cookie. Ihr Fortschritt wird in Netlify Blobs gespeichert und kann mit demselben Nicknamen, derselben Lerngruppe und demselben Passwort auf anderen Geräten abgerufen werden.
- Wird während einer Sitzung das Netz unterbrochen, läuft das Spiel lokal weiter. Ein späterer Abgleich versucht, neuere lokale Fortschritte zu übernehmen; Änderungen und Resets auf mehreren Geräten sollten nacheinander vorgenommen werden.
- Im Lehrkraftbereich: Lerngruppen filtern, Fortschritt sehen, einzelnes Konto zurücksetzen, Konto vollständig löschen, vorläufiges Passwort erzeugen, **alle Fortschritte** löschen (Konten bleiben bestehen).
- Das vorläufige Passwort ist nur direkt nach dem Reset sichtbar. Nach dem Login kann die lernende Person ein eigenes Passwort vergeben.
- Netlify Blobs ist **kein separates SQL-System** und benötigt bei normalem Netlify-Betrieb keine von Ihnen manuell einzutragenden Datenbank-Zugangsdaten.

### Datenschutz und Sicherheit

Verwenden Sie keine Klarnamen oder schulisch verwendeten Kennwörter als Nickname/Passwort. Vor Unterrichtseinsatz schulische Datenschutzvorgaben prüfen; auch pseudonyme Nicknames, IP-/Serverprotokolle und Lernstände können personenbezogene Daten darstellen. Der Lehrerzugang ist durch den Code und serverseitige Sitzungsprüfung geschützt; API-Ausgaben mit Schülerdaten dürfen nicht öffentlich sein. Funktionen, die Daten verändern, prüfen die gleiche Herkunft. Fehlanmeldungen werden begrenzt. Ein öffentliches Frontend kann keinen absolut fälschungssicheren Lernstand gewährleisten.

**Wichtig:** Keine echten Lehrkraft-Musterlösungen in dieses öffentliche Schüler-Repository laden. Für Lehrkräfte gibt es ein separates Paket mit `.drawio`-Dateien.

## Bedienung

- Windows/Linux/Mac: Browser, Klick auf Stationen, WASD/Pfeiltasten, E/Enter in Arbeitsplatznähe.
- Android/iOS/iPadOS: Touch, eingeblendetes Steuerkreuz und direkt anklickbare Arbeitsplatzkarten.
- BPMN-Karten lassen sich ziehen oder durch Tippen auf Begriff + Zielfeld setzen; horizontales Scrollen ermöglicht die Ansicht des größeren Hilfediagramms.
- Layout enthält Responsive-Regeln, Touch-Ziele, Tastaturbedienung und `prefers-reduced-motion`.
- Der Kurs zeigt **keine Bearbeitungszeitvorgaben oder Countdown-Timer**. Liefertermine im betriebswirtschaftlichen Fall dienen ausschließlich als relevante Prozessdaten.

## Technischer Teststand

- Quellcode-Syntax geprüft, vollständiger Lernpfad und Bonusfall mit automatisiertem DOM-Test durchgespielt.
- Funktionen zu Registrierung, Anmeldung, Sessions, Cloud-Fortschritt, Passwort-Neuvergabe und Lehrer-Reset **mit einem lokalen In-Memory-Nachbau von Netlify Blobs** geprüft. Dies ist kein Live-Test des Netlify-Servers.
- `npm run build` erzeugt das `dist`-Verzeichnis. Das Verzeichnis und `node_modules` gehören **nicht** in das GitHub-Upload-ZIP.
- **Nicht als erledigt werten:** tatsächlicher Netlify-Deploy, echte Blobs-Speicherung und visuelle Prüfung unter Chrome/Edge/Safari/iOS/Android; diese müssen nach dem Deployment mit echten Geräten getestet werden. Die Browser-Testumgebung in der Erstellungssitzung hat lokale Aufrufe blockiert.

## KI-Hinweis

Im Footer der Lernwelt steht der angeforderte KI-Nachweis mit Datum 01.12.2026 und ChatGPT (OpenAI, GPT-6) sowie einem Link zu den Empfehlungen der Universität Hamburg. Bitte prüfen Sie vor Veröffentlichung, ob die Aussage zur abschließenden fachlichen und redaktionellen Prüfung durch die Lehrkraft tatsächlich zutrifft.
