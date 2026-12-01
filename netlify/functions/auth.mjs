import {readBody,clearFailed,createUser,emptyGame,activeProgress,endSession,fail,getSession,hashPassword,identity,json,limited,markFailed,newSession,originOkay,progress,publicUser,safeError,users,validate,verifyPassword,expiredCookie} from '../lib/shared.mjs';
export default async function handler(req){try{
 if(req.method==='GET'){const s=await getSession(req);if(!s)return json({ok:true,role:'guest'});if(s.role==='teacher')return json({ok:true,role:'teacher'});const p=await activeProgress(s.user);return json({ok:true,role:'student',user:publicUser(s.user),progress:p})}
 if(req.method!=='POST')return fail('Methode nicht erlaubt',405);
 if(!originOkay(req))return fail('Ungültiger Ursprung',403);
 const data=await readBody(req),action=data.action;
 if(action==='logout'){const s=await getSession(req);await endSession(s);return json({ok:true,role:'guest'},200,{'Set-Cookie':expiredCookie})}
 if(action==='change-password'){const s=await getSession(req);if(s?.role!=='student')return fail('Bitte zunächst anmelden.',401);if(!await verifyPassword(String(data.oldPassword||''),s.user))return fail('Bisheriges Passwort stimmt nicht.',403);if(typeof data.newPassword!=='string'||data.newPassword.length<8||data.newPassword.length>128)return fail('Neues Passwort: 8–128 Zeichen');const pw=await hashPassword(data.newPassword);await users().setJSON(s.key,{...s.user,...pw,mustChangePassword:false,version:(s.user.version||0)+1});await endSession(s);return json({ok:true,role:'guest',message:'Passwort geändert. Bitte neu anmelden.'},200,{'Set-Cookie':expiredCookie})}
 const klasse=String(data.klasse??'Einkauf').trim(),nick=String(data.nick??'').trim(),password=data.password;
 const invalid=validate({klasse,nick,password});if(invalid)return fail(invalid);
 const key=identity(klasse,nick),db=users();
 if(action==='register'){const pw=await hashPassword(password),record=createUser(klasse,nick,pw);const v=await db.setJSON(key,record,{onlyIfNew:true});if(!v.modified)return fail('Nickname existiert in dieser Klasse bereits.',409);const p={epoch:`initial:0`,game:emptyGame()};const s=await newSession('student',key,0);return json({ok:true,role:'student',user:publicUser(record),progress:await activeProgress(record)},201,{'Set-Cookie':s})}
 if(action==='login'){const scope='student:'+key;if(await limited(req,scope,8))return fail('Zu viele Versuche. Bitte später erneut versuchen.',429);const record=await db.get(key,{type:'json'});if(!record||!await verifyPassword(password,record)){await markFailed(req,scope);return fail('Klasse, Nickname oder Passwort stimmt nicht.',401)}await clearFailed(req,scope);const s=await newSession('student',key,record.version||0);return json({ok:true,role:'student',user:publicUser(record),progress:await activeProgress(record)},200,{'Set-Cookie':s})}
 return fail('Unbekannte Aktion');
}catch(e){return safeError(e)}}
