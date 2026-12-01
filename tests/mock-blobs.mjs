/** Test-only in-memory substitute; NEVER SHIP THIS DIRECTORY. */
const db=new Map();
export function getStore({name}){if(!db.has(name))db.set(name,new Map());const m=db.get(name);return {
 async get(key,{type}={}){const v=m.get(key);return v===undefined?null:v},
 async setJSON(key,v,{onlyIfNew}={}){if(onlyIfNew&&m.has(key))return {modified:false};m.set(key,structuredClone(v));return {modified:true}},
 async delete(key){m.delete(key)},
 async deleteAll(){const c=m.size;m.clear();return {deletedBlobs:c}},
 async *list({paginate}={}){yield {blobs:[...m.keys()].map(key=>({key}))}}
 }}
