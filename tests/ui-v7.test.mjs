import test from 'node:test';
import assert from 'node:assert/strict';
import {freshGame,STORAGE_KEY,CASES} from '../public/cases.js';
import {helpForStep,STEP_HINTS} from '../public/help-content.js';

// Miniatur-DOM für tatsächliche Ereignishandler. Es ersetzt keine echte visuelle Browserprüfung.
class Classes{constructor(v=''){this.list=new Set(String(v).split(/\s+/).filter(Boolean))}add(x){this.list.add(x)}remove(x){this.list.delete(x)}toggle(x,b){if(b===undefined)b=!this.list.has(x);b?this.list.add(x):this.list.delete(x);return b}contains(x){return this.list.has(x)}}
const idCache=new Map(),storage=new Map();let actionElement=null,formValues={};
class Element{
 constructor({id='',cls='',dataset={},name='',tag='div'}={}){this.id=id;this.tagName=tag.toUpperCase();this.dataset=dataset;this.name=name;this.classList=new Classes(cls);this.style={};this.textContent='';this.value='';this.disabled=false;this.onclick=null;this._html='';this.children=[];this.ownerDocument=null;}
 set innerHTML(v){this._html=String(v);this.children=scan(this._html);if(this.id==='modalContent')actionElement=this.children.find(e=>e.classList.contains('game-actions'))||null;}
 get innerHTML(){return this._html}
 set className(v){this.classList=new Classes(v)}get className(){return [...this.classList.list].join(' ')}
 setAttribute(){}addEventListener(){}focus(){}scrollIntoView(){}append(...args){this.children.push(...args)}select(){}
 querySelector(q){if(q==='button:not(:disabled),input')return this.children.find(x=>x.tagName==='BUTTON'||x.tagName==='INPUT')||null;return this.children.find(x=>x.classList.contains(q.slice(1)))||null}
 querySelectorAll(q){if(q==='[data-move]')return this.children.filter(x=>x.dataset.move);return this.children}
}
function scan(html){const all=[],rx=/<(button|input|form|div|span|section|details|textarea|select)\b([^>]*)>/g;
 for(const match of html.matchAll(rx)){const tag=match[1],attr=match[2],id=attr.match(/\bid="([^"]+)"/)?.[1]||'',cls=attr.match(/\bclass="([^"]+)"/)?.[1]||'',name=attr.match(/\bname="([^"]+)"/)?.[1]||'',dataset={};for(const m of attr.matchAll(/\bdata-([\w-]+)="([^"]+)"/g))dataset[m[1].replace(/-([a-z])/g,(_,x)=>x.toUpperCase())]=m[2];if(id||Object.keys(dataset).length||cls.includes('game-actions')){const e=new Element({id,cls,name,tag,dataset});if(id)idCache.set(id,e);all.push(e)}}
 return all}
const $=id=>{if(!idCache.has(id))idCache.set(id,new Element({id}));return idCache.get(id)};
function selector(selector){if(selector==='.game-actions')return actionElement;const all=[...new Set([...idCache.values(),...['caseCards','journey','departmentTabs','stationDock','hotspots','modalContent','touchPad'].flatMap(id=>$(id).children),...(actionElement?.children||[])])];if(selector.includes('data-')){const key=selector.match(/data-([\w-]+)/)?.[1]?.replace(/-([a-z])/g,(_,x)=>x.toUpperCase());return all.filter(e=>e.dataset?.[key]!==undefined)}return []}
const doc={getElementById:$,querySelectorAll:selector,querySelector:s=>selector(s)};
globalThis.document=doc;globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)};
globalThis.requestAnimationFrame=()=>{};
Object.defineProperty(globalThis,'navigator',{configurable:true,value:{clipboard:{writeText:async()=>{}}}});
globalThis.FormData=class{constructor(){this.entries=Object.entries(formValues)}[Symbol.iterator](){return this.entries[Symbol.iterator]()}};
globalThis.confirm=()=>true;
function select(id){const e=selector('[data-select-case]').find(x=>x.dataset.selectCase===id);assert.ok(e,'Prozess verfügbar: '+id);e.onclick()}
function department(id){const e=selector('[data-department]').find(x=>x.dataset.department===id);assert.ok(e);e.onclick()}
function stepStation(id){const e=selector('[data-open-station]').find(x=>x.dataset.openStation===id);assert.ok(e,'Station verfügbar: '+id);e.onclick();assert.equal($('modalRoot').classList.contains('hidden'),false)}
function correct(index){const e=selector('[data-answer]').find(x=>Number(x.dataset.answer)===index);assert.ok(e,'Antwort '+index+' sichtbar');e.onclick();assert.equal(typeof $('nextCaseStep').onclick,'function','Fortsetzen-Schaltfläche muss verfügbar sein');$('nextCaseStep').onclick()}
function field(values){formValues=values;assert.equal(typeof $('caseForm').onsubmit,'function');$('caseForm').onsubmit({preventDefault(){}});assert.equal(typeof $('nextCaseStep').onclick,'function');$('nextCaseStep').onclick()}
const current=()=>JSON.parse(storage.get(STORAGE_KEY));

