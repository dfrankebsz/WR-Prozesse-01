import {readBody,activeProgress,cleanGame,mergeGame,epochFor,fail,getSession,json,originOkay,progress,safeError,users} from '../lib/shared.mjs';
export default async function handler(req){try{
 const s=await getSession(req);if(s?.role!=='student')return fail('Anmeldung erforderlich',401);
 if(req.method==='GET')return json({ok:true,progress:await activeProgress(s.user)});
 if(req.method!=='POST')return fail('Methode nicht erlaubt',405);
 if(!originOkay(req))return fail('Ungültiger Ursprung',403);
 const data=await readBody(req);
 if(data.action==='reset-self'){
  if(data.confirm!=='NEU')return fail('Bestätigung erforderlich.');
  const updatedUser={...s.user,progressVersion:(s.user.progressVersion||0)+1};
  await users().setJSON(s.key,updatedUser);await progress().delete(s.user.id);
  return json({ok:true,progress:await activeProgress(updatedUser)});
 }
 const expected=await epochFor(s.user),old=await activeProgress(s.user);
 if(data.epoch!==expected)return json({ok:true,reset:true,progress:old});
 const incoming=cleanGame(data.game),merged=mergeGame(old.game,incoming);
 const updatedAt=new Date().toISOString();await progress().setJSON(s.user.id,{epoch:expected,game:merged,updatedAt});
 return json({ok:true,progress:{epoch:expected,game:merged,updatedAt}});
}catch(e){return safeError(e)}}
