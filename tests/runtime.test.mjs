import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,STORAGE_KEY} from '../public/model.js';

// A deliberately small fake document tests the real game controller without a browser.
// This is an interaction smoke test, not a visual or accessibility browser test.
class Classes{constructor(list=''){this.list=new Set(list.split(/\s+/).filter(Boolean))}add(x){this.list.add(x)}remove(x){this.list.delete(x)}toggle(x,force){if(force===undefined)force=!this.list.has(x);force?this.list.add(x):this.list.delete(x);return force}contains(x){return this.list.has(x)}}
let cache=new Map();
const parseElements=(html)=>{
 const elems=[],rx=/<(button|input|div|span|section)\b([^>]*)>/g;
 for(const match of html.matchAll(rx)){
  const attr=match[2],id=attr.match(/\bid="([^"]+)"/)?.[1];
  const data={};for(const m of attr.matchAll(/\bdata-([\w-]+)="([^"]+)"/g))data[m[1].replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]=m[2];
  const cls=attr.match(/\bclass="([^"]+)"/)?.[1]||'';
  if(id||Object.keys(data).length){const x=new Element(id||'',data,cls);if(id)cache.set(id,x);elems.push(x)}
 }
 return elems;
};
class Element{
 constructor(id='',dataset={},cls=''){this.id=id;this.dataset=dataset;this.classList=new Classes(cls);this.style={};this.textContent='';this.value='';this.checked=false;this.disabled=false;this._html='';this.children=[];this.onclick=null;this.oninput=null;}
 set className(v){this.classList=new Classes(v)}get className(){return [...this.classList.list].join(' ')}
 set innerHTML(str){this._html=String(str);this.children=parseElements(this._html)}get innerHTML(){return this._html}
 querySelectorAll(q){if(q==='button')return this.children.filter(x=>x.isButton||x.dataset.choice!==undefined);if(q==='button:not(:disabled),input')return this.children;return this.children.filter(e=>q.includes('data-') ? e.dataset[q.match(/data-([^\]]+)/)?.[1]?.replace(/-([a-z])/g,(_,a)=>a.toUpperCase())]!==undefined : e.classList.contains(q.slice(1)))}
 querySelector(q){if(q==='span:last-child')return {textContent:''};return this.children[0]||null}
 focus(){}addEventListener(){}setAttribute(){}
}
const doc={getElementById(id){if(!cache.has(id))cache.set(id,new Element(id));return cache.get(id)},querySelectorAll(selector){const ctx=cache.get('modalContent'),extra=[...cache.values()].filter(e=>e.id==='answerList');const els=[...(ctx?.children||[]),...extra.flatMap(x=>x.children)];if(selector==='[data-station]')return [];if(selector==='[data-offer]')return els.filter(x=>x.dataset.offer);if(selector==='.bpmn-tile')return els.filter(x=>x.dataset.tile);if(selector==='.bpmn-slot')return els.filter(x=>x.dataset.slot);return []},addEventListener(){}}
const memory=new Map();
let anim=null;let t=0;
globalThis.document=doc;
globalThis.window={addEventListener(){}};
globalThis.localStorage={getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};
globalThis.requestAnimationFrame=(fn)=>{anim=fn};
const $=id=>doc.getElementById(id);
function frameToModal(){for(let i=0;i<140&&!$('modalRoot').classList.contains('hidden');i++){t+=16;anim?.(performance.now()+t)}for(let i=0;i<140&&$('modalRoot').classList.contains('hidden');i++){t+=16;anim?.(performance.now()+t)}assert.equal($('modalRoot').classList.contains('hidden'),false,'Ein Arbeitsplatz muss erreichbar sein')}
function pickChoice(index){const buttons=$('answerList').children.filter(x=>x.dataset.choice!==undefined);assert.ok(buttons.length,index+' has no answer buttons');buttons[index].onclick();const check=$('decisionCheck');assert.equal(typeof check.onclick,'function');check.onclick();assert.equal($('decisionFeedback').classList.contains('error'),false,'Die korrekte Antwort wurde nicht angenommen');check.onclick()}
function pickSupplier(id){const buttons=doc.querySelectorAll('[data-offer]');assert.equal(buttons.length,3);buttons.find(b=>b.dataset.offer===id).onclick();const btn=$('vendorConfirm');btn.onclick();assert.equal($('vendorFeedback').classList.contains('error'),false);btn.onclick()}
function walkFromPrimary(){if(!$('modalRoot').classList.contains('hidden'))throw Error('Zuerst das vorherige Modal schließen');$('primaryAction').onclick();frameToModal()}

