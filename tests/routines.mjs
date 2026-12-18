import test from 'node:test'
import assert from 'node:assert/strict'
import {create,need} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {encode,decode} from '../src/save.ts'
import {step,slots,start,current,editSlot,cancel} from '../src/routines.ts'
const saved=s=>decode(encode(s,1))
function setup(age,ap=1,turns=4,seed=47){
 const a=dispatch(create('street','Тест',seed),{type:'start'})
 a.age=a.log[0].age=age;a.run.asked=age<26?0:age<36?13:18;a.ap=ap;a.cash=20000;a.stats.fill(10)
 return start(editSlot(a,1,['help','study','sport','game','friends','study','help','study'],turns),1)
}
test('Spill into next half year keeps exact order, manual RNG and AP, no skipped step',()=>{
 let a=setup(38);a.run.rng=1000;let b=structuredClone(a)
 for(const id of ['help',null,'study','sport','game','friends','study','help']){
  const r=step(a);assert.equal(r.reason,'');a=saved(r.next)
  b=dispatch(b,id?{type:'act',id}:{type:'turn'})
  b.run.cursor=a.run.cursor
  assert.deepEqual(a,b)
 }
 assert.equal(current(a).i,7)
 assert.equal(a.ap,0)
})
test('100 random encounters survive repeated reload before consuming new AP and need a manual answer',()=>{
 for(let seed=1;seed<=100;seed++){
  const a=step(setup(41,1,4,seed)).next
  const b=dispatch(a,{type:'turn'}),r=step(a)
  assert.equal(r.reason,'blocked')
  const c=saved(saved(r.next))
  assert(c.run.encounter)
  assert.deepEqual(c.run.encounter,b.run.encounter)
  assert.equal(c.ap,b.ap);assert(!step(c).next)
  const d=saved(dispatch(c,{type:'extra',id:'resolve:2'}))
  assert(!d.run.encounter)
  assert.equal(step(d).next.log[0].id,'study')
 }
})
test('Final turn still presents encounter, no active cursor',()=>{
 const a=saved(step(setup(41,0,1)).next)
 assert(a.run.encounter);assert(!current(a));assert(!step(a).next)
})
test('Age 13 and 18 story decisions remain pending and resume in sequence',()=>{
 for(const age of [25,35]){
  const a=step(setup(age)).next
  const b=saved(step(a).next)
  assert.equal(b.run.choice,(age+1)/2);assert(!step(b).next)
  const c=saved(dispatch(b,{type:'extra',id:'goal:skip'}))
  assert.equal(step(c).next.log[0].id,'study')
 }
})
test('Pursuit, corruption, level-up and insolvency stop the runner',()=>{
 for(const k of [4,5]){
  const a=setup(38,0)
  if(k===4)a.run.corrupt=100
  else a.city.heat=90
  const b=saved(step(a).next)
  assert.equal(b.run.encounter.k,k);assert(!step(b).next)
 }
 const a=setup(38);a.xp[2]=need(10)-1
 const r=step(a);assert.equal(r.reason,'level');assert.equal(current(saved(r.next)).i,1)
 const b=setup(38,0);b.cash=0
 assert.equal(step(b).reason,'funds')
 assert.equal(step(setup(120,0)).reason,'risk')
})
test('Templates survive a new life without auto-start, invalid inputs rejected',()=>{
 let a=setup(38)
 const b=create('nomad','Тест',17);b.run.routines=slots(a)
 assert.deepEqual(saved(b),b);assert(!current(b))
 assert.throws(()=>editSlot(a,0,['gig'],1));assert.throws(()=>editSlot(a,1,['study'],13))
 assert.throws(()=>editSlot(a,2,Array(9).fill('study'),1))
 assert(!current(cancel(a)));assert.throws(()=>start(a,0))
})

