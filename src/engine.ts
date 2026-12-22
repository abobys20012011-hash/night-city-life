import {streetOffer} from './city.ts'
import {loadout} from './catalog.ts'
import {grade,master,edge as specialty,premium} from './specs.ts'
import {trial,trait,property,gigEdge,world} from './perks2.ts'
import {benefit,pension,toolsBonus} from './employment.ts'
import {actors} from './catalog.ts'
import {pain,deck,did,roll as friendRoll,talentRoll,hasT,has,set,maxLevel,freshRun,stressCost,healing,boost,xpRate,saveLife,rescue,risk,injureChance,inc,flag,corrupt,teamPower,netPower} from './rules.ts'
import {empty,weights,count,birthStats,settle} from './legacy.ts'
import type {Tree,Profile} from './legacy.ts'
import {initial,ledger,transact,assist,helper,gigAfter,familyCost,advanceCity,localBonus,oddsBonus} from './city.ts'
import {blank,mod,plan,psyche,metrics,protectedByHeart} from './chrome.ts'
import {gigs} from './gigs.ts'
import {tension,paths,families,traits,actions,attributes,limits,economy,check} from './content.ts'
type Event={mate?:string,cityKey?:string,label?:string,i?:number,episode?:number,hum?:number,item?:string,failed?:boolean,saved?:boolean,age:number,id:string,xp:number,cash:number,stress:number,level:number,gig?:string,won?:boolean,outcome?:number,prepared?:boolean,hpChange?:number,fee?:number,deathCheck?:boolean,scar?:boolean,bill?:{profit?:number,due?:number,fees?:number,income:number,paid:number,gap:number}}
export type Life={run:ReturnType<typeof freshRun>,perks:Tree,legacy:Profile,city:ReturnType<typeof initial>,chrome:ReturnType<typeof blank>,totals:ReturnType<typeof historyTotals>,hp:number,scar:boolean,end:string,cred:number,completed:string[],name:string,path:keyof typeof paths,family:string,seed:number,rng:number,genes:number[],talents:string[],age:number,ap:number,stats:number[],xp:number[],cash:number,stress:number,log:Event[],active:boolean}
type Command={type:'mate',index:number}|{type:'city',id:string}|{type:'buy'|'install'|'remove',id:string}|{type:'retire'|'start'|'turn'|'clinic'|'therapy'|'disconnect'|'override'}|{type:'act'|'gig',id:string,prep?:boolean}
export const years=(s:Life)=>Math.floor(s.age/2)
export const maxAP=(age:number)=>limits.ap.find(([a])=>age<2*a)![1]
export const need=(l:number)=>Math.round(100*l**1.65)
export const bonus=(s:Life,k:string)=>({stress:-(s.perks.calm||0),xp:5*(s.perks.learn||0),rest:2*(s.perks.rest||0),pay:5*(s.perks.pay||0)}[k]||0)+s.talents.reduce((n,id)=>n+(traits[id]?.[k]||0),0)
export const effective=(s:Life,i:number)=>s.stats[i]+Number(i===4&&trait(s,4))+bonus(s,attributes[i])+mod(s,i)
export function create(path:Life['path'],name:string,seed:number,legacy:Profile=empty(),perks:Tree={...legacy.tree},old=false,hidden=legacy.keys.filter(k=>/^T[0-9]+$/.test(k)).map(k=>+k.slice(1)),preferred=0,expanded=true):Life{
 check(typeof path==='string'&&Object.hasOwn(paths,path)&&typeof name==='string'&&/^[\p{L}\p{N} _.-]{1,18}$/u.test(name)&&name.trim()===name&&Number.isInteger(seed)&&seed>=0&&seed<2**32)
 let rng=seed
 const random=()=> (rng=(Math.imul(rng,1664525)+1013904223)>>>0)/2**32
 let r=random()*100
 const odds=weights(perks)
 const [family,[,cash]]=Object.entries(families).find((_,i)=>(r-=odds[i])<0||i===4)!
 const pool=Object.keys(traits)
 check(!preferred||hidden.includes(preferred)&&!old)
 const talents=old?Array.from({length:count(perks)},()=>pool.splice(Math.floor(random()*pool.length),1)[0]):talentRoll(random,count(perks),hidden,preferred,expanded)
 const genes=Array.from({length:4},(_,i)=>Math.min(100,Math.floor(random()*101)+10*([perks.tolerance,perks.neural][i]||0)))
 const run=freshRun();run.rng=seed^0x1234567;run.old=old;if(expanded&&!old)run.talentPool=2;run.hidden=[...hidden];if(preferred)run.counters.preferred=preferred
 const s={name,path,family,seed,rng,genes,talents,age:16,ap:maxAP(16),stats:birthStats(path,perks),xp:Array(5).fill(0),cash:cash+250*(perks.birth||0),stress:0,log:[],active:false,cred:0,completed:[],hp:100,scar:false,end:'',totals:historyTotals([]),chrome:blank(),city:initial(),legacy,perks,run}
 s.ap=actionsPerTurn(s);return s
}
// Distribute fractional AP across half-years without changing the save or RNG.
function ageRefund(s){
 if(s.age<82)return 0
 const n=s.age-(s.age>=142?142:s.age>=112?112:82)
 const amount=(6-maxAP(s.age))*Math.min(100,40*hasT(s,31)+20*hasT(s,60)+95*has(s,54))
 return Math.round((n+1)*amount/100)-Math.round(n*amount/100)
}
export const actionsPerTurn=s=>maxAP(s.age)+ageRefund(s)+Math.min(3,Number(hasT(s,24))+2*hasT(s,38)+2*(hasT(s,49)&&!s.chrome.on.length)+Number(has(s,50))+Number(hasT(s,46)&&metrics(s).human<metrics(s).max*.25))
export function gain(s:Life,i:number,x:number){
 s.xp[i]+=x
 while(s.stats[i]<maxLevel(s)&&s.xp[i]>=need(s.stats[i]))s.xp[i]-=need(s.stats[i]++)
 if(s.stats[i]===maxLevel(s))s.xp[i]=0
}
export const ceiling=(s:Life)=>s.scar?90:100
export const injury=(s:Life)=>s.hp<=25?3:s.hp<=55?2:s.hp<ceiling(s)?1:0
export const freeTherapy=s=>property(s,0)&&(!s.run.counters.therapyAt||s.age>=s.run.counters.therapyAt+4)
export const clinicFee=(s:Life)=>Math.ceil((property(s,0)?1.25:[1,4].includes(benefit(s))?2.5:5)*(ceiling(s)-s.hp)*(hasT(s,69)?.75:1))
export const heal=(s:Life,n:number)=>Math.min(ceiling(s)-s.hp,Math.round(n*healing(s)))
export function preview(s:Life,id:string){
 check(Object.hasOwn(actions,id))
 const [i,x,d,m,a]=actions[id]
 const stress=Math.min(100-s.stress,Math.max(-s.stress,stressCost(s,id==='rest'&&trait(s,7)?Math.round((d-bonus(s,'rest'))*.85):d+(d>0?bonus(s,'stress'):id==='rest'?-bonus(s,'rest'):0))))
 // A specialist can catch up on neglected attributes through everyday training.
 const catchup=i<0||id==='work'||s.age<36?0:Math.min(25,5*Math.max(0,Math.max(...s.stats)-s.stats[i]-4))
 const xp=i<0||s.stats[i]===maxLevel(s)?0:Math.round(x*(1+.07*Math.max(0,s.stats[i]-3)+(id==='work'?0:.12)*Math.max(0,s.stats[i]-8))*(100+catchup+(['study','sport'].includes(id)?15*hasT(s,67):['help','game','friends'].includes(id)?15*hasT(s,68):0)+bonus(s,'xp')+xpRate(s,i)+15*(['study','sport','game'].includes(id)?s.perks[id]||0:0))/100)
 const base=id==='work'&&years(s)>=economy.adult?economy.work+economy.perCool*(effective(s,4)-1):m
 const cash=Math.round(base*(100+bonus(s,'pay')+(id==='work'?20*hasT(s,65):0))/100)
 const hpChange=id==='rest'?heal(s,18+5*hasT(s,66)+5*(s.perks.heal||0)):0
 const hum=id==='rest'&&!s.chrome.locked?Math.min(s.chrome.loss,7+3*(s.perks.repair||0)):0
 const reason=years(s)<a?'age':!s.ap?'ap':!xp&&!cash&&!hpChange&&!hum&&stress>=0?'empty':''
 return {i,xp,catchup,cash,stress:stress||0,reason,a,hpChange,hum}
}
// Reserve at most one unused point from age 70½. It cannot also heal or reduce stress.
export const banking=s=>s.age>=141?Math.min(s.ap,2-(s.run.counters.reserve||0)):0
export const partialRate=(tier,chance)=>tier<3||chance>=45?.55:.05+.50*(Math.max(0,chance-15)/30)**5
export const recovery=(s:Life)=>Math.min(s.stress,Math.round((s.ap-banking(s))*(limits.rest+(s.perks.idle||0))*(trait(s,7)?.85:1)))
export function budget(s:Life){
 const income=s.log.reduce((sum,e)=>sum+(e.age===s.age?e.cash:0),0)
 const fees=s.log.reduce((sum,e)=>sum+(e.age===s.age?(e.fee||0):0),0)
 const {profit:business,upkeep,rent,comfort}=ledger(s)
 const profit=business+pension(s)
 const due=years(s)>=economy.adult?Math.round(economy.needs*(hasT(s,6)?.9:1))+rent+familyCost(s)+upkeep:0
 const paid=Math.min(due,s.cash+profit),gap=due-paid
 const rest=Math.min(s.stress,recovery(s)+comfort+3*Number(did(s,'public1')))
 const penalty=gap?Math.min(100-s.stress+rest,Math.ceil(economy.shortStress*gap/due)):0
 return {profit,business,pension:pension(s),upkeep,rent,comfort,income,fees,due,paid,gap,net:income+profit-paid-fees,after:s.cash+profit-paid,rest,penalty,stress:s.stress-rest+penalty}
}
export const stressPenalty=(s:Life)=>s.stress>=80?5+Math.floor((s.stress-80)/5)*2-2*(s.perks.focus||0):0
export const dangerPremium=27
export function offer(s:Life,id:string,prep=false){
 check(Object.hasOwn(gigs,id))
 const g=gigs[id]
 const {zonePay,zoneChance,lock}=streetOffer(s,g)
 const silent=g.kind===1&&g.tier>=3&&master(s,3)&&s.run.counters.silentAt!==s.age
 const required=g.ap-Number(silent)+Number(prep&&!(property(s,5)&&g.kind===2))
 const reserved=g.tier>=5&&required>s.ap&&required-s.ap<=(s.run.counters.reserve||0)?required-s.ap:0
 const cost=required-reserved
 const danger=(g.kind===0&&g.tier>2)||['ring','keeper','spar','finals'].includes(id)
 const reason=danger&&injury(s)===3?'hurt':s.completed.includes(id)?'done':years(s)<g.age?'age':s.cred<g.cred?'cred':lock?'gate':s.log.some(e=>e.age===s.age&&e.gig===id)?'used':s.ap<cost?'ap':''
 const strain=stressPenalty(s)
 const p=s.perks,edge=(p.luck||0)+3*(p[['fight','stealth','net','talk'][g.kind]]||0)+(helper(s)?2*(p.team||0):0)
 const outfit=loadout(s)[['fight','stealth','net','talk'][g.kind]]||0
 // Narrow the early gap without granting more free chance to fully equipped builds.
 const onboarding=g.tier===1?Math.max(0,6-s.cred):g.tier===2?2:0
 const specialtyEase=g.tier>=3?[0,3,4,0][g.kind]:g.kind===2?3:0
 const partner=!!helper(s),pure=!s.chrome.on.length&&hasT(s,82)
 const local=g.zone===undefined?'':String(g.zone)
 const expansionChance=2*(s.perks['tier'+g.tier+g.kind]||0)+(local?3*(s.perks['local'+local+g.kind]||0):0)-(trial(s)===7?6:0)
 const talentChance=expansionChance+(s.stress<30?9*hasT(s,77):0)+(prep?9*hasT(s,78):10*hasT(s,84))+12*Number(pure)+(partner?10*hasT(s,83):0)
 const talentPay=6*(s.perks['localPay'+local]||0)+20*hasT(s,73+g.kind)+(partner?25*hasT(s,83):0)+(prep?0:12*hasT(s,84))
 const talentXP=8*(s.perks['localXP'+local]||0)+(g.kind===1?30*hasT(s,70):0)+(g.tier>=4?40*hasT(s,79):0)+25*Number(pure)
 const chance=Math.max(5,Math.min(98,55+zoneChance+talentChance+onboarding+specialtyEase+outfit+edge+specialty(s,g.kind)+3*Number(did(s,'public2'))+gigEdge(s,g.kind,prep)+(world(s)===0&&g.kind===2?-8:world(s)===1&&g.kind===1?6:0)+boost(s,g.kind,g.tags)+Math.round(assist(s,g.kind)*teamPower(s))+oddsBonus(s,g.kind)+toolsBonus(s,g.kind)+(g.kind===0?psyche(s).combat:0)-[0,3,8,15][injury(s)]-strain+(prep?(hasT(s,37)?20:10)+3*(p.prep||0):0)+4*(effective(s,g.i)-g.req[0])+2*(effective(s,g.j)-g.req[1])))
 const rental=g.kind===2&&g.tier>=3&&!deck(s)
 const cut=g.kind===3?premium(s):0
 const rate=(1+cut/100)*(rental?.85:1)*(g.tier>=3?[1.04,g.tier>=5?1.26:1.13,1.13,.96][g.kind]:1)*(trial(s)===1?.7:1)*(world(s)===2?1.15:1)*[0,1.32,1.08,1,.93,.82,.68][g.tier]*(danger&&g.tier>=3?1+dangerPremium/100:1)*(1+(zonePay+talentPay+bonus(s,'pay')+localBonus(s,g.kind)+35*hasT(s,28)+25*(hasT(s,56)&&g.tags.includes('smuggling'))+20*(g.kind===2&&has(s,8)))/100)*(helper(s) ? .85 : 1)
 const stress=(n:number)=>Math.min(100-s.stress,stressCost(s,Math.round(n*[0,1,1.4,1.8,2.2,2.7,3.1][g.tier])+bonus(s,'stress')))
 const xp=(n:number,k:number)=>s.stats[g.i]===maxLevel(s)?0:Math.round(n*g.tier*(g.i===2?1.12:1)*(1+.035*Math.max(0,s.stats[g.i]-4)+.075*Math.max(0,s.stats[g.i]-8))*(1+(talentXP+(k>=3?40*hasT(s,72):0)+bonus(s,'xp')+xpRate(s,g.i))/100))
 const perfect=Math.round(chance*(.15+.1*has(s,20)+.03*(p.perfect||0))),partial=Math.round((100-chance)*.4),critical=Math.max(1,Math.round((100-chance)*(.1-.01*(p.safety||0))))
 const odds=[perfect,chance-perfect,partial,100-chance-partial-critical,critical]
 const min=Math.round(g.min*rate),max=Math.round(g.max*rate)
 const results=odds.map((pct,k)=>{
  const m=[1.5,1,partialRate(g.tier,chance),0,0][k]
  return {pct,min:Math.round(min*m),max:Math.round(max*m),xp:xp([150,120,82,48,30][k],k),stress:stress(tension.gig[k])}
 })
 const conditional=danger?risk(s,Math.max(1,[0,5,10,12,16,21,26][g.tier]-1.5*(effective(s,0)-1)+injury(s)*4)):0
 const deathRisk=protectedByHeart(s)?0:conditional*critical/100
 const credit=g.tier*(100+20*hasT(s,14)+50*hasT(s,35))
 return {...g,zonePay,zoneChance,lock,strain,reserved,outfit,silent,cut,spec: specialty(s,g.kind),rental,wound:pain(s,12+3*g.tier),severe:pain(s,Math.min(95,65+10*g.tier)),credit,credGain:Math.floor((s.run.credit+credit)/100),danger,conditional,deathRisk,ap:cost,reason,chance,min,max,results}
}
export function yieldPerAP(g,prep=false){
 const value=g.results.reduce((sum,r,i)=>sum+r.pct*(r.min+r.max)/200*(g.tier>=3&&(i===0||i===1&&g.kind===2&&prep)?1.15:1),0)
 return Math.round(value/(g.ap+g.reserved))
}
// Freeze each offer's rolls for this life and half-year, independent of reloads.
function roll(s:Life,id:string,salt:number){
 let h=s.seed^Math.imul(s.age,0x9e3779b1)^salt
 for(const c of id)h=Math.imul(h^c.charCodeAt(0),16777619)
 h=Math.imul(h^(h>>>16),0x7feb352d)
 h=Math.imul(h^(h>>>15),0x846ca68b)
 return ((h^(h>>>16))>>>0)/2**32
}
const aging=[[50,0],[60,.2],[65,.5],[70,1],[75,2],[80,4],[85,7],[90,12],[95,20],[100,35],[110,60]]
export const ageRisk=s=>Number((baseAge(s)*(has(s,54)?.1:1)*(hasT(s,60)?.65:1)).toFixed(3))
function baseAge(s:Life){
 const age=s.age/2
 if(age<=50)return 0
 for(let i=1;i<aging.length;i++){
  const [x,y]=aging[i], [a,b]=aging[i-1]
  if(age<=x)return Math.round((b+(age-a)*(y-b)/(x-a))*1000)/1000
 }
 return 60
}
function addEvent(t:{earned:number,spent:number,jobs:number,wins:number},e:Event){
 t.earned+=e.cash+(e.bill?.profit||0);t.spent+=(e.fee||0)+(e.bill?.paid||0)
 if(e.gig){t.jobs++;if(e.won)t.wins++}
}
export function historyTotals(log:Event[]){
 const t={earned:0,spent:0,jobs:0,wins:0,partial:log.length>0&&!log.some(e=>e.id==='start')}
 for(const e of log)addEvent(t,e)
 return t
}
export const overloadRisk=s=>risk(s,5)
export function overloadForecast(s){
 const chrome={...s.chrome,locked:true,cooldown:Math.max(0,s.chrome.cooldown-1)}
 const next={...s,chrome},episode=psyche(next).risk,protection=rescue(next)
 const conditional=protection?0:overloadRisk(next)
 return {episode,conditional,protection,perTurn:Number((episode*conditional/100).toFixed(4))}
}
export function incident(s,e,cause,prob,draw){
 e.deathCheck=true
 const saved=saveLife(s)
 if(saved){e.saved=saved;return}
 e.prob=prob
 if(draw*100<prob){
  const i=actors.findIndex((_,i)=>{const p=s.run.story[i];return p&&!p.dead&&!p.warn&&!p.left&&p.bond===100&&!p.helped})
  if(i>=0&&friendRoll(s)<20){const p=s.run.story[i];p.helped=p.debt=true;e.saved=actors[i][0]+' · долг';return}
  const medic=s.city.contacts[4]
  if(cause==='gig'&&medic?.crew&&s.city.partner===4&&medic.bond[3]>=40&&!did(s,'fieldMedic')&&friendRoll(s)<25){
   flag(s,'fieldMedic');e.saved='Рэй · полевая реанимация';return
  }
  s.end=cause;s.hp=0}
 else{if(prob>=80)flag(s,'trait5');inc(s,'survived');if(prob>=70)flag(s,'highRisk')}
}
export function dispatch(old:Life,c:Command):Life{
 const s={...old,run:structuredClone(old.run),city:structuredClone(old.city),chrome:{...old.chrome},stats:[...old.stats],xp:[...old.xp]}
 s.run.msg=''
 let event:Event={age:s.age,id:c.type,xp:0,cash:0,stress:0,level:0}
 if(c.type==='start'){check(!s.active);s.active=true}
 else {
  check(s.active&&!s.end)
  check(s.chrome.crisis===(c.type==='disconnect'||c.type==='override'))
  if(c.type==='retire'){check(s.age>=80);s.end='retire'}
  else if(c.type==='disconnect'||c.type==='override'){
   s.chrome.crisis=false
   if(c.type==='override')s.chrome.locked=true
   else{
    s.chrome.on=[];s.chrome.loss=0;s.ap=Math.max(0,s.ap-1)
   }
  }else if(c.type==='mate'){
   const p=s.city.contacts[c.index]
   check(Number.isInteger(c.index)&&p?.crew&&p.injured<=s.age&&p.busy!==s.age)
   s.city={...s.city,partner:s.city.partner===c.index?-1:c.index}
   return s
  }else if(c.type==='city'){
   const result=transact(s,c.id)
   const i=result.i
   if(i>=0){
    if(result.xp)gain(s,i,result.xp)
   }
   event={...event,...result,level:i>=0&&s.stats[i]>old.stats[i]?s.stats[i]:0}
  }else if(c.type==='therapy'){
   check(!s.chrome.locked&&s.chrome.loss>0&&(s.ap>0||freeTherapy(s))&&s.cash>=300)
   s.cash-=300;if(freeTherapy(s))s.run.counters.therapyAt=s.age;else s.ap--;event.fee=300
   event.hum=Math.min(s.chrome.loss,25);s.chrome.loss-=event.hum
  }else if(c.type==='turn'){
   s.chrome.cooldown=Math.max(0,s.chrome.cooldown-1)
   const b=budget(s)
   event.bill={profit:b.profit,due:b.due,fees:b.fees,income:b.income+b.profit,paid:b.paid,gap:b.gap}
   event.stress=b.stress-s.stress
   s.cash=b.after;s.stress=b.stress
   if(property(s,4)&&!s.chrome.locked){event.hum=Math.min(4,s.chrome.loss);s.chrome.loss-=event.hum}
   event.hpChange=heal(s,5+(s.ap-banking(s))*5+5*property(s,4));s.hp+=event.hpChange
   s.city=structuredClone(old.city)
   if(banking(s))s.run.counters.reserve=(s.run.counters.reserve||0)+banking(s)
   const pressure=advanceCity(s)
   event.age=++s.age;s.ap=actionsPerTurn(s)-pressure; if(has(s,51))corrupt(s,2+Number(set(s,6)))
   if(roll(old,'age',5)*100<ageRisk(old)){s.end='age';s.hp=0}
   if(!s.end){
    const p=psyche(old)
    if(roll(old,'episode',7)*100<p.risk){
     event.episode=p.stage
     s.ap=Math.max(0,s.ap-p.penalty)
     s.stress=Math.min(100,s.stress+stressCost(s,tension.episode*p.stage));event.stress=s.stress-old.stress
     s.chrome.loss=Math.min(200,s.chrome.loss+p.stage*2)
     if(p.stage===5&&!s.chrome.locked)s.chrome.crisis=true
     if(s.chrome.locked){
      event.deathCheck=true
      incident(s,event,'overload',overloadRisk(s),roll(old,'overload',8))
     }
    }
   }
  }else if(c.type==='buy'||c.type==='install'||c.type==='remove'){
   const p=plan(s,c.id)
   check(c.type===p.action&&!p.reason)
   event.item=c.id
   if(c.type==='buy'){
    s.cash-=p.g.price;event.fee=p.g.price
    s.chrome.owned=[...s.chrome.owned,c.id]
   }else{
    s.ap--
    if(c.type==='install'&&roll(s,c.id,100+ ++s.chrome.attempt)*100>=p.chance){
     if(p.fatal){
      event.deathCheck=true
      incident(s,event,'install',p.fatal,roll(s,c.id,500000+s.chrome.attempt))
     }
     event.failed=true;event.hpChange=s.end?-old.hp:-15;s.hp=old.hp+event.hpChange
     event.stress=Math.min(stressCost(s,tension.install),100-s.stress);s.stress+=event.stress
    }else {s.chrome.on=p.on;if(c.type==='install')flag(s,'chrome')}
   }
  }else if(c.type==='clinic'){
   const fee=clinicFee(s)
   check(fee>0&&s.cash>=fee&&s.ap>0)
   event.fee=fee;event.hpChange=ceiling(s)-s.hp
   s.ap--;s.cash-=fee;s.hp+=event.hpChange
  }else if(c.type==='gig'){
   check(c.prep===undefined||typeof c.prep==='boolean')
   const g=offer(s,c.id,c.prep);check(!g.reason)
   let draw=roll(s,g.id,1)*100
   const outcome=g.results.findIndex(r=>(draw-=r.pct)<0)
   const won=outcome<2
   const {min,max,xp,stress}=g.results[outcome]
   let cash=min+Math.floor(roll(s,g.id,2)*(max-min+1))
   if(g.danger&&trial(s)===5)inc(s,'dangerous')
   if(g.reserved&&!(s.run.counters.reserve-=g.reserved))delete s.run.counters.reserve
   if(g.silent)s.run.counters.silentAt=s.age
   if(won&&g.kind===1&&grade(s,3)>=3)s.city.heat=Math.max(0,s.city.heat-8)
   s.ap-=g.ap;s.cash+=cash;s.stress+=stress
   if(won){
    if(g.tier>=3&&(outcome===0||g.kind===2&&c.prep)){
     event.extraPay=Math.round(cash*.15);s.cash+=event.extraPay;cash+=event.extraPay
    }
    s.run.tiers[g.tier-1]++
    s.run.credit+=g.credit
    s.cred+=Math.floor(s.run.credit/100);s.run.credit%=100
    inc(s,'kind'+g.kind);for(const tag of g.tags)inc(s,tag)
    if(g.chance<40)inc(s,'longshot')
    if(g.tier===6&&g.kind===2)flag(s,'net6')
    if(g.kind===0&&has(s,24))s.city.heat=Math.min(100,s.city.heat+5)
    if(g.kind===0&&has(s,34))s.hp+=heal(s,10)
    if(g.once)s.completed=[...s.completed,g.id]
   }
   if(metrics(s).load>0&&s.stress>=60){
    const loss=Math.min(200-s.chrome.loss,2+Math.ceil(g.tier/2))
    s.chrome.loss+=loss;event.hum=-loss
   }
   gain(s,g.i,xp)
   event={...event,gig:g.id,won,credit:s.cred-old.cred,outcome,prepared:!!c.prep,cash,xp,stress,level:s.stats[g.i]>old.stats[g.i]?s.stats[g.i]:0}
   if(g.danger&&outcome>=3){
    if(outcome===4){
     event.deathCheck=true
     incident(s,event,'gig',g.conditional,roll(s,g.id,3))
     if(!s.end&&!event.saved&&!s.scar&&roll(s,g.id,4)<.1*injureChance(s,true)){s.scar=true;event.scar=true}
    }
    s.hp=s.end?0:Math.min(ceiling(s),Math.max(1,old.hp-(roll(s,g.id,17)<injureChance(s,outcome===4)*(hasT(s,80)?.7:1)&&!(outcome===3&&hasT(s,47))?(outcome===4?g.severe:g.wound):0)))
    event.hpChange=s.hp-old.hp
   }
   // Resolve field medicine before injury removes the selected partner.
   if(helper(s))event.mate=gigAfter(s,outcome,roll(s,g.id,9),g.danger)
  }else{
   check(c.type==='act')
   const {i,xp,cash,stress,reason,hpChange,hum}=preview(s,c.id);check(!reason)
   s.chrome.loss-=hum;s.ap--;s.hp+=hpChange;s.cash+=cash;s.stress+=stress
   if(xp)gain(s,i,xp)
   event={...event,id:c.id,xp,cash,stress,hpChange,hum,level:i>=0&&s.stats[i]>old.stats[i]?s.stats[i]:0}
  }
 }
 s.totals={...old.totals};addEvent(s.totals,event)
 s.log=[event,...old.log.slice(0,limits.log-1)]
 return s
}