test('Komplette spielbare Einkaufsroute lässt sich ohne Sackgasse durchlaufen',async()=>{
 cache=new Map();
 // The fake root begins hidden, just like the actual HTML.
 $('modalRoot').classList.add('hidden');
 const native=readFileSync(new URL('../public/game.js',import.meta.url),'utf8');
 assert.ok(native.length>20000);
 await import('../public/game.js?smoke=1');
 assert.equal($('missionTitle').textContent,'Willkommen in der Einkaufszentrale');
 $('primaryAction').onclick();
 // Check that an incorrect answer can be corrected without losing progress.
 $('answerList').children.find(x=>x.dataset.choice==='2').onclick();
 $('decisionCheck').onclick();
 assert.ok($('decisionFeedback').classList.contains('error'));
 for(const k of [0,1,1,0])pickChoice(k);
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).phase,'intro');
 $('noticeNext').onclick();frameToModal();
 pickChoice(1); // Mail: Lager prüfen
 $('primaryAction').onclick();frameToModal();
 pickChoice(1); // Bestand unzureich
 pickChoice(0); // Fehlmenge
 $('primaryAction').onclick();frameToModal();
 pickChoice(1); // Bedarfsliste
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).phase,'map');
 $('noticeNext').onclick();frameToModal();
 for(const k of ['a','b','c','d']){
  const tile=doc.querySelectorAll('.bpmn-tile').find(x=>x.dataset.tile===k);
  const slot=doc.querySelectorAll('.bpmn-slot').find(x=>x.dataset.slot===k);
  tile.onclick();slot.onclick();
 }
 $('checkBpmn').onclick();
 await new Promise(resolve=>setTimeout(resolve,420));
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).phase,'advanced');
 $('noticeNext').onclick();frameToModal();
 pickChoice(1); // Beschaffungsauftrag
 walkFromPrimary();pickSupplier('nord');
 walkFromPrimary();$('orderM').value='60';$('orderL').value='60';$('orderSend').onclick();
 $('noticeNext').onclick();frameToModal();pickChoice(1); // verspätete Lieferung
 walkFromPrimary();pickSupplier('fair');
 walkFromPrimary();pickChoice(1); // Mehrkostenfreigabe dokumentieren
 walkFromPrimary();$('cancelOld').checked=true;$('verifyNew').checked=true;$('amendSend').onclick();
 pickChoice(0); // finale Bestätigung, automatisch ohne zusätzliche Station
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).phase,'paper');
 $('noticeNext').onclick();
 assert.ok($('modalContent').innerHTML.includes('Jetzt modellieren Sie selbst'));
 assert.ok(!$('modalContent').innerHTML.includes('bpmn-slot'));
 $('helpRequest').onclick();assert.ok($('modalContent').innerHTML.includes('Sind Sie wirklich sicher'));
 $('keepHelp').onclick();assert.ok($('modalContent').innerHTML.includes('Letzte Entscheidung'));
 $('lastBack').onclick();
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).helpUsed,false);
 // Now explicitly unlock and complete the optional eight-slot aid.
 $('helpRequest').onclick();$('keepHelp').onclick();$('helpAccept').onclick();
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).helpUsed,true);
 for(const k of ['a','b','c','d','e','f','g','h']){
  const tile=doc.querySelectorAll('.bpmn-tile').find(x=>x.dataset.tile===k);
  const slot=doc.querySelectorAll('.bpmn-slot').find(x=>x.dataset.slot===k);
  tile.onclick();slot.onclick();
 }
 $('checkBpmn').onclick();await new Promise(resolve=>setTimeout(resolve,420));
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).helpFinished,true);
 $('paperDone').onclick();
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).phase,'done');
 assert.ok(JSON.parse(memory.get(STORAGE_KEY)).score>100);
 // The optional four-stage procurement bonus is a playable separate process.
 $('bonusStart').onclick();
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).phase,'bonus');
 walkFromPrimary();pickChoice(1); // Bedarf / Lager check
 walkFromPrimary();pickChoice(1); // Lager hat nicht genügend freie Stellplätze
 walkFromPrimary();pickChoice(1); // 120 Stück bedarfsgerecht
 walkFromPrimary();$('bonusStock').checked=true;$('bonusMoney').checked=true;$('bonusFinish').onclick();
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).bonusFinished,true);
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).phase,'done');
 assert.ok(JSON.parse(memory.get(STORAGE_KEY)).achievements.includes('bonus-fuchs'));
 $('bonusBack').onclick();
 // Quiz skipping is available per-question AND for the entire quiz.
 $('resetBtn').onclick();$('resetConfirm').onclick();
 $('primaryAction').onclick();$('quizSkip').onclick();
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).quizSkipped,1);
 $('quizSkipAll').onclick();
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).phase,'intro');
 assert.equal(JSON.parse(memory.get(STORAGE_KEY)).quizSkipped,4);
});