const state=()=>JSON.parse(storage.get(STORAGE_KEY));
function solveStep(s,choiceIndex=0){
 stepStation(s.station);
 const start=state().runs[gameActive()];
 const prevMarkup=$('modalContent').innerHTML;
 assert.equal(typeof $('stepHint').onclick,'function','Jede Aufgabe hat Hinweis-Button: '+s.id);
 $('stepHint').onclick();
 assert.ok($('supportPanel').innerHTML.includes(STEP_HINTS[s.id]),'Individueller Hinweis: '+s.id);
 assert.ok($('supportPanel').innerHTML.includes('Begriffe kurz erklärt'),'Begriffshilfe: '+s.id);
 assert.ok(helpForStep(s,CASES[gameActive()].dept).terms.length>0,'Fachbegriffe vorhanden: '+s.id);
 $('supportClose').onclick();
 assert.equal($('supportPanel').classList.contains('hidden'),true,'Hinweis geschlossen: '+s.id);
 $('reviewSteps').onclick();
 assert.ok($('supportPanel').innerHTML.includes('Bisherige Schritte'),'Rückblick vorhanden: '+s.id);
 assert.ok($('supportPanel').innerHTML.includes(CASES[gameActive()].name),'Nur aktueller Prozess: '+s.id);
 if(start.logs.length){
  assert.ok($('supportPanel').innerHTML.includes('Damals gefragt:'),'Alte Originalfrage sichtbar: '+s.id);
  assert.ok($('supportPanel').innerHTML.includes('Im Protokoll festgehalten'),'Früheres Ergebnis sichtbar: '+s.id);
 }
 $('supportClose').onclick();
 assert.equal($('modalContent').innerHTML,prevMarkup,'Aktuelle Aufgabe bleibt bestehen: '+s.id);
 assert.equal(state().runs[gameActive()].step,start.step,'Hinweis und Rückblick verändern den Fortschritt nicht: '+s.id);
 if(s.type==='form')field(s.answers);
 else if(s.type==='branch'){
  const button=selector('[data-answer]').find(x=>Number(x.dataset.answer)===choiceIndex);
  assert.ok(button,'Alternativweg vorhanden');button.onclick();
  assert.equal(typeof $('nextCaseStep').onclick,'function','Fortsetzen nach Verzweigung');$('nextCaseStep').onclick();
 }else{const r=state().runs[gameActive()];const v=s.variants?.[r.choices[s.variants.key]];correct(v?.correct??s.correct);}
}
function solveMapping(c,useFallback=false){
 assert.ok($('modalContent').innerHTML.includes('bpmn-scroll'),'BPMN mit horizontalem Scrollen');
 assert.ok($('modalContent').innerHTML.includes('bpmn-select-fallback'),'Fallback vorhanden');
 assert.equal(selector('[data-slot]').length,c.model.length);
 for(let i=0;i<c.model.length;i++){
  const tile=selector('[data-tile]').find(x=>x.dataset.tile===String(i));
  const slot=selector('[data-slot]').find(x=>x.dataset.slot===String(i));
  assert.ok(tile&&slot,'BPMN-Zuordnung T'+(i+1));
  if(i===1){const transfer={getData:()=>String(i),dropEffect:''};slot.ondrop({preventDefault(){},dataTransfer:transfer})}
  else if(useFallback&&i===2){const el=selector('[data-select-slot]').find(x=>x.dataset.selectSlot===String(i));assert.ok(el);el.value=String(i);el.onchange();}
  else{tile.onclick();slot.onclick();}
 }
 assert.equal(Object.keys(state().runs[gameActive()].labels).length,c.model.length);
 $('bpmnCheck').onclick();assert.equal(state().runs[gameActive()].completed,true);
 $('bpmnCheck').onclick();
}
const gameActive=()=>state().activeId;
function playUntilDone(caseId,alternative=false){
 const c=CASES[caseId],visits={};let limit=0;
 while(state().runs[caseId].stage==='play'&&limit++<24){
  const r=state().runs[caseId],s=c.steps[r.step];assert.ok(s,caseId+' Schritt fehlt');
  const branchIndex=s.type==='branch'&&alternative&&!(s.id==='pa-voll'&&(visits[s.id]||0)>0)?1:0;
  solveStep(s,branchIndex);
  visits[s.id]=(visits[s.id]||0)+1;
 }
 assert.ok(limit<24,caseId+' Prozessschleife ohne Ende');
 return visits;
}


