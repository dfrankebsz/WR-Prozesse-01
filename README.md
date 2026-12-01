# CampusPrint – Prozesswelt V4 · Fünf Unternehmensabteilungen

Eigenständiges Web-Lernspiel für WR UE 2 am Beruflichen Gymnasium. **Fünf Abteilungen, 15 unabhängige Geschäftsprozesse**: pro Abteilung ein Einführungsfall, ein anspruchsvollerer Fall und ein freiwilliger Bonus. Der frühere UE-1-Kurs ist nicht Bestandteil dieses Projekts.

## Ablauf für die Lernenden

1. Abteilung wählen; den freiwilligen Wissenscheck aus UE 1 absolvieren oder einzelne Fragen beziehungsweise das gesamte Quiz überspringen.
2. Einen Prozess **frei und ohne Freischaltvoraussetzungen** öffnen. Realistische E-Mails und betriebliche Anwendungen enthalten die nötigen Sachinformationen. Richtige Handlungen werden in einem **eigenen Vorgangsprotokoll für genau diesen Prozess** gespeichert.
3. Nach dem **Einführungsprozess** folgt die interaktive Zuordnung von Tätigkeiten in ein vorstrukturiertes BPMN. Auch durch Antippen nutzbar.
4. Den **anspruchsvollen Prozess** zunächst vollständig selbst spielen und anschließend **allein auf Papier als BPMN modellieren**; danach mit der Expertengruppe vergleichen. Eine optionale BPMN-Strukturhilfe erscheint erst nach zwei ausdrücklichen Bestätigungen. Diese Hilfe liefert keine fertige Musterlösung.
5. Den **Bonusprozess** freiwillig spielen. Er kann auch vor den anderen Fällen gestartet werden.

| Abteilung | Einführungsfall | Anspruchsvoller Fall | Bonusfall |
|---|---|---|---|
| Einkauf | Materialbedarf ermitteln | Lieferung sichern, Rückschleife und Mehrkostenfreigabe | Mengenrabatt gegen Kapitalbindung |
| Vertrieb | Kundenanfrage vollständig erfassen | Mengenänderung und alternative Kundenzusagen | Reklamation bearbeiten |
| Personal | Weiterbildungsanfrage bearbeiten | Bewerbungen und fehlende Unterlagen prüfen | Schichttausch koordinieren |
| Buchhaltung | Eingangsrechnung sachlich und rechnerisch prüfen | Kundenforderung, Teilzahlung und zwei Folgeverläufe | Skonto und Zahlungsfreigabe |
| Produktion & Qualität | Fertigungsauftrag vorbereiten | Parallele Material-/Maschinenprüfung und Nacharbeitsschleife | Fehlerhafte Charge nacharbeiten |

**Hinweis zum fachlichen Niveau:** Geschäftsfälle sind ausdrücklich fiktive Übungsbeispiele. Zahlen und Vereinbarungen gelten nur für den jeweils angegebenen Fall. Bei der Eingangsrechnung wird nur der Nettobetrag berechnet; Umsatzsteuerbuchungen sind dort nicht Lerngegenstand. Bei Forderungen wird eine Rechnung nur dann ausgeglichen, wenn die zugehörigen Bankeingänge tatsächlich belegt sind.

## Eigenständige Prozesse und Konten

Jeder der 15 Fälle hat einen unabhängigen Status (`play`, `map`, `paper`, `done`), Protokoll, Entscheidungen und Hilfezugriff. Alle Fälle können frei gestartet, unterbrochen, fortgesetzt und **einzeln zurückgesetzt** werden. Die globale Protokollübersicht ist nach Abteilung und Fall geordnet; einzelne Protokolle können kopiert werden.

Die Bibliothek hat ein optionales Gastprofil (nur lokaler Fortschritt) und selbstgewählte Lerngruppen-/Nickname-/Passwort-Konten (geräteübergreifender Fortschritt). XP, Coins, Avatar-Outfits und Abzeichen gehören zum Profil. Ältere V3-Einkaufs-/Vertriebsstände können bei Verwendung derselben Netlify-Site übernommen werden. Der Server bewahrt Fortschritte verschiedener Prozesse beim Synchronisieren unabhängig voneinander und beachtet einzelne Wiederholungsversuche.

## Bereitstellung über GitHub und Netlify

**Die ZIP erst entpacken und die Projektdateien in das Hauptverzeichnis eines GitHub-Repositories hochladen.** Nicht nur die ZIP-Datei selbst committen.

1. Das GitHub-Repository in Netlify importieren.
2. Build-Befehl: `npm run build`; Veröffentlichungsverzeichnis: `dist`; Functions: `netlify/functions`. Diese Einstellungen stehen bereits in `netlify.toml`.
3. In **Netlify → Site configuration → Environment variables** `TEACHER_ACCESS_CODE` als geheimen eigenen Code mit mindestens **12 Zeichen** festlegen. Danach erforderlichenfalls neu deployen.
4. Lehrkraftzugang: `https://IHRE-SEITE.netlify.app/teacher.html`.

Keine allgemeine `AUTH`-Variable, kein Supabase, kein SQL-Editor. Schülerkonten, Sessions und Spielstände werden mit **Netlify Functions** und **Netlify Blobs** gespeichert. Nur lokal oder bei statischem Hosting funktioniert der Gastmodus; Cloud-Login benötigt die Netlify-Functions-Umgebung.

### Lehrkraftansicht

Nicknames und Lerngruppen filtern, **15 einzelne Prozessstände** pro Person sehen, XP und Hilfeverwendung prüfen, einzelne Nutzerfortschritte oder sämtliche Spielstände zurücksetzen, Konten entfernen, Passwörter neu vergeben. Die Musterlösungen sind **nicht** in diesem öffentlichen Repository enthalten; das Lehrkraft-Diagrammpaket wird getrennt bereitgestellt.

### Steuerung und Geräte

Desktop: Maus, Pfeiltasten oder WASD. `E` oder Enter nahe einem Arbeitsplatz. Mobilgeräte: Touch-Steuerkreuz, Arbeitsplätze antippen, BPMN-Karte antippen und danach deren Zielposition antippen. Die Oberfläche ist responsiv für aktuelle Browser unter Windows, macOS, iOS/iPadOS und Android konzipiert. Ein echter Geräte-/Crossbrowser-Test nach Netlify-Deployment bleibt erforderlich.

## Tests

```bash
npm test
npm run build
```

Die Tests ersetzen `@netlify/blobs` ausschließlich während des Tests durch einen lokalen In-Memory-Store. In der produktiven Netlify-Umgebung wird das echte Blobs-Paket verwendet. Build-Ausgabe `dist/` und lokale `node_modules/` gehören **nicht** in die GitHub-ZIP.

Der automatische Testpfad deckt alle fünf Wissenschecks strukturell, alle 15 Fallinformationen, die neun neuen interaktiven Fälle, die Bestands-/Zahlungsberechnungen, die Prozessprotokolle, die beiden BPMN-Hilfebestätigungen, die Konto-/Lehrer-API und das Zusammenführen von Fortschritten mehrerer Geräte ab. Produktive Netlify-Dienste und Smartphone-Browser können dadurch nicht vollständig ersetzt werden.

## KI-Nachweis

Der gewünschte KI-Nachweis ist im Kursfooter hinterlegt, mit Datum 01.12.2026 und ChatGPT (OpenAI, GPT-6). Die fachliche/redaktionelle Prüfung und die Formulierung müssen vor dem Unterricht durch die kurserstellende Lehrkraft abschließend überprüft werden.
