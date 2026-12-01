import test from 'node:test';
import assert from 'node:assert/strict';
import {CASES,CASE_IDS,CASE_ORDER,DEPARTMENTS,QUIZZES,freshGame,percentage} from '../public/cases.js';
import {emptyGame,cleanGame,mergeGame,level} from '../netlify/lib/shared.mjs';

test('fünf selbstständige Abteilungen mit jeweils Einführung, Vertiefung und Bonus',()=>{
 assert.deepEqual(Object.keys(DEPARTMENTS),['einkauf','vertrieb','personal','buchhaltung','produktion']);
 assert.equal(CASE_IDS.length,15);
 for(const did of Object.keys(DEPARTMENTS)){
  assert.equal(CASE_ORDER[did].length,3);
  assert.equal(QUIZZES[did].length,4);
  assert.deepEqual(CASE_ORDER[did].map(id=>CASES[id].kind),['intro','advanced','bonus']);
  for(const id of CASE_ORDER[did]){
   const c=CASES[id];assert.equal(c.dept,did);
   assert.ok(c.steps.length>=4&&c.steps.length<=8);
   assert.ok(c.steps.every(s=>DEPARTMENTS[did].stations.some(x=>x.id===s.station)));
   assert.ok(c.steps.every(s=>typeof s.log==='string'&&s.detail.length>20));
   assert.ok(c.steps.every(s=>s.type==='branch'||s.type==='form'||s.type==='choice'));
   if(c.kind==='intro')assert.ok(c.model.length>=4);
   if(c.kind==='advanced')assert.ok(c.model.length>=5);
  }
 }
});
test('alle Rechnungen und Lösungsangaben sind konsistent',()=>{
 assert.equal(CASES['einkauf-intro'].steps[2].answers.m,'60');
 assert.equal(CASES['einkauf-intro'].steps[2].answers.l,'60');
 assert.equal(CASES['vertrieb-advanced'].steps[1].answers.total,'2850');
 const steps=CASES['einkauf-advanced'].steps;
 assert.equal(steps[3].station,'mail');assert.equal(steps[4].station,'vendors');
 assert.ok(steps[5].detail.includes('84 €'));
 assert.equal(CASES['vertrieb-advanced'].steps[3].type,'branch');
 assert.deepEqual(CASES['vertrieb-advanced'].steps[3].options.map(x=>x.value),['full','standard']);
});
test('separate Prozessstände und separate Protokolle',()=>{
 const g=freshGame();g.runs['einkauf-bonus'].step=2;g.runs['einkauf-bonus'].logs.push({title:'Lager geprüft',detail:'Plätze fehlen'});
 g.runs['vertrieb-advanced'].step=3;g.runs['vertrieb-advanced'].logs.push({title:'Neupreis',detail:'2850 €'});
 g.runs['einkauf-intro'].completed=true;g.runs['einkauf-intro'].stage='done';
 const clean=cleanGame(g);assert.equal(clean.runs['einkauf-bonus'].logs.length,1);assert.equal(clean.runs['vertrieb-advanced'].logs[0].title,'Neupreis');assert.equal(clean.runs['einkauf-intro'].completed,true);assert.equal(clean.runs['vertrieb-bonus'].logs.length,0);
 assert.equal(percentage(clean,'einkauf-intro'),100);assert.ok(percentage(clean,'vertrieb-advanced')>0);
});
test('Cloud-Synchronisierung führt Fortschritte verschiedener Prozesse zusammen',()=>{
 const x=emptyGame(),y=emptyGame();x.runs['einkauf-advanced'].step=4;x.runs['einkauf-advanced'].logs=[{title:'A',detail:'B'}];
 y.runs['vertrieb-intro'].step=3;y.runs['vertrieb-intro'].logs=[{title:'C',detail:'D'}];
 const merged=mergeGame(x,y);assert.equal(merged.runs['einkauf-advanced'].step,4);assert.equal(merged.runs['vertrieb-intro'].step,3);
 assert.equal(merged.runs['einkauf-intro'].step,0);
 const restart=structuredClone(x);restart.runs['einkauf-advanced'].attempt=1;restart.runs['einkauf-advanced'].step=0;restart.runs['einkauf-advanced'].logs=[];
 const mergedRestart=mergeGame(x,restart);assert.equal(mergedRestart.runs['einkauf-advanced'].attempt,1);assert.equal(mergedRestart.runs['einkauf-advanced'].step,0);
});
test('V2-Einkaufsfortschritt wird auf neue Prozessstruktur übertragen',()=>{
 const migrated=cleanGame({version:2,phase:'advanced',advancedStep:5,introStep:4,score:105,coins:20,activity:[{title:'Lieferangebote verglichen',detail:'Test'}]});
 assert.equal(migrated.version,4);assert.equal(migrated.runs['einkauf-intro'].completed,true);
 assert.equal(migrated.runs['einkauf-advanced'].step,5);assert.equal(migrated.score,105);
 assert.equal(migrated.runs['vertrieb-advanced'].step,0);
});
test('Eingaben für Fortschritt werden serverseitig begrenzt',()=>{
 const g=emptyGame();g.score=999999999;g.runs['einkauf-intro'].step=999;g.runs['vertrieb-intro'].logs=Array.from({length:100},()=>({title:'x'.repeat(800),detail:'y'.repeat(1000)}));
 const sanitized=cleanGame(g);assert.equal(sanitized.score,100000);assert.equal(sanitized.runs['einkauf-intro'].step,4);assert.equal(sanitized.runs['vertrieb-intro'].logs.length,40);assert.ok(sanitized.runs['vertrieb-intro'].logs[0].title.length<=110);
});

