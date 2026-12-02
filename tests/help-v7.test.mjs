import test from 'node:test';
import assert from 'node:assert/strict';
import {CASES,COURSE_VERSION,STORAGE_KEY,freshGame,upgradeGame} from '../public/cases.js';
import {GLOSSARY,STEP_HINTS,helpForStep} from '../public/help-content.js';
import {cleanGame,mergeGame} from '../netlify/lib/shared.mjs';

test('V7: individuelle, verständliche Hilfe für alle 100 Aufgaben in 15 Prozessen',()=>{
 assert.equal(COURSE_VERSION,7);
 const ids=new Set();
 for(const c of Object.values(CASES))for(const s of c.steps){
  assert.ok(!ids.has(s.id));ids.add(s.id);
  const h=helpForStep(s,c.dept);
  assert.ok(typeof h.guidance==='string'&&h.guidance.length>48,`${s.id} hat verständlichen Hinweis`);
  assert.ok(!/richtige Antwort ist|Klicken Sie auf Antwort [123]/i.test(h.guidance),s.id);
  assert.ok(h.terms.length>=1&&h.terms.length<=4,s.id);
  assert.ok(h.terms.every(t=>t.term in GLOSSARY&&t.description.length>15),s.id);
 }
 assert.equal(ids.size,100);assert.equal(Object.keys(STEP_HINTS).length,100);
});

test('V6-Fortschritt und Altprotokolle bleiben beim Update erhalten',()=>{
 const old=freshGame();old.version=6;old.activeId='einkauf-advanced';
 old.runs['einkauf-advanced'].step=1;
 old.runs['einkauf-advanced'].logs=[{title:'Startlieferant ausgewählt',detail:'60 schwarze Hoodies Größe M und 60 Größe L'}];
 const migrated=upgradeGame(old);
 assert.equal(migrated.version,7);assert.equal(migrated.runs['einkauf-advanced'].step,1);
 assert.deepEqual(migrated.runs['einkauf-advanced'].logs,old.runs['einkauf-advanced'].logs);
 const server=cleanGame(old);
 assert.equal(server.version,7);assert.equal(server.runs['einkauf-advanced'].step,1);
 assert.equal(server.runs['einkauf-advanced'].logs.length,1);
});

test('Neue Schrittreferenzen und gewählte Antworten bleiben in der Cloud, weitere Felder werden gefiltert',()=>{
 const a=freshGame();const b=freshGame();
 b.runs['einkauf-advanced'].step=2;
 b.runs['einkauf-advanced'].logs=[{stepId:'ea-vergleich',selected:'TextilNord nach Preis, Qualität und Termin',title:'Lieferant ausgewählt',detail:'Menge M/L vorgemerkt',injected:'<script>alert(1)</script>'}];
 const result=cleanGame(b);
 assert.deepEqual(result.runs['einkauf-advanced'].logs[0],{stepId:'ea-vergleich',selected:'TextilNord nach Preis, Qualität und Termin',title:'Lieferant ausgewählt',detail:'Menge M/L vorgemerkt'});
 assert.ok(!JSON.stringify(result).includes('injected'));
 const merged=mergeGame(a,b);
 assert.equal(merged.runs['einkauf-advanced'].logs[0].stepId,'ea-vergleich');
});
