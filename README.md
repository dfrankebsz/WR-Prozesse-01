# CampusPrint – Prozesswelt V5 · Unterrichtsreihe WR/INFO, Klasse 11

**Eigenständiger WR-UE-2-Lernkurs**, ausgerichtet an den begleitenden Informatik-Kursen zu BPMN 2.0 (insbesondere UE 3/4). Die fünf Unternehmensabteilungen besitzen jeweils einen Einführungs-, einen anspruchsvolleren und einen freiwilligen Bonusprozess, insgesamt **15 unabhängig startbare Geschäftsprozesse**.

## Überarbeitete Unterrichtsfälle

| Abteilung | Einführung | Anspruchsvoller Fall | Bonus |
|---|---|---|---|
| Einkauf | Materialbedarf und Bestandsprüfung | Lieferausfall, Lieferantenwechsel, Freigabe und Rückführung | Mengenrabatt, Lagergrenze und Kapitalbindung |
| Vertrieb | Unvollständige Kundenanfrage | Sonderwunsch, Preisrechnung, Machbarkeit und Kundenvariante | Druckreklamation und Wahl der Abhilfe |
| Personal | Weiterbildungsanfrage, Budget und Dienstplan | Fehlender Bewerbungsnachweis und erneute Prüfung | Schichttausch, Qualifikation und Freigabe |
| Buchhaltung | Eingangsrechnung sachlich und rechnerisch prüfen | Teilzahlung, 600 € Restforderung, Zahlung oder Nachfrist | Skontoberechnung und freigegebene Zahlung |
| Produktion & Qualität | Auftrag, Druckvorlage und Material planen | AND-parallele Maschinen-/Materialprüfung, Erstmuster und Nacharbeit | Fehlercharge, Nacharbeit, Nachprüfung und Ausschuss |

**Jeder Fall enthält sieben oder acht fachlich sinnvolle Bearbeitungsschritte (Tätigkeiten).** Bei den anspruchsvollen und freiwilligen Fällen werden jeweils sieben bis acht konkrete Vorgänge getrennt protokolliert. Prozessmodelle enthalten 1–2 Entscheidungen; sinnvoll ausgewählte Fälle enthalten zusätzlich eine Rückschleife bzw. eine AND-Aufspaltung mit Zusammenführung. Die Fallzahlen stammen ausschließlich aus dem fiktiven Modellunternehmen.

In der **Einführung** ordnen die Lernenden die ausgeführten Tätigkeiten in einem vorbereiteten grafischen BPMN-Modell zu. Die Zuordnung ist per Drag-and-drop, Antippen von Karte und Position **oder über eine Auswahl-Liste** möglich. Sie lässt sich beliebig korrigieren. In einem **anspruchsvollen Fall** werden die Tätigkeiten zunächst selbst ausgeführt, danach zeichnet die lernende Person auf Papier ein BPMN. Eine Strukturhilfe ist nach zwei Warnschritten verfügbar; sie erledigt die Aufgabe nicht. Eine **Musterlösung** ist auf ausdrücklichen Wunsch nach zwei Bestätigungen erreichbar, ohne die Zuordnung/Modellierung als richtig zu verbuchen. Für Bonusfälle ist ebenfalls eine Modelllösung erreichbar.

Fachlich korrekte Entscheidungsalternativen sind kontextbezogen und unterscheiden sich hinsichtlich Kosten, Fristen, Informationsqualität und Freigaben. Viele Fälle enthalten einen konkreten, begründeten Alternativweg. **Eine Verzweigung ist nicht stets eine Wahl ohne Einschränkung:** Bindende Regeln (z. B. fachliche Eignung oder fehlende Zahlungsbelege) müssen im Einzelfall beachtet werden. Die BPMN-Modelle sind schulische, schematische Ablaufdarstellungen; individuelle Lösungen können weitere fachlich sinnvolle Detaillierungen enthalten.

## Lernstände, Gamification und Datenschutz

