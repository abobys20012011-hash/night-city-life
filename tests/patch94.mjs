import test from 'node:test'
import assert from 'node:assert/strict'
import {create,preview,incident,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {track} from '../src/district.ts'
import {gigAfter} from '../src/city.ts'
import {trait,traitBonus,personality} from '../src/perks2.ts'
import {encode,decode} from '../src/save.ts'
import {character} from '../dist/night.js'
import {summary} from '../dist/expansion.js'
const save=s=>decode(encode(s,1))
function adult(){
 const s=dispatch(create('street','V',47),{type:'start'})
 s.age=s.log[0].age=82;s.run.asked=18;s.ap=6;s.cash=1e6;s.stress=80
 return s
}
const act=(s,id='rest')=>save(dispatch(s,{type:'act',id}))
test('Distinct rest semesters heal loss once, with a new threshold for later loss',()=>{
 let s=adult()
 const normal=preview(s,'rest').stress
 s.run.counters.losses=2;s=act(s,'study')
 assert.ok(trait(s,7));assert.ok(preview(s,'rest').stress>normal)
 s=act(act(s));assert.equal(s.run.counters.restSteps,1)
 for(let i=0;i<2;i++){s.log[0].age=++s.age;s=act(s)}
 assert.ok(!trait(s,7));assert.equal(preview(s,'rest').stress,normal)
 assert.match(character(s),/снята черта/)
 s.run.counters.losses=3;s.ap=6;s=act(s,'study');assert.ok(!trait(s,7))
 s.run.counters.losses=4;s=act(s,'study');assert.ok(trait(s,7))
})
test('Nothing Left grants recovery on completion only',()=>{
 const s=adult()
 s.run.flags.push('trait7');s.run.counters.losses=2
 s.run.encounter={k:8,kind:1,i:3,stage:1,miss:0,last:1}
 const resolve=i=>save(dispatch(s,{type:'extra',id:'resolve:'+i}))
 assert.ok(trait(resolve(2),7))
 assert.ok(!trait(resolve(0),7))
})
test('Balanced progress caps each approach and stamps newly earned traits only',()=>{
 const s=adult();Object.assign(s.run.counters,{kind0:90,kind1:10,kind2:10,kind3:9})
 assert.equal(personality(s)[11].value,39)
 const a=act(s);assert.equal(a.run.counters.earnedAt1,82)
 assert.match(character(a),/39 \/ 40/)
 a.run.counters.kind3=10;a.log[0].age=++a.age
 const b=act(a);assert.equal(b.run.counters.earnedAt1,82);assert.equal(b.run.counters.earnedAt11,83)
 assert.equal(traitBonus(b,0,false),7)
 assert.match(summary(save(dispatch(b,{type:'retire'}))),/Универсал/)
 assert.ok(!trait(adult(),11))
})
test('Partner betrayal and a survived roll give a trait without relying on translated strings',()=>{
 const s=adult(),old=structuredClone(s)
 s.city.partner=0;s.city.contacts[0].bond[3]=0
 gigAfter(s,1,0,false);incident(s,{},'gig',80,.95)
 track(s,old,{type:'gig'})
 assert.equal(traitBonus(s,1,false),7);assert.equal(s.run.counters.earnedAt5,82)
 assert.doesNotMatch(character(s),/undefined|NaN/)
})
test('Preparation bonus applies only to prepared orders',()=>{
 const s=adult();s.cred=100
 const raw=offer(s,'league'),prep=offer(s,'league',true)
 s.run.flags.push('trait10')
 assert.equal(offer(s,'league').chance,raw.chance)
 assert.equal(offer(s,'league',true).chance,prep.chance+3)
})
