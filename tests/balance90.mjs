import test from 'node:test'
import assert from 'node:assert/strict'
import {create,offer,banking,partialRate,freeTherapy} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {encode,decode} from '../src/save.ts'
import {ledger} from '../src/city.ts'
import {goals} from '../src/catalog.ts'
import {page} from '../dist/expansion.js'
const save=s=>decode(encode(s,1))
function adult(seed=47){
 const s=dispatch(create('street','Тест',seed),{type:'start'})
 s.age=s.log[0].age=141;s.run.asked=18;s.ap=1;s.cred=100;s.cash=1e6;s.stress=30;s.stats.fill(12)
 return s
}
test('Late AP is banked once, saved and consumed by a large gig',()=>{
 const s=adult(2)
 assert.equal(banking(s),1)
 let n=save(dispatch(s,{type:'turn'}))
 if(n.run.encounter)n=dispatch(n,{type:'extra',id:'resolve:0'})
 assert.equal(n.run.counters.reserve,1)
 assert.equal(banking(n),1)
 assert.equal(offer(n,'night63').ap,3)
 assert.equal(offer({...n,ap:2},'night63').reserved,0)
 const r=save(dispatch(n,{type:'gig',id:'night63'}))
 assert.equal(r.ap,0)
 assert.ok(!r.run.counters.reserve)
})
test('Partial pay only penalizes underprepared high tier gigs',()=>{
 assert.equal(partialRate(2,5),.55)
 assert.equal(partialRate(3,5),.05)
 assert.equal(partialRate(6,45),.55)
 for(let i=6;i<=95;i++)assert.ok(partialRate(5,i)>=partialRate(5,i-1))
})
test('Therapy cooldown lasts four turns and still costs cash',()=>{
 const s=adult();s.run.flags.push('estate0');s.chrome.loss=10
 const n=save(dispatch(s,{type:'therapy'}))
 assert.equal(n.cash,s.cash-300);assert.equal(n.ap,s.ap)
 assert.ok(!freeTherapy(n));n.age+=4;assert.ok(freeTherapy(n))
})
test('Every ambition and people page renders',()=>{
 const s=adult()
 for(const k of Object.keys(goals)){
  s.run.active=k
  const html=page(s,'goal')
  assert.ok(html.includes(goals[k][0]),k)
  assert.doesNotMatch(html,/undefined|NaN/)
 }
 assert.doesNotMatch(page(s,'people'),/undefined|NaN/)
})
test('Hidden talent preference survives saves and requires unlock',()=>{
 const p={tree:{},keys:['T46','T47'],archive:[]}
 assert.equal(save(create('street','Тест',47,p,{},false,[46,47],47)).run.counters.preferred,47)
 assert.throws(()=>create('street','Тест',47,p,{},false,[46,47],48))
})
test('Fourth automated firm increases net operating income',()=>{
 const s=adult();s.city.biz.fill(3);s.city.staff=[1,1,1,0]
 const net=()=>ledger(s).profit-ledger(s).upkeep
 const before=net();s.city.staff[3]=1
 assert.ok(net()>before)
})
