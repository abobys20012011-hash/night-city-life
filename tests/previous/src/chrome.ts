import {check,traits,attributes} from './content.ts'
import type {Life} from './engine.ts'
export const zones=['Кора','Оптика','ОС','Сердце','Нервы','Руки','Кисти','Скелет','Кожа','Ноги','Энграмма','Каркас']
export const docs=['Уличный риппер','Лицензированная клиника','Корпоративная клиника','Чёрный рынок','Лаборатория']
export const grades=['Обычный','Улучшенный','Редкий','Эпический','Легендарный']
// ID, name, zone, clinic, price, capacity, load, stat, bonus
const rows:[string,string,number,number,number,number,number,number,number][]=[
 ['memo','Memo Lite',0,0,550,2,2,3,1],['prism','Prism Cache',0,1,3400,5,5,2,2],['lattice','Lattice',0,2,14500,10,9,3,4],
 ['iris','Iris 01',1,0,650,3,2,1,1],['focus','Deep Focus',1,1,2800,4,4,4,2],['halo','Halo Wide',1,3,9600,8,8,1,3],
 ['deck','Cyberdeck',2,1,3600,6,6,3,3],['sandy','Sandevistan',2,2,16900,12,10,1,5],['rage','Berserk',2,3,15500,10,12,0,5],
 ['pace','Pace',3,0,950,3,3,0,1],['pulse','Pulse Twin',3,1,4900,6,5,0,2],['heart','Second Heart',3,4,82000,20,19,0,3],
 ['loop','Reflex Loop',4,1,3200,5,5,1,2],['still','Stillwater',4,0,800,3,2,4,1],['arc','Arc Relay',4,3,12900,9,11,1,4],
 ['lift','Lift Assist',5,0,700,3,3,0,1],['servo','Servo Pair',5,1,5800,6,6,0,3],['titan','Titan',5,4,32000,15,17,0,6],
 ['pin','Pinpoint',6,0,500,2,1,2,1],['touch','Fine Touch',6,1,3700,5,4,2,2],['trace','Trace',6,2,9200,8,7,3,3],
 ['bone','Flex Bone',7,0,1400,4,3,0,1],['spine','Axis Spine',7,1,6700,7,6,2,3],['atlas','Atlas',7,3,27500,14,16,0,5],
 ['veil','Veil',8,0,1200,4,3,4,1],['mirror','Mirror Skin',8,2,8200,8,7,4,3],['ghost','Ghost Mesh',8,3,28000,13,15,4,5],
 ['step','Soft Step',9,0,900,3,2,1,1],['spring','Spring',9,1,4500,5,5,1,2],['stride','Long Stride',9,2,12500,9,8,1,4],
 ['echo','Echo Archive',10,4,36000,14,16,3,6],['mask','Persona',10,2,19100,12,11,4,4],
 ['brace','Carbon Brace',11,1,7300,7,6,0,3],['forge','Forge',11,3,21000,11,12,2,5],['nova','Nova Frame',11,4,51000,17,19,0,7]
]
export const gear=Object.fromEntries(rows.map(([id,name,z,d,price,cap,load,i,n])=>{
 check(/^[a-z]+$/.test(id)&&zones[z]&&docs[d]&&attributes[i]&&[price,cap,load,n].every(x=>Number.isInteger(x)&&x>0))
 return [id,{id,name,z,d,price,cap,load,i,n,grade:[2500,8000,25000,80000,Infinity].findIndex(p=>price<p)}] as const
}))
check(Object.keys(gear).length===rows.length)
export const blank=()=>({owned:[] as string[],on:[] as string[],loss:0,attempt:0,cooldown:0,locked:false,crisis:false})
export const natural=(s:Life,i:number)=>s.stats[i]+s.talents.reduce((v,k)=>v+(traits[k][attributes[i]]||0),0)
export const mod=(s:Life,i:number)=>s.chrome.on.reduce((v,id)=>v+(gear[id].i===i?gear[id].n:0),0)
export const access=(s:Life,d:number)=>s.age<32?'С 16 лет':d===0?'':s.age<36?'С 18 лет':d===1?'':d===2?(s.path==='corpo'||s.cred>=40||Math.max(...s.city.rep.slice(0,4))>=40?'':'Corpo, 40 Cred или 40 репутации у корпорации'):s.cred<(d===3?25:50)?'Нужно '+(d===3?25:50)+' Cred':''
export function metrics(s:Life,on=s.chrome.on){
 const limit=10+5*natural(s,2),max=100+2*natural(s,4)+2*s.city.kids.length
 const used=on.reduce((v,k)=>v+gear[k].cap,0)
 const load=Math.round(on.reduce((v,k)=>v+gear[k].load,0)*(1-s.genes[0]/500))
 const human=Math.max(0,max-load-s.chrome.loss)
 return {used,limit,max,load,human}
}
export function plan(s:Life,id:string){
 check(Object.hasOwn(gear,id))
 const g=gear[id],c=s.chrome,has=c.owned.includes(id),old=c.on.find(k=>gear[k].z===g.z)
 const action=old===id?'remove':has?'install':'buy'
 const on=c.on.filter(k=>k!==old)
 if(action!=='remove')on.push(id)
 const next=metrics(s,on)
 const blocked=next.used>next.limit?'Не хватает вместимости':next.load>next.max?'Слишком высокая нагрузка':''
 const chance=Math.min(100,[86,95,98,83,93][g.d]+natural(s,2)+Math.floor(s.genes[1]/20)-g.grade*2)
 const reason=action==='buy'?access(s,g.d)||(s.cash<g.price?'Не хватает денег':''):!s.ap?'Нет AP':action==='remove'?'':blocked||(s.hp<=25?'Сначала восстанови HP':'')
 const fatal=g.d>=3&&chance<100?Math.max(1,6-natural(s,0)):0
 return {g,action,on,old,next,blocked,chance,reason,fatal}
}
export function validateChrome(s:Life){
 const c=s.chrome
 for(const a of [c.owned,c.on])check(Array.isArray(a)&&a.length<=rows.length&&new Set(a).size===a.length&&a.every(id=>typeof id==='string'&&Object.hasOwn(gear,id)))
 check(c.on.every(id=>c.owned.includes(id))&&new Set(c.on.map(id=>gear[id].z)).size===c.on.length)
 check([c.loss,c.attempt,c.cooldown].every(x=>Number.isSafeInteger(x)&&x>=0)&&c.loss<=200&&c.cooldown<=6&&typeof c.crisis==='boolean'&&typeof c.locked==='boolean')
 const m=metrics(s)
 check(m.used<=m.limit&&m.load<=m.max&&(!c.owned.length||s.age>=32))
}
export const stages=['Стабильность','Напряжение','Нестабильность','Диссоциация','Предкиберпсихоз','Киберпсихоз']
export function psyche(s:Life,on=s.chrome.on){
 const m=metrics(s,on)
 const stage=s.chrome.locked?5:[80,60,40,20,5,0].findIndex(x=>100*m.human>=x*m.max)
 return {stage,name:stages[stage],risk:[0,2,8,18,35,65][stage],combat:[0,0,5,15,30,60][stage],penalty:[0,0,1,1,2,2][stage]}
}

export const protectedByHeart=(s:Life)=>s.chrome.on.includes('heart')&&!s.chrome.cooldown
