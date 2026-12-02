import test from 'node:test';
import assert from 'node:assert/strict';
import {CASES,CASE_IDS,CASE_ORDER,COURSE_VERSION,DEPARTMENTS,QUIZZES,freshGame,upgradeGame,percentage} from '../public/cases.js';
import {createBpmnGraph,renderBpmn} from '../public/bpmn-diagram.js';
import {emptyGame,cleanGame,mergeGame} from '../netlify/lib/shared.mjs';

test('alle 15 Unterrichtsfälle: 6–8 Tätigkeiten, 1–2 Entscheidungen, passende Quellen und unterschiedliche Wege',()=>{
 assert.equal(COURSE_VERSION,7);assert.equal(CASE_IDS.length,15);
 assert.equal(Object.keys(DEPARTMENTS).length,5);
 const ids=new Set(),steps=new Set();
 for(const did of Object.keys(DEPARTMENTS)){
  assert.equal(CASE_ORDER[did].length,3);assert.equal(QUIZZES[did].length,4);
  assert.deepEqual(CASE_ORDER[did].map(id=>CASES[id].kind),['intro','advanced','bonus']);
  for(const id of CASE_ORDER[did]){
   assert.ok(!ids.has(id));ids.add(id);const c=CASES[id];
   assert.equal(c.dept,did);assert.ok(c.steps.length>=6&&c.steps.length<=(c.kind==='advanced'?6:8),id+': Anzahl Stationen');
   assert.ok(c.model.length>=6&&c.model.length<=(c.kind==='advanced'?6:8),id+': Modellaktivitäten');
   assert.ok(c.processLogic.gateways.length>=1&&c.processLogic.gateways.length<=2,id+': Verzweigungen');
   assert.ok(c.processLogic.lanes.length>0,id+': Verantwortliche Bereiche');
   assert.ok(c.processLogic.parallel===true||c.processLogic.parallel===false);
   assert.ok(c.processLogic.loop===true||c.processLogic.loop===false);
   for(const s of c.steps){
    assert.ok(!steps.has(s.id),'Doppelte Schrittkennung '+s.id);steps.add(s.id);
    assert.ok(DEPARTMENTS[did].stations.some(x=>x.id===s.station),'Fehlende Raumstation '+s.station);
    assert.ok(s.title.length>=8&&s.prompt.length>=12&&s.detail.length>20,id+': '+s.id);
    assert.ok(['choice','branch','form'].includes(s.type));
    if(s.type==='choice'){
     assert.equal(s.options.length,3,s.id);assert.ok(s.correct>=0&&s.correct<3);
     assert.equal(new Set(s.options).size,3,s.id);
     assert.ok(s.options.every(o=>o.length>=23),s.id+' hat fachfremde Kurzoption');
    } else if(s.type==='branch'){
     assert.ok(s.options.length>=2);assert.equal(new Set(s.options.map(o=>o.value)).size,s.options.length);
     assert.ok(s.options.every(o=>o.log.length>20&&o.label.length>=35));
    } else {
     assert.ok(s.fields.length>0);assert.ok(s.fields.every(f=>s.answers[f.id]!==undefined));
    }
   }
  }
 }
 assert.equal(steps.size,Object.values(CASES).reduce((sum,c)=>sum+c.steps.length,0));
});

test('BPMN-Netzwerk: referenzielle Integrität, passende Symbole, strukturierte Rückführung und AND-Synchronisierung',()=>{
 for(const [id,c] of Object.entries(CASES)){
  const g=createBpmnGraph(c),byId=new Map(g.nodes.map(n=>[n.id,n]));
  assert.equal(g.nodes.filter(n=>n.type==='task').length,c.model.length);
  assert.equal(g.nodes.filter(n=>n.type==='start').length,1);
  assert.equal(g.nodes.filter(n=>n.type==='xor').length,2);
  assert.equal(g.nodes.filter(n=>n.type==='and').length,c.processLogic.parallel?2:0);
  assert.equal(g.edges.filter(e=>e.route==='loop').length,c.processLogic.loop?1:0,id+' Rückführung');
  assert.equal(g.edges.filter(e=>e.kind==='message').length,c.processLogic.external?2:0);
  for(const e of g.edges){assert.ok(byId.has(e.from)&&byId.has(e.to),id+': ungültiger Sequenzfluss');}
  for(let i=0;i<c.model.length;i++)assert.ok(g.nodes.some(n=>n.id===`t${i}`&&n.label===c.model[i]));
  const html=renderBpmn(c);
  assert.equal((html.match(/data-slot="\d+"/g)||[]).length,c.model.length);
  assert.ok(html.includes('bpmn-scroll')&&html.includes('bpmn-slot-overlay'));
  if(c.processLogic.parallel)assert.ok(html.includes('AND'));
  if(c.processLogic.external)assert.ok(html.includes('Nachrichtenfluss'));
  assert.ok(renderBpmn(c,{mode:'solution'}).includes('bpmn-svg-tasklabel'));
 }
});

