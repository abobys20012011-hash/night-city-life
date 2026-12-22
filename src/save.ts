import {validateTurf} from './turf.ts'
import {verifyDiary} from './diary.ts'
import {verifyDeep} from './district.ts'
import {trial,legendNames} from './perks2.ts'
import {validateJob} from './careers.ts'
import {validateRoutines} from './routines.ts'
import {goals,bosses} from './catalog.ts'
import {profile,eq} from './combat.ts'
import {drawGoals} from './goals.ts'
import {freshRun,maxLevel,clinicCred} from './rules.ts'
import {migrate,previousGear} from './chrome.ts'
import {empty,settle,validateProfile} from './legacy.ts'
import {initial,validateCity} from './city.ts'
import {blank,gear,validateChrome} from './chrome.ts'
import {gigs} from './gigs.ts'
import {validateSocial} from './social.ts'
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
 const data={schemaVersion:8,contentVersion:6,balanceVersion:15,revision,savedAt,state}
 return JSON.stringify({...data,checksum:hash(JSON.stringify(data))})
}
// First supported schema. Future migrations must operate on a parsed copy.
export function decode(raw:string):Life{
 check(typeof raw==='string'&&raw.length<8000000)
 const {checksum,...data}=JSON.parse(raw)
 check(checksum===hash(JSON.stringify(data))&&((data.schemaVersion===8&&data.contentVersion===6&&[11,12,13,14,15].includes(data.balanceVersion))||(data.schemaVersion===1&&data.contentVersion===1&&[1,2].includes(data.balanceVersion))||(data.schemaVersion===2&&data.contentVersion===2&&[3,4].includes(data.balanceVersion))||(data.schemaVersion===3&&data.contentVersion===2&&data.balanceVersion===5)||(data.schemaVersion===4&&data.contentVersion===2&&data.balanceVersion===6)||(data.schemaVersion===5&&data.contentVersion===3&&data.balanceVersion===7)||(data.schemaVersion===6&&data.contentVersion===4&&[8,9].includes(data.balanceVersion)))&&integer(data.revision,1e12)&&integer(data.savedAt,1e15))
 check(!/[<>]/.test(JSON.stringify(data.state)))
 const s:Life=data.state
 if(data.schemaVersion>=6&&s.city?.rep?.length===16&&s.city?.shifts?.length===10){
  s.city.rep.push(0)
  s.city.shifts.push(0)
 }
 if(data.schemaVersion===8&&data.balanceVersion<14&&s.run?.battle&&s.chrome.on.includes('CY52'))s.run.battle.oldFrame=true
 if(data.schemaVersion===8){validateProfile(s.legacy,s.perks);validateRun(s)}
 if(data.schemaVersion===1){
  check(!('cred' in s)&&!('completed' in s))
  Object.assign(s,{cred:0,completed:[]})
 }
 if(data.schemaVersion<3)Object.assign(s,{hp:100,scar:false,end:''})
 check(Array.isArray(s.log)&&s.log.length<=limits.log)
 if(data.schemaVersion<4)s.totals=historyTotals(s.log)
 if(data.schemaVersion<5)s.chrome=blank()
 if(data.schemaVersion<6)s.city=initial()
 if(data.schemaVersion<7){
  Object.assign(s,{legacy:empty(),perks:{},run:{...freshRun(),old:true,rng:s.seed^0x1234567}})
  check(Array.isArray(s.chrome.owned)&&new Set(s.chrome.owned).size===s.chrome.owned.length&&s.chrome.on.every(k=>s.chrome.owned.includes(k)))
  if(s.chrome.on.length||s.log.some(e=>e.id==='install'))s.run.flags.push('chrome')
  migrate(s)
  const high=Math.min(s.totals.wins,Math.max(0,s.cred-s.totals.wins))
  s.run.tiers[0]=s.totals.wins-high;s.run.tiers[1]=high
  if(s.active&&!s.end&&s.age>=26){s.run.choice=s.age>=36?18:13;drawGoals(s)}
 }
 check(s.run.talentPool===undefined||s.run.talentPool===2)
 const b=create(s.path,s.name,s.seed,s.legacy,s.perks,s.run.old,s.run.hidden,s.run.counters.preferred||0,s.run.talentPool===2)
 if(trial(s)){check(integer(trial(s),8)&&s.legacy.archive.length>=2);b.run.counters.trial=trial(s)}
 if(s.run.routines)b.run.routines=s.run.routines
 validateCity(s)
 validateTurf(s)
 verifyDiary(s)
 if(s.run.blocks!==undefined){
  check(s.run.blocks&&Object.getPrototypeOf(s.run.blocks)===Object.prototype)
  for(const [z,p] of Object.entries(s.run.blocks))check(/^[0-7]$/.test(z)&&p&&integer(p.at,s.age)&&p.at>=32&&integer(p.side,1)&&(p.end===undefined||integer(p.end,1)&&s.age>=p.at+2))
 }
 validateChrome(s)
 const t=s.totals
 check(t&&typeof t.partial==='boolean'&&integer(t.jobs,1e10)&&integer(t.wins,t.jobs)&&integer(t.earned,1e14)&&integer(t.spent,1e14))
 if(s.end&&!['boss','operation','legend','escape','deal'].includes(s.end))check(s.end==='retire'?s.age>=80&&s.log[0]?.id==='retire':s.end==='age'?s.log[0]?.id==='turn'&&s.age>101:s.log[0]?.deathCheck===true)
 check(!s.chrome.crisis||!s.chrome.locked&&!s.end&&s.log[0]?.episode===5)
 check(typeof s.scar==='boolean'&&integer(s.hp,s.scar?90:100)&&['','boss','operation','legend','deal','escape','retire','gig','age','overload','install'].includes(s.end)&&(s.hp===0)===(!!s.end&&!['retire','escape','legend','deal'].includes(s.end)))
 check(integer(s.cred,1e10)&&Array.isArray(s.completed)&&new Set(s.completed).size===s.completed.length&&s.completed.every(id=>typeof id==='string'&&Object.hasOwn(gigs,id)&&gigs[id].once))
 check(Object.keys(s).length===Object.keys(b).length)
 for(const k of ['family','talents','genes','rng'] as const)check(JSON.stringify(s[k])===JSON.stringify(b[k]))
 if(!s.active){check(JSON.stringify(s)===JSON.stringify(b));return b}
 check(s.active===true&&integer(s.age,1e8)&&s.age>=16&&integer(s.ap,12)&&integer(s.stress,100)&&integer(s.cash,1e12))
 check(Array.isArray(s.stats)&&Array.isArray(s.xp)&&s.stats.length===5&&s.xp.length===5)
 s.stats.forEach((l,i)=>check(integer(l,maxLevel(s))&&l>=b.stats[i]&&integer(s.xp[i],l===maxLevel(s)?0:need(l)-1)))
 check(Array.isArray(s.log)&&s.log.length>0&&s.log.length<=limits.log&&s.log[0].age===s.age)
 for(const e of s.log){
  check(e.mate===undefined||typeof e.mate==='string'&&/^[а-яА-ЯёЁ ·]+$/.test(e.mate))
  if(e.id==='oldChrome'){check(typeof e.retired==='string'&&Object.hasOwn(previousGear,e.retired)&&!e.item&&!e.gig&&integer(e.age,s.age));continue}
  if(e.id==='extra'){check(typeof e.label==='string'&&e.label.length<=180&&!e.item&&!e.gig&&integer(e.age,s.age)&&integer(e.cash,1e10)&&integer(e.fee,1e10)&&!e.bill);continue}
  if(e.id==='city'){
   check(data.schemaVersion>=6&&typeof e.label==='string'&&/^[\p{L}\p{N} .,·()—+−-]{1,90}$/u.test(e.label)&&integer(e.age,s.age)&&integer(e.cash,1000000)&&integer(e.fee!,1000000)&&integer(e.xp,2000)&&integer(e.level,25)&&Number.isInteger(e.i)&&e.i!>=-1&&e.i!<5&&(e.i!>=0||!e.xp&&!e.level)&&Number.isInteger(e.stress)&&Math.abs(e.stress)<=100&&!e.gig&&!e.item&&!e.bill)
   continue
  }
  check(e.label===undefined&&e.i===undefined)
  check(e.episode===undefined||e.id==='turn'&&integer(e.episode,5)&&e.episode>0)
  check(e.hum===undefined||Number.isInteger(e.hum)&&Math.abs(e.hum)<=25)
  check(e.hpChange===undefined||Number.isInteger(e.hpChange)&&Math.abs(e.hpChange)<=100)
  if(['buy','install','remove'].includes(e.id)){
   check(typeof e.item==='string'&&Object.hasOwn(gear,e.item)&&s.chrome.owned.includes(e.item)&&integer(e.age,s.age)&&e.xp===0&&e.cash===0&&e.level===0&&integer(e.stress,10)&&!e.gig&&!e.bill)
   check(e.id==='buy'?[gear[e.item].price,gear[e.item].oldPrice,gear[e.item].previousPrice,clinicCred[gear[e.item].d]?gear[e.item].previousPrice*.95:0,clinicCred[gear[e.item].d]?gear[e.item].price*.95:0,['CY04','CY16'].includes(e.item)?gear[e.item].price*.9:0].some(v=>v>0&&(v===e.fee||Math.round(v*.9)===e.fee||Math.round(v*.9*.9)===e.fee)):e.fee===undefined)
   continue
  }
  check(e.item===undefined)
  check(e.id==='therapy'?e.fee===300&&e.cash===0:e.id==='clinic'?integer(e.fee!,500)&&e.fee!>0&&e.cash===0:e.fee===undefined)
  if(e.id==='gig'){
   check(data.schemaVersion>=2&&typeof e.gig==='string'&&Object.hasOwn(gigs,e.gig)&&typeof e.won==='boolean')
   const g=gigs[e.gig]
   check(integer(e.age,s.age)&&e.age>=2*g.age&&integer(e.level,25)&&integer(e.xp,18000)&&integer(e.stress,100)&&!e.bill)
   if(e.outcome!==undefined){
    check(integer(e.outcome,4)&&typeof e.prepared==='boolean'&&e.won===(e.outcome<2))
    const rate=[1.5,1,.55,0,0][e.outcome]
    check(integer(e.cash,Math.ceil(g.max*6*rate)+Number(rate>0))&&e.cash>=Math.round(g.min*(g.kind===2&&g.tier>=3?.85:1)*(trial(s)===1?.7:1)*Math.min(.84,[0,1,1,.97,.90,.79,.65][g.tier]*.84)*(e.outcome===2&&g.tier>=3?.05:rate)))
   }else check(e.won?integer(e.cash,Math.ceil(g.max*1.25))&&e.cash>=g.min:e.cash===0)
   continue
  }
  check(e.gig===undefined&&e.won===undefined)
  check(typeof e.id==='string'&&(['start','retire','turn','clinic','therapy','disconnect','override'].includes(e.id)||Object.hasOwn(actions,e.id))&&integer(e.age,s.age)&&integer(e.level,25)&&integer(e.cash,e.id==="work"?6000:2500)&&integer(e.xp,3000)&&Number.isInteger(e.stress)&&Math.abs(e.stress)<=100)
  if(e.bill!==undefined){
   check(data.balanceVersion>=2&&e.id==='turn'&&e.cash===0&&e.bill)
   const {income,paid,gap}=e.bill
   check(integer(e.bill.fees??0,50000000))
   const due=e.bill.due??(e.age>economy.adult*2?economy.needs+economy.rent:0)
   check(integer(due,20000))
   check(integer(e.bill.profit??0,1000000)&&integer(income,1e10)&&integer(paid,due)&&integer(gap,due)&&paid+gap===due)
  }
 }
 return settle(s)
}

