import {progress} from '../src/goals.ts'
import {create,offer,preview} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {ledger} from '../src/legacy.ts'
import {gear,plan} from '../src/chrome.ts'
import {deck} from '../src/rules.ts'
import {deals} from '../src/city.ts'
import {encode,decode} from '../src/save.ts'
import assert from 'node:assert/strict'
// Median includes only survivors at each age. The same seeds run all three origins.
const quant=(rows,key)=>{
 const values=rows.map(o=>o[key]).filter(Number.isFinite).sort((a,b)=>a-b)
 return [.1,.5,.9].map(q=>{
  const index=(values.length-1)*q,lo=Math.floor(index),hi=Math.ceil(index)
  return values.length?Math.round(values[lo]+(values[hi]-values[lo])*(index-lo)):null
 })
}
const act=id=>({type:'act',id}),city=id=>({type:'city',id}),turn={type:'turn'}
const qs=['fight','stealth','net','talk','career','business','work','hybrid']
const names=['arena','cat','noise','market'],higher=['league','heron','grid','air']
const train=['sport','game','study','friends','study','help','friends','friends']
const sample=Number(process.env.SAMPLE||36)
const until=Number(process.env.UNTIL||80)
if(until>40)console.log('style cash40 cash60 cash80 age LP peak tier stress gigDeaths reached80 empire')
for(const [style,name] of qs.entries()){
 if(process.env.ONLY&&!process.env.ONLY.includes(name))continue
 const profiles=[]
 for(let life=0;life<Number(process.env.LIVES||1);life++){
 const list=[]
 for(let seed=0;seed<sample;seed++){
  let s=dispatch(create(['street','nomad','corpo'][seed%3],'V',(Math.imul(Math.floor(seed/3)+10+life*1000,2654435761)>>>0),profiles[seed]),{type:'start'})
  let stat={path:s.path,family:s.family,first:{},deck:99,stress:0,actions:0,poor:0,tier:0,age18:0}
  while(!s.end&&(s.age<until*2||s.run.encounter)){
   let cmd=turn,r=s.run,a=s.age/2
   if(r.choice)cmd={type:'extra',id:'goal:skip'}
   else if(r.encounter)cmd={type:'extra',id:r.encounter.k>=6?'resolve:0':'resolve:2'}
   else if(s.ap){
    if(s.stress>74||s.hp<55)cmd=act('rest')
    else if(a<16)cmd=act(a>=13&&s.ap===4?'work':train[style])
    else if(style===2&&!deck(s)&&['CY55','CY07','CY08','CY06'].some(id=>gear[id]&&!plan(s,id).reason)){
     const id=['CY55','CY07','CY08','CY06'].find(id=>gear[id]&&!plan(s,id).reason);cmd={type:plan(s,id).action,id}
    }else if(style<4){
     const id=['night6'+style,'night5'+style,'night4'+style,'night3'+style,higher[style],names[style]].find(k=>{const g=offer(s,k);return !g.reason&&g.chance>=42})
     if(id){cmd={type:'gig',id};stat.tier=Math.max(stat.tier,offer(s,id).tier)}
     else if(s.ap>=2)cmd=act(train[style])
    }else if(style===6)cmd=s.ap>=2?act('work'):turn
    else {
     const all=deals(s),can=id=>all.some(v=>v.key===id&&!v.reason)
     const job=style===4?'job0':'job6'
     const buy=(style===5||style===7)?[0,1,2,3].flatMap(i=>[s.city.staff[i]?'':'staff'+i,'biz'+i]).find(id=>id&&can(id)):null
     if(buy)cmd=city(buy)
     else if(can(job))cmd=city(job)
     else if(style===7){
      const id=['night63','night53','night43','night33','air','market'].find(k=>{const g=offer(s,k);return !g.reason&&g.chance>=42})
      if(id)cmd={type:'gig',id}
      else if(s.ap>=2)cmd=act('study')
     }
     else if(s.ap>=2)cmd=act(style===5||s.ap>2?'work':'study')
    }
   }
   if(cmd.type==='act'&&preview(s,cmd.id).reason)cmd=turn
   s=dispatch(s,cmd);for(const n of [3,10,20,35,55,80])if(s.cred>=n)stat.first[n]??=s.age/2
   if(cmd===turn){stat.stress+=s.stress
    if([80,120,160].includes(s.age))stat['at'+s.age/2]=s.cash
    if(s.age===36)stat.age18=s.cash;if(s.log[0].bill.gap)stat.poor++}
   if(deck(s))stat.deck=Math.min(stat.deck,s.age/2)
   assert(++stat.actions<2200)
  }
  if(!s.end)s=dispatch(s,{type:'retire'})
  assert.deepEqual(s,decode(encode(s,3)))
  if(life===0&&Number(process.env.LIVES)>1){
   for(const id of ['pay','salary','salary','profit','profit'])if(ledger(s.legacy).free>=3500)s=dispatch(s,{type:'upgrade',id})
  }
  profiles[seed]=decode(encode(s,4)).legacy
  assert.equal(profiles[seed].archive.length,life+1)
  list.push({empire:progress(s,'CO06').every(Boolean),cause:s.end,...stat,age:s.age/2,cred:s.cred,peak:Math.max(...s.stats),lp:ledger(s.legacy).rows.at(-1).lp/100,money:s.cash,stress:stat.stress/Math.max(1,s.age-16)})
 }
 if(process.env.RAW)console.log('RAW',name,life,JSON.stringify(list))
 if(until>40){console.log(name,...['at40','at60','at80','age','lp','peak','tier','stress'].map(k=>quant(list,k)[1]),list.filter(x=>x.cause==='gig').length,list.filter(x=>x.age>=80).length,list.filter(x=>x.empire).length);continue}
 console.log(name,JSON.stringify(Object.fromEntries(['age18','money','lp','stress','cred','peak','tier','poor','deck'].map(k=>[k,quant(list,k)]))),list.filter(x=>x.age<until).length)
}
}