test('fachliche Rechenwerte und unterschiedliche Nachbehandlung der 600-Euro-Forderung',()=>{
 const step=(id,step)=>CASES[id].steps.find(x=>x.id===step);
 assert.deepEqual(step('einkauf-intro','ein-fehlmenge').answers,{m:'60',l:'60'});
 assert.deepEqual(step('einkauf-bonus','eb-bedarf').answers,{fehl:'150'});
 assert.deepEqual(step('einkauf-bonus','eb-angebote').answers,{sum:'4140'});
 assert.equal(120*15.60,1872);assert.equal(300*13.8,4140);assert.equal(4140-1872,2268);
 assert.equal(Math.round(120*(15.60-14.90)),84);
 assert.deepEqual(step('vertrieb-advanced','va-kalkulation').answers,{total:'2850'});
 assert.equal(140*20+25*2,2850);
 assert.deepEqual(step('personal-intro','pi-budget').answers,{cost:'275'});
 assert.deepEqual(step('buchhaltung-intro','bi-rechnen').answers,{betrag:'360'});
 assert.deepEqual(step('buchhaltung-advanced','ba-rest').answers,{rest:'600'});
 assert.deepEqual(step('buchhaltung-bonus','bb-skonto').answers,{skonto:'20'});
 assert.deepEqual(step('buchhaltung-bonus','bb-zahlbetrag').answers,{net:'980'});
 const b=step('buchhaltung-advanced','ba-abschluss');
 assert.ok(b.variants.paid.detail.includes('ausgeglichen'));
 assert.ok(b.variants.extension.detail.includes('600 € offen'));
 const v=step('vertrieb-bonus','vb-done');
 assert.ok(v.variants.rework.detail.includes('Nachbesserung'));
});

test('Lernstände: getrennte Fälle, Migrationsregeln und Lehrerflag für Lösungsansichten',()=>{
 const a=freshGame();a.runs['einkauf-intro'].step=3;a.runs['einkauf-intro'].logs.push({title:'Bestand',detail:'geprüft'});a.runs['produktion-bonus'].completed=true;a.runs['produktion-bonus'].stage='done';
 const clean=cleanGame(a);assert.equal(clean.version,7);assert.equal(clean.runs['einkauf-intro'].step,3);assert.equal(clean.runs['produktion-bonus'].completed,true);
 assert.equal(percentage(clean,'produktion-bonus'),100);
 const older={...a,version:4,runs:{...a.runs,'einkauf-intro':{...a.runs['einkauf-intro'],step:2,stage:'play'}}};
 assert.equal(upgradeGame(older).runs['einkauf-intro'].step,4);
 assert.equal(cleanGame(older).runs['einkauf-intro'].step,4);
 const b=emptyGame();b.runs['buchhaltung-advanced'].step=4;b.runs['buchhaltung-advanced'].solutionUsed=true;
 const merged=mergeGame(a,b);assert.equal(merged.runs['einkauf-intro'].step,3);assert.equal(merged.runs['buchhaltung-advanced'].step,4);assert.equal(merged.runs['buchhaltung-advanced'].solutionUsed,true);
 const reset=structuredClone(merged);reset.runs['einkauf-intro'].attempt=1;reset.runs['einkauf-intro'].step=0;reset.runs['einkauf-intro'].logs=[];
 const result=mergeGame(merged,reset);assert.equal(result.runs['einkauf-intro'].step,0);assert.equal(result.runs['buchhaltung-advanced'].step,4);
});

test('gekürzte anspruchsvolle Prozesse behalten die vollständige BPMN-Logik',()=>{
 for(const c of Object.values(CASES).filter(x=>x.kind==='advanced')){const g=createBpmnGraph(c);assert.equal(c.steps.length,6);assert.equal(c.model.length,6);assert.equal(g.nodes.filter(x=>x.type==='xor').length,2);assert.equal(g.edges.filter(e=>e.route==='loop').length,c.processLogic.loop?1:0);assert.equal(g.nodes.filter(e=>e.type==='and').length,c.processLogic.parallel?2:0);}
});

test('bisherige Rahmenbedingungen und fiktive Kursdaten bleiben erhalten',()=>{
 assert.equal(CASES['einkauf-advanced'].steps.length,6);
 assert.equal(CASES['einkauf-advanced'].processPattern,'loop-vendor');
 assert.equal(CASES['produktion-advanced'].processLogic.parallel,true);
 assert.equal(CASES['personal-advanced'].processLogic.loop,true);
 assert.equal(CASES['vertrieb-advanced'].steps.find(s=>s.id==='va-alternativen').options.length,2);
 assert.equal(CASES['buchhaltung-advanced'].steps.find(s=>s.id==='ba-rueckmeldung').options.length,2);
 assert.equal(CASES['produktion-bonus'].steps.length,7);
});
