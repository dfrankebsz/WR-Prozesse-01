import {readBody,activeProgress,cleanGame,epochFor,fail,getSession,json,level,originOkay,progress,safeError,users} from '../lib/shared.mjs';
export default async function handler(req){try{const s=await getSession(req);if(s?.role!=='student')return fail('Anmeldung erforderlich',401);
 if(req.method==='GET')return json({ok:true,progress:await activeProgress(s.user)});
 if(req.method!=='POST')return fail('Methode nicht erlaubt',405);if(!originOkay(req))return fail('Ungültiger Ursprung',403);
 const data=await readBody(req);if(data.action==='reset-self'){if(data.confirm!=='NEU')return fail('Bestätigung erforderlich.');await users().setJSON(s.key,{...s.user,progressVersion:(s.user.progressVersion||0)+1});await progress().delete(s.user.id);const updatedUser={...s.user,progressVersion:(s.user.progressVersion||0)+1};return json({ok:true,progress:await activeProgress(updatedUser)})}const expected=await epochFor(s.user),old=await activeProgress(s.user);
 if(data.epoch!==expected)return json({ok:true,reset:true,progress:old});
 const incoming=cleanGame(data.game);
 // Ein älteres Gerät darf keinen weiter fortgeschrittenen Cloud-Spielstand überschreiben.
 if(level(incoming)<level(old.game))return json({ok:true,progress:old,cloudAhead:true});
 if(level(incoming)===level(old.game)&&incoming.score<old.game.score&&incoming.activity.length<old.game.activity.length)return json({ok:true,progress:old,cloudAhead:true});
 const merged={...incoming,achievements:[...new Set([...(old.game.achievements||[]),...incoming.achievements])],score:Math.max(old.game.score,incoming.score),coins:incoming.coins,ownedOutfits:[...new Set([...(old.game.ownedOutfits||[]),...(incoming.ownedOutfits||[])])],bonusFinished:old.game.bonusFinished||incoming.bonusFinished};
 const updatedAt=new Date().toISOString();await progress().setJSON(s.user.id,{epoch:expected,game:merged,updatedAt});return json({ok:true,progress:{epoch:expected,game:merged,updatedAt}});
}catch(e){return safeError(e)}}
