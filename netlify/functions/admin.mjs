import {randomBytes} from 'node:crypto';
import {readBody,activeProgress,clearFailed,endSession,fail,getSession,hashPassword,json,limited,markFailed,newSession,originOkay,progress,safeEqual,safeError,settings,users} from '../lib/shared.mjs';
export default async function handler(req){try{
 if(req.method==='GET'){
  const s=await getSession(req);if(s?.role!=='teacher')return fail('Lehrerzugang erforderlich',401);
  const results=[];for await(const page of users().list({paginate:true}))for(const row of page.blobs){const u=await users().get(row.key,{type:'json'});if(!u)continue;const p=await activeProgress(u),g=p.game;results.push({key:row.key,nick:u.nick,klasse:u.klasse,createdAt:u.createdAt,updatedAt:p.updatedAt,processes:Object.fromEntries(Object.entries(g.runs).map(([id,r])=>[id,{step:r.step,stage:r.stage,completed:r.completed,helpUsed:r.helpUsed,solutionUsed:r.solutionUsed,logs:r.logs.length}])),quizSkipped:Object.values(g.quiz).reduce((sum,q)=>sum+(q.skipped||0),0),score:g.score,coins:g.coins})}
  results.sort((a,b)=>a.klasse.localeCompare(b.klasse,'de')||a.nick.localeCompare(b.nick,'de'));return json({ok:true,users:results});
 }
 if(req.method!=='POST')return fail('Methode nicht erlaubt',405);if(!originOkay(req))return fail('Ungültiger Ursprung',403);const data=await readBody(req);
 if(data.action==='login'){
  const code=process.env.TEACHER_ACCESS_CODE;if(!code||code.length<12)return fail('TEACHER_ACCESS_CODE in Netlify mit mindestens 12 Zeichen anlegen.',503);
  if(await limited(req,'teacher',6))return fail('Zu viele Versuche. Bitte später erneut versuchen.',429);
  if(typeof data.code!=='string'||!safeEqual(data.code,code)){await markFailed(req,'teacher');return fail('Lehrercode falsch.',403)}await clearFailed(req,'teacher');const cookie=await newSession('teacher');return json({ok:true,role:'teacher'},200,{'Set-Cookie':cookie});
 }
 const s=await getSession(req);if(s?.role!=='teacher')return fail('Lehrerzugang erforderlich',401);
 if(data.action==='logout'){await endSession(s);return json({ok:true},200,{'Set-Cookie':'cp_ek_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0'})}
 if(data.action==='reset-all'){if(data.confirm!=='ALLE')return fail('Zur Bestätigung ALLE eingeben.');await settings().setJSON('reset-epoch',{epoch:randomBytes(16).toString('hex')});const result=await progress().deleteAll();return json({ok:true,message:`Alle gespeicherten Fortschritte zurückgesetzt (${result.deletedBlobs} Datensätze).`})}
 if(!['delete-user','reset-user','reset-password'].includes(data.action))return fail('Aktion unbekannt');
 const key=String(data.key||'');if(!/^user-[a-f0-9]{64}$/.test(key))return fail('Nutzerkennung ungültig.');const u=await users().get(key,{type:'json'});if(!u)return fail('Nutzer nicht gefunden',404);
 if(data.action==='delete-user'){if(data.confirm!==u.nick)return fail('Zur Bestätigung Nickname eingeben.');await users().delete(key);await progress().delete(u.id);return json({ok:true,message:'Nutzerkonto und Fortschritt gelöscht.'})}
 if(data.action==='reset-user'){await users().setJSON(key,{...u,progressVersion:(u.progressVersion||0)+1});await progress().delete(u.id);return json({ok:true,message:'Fortschritt dieses Kontos zurückgesetzt.'})}
 const temp=randomBytes(12).toString('base64url'),pw=await hashPassword(temp);await users().setJSON(key,{...u,...pw,version:(u.version||0)+1,mustChangePassword:true});return json({ok:true,message:'Neues vorläufiges Passwort erstellt. Bitte direkt weitergeben; es wird nicht erneut angezeigt.',temporary:temp});
}catch(e){return safeError(e)}}
