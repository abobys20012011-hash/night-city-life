import test from 'node:test'
import assert from 'node:assert/strict'
import {create,offer,budget,clinicFee,incident} from '../src/engine.ts'
import {dispatch,blocked} from '../src/campaign.ts'
import {encode,decode} from '../src/save.ts'
import {lot,track,schedule,raids,deepScene,taskForce} from '../src/district.ts'
import {trait,handles,property,pairs} from '../src/perks2.ts'
import {ledger} from '../src/legacy.ts'
import {metrics} from '../src/chrome.ts'
import {start,step,editSlot} from '../src/routines.ts'
const save=s=>decode(encode(s,1))
function adult(seed=47,legacy,trial=0){
 const b=create('street','Тест',seed,legacy,...(trial===6?[{},false,[]]:[]))
 if(trial)b.run.counters.trial=trial
 const a=dispatch(save(b),{type:'start'})
 a.age=a.log[0].age=82;a.run.asked=18;a.ap=6;a.stats.fill(16);a.cash=2e6;a.cred=80
 return a
}
const x=(s,id)=>dispatch(s,{type:'extra',id})
const act=(s,id)=>x(s,'p2:'+id)
const pick=(s,i=0)=>x(s,'resolve:'+i)
test('all raids survive reload, lock turns, pay once, exit and retry',()=>{
 for(let i=0;i<4;i++){
  let a=adult();a.city.biz[2]=1;a=save(act(a,'buy:1'))
  let b=act(a,'raid:'+i);assert.equal(b.ap,3)
  const quit=save(pick(b,deepScene(b).options.length-1));assert.throws(()=>act(quit,'raid:'+i))
  for(let j=0;j<raids[i][3].length;j++){
   assert(blocked(b));assert.throws(()=>dispatch(b,{type:'turn'}));b.run.rng=0
   assert.deepEqual(pick(b),pick(save(b)));b=save(pick(b))
  }
  assert(!blocked(b));assert.equal(b.cash,a.cash+raids[i][2]);assert.throws(()=>pick(b));assert.throws(()=>act(b,'raid:'+i))
 }
})
test('sealed lots respect ownership, cash and eligibility',()=>{
 for(let i=0;i<8;i++){
  let a=adult(i);const l=lot(a);assert(!l.reason)
  a.run.rng=0;const b=save(act(a,'bid:2'));assert.equal(a.cash-b.cash,l.bids[2]);assert.throws(()=>act(b,'bid:0'))
  a.run.rng=1900;const c=save(act(a,'bid:0'));assert.equal(c.cash,a.cash);assert.throws(()=>act(c,'bid:2'))
  a.cred=1;assert.throws(()=>act(a,'bid:2'))
 }
})
test('properties, group share, cooldown, health and upkeep',()=>{
 let a=adult();assert.throws(()=>act(a,'buy:0'));a.city.biz=[3,3,2,1];a.city.home=2
 for(let i=0;i<4;i++){a=save(act(a,'buy:'+i));assert(property(a,i));assert.throws(()=>act(a,'buy:'+i))}
 a.hp=60;assert.equal(clinicFee(a),50);assert.equal(budget(a).upkeep,900)
 a.city.contacts[0].crew=a.city.contacts[1].crew=true;a.run.rng=0
 const b=save(act(a,'squad:0'));assert.equal(b.cash-a.cash,taskForce(a).pay);assert.throws(()=>act(b,'squad:0'))
})
test('all crisis chains and rare stories resolve once, leave AP intact',()=>{
 for(let i=0;i<10;i++){
  let a=adult();a=start(editSlot(a,0,['study'],2),0)
  if(i<7){a.run.flags.push('trigger'+i);schedule(a)}
  else a.run.encounter={k:8,i,kind:1,stage:0,miss:0}
  for(let j=0;j<2;j++){a.run.rng=1;assert(!step(a).next);a=save(pick(save(a)))}
  assert.equal(a.ap,6);assert(a.run.flags.includes('resolved'+i));assert.throws(()=>pick(a))
  schedule(a);assert.notEqual(a.run.encounter?.i,i)
 }
})
test('traits, titles, talent pairs, nemesis memory',()=>{
 let a=adult();Object.assign(a.run.counters,{kind0:50,kind1:50,kind2:50,against:30,survived:5,cold:3,losses:2})
 for(let i=0;i<8;i++)a.run.flags.push('wornCY'+i)
 a.run.flags.push('trait0');incident(a,{},'gig',85,.95);track(a,structuredClone(a),{type:'act'})
 for(let i=0;i<8;i++)assert(trait(a,i))
 assert(handles(a).includes('Immortal'));assert(metrics(a).limit>0)
 a.run.counters.nem=1
 for(let i=1;i<=4;i++){
  a.run.encounter={k:8,i:0,kind:2,stage:0,miss:0};a.run.rng=1;a=save(pick(a));assert.equal(a.run.counters.nem,i+1)
 }
 const found=new Set();for(let i=0;i<22000&&found.size<4;i++)for(const p of pairs(create('street','A',i)))found.add(p[2])
 assert.equal(found.size,4)
})
test('all voluntary challenge saves, no early LP, legacy remains after True Beginner',()=>{
 let a=adult();a=dispatch(a,{type:'retire'});a=dispatch(adult(48,a.legacy),{type:'retire'})
 a=dispatch(a,{type:'upgrade',id:'pay'});a=dispatch(a,{type:'upgrade',id:'salary'})
 for(let i=1;i<=6;i++){
  let b=adult(50+i,a.legacy,i)
  if(i===6)assert.deepEqual(b.perks,{})
  if(i===1)assert(offer(b,'arena').max<offer(adult(51,a.legacy),'arena').max)
  b.city.shifts[1]=25;b=save(dispatch(b,{type:'retire'}))
  assert.equal(ledger(b.legacy).rows.at(-1).parts['Испытание'],i===6?2000:1000)
  assert.equal(adult(90,b.legacy).perks.salary,1)
 }
})
test('late investments, second squad, gig bonus and rehabilitation',()=>{
 let a=adult();a.cash=6e6;a.city.biz=[3,3,3,0];a.city.home=3
 for(let i=0;i<7;i++)a=save(act(a,'buy:'+i))
 assert.equal(offer(a,'night32',true).ap,3)
 a.city.contacts.slice(0,4).forEach(p=>p.crew=true)
 assert.equal(taskForce(a).list.length,2)
 a=save(act(a,'squad:0'));a=save(act(a,'squad:0'))
 assert.throws(()=>act(a,'squad:0'))
 a.chrome.loss=5;a=save(dispatch(a,{type:'turn'}));assert.equal(a.chrome.loss,1)
 let bonus=0
 for(let seed=1;seed<=20;seed++){
  const b=adult(seed),g=save(dispatch(b,{type:'gig',id:'night32',prep:true}))
  if(g.log[0].won){assert(g.log[0].extraPay>0);bonus++}
  assert.throws(()=>dispatch(g,{type:'gig',id:'night32'}))
 }
 assert(bonus>10)
})
test('rare calendar triggers all three stories, regular life has no challenge LP',()=>{
 const found=new Set()
 const s=adult()
 for(let seed=0;seed<30000&&found.size<3;seed++){
  s.seed=seed;s.run.encounter=null;s.run.counters.worldEnd=0;schedule(s)
  if(s.run.encounter)found.add(s.run.encounter.i)
 }
 assert.equal(found.size,3)
 let a=dispatch(adult(),{type:'retire'})
 a=dispatch(adult(99,a.legacy),{type:'retire'})
 const b=save(dispatch(adult(100,a.legacy,1),{type:'retire'}))
 assert(!ledger(b.legacy).rows.at(-1).parts['Испытание'])
})
