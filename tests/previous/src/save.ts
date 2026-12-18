import {initial,validateCity} from './city.ts'
import {blank,gear,validateChrome} from './chrome.ts'
import {gigs} from './gigs.ts'
import {create,need,maxAP,historyTotals} from './engine.ts'
import {actions,economy,limits,check} from './content.ts'
import type {Life} from './engine.ts'
const integer=(x:number,max:number)=>Number.isSafeInteger(x)&&x>=0&&x<=max
function hash(s:string){
 let n=2166136261
 for(let i=0;i<s.length;i++)n=Math.imul(n^s.charCodeAt(i),16777619)
 return n>>>0
}
export function encode(state:Life,revision:number,savedAt=Date.now()){
 const data={schemaVersion:6,contentVersion:4,balanceVersion:9,revision,savedAt,state}
 return JSON.stringify({...data,checksum:hash(JSON.stringify(data))})
}
// First supported schema. Future migrations must operate on a parsed copy.
export function decode(raw:string):Life{
 check(typeof raw==='string'&&raw.length<100000)
 const {checksum,...data}=JSON.parse(raw)
 check(checksum===hash(JSON.stringify(data))&&((data.schemaVersion===1&&data.contentVersion===1&&[1,2].includes(data.balanceVersion))||(data.schemaVersion===2&&data.contentVersion===2&&[3,4].includes(data.balanceVersion))||(data.schemaVersion===3&&data.contentVersion===2&&data.balanceVersion===5)||(data.schemaVersion===4&&data.contentVersion===2&&data.balanceVersion===6)||(data.schemaVersion===5&&data.contentVersion===3&&data.balanceVersion===7)||(data.schemaVersion===6&&data.contentVersion===4&&[8,9].includes(data.balanceVersion)))&&integer(data.revision,1e12)&&integer(data.savedAt,1e15))
 const s:Life=data.state,b=create(s.path,s.name,s.seed)
 if(data.schemaVersion===1){
  check(!('cred' in s)&&!('completed' in s))
  Object.assign(s,{cred:0,completed:[]})
 }
 if(data.schemaVersion<3)Object.assign(s,{hp:100,scar:false,end:''})
 check(Array.isArray(s.log)&&s.log.length<=limits.log)
 if(data.schemaVersion<4)s.totals=historyTotals(s.log)
 if(data.schemaVersion<5)s.chrome=blank()
 if(data.schemaVersion<6)s.city=initial()
 validateCity(s)
 validateChrome(s)
 const t=s.totals
 check(t&&typeof t.partial==='boolean'&&integer(t.jobs,1e10)&&integer(t.wins,t.jobs)&&integer(t.earned,1e14)&&integer(t.spent,1e14))
 if(s.end)check(s.end==='age'?s.log[0]?.id==='turn'&&s.age>101:s.log[0]?.deathCheck===true)
 check(!s.chrome.crisis||!s.chrome.locked&&!s.end&&s.log[0]?.episode===5)
 check(typeof s.scar==='boolean'&&integer(s.hp,s.scar?90:100)&&['','gig','age','overload','install'].includes(s.end)&&(s.hp===0)===!!s.end)
 check(integer(s.cred,1e10)&&Array.isArray(s.completed)&&new Set(s.completed).size===s.completed.length&&s.completed.every(id=>typeof id==='string'&&Object.hasOwn(gigs,id)&&gigs[id].once))
 check(Object.keys(s).length===Object.keys(b).length)
 for(const k of ['family','talents','genes','rng'] as const)check(JSON.stringify(s[k])===JSON.stringify(b[k]))
 if(!s.active){check(JSON.stringify(s)===JSON.stringify(b));return b}
 check(s.active===true&&integer(s.age,1e8)&&s.age>=16&&integer(s.ap,maxAP(s.age))&&integer(s.stress,100)&&integer(s.cash,1e12))
 check(Array.isArray(s.stats)&&Array.isArray(s.xp)&&s.stats.length===5&&s.xp.length===5)
 s.stats.forEach((l,i)=>check(integer(l,20)&&l>=b.stats[i]&&integer(s.xp[i],l===20?0:need(l)-1)))
 check(Array.isArray(s.log)&&s.log.length>0&&s.log.length<=limits.log&&s.log[0].age===s.age)
 for(const e of s.log){
  check(e.mate===undefined||typeof e.mate==='string'&&/^[а-яА-ЯёЁ ·]+$/.test(e.mate))
  if(e.id==='city'){
   check(data.schemaVersion>=6&&typeof e.label==='string'&&/^[\p{L}\p{N} .,·()—+−-]{1,90}$/u.test(e.label)&&integer(e.age,s.age)&&integer(e.cash,1000000)&&integer(e.fee!,1000000)&&integer(e.xp,1000)&&integer(e.level,20)&&Number.isInteger(e.i)&&e.i!>=-1&&e.i!<5&&(e.i!>=0||!e.xp&&!e.level)&&Number.isInteger(e.stress)&&Math.abs(e.stress)<=100&&!e.gig&&!e.item&&!e.bill)
   continue
  }
  check(e.label===undefined&&e.i===undefined)
  check(e.episode===undefined||e.id==='turn'&&integer(e.episode,5)&&e.episode>0)
  check(e.hum===undefined||Number.isInteger(e.hum)&&Math.abs(e.hum)<=25)
  check(e.hpChange===undefined||Number.isInteger(e.hpChange)&&Math.abs(e.hpChange)<=100)
  if(['buy','install','remove'].includes(e.id)){
   check(typeof e.item==='string'&&Object.hasOwn(gear,e.item)&&s.chrome.owned.includes(e.item)&&integer(e.age,s.age)&&e.xp===0&&e.cash===0&&e.level===0&&integer(e.stress,10)&&!e.gig&&!e.bill)
   check(e.id==='buy'?e.fee===gear[e.item].price:e.fee===undefined)
   continue
  }
  check(e.item===undefined)
  check(e.id==='therapy'?e.fee===300&&e.cash===0:e.id==='clinic'?integer(e.fee!,500)&&e.fee!>0&&e.cash===0:e.fee===undefined)
  if(e.id==='gig'){
   check(data.schemaVersion>=2&&typeof e.gig==='string'&&Object.hasOwn(gigs,e.gig)&&typeof e.won==='boolean')
   const g=gigs[e.gig]
   check(integer(e.age,s.age)&&e.age>=2*g.age&&integer(e.level,20)&&integer(e.xp,500)&&integer(e.stress,100)&&!e.bill)
   if(e.outcome!==undefined){
    check(integer(e.outcome,4)&&typeof e.prepared==='boolean'&&e.won===(e.outcome<2))
    const rate=[1.5,1,.55,0,0][e.outcome]
    check(integer(e.cash,Math.ceil(g.max*1.65*rate)+Number(rate>0))&&e.cash>=Math.round(g.min*.84*rate))
   }else check(e.won?integer(e.cash,Math.ceil(g.max*1.25))&&e.cash>=g.min:e.cash===0)
   continue
  }
  check(e.gig===undefined&&e.won===undefined)
  check(typeof e.id==='string'&&(['start','turn','clinic','therapy','disconnect','override'].includes(e.id)||Object.hasOwn(actions,e.id))&&integer(e.age,s.age)&&integer(e.level,20)&&integer(e.cash,1000)&&integer(e.xp,1000)&&Number.isInteger(e.stress)&&Math.abs(e.stress)<=100)
  if(e.bill!==undefined){
   check(data.balanceVersion>=2&&e.id==='turn'&&e.cash===0&&e.bill)
   const {income,paid,gap}=e.bill
   check(integer(e.bill.fees??0,3000000))
   const due=e.bill.due??(e.age>economy.adult*2?economy.needs+economy.rent:0)
   check(integer(due,20000))
   check(integer(e.bill.profit??0,30000)&&integer(income,150000)&&integer(paid,due)&&integer(gap,due)&&paid+gap===due)
  }
 }
 return s
}
