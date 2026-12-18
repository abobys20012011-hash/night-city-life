import test from 'node:test'
import assert from 'node:assert/strict'
import {create,budget,offer} from '../src/engine.ts'
import {dispatch,blocked} from '../src/campaign.ts'
import {step,start,editSlot} from '../src/routines.ts'
import {scene} from '../src/social.ts'
import {evolve,deliver,headlines,builds,profile} from '../src/living.ts'
import {encode,decode} from '../src/save.ts'
const save=s=>decode(encode(s,1))
function life(){
 const s=dispatch(create('street','Тест',47),{type:'start'})
 s.age=s.log[0].age=38;s.run.asked=18;s.ap=6;s.stats.fill(12);s.cash=3000000
 s.run.story={12:{bond:80,at:37,visits:3},13:{bond:80,at:37,visits:3}}
 return s
}
const act=(s,id)=>dispatch(s,{type:'extra',id})
const answer=(s,i)=>act(s,'resolve:'+i)
function message(kind){
 const s=life(),other=kind==='split'?13:-1
 s.run.mail=[{i:12,other,at:32,due:38,kind}]
 if(other>=0){s.run.story[12].rival=13;s.run.story[13].rival=12}
 deliver(s);return save(s)
}
test('both betrayals trigger a single delayed vendetta, build cannot guarantee escape',()=>{
 for(const sell of [true,false]){
  let s=life()
  if(sell)s=act(s,'contact:12:sell')
  else {s.run.encounter={k:6,i:12,type:'arc'};s=answer(s,scene(s).options.length-1)}
  const m=s.run.mail[0]
  assert.equal(m.kind,'vendetta');assert(m.due>=48&&m.due<=68)
  deliver(s);assert(!s.run.encounter)
  s.age=s.log[0].age=m.due;deliver(s);s=save(s)
  assert.deepEqual(scene(s).options.map(o=>o.j),[0,4])
  s=save(answer(s,1));assert(s.run.story[12].reckoned);assert(!s.run.mail.length)
  assert.throws(()=>answer(s,1))
 }
})
test('half-year encounter takes priority, routine pauses later and reload preserves decision',()=>{
 let s=life();s.age=41;s.ap=0;s.run.mail=[{i:12,other:-1,at:38,due:42,kind:'return'}]
 s=start(editSlot(s,0,['study'],4),0)
 s=save(step(s).next);assert.equal(s.age,42);assert(s.run.encounter.k<6);assert.equal(s.run.mail.length,1)
 s=answer(s,0);s.ap=0
 s=save(step(s).next);assert(blocked(s));assert.equal(s.run.encounter.type,'letter')
 assert(!step(s).next);const t=save(answer(s,0));assert(t.cash>s.cash);assert(!t.run.mail.length)
 assert.throws(()=>answer(t,0));assert(step(t).next)
})
test('rescue and refusal return later, death clears pending news',()=>{
 let s=life();s.run.rng=0;s.run.story[12].warn=true;s.run.encounter={k:6,i:12,type:'danger'}
 s=save(answer(s,0));assert.equal(s.run.mail[0].kind,'return')
 s.run.encounter={k:6,i:13,type:'arc'};s=save(answer(s,scene(s).options.findIndex(o=>o.mode==='leave')));assert.equal(s.run.mail[1].kind,'regret')
 s.run.rng=1800;s.run.story[12].warn=true;s.run.encounter={k:6,i:12,type:'danger'}
 s=save(answer(s,0));assert(s.run.story[12].dead);assert(!s.run.mail.some(x=>x.i===12))
})
test('every letter choice roundtrips, no reroll or extra option, malformed mail rejected',()=>{
 for(const kind of ['split','regret','return',...Array.from({length:6},(_,i)=>'task'+i)]){
  const s=message(kind)
  const options=scene(s).options
  assert.throws(()=>answer(s,options.length))
  for(let i=0;i<options.length;i++)for(const rng of [0,1800]){
   s.run.rng=rng
   const t=save(answer(s,i));assert.deepEqual(t,answer(save(s),i));assert(!t.run.mail.length)
   if(kind==='split')assert.equal(t.run.story[13].rival,undefined)
   if(t.log[0].cash>0&&kind.startsWith('task'))assert(t.log[0].xp>0)
  }
  s.run.mail[0].kind='bogus';assert.throws(()=>save(s))
 }
})
test('all professions, promotions, losses, conflict and six job types reachable',()=>{
 const events=new Set(),types=new Set(),jobs=new Set()
 for(let seed=0;seed<150;seed++){
  const s=dispatch(create('street','Тест',seed),{type:'start'});s.run.story=life().run.story;s.run.asked=18;s.stats.fill(12);s.stats[seed%5]=19
  for(s.age=40;s.age<140;s.age+=4){
   evolve(s,s,{type:'turn'})
   for(const m of s.run.mail||[])types.add(m.kind)
   for(const x of s.run.bulletin)events.add(x.k)
   for(const p of Object.values(s.run.story))if(profile(p))jobs.add(p.field)
   assert(headlines(s).length<=16)
  }
  s.log[0].age=s.age;save(s)
 }
 assert.equal(jobs.size,5);for(let i=0;i<6;i++){assert(events.has(i));assert(types.has('task'+i))}
})
test('public works cost once, require ally, modify actual probabilities and recovery',()=>{
 let s=life();s.stress=70
 assert.throws(()=>act({...s,cash:0},'fund:0'))
 const alone=life();alone.run.story={};assert.throws(()=>act(alone,'fund:0'))
 for(let j=0;j<3;j++){
  const t=save(act(s,'fund:'+j));assert.equal(t.cash,s.cash-builds[j][1]);assert.throws(()=>act(t,'fund:'+j))
  if(j===0){const m=message('task1'),v=scene(m).options[0].chance;m.run.flags=t.run.flags;assert.equal(scene(m).options[0].chance,v+5)}
  if(j===1)assert.equal(budget(t).rest,budget(s).rest+3)
  if(j===2)assert.equal(offer(t,'league').chance,Math.min(98,offer(s,'league').chance+3))
  s=t
 }
})
