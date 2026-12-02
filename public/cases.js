import {applyUpgrades} from './enhancements.js';
import {MORE_DEPARTMENTS,MORE_QUIZZES,MORE_CASES,MORE_CASE_ORDER} from './cases-more.js';
/** CampusPrint Prozesswelt: fünf Abteilungen, je drei unabhängig wählbare Fälle je Abteilung.
 * Sämtliche Personen, Angebote und Geschäftsnummern sind fiktive Unterrichtsdaten. */
export const COURSE_VERSION = 7;
export const STORAGE_KEY = 'campusprint-prozesswelt-v3';
export const DEPARTMENTS = {
 einkauf: {name:'Einkauf',short:'Beschaffung',subtitle:'Versorgen Sie die Produktion zuverlässig mit geeigneten Hoodies.',photo:'assets/einkaufsbuero.webp',alt:'Helles Einkaufsbüro mit Materialmustern, Regalen und Computerarbeitsplätzen',accent:'#3e957b',stations:[
   {id:'mail',name:'Posteingang',icon:'✉',x:19,y:74,approach:{x:26,y:83},subtitle:'Nachrichten lesen'},
   {id:'stock',name:'Lagerterminal',icon:'▤',x:83,y:79,approach:{x:73,y:84},subtitle:'Freie Bestände prüfen'},
   {id:'vendors',name:'Lieferantenportal',icon:'◇',x:47,y:29,approach:{x:48,y:67},subtitle:'Lieferangebote vergleichen'},
   {id:'order',name:'Bestellsystem',icon:'▣',x:73,y:47,approach:{x:66,y:75},subtitle:'Bestellungen erfassen'},
   {id:'bpmn',name:'BPMN-Werkbank',icon:'⌘',x:46,y:82,approach:{x:46,y:87},subtitle:'Ablauf modellieren'}]},
 vertrieb:{name:'Vertrieb',short:'Kunden & Aufträge',subtitle:'Klären Sie Kundenwünsche und treffen Sie verbindliche Vereinbarungen.',photo:'assets/vertriebsbuero.webp',alt:'Helles Vertriebsbüro mit Arbeitsplätzen, Präsentationsmonitor und Besprechungsszene',accent:'#567bd5',stations:[
   {id:'mail',name:'Kundenpostfach',icon:'✉',x:19,y:74,approach:{x:26,y:83},subtitle:'Kundenanfragen lesen'},
   {id:'crm',name:'CRM-System',icon:'▤',x:83,y:79,approach:{x:73,y:84},subtitle:'Kundendaten pflegen'},
   {id:'chat',name:'Kundenchat',icon:'☷',x:47,y:29,approach:{x:48,y:67},subtitle:'Rückfragen klären'},
   {id:'planning',name:'Planung & Angebote',icon:'▣',x:73,y:47,approach:{x:66,y:75},subtitle:'Preise und Termine prüfen'},
   {id:'bpmn',name:'BPMN-Werkbank',icon:'⌘',x:46,y:82,approach:{x:46,y:87},subtitle:'Ablauf modellieren'}]}
};
export const QUIZZES = {
 einkauf:[
  {q:'Welche Aufgabe gehört zum Einkauf?',a:['Lieferantenangebote vergleichen','Kundenrechnung buchen','Druckmaschinen einrichten'],c:0,why:'Der Einkauf vergleicht Bezugsquellen und sichert die Materialversorgung.'},
  {q:'Was zählt zur bedarfsgerechten Beschaffung?',a:['Nur den niedrigsten Preis auswählen','Menge, Qualität und Liefertermin berücksichtigen','Immer größte Mengen bestellen'],c:1,why:'Nicht nur der Preis, sondern auch Menge, Qualität und Termin sind wichtig.'},
  {q:'Wer arbeitet typischerweise im Einkauf?',a:['Einkaufsdisponent/in','Key-Account-Manager/in','Debitorenbuchhalter/in'],c:0,why:'Die Einkaufsdisposition plant Mengen und Liefertermine.'},
  {q:'Was ist ein mögliches Einkaufsziel?',a:['Reklamationen ignorieren','Materialversorgung zuverlässig sicherstellen','Personalgespräche führen'],c:1,why:'Die Produktion darf nicht wegen fehlender Ware ausfallen.'}
 ],
 vertrieb:[
  {q:'Was ist eine zentrale Aufgabe des Vertriebs?',a:['Kunden beraten und Produkte verkaufen','Entgeltabrechnung erstellen','Maschinen instand halten'],c:0,why:'Der Vertrieb ist die Schnittstelle zu Kundinnen und Kunden.'},
  {q:'Welche Tätigkeit gehört zum Vertrieb?',a:['Lagerbestände buchen','Angebote erstellen','Lieferantenrechnungen bezahlen'],c:1,why:'Ein Angebot benennt unter anderem Leistung, Preis und Konditionen.'},
  {q:'Wer betreut wichtige Großkunden?',a:['Key-Account-Manager/in','Produktionsplaner/in','Debitorenbuchhalter/in'],c:0,why:'Große Kundenbeziehungen werden häufig durch das Key-Account-Management betreut.'},
  {q:'Welches Ziel ist wirtschaftlich relevant?',a:['Langfristige Kundenbindung sichern','Materialausschuss reduzieren','Warenbestände zählen'],c:0,why:'Kundenbindung und Umsatz sind zentrale Vertriebsziele.'}
 ]
};
Object.assign(DEPARTMENTS,MORE_DEPARTMENTS);
Object.assign(QUIZZES,MORE_QUIZZES);
export const INVENTORY = [
 {name:'Hoodie Basic · Schwarz · M',stock:50,reserved:10},
 {name:'Hoodie Basic · Schwarz · L',stock:35,reserved:15},
 {name:'Hoodie Basic · Schwarz · S',stock:24,reserved:0},
 {name:'Hoodie Basic · Blau · M',stock:75,reserved:5}
];
export const OFFERS=[
 {name:'TextilNord',price:'14,90 €',date:'Di., 15:00 Uhr (Prognose)',status:'Drucktest bestanden',badge:'Günstiger, Termin noch unverbindlich'},
 {name:'FairWear',price:'15,60 €',date:'Mi., 11:00 Uhr (zugesichert)',status:'Drucktest bestanden',badge:'Terminsicher, Mehrpreis 84 €'},
 {name:'BudgetTex',price:'13,80 €',date:'Di., 10:00 Uhr',status:'Druckeignung nicht nachgewiesen',badge:'Qualitätsrisiko'}
];
const email=(from,subject,lines,urgency='EINGANG')=>({from,subject,lines,urgency});
const choice=(id,station,title,lead,prompt,options,correct,log,detail,view=null)=>({id,station,title,lead,prompt,options,correct,log,detail,view,type:'choice'});
const form=(id,station,title,lead,prompt,fields,answers,log,detail,view=null)=>({id,station,title,lead,prompt,fields,answers,log,detail,view,type:'form'});
const branch=(id,station,title,lead,prompt,options,log,detail,view=null)=>({id,station,title,lead,prompt,options,log,detail,view,type:'branch'});

