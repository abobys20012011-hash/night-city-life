import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {endings,badges,ledger,merge,settle} from '../src/legacy.ts'
import {goals,bosses,implant} from '../src/catalog.ts'
import {gigs} from '../src/gigs.ts'
import {encode,decode} from '../src/save.ts'
import {specials,chaptersFor} from '../dist/epilogue.js'
test('each basic ending wins priority for a distinct final record',()=>{
 const fixture=[{end:'legend'},{end:'escape'},{end:'deal'},{end:'boss'},{end:'overload'},{end:'install'},{cred:150},{int:25,cred:50},{gear:implant.slice(0,8).map(x=>x.id)},{firms:4,cash:100000},{cred:60},{end:'gig'},{kids:2,married:true},{shifts:30},{end:'retire'},{}]
 assert.equal(fixture.length,endings.length-14)
 fixture.forEach((v,i)=>{
  const r={end:'age',age:110,gear:[],cred:1,intThreshold:true,...v}
  assert.equal(endings.findIndex(e=>e[3](r)),i)
 })
})
test('chapter rewards and boss endings have matching epilogues',()=>{
 const events=Object.values(goals).flatMap(g=>g[3].match(/END_\w+/g)||[])
 assert.equal(events.length,12)
 const chapters=chaptersFor({events,winsB:['B13','B14','B15']})
 assert.deepEqual(new Set(chapters),new Set(Object.keys(specials)))
 assert.equal(Object.keys(gigs).length,150)
 for(const list of [bosses,implant])assert.equal(new Set(list.map(x=>x.id)).size,list.length)
})
test('all achievement predicates accept their intended milestones',()=>{
 const r={wins:25,cred:100,max:2,home:true,firms:4,cash:1e6,gear:Array(5),shifts:10,age:160,winsB:['B01','B02','B03','B04','B15'],tiers:Array(6).fill(1),friends:3,masters:[1,2],titles:['title'],trial:1,challenge:true,goal:'SK01',discoveries:['quiet','firstChief','barghestPass','duel4Win','raidPaid0','raidPaid1','raidPaid2','raidPaid3'],events:['final1','final2','final3','final4'],voices:[{outcome:'ally'},{outcome:'ally'}]}
 for(const [name,,,check] of badges.slice(0,32))assert.ok(check(r),name)
})
test('restoring a checkpoint cannot pay out a second time',()=>{
 const s=dispatch(create('street','QA',271),{type:'start'})
 s.age=s.log[0].age=82;s.run.asked=18;s.ap=6
 const checkpoint=encode(s,1),ended=dispatch(s,{type:'retire'})
 const resumed=decode(encode(merge(ended,decode(checkpoint)),3))
 const again=dispatch(resumed,{type:'retire'})
 assert.deepEqual(ledger(again.legacy),ledger(ended.legacy))
 assert.equal(settle(again).legacy.archive.length,1)
})