test('alle 15 Fallabläufe einschließlich Forms, Alternativen, BPMN-Drop, Touch-Fallback und Papiermodellierung',async()=>{
 $('modalRoot').classList.add('hidden');$('accountShade').classList.add('hidden');
 await import('../public/game.js?smoke=v7');
 assert.ok($('modalContent').innerHTML.includes('Wie bearbeiten Sie den Kurs?'),'Geräteauswahl beim Kursstart');
 $('choosePhone').onclick();assert.equal($('app').dataset.device,'phone');assert.equal(storage.get('campusprint-device-v6'),'phone');
 $('deviceSwitch').onclick();$('chooseDesktop').onclick();assert.equal($('app').dataset.device,'desktop');
 $('deviceSwitch').onclick();$('choosePhone').onclick();assert.equal($('app').dataset.device,'phone');
 for(const [caseId,c] of Object.entries(CASES)){
  department(c.dept);select(caseId);
  assert.equal(gameActive(),caseId);
  const visits=playUntilDone(caseId);
  const r=state().runs[caseId];assert.ok(r.logs.length>=c.steps.length&&r.logs.length<=8,caseId+' 6–8 Protokolleinträge');
  if(['einkauf-advanced','produktion-advanced'].includes(caseId))assert.ok(Object.values(visits).some(v=>v>1),caseId+' wirkliche Wiederholung');
  if(c.kind==='intro'){
   assert.equal(r.stage,'map');solveMapping(c,caseId==='einkauf-intro');
  }else if(c.kind==='advanced'){
   assert.equal(r.stage,'paper');
   $('paperHelp').onclick();assert.ok($('modalContent').innerHTML.includes('Sind Sie wirklich sicher'));
   $('helpNext').onclick();assert.ok($('modalContent').innerHTML.includes('Letzte Entscheidung'));
   $('helpOpen').onclick();assert.equal(selector('[data-slot]').length,c.model.length,'Hilfe zeigt Zuordnungsfelder');
   assert.equal(state().runs[caseId].completed,false,'Hilfe schließt Prozess nicht ab');
   $('modalClose').onclick();$('primaryAction').onclick();
   $('paperDone').onclick();assert.equal(state().runs[caseId].completed,true);
  }else assert.equal(r.completed,true);
  assert.ok(state().runs[caseId].logs.length>=c.steps.length);
 }
 assert.equal(Object.values(state().runs).filter(x=>x.completed).length,15);
 $('logButton').onclick();
 for(const c of Object.values(CASES))assert.ok($('modalContent').innerHTML.includes(c.name),'Alle Protokolle sortiert '+c.name);
 $('modalClose').onclick();
});

