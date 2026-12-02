/** DOM-unabhängige BPMN-Skizzen für die interaktive Zuordnung und die Lösungsansicht.
 * XOR: exakt ein Pfad; AND: alle Pfade mit Join; Rückpfeil: echte Wiederholung.
 * Sequenzflüsse bleiben im CampusPrint-Pool, Nachrichtenflüsse verbinden Pools.
 */
export const svgEscape = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const textLines=(text,width=23,limit=3)=>{
 const words=String(text).split(/\s+/),out=[],first=[];
 for(const word of words){if((first.join(' ')+' '+word).trim().length>width&&first.length){out.push(first.join(' '));first.length=0;}first.push(word);}
 if(first.length)out.push(first.join(' '));if(out.length>limit){const a=out.slice(0,limit);a[limit-1]=a[limit-1].replace(/\s+\S*$/,'')+'…';return a;}return out;
};
const lineText=(txt,x,y,props='')=>textLines(txt,24,3).map((t,i)=>`<text x="${x}" y="${y+i*16}" ${props}>${svgEscape(t)}</text>`).join('');
// Kürzere BPMN-Prozessmodelle für die fünf anspruchsvollen Fälle (V6).
// Jeder Fall hat sechs Tätigkeiten, zwei XOR-Entscheidungen; bei Produktion
// zusätzlich AND-Aufspaltung/-Zusammenführung und bei Einkauf/Personal/Produktion
// eine eindeutig beschriftete Rückführung.
function advancedGraph(c){
 const id=c.id,meta=c.processLogic||{},isProduction=id==='produktion-advanced';
 const positions=isProduction?[
  [170,245],[710,140],[710,360],[1110,245],[1510,360],[1730,245]
 ]:id==='personal-advanced'?[
  [170,245],[395,245],[630,245],[900,245],[1315,245],[1740,245]
 ]:[[170,245],[410,245],[650,245],[1040,245],[1310,245],[1740,245]];
 const tasks=c.model.map((label,i)=>({id:`t${i}`,type:'task',label,index:i,x:positions[i][0],y:positions[i][1],w:172,h:82}));
 const nodes=[{id:'start',type:'start',label:'Auslöser',x:70,y:286},...tasks];
 const edges=[];
 const add=(from,to,label='',kind='sequence',route='')=>edges.push({from,to,label,kind,route});
 const xor=(i,x,y=286)=>{const a={id:`xor${i}`,type:'xor',label:meta.gateways[i],x,y};nodes.push(a);return a};
 const ending=(name,label,x=1835,y=430)=>{nodes.push({id:name,type:'end',label,x,y});return name};
 add('start','t0');
 if(id==='einkauf-advanced'){
  xor(0,875);xor(1,1540);
  add('t0','t1');add('t1','t2');add('t2','xor0');
  add('xor0','t3','Nein: zu spät');add('xor0','end','Ja: pünktlich','sequence','over');
  add('t3','t4');add('t4','xor1');add('xor1','t5','Ja: genehmigt');
  const blocked=ending('not-approved','Freigabe fehlt',1570,437);
  add('xor1',blocked,'Nein: klären','sequence','lower');
  add('t5','t2','Neue Zusage prüfen','sequence','loop');
 }else if(id==='personal-advanced'){
  xor(0,1148);xor(1,1564);
  add('t0','t1');add('t1','t2');add('t2','t3');add('t3','xor0');
  add('xor0','t4','Ja: vollständig');add('xor0','t2','Nein: nachfordern','sequence','loop');
  add('t4','xor1');add('xor1','t5','Ja: geeignet');
  const no=ending('rejected','Begründete Absage',1570,435);add('xor1',no,'Nein','sequence','lower');
  add('t5','end');
 }else if(id==='vertrieb-advanced'){
  xor(0,874);xor(1,1538);
  add('t0','t1');add('t1','t2');add('t2','xor0');
  add('xor0','t3','Nein: später');add('xor0','t4','Ja: Termin passt','sequence','over');
  add('t3','t4');add('t4','xor1');
  add('xor1','t5','140 / Dienstag');add('xor1','t5','120 / Freitag','sequence','branch-merge');add('t5','end');
 }else if(id==='buchhaltung-advanced'){
  xor(0,874);xor(1,1538);
  add('t0','t1');add('t1','t2');add('t2','xor0');
  add('xor0','t3','Nein: Rest offen');add('xor0','t5','Ja: bezahlt','sequence','over');
  add('t3','t4');add('t4','xor1');
  add('xor1','t5','Zahlung belegt');add('xor1','t5','Nachfrist vereinbart','sequence','branch-merge');add('t5','end');
 }else if(isProduction){
  xor(0,402);nodes.find(n=>n.id==='xor0').labelPosition='below';xor(1,1355);
  nodes.push({id:'and-fork',type:'and',label:'Beide Prüfungen starten',x:526,y:286,labelPosition:'above'},{id:'and-join',type:'and',label:'Auf beide Ergebnisse warten',x:975,y:286,labelPosition:'above'});
  add('t0','xor0');add('xor0','and-fork','Ja: freigegeben');
  const no=ending('file-blocked','Druckdatei klären',440,438);add('xor0',no,'Nein','sequence','lower');
  add('and-fork','t1','','sequence','upper');add('and-fork','t2','','sequence','lower');
  add('t1','and-join','','sequence','upper');add('t2','and-join','','sequence','lower');
  add('and-join','t3');add('t3','xor1');
  add('xor1','t5','Ja: freigegeben','sequence','over');add('xor1','t4','Nein: korrigieren','sequence','lower');
  add('t4','t3','Neuer Probedruck','sequence','loop');add('t5','end');
 }
 const right=2050;
 nodes.push({id:'end',type:'end',label:id==='einkauf-advanced'?'Lieferung gesichert':'Vorgang abgeschlossen',x:1975,y:286});
 if(meta.external){
  nodes.push({id:'outside',type:'external',label:meta.external,x:170,y:556});
  add('outside','t0','Eingang','message');add(id==='einkauf-advanced'?'t5':'t5','outside','Rückmeldung','message');
 }
 for(const [i,label] of (meta.dataObjects||[]).slice(0,2).entries()){
  const node={id:'data'+i,type:'data',label,x:390+i*500,y:105};nodes.push(node);add(node.id,'t'+(i===0?0:3),'','association');
 }
 return {nodes,edges,width:right+105,height:meta.external?627:525,
  lanes:meta.lanes||[],parallel:!!meta.parallel,loop:!!meta.loop,
  gateways:nodes.filter(n=>n.type==='xor').map(n=>n.label),external:meta.external};
}
export function createBpmnGraph(c){
 if(c.kind==='advanced'&&c.model.length===6)return advancedGraph(c);
 const n=c.model.length,meta=c.processLogic||{},isParallel=!!meta.parallel,isLoop=!!meta.loop;
 if(n<6||n>8)throw Error('Modell muss 6–8 Tätigkeiten besitzen');
 const gates=isParallel?[4]:[Math.min(n-3,3),Math.min(n-2,5)];
 // In mehreren Fällen führen beide fachlich gültigen Entscheidungen zur selben
 // anschließenden Bearbeitung. Eine Alternative darf dann nicht als Endereignis erscheinen.
 const merging={
  'vertrieb-advanced':[0,1],'vertrieb-bonus':[1],'personal-intro':[1],
  'personal-bonus':[0,1],'buchhaltung-advanced':[1],'buchhaltung-bonus':[1],
  'produktion-intro':[0],'einkauf-bonus':[1]
 };
 const routeMerges=merging[c.id]||[];
 const flowLabels={
  'vertrieb-advanced':{1:['Variante A','Variante B']},
  'vertrieb-bonus':{1:['Ersatz','Nachbesserung']},
  'personal-intro':{1:['Schicht gedeckt','Ersatztermin']},
  'personal-bonus':{0:['Fachkraft vorhanden','Vertretung nötig'],1:['Freigabe','Nachprüfung']},
  'buchhaltung-advanced':{1:['Zahlung belegt','Nachfrist']},
  'buchhaltung-bonus':{1:['Freigabe vorhanden','Freigabe nachfordern']},
  'produktion-intro':{0:['Material verfügbar','Material klären']},
  'einkauf-bonus':{1:['Bedarfsgerecht','Großmenge prüfen']}
 };
 const names=(j)=>flowLabels[c.id]?.[j]||['Ja','Nein'];
 const xs=i=>isParallel?[170,505,505,845,1035,1350,1560,1750][i]:170+i*186+gates.filter(g=>g<i).length*140;
 const t=Array.from({length:n},(_,i)=>({id:`t${i}`,type:'task',label:c.model[i],index:i,x:xs(i),y:isParallel&&i===1?150:isParallel&&(i===2||i===5)?365:245,w:158,h:82}));
 const nodes=[{id:'start',type:'start',label:'Auslöser',x:76,y:286},...t],edges=[];
 const add=(from,to,label='',kind='sequence',route='')=>edges.push({from,to,label,kind,route});
 const gx=i=>({id:`xor${i}`,type:'xor',label:meta.gateways?.[i]||'Entscheidung?',x:0,y:286});
 let gateNodes=[];
 if(isParallel){
  const fork={id:'and-fork',type:'and',label:'AND-Aufspaltung',x:t[0].x+207,y:286};
  const join={id:'and-join',type:'and',label:'AND-Zusammenführung',x:t[3].x-64,y:286};
  nodes.push(fork,join);
  add('start','t0');add('t0','and-fork');add('and-fork','t1','','sequence','upper');add('and-fork','t2','','sequence','lower');add('t1','and-join','','sequence','upper');add('t2','and-join','','sequence','lower');add('and-join','t3');
  add('t3','t4');
  const g={id:'xor0',type:'xor',label:meta.gateways?.[1]||'Erstmuster bestanden?',x:t[4].x+205,y:286};nodes.push(g);gateNodes=[g];add('t4','xor0');add('xor0','t6','Ja','sequence','main');add('xor0','t5','Nein','sequence','down');add('t5','t4','erneut prüfen','sequence','loop');add('t6','t7');
 }else{
  const first=gates[0],second=gates[1];
  const g0={...gx(0),x:t[first].x+205},g1={...gx(1),x:t[second].x+205};gateNodes=[g0,g1];nodes.push(...gateNodes);
  add('start','t0');
  for(let i=0;i<n;i++){
   if(i===first||i===second){const j=i===first?0:1,g=j===0?g0:g1;add(`t${i}`,g.id);add(g.id,`t${i+1}`,isLoop&&j===0?'Ja':names(j)[0],'sequence','main');}
   else if(i<n-1)add(`t${i}`,`t${i+1}`);
  }
  if(isLoop && c.processPattern!=='loop-late' && c.processPattern!=='loop-vendor'){
   const target=Math.max(1,first-1);add('xor0',`t${target}`,'Nein: erneut prüfen','sequence','loop');
  }else if(routeMerges.includes(0)){add('xor0',`t${first+1}`,names(0)[1],'sequence','branch-merge');}
  else{
   const a={id:'alternative-a',type:'end',label:meta.alternatives?.[0]||'Klärung erforderlich',x:g0.x+26,y:437};nodes.push(a);add('xor0','alternative-a','Nein','sequence','lower');
  }
  if(isLoop && c.processPattern==='loop-late'){
   // Fehlerhafte Nacharbeit: die zweite Entscheidung führt zur erneuten Nacharbeit.
   add('xor1',`t${Math.max(1,second-1)}`,'Nein: nacharbeiten','sequence','loop');
  }else if(routeMerges.includes(1)){add('xor1',`t${second+1}`,names(1)[1],'sequence','branch-merge');}
  else{
   const b={id:'alternative-b',type:'end',label:meta.alternatives?.[1]||'Nicht freigegeben',x:g1.x+26,y:437};nodes.push(b);add('xor1','alternative-b','Nein','sequence','lower');
  }
  if(c.processPattern==='loop-vendor'){
   // Nach verspäteter Zusage wird eine Alternative gesucht; erst die neue Zusage beendet die Schleife.
   edges.splice(edges.findIndex(e=>e.from==='xor0'&&e.to==='t4'),1);
   edges.splice(edges.findIndex(e=>e.from==='t6'&&e.to==='t7'),1);
   edges.splice(edges.findIndex(e=>e.from==='xor0'&&e.to==='alternative-a'),1);
   nodes.splice(nodes.findIndex(e=>e.id==='alternative-a'),1);
   add('xor0','t4','Nein','sequence','main');add('xor0','t7','Ja','sequence','over');add('t6','t3','erneut bestätigen','sequence','loop');
  }
 }
 const right=Math.max(...t.map(x=>x.x+x.w))+135;
 const end={id:'end',type:'end',label:'Ergebnis dokumentiert',x:right-72,y:286};nodes.push(end);add(`t${n-1}`,'end');
 const width=right+110,height=meta.external?627:525;
 if(meta.external){
  nodes.push({id:'outside',type:'external',label:meta.external,x:170,y:556});
  add('outside','t0','Anfrage / Bestätigung','message');
  add(`t${n-1}`,'outside','Antwort','message');
 }
 const data=(meta.dataObjects||[]).slice(0,2).map((label,i)=>({id:'data'+i,type:'data',label,x:330+360*i,y:107}));
 nodes.push(...data);data.forEach((v,i)=>add(v.id,'t'+Math.min(1+i*3,n-1),'','association'));
 return {nodes,edges,width,height,lanes:meta.lanes||[],parallel:isParallel,loop:isLoop,gateways:gateNodes.map(g=>g.label),external:meta.external};
}
const center=n=>n.type==='task'?{x:n.x+n.w/2,y:n.y+n.h/2}:{x:n.x,y:n.y};
function edgeRoute(a,b,e){
 const s=center(a),z=center(b);
 if(e.kind==='message'){
  const start=a.type==='external'?{x:a.x+42,y:525}:{x:s.x,y:s.y+41},end=b.type==='external'?{x:b.x+42,y:531}:{x:z.x,y:z.y+46};
  const mid=(start.y+end.y)/2;return `M${start.x} ${start.y} V${mid} H${end.x} V${end.y}`;
 }
 if(e.kind==='association')return `M${s.x+14} ${s.y+15} V${z.y-41} H${z.x}`;
 if(e.route==='branch-merge')return `M${s.x} ${s.y+27} V${385} H${z.x} V${z.y+41}`;
 if(e.route==='over')return `M${s.x} ${s.y-26} V${133} H${z.x} V${z.y-41}`;
 if(e.route==='loop'){
  if(z.x<s.x){const y=475;return `M${s.x} ${s.y+29} V${y} H${z.x} V${z.y+42}`;}
  return `M${s.x} ${s.y+29} V${455} H${z.x} V${z.y+42}`;
 }
 if(e.route==='lower')return `M${s.x} ${s.y+26} V${z.y-30} H${z.x} V${z.y-17}`;
 if(e.route==='upper')return `M${s.x} ${s.y-26} V${z.y} H${z.x-88} V${z.y}`;
 if(e.route==='down')return `M${s.x} ${s.y+27} V${z.y} H${z.x-b.w/2}`;
 // Orthogonal sequences: departures and arrivals at the edges of the respective elements.
 const ar=a.type==='task'?a.w/2: a.type==='start'||a.type==='end'?19:25;
 const br=b.type==='task'?b.w/2: b.type==='start'||b.type==='end'?19:25;
 if(z.x>s.x){const sx=s.x+ar,ex=z.x-br;return `M${sx} ${s.y} H${(sx+ex)/2} V${z.y} H${ex}`;}
 return `M${s.x} ${s.y+24} V${420} H${z.x} V${z.y-24}`;
}
function renderSvgNodes(graph,filled,labels,mode){return graph.nodes.map(n=>{
 if(n.type==='task'){
  const desc=mode==='solution'?n.label:(labels?.[n.index]===undefined?'Tätigkeit zuordnen':graph.nodes.find(x=>x.id===`t${Number(labels[n.index])}`)?.label||n.label);
  return `<rect class="bpmn-shape-task" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="12"/><text class="bpmn-task-number" x="${n.x+9}" y="${n.y+17}">T${n.index+1}</text>${mode==='solution'?lineText(desc,n.x+n.w/2,n.y+39,'class="bpmn-svg-tasklabel" text-anchor="middle"'):''}`;
 }
 if(n.type==='start')return `<circle class="bpmn-start" cx="${n.x}" cy="${n.y}" r="19"/>${lineText(n.label,n.x,n.y-34,'class="bpmn-event-label" text-anchor="middle"')}`;
 if(n.type==='end')return `<circle class="bpmn-end" cx="${n.x}" cy="${n.y}" r="20"/>${lineText(n.label,n.x,n.y-32,'class="bpmn-event-label" text-anchor="middle"')}`;
 if(n.type==='xor'||n.type==='and'){
  const sign=n.type==='and'?'+':'×';return `<polygon class="${n.type==='and'?'bpmn-and':'bpmn-xor'}" points="${n.x},${n.y-27} ${n.x+27},${n.y} ${n.x},${n.y+27} ${n.x-27},${n.y}"/><text x="${n.x}" y="${n.y+8}" text-anchor="middle" class="bpmn-gateway-sign">${sign}</text>${lineText(n.label,n.x,n.labelPosition==='below'?n.y+70:n.labelPosition==='above'?n.y-96:n.y-58,'class="bpmn-event-label" text-anchor="middle"')}`;
 }
 if(n.type==='data'){return `<path class="bpmn-data" d="M${n.x-44},${n.y-22} h67 l17,17 v30 h-84 z m67,0 v17 h17"/>${lineText(n.label,n.x,n.y+43,'class="bpmn-event-label" text-anchor="middle"')}`;}
 if(n.type==='external')return `<rect class="bpmn-outside" x="${n.x-67}" y="${n.y-25}" width="134" height="50" rx="8"/><text x="${n.x}" y="${n.y+5}" class="bpmn-svg-tasklabel" text-anchor="middle">${svgEscape(n.label)}</text>`;
 return '';
 }).join('')}