function validateRun(s){
 for(let i=0;i<5;i++){
  const n=s.run.counters
  if(n['pathCase'+i]!==undefined)check(integer(n['pathCase'+i],3))
  if(n['attemptSpec'+i]!==undefined)check(integer(n['attemptSpec'+i],s.age))
 }
 if(s.run.counters.reserve!==undefined)check(s.age>=142&&[1,2].includes(s.run.counters.reserve))
 if(s.run.counters.therapyAt!==undefined)check(integer(s.run.counters.therapyAt,s.age))
 if(s.run.counters.silentAt!==undefined)check(integer(s.run.counters.silentAt,s.age))
 const r=s.run,base=freshRun()
 for(const [key,value] of Object.entries(r.counters))if(key.startsWith("horizon"))check(/^horizon[0-6]$/.test(key)&&integer(value,s.age)&&value>=36)
 check(r&&Object.keys(base).every(k=>Object.hasOwn(r,k))&&typeof r.old==='boolean'&&r.hidden.every(i=>integer(i,64)&&i>=46))
 check(integer(r.phoenix,2)&&integer(r.net,6)&&typeof r.defied==='boolean'&&r.corrupt>=0&&r.corrupt<=100&&Number.isFinite(r.corrupt))
 check([0,13,18].includes(r.choice)&&[0,13,18].includes(r.asked)&&r.tiers.length===6&&r.tiers.every(x=>integer(x,1e10)))
 check([r.flags,r.wins,r.items,r.migration,r.choices,r.milestone,s.legacy.keys].every(a=>Array.isArray(a)&&a.every(x=>typeof x==='string')))
 check(typeof r.msg==='string'&&Number.isInteger(r.rng)&&Object.values(r.counters).every(n=>integer(n,1e10)))
 check(!s.end||!r.battle)
 check(typeof r.active==='string'&&(!r.active||Object.hasOwn(goals,r.active))&&r.choices.every(k=>Object.hasOwn(goals,k)))
 check(r.wins.every(k=>bosses.some(b=>b.id===k))&&new Set(r.wins).size===r.wins.length)
 check(new Set(Object.values(r.slots)).size===Object.keys(r.slots).length&&r.items.every(k=>Object.hasOwn(eq,k))&&Object.entries(r.slots).every(([k,id])=>r.items.includes(id)&&(eq[id][2].startsWith('weapon')?['primary','secondary'].includes(k):k===eq[id][2])))
 check(Object.entries(r.story).every(([i,p])=>integer(Number(i),43)&&p&&(p.dead===true||Number.isInteger(p.bond)&&Math.abs(p.bond)<=100&&integer(p.at,s.age)&&integer(p.visits,10000))))
 check(typeof r.legend==='boolean'&&typeof r.kit==='boolean'&&integer(r.credit,99)&&new Set(r.items).size===r.items.length)
 validateRoutines(r)
 if(r.cursor)check(r.cursor.until<=s.age+12)
 if(r.auto)check(Array.isArray(r.auto.list)&&r.auto.list.every(k=>Object.hasOwn(actions,k))&&integer(r.auto.left,60)&&r.auto.left>0&&integer(r.auto.i,r.auto.list.length)&&integer(r.auto.done,60))
 validateSocial(s);validateJob(s);verifyDeep(s)
 if(r.encounter&&![6,7,8].includes(r.encounter.k))check(integer(r.encounter.k,5)&&r.encounter.choices.length===3&&r.encounter.choices.every(o=>integer(o.p,100)&&typeof o.label==='string'))
 if(r.battle){
  const b=r.battle,x=profile(s)
  check(integer(b.i,19)&&!r.wins.includes(bosses[b.i].id)&&!s.end&&!r.choice&&!r.encounter&&!s.chrome.crisis)
  check(integer(b.round,1e9)&&b.round>0&&b.max===x.hp&&integer(b.hp,b.max)&&b.hp>0&&integer(b.left,b.top)&&b.left>0&&integer(b.top,10000)&&integer(b.st,x.st)&&integer(b.ram,x.ram))
  check(Array.isArray(b.stats)&&b.stats.length===4&&b.stats.every(n=>integer(n,10000))&&Array.isArray(b.history)&&b.history.every(v=>typeof v==='string'))
  check(Object.values(b.cd).every(n=>integer(n,10))&&integer(b.os,3)&&(!b.os||[1,2,3,4,5,50].includes(b.active)))
 }
}