export const CASES = {
 'einkauf-intro':{
  dept:'einkauf',kind:'intro',name:'Materialbedarf ermitteln',kicker:'EINSTEIGEN',description:'Eine interne Bedarfsmeldung wird zu einer korrekten Bedarfsliste.',caseNo:'CP-2481',needs:'100 × M / 80 × L',deadline:'Mittwoch, 14 Uhr',xp:90,
  model:['Auftragsmengen erfassen','Verfügbaren Bestand prüfen','Fehlmengen berechnen','Bedarfsliste erstellen'],
  gateway:null,
  steps:[
   choice('ein-mail','mail','Neue Nachricht aus der Produktion','Öffnen Sie die Bedarfsmeldung.','Was tun Sie zuerst?', ['Sofort 180 Hoodies nachbestellen','Prüfen, welche passenden Artikel frei auf Lager sind','Dem Kunden eine Rechnung schicken'],1,'Bedarfsmeldung erhalten','100 schwarze Hoodies M und 80 schwarze Hoodies L werden bis Mittwoch, 14 Uhr benötigt.',email('Mara · Produktionsplanung','CP-2481 · Material für Hoodies',['Für eine Bestellung benötigen wir 100 schwarze Hoodies in Größe M und 80 in L.','Bitte prüfen Sie den tatsächlich verfügbaren Bestand. Die Ware muss spätestens Mittwoch um 14 Uhr vorliegen.'])),
   choice('ein-bestand','stock','Artikelbestände im Lager','Die Lagerübersicht zeigt auch reservierte Ware und andere Farben.','Ist die passende Menge bereits frei verfügbar?', ['Ja, wenn man alle Hoodies zusammenzählt','Nein, freie Bestände müssen je Größe und Farbe geprüft werden','Ja, reservierte Ware kann jederzeit abgezogen werden'],1,'Verfügbaren Bestand geprüft','40 schwarze Hoodies in M und 20 in L sind nicht reserviert.',{type:'inventory'}),
   form('ein-fehlmenge','stock','Fehlmenge erfassen','Gesamtbestand minus Reservierungen ergibt den frei verfügbaren Bestand.','Wie viele Hoodies fehlen?', [{id:'m',label:'Fehlmenge Größe M',type:'number'},{id:'l',label:'Fehlmenge Größe L',type:'number'}],{m:'60',l:'60'},'Fehlmengen berechnet','M: 100 − 40 = 60. L: 80 − 20 = 60. Insgesamt fehlen 120 Stück.',{type:'inventory'}),
   choice('ein-liste','order','Bedarfsliste im ERP','Die Einkaufsvorbereitung muss vollständig und eindeutig sein.','Welchen Eintrag speichern Sie?', ['180 schwarze Hoodies, keine Größenangabe','60 × M und 60 × L, schwarz, druckgeeignet, Lieferung bis Mittwoch 14 Uhr','120 beliebige Hoodies, Hauptsache günstig'],1,'Bedarfsliste angelegt','60 × M und 60 × L, schwarz, geeignete Druckqualität, Mittwoch 14 Uhr.',{type:'erp',rows:[['Material','Hoodie Basic, schwarz'],['Menge M','60'],['Menge L','60'],['Termin','Mittwoch, 14 Uhr']]}),
  ]
 },
 'einkauf-advanced':{
  dept:'einkauf',kind:'advanced',name:'Lieferung sichern',kicker:'PROZESSPROFI',description:'Lieferanten vergleichen, Terminproblem beheben und Mehrkosten freigeben lassen.',caseNo:'CP-2481-B',needs:'120 Hoodie-Rohlinge',deadline:'Mittwoch, 14 Uhr',xp:165,
  model:['Lieferangebote vergleichen','Lieferant auswählen','Bestellung versenden','Bestellbestätigung prüfen','Alternative prüfen','Mehrpreis prüfen / Freigabe einholen','Alte Bestellung stornieren und neu bestellen','Bestätigung erneut prüfen','Liefertermin dokumentieren'],
  gateway:['Liefertermin bestätigt?', 'Freigabe erforderlich?'],
  steps:[
   choice('ea-auftrag','mail','Freigegebener Beschaffungsbedarf','Der Bedarf steht fest. Für 120 Rohlinge muss ein geeigneter Lieferant gefunden werden.','Was tun Sie als Nächstes?', ['Eine zufällige Bestellung auslösen','Lieferangebote nach Preis, Qualität und Termin prüfen','Die Ware als bereits geliefert markieren'],1,'Beschaffungsauftrag übernommen','Die Bedarfsliste fordert 60 × M und 60 × L in Schwarz.',email('Mara · Produktionsplanung','CP-2481 · Bedarf freigegeben',['60 × M und 60 × L fehlen. Die Ware muss spätestens Mittwoch, 14 Uhr verfügbar sein.','Nur nachweislich druckgeeignete Hoodies bestellen.'])),
   choice('ea-vergleich','vendors','Lieferangebote vergleichen','TextilNord ist etwas günstiger, nennt den Liefertermin aber nur als Prognose.','Welcher Startlieferant soll unter dieser Preisannahme geprüft werden?', ['BudgetTex – Qualität noch ungeprüft','TextilNord – Drucktest bestanden und günstiger, Termin muss bestätigt werden','Beliebigen Lieferanten sofort bezahlen'],1,'TextilNord als Startlieferant gewählt','120 Stück à 14,90 €. Dienstag ist zunächst nur eine unverbindliche Lieferprognose.',{type:'offers'}),
   form('ea-bestellen','order','Bestellung PO-2481-A erstellen','Erfassen Sie die benötigten Mengen im Bestellsystem.','Welche Stückzahlen bestellen Sie bei TextilNord?', [{id:'m',label:'Schwarz M',type:'number'},{id:'l',label:'Schwarz L',type:'number'}],{m:'60',l:'60'},'Bestellung PO-2481-A versendet','60 × M und 60 × L bei TextilNord bestellt, Warenwert 1.788,00 €.',{type:'erp',rows:[['Lieferant','TextilNord'],['Stückpreis','14,90 €'],['Zieltermin','Mittwoch, 14 Uhr'],['Status','Bestellung offen']]}),
   choice('ea-spaet','mail','Verbindliche Bestellbestätigung','Die tatsächliche Lieferung weicht von der vorherigen Prognose ab.','Was ist jetzt fachlich richtig?', ['Die Bestätigung ignorieren und warten','Zum Lieferantenportal zurückkehren und eine geeignete Alternative suchen','Die Ware als pünktlich verbuchen'],1,'Terminabweichung erkannt – Rückweg','TextilNord bestätigt erst Donnerstag. Rückkehr zur Lieferantenprüfung notwendig.',email('TextilNord · Auftragsservice','PO-2481-A · Verbindliche Bestätigung',['Ihre Bestellung über 120 Hoodies liefern wir am Donnerstag um 10 Uhr.','Die frühere Dienstagsprognose war unverbindlich. Wir bitten um Verständnis.'],'ACHTUNG · LIEFERTERMIN')), 
   choice('ea-alternative','vendors','Alternative nach der Rückkehr','Vergleichen Sie erneut: Nur nachweislich geeignete Ware, die pünktlich eintrifft, ist zulässig.','Welcher Lieferant ist nun geeignet?', ['TextilNord – bestätigt Donnerstag','FairWear – geprüft und Mittwoch 11 Uhr zugesichert','BudgetTex – Qualität nicht belegt'],1,'FairWear als Ersatzlieferant gewählt','Druckgeeignet und Mittwoch 11 Uhr zugesichert. Mehrpreis: 120 × 0,70 € = 84 €.',{type:'offers',retry:true}),
   choice('ea-freigabe','mail','Freigabegrenze überprüfen','Die Ersatzbestellung bei FairWear kostet 84 € mehr als geplant.','Was muss vor der verbindlichen Ersatzbestellung geschehen?', ['Trotz Freigabegrenze selbst bestellen','Mehrkosten begründen und Freigabe der Einkaufsleitung einholen','Mit 120 Stück weniger bestellen'],1,'Mehrkosten freigegeben','84 € Mehrkosten begründet; die Einkaufsleitung gibt die Ersatzbeschaffung frei.',email('Lina Vogt · Einkaufsleitung','CP-2481 · Freigabegrenze',['Ersatzbeschaffungen mit einem Mehrpreis über 50 € benötigen meine Freigabe.','Die Druckqualität und der zugesagte Liefertermin haben Vorrang. Bitte legen Sie die Begründung vor.'])),
   choice('ea-korrektur','order','Bestellung korrigieren','Die Freigabe liegt vor. Zwei aktive Bestellungen würden zu einer Doppelbeschaffung führen.','Wie korrigieren Sie den Vorgang?', ['Bei beiden Lieferanten bestellen','TextilNord stornieren und FairWear mit 60 × M sowie 60 × L beauftragen','TextilNord behalten und das Datum ändern'],1,'Ersatzbestellung PO-2481-B ausgeführt','TextilNord-Bestellung storniert; FairWear über 120 Stück à 15,60 € beauftragt.',{type:'erp',rows:[['PO-2481-A','TextilNord · Stornierung bestätigt'],['PO-2481-B','FairWear · 120 Stück'],['Gesamtpreis','1.872,00 €'],['Freigabe','Vorhanden']]}),
   choice('ea-final','mail','Neue Lieferbestätigung','FairWear meldet den verbindlichen Termin.','Wie schließen Sie den Vorgang ab?', ['Lieferzusage prüfen und Termin im ERP dokumentieren','Weitere 120 Hoodies zusätzlich bestellen','Bestätigung löschen'],0,'Liefertermin gesichert','FairWear bestätigt Mittwoch 11 Uhr. Der Liefertermin ist im Vorgang dokumentiert.',email('FairWear · Auftragsservice','PO-2481-B · Verbindliche Lieferzusage',['Wir bestätigen die Lieferung von 60 × M und 60 × L am Mittwoch um 11 Uhr.','Die Ware erfüllt die vereinbarten Druckanforderungen.']))
  ]
 },
 'einkauf-bonus':{
  dept:'einkauf',kind:'bonus',name:'Mengenrabatt oder Lagerplatz?',kicker:'BONUSMISSION',description:'Mengenrabatt gegen Lagerkapazität und Kapitalbindung abwägen.',caseNo:'BON-EK-01',needs:'120 Hoodie-Rohlinge',deadline:'Folgekollektion',xp:70,
  steps:[
   choice('eb-mail','mail','Verlockendes Sonderangebot','TextilNord bietet 300 Rohlinge zu 13,80 € pro Stück; der tatsächliche Bedarf liegt bei 120 Stück.','Was sollte zuerst geprüft werden?', ['Sofort 300 kaufen','Bedarf, Lagerkapazität und Kapitalbindung prüfen','Rabatt automatisch als Gewinn buchen'],1,'Bonusangebot geprüft','300 Stück mit Rabatt angeboten, Bedarf nur 120.',email('Lina Vogt · Einkaufsleitung','Sonderkonditionen für Folgewoche',['Bedarf: 120 Hoodies. 300 Stück kosten 13,80 € je Stück, 120 Stück kosten 15,60 € je Stück.','Bitte prüfen Sie Lagerkapazität und gebundenes Kapital.'])),
   choice('eb-lager','stock','Freie Lagerplätze prüfen','Im Lager sind noch 150 Plätze frei.','Passt die angebotene 300er-Lieferung vollständig hinein?', ['Ja','Nein, 150 Plätze fehlen','Lagerplatz ist für die Bestellung irrelevant'],1,'Lagerkapazität geprüft','150 Plätze frei; 300er-Bestellung würde 150 Plätze überschreiten.',{type:'metrics',items:[['Freie Plätze','150'],['Bedarf','120'],['Rabattmenge','300']]}),
   choice('eb-preis','vendors','Rabatt und Kapitalbindung','120 × 15,60 € = 1.872 €. 300 × 13,80 € = 4.140 €.','Welche Aussage ist zutreffend?', ['Die Großbestellung bindet weniger Kapital','Die Großbestellung bindet 2.268 € mehr Kapital','Der Stückpreis alleine entscheidet'],1,'Kostenfolgen bewertet','Großbestellung bindet 2.268 € zusätzlich und benötigt mehr Lagerfläche.',{type:'metrics',items:[['120 Stück','1.872 €'],['300 Stück','4.140 €'],['Mehrbindung','2.268 €']]}),
   choice('eb-entscheidung','order','Begründete Entscheidung','Dokumentieren Sie eine für CampusPrint wirtschaftlich vertretbare Lösung.','Wie lautet die Entscheidung?', ['120 Stück bedarfsgerecht bestellen und den Rabatt begründet ablehnen','300 Stück trotz fehlendem Lagerplatz bestellen','Keine Daten dokumentieren'],0,'Bonus abgeschlossen','120 Stück bestellt; Zielkonflikt Kosten, Liquidität und Lagerkapazität begründet.',{type:'erp',rows:[['Bestellmenge','120 Stück'],['Lagergrenze','150 Plätze frei'],['Entscheidung','Bedarfsgerechte Bestellung']]}),
  ]
 },
 'vertrieb-intro':{
  dept:'vertrieb',kind:'intro',name:'Kundenanfrage vollständig erfassen',kicker:'EINSTEIGEN',description:'Eine ungenaue E-Mail wird zu einer dokumentierten, vollständigen Kundenanfrage.',caseNo:'KA-1008',needs:'ca. 80 Abschluss-Hoodies',deadline:'Termin noch offen',xp:90,
  model:['Kundenanfrage erfassen','Angaben auf Vollständigkeit prüfen','Fehlende Angaben erfragen','Anfrage vollständig im CRM speichern'],gateway:['Angaben vollständig?'],
  steps:[
   choice('vi-mail','mail','Neue Anfrage im Kundenpostfach','Eine Schulklasse fragt Abschluss-Hoodies an. Die Angaben sind unvollständig.','Was sollte der Vertrieb zuerst tun?', ['Sofort verbindlich 80 Hoodies buchen','Benötigte Informationen und offene Fragen erfassen','Lieferantenrechnung auslösen'],1,'Kundenanfrage eingegangen','Schulklasse fragt ungefähr 80 Hoodies an; Größen, Motiv und verbindlicher Termin fehlen.',email('Klasse 11b · Schulsprecherin','Abschluss-Hoodies · Bitte Angebot',['Hallo CampusPrint, wir brauchen ungefähr 80 Hoodies für den Abschluss.','Das Motiv schicken wir noch. Wie teuer wäre das?'])) ,
   choice('vi-check','crm','Anfrage im CRM prüfen','Im CRM sind bisher nur „ca. 80 Stück“ und eine Kontaktadresse hinterlegt.','Ist die Kundenanfrage bereits vollständig?', ['Ja, eine ungefähre Stückzahl reicht','Nein, die genauen Größen, das Motiv und der Wunschtermin fehlen','Ja, das Motiv kann der Vertrieb ohne Rückfrage festlegen'],1,'Unvollständigkeit festgestellt','Exakte Menge, Größenaufteilung, Motivdatei und gewünschter Termin müssen erfragt werden.',{type:'crm',rows:[['Kundenkontakt','Klasse 11b'],['Menge','ca. 80'],['Größenverteilung','fehlt'],['Motiv','fehlt'],['Wunschtermin','fehlt']]}),
   choice('vi-chat','chat','Rückfrage und Kundenantwort','Die Schulsprecherin antwortet im Kundenchat mit den fehlenden Angaben.','Welche Antwort enthält die nötigen Informationen?', ['„Wir hätten gern irgendetwas Cooles.“','„80 Hoodies: 20 × S, 40 × M, 20 × L; Motivdatei liegt bei; Lieferung am 18.06.“','„Bitte einfach schon mal losschicken.“'],1,'Kundenangaben nachgefordert und erhalten','80 Hoodies (20 S, 40 M, 20 L), Motivdatei eingegangen, Wunschtermin 18.06.',{type:'chat',messages:[['Sie','Bitte bestätigen Sie Stückzahl, Größenverteilung, Druckmotiv und Wunschtermin.'],['Kundin','80 Stück: 20 × S, 40 × M, 20 × L. Motiv als PDF anbei. Lieferung gern am 18.06.']]}),
   form('vi-crm','crm','Kundenanfrage vollständig speichern','Dokumentieren Sie die bestätigte Menge und Aufteilung.','Welche Stückzahlen gehören ins CRM?', [{id:'s',label:'Größe S',type:'number'},{id:'m',label:'Größe M',type:'number'},{id:'l',label:'Größe L',type:'number'}],{s:'20',m:'40',l:'20'},'Vollständige Kundenanfrage gespeichert','80 Hoodies: 20 S, 40 M, 20 L; Motiv und Wunschtermin sind erfasst.',{type:'crm',rows:[['Status','Angaben vollständig'],['Motiv','PDF vorhanden'],['Wunschtermin','18.06.'],['Menge','80']]}),
  ]
 },
 'vertrieb-advanced':{
  dept:'vertrieb',kind:'advanced',name:'Sonderwunsch im Kundenauftrag',kicker:'PROZESSPROFI',description:'Mengenänderung, Sonderfarbe, neuer Preis und zwei mögliche Terminzusagen.',caseNo:'AU-1207',needs:'120 → 140 Hoodies',deadline:'Freitag oder Dienstag',xp:165,
  model:['Änderungswunsch erfassen','Menge und Sonderfarbe prüfen','Neupreis kalkulieren','Lieferfähigkeit prüfen','Alternativen anbieten','Kundenentscheidung prüfen','Auftrag gemäß Zusage aktualisieren','Auftragsbestätigung versenden'],gateway:['Änderung umsetzbar?', 'Kundenvariante gewählt?'],
  steps:[
   choice('va-mail','mail','Kunde ändert die Bestellung','Die Klasse möchte nach dem Angebot 20 Hoodies mehr und zusätzliche Sonderfarbe.','Wie gehen Sie mit der Änderung um?', ['Den alten Auftrag unverändert bestätigen','Änderung dokumentieren und Preis sowie Liefertermin erneut prüfen','Den Aufpreis ohne Prüfung verdoppeln'],1,'Änderungswunsch erfasst','Aus 120 werden 140 Hoodies. Davon 25 in Sonderfarbe (2 € Aufpreis je Stück).',email('Klasse 11b · Schulsprecherin','Änderung: Mehr Hoodies und Sonderfarbe',['Statt 120 benötigen wir 140 Hoodies. Bei 25 Stück wünschen wir die Sonderfarbe Mint.','Können wir den bisherigen Freitagstermin halten? Bitte nennen Sie den neuen Gesamtpreis.'])),
   form('va-kalkulation','crm','Auftragsänderung kalkulieren','Grundpreis 20 € je Hoodie. Für 25 Stück in Sonderfarbe fallen je 2 € Aufpreis an.','Wie lautet der neue Gesamtpreis in Euro?', [{id:'total',label:'Gesamtpreis (€)',type:'number'}],{total:'2850'},'Neupreis berechnet','140 × 20 € + 25 × 2 € = 2.850 € (vereinfachter Unterrichtsfall).',{type:'crm',rows:[['Bisheriger Auftrag','120 × 20 € = 2.400 €'],['Neue Menge','140'],['Sonderfarbe','25 × 2 €'],['Neuer Gesamtpreis','?']]}),
   choice('va-kapazitaet','planning','Lieferfähigkeit prüfen','Die Produktionsplanung meldet zwei mögliche Varianten.','Welche Aussage können Sie dem Kunden verbindlich mitteilen?', ['140 Hoodies sicher bis Freitag','140 Hoodies erst Dienstag; 120 Hoodies weiterhin Freitag','140 Hoodies werden ohne Rücksprache am Montag geliefert'],1,'Terminmöglichkeiten geprüft','Für 140 Hoodies ist Dienstag möglich, für 120 Hoodies Freitag.',{type:'metrics',items:[['Freitag','120 Hoodies'],['Dienstag','140 Hoodies'],['Neue Kalkulation','2.850 €']]}),
   branch('va-alternativen','chat','Dem Kunden Optionen anbieten','Beide Varianten sind im Unterrichtsfall nach Rücksprache mit dem Kunden akzeptabel.','Welche verbindliche Alternative wählen Sie gemeinsam mit dem Kunden?', [
     {label:'140 Hoodies inkl. 25 Sonderfarben für 2.850 € am Dienstag',value:'full',log:'Kunde nimmt 140 Hoodies mit Sonderfarbe zum Dienstagstermin an.'},
     {label:'120 Hoodies ohne Zusatzfarbe für 2.400 € am Freitag',value:'standard',log:'Kunde verzichtet auf Änderung und bestätigt 120 Hoodies für Freitag.'}
   ],'Kundenvariante abgestimmt','Kundenentscheidung wird verbindlich festgehalten.',{type:'chat',messages:[['Sie','Für 140 Stück inkl. Sonderfarbe benötigen wir bis Dienstag. Alternativ bleiben 120 Stück bis Freitag möglich.'],['Kundin','Danke! Bitte dokumentieren Sie die gemeinsam gewählte Variante verbindlich.']]}),
   choice('va-abschluss','crm','CRM und Auftragsbestätigung','Die gewählte Kundenvariante muss zum Angebot und zum Produktionsplan passen.','Was gehört zum Abschluss?', ['Alte Menge und alten Termin ungeprüft stehen lassen','Auftrag anhand der Kundenwahl aktualisieren und passende Bestätigung versenden','Der Kundin die Rechnung eines Lieferanten weiterleiten'],1,'Auftrag verbindlich bestätigt','CRM und schriftliche Auftragsbestätigung enthalten die gewählte Menge, den Preis und Termin.',{type:'crm',dynamic:true}),
  ]
 },
 'vertrieb-bonus':{
  dept:'vertrieb',kind:'bonus',name:'Reklamation richtig aufnehmen',kicker:'BONUSMISSION',description:'Eine Reklamation sachlich aufnehmen, Ursache klären und passende Lösung anbieten.',caseNo:'REK-202',needs:'25 fehlerhafte Hoodies',deadline:'Kundenrückmeldung',xp:70,
  steps:[
   choice('vb-mail','mail','Kunde reklamiert Druckqualität','Bei 25 Hoodies scheint sich der Druck nach dem Waschen zu lösen.','Wie beginnt eine professionelle Reklamationsbearbeitung?', ['Sofort ablehnen','Reklamation erfassen und Informationen anfordern','Den Kunden öffentlich kritisieren'],1,'Reklamation aufgenommen','25 möglicherweise fehlerhafte Drucke gemeldet.',email('Klasse 12a · Klassenleitung','Reklamation zu 25 Hoodies',['Nach der ersten Wäsche löst sich der Druck auf 25 Hoodies.','Bitte teilen Sie uns mit, wie wir weiter vorgehen sollen.'])),
   choice('vb-crm','crm','Reklamation dokumentieren','Ein Reklamationsvorgang muss die betroffenen Artikel und Belege enthalten.','Welche Information wird benötigt?', ['Bestellnummer, Fotos, betroffene Menge und Fehlerbeschreibung','Nur Lieblingsfarbe der Kundin','Ausschließlich die Handynummer'],0,'Reklamationsdaten gesichert','Bestellnummer, 25 Stück, Fehlerbeschreibung und Fotos aufgenommen.',{type:'crm',rows:[['Vorgang','REK-202'],['Fehler','Druck löst sich'],['Menge','25 Stück'],['Fotos','angefordert']]}),
   choice('vb-qa','planning','Rückmeldung der Qualitätsprüfung','Die Qualitätsprüfung bestätigt einen Produktionsfehler; Nachdruck ist möglich.','Was bieten Sie nach Abstimmung mit der Kundin an?', ['Abwarten ohne Rückmeldung','Geeignete Nachbesserung oder Ersatzlieferung anbieten','Reklamation im CRM löschen'],1,'Qualitätsergebnis eingeholt','Produktionsfehler bestätigt; Ersatzlieferung ist möglich.',{type:'metrics',items:[['Betroffen','25 Stück'],['Prüfergebnis','Produktionsfehler'],['Option','Ersatz/Nachdruck']]}),
   choice('vb-done','chat','Lösung verbindlich zusagen','Die Kundin stimmt einer Ersatzlieferung zu.','Wie schließen Sie den Vorgang?', ['Ersatzlieferung bestätigen und Reklamationsstatus aktualisieren','Den Auftrag ohne Dokumentation vergessen','Eine zusätzliche Gebühr ohne Vereinbarung erheben'],0,'Bonus abgeschlossen','Ersatzlieferung für 25 Hoodies bestätigt und Fall dokumentiert.',{type:'chat',messages:[['Sie','Wir entschuldigen uns. Die Qualitätssicherung hat den Fehler bestätigt. Wir bieten Ersatz an.'],['Kundin','Vielen Dank. Eine Ersatzlieferung ist für uns in Ordnung.']]}),
  ]
 }
};
Object.assign(CASES,MORE_CASES);
applyUpgrades(CASES);
export const CASE_ORDER={einkauf:['einkauf-intro','einkauf-advanced','einkauf-bonus'],vertrieb:['vertrieb-intro','vertrieb-advanced','vertrieb-bonus'],...MORE_CASE_ORDER};
export const CASE_IDS=Object.keys(CASES);
export function emptyRun(){return {attempt:0,solutionUsed:false,stage:'play',step:0,completed:false,helpUsed:false,helpLevel:0,labels:{},choices:{},logs:[]};}
export function freshGame(){return {version:7,department:'einkauf',activeId:null,quiz:{einkauf:{idx:0,skipped:0,done:false},vertrieb:{idx:0,skipped:0,done:false},personal:{idx:0,skipped:0,done:false},buchhaltung:{idx:0,skipped:0,done:false},produktion:{idx:0,skipped:0,done:false}},runs:Object.fromEntries(CASE_IDS.map(k=>[k,emptyRun()])),score:0,coins:0,streak:0,achievements:[],outfit:'classic',ownedOutfits:['classic'],rewarded:[],player:{x:51,y:82}};}
export function sanitizeText(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
export function progressCount(game){return CASE_IDS.filter(id=>game.runs?.[id]?.completed).length;}
export function currentRun(game){return game.activeId&&game.runs?.[game.activeId]||null;}
export function percentage(game,id){const c=CASES[id],r=game.runs?.[id]||emptyRun();return r.completed?100:Math.min(96,Math.round((r.step+(r.stage==='play'?0:r.stage==='map'||r.stage==='paper'?0.75:0))/Math.max(1,c.steps.length+0.75)*100));}

// Vollständig abgeschlossene alte Fälle bleiben erhalten; begonnene Fälle werden proportional
// auf den erweiterten Ablauf umgerechnet. Protokolle und Einzel-Reset bleiben erhalten.
export const V4_LENGTHS={'einkauf-intro':4,'einkauf-advanced':8,'einkauf-bonus':4,'vertrieb-intro':4,'vertrieb-advanced':5,'vertrieb-bonus':4,'personal-intro':4,'personal-advanced':5,'personal-bonus':4,'buchhaltung-intro':4,'buchhaltung-advanced':6,'buchhaltung-bonus':4,'produktion-intro':4,'produktion-advanced':6,'produktion-bonus':4};
export function upgradeGame(previous){
 if(!previous||![3,4,5,6].includes(previous.version))return previous;
 const result=JSON.parse(JSON.stringify(previous));
 result.version=7;
 if(previous.version===6)return result; // Bestehende V6-Fälle und Protokolle ohne Reset übernehmen.
 for(const [id,r] of Object.entries(result.runs||{})){
  const old=V4_LENGTHS[id],now=CASES[id]?.steps.length;if(!old||!now)continue;
  if(previous.version===5){if(CASES[id]?.kind==='advanced'&&!r.completed){r.step=0;r.stage='play';r.logs=[];r.choices={};r.labels={};r.helpLevel=0;r.helpUsed=false;r.solutionUsed=false;}continue;}
  if(!r.completed&&r.stage==='play')r.step=Math.min(now-1,Math.round((Number(r.step)||0)*now/old));
  if(!r.completed&&r.stage==='map')r.labels={};
  r.solutionUsed=!!r.solutionUsed;
 }
 return result;
}
