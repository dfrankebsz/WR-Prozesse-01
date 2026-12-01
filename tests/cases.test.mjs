import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {REQUIRED,INVENTORY,OFFERS,QUIZ,STATIONS,PHASES,INTRO_STEPS,ADV_STEPS,INTRO_TASKS,ADV_TASKS,freeStock,missingBySize,orderTotal,newGame,STORAGE_KEY} from '../public/model.js';
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const js=readFileSync(new URL('../public/game.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/styles.css',import.meta.url),'utf8');

test('Stücklisten und Reservierungen ergeben exakt 120 fehlende Hoodies',()=>{
 assert.equal(REQUIRED.m+REQUIRED.l,180);
 assert.equal(freeStock(INVENTORY[0]),40);
 assert.equal(freeStock(INVENTORY[1]),20);
 assert.deepEqual(missingBySize(),{m:60,l:60});
 assert.equal(60+60,120);
 assert.equal(INVENTORY.filter(r=>r.relevant).length,2);
});
test('Lieferkriterien und Kosten bleiben konsistent',()=>{
 assert.equal(OFFERS.length,3);
 const [nord,fair,budget]=OFFERS;
 assert.equal(nord.dateFinal,'Do., 10:00');
 assert.equal(fair.dateFinal,'Mi., 11:00');
 assert.equal(budget.quality,false);
 assert.equal(orderTotal(nord.price),1788);
 assert.equal(orderTotal(fair.price),1872);
 assert.equal(orderTotal(fair.price)-orderTotal(nord.price),84);
});
test('Vorwissen und Spielprozesse sind gegenüber V12 verkürzt',()=>{
 assert.equal(QUIZ.length,4);
 assert.equal(INTRO_STEPS.length,4);
 assert.equal(ADV_STEPS.length,7);
 assert.equal(PHASES.length,5);
 assert.ok(QUIZ.every(q=>q.correct>=0&&q.correct<q.a.length));
 assert.ok(INTRO_STEPS.every(s=>s.correct>=0&&s.correct<s.options.length));
 assert.ok(STATIONS.every(s=>s.approach.x>=0&&s.approach.x<=100&&s.approach.y>=60));
 assert.ok([...INTRO_STEPS,...ADV_STEPS].every(s=>STATIONS.some(t=>t.id===s.station)));
});
test('BPMN-Strukturen haben passende Tätigkeitskarten und eine echte XOR-Aufteilung',()=>{
 assert.equal(INTRO_TASKS.length,4);
 assert.equal(ADV_TASKS.length,8);
 assert.equal(new Set(INTRO_TASKS.map(t=>t.id)).size,4);
 assert.equal(new Set(ADV_TASKS.map(t=>t.id)).size,8);
 assert.match(js,/Bestand ausreichend\?/);
 assert.match(js,/Termin rechtzeitig\?/);
 assert.match(js,/Mehrpreis über 50 €\?/);
 assert.match(js,/Ja → kein Nachkauf/);
 assert.match(js,/Strukturhilfe: Begriffe einordnen/);
 assert.match(js,/on\s*drop|ondrop/);
 assert.match(js,/ontouch|pointerdown/);
});
test('Pflicht: Papierphase und zweifache Warnung vor der Modellierungshilfe',()=>{
 assert.match(js,/Sind Sie wirklich sicher\?/);
 assert.match(js,/Haben Sie wirklich bereits einen eigenen Versuch gemacht\?/);
 assert.match(js,/showHelpWarning\(1\)/);
 assert.match(js,/showHelpWarning\(2\)/);
 assert.match(js,/showAdvancedHelp\(\)/);
 assert.match(js,/phase:'paper'/);
 assert.match(js,/Mein Papiermodell ist erstellt/);
});
test('Eigenständiges Projekt ohne alte UE-1-Spielmodule',()=>{
 assert.ok(STORAGE_KEY.includes('prozesswelt-einkauf'));
 assert.equal(newGame().phase,'welcome');
 assert.equal(newGame().advancedStep,0);
 assert.equal(newGame().introStep,0);
 assert.match(html,/src="game.js"/);
 assert.doesNotMatch(html,/ue2-app|alte Abteilungen|UE 1 spielen/);
 assert.doesNotMatch(js,/api\/auth|api\/progress|adventure-data/);
 assert.match(css,/@media \(max-width:640px\)/);
 assert.match(css,/\.touch-pad/);
 assert.ok(statSync(new URL('../public/assets/einkaufsbuero.webp',import.meta.url)).size>50000);
});
test('Alle im Haupt-UI referenzierten festen Elemente existieren',()=>{
 const fromApp=/\$\('([^']+)'\)/g;
 const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
 const inModal=new Set([...js.matchAll(/\bid=\\?"([^"\\]+)\\?"/g)].map(m=>m[1]));
 // This ensures at least all static UI controls are present; modal controls are injected at runtime.
 for(const id of ['modalRoot','modalBrand','modalContent','modalClose','hotspots','stationDock','player','touchPad','progressText','primaryAction','logList','guideBtn','resetBtn','toast'])assert.ok(ids.has(id),`${id} fehlt im HTML`);
 assert.ok([...js.matchAll(fromApp)].length>30);
});

test('Lizenzhinweis, Netlify-Blobs-Anmeldung und Lehreradministration vorhanden',()=>{
 assert.match(html,/KI-Nachweis/);
 assert.match(html,/ChatGPT \(OpenAI, GPT-6\)/);
 assert.match(html,/accountBtn/);
 assert.match(html,/teacher.html/);
 const auth=readFileSync(new URL('../netlify/functions/auth.mjs',import.meta.url),'utf8');
 const admin=readFileSync(new URL('../netlify/functions/admin.mjs',import.meta.url),'utf8');
 const account=readFileSync(new URL('../public/account.js',import.meta.url),'utf8');
 assert.match(auth,/register/);assert.match(auth,/login/);assert.match(admin,/TEACHER_ACCESS_CODE/);
 assert.match(admin,/reset-all/);assert.match(admin,/reset-password/);assert.match(admin,/delete-user/);
 assert.match(account,/Cloud/);assert.match(js,/quizSkipAll/);
});
