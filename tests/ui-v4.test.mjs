import test from 'node:test';
import assert from 'node:assert/strict';
import {freshGame,STORAGE_KEY,CASES} from '../public/cases.js';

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
function scan(html){const all=[],rx=/<(button|input|form|div|span|section|details|textarea)\b([^>]*)>/g;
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
test('Oberflächenhandlers: Prozesswahl, Wechsel, separate Logs, beide Vertriebswege und Hilfe',async()=>{
 $('modalRoot').classList.add('hidden');$('accountShade').classList.add('hidden');
 await import('../public/game.js?smoke=v4');
 assert.ok($('caseCards').innerHTML.includes('einkauf-bonus'));
 // Der Bonus lässt sich ohne Einführung oder Quiz direkt öffnen.
 select('einkauf-bonus');assert.equal(current().activeId,'einkauf-bonus');
 for(const [station,answer] of [['mail',1],['stock',1],['vendors',1],['order',0]]){stepStation(station);correct(answer)}
 assert.equal(current().runs['einkauf-bonus'].completed,true);
 assert.equal(current().runs['einkauf-bonus'].logs.length,4);
 assert.equal(current().runs['einkauf-intro'].logs.length,0);
 // Ein zweiter Fall kann mit einem eigenen Vorgangsprotokoll beginnen.
 department('vertrieb');select('vertrieb-advanced');
 stepStation('mail');correct(1);
 stepStation('crm');field({total:'2850'});
 stepStation('planning');correct(1);
 stepStation('chat');correct(1); // Alternativpfad: 120 Hoodies Freitag.
 stepStation('crm');correct(1);
 assert.equal(current().runs['vertrieb-advanced'].stage,'paper');
 assert.equal(current().runs['vertrieb-advanced'].choices['va-alternativen'],'standard');
 assert.equal(current().runs['einkauf-bonus'].completed,true);
 assert.equal(current().runs['vertrieb-advanced'].logs.length,5);
 // Hilfe muss zweimal bestätigt werden und zeigt anschließend echte BPMN-Slots.
 $('paperHelp').onclick();assert.ok($('modalContent').innerHTML.includes('Sind Sie wirklich sicher'));
 $('helpNext').onclick();assert.ok($('modalContent').innerHTML.includes('Letzte Entscheidung'));
 $('helpOpen').onclick();assert.ok(selector('[data-slot]').length>=8);
 // Keine automatische Fertigmeldung durch Hilfe.
 assert.equal(current().runs['vertrieb-advanced'].completed,false);
 $('modalClose').onclick();$('primaryAction').onclick();$('paperDone').onclick();
 assert.equal(current().runs['vertrieb-advanced'].completed,true);
 // Angebotspfad als separates erneutes Durchspielen nach Fall-Reset.
 $('finishRestart').onclick();assert.equal(current().runs['vertrieb-advanced'].attempt,1);
 assert.equal(current().runs['vertrieb-advanced'].logs.length,0);
 assert.equal(current().runs['einkauf-bonus'].logs.length,4);
 // Ein weiterer neuer Fall ist völlig frei startbar.
 select('vertrieb-intro');stepStation('mail');correct(1);
 assert.equal(current().runs['vertrieb-intro'].step,1);
 select('vertrieb-bonus');assert.equal(current().runs['vertrieb-intro'].step,1);
 // Protokollansicht nach Abteilung/Prozess: beide Namen und getrennte Notizen.
 $('logButton').onclick();assert.ok($('modalContent').innerHTML.includes('Kundenanfrage vollständig erfassen'));
 assert.ok($('modalContent').innerHTML.includes('Mengenrabatt oder Lagerplatz?'));
 $('modalClose').onclick();
 // Quizfrage einzeln überspringen, ohne Prozessstände zu verlieren.
 $('quizOpen').onclick();$('quizSkipOne').onclick();
 assert.equal(current().quiz.vertrieb.skipped,1);
 $('quizSkipAll').onclick();assert.equal(current().quiz.vertrieb.done,true);
 assert.equal(current().runs['einkauf-bonus'].logs.length,4);
});

test('Oberflächenhandlers: alle neun neuen Fälle frei startbar, korrekte Protokolle, BPMN-Hilfen',()=>{
 const paths={
  'personal-intro':[1,1,1,0],
  'personal-advanced':[1,1,0,1,1],
  'personal-bonus':[1,1,0,0],
  'buchhaltung-intro':[1,1,{betrag:'360'},0],
  'buchhaltung-advanced':[1,1,{rest:'600'},1,0,1],
  'buchhaltung-bonus':[1,{skonto:'20'},0,0],
  'produktion-intro':[1,1,1,0],
  'produktion-advanced':[1,0,0,1,0,0],
  'produktion-bonus':[1,1,0,0],
 };
 // Ein Bonus wird sofort geöffnet, ohne die Pflichtprozesse der Abteilung zu besuchen.
 department('produktion');select('produktion-bonus');assert.equal(current().runs['produktion-intro'].step,0);
 for(const [caseId,answers] of Object.entries(paths)){
  const c=CASES[caseId];department(c.dept);select(caseId);
  for(const [idx,step] of c.steps.entries()){
    stepStation(step.station);
    if(typeof answers[idx]==='object')field(answers[idx]);else correct(answers[idx]);
  }
  let r=current().runs[caseId];assert.equal(r.logs.length,c.steps.length,'Chronik '+caseId);
  if(c.kind==='intro'){
   assert.equal(r.stage,'map');
   for(let i=0;i<c.model.length;i++){
    const tile=selector('[data-tile]').find(x=>x.dataset.tile===String(i));
    const slot=selector('[data-slot]').find(x=>x.dataset.slot===String(i));
    assert.ok(tile&&slot,'Zuordnungselement '+caseId+' '+i);
    tile.onclick();slot.onclick();
   }
   $('bpmnCheck').onclick();assert.equal(current().runs[caseId].completed,true);
   $('bpmnCheck').onclick();
  }else if(c.kind==='advanced'){
   assert.equal(r.stage,'paper');
   $('paperHelp').onclick();assert.ok($('modalContent').innerHTML.includes('Sind Sie wirklich sicher'));
   $('helpNext').onclick();$('helpOpen').onclick();
   if(c.diagramStyle==='parallel')assert.ok($('modalContent').innerHTML.includes('AND-Zusammenführung'));
   $('modalClose').onclick();$('primaryAction').onclick();$('paperDone').onclick();
   assert.equal(current().runs[caseId].completed,true);
  }else assert.equal(r.completed,true);
  assert.ok(current().runs[caseId].logs.length>=c.steps.length);
 }
 assert.equal(Object.values(current().runs).filter(r=>r.completed).length>=9,true);
 department('personal');select('personal-intro');$('logButton').onclick();
 for(const id of Object.keys(paths))assert.ok($('modalContent').innerHTML.includes(CASES[id].name),'Chronik enthält '+id);
 $('modalClose').onclick();
 department('buchhaltung');$('quizOpen').onclick();$('quizSkipOne').onclick();$('quizSkipAll').onclick();
 assert.equal(current().quiz.buchhaltung.done,true);
});

test('Buchhaltung: alternative Nachfrist führt zu offenem Posten statt Ausgleich',()=>{
 department('buchhaltung');select('buchhaltung-advanced');
 $('primaryAction').onclick();$('finishRestart').onclick();
 const steps=CASES['buchhaltung-advanced'].steps;
 for(const [i,s] of steps.entries()){
  stepStation(s.station);
  if(i===2)field({rest:'600'});
  else correct(i===4?1:i===5?2:1);
 }
 const result=current().runs['buchhaltung-advanced'];
 assert.equal(result.choices['ba-rueckmeldung'],'extension');
 assert.ok(result.logs.some(x=>x.title.includes('Nachfrist vereinbart')));
 assert.equal(result.stage,'paper');
});
