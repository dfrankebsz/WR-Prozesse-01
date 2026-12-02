import {randomBytes,randomUUID,scrypt as scryptCallback,createHash,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {getStore} from '@netlify/blobs';
const scrypt=promisify(scryptCallback);
const PREFIX='campusprint-prozesswelt-einkauf-v2';
const store=(name)=>getStore({name:`${PREFIX}-${name}`,consistency:'strong'});
export const users=()=>store('users');
export const progress=()=>store('progress');
export const sessions=()=>store('sessions');
export const settings=()=>store('settings');
export const attempts=()=>store('attempts');
export const json=(data,status=200,headers={})=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers}});
export const fail=(error,status=400)=>json({ok:false,error},status);
export function safeError(err){console.error('CampusPrint function:',err);return fail('Der Server ist vorübergehend nicht verfügbar.',500)}
export function originOkay(req){const origin=req.headers.get('origin');if(!origin)return true;try{return new URL(origin).host===new URL(req.url).host;}catch{return false;}}
export async function readBody(req){const t=await req.text();if(t.length>30000)throw Error('Eingabe zu lang');return JSON.parse(t||'{}')}
export function validate(data){const klasse=String(data.klasse??'Einkauf').trim(),nick=String(data.nick??'').trim(),password=data.password;
 if(!/^[\p{L}\p{N} ._-]{2,28}$/u.test(klasse))return 'Klasse: 2–28 Buchstaben/Zahlen, Leerzeichen, . _ -.';
 if(!/^[\p{L}\p{N} _-]{3,24}$/u.test(nick))return 'Nickname: 3–24 Zeichen, Buchstaben/Zahlen, Leerzeichen, _ -.';
 if(typeof password!=='string'||password.length<8||password.length>128)return 'Passwort: 8–128 Zeichen.';
 return null;
}
export const identity=(klasse,nick)=>'user-'+createHash('sha256').update(`${klasse.trim().toLocaleLowerCase('de-DE')}|${nick.trim().toLocaleLowerCase('de-DE')}`).digest('hex');
export async function hashPassword(password,salt=randomBytes(16).toString('hex')){const b=await scrypt(password,salt,64,{N:16384,r:8,p:1});return {salt,hash:Buffer.from(b).toString('hex')}}
export async function verifyPassword(password,record){if(!record?.salt||!record?.hash)return false;const candidate=await hashPassword(password,record.salt),a=Buffer.from(candidate.hash,'hex'),b=Buffer.from(record.hash,'hex');return a.length===b.length&&timingSafeEqual(a,b)}
export function safeEqual(a,b){return timingSafeEqual(createHash('sha256').update(String(a)).digest(),createHash('sha256').update(String(b)).digest())}
const cookie=(req,name)=>{const entry=(req.headers.get('cookie')||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='));return entry?entry.slice(name.length+1):null};
const sessKey=(token)=>createHash('sha256').update(token).digest('hex');
export async function newSession(role,key='',version=0){const token=randomBytes(32).toString('hex'),expires=Date.now()+(role==='teacher'?8:24*7)*3600*1000;await sessions().setJSON(sessKey(token),{role,key,version,expires});return `cp_ek_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${Math.floor((expires-Date.now())/1000)}`}
export async function getSession(req){const token=cookie(req,'cp_ek_session');if(!token||!/^[a-f0-9]{64}$/.test(token))return null;const item=await sessions().get(sessKey(token),{type:'json'});if(!item||item.expires<Date.now())return null;if(item.role==='teacher')return {...item,token};const record=await users().get(item.key,{type:'json'});if(!record||Number(record.version||0)!==Number(item.version||0))return null;return {...item,token,user:record}}
export async function endSession(s){if(s?.token)await sessions().delete(sessKey(s.token))}
export const expiredCookie='cp_ek_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0';
const clientIP=req=>req.headers.get('x-nf-client-connection-ip')||req.headers.get('cf-connecting-ip')||'unspecified';
const failedKey=(req,scope)=>createHash('sha256').update(scope+'|'+clientIP(req)).digest('hex');
export async function limited(req,scope,limit=8){const v=await attempts().get(failedKey(req,scope),{type:'json'});return !!(v?.until>Date.now()&&v.count>=limit)}
export async function markFailed(req,scope){const key=failedKey(req,scope),st=attempts(),old=await st.get(key,{type:'json'}),v=old?.until>Date.now()?old:{count:0,until:Date.now()+15*60*1000};await st.setJSON(key,{count:v.count+1,until:v.until})}
export async function clearFailed(req,scope){await attempts().delete(failedKey(req,scope))}
export const publicUser=u=>({nick:u.nick,klasse:u.klasse,mustChangePassword:!!u.mustChangePassword});
const V4_LENGTHS={'einkauf-intro':4,'einkauf-advanced':8,'einkauf-bonus':4,'vertrieb-intro':4,'vertrieb-advanced':5,'vertrieb-bonus':4,'personal-intro':4,'personal-advanced':5,'personal-bonus':4,'buchhaltung-intro':4,'buchhaltung-advanced':6,'buchhaltung-bonus':4,'produktion-intro':4,'produktion-advanced':6,'produktion-bonus':4};
const CASE_LENGTHS={'einkauf-intro':7,'einkauf-advanced':6,'einkauf-bonus':7,'vertrieb-intro':7,'vertrieb-advanced':6,'vertrieb-bonus':7,'personal-intro':7,'personal-advanced':6,'personal-bonus':7,'buchhaltung-intro':7,'buchhaltung-advanced':6,'buchhaltung-bonus':7,'produktion-intro':7,'produktion-advanced':6,'produktion-bonus':7};
const CASE_KEYS=Object.keys(CASE_LENGTHS);
const DEFAULT_RUN=()=>({attempt:0,solutionUsed:false,stage:'play',step:0,completed:false,helpUsed:false,helpLevel:0,labels:{},choices:{},logs:[]});
export const emptyGame=()=>({version:7,department:'einkauf',activeId:null,quiz:{einkauf:{idx:0,skipped:0,done:false},vertrieb:{idx:0,skipped:0,done:false},personal:{idx:0,skipped:0,done:false},buchhaltung:{idx:0,skipped:0,done:false},produktion:{idx:0,skipped:0,done:false}},runs:Object.fromEntries(CASE_KEYS.map(k=>[k,DEFAULT_RUN()])),score:0,coins:0,streak:0,achievements:[],outfit:'classic',ownedOutfits:['classic'],rewarded:[],player:{x:51,y:82}});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(v))?Math.trunc(Number(v)):min));
const text=(v,max=120)=>typeof v==='string'?v.slice(0,max):'';
const pick=(v,allowed,defaultValue)=>allowed.includes(v)?v:defaultValue;
const labelMap=(v)=>Object.fromEntries(Object.entries(v&&typeof v==='object'&&!Array.isArray(v)?v:{}).filter(([k,val])=>/^\d{1,2}$/.test(k)&&/^\d{1,2}$/.test(String(val))&&Number(k)<16&&Number(val)<16).slice(0,16).map(([k,val])=>[k,String(val)]));
const choicesMap=(v)=>Object.fromEntries(Object.entries(v&&typeof v==='object'&&!Array.isArray(v)?v:{}).filter(([k,val])=>/^[a-z0-9-]{2,44}$/.test(k)&&(typeof val==='string'||typeof val==='number'||typeof val==='object')).slice(0,22).map(([k,val])=>[k,typeof val==='object'?Object.fromEntries(Object.entries(val||{}).slice(0,6).map(([key,v])=>[text(key,18),text(String(v),30)])):text(String(val),30)]));
function cleanRun(src,key,sourceVersion=7){const r=src&&typeof src==='object'&&!Array.isArray(src)?src:{},base=DEFAULT_RUN(),len=CASE_LENGTHS[key];const needsRestart=sourceVersion===5&&key.endsWith('-advanced')&&!r.completed;const step=needsRestart?0:sourceVersion<=4&&!r.completed&&r.stage==='play'?Math.min(len-1,Math.round(clamp(r.step,0,V4_LENGTHS[key])*len/V4_LENGTHS[key])):clamp(r.step,0,len);return {...base,attempt:clamp(r.attempt,0,5000),solutionUsed:needsRestart?false:!!r.solutionUsed,stage:needsRestart?'play':pick(r.stage,['play','map','paper','done'],'play'),step,completed:!!r.completed,helpUsed:needsRestart?false:!!r.helpUsed,helpLevel:needsRestart?0:clamp(r.helpLevel,0,2),labels:needsRestart?{}:labelMap(r.labels),choices:needsRestart?{}:choicesMap(r.choices),logs:needsRestart?[]:Array.isArray(r.logs)?r.logs.slice(0,40).map(x=>({title:text(x?.title,110),detail:text(x?.detail,600),...(typeof x?.stepId==='string'&&/^[a-z]{2}-[a-z0-9-]{2,40}$/.test(x.stepId)?{stepId:x.stepId}:{}),...(typeof x?.selected==='string'?{selected:text(x.selected,250)}:{})})):[]}}
function migrateLegacy(g){const base=emptyGame(),phase=g.phase||'welcome',to=base.runs;
 if(['intro','map','advanced','paper','done','bonus'].includes(phase)){
  const r=to['einkauf-intro'];r.step=phase==='intro'?clamp(g.introStep,0,4):4;r.stage=phase==='intro'?'play':phase==='map'?'map':'done';r.completed=!['intro','map'].includes(phase);
 }
 if(['advanced','paper','done','bonus'].includes(phase)){
  const r=to['einkauf-advanced'];r.step=phase==='advanced'?clamp(g.advancedStep,0,8):8;r.stage=phase==='advanced'?'play':phase==='paper'?'paper':'done';r.completed=!!g.paperFinished||phase==='done'||phase==='bonus';r.helpUsed=!!g.helpUsed;
 }
 if(phase==='bonus'||g.bonusFinished){const r=to['einkauf-bonus'];r.step=clamp(g.bonusStep,0,4);r.stage=g.bonusFinished?'done':'play';r.completed=!!g.bonusFinished}
 if(Array.isArray(g.activity)){
  // Legacy list was global. Preserve as reference in the most plausible process history.
  for(const entry of g.activity.slice().reverse()){
   const title=text(entry?.title,110),detail=text(entry?.detail,600);const key=/bonus|rabatt|lagerkapazität|kapitalbindung/i.test(title+' '+detail)?'einkauf-bonus':/angebot|lieferant|bestell|termin|mehrpreis|freigabe|fairwear|textilnord/i.test(title+' '+detail)?'einkauf-advanced':'einkauf-intro';
   to[key].logs.push({title,detail})
  }
 }
 base.quiz.einkauf={idx:clamp(g.quizIndex,0,4),skipped:clamp(g.quizSkipped,0,4),done:phase!=='quiz'&&phase!=='welcome'};
 base.score=clamp(g.score,0,100000);base.coins=clamp(g.coins,0,50000);base.outfit=pick(g.outfit,['classic','mint','sunset','violet'],'classic');base.ownedOutfits=Array.isArray(g.ownedOutfits)?[...new Set(['classic',...g.ownedOutfits.filter(x=>['classic','mint','sunset','violet'].includes(x))])]:['classic'];base.player={x:clamp(g.player?.x,9,92),y:clamp(g.player?.y,50,91)};base.activeId=phase==='bonus'?'einkauf-bonus':['advanced','paper','done'].includes(phase)?'einkauf-advanced':phase==='intro'||phase==='map'?'einkauf-intro':null;
 return base;
}
export function cleanGame(src){const g=src&&typeof src==='object'&&!Array.isArray(src)?src:{},v=g.version===2?migrateLegacy(g):g,def=emptyGame();const quizzes={};for(const d of ['einkauf','vertrieb','personal','buchhaltung','produktion']){const q=v.quiz?.[d]||{};quizzes[d]={idx:clamp(q.idx,0,4),skipped:clamp(q.skipped,0,4),done:!!q.done}}
 const runs=Object.fromEntries(CASE_KEYS.map(k=>[k,cleanRun(v.runs?.[k],k,g.version===2?7:Number(g.version||7))]));
 const achievements=Array.isArray(v.achievements)?[...new Set(v.achievements.filter(x=>['erster-fall','papierprofi','bonusprofi','quiz-entdecker'].includes(x)))]:[];
 const outfits=['classic','mint','sunset','violet'];
 return {...def,department:pick(v.department,['einkauf','vertrieb','personal','buchhaltung','produktion'],'einkauf'),activeId:CASE_KEYS.includes(v.activeId)?v.activeId:null,quiz:quizzes,runs,score:clamp(v.score,0,100000),coins:clamp(v.coins,0,50000),streak:clamp(v.streak,0,5000),achievements,outfit:pick(v.outfit,outfits,'classic'),ownedOutfits:[...new Set(['classic',...(Array.isArray(v.ownedOutfits)?v.ownedOutfits.filter(x=>outfits.includes(x)):[])])],rewarded:Array.isArray(v.rewarded)?[...new Set(v.rewarded.filter(x=>typeof x==='string'&&/^[a-z0-9:-]{3,80}$/.test(x)).slice(0,250))]:[],player:{x:clamp(v.player?.x,9,92),y:clamp(v.player?.y,50,91)}};
}
function runWeight(r){return r.completed?10000:r.stage==='paper'||r.stage==='map'?8000+r.step:r.step*10}
export function mergeGame(oldSrc,newSrc){const a=cleanGame(oldSrc),b=cleanGame(newSrc);const runs={};for(const key of CASE_KEYS){const x=a.runs[key],y=b.runs[key];if(y.attempt>x.attempt)runs[key]=y;else if(x.attempt>y.attempt)runs[key]=x;else if(runWeight(y)>runWeight(x))runs[key]=y;else if(runWeight(x)>runWeight(y))runs[key]=x;else runs[key]=y.logs.length>=x.logs.length?y:x;}
 const quiz={};for(const d of ['einkauf','vertrieb','personal','buchhaltung','produktion'])quiz[d]=a.quiz[d].done&&!b.quiz[d].done?a.quiz[d]:b.quiz[d].done&&!a.quiz[d].done?b.quiz[d]:a.quiz[d].idx>b.quiz[d].idx?a.quiz[d]:b.quiz[d];
 return {...b,runs,quiz,score:Math.max(a.score,b.score),achievements:[...new Set([...a.achievements,...b.achievements])],ownedOutfits:[...new Set([...a.ownedOutfits,...b.ownedOutfits])],rewarded:[...new Set([...a.rewarded,...b.rewarded])].slice(0,250)};
}
export async function epochFor(user){const all=await settings().get('reset-epoch',{type:'json'});return `${all?.epoch||'initial'}:${Number(user.progressVersion||0)}`}
export async function activeProgress(user){const epoch=await epochFor(user),saved=await progress().get(user.id,{type:'json'});if(!saved||saved.epoch!==epoch)return {epoch,game:emptyGame(),updatedAt:null};return {epoch,game:cleanGame(saved.game),updatedAt:saved.updatedAt||null}}
export const createUser=(klasse,nick,pw)=>({id:'u-'+randomUUID(),klasse,nick,...pw,version:0,progressVersion:0,createdAt:new Date().toISOString(),mustChangePassword:false});
export function level(game){const g=cleanGame(game);return Object.values(g.runs).reduce((sum,r)=>sum+runWeight(r),0)}