test('drei neue Abteilungen enthalten prüfbare Entscheidungen, realistische Daten und BPMN-Modelle',()=>{
 const p=CASES['personal-advanced'],b=CASES['buchhaltung-advanced'],q=CASES['produktion-advanced'];
 assert.ok(p.steps.some(s=>s.id==='pa-nachfrage'&&s.log.includes('Rückschleife')));
 assert.equal(b.steps.find(s=>s.id==='ba-rest').answers.rest,'600');
 assert.equal(b.steps.find(s=>s.id==='ba-rueckmeldung').type,'branch');
 assert.deepEqual(b.steps.find(s=>s.id==='ba-rueckmeldung').options.map(o=>o.value),['paid','extension']);
 assert.equal(q.diagramStyle,'parallel');
 assert.ok(q.helpNote.includes('AND'));
 assert.equal(CASES['buchhaltung-intro'].steps[2].answers.betrag,'360');
 assert.equal(CASES['produktion-bonus'].steps.length,4);
 const ids=new Set();for(const c of Object.values(CASES))for(const step of c.steps){assert.ok(!ids.has(step.id),'Doppelte Schrittkennung '+step.id);ids.add(step.id)}
});
test('Cloud-Datensätze der neuen Prozesse bleiben beim Gerätewechsel unabhängig',()=>{
 const old=emptyGame(),newDevice=emptyGame();old.runs['personal-advanced'].step=3;
 newDevice.runs['buchhaltung-advanced'].step=5;
 newDevice.runs['produktion-intro'].step=2;
 const merged=mergeGame(old,newDevice);
 assert.equal(merged.runs['personal-advanced'].step,3);
 assert.equal(merged.runs['buchhaltung-advanced'].step,5);
 assert.equal(merged.runs['produktion-intro'].step,2);
 const reset=structuredClone(merged);reset.runs['personal-advanced'].attempt=1;reset.runs['personal-advanced'].step=0;
 const mergedReset=mergeGame(merged,reset);
 assert.equal(mergedReset.runs['personal-advanced'].step,0);
 assert.equal(mergedReset.runs['buchhaltung-advanced'].step,5);
});
test('V3-Spielstände werden als V4-Profile mit neun leeren neuen Fällen akzeptiert',()=>{
 const legacy={...emptyGame(),version:3};delete legacy.runs['personal-advanced'];delete legacy.quiz.produktion;
 legacy.runs['einkauf-advanced'].step=7;
 const clean=cleanGame(legacy);
 assert.equal(clean.version,4);assert.equal(clean.runs['einkauf-advanced'].step,7);
 assert.equal(clean.runs['personal-advanced'].step,0);
 assert.equal(clean.quiz.produktion.idx,0);
});
