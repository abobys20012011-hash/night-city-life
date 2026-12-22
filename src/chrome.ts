import {grade,master} from './specs.ts'
import {loadFactor,trait,property} from './perks2.ts'
import {implant} from './catalog.ts'
import {has,hasT,set,price,cy,risk,rescue,earned} from './rules.ts'
import {check,traits,attributes} from './content.ts'
import type {Life} from './engine.ts'
export const zones=['Кора','Оптика','ОС','Сердце','Нервы','Руки','Кисти','Скелет','Кожа','Ноги','Энграмма','Каркас']
export const docs=['Уличный риппер','Лицензированная клиника','Корпоративная клиника','Чёрный рынок','Лаборатория']
export const grades=['Обычный','Улучшенный','Редкий','Эпический','Легендарный','Именной','Запретный']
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
export const previousGear=Object.fromEntries(rows.map(([id,name,z,d,price,cap,load,i,n])=>{
 check(/^[a-z]+$/.test(id)&&zones[z]&&docs[d]&&attributes[i]&&[price,cap,load,n].every(x=>Number.isInteger(x)&&x>0))
 return [id,{id,name,z,d,price,cap,load,i,n,grade:[2500,8000,25000,80000,Infinity].findIndex(p=>price<p)}] as const
}))
export const slots=[2,1,1,3,2,1,1,1,2,1,1,1]
export const gear=Object.fromEntries(implant.map((g,j)=>{
 const k=j+1
 if(k===52)g.z=11
 const i=k===51?3:[5,21,41,42,43,47,52].includes(k)?0:1
 const n=({2:2,4:4,5:4,17:1,21:3,27:1,28:2,41:1,42:2,43:3,46:2,47:1,50:6,51:5,52:8})[k]||0
 const price=k>=59?Math.round(g.price*(g.n===1?.85:g.n===2?1:g.n===3?1.08:1.15)/100)*100:({CY09:365000,CY10:690000,CY15:595000,CY20:420000,CY31:345000,CY39:640000,CY45:480000,CY50:1450000,CY53:1550000})[g.id]??g.price
 return [g.id,{...g,price,previousPrice:g.price,i:g.i??i,n:g.n??n}]
}))
export const group=k=>gear[k].z===11?7:gear[k].z
export const limitFor=z=>z===7?2:slots[z]
export function migrate(s){
 const aliases={deck:7,sandy:1,rage:5,heart:35}
 const c=s.chrome,old=c.on
 c.on=[];c.owned=c.owned.map(k=>{
  check(Object.hasOwn(previousGear,k))
  const g=previousGear[k],next=cy(aliases[k])
  if(aliases[k]){
   if(old.includes(k)&&metrics(s,[...c.on,next]).used<=metrics(s,[...c.on,next]).limit)c.on.push(next)
   s.run.migration.push(g.name+' → '+gear[next].name+(c.on.includes(next)?' · установлен':' · склад'))
   return next
  }
  s.cash+=g.price;s.run.migration.push(g.name+' · +'+g.price+' €$')
  return ''
 }).filter(Boolean)
 for(const e of s.log)if(e.item){check(Object.hasOwn(previousGear,e.item));e.retired=e.item;delete e.item;e.id='oldChrome'}
}

