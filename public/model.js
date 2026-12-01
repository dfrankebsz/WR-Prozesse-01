/** Fachliche Spieldaten. Die Fälle spielen im fiktiven Betrieb CampusPrint. */
export const REQUIRED = Object.freeze({m:100,l:80,deadline:'Mittwoch, 14:00 Uhr',order:'CP-2481'});
export const INVENTORY = Object.freeze([
  {id:'black-m',article:'Hoodie Basic · Schwarz · M',stock:50,reserved:10,relevant:true},
  {id:'black-l',article:'Hoodie Basic · Schwarz · L',stock:35,reserved:15,relevant:true},
  {id:'black-s',article:'Hoodie Basic · Schwarz · S',stock:24,reserved:0,relevant:false},
  {id:'blue-m',article:'Hoodie Basic · Blau · M',stock:75,reserved:5,relevant:false},
  {id:'white-l',article:'Hoodie Basic · Weiß · L',stock:60,reserved:0,relevant:false},
]);
export const OFFERS = Object.freeze([
  {id:'nord',name:'TextilNord',price:14.90,date:'Di., 15:00',dateFinal:'Do., 10:00',quality:true,quantity:true,status:'Angebot: unverbindliche Lieferprognose'},
  {id:'fair',name:'FairWear',price:15.60,date:'Mi., 11:00',dateFinal:'Mi., 11:00',quality:true,quantity:true,status:'Lieferfenster schriftlich zugesichert'},
  {id:'budget',name:'BudgetTex',price:13.80,date:'Di., 10:00',dateFinal:'Di., 10:00',quality:false,quantity:true,status:'Druckeignung nicht nachgewiesen'}
]);
export const QUIZ = Object.freeze([
  {q:'Wofür ist die Einkaufsabteilung hauptsächlich zuständig?',a:['Materialien und Waren für das Unternehmen beschaffen','Die Hoodies an Kunden verkaufen','Rechnungen im Hauptbuch buchen'],correct:0,why:'Der Einkauf sorgt für die bedarfsgerechte Versorgung mit Materialien, Waren und Dienstleistungen.'},
  {q:'Was zählt zu den Kernaufgaben des Einkaufs?',a:['Druckmotive gestalten','Lieferantenangebote vergleichen','Lohnabrechnungen erstellen'],correct:1,why:'Zum Einkauf gehören unter anderem Bedarfsermittlung, Angebotsvergleich und Bestellungen.'},
  {q:'Welches Ziel muss der Einkauf neben niedrigen Kosten verfolgen?',a:['Immer die größte Bestellmenge wählen','Materialversorgung zuverlässig sicherstellen','Alle Lieferanten jährlich austauschen'],correct:1,why:'Ein niedriger Preis hilft nicht, wenn Material in falscher Qualität oder zu spät ankommt.'},
  {q:'Welche Berufsbezeichnung gehört zum Einkauf?',a:['Einkaufsdisponent/in','Key-Account-Manager/in','Qualitätsprüfer/in'],correct:0,why:'Die Einkaufsdisposition plant Bestellmengen und Liefertermine.'}
]);
export const STATIONS = Object.freeze([
  {id:'mail',name:'Posteingang',icon:'✉',x:19,y:74,approach:{x:26,y:83},subtitle:'Interne E-Mails'},
  {id:'stock',name:'Lagerterminal',icon:'▤',x:83,y:79,approach:{x:73,y:84},subtitle:'Verfügbare Bestände'},
  {id:'vendors',name:'Lieferanten',icon:'◇',x:47,y:29,approach:{x:48,y:67},subtitle:'Angebotsvergleich'},
  {id:'order',name:'Bestellsystem',icon:'▣',x:73,y:47,approach:{x:66,y:75},subtitle:'ERP / Bestellungen'},
  {id:'bpmn',name:'BPMN-Werkbank',icon:'⌘',x:46,y:82,approach:{x:46,y:87},subtitle:'Prozess modellieren'}
]);
export const PHASES = Object.freeze([
  {id:'quiz',name:'Wissenscheck',short:'Wiederholung UE 1',kicker:'01 / Einarbeitung'},
  {id:'intro',name:'Bedarf ermitteln',short:'Einfacher Prozess',kicker:'02 / Einführungsprozess'},
  {id:'map',name:'BPMN zuordnen',short:'Drag & Drop',kicker:'03 / BPMN-Grundlagen'},
  {id:'advanced',name:'Lieferung sichern',short:'Anspruchsvoller Prozess',kicker:'04 / Fallbearbeitung'},
  {id:'paper',name:'BPMN auf Papier',short:'Selbst modellieren',kicker:'05 / Einzelarbeit'}
]);
export const INTRO_STEPS = Object.freeze([
  {station:'mail',title:'Neue Bedarfs-E-Mail',question:'Was sollte der Einkauf als Erstes tun?',options:['Sofort 180 Hoodies bestellen','Im Lager den tatsächlich verfügbaren Bestand prüfen','Die Rechnung für den Kunden ausstellen'],correct:1,why:'Bevor bestellt wird, muss geprüft werden, welche passenden Artikel bereits frei verfügbar sind.',log:'Bedarfsmeldung erhalten: 100 schwarze Hoodies M und 80 schwarze Hoodies L; Lieferfrist Mittwoch, 14 Uhr.'},
  {station:'stock',title:'Bestand prüfen',question:'Reicht der verfügbare Bestand für den Auftrag?',options:['Ja, weil insgesamt viele Hoodies im Lager liegen','Nein. Nur passende Artikel in den benötigten Größen zählen.','Ja, wenn reservierte Ware mitgezählt wird'],correct:1,why:'Reservierte Ware steht für diesen Auftrag nicht zur Verfügung. Andere Farben oder Größen zählen nicht.',log:'Passenden freien Bestand geprüft: 40 schwarze Hoodies M und 20 schwarze Hoodies L.'},
  {station:'stock',title:'Fehlmenge berechnen',question:'Welche Nachbestellmengen ergeben sich aus dem Auftrag?',options:['60 × M und 60 × L (insgesamt 120)','50 × M und 45 × L (insgesamt 95)','100 × M und 80 × L (insgesamt 180)'],correct:0,why:'M: 100 − (50 − 10) = 60. L: 80 − (35 − 15) = 60. Insgesamt fehlen 120.',log:'Fehlmengen berechnet: 60 × M und 60 × L, insgesamt 120 Hoodies.'},
  {station:'order',title:'Bedarfsliste erstellen',question:'Wie dokumentieren Sie das Ergebnis für den weiteren Einkauf?',options:['Nur „180 Hoodies“ ohne Größen und Termin eintragen','Bedarfsliste: 60 × M und 60 × L, schwarz, druckgeeignet, spätestens Mittwoch 14 Uhr','Alle verfügbaren Lagerartikel nachbestellen'],correct:1,why:'Die Bedarfsliste hält Artikel, Größen, fehlende Mengen, Qualitätsanforderung und Termin fest.',log:'Bedarfsliste angelegt: 60 × M und 60 × L, Farbe Schwarz, geprüft druckgeeignet, Mi 14 Uhr.'}
]);
export const ADV_STEPS = Object.freeze([
  {station:'mail',title:'Beschaffungsauftrag',task:'Welche Handlung folgt auf die freigegebene Bedarfsliste?'},
  {station:'vendors',title:'Lieferanten vergleichen',task:'Wählen Sie unter den Angeboten einen geeigneten Startlieferanten.'},
  {station:'order',title:'Bestellung erstellen',task:'Erstellen Sie die Bestellung mit den benötigten Größen und Mengen.'},
  {station:'mail',title:'Bestellbestätigung prüfen',task:'Prüfen Sie die tatsächliche, schriftliche Lieferbestätigung.'},
  {station:'vendors',title:'Alternative beurteilen',task:'Welche Alternative sichert den Termin und die Druckeignung?'},
  {station:'mail',title:'Mehrkosten freigeben lassen',task:'Prüfen Sie, ob der höhere Bestellwert freigegeben werden muss.'},
  {station:'order',title:'Bestellung korrigieren',task:'Stornieren Sie die alte Bestellung und beauftragen Sie die Alternative.'}
]);
export const INTRO_TASKS = Object.freeze([
  {id:'a',text:'Auftragsmengen erfassen'},
  {id:'b',text:'Verfügbaren Bestand prüfen'},
  {id:'c',text:'Fehlmengen berechnen'},
  {id:'d',text:'Bedarfsliste erstellen'}
]);
export const ADV_TASKS = Object.freeze([
  {id:'a',text:'Lieferangebote vergleichen'},
  {id:'b',text:'Lieferant auswählen'},
  {id:'c',text:'Bestellung versenden'},
  {id:'d',text:'Bestellbestätigung prüfen'},
  {id:'e',text:'Liefertermin dokumentieren'},
  {id:'f',text:'Alternative prüfen'},
  {id:'g',text:'Mehrpreis prüfen und Freigabe einholen'},
  {id:'h',text:'Alte Bestellung stornieren und neu bestellen'}
]);
export function freeStock(row){return row.stock-row.reserved;}
export function missingBySize(){return {m:REQUIRED.m-freeStock(INVENTORY[0]),l:REQUIRED.l-freeStock(INVENTORY[1])};}
export function orderTotal(price,quantity=120){return Math.round(price*quantity*100)/100;}
export function isViableOffer(offer){return offer.quality && offer.quantity && offer.dateFinal!=='Do., 10:00';}
export function newGame(){return {version:2,phase:'welcome',quizIndex:0,quizSkipped:0,introStep:0,advancedStep:0,score:0,coins:0,streak:0,achievements:[],outfit:'classic',ownedOutfits:['classic'],activity:[],introMap:{},helpMap:{},helpPrompt:0,approvalGranted:false,finalMail:false,helpUsed:false,helpFinished:false,paperFinished:false,bonusUnlocked:false,bonusStep:0,bonusFinished:false,player:{x:51,y:82},gameTime:0};}
export const BONUS_STEPS=Object.freeze([
  {station:'mail',title:'Bonusauftrag · Günstig auf Vorrat?',hint:'Prüfen Sie die Bedarfs-E-Mail für die Folgewoche.'},
  {station:'stock',title:'Lagerkapazität kontrollieren',hint:'Schauen Sie auf freie Plätze und bereits reservierte Stellflächen.'},
  {station:'vendors',title:'Mengenrabatt abwägen',hint:'Vergleichen Sie Ersparnis, Kapitalbindung und Lagerplatz.'},
  {station:'order',title:'Einkaufsentscheidung festhalten',hint:'Dokumentieren Sie eine begründete Bestellung.'}
]);
export const STORAGE_KEY='campusprint-prozesswelt-einkauf-v2';
