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
export const emptyGame=()=>({version:2,phase:'welcome',quizIndex:0,quizSkipped:0,introStep:0,advancedStep:0,score:0,coins:0,streak:0,achievements:[],outfit:'classic',ownedOutfits:['classic'],activity:[],introMap:{},helpMap:{},helpPrompt:0,approvalGranted:false,finalMail:false,helpUsed:false,helpFinished:false,paperFinished:false,bonusUnlocked:false,bonusStep:0,bonusFinished:false,player:{x:51,y:82},gameTime:0});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,Number.isFinite(Number(v))?Number(v):min));
const text=(v,max=120)=>typeof v==='string'?v.slice(0,max):'';
export function cleanGame(src){const def=emptyGame(),g=src&&typeof src==='object'&&!Array.isArray(src)?src:{};const validPhase=['welcome','quiz','intro','map','advanced','paper','done','bonus'];
 const cleanMap=(a,allowed)=>Object.fromEntries(Object.entries(a&&typeof a==='object'&&!Array.isArray(a)?a:{}).filter(([k,v])=>allowed.includes(k)&&allowed.includes(v)).slice(0,12));
 return {...def,phase:validPhase.includes(g.phase)?g.phase:def.phase,quizIndex:clamp(g.quizIndex,0,4),quizSkipped:clamp(g.quizSkipped,0,4),introStep:clamp(g.introStep,0,4),advancedStep:clamp(g.advancedStep,0,7),score:clamp(g.score,0,20000),coins:clamp(g.coins,0,10000),streak:clamp(g.streak,0,100),achievements:Array.isArray(g.achievements)?[...new Set(g.achievements.filter(x=>['fuenf-schritte','bonus-fuchs','meister-des-einkaufs'].includes(x)))]:[],outfit:['classic','mint','sunset','violet'].includes(g.outfit)?g.outfit:'classic',ownedOutfits:[...new Set(['classic',...(Array.isArray(g.ownedOutfits)?g.ownedOutfits.filter(x=>['classic','mint','sunset','violet'].includes(x)):[])])],activity:Array.isArray(g.activity)?g.activity.slice(0,80).map(a=>({title:text(a?.title,70),detail:text(a?.detail,400),time:text(a?.time,10)})):[],introMap:cleanMap(g.introMap,['a','b','c','d']),helpMap:cleanMap(g.helpMap,['a','b','c','d','e','f','g','h']),helpPrompt:clamp(g.helpPrompt,0,2),approvalGranted:!!g.approvalGranted,finalMail:!!g.finalMail,helpUsed:!!g.helpUsed,helpFinished:!!g.helpFinished,paperFinished:!!g.paperFinished,bonusUnlocked:!!g.bonusUnlocked,bonusStep:clamp(g.bonusStep,0,4),bonusFinished:!!g.bonusFinished,player:{x:clamp(g.player?.x,9,92),y:clamp(g.player?.y,50,91)},gameTime:clamp(g.gameTime,0,1e7)};
}
export async function epochFor(user){const all=await settings().get('reset-epoch',{type:'json'});return `${all?.epoch||'initial'}:${Number(user.progressVersion||0)}`}
export async function activeProgress(user){const epoch=await epochFor(user),saved=await progress().get(user.id,{type:'json'});if(!saved||saved.epoch!==epoch)return {epoch,game:emptyGame(),updatedAt:null};return {epoch,game:cleanGame(saved.game),updatedAt:saved.updatedAt||null}}
export const createUser=(klasse,nick,pw)=>({id:'u-'+randomUUID(),klasse,nick,...pw,version:0,progressVersion:0,createdAt:new Date().toISOString(),mustChangePassword:false});
export function level(game){if(game.bonusFinished)return 900;if(game.phase==='bonus')return 700+game.bonusStep;if(game.phase==='done')return 650;const phaseOrder=['welcome','quiz','intro','map','advanced','paper'];return Math.max(0,phaseOrder.indexOf(game.phase))*100+(game.phase==='quiz'?game.quizIndex:game.phase==='intro'?game.introStep:game.phase==='advanced'?game.advancedStep:0)}
