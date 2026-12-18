import {initial,ledger,transact,assist,helper,gigAfter,familyCost,advanceCity,localBonus,oddsBonus} from './city.ts'
import {blank,mod,plan,psyche,metrics,protectedByHeart} from './chrome.ts'
import {gigs} from './gigs.ts'
import {tension,paths,families,traits,actions,attributes,limits,economy,check} from './content.ts'
type Event={mate?:string,cityKey?:string,label?:string,i?:number,episode?:number,hum?:number,item?:string,failed?:boolean,saved?:boolean,age:number,id:string,xp:number,cash:number,stress:number,level:number,gig?:string,won?:boolean,outcome?:number,prepared?:boolean,hpChange?:number,fee?:number,deathCheck?:boolean,scar?:boolean,bill?:{profit?:number,due?:number,fees?:number,income:number,paid:number,gap:number}}
export type Life={city:ReturnType<typeof initial>,chrome:ReturnType<typeof blank>,totals:ReturnType<typeof historyTotals>,hp:number,scar:boolean,end:string,cred:number,completed:string[],name:string,path:keyof typeof paths,family:string,seed:number,rng:number,genes:number[],talents:string[],age:number,ap:number,stats:number[],xp:number[],cash:number,stress:number,log:Event[],active:boolean}
type Command={type:'mate',index:number}|{type:'city',id:string}|{type:'buy'|'install'|'remove',id:string}|{type:'start'|'turn'|'clinic'|'therapy'|'disconnect'|'override'}|{type:'act'|'gig',id:string,prep?:boolean}
export const years=(s:Life)=>Math.floor(s.age/2)
export const maxAP=(age:number)=>limits.ap.find(([a])=>age<2*a)![1]
export const need=(l:number)=>Math.round(100*l**1.65)
export const bonus=(s:Life,k:string)=>s.talents.reduce((n,id)=>n+(traits[id][k]||0),0)
export const effective=(s:Life,i:number)=>s.stats[i]+bonus(s,attributes[i])+mod(s,i)
export function create(path:Life['path'],name:string,seed:number):Life{
 check(typeof path==='string'&&Object.hasOwn(paths,path)&&typeof name==='string'&&/^[\p{L}\p{N} _.-]{1,18}$/u.test(name)&&name.trim()===name&&Number.isInteger(seed)&&seed>=0&&seed<2**32)
 let rng=seed
 const random=()=> (rng=(Math.imul(rng,1664525)+1013904223)>>>0)/2**32
 let r=random()*100
 const [family,[,cash]]=Object.entries(families).find(([,v])=>(r-=v[0])<0)!
 const pool=Object.keys(traits)
 const talents=Array.from({length:3},()=>pool.splice(Math.floor(random()*pool.length),1)[0])
 const genes=Array.from({length:4},()=>Math.floor(random()*101))
 return {name,path,family,seed,rng,genes,talents,age:16,ap:maxAP(16),stats:[...paths[path].stats],xp:Array(5).fill(0),cash,stress:0,log:[],active:false,cred:0,completed:[],hp:100,scar:false,end:'',totals:historyTotals([]),chrome:blank(),city:initial()}
}
export function gain(s:Life,i:number,x:number){
 s.xp[i]+=x
 while(s.stats[i]<limits.max&&s.xp[i]>=need(s.stats[i]))s.xp[i]-=need(s.stats[i]++)
 if(s.stats[i]===limits.max)s.xp[i]=0
}
export const ceiling=(s:Life)=>s.scar?90:100
export const injury=(s:Life)=>s.hp<=25?3:s.hp<=55?2:s.hp<ceiling(s)?1:0
export const clinicFee=(s:Life)=>5*(ceiling(s)-s.hp)
export const heal=(s:Life,n:number)=>Math.min(ceiling(s)-s.hp,n)
export function preview(s:Life,id:string){
 check(Object.hasOwn(actions,id))
 const [i,x,d,m,a]=actions[id]
 const stress=Math.min(100-s.stress,Math.max(-s.stress,d+(d>0?bonus(s,'stress'):id==='rest'?-bonus(s,'rest'):0)))
 const xp=i<0||s.stats[i]===limits.max?0:Math.round(x*(100+bonus(s,'xp'))/100)
 const base=id==='work'&&years(s)>=economy.adult?economy.work+economy.perCool*(effective(s,4)-1):m
 const cash=Math.round(base*(100+bonus(s,'pay'))/100)
 const hpChange=id==='rest'?heal(s,15):0
 const hum=id==='rest'&&!s.chrome.locked?Math.min(s.chrome.loss,6):0
 const reason=years(s)<a?'age':!s.ap?'ap':!xp&&!cash&&!hpChange&&!hum&&stress>=0?'empty':''
 return {i,xp,cash,stress,reason,a,hpChange,hum}
}
export const recovery=(s:Life)=>Math.min(s.stress,s.ap*limits.rest)
export function budget(s:Life){
 const income=s.log.reduce((sum,e)=>sum+(e.age===s.age?e.cash:0),0)
 const fees=s.log.reduce((sum,e)=>sum+(e.age===s.age?(e.fee||0):0),0)
 const {profit,upkeep,rent,comfort}=ledger(s)
 const due=years(s)>=economy.adult?economy.needs+rent+familyCost(s)+upkeep:0
 const paid=Math.min(due,s.cash+profit),gap=due-paid
 const rest=Math.min(s.stress,recovery(s)+comfort)
 const penalty=gap?Math.min(100-s.stress+rest,Math.ceil(economy.shortStress*gap/due)):0
 return {profit,upkeep,rent,comfort,income,fees,due,paid,gap,net:income+profit-paid-fees,after:s.cash+profit-paid,rest,penalty,stress:s.stress-rest+penalty}
}
export function offer(s:Life,id:string,prep=false){
 check(Object.hasOwn(gigs,id))
 const g=gigs[id]
 const cost=g.ap+Number(prep)
 const danger=['ring','keeper','spar','finals'].includes(id)
 const reason=danger&&injury(s)===3?'hurt':s.completed.includes(id)?'done':years(s)<g.age?'age':s.cred<g.cred?'cred':s.log.some(e=>e.age===s.age&&e.gig===id)?'used':s.ap<cost?'ap':''
 const chance=Math.max(5,Math.min(98,55+assist(s,g.kind)+oddsBonus(s,g.kind)+(g.kind===0?psyche(s).combat:0)-[0,3,8,15][injury(s)]-(s.stress>=80?5:0)+(prep?10:0)+4*(effective(s,g.i)-g.req[0])+2*(effective(s,g.j)-g.req[1])))
 const rate=(1+(bonus(s,'pay')+localBonus(s,g.kind))/100)*(helper(s) ? .85 : 1)
 const stress=(n:number)=>Math.min(100-s.stress,n*g.tier+bonus(s,'stress'))
 const xp=(n:number)=>s.stats[g.i]===limits.max?0:Math.round(n*g.tier*(1+bonus(s,'xp')/100))
 const perfect=Math.round(chance*.15),partial=Math.round((100-chance)*.4),critical=Math.max(1,Math.round((100-chance)*.1))
 const odds=[perfect,chance-perfect,partial,100-chance-partial-critical,critical]
 const min=Math.round(g.min*rate),max=Math.round(g.max*rate)
 const results=odds.map((pct,k)=>{
  const m=[1.5,1,.55,0,0][k]
  return {pct,min:Math.round(min*m),max:Math.round(max*m),xp:xp([150,120,75,35,20][k]),stress:stress(tension.gig[k])}
 })
 const conditional=danger?Math.max(1,(g.tier===1?5:10)-1.5*(effective(s,0)-1)+injury(s)*4):0
 const deathRisk=protectedByHeart(s)?0:conditional*critical/100
 return {...g,danger,conditional,deathRisk,ap:cost,reason,chance,min,max,results}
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
export function ageRisk(s:Life){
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
function lethal(s:Life,e:Event,cause:string){
 if(protectedByHeart(s)){e.saved=true;s.chrome.cooldown=6}
 else{s.end=cause;s.hp=0}
}
export function dispatch(old:Life,c:Command):Life{
 const s={...old,chrome:{...old.chrome},stats:[...old.stats],xp:[...old.xp]}
 let event:Event={age:s.age,id:c.type,xp:0,cash:0,stress:0,level:0}
 if(c.type==='start'){check(!s.active);s.active=true}
 else {
  check(s.active&&!s.end)
  check(s.chrome.crisis===(c.type==='disconnect'||c.type==='override'))
  if(c.type==='disconnect'||c.type==='override'){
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
    if(s.stats[i]>=limits.max)result.xp=0
    else gain(s,i,result.xp)
   }
   event={...event,...result,level:i>=0&&s.stats[i]>old.stats[i]?s.stats[i]:0}
  }else if(c.type==='therapy'){
   check(!s.chrome.locked&&s.chrome.loss>0&&s.ap>0&&s.cash>=300)
   s.cash-=300;s.ap--;event.fee=300
   event.hum=Math.min(s.chrome.loss,25);s.chrome.loss-=event.hum
  }else if(c.type==='turn'){
   s.chrome.cooldown=Math.max(0,s.chrome.cooldown-1)
   const b=budget(s)
   event.bill={profit:b.profit,due:b.due,fees:b.fees,income:b.income+b.profit,paid:b.paid,gap:b.gap}
   event.stress=b.stress-s.stress
   s.cash=b.after;s.stress=b.stress
   event.hpChange=heal(s,5+s.ap*5);s.hp+=event.hpChange
   s.city=structuredClone(old.city)
   const pressure=advanceCity(s)
   event.age=++s.age;s.ap=maxAP(s.age)-pressure
   if(roll(old,'age',5)*100<ageRisk(old)){s.end='age';s.hp=0}
   if(!s.end){
    const p=psyche(old)
    if(roll(old,'episode',7)*100<p.risk){
     event.episode=p.stage
     s.ap=Math.max(0,s.ap-p.penalty)
     s.stress=Math.min(100,s.stress+tension.episode*p.stage);event.stress=s.stress-old.stress
     s.chrome.loss=Math.min(200,s.chrome.loss+p.stage*2)
     if(p.stage===5&&!s.chrome.locked)s.chrome.crisis=true
     if(s.chrome.locked){
      event.deathCheck=true
      if(roll(old,'overload',8)<.05){if(old.chrome.cooldown===1){s.end='overload';s.hp=0}else lethal(s,event,'overload')}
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
      if(roll(s,c.id,500000+ s.chrome.attempt)*100<p.fatal)lethal(s,event,'install')
     }
     event.failed=true;event.hpChange=s.end?-old.hp:-15;s.hp=old.hp+event.hpChange
     event.stress=Math.min(tension.install,100-s.stress);s.stress+=event.stress
    }else s.chrome.on=p.on
   }
  }else if(c.type==='clinic'){
   const fee=clinicFee(s)
   check(fee>0&&s.cash>=fee&&s.ap>0)
   event.fee=fee;event.hpChange=heal(s,100)
   s.ap--;s.cash-=fee;s.hp+=event.hpChange
  }else if(c.type==='gig'){
   check(c.prep===undefined||typeof c.prep==='boolean')
   const g=offer(s,c.id,c.prep);check(!g.reason)
   let draw=roll(s,g.id,1)*100
   const outcome=g.results.findIndex(r=>(draw-=r.pct)<0)
   const won=outcome<2
   const {min,max,xp,stress}=g.results[outcome]
   const cash=min+Math.floor(roll(s,g.id,2)*(max-min+1))
   s.ap-=g.ap;s.cash+=cash;s.stress+=stress
   if(won){
    s.cred+=g.tier
    if(g.once)s.completed=[...s.completed,g.id]
   }
   if(metrics(s).load>0&&s.stress>=60){
    const loss=Math.min(200-s.chrome.loss,2+g.tier)
    s.chrome.loss+=loss;event.hum=-loss
   }
   gain(s,g.i,xp)
   event={...event,gig:g.id,won,outcome,prepared:!!c.prep,cash,xp,stress,level:s.stats[g.i]>old.stats[g.i]?s.stats[g.i]:0}
   if(helper(s))event.mate=gigAfter(s,outcome,roll(s,g.id,9),g.danger)
   if(g.danger&&outcome>=3){
    if(outcome===4){
     event.deathCheck=true
     if(roll(s,g.id,3)*100<g.conditional){
      lethal(s,event,'gig')
     }
     else if(!s.scar&&roll(s,g.id,4)<.1){s.scar=true;event.scar=true}
    }
    s.hp=s.end?0:Math.max(1,old.hp-(outcome===4?75:15)*g.tier)
    event.hpChange=s.hp-old.hp
   }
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
