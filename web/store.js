import {encode,decode} from './save.js'
let db,previous,rawBackup
export const originalSave=()=>rawBackup
export async function openStore(){
 db=await new Promise((resolve,reject)=>{
  const r=indexedDB.open('nc-life',1)
  r.onupgradeneeded=()=>r.result.createObjectStore('slots')
  r.onsuccess=()=>resolve(r.result)
  r.onerror=()=>reject(r.error)
 })
 const slots=db.transaction('slots').objectStore('slots')
 const read=k=>new Promise((resolve,reject)=>{const r=slots.get(k);r.onsuccess=()=>resolve(r.result);r.onerror=reject})
 const [raw,prior,manual,original,point]=await Promise.all(['active','prior','manual','original','checkpoint'].map(read))
 previous=raw;rawBackup=original||(raw&&/^\{"schemaVersion":[1-6],/.test(raw)?raw:null)
 const safe=x=>{try{return decode(x)}catch{return null}}
 const state=safe(raw),backup=safe(manual)||safe(prior)
 return {point,original,state,backup,broken:!!raw&&!state,recent:safe(prior)}
}
export function write(state,replace=false){
 return new Promise((resolve,reject)=>{
 const tx=db.transaction('slots','readwrite'),slots=tx.objectStore('slots'),r=slots.get('active')
 tx.onabort=()=>reject(Error('storage'))
 r.onsuccess=()=>{
  if(r.result!==previous){reject(Error('conflict'));tx.abort();return}
  let rev=0
  try{decode(previous);if(JSON.parse(previous).schemaVersion<8)slots.put(previous,'original');rev=JSON.parse(previous).revision;slots.put(previous,'prior');if(replace)slots.put(previous,'manual')}catch{}
  const raw=encode(state,rev+1)
  try{decode(raw);slots.put(raw,'active')}catch{tx.abort();return}
  tx.oncomplete=()=>{previous=raw;resolve()}
 }
 })
}

// A checkpoint never replaces the automatic recovery slots.
export function checkpoint(expected){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction('slots','readwrite'),slots=tx.objectStore('slots')
  const active=slots.get('active'),saved=slots.get('checkpoint')
  tx.onabort=()=>reject(Error('conflict'))
  saved.onsuccess=()=>{
   if(!previous||active.result!==previous||saved.result!==expected){tx.abort();return}
   try{decode(previous);slots.put(previous,'checkpoint')}catch{tx.abort()}
  }
  tx.oncomplete=()=>resolve(active.result)
 })
}