test('Lösungsanzeige: zweistufige Rückfrage, kein automatisches Bestehen, sichtbare BPMN-Tätigkeiten und Lehrerflag',()=>{
 department('einkauf');select('einkauf-intro');
 $('finishRestart').onclick();
 const c=CASES['einkauf-intro'];
 stepStation(c.steps[0].station);
 $('stepSolution').onclick();assert.ok($('modalContent').innerHTML.includes('1 VON 2'));
 $('solutionNext').onclick();assert.ok($('modalContent').innerHTML.includes('2 VON 2'));
 $('solutionConfirm').onclick();assert.ok($('modalContent').innerHTML.includes('Richtige Lösung'));
 assert.equal(state().runs['einkauf-intro'].solutionUsed,true);
 assert.equal(state().runs['einkauf-intro'].step,0,'Lösung löst keine Aufgabe');
 $('solutionReturn').onclick();
 for(const s of c.steps)solveStep(s);
 $('bpmnSolution').onclick();assert.ok($('modalContent').innerHTML.includes('BPMN'));
 assert.equal(state().runs['einkauf-intro'].completed,false,'Lösung löst keine Zuordnung');
 $('solutionReturn').onclick();
 solveMapping(c);
 assert.equal(state().runs['einkauf-intro'].completed,true);
 $('finishSolution').onclick();assert.ok($('modalContent').innerHTML.includes('Lösungsvergleich'));
});

test('Buchhaltung: beide gültigen Reaktionen werden korrekt als ausgeglichen oder offen dokumentiert',()=>{
 department('buchhaltung');select('buchhaltung-advanced');
 $('primaryAction').onclick();$('finishRestart').onclick();
 const c=CASES['buchhaltung-advanced'];
 for(const s of c.steps)solveStep(s,0);
 const paid=state().runs['buchhaltung-advanced'];
 assert.equal(paid.choices['ba-rueckmeldung'],'paid');
 assert.ok(paid.logs.some(l=>l.detail.includes('ausgeglichen')));
 $('paperDone').onclick();$('finishRestart').onclick();
 for(const s of c.steps)solveStep(s,s.id==='ba-rueckmeldung'?1:0);
 const ext=state().runs['buchhaltung-advanced'];
 assert.equal(ext.choices['ba-rueckmeldung'],'extension');
 assert.ok(ext.logs.some(l=>l.detail.includes('600 € offen')));
 assert.equal(ext.stage,'paper');
});

test('Einzelfall-Reset erhält andere Fälle, Wissenscheck kann übersprungen werden',()=>{
 department('vertrieb');select('vertrieb-bonus');
 assert.ok(state().runs['produktion-intro'].completed);
 $('primaryAction').onclick();$('finishRestart').onclick();
 assert.equal(state().runs['vertrieb-bonus'].step,0);
 assert.equal(state().runs['produktion-intro'].completed,true);
 $('quizOpen').onclick();$('quizSkipOne').onclick();$('quizSkipAll').onclick();
 assert.equal(state().quiz.vertrieb.done,true);
});

