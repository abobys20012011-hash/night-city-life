import assert from 'node:assert/strict'
import test from 'node:test'
import {create,actionsPerTurn,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {moves,enter} from '../src/combat.ts'
import {deals} from '../src/city.ts'
import {company} from '../src/employment.ts'
import {jobScene} from '../src/careers.ts'
import {ledger} from '../src/legacy.ts'
import {progress} from '../src/goals.ts'
import {plan,validateChrome} from '../src/chrome.ts'
import {cy,injureChance} from '../src/rules.ts'
import {encode,decode} from '../src/save.ts'
function fresh(seed=47){
 const s=dispatch(create('street','Тест',seed),{type:'start'})
 s.stats.fill(20);s.age=s.log[0].age=80;s.ap=6;s.cred=91;s.cash=1e6;s.run.asked=18
 return s
}
import {grade,practice,master,premium} from '../src/specs.ts'
import {briefCase} from '../src/campaign.ts'
function ready(){
 const s=fresh();s.stats.fill(14);s.city.shifts.fill(18);s.run.counters={kind0:18,kind1:18,kind2:18,kind3:18};s.run.rng=2000
 return s
}
const go=(s,i,j,k=0)=>dispatch(s,{type:'extra',id:'special:'+i+':'+j+':'+k})
function next(s){s.age++;s.log[0].age=s.age;s.ap=6;s.run.rng=2000}
for(const k of [0,1])test('all paths and archive, option '+k,()=>{
 let s=ready()
 for(let j=0;j<3;j++)for(let i=0;i<5;i++){
  next(s)
  const c=briefCase(s,i),t=go(s,i,j,k)
  assert.equal(t.ap,6-c.cost);assert.equal(t.cash,s.cash+c.pay)
  assert.throws(()=>go(t,i,j,k))
  if(j<2)assert.throws(()=>go(t,i,j+1,k))
  s=decode(encode(t,1));assert.deepEqual(s,t)
 }
 assert.equal(briefCase(s,0),null)
 const a=dispatch(s,{type:'retire'})
 assert.deepEqual(decode(encode(a,1)).legacy.archive[0].masters,[0,1,2,3,4])
})
test('loss, retry and guards',()=>{
 const s=ready();s.run.rng=1960;s.stats.fill(2)
 const t=go(s,0,0);assert(t.stress>s.stress);assert.equal(t.cash,s.cash)
 assert.throws(()=>go(t,0,0));next(t);assert.equal(briefCase(t,0).reason,'')
 t.run.encounter={k:6};assert.throws(()=>go(t,0,0))
 assert.throws(()=>go(fresh(),0,0))
 s.ap=1;assert.throws(()=>go(s,0,0));s.ap=6;s.age=35;assert.throws(()=>go(s,0,0))
})
test('practice and mastery perks',()=>{
 const s=fresh();s.run.counters.kind0=3;assert.equal(grade(s,0),1)
 s.city.shifts[5]=6;assert.equal(grade(s,1),1)
 const purchased=dispatch(s,{type:'buy',id:'CY55'});assert.equal(practice(purchased,2),0)
 const a=dispatch(purchased,{type:'install',id:'CY55'})
 assert.equal(practice(a,2),2)
 const b=dispatch(a,{type:'remove',id:'CY55'})
 assert.equal(practice(dispatch(b,{type:'install',id:'CY55'}),2),2)
 const t=ready(),cost=offer(t,'night31').ap
 t.run.counters.pathCase3=3;assert.equal(offer(t,'night31').ap,cost-1)
 t.run.counters.silentAt=t.age;assert.equal(offer(t,'night31').ap,cost)
 next(t);assert.equal(offer(t,'night31').ap,cost-1)
 t.run.counters.pathCase4=3;assert.equal(premium(t),8)
 t.run.story.test={bond:60};assert.equal(premium(t),18);t.run.story.test.dead=true;assert.equal(premium(t),8)
})
test('feedback requires deck and mastery and survives a save',()=>{
 const s=ready();s.run.counters.pathCase1=3
 const t=structuredClone(s);enter(t,0);assert(!moves(t).some(o=>o.id==='feedback'))
 s.chrome.on=['CY55'];s.chrome.owned=['CY55'];enter(s,0)
 assert(moves(s).some(o=>o.id==='feedback'))
 const a=dispatch(s,{type:'extra',id:'fight:feedback'})
 assert.deepEqual(decode(encode(a,1)),a)
})
import {letter} from '../src/living.ts'
test('generator uses TECH 8 and BODY 3 at playable odds',()=>{
 const s=fresh();s.stats=[3,3,8,3,3];s.stress=0
 s.run.story[0]={};s.run.mail=[{i:0,kind:'task2'}];s.run.encounter={i:0,kind:'task2'}
 const opts=letter(s).options
 assert.deepEqual(opts.map(x=>x.j),[2,0])
 assert.deepEqual(opts.map(x=>x.chance),[62,42])
})
test('all upper tiers grant TECH xp on failure and victory',()=>{
 for(let tier=3;tier<=6;tier++){
  const results=new Set()
  for(let seed=1;seed<100&&results.size<2;seed++){
   const s=fresh(seed);s.stats.fill(8);const id='forge'+tier
   const t=dispatch(s,{type:'gig',id})
   const e=t.log[0];results.add(e.won)
   assert(e.xp>0);assert(t.xp[2]>s.xp[2]||t.stats[2]>8)
   assert.equal(practice(t,2),e.won?2:0);assert.deepEqual(decode(encode(t,1)),t)
  }
  assert.equal(results.size,2)
 }
})