export function renderBpmn(c,{mode='mapping',labels={}}={}){
 const graph=createBpmnGraph(c),byId=Object.fromEntries(graph.nodes.map(n=>[n.id,n]));
 const marker=(kind)=>kind==='message'?'url(#msgArrow)':kind==='association'?'none':'url(#seqArrow)';
 const edges=graph.edges.map(e=>{const a=byId[e.from],b=byId[e.to],p=edgeRoute(a,b,e);return `<path d="${p}" class="bpmn-edge ${e.kind==='message'?'bpmn-message':e.kind==='association'?'bpmn-association':''}" marker-end="${marker(e.kind)}"/>${e.label?`<text class="bpmn-flow-label" x="${Math.round((center(a).x+center(b).x)/2)}" y="${e.route==='lower'?370:e.route==='branch-merge'?375:e.route==='loop'?460:e.route==='over'?133:e.route==='down'?395:265}">${svgEscape(e.label)}</text>`:''}`;}).join('');
 const taskSlots=graph.nodes.filter(n=>n.type==='task').map(n=>{
  const txt=labels?.[n.index]===undefined?'Tätigkeit hier einsetzen':c.model[Number(labels[n.index])];
  return `<button type="button" class="bpmn-slot-overlay ${labels?.[n.index]===undefined?'':'filled'}" data-slot="${n.index}" style="left:${n.x+4}px;top:${n.y+20}px;width:${n.w-8}px;height:${n.h-24}px" aria-label="Tätigkeit T${n.index+1} zuordnen" title="Position T${n.index+1}">${svgEscape(txt)}</button>`;
 }).join('');
 const lanes=graph.lanes.length?graph.lanes.map((l,i)=>`<text class="bpmn-lane-label" x="20" y="${115+i*20}">${svgEscape(l)}</text>`).join(''):'';
 const pool=`<rect class="bpmn-pool" x="8" y="62" width="${graph.width-16}" height="${graph.external?420:445}"/><text x="22" y="87" class="bpmn-pool-label">POOL · CAMPUSPRINT (interner Ablauf)</text>`;
 const ext=graph.external?`<rect class="bpmn-pool external" x="8" y="519" width="${graph.width-16}" height="84"/><text class="bpmn-pool-label" x="22" y="541">POOL · ${svgEscape(graph.external)}</text>`:'';
 const legend=`<div class="bpmn-inline-legend"><span>○ Start</span><span>◉ Ende</span><span>◇× XOR: ein Weg</span>${graph.parallel?'<span>◇+ AND: alle Wege</span>':''}${graph.loop?'<span>↶ Rückführung</span>':''}${graph.external?'<span>┄ Nachrichtenfluss zwischen Pools</span>':''}<span>⋯ Datenassoziation</span></div>`;
 return `<div class="bpmn-scroll" tabindex="0" aria-label="BPMN-Prozessdiagramm, bei Bedarf horizontal scrollen"><div class="bpmn-canvas" style="width:${graph.width}px;height:${graph.height}px"><svg class="bpmn-svg" xmlns="http://www.w3.org/2000/svg" width="${graph.width}" height="${graph.height}" viewBox="0 0 ${graph.width} ${graph.height}" role="img" aria-label="BPMN mit ${c.model.length} Tätigkeiten, ${graph.parallel?'paralleler Vorbereitung und ':''}${graph.gateways.length} Entscheidungsgateways${graph.loop?' sowie Rückschleife':''}"><defs><marker id="seqArrow" markerWidth="10" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#37566c"/></marker><marker id="msgArrow" markerWidth="10" markerHeight="9" refX="8" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" fill="none" stroke="#587a9b"/></marker></defs>${pool}${ext}${lanes}${edges}${renderSvgNodes(graph,mode==='solution',labels,mode)}</svg>${mode==='solution'?'':taskSlots}</div></div>${legend}`;
}