export const blank=()=>({owned:[] as string[],on:[] as string[],loss:0,attempt:0,cooldown:0,locked:false,crisis:false})
export const natural=(s:Life,i:number)=>s.stats[i]+s.talents.reduce((v,k)=>v+(traits[k]?.[attributes[i]]||0),0)
export const mod=(s:Life,i:number)=>Number(i===1&&has(s,47))+s.chrome.on.reduce((v,id)=>v+(gear[id].i===i?gear[id].n:0),0)
export const access=(s:Life,d:number)=>s.age<32?'С 16 лет':d!==0&&s.age<36?'С 18 лет':''
export function metrics(s:Life,on=s.chrome.on){
 const v={...s,chrome:{...s.chrome,on}}
 // One immutable roll per life, independent of all action and combat rolls.
 // Modulo 26 keeps the previous modulo-13 roll or raises it by 13.
 const base=10+((Math.imul(s.seed ^ 0x56fa731b,0x9e3779b1)>>>0)%26)
 const tech=5*natural(s,2)
 const legacyCap=5*(s.perks.cap||0)
 const limit=18*hasT(s,81)+6*Number(grade(s,2)>=2)+4*Number(master(s,2))+5*trait(s,2)+Math.round((base+legacyCap+tech+50*has(v,9))*(1+.15*hasT(s,19)+.35*hasT(s,32)+.1*hasT(s,50)+.2*hasT(s,53))),max=100+25*hasT(s,81)+20*hasT(s,20)+40*hasT(s,36)+5*(s.perks.human||0)+2*natural(s,4)+2*s.city.kids.length
 const used=on.reduce((v,k)=>v+gear[k].cap,0)
 const load=Math.round(loadFactor(s)*on.reduce((v,k)=>v+gear[k].load,0)*(1-s.genes[0]/500-.2*hasT(s,25)-.25*hasT(s,32)+.3*hasT(s,44)-.3*hasT(s,50)))
 const human=Math.max(0,max-load-s.chrome.loss)
 return {used,limit,max,load,human,base,tech,legacyCap}
}
export function plan(s:Life,id:string){
 check(Object.hasOwn(gear,id))
 const g={...gear[id],price:price(s,gear[id])},c=s.chrome,owned=c.owned.includes(id)
 const matching=c.on.filter(k=>group(k)===group(id))
 const old=matching.includes(id)?id:matching.length>=limitFor(group(id))?matching[0]:undefined
 const action=old===id?'remove':owned?'install':'buy'
 const on=c.on.filter(k=>k!==old)
 if(action!=='remove')on.push(id)
 const next=metrics(s,on)
 const blocked=next.used>next.limit&&next.used-next.limit>metrics(s).used-metrics(s).limit?'Не хватает вместимости':''
 const base=Math.min(100,2*Number(grade(s,2)>0)+3*property(s,0)+[89,96,98,84,94][g.d]+natural(s,2)+Math.floor(s.genes[1]/20)-g.grade*2+(s.run.flags.includes("mission11")?3:0)+2*(s.perks.install||0))
 const chance=id==='CY55'?100:Math.round(100-(100-base)*(hasT(s,53)?.85:1))
 const locked=({CY51:'Операции · Сердце сети',CY52:'Победи Project Leviathan',CY54:'Проект бессмертия',CY10:!earned(s,'B12')&&!earned(s,'canto')?'Победи The Blackwall Hunter или получи схему Canto в операциях':'',CY50:!earned(s,'B11')?'Победи Project Nemesis':'',CY53:!earned(s,'B08')&&!earned(s,'NO05')?'Победи Kurt Hansen или выполни амбицию NO05':''})[id]
 const reason=action==='buy'?locked||access(s,g.d)||(s.cash<g.price?'Не хватает денег':''):!s.ap?'Нет AP':action==='remove'?blocked:blocked||(s.hp<=25?'Сначала восстанови HP':'')
 const fatal=g.d>=3&&chance<100?risk(s,Math.max(1,6-natural(s,0))):0
 return {g,action,on,old,next,blocked,chance,reason,fatal}
}
export function validateChrome(s:Life){
 const c=s.chrome
 for(const a of [c.owned,c.on])check(Array.isArray(a)&&a.length<=implant.length&&new Set(a).size===a.length&&a.every(id=>typeof id==='string'&&Object.hasOwn(gear,id)))
 check(c.on.every(id=>c.owned.includes(id))&&c.on.every(id=>c.on.filter(k=>group(k)===group(id)).length<=limitFor(group(id))))
 check([c.loss,c.attempt,c.cooldown].every(x=>Number.isSafeInteger(x)&&x>=0)&&c.loss<=200&&c.cooldown<=6&&typeof c.crisis==='boolean'&&typeof c.locked==='boolean')
 const m=metrics(s)
 check(m.used<=m.limit&&(!c.owned.length||s.age>=32))
}
export const stages=['Стабильность','Напряжение','Нестабильность','Диссоциация','Предкиберпсихоз','Киберпсихоз']
export function psyche(s:Life,on=s.chrome.on){
 const m=metrics(s,on)
 const stage=s.chrome.locked?5:[80,60,40,20,5,0].findIndex(x=>100*m.human>=x*m.max)
 return {stage,name:stages[stage],risk:Math.min(100,[0,1,6,16,34,65][stage]*(hasT(s,36)?.5:1)*(set({...s,chrome:{...s.chrome,on}},5)?1.25:1)),combat:[0,0,5,15,30,60][stage],penalty:[0,0,1,1,2,2][stage]}
}

export const protectedByHeart=(s:Life)=>!!rescue(s)