test('sämtliche alternativen Entscheidungswege und Fehlversuche in allen 15 Prozessen',()=>{
 for(const [caseId,c] of Object.entries(CASES)){
  department(c.dept);select(caseId);
  $('primaryAction').onclick();$('finishRestart').onclick();
  const first=c.steps[0];assert.equal(first.type,'choice');
  stepStation(first.station);
  const wrongIndex=first.correct===0?1:0;
  const wrong=selector('[data-answer]').find(x=>Number(x.dataset.answer)===wrongIndex);
  assert.ok(wrong,'Falsche Antwort testbar');wrong.onclick();
  assert.equal(state().runs[caseId].step,0,'Falsche Antwort darf nicht fortschreiten: '+caseId);
  assert.equal($('answerFeedback').classList.contains('bad'),true,'Falsche Antwort muss begründet korrigierbar sein');
  correct(first.correct);
  const visits={};let iterations=0;
  while(state().runs[caseId].stage==='play'&&iterations++<24){
   const r0=state().runs[caseId],s=c.steps[r0.step];assert.ok(s);
   if(s.type==='form'){
    stepStation(s.station);
    const invalid=Object.fromEntries(Object.entries(s.answers).map(([k,v])=>[k,String(Number(v)+1)]));
    formValues=invalid;$('caseForm').onsubmit({preventDefault(){}});
    assert.equal(state().runs[caseId].step,r0.step,'Falsche Berechnung darf nicht übernommen werden');
    field(s.answers);
   }else{
    const index=s.type==='branch'&&!(s.id==='pa-voll'&&(visits[s.id]||0)>0)?1:0;
    solveStep(s,index);
   }
   visits[s.id]=(visits[s.id]||0)+1;
  }
  assert.ok(iterations<24,caseId+' Alternative mit begrenzten Wiederholungen');
  const r=state().runs[caseId];assert.ok(r.logs.length>=c.steps.length&&r.logs.length<=8,caseId+' vollständige Protokollierung aller Varianten');
  for(const s of c.steps.filter(s=>s.type==='branch')){
   if(s.id==='pa-voll')assert.ok(r.logs.some(x=>x.detail.includes('Nachforderung')||x.detail.includes('Nachweis')), 'Personal: Nachforderung im Loop');
   else assert.equal(r.choices[s.id],s.options[1].value,'Alternative gespeichert: '+caseId+'/'+s.id);
  }
  assert.equal(r.stage,c.kind==='intro'?'map':c.kind==='advanced'?'paper':'done');
 }
});


test('Einkauf PO-2481-A: abgeschlossene Lieferantenprüfung mit Größenmengen im Rückblick',()=>{
 department('einkauf');select('einkauf-advanced');
 $('primaryAction').onclick();$('finishRestart').onclick();
 const c=CASES['einkauf-advanced'];
 stepStation(c.steps[0].station);correct(c.steps[0].correct);
 assert.equal(state().runs['einkauf-advanced'].step,1);
 stepStation(c.steps[1].station);
 assert.ok($('modalContent').innerHTML.includes('Bestellung PO-2481-A erstellen'));
 $('reviewSteps').onclick();
 const history=$('supportPanel').innerHTML;
 assert.ok(history.includes('60 schwarze Hoodies in M und 60 in L'),'Früheres Auftragsvolumen im Rückblick');
 assert.ok(history.includes('Passenden Lieferanten auswählen'),'Schritt kann erneut gelesen werden');
 assert.ok(history.includes('LIEFERANTENPORTAL'),'Originalansicht vorhanden');
 $('supportClose').onclick();
 $('stepHint').onclick();
 assert.ok($('supportPanel').innerHTML.includes('In der ersten Lieferantenprüfung'),'Hinweis verweist auf relevante frühere Daten');
 $('supportClose').onclick();
 assert.equal(state().runs['einkauf-advanced'].step,1,'Kein Eingabeverlust durch Durchblättern');
});

test('Historie bleibt nach dem Wechsel der Abteilung auf den aktiven Fall begrenzt',()=>{
 department('einkauf');select('einkauf-advanced');
 $('reviewButton').onclick();
 assert.ok($('supportPanel').innerHTML.includes('Lieferung sichern'));
 assert.ok(!$('supportPanel').innerHTML.includes('Samira'),'Kein Inhalt aus anderem Fall');
 $('supportClose').onclick();
 department('personal');select('personal-advanced');
 $('reviewButton').onclick();
 assert.ok($('supportPanel').innerHTML.includes('Bewerbungen prüfen'));
 assert.ok(!$('supportPanel').innerHTML.includes('PO-2481-A'),'Andere Prozesse werden nicht vermischt');
 $('supportClose').onclick();
});
