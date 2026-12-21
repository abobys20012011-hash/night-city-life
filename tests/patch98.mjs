import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {encode,decode} from '../src/save.ts'
import {conflict,localBonus,frontBonus,news} from '../src/city.ts'
import {deepScene,cityStory,chronicles} from '../src/district.ts'
import {step,start,editSlot} from '../src/routines.ts'
import {cityView} from '../dist/city-ui.js'
import {required} from '../dist/expansion.js'
const save=s=>decode(encode(s,1))
const answer=(s,i)=>save(dispatch(s,{type:'extra',id:'resolve:'+i}))
function adult(path='street',age=40,seed=12){
 const s=dispatch(create(path,'V',seed),{type:'start'})
 s.age=s.log[0].age=age;s.run.asked=18;s.ap=0;s.cash=30000
 return s
}
test('Six city stories, both loyalties, both consequences and refusal survive saves',()=>{
 for(let i=0;i<6;i++)for(let side=0;side<3;side++){
  let seed=1
  if(i>=4)seed=1+((5^(i===4?1:3))*2**29)
  const s=adult(['street','nomad','corpo'][i],40,seed)
  if(i===3)s.city.place=6
  if(i>=4)s.run.counters.endingCity0=5
  cityStory(s)
  assert.equal(s.run.encounter.i,i)
  assert.ok(required(save(s)).includes(deepScene(s).title))
  const t=answer(s,side)
  if(side===2){assert.equal(t.run.counters['endingCity'+i],5);continue}
  t.run.msg='';cityStory(t);assert.equal(t.run.encounter,null)
  t.age=t.log[0].age=43;cityStory(t)
  assert.equal(t.run.encounter.stage,1)
  assert.throws(()=>answer(t,2))
  const x=answer(save(t),0),y=answer(t,1)
  assert.equal(x.cash-y.cash,2500);assert.equal(y.cred-x.cred,3)
  assert.notDeepEqual(chronicles(x),chronicles(y))
  assert.match(cityView(x,'world'),/Хроника города/)
 }
})
test('Conflict support affects only local profile gigs and expires on rotation',()=>{
 for(let seed=1;seed<=8;seed++)for(let side=0;side<3;side++){
  const s=adult('street',43,seed),f=conflict(s)
  s.city.place=f.area;cityStory(s)
  assert.equal(frontBonus(s),12)
  const t=answer(save(s),side)
  t.age=t.log[0].age=44
  assert.equal(frontBonus(t),side===2?0:15)
  if(side<2)assert.equal(conflict(t).winner,f.sides[side])
  assert.equal(localBonus(t,(f.area+1)%4),0)
  t.age=t.log[0].age=48
  assert.equal(frontBonus(save(t)),0)
 }
})
test('Routine stops at a story and invalid pending states are rejected',()=>{
 const s=adult('street',39)
 const t=step(start(editSlot(s,0,['help'],4),0))
 assert.equal(t.reason,'blocked')
 const u=save(t.next)
 assert.equal(u.run.encounter.kind,3)
 assert.ok(!step(u).next)
 u.run.encounter.stage=1
 assert.throws(()=>save(u))
})