Alle 15 Prozesse können **jederzeit unabhängig gestartet**, gewechselt, unterbrochen, weitergespielt und einzeln zurückgesetzt werden. Sie besitzen eigene Schritte, Entscheidungsvarianten, Protokolle und BPMN-Hilfestände. Der Wissenscheck aus UE 1 ist freiwillig. XP, Coins, Avatar-Outfits und Abzeichen bleiben erhalten. Die spielbare Raumdarstellung und die Arbeitsplatzauswahl sind erhalten.

Im Gastmodus bleibt der Fortschritt lokal. Freiwillige Registrierung mit selbst gewähltem Nickname, Passwort und Lerngruppe ermöglicht über **Netlify Functions und Netlify Blobs** geräteübergreifende Speicherung. Keine Klarnamen oder anderweitig verwendeten Passwörter eintragen. Im Lehrkraftbereich sind Gruppenzuordnung, Fortschrittsübersicht der 15 Fälle, Lösungs- und Hilfenutzung, Reset, Kontenlöschung sowie Passwort-Neuvergabe vorgesehen. Bereits vorhandene Lernstände aus V3/V4 werden beim Öffnen auf die neuen Schrittzahlen übertragen; die historischen Protokolle bleiben erhalten. Bei einer tatsächlich neu bearbeiteten Aufgabe empfiehlt sich ein Einzelfall-Reset, da die alten Schritte inhaltlich anders sein können.

## Installation: GitHub + Netlify

1. ZIP **entpacken** und die Projektdateien direkt ins Hauptverzeichnis eines GitHub-Repositories übernehmen; nicht die ZIP-Datei selbst hochladen.
2. GitHub-Repository in Netlify importieren. `netlify.toml` legt `npm run build`, das Veröffentlichungsverzeichnis `dist` und das Funktionsverzeichnis `netlify/functions` fest.
3. Unter *Site configuration → Environment variables* einen eigenen geheimen `TEACHER_ACCESS_CODE` von mindestens **12 Zeichen** festlegen. Danach ggf. neu deployen.
4. Lehrkraftbereich unter `https://IHRE-SEITE.netlify.app/teacher.html` öffnen.

Kein SQL-Editor, kein Supabase, keine globale `AUTH`-Umgebungsvariable. Für Cloud-Zugang ist der veröffentlichte Netlify-Dienst erforderlich; rein statisches Hosting bietet nur den Gastmodus. Die ZIP enthält **keine** Verzeichnisse `node_modules/` oder `dist/` und keine Lehrkraft-Musterlösungen als separate Draw.io-Dateien.

## Testen

```bash
npm test
npm run build
```

Die Tests simulieren die tatsächlichen JavaScript-Interaktionshandler für sämtliche 15 Fälle, alle Rechenfelder, die BPMN-Zuordnung per Drop, Touch und Auswahl-Liste sowie Lösungsanzeige, Papierhilfe und die beiden Zahlungsvarianten. Zusätzlich werden die BPMN-Graphen auf referenzielle Integrität, Loop-Pfeile, AND-Synchronisierung und die Modellgrößen geprüft. Die Konten- und Admin-API wird mithilfe einer lokalen In-Memory-Nachbildung des Blobs-Speichers getestet. 

**Grenze der Prüfung:** Ein automatisierter Browser-/Gerätetest in der bereitstellenden Umgebung war nicht möglich. Die Darstellung, die Bedienung auf echten Smartphones, die produktiven Netlify Functions/Blobs und das reale GitHub/Netlify-Deployment sind zusätzlich im vorgesehenen Schulbetrieb zu testen. Das beigelegte `TESTBERICHT.md` dokumentiert, was tatsächlich geprüft wurde.

## Lehrkraft-Paket

Die **15 bearbeitbaren `.drawio`-Modelle** und ein Überblick über die Lösungswege werden ausschließlich in einem **separaten Lehrkraft-Paket** geliefert. Dieses Paket **nicht** in das öffentliche GitHub-Repository hochladen. Die optionale Lösungsanzeige innerhalb des Schülerkurses bleibt davon unabhängig und wird erst nach zwei Rückfragen geöffnet.

## KI-Nachweis

Im Website-Footer mit Datum **02.12.2026** hinterlegt. Die abschließende fachliche/redaktionelle Unterrichtsfreigabe durch die verantwortliche Lehrkraft steht ausdrücklich noch aus.
