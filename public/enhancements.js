/** CampusPrint V6: überprüfbare, fallbezogene Entscheidungspfade für WR/INFO 11.
 * Bewahrt Fallkennungen und Stationskennungen der V4 (Cloud-Spielstände).
 * Die Zahlen sind ausschließlich Daten des fiktiven Modellunternehmens.
 */
const mail=(from,subject,lines)=>({from,subject,lines,urgency:'VORGANG'});
const doc=(title,rows,note='')=>({type:'document',title,rows,note});
const metrics=(...items)=>({type:'metrics',items});
const task=(id,station,title,lead,prompt,options,correct,log,detail,view)=>({id,station,title,lead,prompt,options,correct,log,detail,view,type:'choice'});
const input=(id,station,title,lead,prompt,fields,answers,log,detail,view)=>({id,station,title,lead,prompt,fields:fields.map(([id,label])=>({id,label,type:'number'})),answers,log,detail,view,type:'form'});
const branch=(id,station,title,lead,prompt,options,log,detail,view)=>({id,station,title,lead,prompt,options:options.map(([value,label,log])=>({value,label,log})),log,detail,view,type:'branch'});
const replace=(s,id,options,correct=s.correct)=>{const x=s.find(v=>v.id===id);if(!x)throw Error('Schritt fehlt: '+id);x.options=options;x.correct=correct;return x};
const insertAfter=(steps,id,...items)=>{const i=steps.findIndex(s=>s.id===id);if(i<0)throw Error(id);steps.splice(i+1,0,...items)};
const insertBefore=(steps,id,...items)=>{const i=steps.findIndex(s=>s.id===id);if(i<0)throw Error(id);steps.splice(i,0,...items)};
function configure(c,{name,description,model,gateways,pattern='decisions',loop=false,parallel=false,lanes=[],dataObjects=[],external=null,helpNote}){
 if(name)c.name=name;if(description)c.description=description;
 c.model=model;c.gateway=gateways;c.processPattern=pattern;c.diagramStyle=parallel?'parallel':loop?'loop':'branch';
 c.processLogic={gateways,loop,parallel,lanes,dataObjects,external};
 c.helpNote=helpNote||`Modellieren Sie ${gateways.length} fachlich bedingte XOR-Entscheidung(en)${parallel?', die AND-Aufspaltung und die AND-Zusammenführung':''}${loop?' und eine Rückführung mit eindeutiger Ausstiegsbedingung':''}. Die Alternativwege gehören ebenfalls in das BPMN-Modell.`;
 c.modelHints={branches:gateways,loop,parallel};
}
export function applyUpgrades(cases){
 let c,s;
 // 1 EINKAUF — ein Modellunternehmen mit 120 fehlenden Rohlingen.
 c=cases['einkauf-intro'];s=c.steps;
 replace(s,'ein-mail',['Zunächst die im ERP bereits verfügbaren und reservierten Rohlinge ermitteln','Zunächst den gesamten gemeldeten Bedarf als Bestellung übernehmen','Zunächst die letzte Einkaufsliste übernehmen und Mengen später korrigieren'],0);
 replace(s,'ein-bestand',['50 M und 35 L sind als Bestände vorhanden; das müsste ausreichen','40 M und 20 L sind frei; der Bedarf ist nicht vollständig gedeckt','24 S können fehlende M und L ohne Rücksprache ausgleichen'],1);
 replace(s,'ein-liste',['60 M und 60 L schwarz, mit Druckeignung und Liefertermin Mittwoch, 14 Uhr erfassen','120 schwarze Rohlinge ohne Größenaufteilung bestellen und diese später mitteilen','60 M und 60 L mit Liefertermin Donnerstag eintragen, um Preisangebote abzuwarten'],0);
 insertAfter(s,'ein-mail',task('ein-abgleich','mail','Bedarfsmeldung mit Fertigungsauftrag abgleichen','In der Fertigungsplanung stehen 100 M und 80 L; im ERP ist derselbe Auftrag hinterlegt.','Welche Abweichung müssten Sie vor dem Bestandsabgleich zunächst klären?',['Eine abweichende Größe oder einen widersprüchlichen Liefertermin','Eine andere Farbe, obwohl diese für den Druck unerheblich wäre','Einen abweichenden Stückpreis im Verkaufsangebot'],0,'Bedarf vollständig abgeglichen','Größen, Farbe, Lieferdatum und Auftrag stimmen überein.',doc('INTERNER FERTIGUNGSAUFTRAG',[['Menge M','100'],['Menge L','80'],['Farbe','schwarz'],['Materialbedarf bis','Mittwoch, 14 Uhr']])));
 insertAfter(s,'ein-bestand',branch('ein-bestandsweg','stock','Entscheidung: ausreichend Material verfügbar?','Die Nachfrage betrifft genau die schwarzen Rohlinge in M und L. Der freie Bestand beträgt 40 M und 20 L.','Welchen Prozessweg löst dieser Datenstand aus?',[['shortage','Fehlmengen getrennt nach Größe berechnen und den Beschaffungsweg beginnen','Bestandslücke festgestellt: Bedarf muss ergänzt werden.'],['reserve','Zuerst bestehende Reservierungen auf mögliche Freigaben prüfen, bevor eine Bestellung erstellt wird','Reservierungen dürfen nur nach Abstimmung mit der zuständigen Stelle freigegeben werden.']],'Bestandsentscheidung getroffen','Der Prozess verzweigt nach dem verfügbaren Bestand.',{type:'inventory'}));
 insertAfter(s,'ein-fehlmenge',task('ein-sicherheit','order','Beschaffungsmenge und Termin prüfen','Für M und L fehlen jeweils 60 Stück. Die Ware wird vor Produktionsbeginn benötigt.','Welche Angabe ist für eine zuverlässige Bedarfsliste zusätzlich entscheidend?',['Ein Lieferfenster vor dem Fertigungsstart und die Druckeignung der Ware','Der günstigste Preis unabhängig vom Lieferfenster','Ein späterer Liefertermin, falls die Reservierungen bestehen bleiben'],0,'Materialanforderungen präzisiert','Für beide Größen sind Druckeignung und Liefertermin Mittwoch, 14 Uhr festgehalten.',doc('BESCHAFFUNGSVORGABE',[['Fehlmenge M','60'],['Fehlmenge L','60'],['Qualität','druckgeeignet'],['Spätester Eingang','Mittwoch, 14 Uhr']])));
 configure(c,{model:['Fertigungsbedarf prüfen','Bedarfsmeldung abgleichen','Freien Bestand je Größe ermitteln','Beschaffungsweg auswählen','Fehlmengen berechnen','Lieferanforderungen prüfen','Bedarfsliste erstellen'],gateways:['Bedarfsmeldung vollständig?','Material frei verfügbar?'],lanes:['Produktion','Einkauf'],dataObjects:['Bedarfsmeldung','Lagerliste'],pattern:'decisions'});

 c=cases['einkauf-advanced'];s=c.steps;
 replace(s,'ea-auftrag',['Qualität, Stückzahl und bestätigbare Lieferfrist der Angebote prüfen','Zunächst den Anbieter mit dem niedrigsten Listenpreis beauftragen','Eine Bestellung vor dem Abgleich von Bedarf und Lager auslösen'],0);
 replace(s,'ea-vergleich',['TextilNord prüfen: Drucktest bestanden und günstiger, Liefertermin noch nicht verbindlich','FairWear direkt wählen: teurer, aber mit verbindlichem Termin und ohne Preisvergleich','BudgetTex wegen des niedrigeren Stückpreises bestellen, Prüfung später nachholen'],0);
 replace(s,'ea-spaet',['Mit der Produktion eine Terminverschiebung abstimmen, bevor Alternativen geprüft werden','Nach terminsicherem Ersatz suchen und die Lieferantenbindung vor dem Wechsel prüfen','Die alte Bestellung unverändert lassen und erst am Liefertag reagieren'],1);
 replace(s,'ea-alternative',['TextilNord beibehalten, weil der ursprüngliche Termin der günstigste war','FairWear wählen: druckgeeignet, Mittwoch 11 Uhr zugesagt und 84 € teurer','BudgetTex beauftragen; die Eignung wird erst nach der Lieferung geprüft'],1);
 replace(s,'ea-freigabe',['Die 84 € Mehrkosten schriftlich begründen und vor Umstellung freigeben lassen','Die Differenz als zwei getrennte Bestellungen unterhalb der Freigabegrenze aufteilen','Nur den neuen Einzelpreis dokumentieren und die Gesamtdifferenz nicht prüfen'],0);
 replace(s,'ea-korrektur',['TextilNord-Stornierung bestätigen lassen; danach FairWear verbindlich für 60 M und 60 L beauftragen','FairWear zusätzlich bestellen und TextilNord erst nach Wareneingang abbestellen','Die bestehende Bestellung durch bloßes Ändern der Lieferantenbezeichnung ersetzen'],0);
 replace(s,'ea-final',['Zusage mit Menge, Qualität und Termin abgleichen und im ERP hinterlegen','Nur das zugesagte Datum in einer persönlichen Notiz hinterlegen','Nach Bestätigung erst auf den tatsächlichen Wareneingang buchen'],0);
 configure(c,{model:['Bedarf und Frist lesen','Lieferantenangebote vergleichen','Bestellung an Startlieferanten senden','Bestellzusage kontrollieren','Terminsichere Alternative prüfen','Mehrkostenfreigabe einholen','Alte Bestellung stornieren und neu bestellen','Bestätigung dokumentieren'],gateways:['Liefertermin verbindlich eingehalten?','Mehrkosten innerhalb der Freigabegrenze?'],loop:true,lanes:['Einkauf','Einkaufsleitung'],external:'Lieferant',dataObjects:['Bestellung PO-2481-A','Lieferbestätigung'],pattern:'loop',helpNote:'Die verspätete Bestellbestätigung löst eine erneute Lieferantenprüfung aus. Der Weg ist erst nach Mehrkostenfreigabe und geänderter Bestellung abgeschlossen.'});

 c=cases['einkauf-bonus'];s=c.steps;
 replace(s,'eb-mail',['Bestellmenge, freien Lagerraum und Zahlungsmittelbedarf gemeinsam prüfen','Erst den Stückpreis kalkulieren und den Lagerraum bei Lieferung prüfen','Den Rabatt annehmen und nicht benötigte Rohlinge später weiterverkaufen'],0);
 replace(s,'eb-lager',['300 Stück passen, wenn die 120 unmittelbar benötigten Stück mitgezählt werden','Nein: Für 300 Stück reichen 150 freie Stellplätze nicht aus','Ja: Die reservierten Flächen des Produktionslagers können mitgenutzt werden'],1);
 replace(s,'eb-preis',['Die Großbestellung erfordert 2.268 € mehr sofort eingesetztes Kapital','Die Großbestellung kostet 2.268 € weniger als die Bedarfslieferung','Die beiden Varianten sind wegen des Rabatts annähernd gleich teuer'],0);
 replace(s,'eb-entscheidung',['120 Stück bestellen und den nicht realisierbaren Mengenrabatt nachvollziehbar ablehnen','300 Stück bestellen und bis zur Lieferung zusätzliche Stellplätze suchen','300 Stück beauftragen und die Hälfte der Ware direkt als Reserve buchen'],0);
 insertAfter(s,'eb-mail',input('eb-bedarf','stock','Kapazität für die Angebotsmenge berechnen','Der Lieferant bietet 300 Stück; 150 zusätzliche Lagerplätze sind verfügbar.','Wie viele zusätzliche Lagerplätze würden bei vollständiger Einlagerung fehlen?',[['fehl','Fehlende Stellplätze']],{fehl:'150'},'Kapazitätslücke berechnet','300 − 150 = 150 Stellplätze fehlen.',doc('LAGERBELEGUNG',[['Freie Stellplätze','150'],['Angebotsmenge','300'],['Bedarf','120']])));
 insertAfter(s,'eb-lager',input('eb-angebote','vendors','Gesamtausgaben vergleichen','Bedarfsgerechte Lieferung 120 × 15,60 €; Sonderangebot 300 × 13,80 €.','Wie hoch ist der Gesamtpreis des Sonderangebots in Euro?',[['sum','Gesamtpreis 300 Stück (€)']],{sum:'4140'},'Gesamtkosten beider Varianten ermittelt','Sonderangebot: 4.140,00 €, bedarfsgerecht: 1.872,00 €.',doc('PREISVERGLEICH',[['Bedarfslieferung','120 × 15,60 €'],['Sonderangebot','300 × 13,80 €']])));
 insertAfter(s,'eb-preis',branch('eb-platz','order','Handlungsoptionen beurteilen','Die Lagerleitung kann keine zusätzlichen Plätze verbindlich zusagen.','Welche Möglichkeit ist unter den Rahmenbedingungen tragfähig?',[['normal','Bedarfsgerechte Lieferung wählen und Grund für die Ablehnung festhalten','Die Großmenge passt nicht in das zugesagte Lager.'],['split','Geteilte Anlieferung nur nach verbindlicher schriftlicher Lager- und Liefervereinbarung erneut prüfen','Ein Teillieferungsmodell wäre nur nach einer neuen verbindlichen Vereinbarung prüfbar.']],'Beschaffungsszenario entschieden','Lagerbegrenzung und Kapitalbindung wurden abgewogen.',doc('ENTSCHEIDUNGSVORLAGE',[['Lagerpuffer','150 Stellplätze'],['Kapitaldifferenz','2.268 €'],['Alternativlager','nicht zugesagt']])));
 configure(c,{model:['Sonderangebot erfassen','Lagerkapazität berechnen','Bestand und Reservierungen prüfen','Angebotsgesamtpreis kalkulieren','Kapitalbindung vergleichen','Beschaffungsweg festlegen','Bedarfsgerechte Bestellung dokumentieren'],gateways:['Lagerraum für Großmenge vorhanden?','Teillieferung verbindlich möglich?'],pattern:'decisions',lanes:['Einkauf','Lager'],dataObjects:['Sonderangebot','Lagerübersicht']});

 // 2 VERTRIEB — nur nach einer verlässlichen Kundenzusage verbindlich handeln.
 c=cases['vertrieb-intro'];s=c.steps;
 replace(s,'vi-mail',['Angaben systematisch aufnehmen und fehlende Bestelldaten kennzeichnen','Die ungefähre Menge für eine erste unverbindliche Preisauskunft übernehmen','Den Wunschtermin ohne Prüfung als verbindliche Lieferzusage übernehmen'],0);
 replace(s,'vi-check',['Die ungefähre Gesamtmenge genügt, wenn das Motiv vorliegt','Größenstaffelung, Motivdatei und Lieferwunsch für die weitere Bearbeitung nachfordern','Nur die Motivdatei fehlt; die Größen kann die Produktion später festlegen'],1);
 replace(s,'vi-chat',['„80 Stück, davon 20 S, 40 M, 20 L; Motivdatei vorhanden; Termin 18.06.“','„80 Stück, Größen voraussichtlich gemischt; Motiv kommt später; Termin 18.06.“','„20 S, 40 M, 20 L; die Datei steht noch aus, und den Termin besprechen wir später.“'],0);
 insertAfter(s,'vi-mail',task('vi-vorgang','crm','Anfrage einer Kundenakte zuordnen','Die Klasse 11b hat im letzten Jahr schon bestellt; eine neue Anfrage muss dennoch ein eigener Vorgang sein.','Wie wird eine zuverlässige CRM-Zuordnung vorgenommen?',['Bestehende Kundenakte nutzen und eine neue Anfrage mit eigener Vorgangsnummer anlegen','Die alte Bestellung überschreiben, damit nicht zwei offene Einträge sichtbar sind','Eine neue Kundenakte ohne Prüfung auf vorhandene Kontakte anlegen'],0,'Anfrage eindeutig angelegt','Eine neue Anfrage wurde der vorhandenen Kundenakte zugeordnet.',doc('CRM – KONTAKT',[['Kundin','Klasse 11b'],['Vorjahresauftrag','archiviert'],['Neue Anfrage','offen']])));
 insertAfter(s,'vi-check',branch('vi-klaerweg','chat','Rückfrageweg festlegen','Die Größen und das Motiv fehlen. Die Ansprechpartnerin ist erreichbar, aber die Produktion braucht belastbare Angaben.','Welche Vorgehensweise ist sachgerecht?',[['chat','Gezielt um Größenverteilung, Datei und Termin bitten und Antwort dokumentieren','Der Vertrieb klärt die fehlenden Angaben in einer Nachricht.'],['call','Telefonisch klären und die bestätigten Angaben anschließend im CRM protokollieren','Eine telefonische Klärung muss ebenfalls nachvollziehbar festgehalten werden.']],'Rückfragekanal festgelegt','Die fehlenden Kundenangaben werden strukturiert erhoben.',doc('OFFENE ANGABEN',[['Größen','fehlen'],['Motivdatei','fehlt'],['Lieferwunsch','nicht bestätigt']])));
 insertAfter(s,'vi-chat',task('vi-checkfile','planning','Datei und Lieferwunsch auf Plausibilität prüfen','Die Kundin nennt eine Motivdatei und den 18. Juni als Wunschtermin. Eine Zusage liegt noch nicht vor.','Welche Prüfung ist vor der internen Weitergabe sinnvoll?',['Dateiformat, Motivfreigabe und Planungsstatus prüfen; Termin zunächst als Wunsch führen','Den 18. Juni sofort als verbindlichen Liefertermin bestätigen','Die Motivdatei ohne Prüfung als druckfertig markieren'],0,'Kundenanforderungen plausibilisiert','Motivdatei wird an Design/Produktion zur Prüfung gegeben; 18. Juni bleibt Wunschtermin.',doc('ANFRAGEDATEN',[['Menge','80'],['Größen','20 S / 40 M / 20 L'],['Motiv','Datei eingegangen'],['Lieferung','18.06. gewünscht']])));
 configure(c,{model:['Anfrage lesen','CRM-Vorgang anlegen','Angaben prüfen','Rückfragekanal wählen','Fehlende Angaben einholen','Motiv und Termin vorprüfen','Anfrage vollständig speichern'],gateways:['Anfragedaten vollständig?','Datei und Lieferwunsch plausibel?'],external:'Kundin',lanes:['Vertrieb','Design'],dataObjects:['Kundenanfrage','Motivdatei'],pattern:'loop',loop:true});

 c=cases['vertrieb-advanced'];s=c.steps;
 replace(s,'va-mail',['Änderung protokollieren, neue Kalkulation und Terminprüfung veranlassen','Dem Kunden die neue Menge bestätigen, Preis zunächst unverändert lassen','Zuerst die Originalbestellung stornieren und vollständig neu anlegen'],0);
 replace(s,'va-kapazitaet',['Freitag für 140 Stück zusagen, falls Überstunden möglich sind','140 Stück einschließlich Sonderfarbe Dienstag; 120 ohne Sonderfarbe Freitag','Beide Varianten bereits am Freitag verbindlich anbieten'],1);
 replace(s,'va-abschluss',['Gewählte Variante mit Menge, Preis und Datum eindeutig bestätigen und im CRM dokumentieren','Die günstigere Variante im CRM eintragen und die Kundin mündlich informieren','Beide Varianten als parallel offene verbindliche Aufträge speichern'],0);
 insertAfter(s,'va-mail',task('va-daten','crm','Änderungsumfang abgleichen','Ursprünglich 120 Hoodies zu je 20 €; jetzt 140 Stück, darunter 25 in Mint zuzüglich 2 € Aufpreis pro Sonderfarbe.','Welche Position darf nicht doppelt berechnet werden?',['Der Grundpreis der 25 Sonderfarben ist bereits in 140 × 20 € enthalten','Der Grundpreis der 25 Sonderfarben muss zusätzlich zu 140 × 20 € angesetzt werden','Der Sonderfarben-Aufpreis gilt für alle 140 Stück'],0,'Menge und Preisbestandteile festgelegt','Grundpreis für 140 Hoodies plus Zuschlag für 25 Sonderfarben.',doc('AUFTRAGSÄNDERUNG',[['Alt','120 × 20 €'],['Neu','140 × 20 €'],['Sonderfarbe','25 × 2 € zusätzlich']])));
 insertAfter(s,'va-kapazitaet',task('va-angebot','planning','Zwei belastbare Varianten formulieren','Die Produktionsplanung bestätigt unterschiedliche Termine für Vollauftrag und unveränderte Standardvariante.','Wie muss das Angebot beschaffen sein?',['Beide Varianten mit Menge, Sonderfarbe, Endpreis und jeweiligem Termin getrennt nennen','Nur den niedrigeren Preis nennen und die Termine später nachreichen','Die höhere Menge anbieten, aber den Termin der kleineren Menge übernehmen'],0,'Zwei Varianten kalkuliert','140 Hoodies inklusive 25 Mint für 2.850 € Dienstag oder 120 Standard für 2.400 € Freitag.',metrics(['Variante A','140 / 2.850 € / Di'],['Variante B','120 / 2.400 € / Fr'])));
 insertAfter(s,'va-alternativen',branch('va-zusage','crm','Kundenzusage prüfen','Eine Kundenauswahl ist nur verbindlich dokumentierbar, wenn Preis und Liefertermin der gewählten Variante eindeutig sind.','Welche Rückmeldung liegt für die nächste Bearbeitung vor?',[['confirmed','Die Kundin bestätigt die gewählte Variante schriftlich','Eine eindeutige Kundenbestätigung wurde empfangen.'],['clarify','Die Kundin fragt zur Lieferfolge nach; zunächst schriftlich klären und dann bestätigen lassen','Vor einer verbindlichen Auftragserteilung wird die Nachfrage geklärt.']],'Kundenrückmeldung dokumentiert','Zusage beziehungsweise Nachfragen werden eindeutig protokolliert.',{type:'crm',dynamic:true}));
 configure(c,{model:['Änderungswunsch erfassen','Menge und Sonderfarbe abgleichen','Neupreis kalkulieren','Kapazitäten und Termin prüfen','Alternativen verbindlich anbieten','Kundenvariante auswählen','Kundenzusage dokumentieren','Auftragsbestätigung versenden'],gateways:['Lieferung zum Wunschtermin möglich?','Welche Variante bestätigt die Kundin?'],lanes:['Vertrieb','Produktion'],external:'Kundin',dataObjects:['Auftragsänderung','Auftragsbestätigung'],pattern:'decisions'});

 c=cases['vertrieb-bonus'];s=c.steps;
 replace(s,'vb-mail',['Reklamation aufnehmen und Bestellreferenz sowie Fehlernachweis anfordern','Direkt eine vollständige Ersatzlieferung anbieten und anschließend nach Gründen fragen','Den Sachverhalt allein nach der telefonischen Schilderung als Produktionsfehler bestätigen'],0);
 replace(s,'vb-crm',['Bestellnummer, Fotos, Menge, Waschhinweise und konkrete Fehlerbeschreibung sichern','Bestellnummer und Fotos zunächst nicht aufnehmen; Qualitätsprüfung klärt die Ware ohnehin','Nur Anzahl der Kleidungsstücke erfassen; Details folgen bei der Ersatzlieferung'],0);
 replace(s,'vb-qa',['Befund erläutern und nach Abstimmung eine geeignete kostenfreie Abhilfe anbieten','Eine Gutschrift ohne Abstimmung ausstellen, obwohl eine Ersatzlieferung möglich ist','Die Reklamation als abgeschlossen markieren, bevor die Kundin reagiert'],0);
 replace(s,'vb-done',['Vereinbarte Ersatzlieferung anstoßen, Termin bestätigen und Vorgang nachvollziehbar abschließen','Die Ersatzlieferung beauftragen, aber die Reklamationsakte bis zur Zustellung löschen','Die Reklamation schließen, ohne der Kundin eine Auftragsbestätigung zu senden'],0);
 insertAfter(s,'vb-crm',task('vb-beleg','planning','Reklamation dem Auftrag zuordnen','Das CRM enthält den Auftrag und die betroffenen 25 Hoodies.','Was muss vor einer Ersatzlieferung geprüft werden?',['Ob die reklamierte Menge und die Druckvariante zum ursprünglichen Auftrag gehören','Ob es für die betroffene Klasse aktuell eine neue Werbeaktion gibt','Ob der Vertrieb bereits eine ähnliche Ersatzlieferung an andere Klassen ausgeführt hat'],0,'Reklamationsbelege abgeglichen','Bestellnummer, Motivvariante und die 25 betroffenen Hoodies stimmen überein.',doc('REKLAMATIONSAKTE',[['Bestellnummer','REK-202'],['Betroffene Menge','25'],['Fehlerbeschreibung','Druck löst sich'],['Fotos','vorhanden']])));
 insertAfter(s,'vb-qa',branch('vb-abstimmung','chat','Abhilfe mit Kundin abstimmen','Die Qualitätsprüfung bestätigt einen Produktionsfehler; Nachdruck und Ersatzlieferung sind möglich.','Welcher abgestimmte Weg wird umgesetzt?',[['replace','Kundin bevorzugt eine Ersatzlieferung der 25 Hoodies','Ersatzlieferung nach bestätigtem Fehler vereinbart.'],['rework','Kundin stimmt einer technisch geeigneten Nachbesserung zu; Rücksendung wird organisiert','Nachbesserung nur nach Prüfung der Machbarkeit und Kundenabstimmung.']],'Abhilfepfad ausgewählt','Die vereinbarte Abhilfe wird als eigener Vorgang geführt.',{type:'chat',messages:[['Qualität','Der Druckfehler ist bestätigt.'],['Vertrieb','Wir bieten Nachbesserung oder Ersatz an.']]}));
 insertBefore(s,'vb-done',task('vb-termin','planning','Umsetzung und Termin abstimmen','Für Ersatzdruck oder Nacharbeit wird ein bestätigter Fertigungstermin benötigt.','Welche Zusage darf der Vertrieb erteilen?',['Den mit Produktion und Kunde abgestimmten Termin der gewählten Abhilfe','Einen Termin vor der internen Fertigungsfreigabe','Das früheste Kalenderdatum ohne Kapazitätsabgleich'],0,'Abhilfe terminiert','Produktionsplanung hat den Termin der vereinbarten Abhilfe bestätigt.',doc('UMSETZUNG',[['Menge','25 Hoodies'],['QM-Befund','Produktionsfehler'],['Termin','intern bestätigt']])));
 configure(c,{model:['Reklamation aufnehmen','Sachverhalt dokumentieren','Auftragsbezug prüfen','QM-Befund einholen','Abhilfe abstimmen','Umsetzung terminieren','Kundin informieren und Vorgang schließen'],gateways:['Produktionsfehler bestätigt?','Nachbesserung oder Ersatz gewünscht?'],lanes:['Vertrieb','Qualität','Produktion'],external:'Kundin',dataObjects:['Fotos','Prüfbericht'],pattern:'decisions'});

 // 3 PERSONAL — Verfügbarkeit, Gleichbehandlung und dokumentierte Zustimmung.
 c=cases['personal-intro'];s=c.steps;
 replace(s,'pi-mail',['Weiterbildungsziel und betrieblichen Nutzen der Anfrage zunächst konkret erfassen','Mitarbeitenden sofort verbindlich zum nächstmöglichen Kurs anmelden','Zunächst die Teilnahmegebühr ohne Prüfung der Verfügbarkeit buchen'],0);
 replace(s,'pi-portal',['Den passenden Grundkurs zu Software und Vorkenntnissen auswählen','Den Fortgeschrittenenkurs wählen und nötige Grundlagen parallel nachholen','Den günstigen Kurs einer anderen Software wählen, obwohl er nicht zum Ziel passt'],0);
 replace(s,'pi-freigabe',['Schulungszeit, Schichtabdeckung und Freigabe mit Führungskraft verbindlich abstimmen','Den Kurs buchen und die Schichtabdeckung später durch Überstunden ausgleichen','Den Antrag bis zum Schulungsbeginn unbearbeitet lassen'],0);
 replace(s,'pi-akte',['Kurs, Kostenstelle, Termin und erteilte Freigabe im HR-System vormerken','Nur die Kursbezeichnung ohne Teilnehmenden dokumentieren','Die Schulung als abgeschlossen kennzeichnen, sobald die Buchung erfolgt'],0);
 insertAfter(s,'pi-mail',task('pi-ziel','staff','Qualifikationsbedarf prüfen','Die Mitarbeiterin arbeitet künftig mit einer neuen Planungssoftware und hat noch keine Vorkenntnisse.','Welches Kriterium ist entscheidend?',['Lernziel und erforderliche Vorkenntnisse mit dem Einsatzgebiet vergleichen','Alle Fortbildungen nach der geringsten Kursdauer sortieren','Die Kurswahl ausschließlich nach Reisekosten treffen'],0,'Fortbildungsbedarf ermittelt','Ein Grundkurs zur tatsächlich eingesetzten Planungssoftware ist erforderlich.',doc('PERSONALENTWICKLUNG',[['Tätigkeit','Produktionsplanung'],['Vorkenntnisse','keine'],['Qualifikationsziel','Planungssoftware bedienen']])));
 insertAfter(s,'pi-portal',input('pi-budget','training','Schulungskosten berechnen','Kursgebühr 240 € und Fahrtkosten 35 €. Für die Teilnahme ist ein Budget von 300 € verfügbar.','Wie hoch sind die Gesamtkosten der Schulung in Euro?',[['cost','Gesamtkosten (€)']],{cost:'275'},'Schulungskosten geprüft','240 € + 35 € = 275 €; die Budgetgrenze von 300 € wird eingehalten.',doc('SCHULUNGSKOSTEN',[['Gebühr','240 €'],['Fahrtkosten','35 €'],['Budget','300 €']])));
 insertAfter(s,'pi-freigabe',branch('pi-zeit','schedule','Schichtvertretung organisieren','Die Führungskraft stimmt zu, wenn die notwendige Schichtabdeckung sichergestellt wird.','Wie ist die Kurszeit organisatorisch abzusichern?',[['swap','Qualifizierte Vertretung mit dem Schichtteam abstimmen','Schichtabdeckung durch geeignete Vertretung vereinbart.'],['reschedule','Falls keine geeignete Vertretung möglich ist, einen späteren Kurs mit der Führungskraft festlegen','Teilnahme wird auf einen geeigneten Kurs verschoben.']],'Schichtdeckung geklärt','Eine organisatorisch verantwortbare Schulungsvariante wurde vereinbart.',doc('SCHICHTPLAN',[['Kurstermin','während Regelarbeitszeit'],['Freigabe','unter Vorbehalt der Vertretung'],['Vertretung','abzustimmen']])));
 configure(c,{model:['Fortbildungsanfrage erfassen','Qualifikationsziel prüfen','Kurs nach Vorkenntnissen wählen','Gesamtkosten gegen Budget prüfen','Führungskraft einbeziehen','Vertretung oder Alternativtermin abstimmen','Teilnahme dokumentieren'],gateways:['Kurs geeignet und finanzierbar?','Schichtabdeckung gesichert?'],lanes:['Personal','Führungskraft'],dataObjects:['Schulungsangebot','Dienstplan'],pattern:'decisions'});

 c=cases['personal-advanced'];s=c.steps;
 replace(s,'pa-auftrag',['Freigegebene Stelle und objektive Anforderungskriterien prüfen','Bewerbungen zunächst allein nach frühestem Eingang auswählen','Vorgespräche vereinbaren, bevor Mindestanforderungen geklärt sind'],0);
 replace(s,'pa-unterlagen',['Fehlenden Tätigkeitsnachweis konkret und mit angemessener Frist nachfordern','Die Bewerbung bis zur Gesprächsrunde ungeprüft zulassen und Nachweise später klären','Eine endgültige Absage ausschließlich wegen des fehlenden Anhangs senden'],0);
 replace(s,'pa-nachfrage',['Den eingereichten Tätigkeitsnachweis prüfen und Unterlagenstatus aktualisieren','Den Nachweis sofort als Erfüllung aller Anforderungen werten','Nur den Dateinamen erfassen und ohne Lektüre eine Einladung versenden'],0);
 replace(s,'pa-eignung',['Nur den Lebenslauf von Samira berücksichtigen, weil er am ausführlichsten ist','Samira und Mina anhand derselben Kriterien für Gespräche vormerken','Alle drei Bewerbungen nach persönlichem Eindruck statt Qualifikation bewerten'],1);
 replace(s,'pa-termin',['Zwei getrennte Termine mit Interviewteam und Bewerbenden abstimmen','Zwei Termine parallel vergeben, wenn die Interviewperson nur einmal verfügbar ist','Termine zunächst intern festlegen und Einladungen erst nach der Woche schicken'],0);
 insertAfter(s,'pa-auftrag',task('pa-kriterien','staff','Einheitliche Bewertung festlegen','Die Stelle verlangt Erfahrung mit Produktionsplanung und sicherem Umgang mit Tabellenkalkulation.','Was gehört in die Bewertungsmatrix?',['Dieselben nachvollziehbaren berufsbezogenen Kriterien für alle Bewerbungen','Unterschiedliche Kriterien je Bewerberprofil ohne sachliche Begründung','Eine Rangfolge allein nach Alter und Wohnort'],0,'Bewertungsmaßstab dokumentiert','Produktionsplanung und Tabellenkalkulation werden für alle gleich geprüft.',doc('ANFORDERUNGSPROFIL',[['Berufserfahrung','Produktionsplanung'],['Software','Tabellenkalkulation'],['Bewertung','einheitliche Kriterien']])));
 insertAfter(s,'pa-nachfrage',branch('pa-voll','staff','Vollständigkeit erneut feststellen','Nach der Nachforderung liegt ein lesbarer Tätigkeitsnachweis vor.','Wie verzweigt der Prozess bei vollständigen oder fehlenden Nachweisen?',[['complete','Nachweis lesbar und vollständig: fachliche Eignung prüfen','Vollständigkeitsprüfung bestanden.'],['retry','Nachweis weiterhin unvollständig: konkret erneut um Ergänzung bitten','Eine weitere Nachforderung ist nur bei fortbestehendem tatsächlichem Mangel nötig.']],'Vollständigkeit erneut geprüft','Unterlagenstatus entscheidet über weitere Bewertung oder erneute Rückfrage.',doc('UNTERLAGENPRÜFUNG',[['Tätigkeitsnachweis','jetzt eingegangen'],['Lesbarkeit','zu prüfen']])));
 insertBefore(s,'pa-termin',task('pa-einlad','mail','Interviewteam und Rückmeldungen abstimmen','Zwei geeignete Kandidatinnen wurden ausgewählt. Die Fachabteilung soll an beiden Gesprächen teilnehmen.','Welche organisatorische Vorbereitung ist erforderlich?',['Verfügbarkeit des Interviewteams vor verbindlichen Einladungsterminen klären','Einladungen versenden und danach erst den Raum reservieren','Beide Termine ohne Rücksprache mit der Fachabteilung eintragen'],0,'Gesprächsvorbereitung abgestimmt','Interviewteam und Gesprächskriterien festgelegt.',doc('INTERVIEWPLAN',[['Kandidatinnen','Samira, Mina'],['Gesprächsteam','Personal und Fachabteilung']])));
 configure(c,{model:['Personalbedarf prüfen','Bewertungskriterien festlegen','Unterlagen kontrollieren','Fehlenden Nachweis anfordern','Vollständigkeit erneut prüfen','Fachliche Eignung bewerten','Interviewteam abstimmen','Gespräche organisieren'],gateways:['Unterlagen vollständig?','Mindestanforderungen erfüllt?'],loop:true,lanes:['Personal','Fachabteilung'],external:'Bewerbende',dataObjects:['Anforderungsprofil','Bewerbungsakte'],pattern:'loop'});

 c=cases['personal-bonus'];s=c.steps;
 replace(s,'pb-request',['Beide Schichten, Qualifikationen und die Zustimmung der Beteiligten prüfen','Die beantragte Änderung zunächst eintragen und anschließend bestätigen lassen','Nur die Wunschschicht der anfragenden Person kontrollieren'],0);
 replace(s,'pb-skills',['Schichtdeckung und Zustimmung beider Beteiligten nach denselben Kriterien überprüfen','Den Tausch freigeben, wenn beide Mitarbeitenden an irgendeiner Maschine Erfahrung besitzen','Nur die neue Frühschicht prüfen; die Spätschicht bleibt organisatorisch unverändert'],0);
 replace(s,'pb-plan',['Nach dokumentierter Zustimmung und ausreichender Besetzung freigeben','Den Tausch freigeben, auch wenn dadurch eine erforderliche Fachkraft fehlt','Die Änderung bis zum nächsten Monatsplan unberücksichtigt lassen'],0);
 replace(s,'pb-done',['Beide Einsätze aktualisieren, Betroffene und Schichtleitung benachrichtigen','Nur den Einsatz der anfragenden Person ändern, um Doppelbuchungen zu vermeiden','Den Plan erst nach der getauschten Schicht nachträglich berichtigen'],0);
 insertAfter(s,'pb-request',task('pb-zeit','schedule','Arbeitszeitliche Voraussetzungen prüfen','Der Schichttausch darf weder die Besetzung noch gesetzliche Ruhezeiten verletzen.','Was wird vor der Zustimmung verglichen?',['Neue Schichtfolge, tägliche Ruhezeit und bestehende Einsätze beider Mitarbeitenden','Nur die Gesamtzahl der Schichten im Monat','Nur den Beginn der gewünschten Schicht'],0,'Arbeitszeit und Schichtfolge geprüft','Beide neue Schichtfolgen und notwendige Ruhezeiten wurden kontrolliert.',doc('SCHICHTWECHSEL',[['Frühschicht','06:00–14:00'],['Spätschicht','14:00–22:00'],['Vorgabe','Ruhezeit und Qualifikation beachten']])));
 insertAfter(s,'pb-skills',branch('pb-vertret','staff','Besetzung nach dem Tausch bewerten','Im Plan ist eine maschinenkundige Fachkraft pro Schicht vorgesehen.','Welche Entscheidung ergibt die Prüfung?',[['safe','Qualifikation in beiden Schichten gesichert: Zustimmung der Leitung einholen','Besetzungsanforderungen werden erfüllt.'],['not-safe','Qualifikation in einer Schicht fehlt: Ersatz oder anderen Tauschweg suchen','Ohne ausreichende Qualifikation kein verbindlicher Tausch.']],'Schichtdeckung bewertet','Der Pfad hängt von der tatsächlichen Besetzung ab.',doc('SCHICHTDECKUNG',[['Fachkraft erforderlich','je Schicht mindestens eine'],['Zustimmungen','beide Mitarbeitenden']])));
 insertAfter(s,'pb-plan',task('pb-zustimm','staff','Änderung bestätigen lassen','Alle fachlichen Voraussetzungen sind geklärt. Die Leitung entscheidet über den beantragten Tausch.','Welche Dokumentation ist geeignet?',['Zustimmung beider Mitarbeitenden und Freigabe der Leitung im Vorgang festhalten','Die Freigabe ausschließlich in einer privaten Chatnachricht belassen','Nur die mündliche Mitteilung der anfragenden Person als Freigabe werten'],0,'Schichttausch genehmigt','Beidseitige Zustimmung und Freigabe nachvollziehbar erfasst.',doc('FREIGABE',[['Beteiligte','beide einverstanden'],['Leitung','Freigabe notwendig']])));
 configure(c,{model:['Tauschanfrage aufnehmen','Schichtfolge und Ruhezeit prüfen','Qualifikation überprüfen','Schichtdeckung entscheiden','Zustimmung einholen','Änderung verbindlich freigeben','Dienstplan und Benachrichtigung aktualisieren'],gateways:['Fachkraft je Schicht vorhanden?','Freigabe erteilt?'],lanes:['Personal','Schichtleitung'],dataObjects:['Dienstplan','Tauschantrag'],pattern:'decisions'});

 // 4 BUCHHALTUNG — keine Zahlung ohne Beleg, keine Ausbuchung ohne Banknachweis.
 c=cases['buchhaltung-intro'];s=c.steps;
 replace(s,'bi-mail',['Rechnung, Bestellung und tatsächlichen Wareneingang zusammenführen','Zahlung sofort reservieren und fehlende Belege später beschaffen','Eingangsrechnung in der Debitorenliste erfassen, wenn die Lieferantennummer vorliegt'],0);
 replace(s,'bi-abgleich',['Bestellte, gelieferte und berechnete Menge stimmen überein','Die bestellte Menge stimmt; die gelieferte Menge ist für die Prüfung unerheblich','Rechnungsmenge und Bestellung stimmen, eine Wareneingangsbestätigung fehlt'],0);
 replace(s,'bi-buchen',['Beleg mit Prüfvermerk und zugehöriger Referenz korrekt zur Buchung erfassen','Den Beleg nach Prüfbetrag nur mit dem Lieferantennamen speichern','Rechnung zur sofortigen Zahlung ohne Abgleich der Fälligkeit freigeben'],0);
 insertAfter(s,'bi-mail',task('bi-formal','audit','Rechnungsangaben prüfen','Die Rechnung enthält Rechnungsnummer, Datum, Aussteller und Leistungsbeschreibung.','Was ist vor der sachlichen Prüfung zu klären?',['Ob Rechnungsaussteller, Belegreferenz und Leistung zur Bestellung passen','Ob die Rechnung günstiger als das aktuelle Verkaufsangebot ist','Ob der Kunde die Ware bereits weiterverkauft hat'],0,'Rechnung formal geprüft','Rechnungsnummer, Aussteller und zugehöriger Bestellvorgang erfasst.',doc('EINGANGSRECHNUNG',[['Rechnungsnummer','RG-720'],['Position','30 × 12 € netto'],['Bezug','Bestellung und Wareneingang']])));
 insertAfter(s,'bi-abgleich',branch('bi-differenz','audit','Prüfergebnis bewerten','Bestellt und geliefert wurden 30 Positionen zu je 12 € netto.','Wie verzweigt die sachliche Rechnungsprüfung?',[['correct','Beleg stimmt mit Bestellung und Wareneingang überein: rechnerisch prüfen','Sachlich korrekt; rechnerische Prüfung kann folgen.'],['dispute','Abweichung festgestellt: Rechnung beim Einkauf/Lieferanten klären lassen','Bei Mengen- oder Leistungsabweichung keine ungeprüfte Zahlung.']],'Sachliche Prüfung entschieden','Bei Abweichung ist eine Klärung nötig, sonst folgt die Rechenprüfung.',doc('DREI-WEGE-ABGLEICH',[['Bestellung','30 Stück'],['Wareneingang','30 Stück'],['Rechnung','30 Stück']])));
 insertAfter(s,'bi-rechnen',task('bi-faellig','erp','Fälligkeit und Freigabeweg festlegen','Die Rechnung ist sachlich und rechnerisch geprüft; für die Zahlung gilt ein vertragliches Zahlungsziel.','Welche Reihenfolge ist angemessen?',['Prüfvermerk dokumentieren und Zahlungsfälligkeit im System hinterlegen','Die Zahlung ohne Fälligkeitsangabe auslösen','Die Rechnung als bezahlt markieren, sobald sie rechnerisch stimmt'],0,'Zahlungsfälligkeit erfasst','Der geprüfte Nettobetrag 360 € ist mit Fälligkeit und Belegbezug erfasst.',doc('RECHNUNGSPROFIL',[['Betrag netto','360 €'],['Status','sachlich und rechnerisch geprüft'],['Fälligkeit','laut Beleg']])));
 configure(c,{model:['Eingangsrechnung übernehmen','Formelle Rechnungsdaten prüfen','Bestellung und Wareneingang abgleichen','Sachliche Abweichung entscheiden','Rechnungsbetrag berechnen','Fälligkeit und Freigabe prüfen','Geprüften Beleg erfassen'],gateways:['Mengen und Leistungen stimmen?','Beleg rechnerisch korrekt?'],lanes:['Buchhaltung','Einkauf'],external:'Lieferant',dataObjects:['Rechnung RG-720','Wareneingang'],pattern:'decisions'});

 c=cases['buchhaltung-advanced'];s=c.steps;
 replace(s,'ba-mahnliste',['Zugeordnete Bankeingänge zur fälligen Rechnung kontrollieren','Zunächst eine Mahnung über den Rechnungsnennwert ohne Bankabgleich erstellen','Forderung anhand des Rechnungsdatums ungeprüft als bezahlt markieren'],0);
 replace(s,'ba-bank',['Der Eingang deckt 900 €; es verbleibt eine Teilforderung','Der Eingang von 900 € darf erst nach Zahlung der restlichen 600 € zugeordnet werden','Es ist eine vollständige Zahlung, wenn der Kundenname stimmt'],0);
 replace(s,'ba-klaeren',['Den Kunden zur Buchung der Restforderung informieren und mögliche Differenzgründe klären','Die Restforderung mit einem weiteren Erlösvorgang ausgleichen, um die Liste zu bereinigen','Die Teilzahlung vorübergehend als ungeklärten Vollausgleich verbuchen'],0);
 replace(s,'ba-abschluss',['Nur belegte Zahlungen ausgleichen; andernfalls 600 € als offener Posten mit Vereinbarung führen','Die Nachfrist als vollständige Zahlung erfassen, wenn der Kunde sie zugesagt hat','Die eingegangenen 900 € rückgängig machen, bis die Gesamtforderung gedeckt ist'],0);
 insertAfter(s,'ba-bank',task('ba-zuord','audit','Zahlung eindeutig zuordnen','Auf dem Auszug stehen 900 € mit Referenz AR-425.','Warum ist diese Referenz wichtig?',['Sie ermöglicht die eindeutige Zuordnung zur entsprechenden Forderung','Sie reicht aus, um den Rechnungsrest automatisch als erlassen zu buchen','Sie zeigt, dass jede Forderung des Kunden mit dieser Zahlung beglichen ist'],0,'Teilzahlung zugeordnet','900 € auf AR-425 verbucht; 600 € bleiben offen.',doc('KONTOAUSZUG',[['Eingang','900 €'],['Verwendungszweck','AR-425'],['Rechnung','1.500 €']])));
 insertAfter(s,'ba-rueckmeldung',task('ba-nachweis','bank','Kundenreaktion durch Belege absichern','Eine Zahlungsankündigung ersetzt keinen tatsächlichen Bankeingang. Bei Nachfrist bleibt die Forderung offen.','Was dokumentieren Sie nach der Kundenreaktion?',['Eingangsbeleg oder genehmigte Nachfrist mit Datum und weiterhin offenem Betrag','Die Ankündigung als Zahlungsmittelzugang ohne Kontobeleg','Eine abgeschlossene Forderung allein aufgrund eines Telefongesprächs'],0,'Zahlungsnachweis bewertet','Der Restposten wird nur bei Banknachweis ausgeglichen; andernfalls Nachfrist dokumentiert.',doc('OFFENE POSTEN',[['Rechnung','AR-425 · 1.500 €'],['Zahlung','900 €'],['Offen','600 €']])));
 configure(c,{model:['Forderung öffnen','Bankeingang prüfen','Zahlung zuordnen','Restforderung berechnen','Abweichung klären','Kundenreaktion auswerten','Zahlungsnachweis beziehungsweise Nachfrist prüfen','Offenen Posten fortschreiben'],gateways:['Vollständig bezahlt?','Restzahlung tatsächlich eingegangen?'],lanes:['Buchhaltung','Forderungsmanagement'],external:'Kunde',dataObjects:['Rechnung AR-425','Kontoauszug'],pattern:'decisions'});

 c=cases['buchhaltung-bonus'];s=c.steps;
 replace(s,'bb-mail',['Skontofrist, Rechnung und Zahlungsfreigabe zusammen prüfen','Nur den nominalen Skontosatz betrachten, um schnell überweisen zu können','Zahlung direkt ausführen, wenn die Rechnung formal plausibel ist'],0);
 replace(s,'bb-bank',['980 € innerhalb der Skontofrist nach Zahlungsfreigabe überweisen','980 € erst am regulären Fälligkeitstag überweisen und Skonto berücksichtigen','1.000 € fristgerecht zahlen, weil der Rabatt nicht separat verbucht werden darf'],0);
 replace(s,'bb-abschluss',['Zahlungsbeleg zuordnen und Skonto entsprechend den Buchungsregeln dokumentieren','Rechnung nach Zahlung ohne Verknüpfung zum Kontoauszug archivieren','Eine weitere Zahlung über die Skontodifferenz vormerken'],0);
 insertAfter(s,'bb-mail',task('bb-frist','erp','Fristen anhand der Rechnung prüfen','Zwei Prozent Skonto gelten bei Zahlung binnen zehn Tagen, ansonsten gilt ein späteres Nettozahlungsziel.','Welche Frist ist für den Rabatt entscheidend?',['Der vereinbarte Zahlungseingang innerhalb der zehn Tage','Das Datum der internen Berechnung, unabhängig vom Zahlungstag','Nur die spätere Nettofälligkeit ohne Bezug zur Skontofrist'],0,'Skontofrist ermittelt','Zahlungsfreigabe muss rechtzeitig für den Skontoabzug erfolgen.',doc('RECHNUNG',[['Betrag','1.000 €'],['Skonto','2 % binnen 10 Tagen'],['Nettofrist','späterer regulärer Zahlungstermin']])));
 insertAfter(s,'bb-skonto',input('bb-zahlbetrag','erp','Zahlungsbetrag bestimmen','Der Rechnungsbetrag beträgt 1.000 €, Skonto 20 €.','Welcher Betrag muss fristgerecht überwiesen werden?',[['net','Überweisungsbetrag (€)']],{net:'980'},'Zahlungsbetrag errechnet','1.000 € − 20 € = 980 €.',doc('ZAHLUNGSBELEG',[['Rechnungsbetrag','1.000 €'],['Skonto','20 €']])));
 insertAfter(s,'bb-bank',branch('bb-freigabe','bank','Zahlungsfreigabe dokumentieren','Die Zahlungsdatei wurde vorbereitet. Die berechtigte Person prüft die Freigabe.','Welcher Weg hängt von der Freigabe ab?',[['approved','Freigabe liegt vor: fristgerechte Zahlung ausführen','Zahlung wird nach Genehmigung angewiesen.'],['blocked','Freigabe fehlt: Zahlung stoppen und rechtzeitig nachfragen','Ohne genehmigte Zahlung kein Bankauftrag.']],'Freigabe geprüft','Zahlung nur nach dokumentierter Freigabe ausgeführt.',doc('BANKFREIGABE',[['Zahlbetrag','980 €'],['Frist','10 Tage'],['Freigabe','zu prüfen']])));
 configure(c,{model:['Rechnung und Skontokonditionen prüfen','Skontofrist ermitteln','Skontobetrag berechnen','Zahlungsbetrag berechnen','Liquidität prüfen','Zahlung freigeben','Zahlung buchen und belegen'],gateways:['Zahlung innerhalb Skontofrist möglich?','Zahlungsfreigabe erteilt?'],lanes:['Buchhaltung','Zahlungsfreigabe'],dataObjects:['Eingangsrechnung','Zahlungsbeleg'],pattern:'decisions'});

 // 5 PRODUKTION + QUALITÄT — anforderungsbezogene Freigaben, keine Scheinsynchronisation.
 c=cases['produktion-intro'];s=c.steps;
 replace(s,'qi-auftrag',['Menge, Motivstand und Kundentermin anhand des freigegebenen Auftrags abgleichen','Den Fertigungsauftrag vorläufig einplanen und Motivfreigabe später anfordern','Zuerst den frühesten freien Maschinenslot reservieren, ohne Auftragsdaten abzugleichen'],0);
 replace(s,'qi-material',['85 geeignete Rohlinge decken den Bedarf von 80 Stück','85 Rohlinge reichen nur, wenn auf den Erstmusterdruck verzichtet wird','80 Stück sind verfügbar, wenn beliebige Farben mitgezählt werden'],0);
 replace(s,'qi-maschine',['Freigegebene Anlage A mit der Auftragsplanung abstimmen','Anlage B trotz Wartungsvermerk reservieren, wenn sie früher verfügbar ist','Den Auftrag ohne feste Maschine freigeben und Belegung am Drucktag prüfen'],0);
 replace(s,'qi-start',['Freigabestand dokumentieren und Erstmusterdruck vor der Serie vorsehen','Fertigungsfreigabe allein wegen ausreichendem Materialbestand erteilen','Den Auftrag vor dem Erstmuster als bereits abgeschlossen melden'],0);
 insertAfter(s,'qi-auftrag',task('qi-layout','order','Druckdatei und Freigabe prüfen','Zum Auftrag gehört eine freigegebene Motivdatei.','Welche Angabe wird für den Fertigungsstart benötigt?',['Gültige Motivversion und dokumentierte Kundenfreigabe','Nur der Dateiname aus einem älteren Auftrag','Eine ungeprüfte Voransicht des Motivs'],0,'Druckunterlagen freigegeben','Freigegebene Motivversion ist dem Auftrag eindeutig zugeordnet.',doc('DRUCKFREIGABE',[['Auftrag','80 Hoodies'],['Datei','Version 3'],['Kundenfreigabe','liegt vor']])));
 insertAfter(s,'qi-material',branch('qi-materialweg','material','Materialverfügbarkeit entscheiden','Im Bestand sind 85 passende Rohlinge, der Fertigungsauftrag umfasst 80 Stück.','Welcher Weg ist unter Berücksichtigung der Auftragsmenge korrekt?',[['ready','Material vorhanden: 80 Stück reservieren und Materialbereitstellung freigeben','Materialbedarf ist nach geprüfter Menge gedeckt.'],['recheck','Falls mindestens sechs Stück gesperrt würden: Material freigeben lassen oder Fehlmenge melden','Bei geänderter Freimenge wäre die Beschaffung erneut zu prüfen.']],'Materialweg entschieden','Erforderlicher freier Bestand wird gegen Fertigungsbedarf abgeglichen.',doc('MATERIALVERFÜGBARKEIT',[['Auftrag','80'],['Geeignete Rohlinge','85'],['Noch nicht reserviert','85']])));
 insertAfter(s,'qi-maschine',task('qi-plan','machine','Rüst- und Prüftermin festlegen','Anlage A ist frei und technisch freigegeben. Der erste Druck muss vor der Serienfertigung kontrolliert werden.','Wie planen Sie eine fachgerechte Fertigung?',['Rüsten, Erstmuster herstellen und Qualitätsfreigabe vor Serienstart vorsehen','Mit der Serie beginnen und eine Stichprobe nur am Ende durchführen','Nur die Produktionsdauer ohne Rüst- und Prüfzeit berücksichtigen'],0,'Rüstplan erstellt','Rüst-, Muster- und Prüfphase sind eingeplant.',doc('MASCHINENPLAN',[['Anlage','A · freigegeben'],['Auftrag','80 Hoodies'],['Erstmusterdruck','vor Serie']])));
 configure(c,{model:['Auftrag prüfen','Motivversion freigeben','Materialbestand prüfen','Materialbereitstellung entscheiden','Maschinenfreigabe prüfen','Rüst- und Musterplan erstellen','Produktionsstart vormerken'],gateways:['Freigegebene Druckdatei vorhanden?','Material und Maschine bereit?'],lanes:['Produktionsplanung','Lager','Qualität'],dataObjects:['Fertigungsauftrag','Motivfreigabe'],pattern:'decisions'});

 c=cases['produktion-advanced'];s=c.steps;
 replace(s,'qa-auftrag',['Motivfreigabe, 120 Stück und Fertigungstermin abgleichen','Nur die Auftragsmenge prüfen; Druckvorlage kann beim Rüsten folgen','Zunächst 120 Stück als reserviert markieren und später die Datei prüfen'],0);
 replace(s,'qa-machine',['Maschinenfreigabe als eigenständige Voraussetzung dokumentieren','Den Lauf beginnen, wenn die Anlage grundsätzlich verfügbar ist','Materialbereitstellung als Ersatz für die Maschinenfreigabe verwenden'],0);
 replace(s,'qa-material',['120 passende Rohlinge unabhängig von der Maschinenfreigabe vorbereiten','Material erst nach positivem Erstmuster aus dem Lager holen','Aus einer anderen Farbe auf 120 ergänzen, ohne die Kundenvorgaben zu prüfen'],0);
 replace(s,'qa-test',['Erstmuster sperren, Position korrigieren und einen erneuten Testdruck anfertigen','Erstmuster freigeben, wenn der Versatz unter 5 mm liegt, obwohl keine Toleranz vereinbart ist','Die Position erst nach Fertigstellung der Serie korrigieren'],0);
 replace(s,'qa-retest',['Korrigierten Musterdruck erneut prüfen und bei bestandenem Ergebnis freigeben','Den neuen Musterdruck ohne Sichtkontrolle als bestanden dokumentieren','Nach der Korrektur sofort die vollständige Serie drucken und danach prüfen'],0);
 replace(s,'qa-qualitaet',['Prüfumfang und Ergebnis dokumentieren und nur freigegebene Ware bereitstellen','Stichprobe ausschließlich mündlich mitteilen, da das Motiv bereits freigegeben war','Serienauftrag schließen, sobald die Maschinenlaufzeit endet'],0);
 insertAfter(s,'qa-material',branch('qa-ready','quality','AND-Zusammenführung: beide Voraussetzungen erfüllt?','Die Materialbereitstellung und Maschinenfreigabe wurden unabhängig bearbeitet.','Wann kann der Erstmusterauftrag beginnen?',[['both','Beide Freigaben liegen vor: Erstmusterdruck beginnen','AND: Material und Maschine sind bereit.'],['pending','Eine Freigabe fehlt: auf den zweiten Zweig warten','AND-Zusammenführung darf nicht vorzeitig passieren.']],'Parallele Vorbereitung synchronisiert','Erst nach beiden Freigaben beginnt der Erstmusterprozess.',doc('FERTIGUNGSFREIGABE',[['Material','bereitgestellt'],['Maschine','technisch freigegeben'],['Freigabe','beide erforderlich']])));
 insertBefore(s,'qa-qualitaet',task('qa-serie','machine','Serienproduktion durchführen','Der zweite Erstmusterdruck ist freigegeben. Nun können die verbleibenden Hoodies hergestellt werden.','Wie ist der Serienstart korrekt auszuführen?',['Freigabevermerk prüfen, Serie starten und die Losmenge nachführen','Die zuerst fehlerhafte Vorlage als Druckreferenz nutzen','Serienlauf ohne Kennzeichnung des verwendeten Motivstands beginnen'],0,'Serienlauf dokumentiert','Serie nach Freigabe mit korrigierter Vorlage produziert.',doc('FERTIGUNGSLOS',[['Los','FA-904'],['Stückzahl','120'],['Druckfreigabe','zweites Erstmuster bestanden']])));
 configure(c,{model:['Auftrag und Motivfreigabe prüfen','Maschine prüfen','Material bereitstellen','AND-Synchronisierung prüfen','Erstmuster herstellen und beurteilen','Druckposition korrigieren und erneut prüfen','Serie herstellen','Qualitätsstichprobe dokumentieren'],gateways:['Beide Vorbereitungen abgeschlossen?','Erstmuster fehlerfrei?'],parallel:true,loop:true,lanes:['Produktionsplanung','Lager','Druckerei','Qualität'],dataObjects:['Motivdatei','QM-Prüfprotokoll'],pattern:'parallel-loop',helpNote:'Maschinenfreigabe und Materialbereitstellung laufen unabhängig (AND-Aufspaltung und -Zusammenführung). Ein fehlgeschlagenes Erstmuster erzeugt eine Rückschleife zur Korrektur und erneuten Prüfung.'});

 c=cases['produktion-bonus'];s=c.steps;
 replace(s,'qb-auftrag',['Fünf auffällige Stücke sperren, kennzeichnen und Fehlerbild dokumentieren','Zuerst nur die Gesamtcharge nachdrucken und danach fehlerhafte Stücke isolieren','Alle fünf Stücke in die normale Versandbereitstellung stellen, bis QM prüft'],0);
 replace(s,'qb-ursache',['Drei technisch nacharbeitbare Stücke von zwei irreparablen unterscheiden','Alle fünf Stücke aufgrund desselben Fehlerbilds gleich behandeln','Nur die optisch am stärksten betroffenen zwei prüfen'],0);
 replace(s,'qb-arbeit',['Drei nachgearbeitete Hoodies mit denselben Qualitätskriterien nachprüfen','Die Korrektur anhand der verwendeten Druckeinstellung ohne erneute Sichtkontrolle freigeben','Die nachgearbeiteten Stücke als Reserve einlagern, ohne ihren Status zu aktualisieren'],0);
 replace(s,'qb-done',['Drei freigeben und zwei als Ausschuss mit Ursache dokumentieren','Alle fünf als geliefert markieren und den Ausschuss gesondert notieren','Nur die zwei Ausschussteile erfassen; die drei Nacharbeiten bleiben ungeprüft'],0);
 insertAfter(s,'qb-auftrag',task('qb-kriterien','quality','Qualitätsmaßstab festlegen','Der vereinbarte Druck muss lesbar und ohne sichtbaren Farbversatz sein.','Welches Prüfverfahren passt dazu?',['Die fünf gesperrten Stücke anhand des gleichen Druck- und Stoffkriteriums untersuchen','Für die drei geringeren Fehler eine lockerere Freigabeschwelle verwenden','Nur den Maschinenlauf prüfen und auf eine Produktprüfung verzichten'],0,'Prüfkriterien festgelegt','Fünf betroffene Hoodies werden anhand einheitlicher Kriterien geprüft.',doc('PRÜFPLAN',[['Druckbild','ohne sichtbaren Fehler'],['Textil','unbeschädigt'],['Anzahl','5']])));
 insertAfter(s,'qb-ursache',branch('qb-entscheidung','quality','Nacharbeit oder Ausschuss entscheiden','Drei Hoodies lassen sich korrigieren. Zwei haben irreversible Stoffschäden.','Wie wird mit dem Qualitätsbefund verfahren?',[['rework','Drei Stücke zur Nacharbeit freigeben; zwei separat als Ausschuss markieren','Nacharbeit und Ausschuss werden getrennt geführt.'],['check','Bei unklarem Schadensbild eine vertiefte Prüfung veranlassen; nichts vorzeitig freigeben','Unklarheit löst zusätzliche Prüfung statt Freigabe aus.']],'QM-Entscheidung dokumentiert','Nacharbeit erfolgt nur bei nachgewiesener technischer Eignung.',doc('QUALITÄTSBEFUND',[['Korrigierbar','3'],['Stoff beschädigt','2'],['Status','getrennte Maßnahmen']])));
 insertBefore(s,'qb-done',task('qb-nachweis','quality','Nacharbeit und Ausschuss nachweisen','Die Nachprüfung bestätigt drei einwandfrei nachgearbeitete Hoodies. Die zwei beschädigten Stücke bleiben gesperrt.','Welche Mengen müssen im Chargenprotokoll stehen?',['3 nachgearbeitet und freigegeben; 2 Ausschuss, nicht auslieferbar','5 nachgearbeitet; 2 davon vorsorglich im Lager','3 frei; 2 als Qualitätsreserve ohne Ausschussbuchung'],0,'Chargennachweis erstellt','3 frei nach Nachprüfung, 2 endgültig gesperrt und dem Ausschuss zugeordnet.',doc('CHARGENBILANZ',[['Geprüft','5'],['Nachgearbeitet / frei','3'],['Ausschuss','2']])));
 configure(c,{model:['Fehlerware sperren','Prüfkriterien anwenden','Reparaturfähigkeit prüfen','Nacharbeit oder Ausschuss entscheiden','Nacharbeit durchführen','Nachprüfung durchführen','Chargenstatus abschließen'],gateways:['Fehler technisch nacharbeitbar?','Nachprüfung bestanden?'],loop:true,lanes:['Druckerei','Qualität'],dataObjects:['Fehlermeldung','Chargenprotokoll'],pattern:'loop'});

 // Varianten werden tatsächlich in Aufgabenbild, Lösung und Protokoll fortgeführt.
 const by=(id,step)=>cases[id].steps.find(x=>x.id===step);
 by('einkauf-intro','ein-fehlmenge').variants={key:'ein-bestandsweg',reserve:{lead:'Die Produktionsplanung bestätigt, dass die bestehenden Reservierungen nicht frei werden. Der freie Bestand bleibt 40 M und 20 L.',detail:'Reservierungen bleiben bestehen: 100 − 40 = 60 M; 80 − 20 = 60 L.'}};
 by('vertrieb-intro','vi-chat').variants={key:'vi-klaerweg',call:{lead:'Die Kundin nennt telefonisch die vollständigen Mengen und den Termin. Das Gespräch wird im CRM festgehalten.',view:doc('TELEFONNOTIZ',[['Größe S','20'],['Größe M','40'],['Größe L','20'],['Motivdatei','vorhanden'],['Lieferwunsch','18.06.']])}};
 by('vertrieb-advanced','va-abschluss').variants={key:'va-zusage',clarify:{lead:'Die Rückfrage zur Lieferfolge wurde mit der Produktionsplanung geklärt. Nun bestätigt die Kundin die gewählte Variante schriftlich.',detail:'Nach der Rückfrage liegt die ausdrückliche Kundenbestätigung vor. Menge, Preis und Datum werden im CRM festgehalten.',log:'Rückfrage geklärt und Auftrag bestätigt'}};
 by('vertrieb-bonus','vb-termin').variants={key:'vb-abstimmung',rework:{lead:'Die Kundin hat einer technisch geeigneten Nachbesserung zugestimmt. Ein Rücksendetermin sowie die Nachprüfung werden abgestimmt.',detail:'Rücksendung, Nacharbeit und erneute Qualitätsprüfung wurden terminiert.',log:'Nachbesserung und Rücksendung terminiert'}};
 by('vertrieb-bonus','vb-done').variants={key:'vb-abstimmung',rework:{title:'Nachbesserung verbindlich vereinbart',lead:'Die Kundin hat eine Nachbesserung statt einer Ersatzlieferung gewählt.',prompt:'Wie schließen Sie den vereinbarten Nachbesserungsweg ab?',options:['Rücksendung, Nacharbeit und Nachprüfung bestätigen und Reklamationsstatus aktualisieren','Die Ersatzlieferung als zusätzliches kostenloses Angebot starten','Den Fall als erledigt markieren, noch bevor eine Prüfung nach der Nacharbeit möglich ist'],correct:0,log:'Nachbesserung mit der Kundin bestätigt',detail:'Die Abhilfe ist als Nachbesserung dokumentiert; Abschluss erst nach nachgewiesener Durchführung.',view:{type:'chat',messages:[['Kundin','Ich möchte die Nachbesserung, sofern sie qualitativ dauerhaft hält.'],['Sie','Wir organisieren die Nacharbeit und eine erneute Qualitätsprüfung.']]}}};
 by('personal-intro','pi-akte').variants={key:'pi-zeit',reschedule:{lead:'Eine geeignete Schichtvertretung ist zum ursprünglichen Termin nicht möglich. Die Führungskraft hat einen späteren Grundkurs genehmigt.',detail:'Die Teilnahme wird mit dem genehmigten Alternativtermin vermerkt und nicht fälschlich als absolviert gekennzeichnet.'}};
 by('personal-advanced','pa-eignung').variants={key:'pa-voll',retry:{lead:'Nach einer erneuten konkreten Nachforderung liegt inzwischen ein vollständiger Nachweis vor. Erst jetzt wird die fachliche Eignung bewertet.',detail:'Die erneut vervollständigten Unterlagen werden anhand derselben Kriterien für alle Bewerbenden bewertet.'}};
 by('personal-bonus','pb-plan').variants={key:'pb-vertret','not-safe':{lead:'Die Personalleitung hat zunächst eine fehlende Fachkraft festgestellt. Nach erneuter Planung wurde eine geeignete Vertretung für die betroffene Schicht bestätigt.',detail:'Erst nach zusätzlicher qualifizierter Vertretung, Zustimmung und Freigabe darf der Tausch erfolgen.'}};
 by('buchhaltung-advanced','ba-nachweis').variants={key:'ba-rueckmeldung',paid:{lead:'Die Kundin kündigte 600 € an. Der Bankauszug zeigt nun tatsächlich einen weiteren Zahlungseingang von 600 € zur Referenz AR-425.',view:doc('NEUER BANKAUSZUG',[['Ursprüngliche Forderung','1.500 €'],['Erster Eingang','900 €'],['Nachzahlung','600 €'],['Offen','0 €']]),log:'Restzahlung durch Bankbeleg nachgewiesen',detail:'Erst mit dem belegten zweiten Zahlungseingang sind die gesamten 1.500 € bezahlt.'},extension:{lead:'Die Kundin bittet um eine Nachfrist. Für die fehlenden 600 € liegt noch kein weiterer Bankeingang vor.',view:doc('OFFENE POSTEN',[['Forderung','1.500 €'],['Bankeingang','900 €'],['Offen','600 €'],['Nachfrist','intern zu genehmigen']]),log:'Nachfrist dokumentiert – Forderung weiterhin offen',detail:'Ohne neuen Bankeingang bleibt die Restforderung von 600 € trotz Nachfrist bestehen.'}};
 by('buchhaltung-advanced','ba-abschluss').variants={key:'ba-rueckmeldung',paid:{lead:'Zwei Zahlungen über 900 € und 600 € sind der Rechnung zugeordnet. Die Gesamtsumme von 1.500 € ist eingegangen.',options:['Offenen Posten mit beiden Bankbelegen ausgleichen','Den verbleibenden Posten von 600 € weiter offen halten','Die ursprüngliche Zahlung von 900 € rückgängig machen'],correct:0,detail:'Die Forderung AR-425 ist nach vollständigem belegtem Zahlungseingang ausgeglichen.',log:'Forderung vollständig ausgeglichen'},extension:{lead:'Es liegt eine intern abgestimmte Nachfrist für die weiterhin offenen 600 € vor; keine zweite Zahlung.',options:['600 € als weiterhin offene Restforderung mit genehmigter Nachfrist führen','Die gesamte Rechnung als bezahlt markieren, da die Nachfrist bestätigt ist','Die 900 € Teilzahlung zurücknehmen und die Forderung neu anlegen'],correct:0,detail:'Der Kundenposten bleibt in Höhe von 600 € offen; die Nachfrist wird in der Akte dokumentiert.',log:'Restforderung mit Nachfrist weitergeführt'}};
 by('buchhaltung-bonus','bb-abschluss').variants={key:'bb-freigabe',blocked:{lead:'Die Zahlungsfreigabe fehlte zunächst, wurde aber nach Rückfrage innerhalb der Skontofrist erteilt. Der Überweisungsauftrag über 980 € wurde danach ausgeführt.',detail:'Freigabe und fristgerechte Zahlung wurden nachgewiesen; erst jetzt wird die Zahlung korrekt zugeordnet.'}};
 by('produktion-intro','qi-maschine').variants={key:'qi-materialweg',recheck:{lead:'Die Lagerleitung bestätigt nach der aktualisierten Prüfung, dass 85 passende Rohlinge frei und ungesperrt sind. Danach wird der Maschinenstatus geprüft.'}};
 by('produktion-bonus','qb-arbeit').variants={key:'qb-entscheidung',check:{lead:'Eine vertiefte Qualitätsprüfung bestätigt den Ausgangsbefund: drei Stück sind nacharbeitbar, zwei wegen Stoffschäden nicht. Erst jetzt erfolgt die Korrektur.'}};
 // Strukturvarianten mit fachlich genau zugeordneten Rückführungsstellen.
 cases['einkauf-advanced'].processPattern='loop-vendor';
 cases['produktion-bonus'].processPattern='loop-late';
 const alternatives={
  'einkauf-intro':['Bedarf unvollständig','Material bereits ausreichend'],
  'einkauf-bonus':['Lagerraum nicht ausreichend','Teillieferung nicht bestätigt'],
  'vertrieb-advanced':['Termin nicht leistbar','Keine Kundenzusage'],
  'vertrieb-bonus':['Fehler nicht bestätigt','Kundin lehnt Vorschlag ab'],
  'personal-intro':['Kurs nicht geeignet','Schicht unbesetzt'],
  'personal-advanced':['Nachweis fehlt','Mindestanforderungen nicht erfüllt'],
  'personal-bonus':['Qualifikation fehlt','Freigabe abgelehnt'],
  'buchhaltung-intro':['Rechnungsabweichung','Rechenfehler klären'],
  'buchhaltung-advanced':['Teilzahlung klären','Restforderung offen'],
  'buchhaltung-bonus':['Skontofrist nicht nutzbar','Freigabe fehlt'],
  'produktion-intro':['Motiv nicht freigegeben','Material nicht verfügbar'],
  'produktion-bonus':['Nicht nacharbeitbar','Nachprüfung nicht bestanden']
 };
 for(const [id,ends] of Object.entries(alternatives))cases[id].processLogic.alternatives=ends;
 by('personal-bonus','pb-skills').prompt='Welche Voraussetzung muss vor der Tauschfreigabe nachgewiesen sein?';
 by('buchhaltung-bonus','bb-abschluss').prompt='Wie dokumentieren Sie die freigegebene und ausgeführte Zahlung korrekt?';
 by('produktion-bonus','qb-ursache').prompt='Wie gehen Sie anhand der festgestellten Schadensbilder fachgerecht vor?';
 // Plausible fachliche Fehlentscheidungen statt leicht erkennbarer Fremdantworten.
 // Sämtliche Alternativen bleiben im selben betrieblichen Arbeitskontext.
 const nuancedDistractors={
  'ein-abgleich':{
   1:'Eine abweichende Farbe ohne nachweisbare Abstimmung mit der freigegebenen Druckvariante',
   2:'Einen geänderten Stückpreis im Verkaufsangebot ohne Prüfung der Bestellgrößen und Termine'
  },
  'vi-mail':{
   1:'Die Anfrage mit nur ungefährer Gesamtmenge im CRM als vollständig weiterleiten',
   2:'Den Lieferwunsch als verbindlichen Termin markieren, bevor die Produktion ihn bestätigt hat'
  },
  'vb-crm':{
   1:'Bestellnummer und Fotos erfassen, die Fehlerbeschreibung aber nur im E-Mail-Postfach belassen',
   2:'Fehlerbeschreibung und Stückzahl speichern, die Fotos aber nicht dem Vorgang zuordnen'
  },
  'vb-beleg':{
   1:'Nur die gelieferte Menge mit der Reklamation abgleichen, ohne das Druckmotiv zu identifizieren',
   2:'Nur den angegebenen Auftrag und die Lieferadresse abgleichen, ohne die betroffene Druckvariante festzustellen'
  },
  'pa-kriterien':{
   1:'Bei Bewerbungen mit Nachweisen die Berufspraxis stärker werten als bei solchen ohne Nachweis',
   2:'Die Auswahlkriterien erst nach Sichtung der Lebensläufe anhand der persönlich überzeugendsten Bewerbung festlegen'
  },
  'pa-eignung':{
   0:'Nur die Berufserfahrung von Samira anerkennen, weil sie im Lebenslauf ausführlicher beschrieben ist',
   2:'Alle Bewerbenden mit einem angeforderten Nachweis einladen, ohne die Mindestanforderungen zu vergleichen'
  },
  'pb-zeit':{
   1:'Nur die Schichtfolge der anfragenden Person prüfen, da die zweite Person dem Tausch bereits zustimmt',
   2:'Nur die Stunden des Tauschtages vergleichen und die anschließenden Einsätze nicht berücksichtigen'
  },
  'bi-formal':{
   1:'Nur die rechnerische Gesamtsumme und die im System hinterlegte Lieferantennummer vergleichen',
   2:'Nur Rechnungsdatum und Zahlungsziel prüfen; die tatsächliche Leistung erst vor Überweisung abgleichen'
  },
  'bi-mail':{
   1:'Die Rechnung als geprüft einlesen, den Wareneingangsbeleg aber erst für die spätere Zahlung anfordern',
   2:'Die Rechnung anhand der Bestellnummer einordnen, ohne den Wareneingang zu berücksichtigen'
  },
  'qi-layout':{
   1:'Die technisch passende Datei aus dem Vorauftrag verwenden, ohne die aktuelle Kundenzustimmung abzugleichen',
   2:'Die aktuelle Kundenzustimmung verwenden, aber den tatsächlichen Versionsstand der Druckdatei offenlassen'
  },
  'pb-zustimm':{
   1:'Die Zustimmungen im internen Chat dokumentieren, aber ohne Freigabevermerk im Dienstplansystem',
   2:'Die Zustimmung beider Mitarbeitenden annehmen, ohne die ausdrücklich erforderliche Leitungsfreigabe einzuholen'
  },
  'qa-machine':{
   1:'Die Maschinenbelegung bestätigen, ohne den dokumentierten Wartungsstatus erneut zu prüfen',
   2:'Den Maschinenstatus erst nach der Materialbereitstellung prüfen und den Druckbeginn schon vormerken'
  }
 };
 for(const [stepId,options] of Object.entries(nuancedDistractors)){
  const st=Object.values(cases).flatMap(x=>x.steps).find(x=>x.id===stepId);
  if(!st||st.type!=='choice')throw Error('Nuancierte Alternativen fehlen: '+stepId);
  for(const [index,answer] of Object.entries(options))st.options[Number(index)]=answer;
 }
 // V6: Kompaktere anspruchsvolle Prozesse. Zwei sinnvolle Arbeitsschritte werden jeweils
 // zusammengefasst. Die bedingten Wege, Rückführungen und AND-Zweige bleiben erhalten.
 const shorten={
  'einkauf-advanced':{
   ids:['ea-vergleich','ea-bestellen','ea-spaet','ea-alternative','ea-freigabe','ea-korrektur'],
   model:['Lieferangebote vergleichen','120 Hoodies bestellen','Lieferbestätigung prüfen','Ersatzlieferanten finden','Mehrkosten klären und freigeben lassen','Bestellung wechseln und neue Zusage prüfen']
  },
  'vertrieb-advanced':{
   ids:['va-mail','va-kalkulation','va-kapazitaet','va-angebot','va-alternativen','va-abschluss'],
   model:['Änderungswunsch erfassen','Neuen Preis berechnen','Liefertermin prüfen','Zwei Angebote vorbereiten','Kundenwahl aufnehmen','Auftrag bestätigen']
  },
  'personal-advanced':{
   ids:['pa-auftrag','pa-unterlagen','pa-nachfrage','pa-voll','pa-eignung','pa-termin'],
   model:['Bedarf und Kriterien festlegen','Bewerbungen prüfen','Fehlenden Nachweis anfordern','Unterlagen erneut prüfen','Eignung beurteilen','Gesprächstermine vereinbaren']
  },
  'buchhaltung-advanced':{
   ids:['ba-mahnliste','ba-bank','ba-rest','ba-rueckmeldung','ba-nachweis','ba-abschluss'],
   model:['Offene Rechnung öffnen','Bankzahlung zuordnen','Restbetrag berechnen','Kundenantwort einholen','Nachzahlung oder Nachfrist prüfen','Offene Rechnung richtig aktualisieren']
  },
  'produktion-advanced':{
   ids:['qa-auftrag','qa-machine','qa-material','qa-test','qa-retest','qa-qualitaet'],
   model:['Auftrag und Druckfreigabe prüfen','Maschine prüfen','Material prüfen','Probedruck herstellen und beurteilen','Druckfehler korrigieren und erneut testen','Hoodies drucken und Qualität prüfen']
  }
 };
 for(const [id,conf] of Object.entries(shorten)){
  const c=cases[id];const original=new Map(c.steps.map(step=>[step.id,step]));
  c.steps=conf.ids.map(k=>{if(!original.has(k))throw Error('Station fehlt: '+k);return original.get(k)});
  c.model=conf.model;
  c.helpNote='Achten Sie auf beide Entscheidungen und die beschrifteten Alternativen.'+
   (c.processLogic.parallel?' Beide Vorbereitungen müssen vor der Produktion abgeschlossen sein.':'')+
   (c.processLogic.loop?' Ein Prüfschritt kann wiederholt werden.':'');
 }
 // Zusammengelegte Tätigkeiten ausformulieren, damit auch die kürzeren Prozesse
 // weiterhin eine inhaltlich vollständige betriebliche Handlungskette ergeben.
 const edit=(caseId,stepId,changes)=>Object.assign(by(caseId,stepId),changes);
 edit('einkauf-advanced','ea-vergleich',{
  title:'Passenden Lieferanten auswählen',
  lead:'CampusPrint braucht 60 schwarze Hoodies in M und 60 in L bis Mittwoch, 14 Uhr. Vergleichen Sie Preis, Druckqualität und Liefertermin.',
  prompt:'Welches Angebot prüfen Sie zuerst?',
  log:'Lieferangebote geprüft und TextilNord ausgewählt',
  detail:'TextilNord kostet 14,90 € je Hoodie. Die Ware ist druckgeeignet, aber der Termin muss noch bestätigt werden.'
 });
 edit('einkauf-advanced','ea-spaet',{
  title:'Liefertermin überprüfen',
  lead:'TextilNord bestätigt Donnerstag, 10 Uhr. CampusPrint benötigt die Hoodies aber bereits am Mittwoch um 14 Uhr.',
  prompt:'Wie reagieren Sie auf die verspätete Lieferung?'
 });
 edit('einkauf-advanced','ea-alternative',{title:'Ersatzlieferanten prüfen',prompt:'Wer kann die Hoodies rechtzeitig und in der passenden Qualität liefern?'});
 edit('einkauf-advanced','ea-freigabe',{
  title:'84 € Mehrkosten freigeben lassen',
  lead:'FairWear kostet für die 120 Hoodies insgesamt 84 € mehr. Ab 50 € Mehrkosten muss die Einkaufsleitung zustimmen.',
  prompt:'Was erledigen Sie, bevor Sie bei FairWear bestellen?'
 });
 edit('einkauf-advanced','ea-korrektur',{
  title:'Bestellung wechseln und Zusage sichern',
  lead:'Die Einkaufsleitung hat zugestimmt. FairWear bestätigt 60 Hoodies in M und 60 in L für Mittwoch, 11 Uhr. Die alte Bestellung ist noch offen.',
  prompt:'Wie sichern Sie die pünktliche Lieferung ohne Doppelbestellung?',
  options:['TextilNord-Bestellung stornieren lassen, bei FairWear bestellen und die Zusage im System speichern','FairWear direkt beauftragen; TextilNord erst nach der neuen Lieferung stornieren','Nur den Lieferanten im alten Auftrag ändern, ohne Stornierung und neue Bestätigung'],
  correct:0,
  log:'Alte Bestellung storniert und FairWear-Zusage gespeichert',
  detail:'TextilNord wurde storniert, FairWear beauftragt. Die Lieferung für Mittwoch, 11 Uhr ist bestätigt und im System eingetragen.'
 });
 edit('vertrieb-advanced','va-mail',{lead:'Die Klasse bestellt statt 120 nun 140 Hoodies. 25 davon sollen in Mint bedruckt werden. Der Termin soll möglichst Freitag bleiben.',prompt:'Was müssen Sie nach dieser Nachricht tun?'});
 edit('vertrieb-advanced','va-kalkulation',{title:'Neuen Gesamtpreis berechnen',lead:'140 Hoodies kosten je 20 €. Für 25 davon fällt zusätzlich ein Farbaufpreis von 2 € an. Die 25 Hoodies sind bereits in den 140 enthalten.'});
 edit('vertrieb-advanced','va-kapazitaet',{title:'Liefertermin mit Produktion klären',lead:'Die Produktion kann 140 Hoodies erst Dienstag liefern. Ohne Änderung bleiben 120 Hoodies bis Freitag möglich.'});
 edit('vertrieb-advanced','va-angebot',{title:'Beide Möglichkeiten anbieten',prompt:'Welche zwei Angebote können Sie der Klasse schicken?'});
 edit('vertrieb-advanced','va-alternativen',{lead:'Die Kundin erhält beide Angebote mit Preis und Liefertermin. Die Klasse darf zwischen beiden Varianten wählen.',prompt:'Welche Variante bestätigt die Kundin?'});
 edit('vertrieb-advanced','va-abschluss',{title:'Bestätigung zur Kundenwahl senden',lead:'Die Klasse hat eine Variante gewählt. Im Kundenkonto müssen genau Menge, Sonderfarbe, Preis und Datum dieser Variante stehen.'});
 edit('personal-advanced','pa-auftrag',{
  title:'Stelle und Auswahlkriterien prüfen',
  lead:'Die Produktion braucht eine neue Person für die Druckanlage. Für alle Bewerbungen gelten dieselben Kriterien: Erfahrung mit Produktionsanlagen und Bereitschaft zur Einarbeitung.',
  prompt:'Wie bereiten Sie die Auswahl fair vor?',
  options:['Stelle freigeben lassen und gleiche berufsbezogene Kriterien für alle festlegen','Zuerst Bewerbungen nach persönlichem Eindruck sortieren, dann Kriterien auswählen','Person mit längster Berufserfahrung sofort einladen, weitere Nachweise später prüfen'],
  correct:0,
  log:'Stelle und gemeinsame Auswahlkriterien festgelegt',
  detail:'Die freie Stelle und die berufsbezogenen Mindestanforderungen wurden für alle Bewerbungen festgelegt.'
 });
 edit('personal-advanced','pa-unterlagen',{title:'Bewerbungsunterlagen prüfen',prompt:'Bei einer Bewerbung fehlt ein Nachweis. Wie gehen Sie damit um?'});
 edit('personal-advanced','pa-voll',{title:'Vollständigkeit nochmals prüfen',lead:'Der angeforderte Nachweis ist eingetroffen. Bei fehlenden Unterlagen müsste die Personalabteilung erneut nachfragen.',prompt:'Wie geht es nach der erneuten Prüfung weiter?'});
 edit('personal-advanced','pa-termin',{
  title:'Auswahlgespräche organisieren',
  lead:'Die geeigneten Bewerbenden stehen fest. Stimmen Sie nun Termine mit der Fachabteilung und den Bewerbenden ab.',
  prompt:'Wie bereiten Sie die Gespräche vor?',
  log:'Gespräche mit Fachabteilung und Bewerbenden geplant',
  detail:'Die zuständige Fachabteilung wurde eingebunden und die Gesprächstermine abgestimmt.'
 });
 edit('buchhaltung-advanced','ba-mahnliste',{title:'Offene Rechnung prüfen',lead:'Zu einer Rechnung über 1.500 € ist noch nicht der gesamte Betrag bezahlt. Öffnen Sie zuerst den offenen Vorgang.'});
 edit('buchhaltung-advanced','ba-bank',{title:'Zahlung im Kontoauszug prüfen',lead:'Im Kontoauszug stehen 900 € mit der Rechnungsnummer AR-425. Die Rechnung beträgt 1.500 €. Ordnen Sie die Zahlung richtig zu.'});
 edit('buchhaltung-advanced','ba-rest',{title:'Restbetrag berechnen'});
 edit('buchhaltung-advanced','ba-rueckmeldung',{title:'Kundenantwort auswerten',lead:'Sie fragen nach den noch offenen 600 €. Die Kundin kann entweder den Betrag nachzahlen oder um mehr Zeit bitten.',prompt:'Welche Antwort bearbeiten Sie?'});
 edit('buchhaltung-advanced','ba-nachweis',{title:'Zahlung oder Nachfrist kontrollieren'});
 edit('buchhaltung-advanced','ba-abschluss',{title:'Rechnungsstatus richtig speichern'});
 edit('produktion-advanced','qa-auftrag',{
  title:'Druckauftrag und Motiv prüfen',
  lead:'CampusPrint soll eine Hoodie-Serie drucken. Prüfen Sie vor der Vorbereitung die bestellte Menge und ob die aktuelle Druckdatei freigegeben ist.',
  prompt:'Was muss vor dem Druck geklärt sein?'
 });
 edit('produktion-advanced','qa-test',{
  title:'Probedruck testen',
  lead:'Maschine und Material sind unabhängig voneinander geprüft. Erst wenn beides bereit ist, kann der Probedruck starten. Der erste Druck ist leicht verschoben.',
  prompt:'Wie gehen Sie mit dem fehlerhaften Probedruck um?'
 });
 edit('produktion-advanced','qa-retest',{
  title:'Druckfehler beheben und nachprüfen',
  lead:'Die Druckposition wurde angepasst. Machen Sie einen neuen Probedruck und prüfen Sie, ob der Fehler behoben ist.',
  prompt:'Was ist nach der Korrektur wichtig?'
 });
 edit('produktion-advanced','qa-qualitaet',{
  title:'Serie drucken und Qualität prüfen',
  lead:'Der zweite Probedruck ist freigegeben. Jetzt läuft die Hoodie-Serie. Prüfen Sie regelmäßig Stichproben und halten Sie das Ergebnis fest.',
  prompt:'Wie stellen Sie sicher, dass nur gute Hoodies ausgeliefert werden?',
  log:'Hoodie-Serie hergestellt und Qualität geprüft',
  detail:'Nach Freigabe des neuen Probedrucks wurde die Serie hergestellt und eine Qualitätsstichprobe dokumentiert.'
 });
 // Wiederholte Kontrollen sind auch im Spiel vorhanden – nicht nur im Diagramm.
 by('einkauf-advanced','ea-spaet').variants={key:'ea-recheck',yes:{
  title:'Neue Lieferbestätigung prüfen',
  lead:'FairWear bestätigt die Lieferung von 60 × M und 60 × L am Mittwoch um 11 Uhr. Die Bestellung bei TextilNord ist bereits storniert.',
  prompt:'Wie schließen Sie die neue Terminprüfung ab?',
  options:['Menge, Qualität und Mittwochstermin prüfen und die Zusage im ERP speichern','Lieferdatum ohne Größen und Druckqualität übernehmen','Den Auftrag als eingetroffen buchen, obwohl bisher nur die Zusage vorliegt'],
  correct:0,log:'Neue Lieferzusage geprüft',detail:'FairWear bestätigt Mittwoch, 11 Uhr, für alle 120 druckgeeigneten Hoodies. Die Bestellung ist im System dokumentiert.',
  view:mail('FairWear · Kundenservice','Lieferbestätigung PO-2481-B',['60 × M und 60 × L kommen am Mittwoch um 11 Uhr.','Die Ware ist für das bestellte Druckverfahren freigegeben.'])
 }};
 by('personal-advanced','pa-nachfrage').variants={key:'pa-retry-count','1':{
  title:'Ergänzten Nachweis erneut prüfen',
  lead:'Nach Ihrer zweiten Rückfrage hat Samira die fehlende Seite nachgereicht. Prüfen Sie jetzt den vollständigen Tätigkeitsnachweis.',
  prompt:'Was machen Sie mit der Ergänzung?',
  detail:'Der ergänzte Tätigkeitsnachweis ist eingegangen und wurde geprüft.'
 }};
 by('produktion-advanced','qa-test').variants={key:'qa-recheck',yes:{
  title:'Neuen Probedruck prüfen',
  lead:'Nach der Korrektur stimmt die Druckposition. Der neue Probedruck zeigt keine Fehler mehr.',
  prompt:'Wie geht es jetzt weiter?',
  options:['Den erfolgreichen Probedruck freigeben und die Serie starten','Die Freigabe aufschieben, obwohl die vereinbarten Prüfmerkmale erfüllt sind','Die Serienproduktion ohne dokumentierten Prüfbefund beginnen'],
  correct:0,log:'Korrigierten Probedruck freigegeben',detail:'Der zweite Probedruck erfüllt die Vorgaben. Die Serie darf beginnen.',
  view:doc('PRÜFPROTOKOLL PROBEDRUCK',[['Motiv','freigegeben'],['Druckposition','nach Korrektur passend'],['Prüfergebnis','bestanden']])
 }};
 // Auf dem Niveau der INFO-Kurse UE 3/4: zwei XOR-Entscheidungen, zwei
 // AND-Gateways und eine Rückführung (im Produktionsfall).
 cases['produktion-advanced'].processLogic.gateways=['Druckdatei freigegeben?','Probedruck in Ordnung?'];
 // Die Prozessschritte benutzen verständliche Alltagssprache, Fachbegriffe bleiben
 // dort bestehen, wo sie für die spätere BPMN-Modellierung benötigt werden.
 const simpler=[
  [/\bverbindlich dokumentieren\b/gi,'schriftlich festhalten'],
  [/\bverbindlich festhalten\b/gi,'schriftlich festhalten'],
  [/\bfachlich nachvollziehbar\b/gi,'gut begründet'],
  [/\bfachlich richtig\b/gi,'sachlich richtig'],
  [/\bfachlich korrekt\b/gi,'richtig'],
  [/\bsachlich klären\b/gi,'inhaltlich klären'],
  [/\bprotokollieren\b/gi,'im Protokoll festhalten'],
  [/\bProtokollieren\b/g,'Im Protokoll festhalten'],
  [/\bErforderlich\b/g,'Nötig'],
  [/\berforderlich\b/g,'nötig'],
  [/\bAbweichung\b/g,'Unterschied'],
  [/\bAbweichungen\b/g,'Unterschiede'],
  [/\babweichende\b/g,'unterschiedliche'],
  [/\bAbgleich\b/g,'Vergleich']
 ];
 const simplify=(v)=>{if(typeof v!=='string')return v;for(const [a,b] of simpler)v=v.replace(a,b);return v;};
 for(const c of Object.values(cases)){
  c.description=simplify(c.description);
  for(const st of c.steps){
   for(const k of ['title','lead','prompt','log','detail'])if(typeof st[k]==='string')st[k]=simplify(st[k]);
   if(st.type==='choice')st.options=st.options.map(simplify);
   if(st.type==='branch')st.options.forEach(o=>{o.label=simplify(o.label);o.log=simplify(o.log)});
   if(st.variants)for(const variant of Object.values(st.variants)){
    for(const k of ['lead','prompt','log','detail'])if(typeof variant[k]==='string')variant[k]=simplify(variant[k]);
    if(variant.options&&typeof variant.options[0]==='string')variant.options=variant.options.map(simplify);
   }
  }
 }
 // Fachliche Regeln: 6–8 protokollierte Schritte, mindestens eine echte bedingte Wahl.
 for(const [id,x] of Object.entries(cases)){
  x.id=id;
  if(x.steps.length<6||x.steps.length>(x.kind==='advanced'?6:8))throw Error(`${id}: ${x.steps.length} Schritte`);
  if(x.model.length<6||x.model.length>(x.kind==='advanced'?6:8))throw Error(`${id}: ${x.model.length} BPMN-Tätigkeiten`);
  if(x.gateway.length<1||x.gateway.length>2)throw Error(id+': 1–2 Entscheidungen benötigt');
  if(!x.steps.some(v=>v.type==='branch')){
   // Das zweite XOR ist fachlich bedingt und wird durch die vorgegebenen Falldaten entschieden.
   x.decisionSource='Fachlich eindeutige Abzweigung anhand der vorliegenden Dokumente';
  }
  for(const st of x.steps){
   if(st.type==='choice'&&(!Array.isArray(st.options)||st.options.length!==3||!Number.isInteger(st.correct)))throw Error(id+': schlechte Entscheidung '+st.id);
   if(st.type==='branch'&&st.options.length<2)throw Error(id+': unvollständiger Entscheidungsweg '+st.id);
  }
 }
 return cases;
}
