import test from 'node:test'
import assert from 'node:assert/strict'
import {create,offer,banking} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {encode,decode} from '../src/save.ts'
import {gigs} from '../src/gigs.ts'
import {goals} from '../src/catalog.ts'
import {ledger,badges} from '../src/legacy.ts'
import {summary,page} from '../dist/expansion.js'
const save=s=>decode(encode(s,1))
function adult(seed=2){
 const s=dispatch(create('street','V',seed),{type:'start'})
 s.age=s.log[0].age=141;s.run.asked=18;s.ap=2;s.stats.fill(18);s.cred=100;s.cash=1e6
 return s
}
test('Two saved AP cover a prepared late contract, ordinary costs only one reserve',()=>{
 let s=save(dispatch(adult(),{type:'turn'}))
 if(s.run.encounter)s=dispatch(s,{type:'extra',id:'resolve:0'})
 assert.equal(s.ap,3);assert.equal(s.run.counters.reserve,2);assert.equal(banking(s),0)
 for(const g of Object.values(gigs).filter(g=>g.tier>=5))assert.equal(offer(s,g.id,true).reason,'')
 for(const prep of [false,true]){
  const n=save(dispatch(s,{type:'gig',id:'night63',prep}))
  assert.equal(n.ap,0);assert.equal(n.run.counters.reserve||0,prep?0:1)
 }
})
test('Special events display names in the summary and archive',()=>{
 const s=adult()
 const ids=Object.values(goals).map(g=>g[3].match(/END_\w+/)?.[0]).filter(Boolean)
 assert.equal(ids.length,12)
 s.run.flags.push(...ids,'END_B14')
 const n=save(dispatch(s,{type:'retire'}))
 for(const html of [summary(n),page(n,'archive')]){
  assert.doesNotMatch(html,/END_|undefined/)
  for(const name of ['Smasher Slayer','Immortal','Public Enemy No. 1'])assert.ok(html.includes(name))
 }
})
test('New awards exclude archived records and pay only once',()=>{
 const a=dispatch(adult(),{type:'retire'}).legacy
 const old=structuredClone(a.archive[0]);delete old.expandedAwards
 assert.equal(badges.length,100)
 const rows=ledger({...a,archive:[old,a.archive[0],a.archive[0]]}).rows
 assert.ok(!rows[0].fresh.includes(19));assert.ok(rows[1].fresh.includes(19));assert.deepEqual(rows[2].fresh,[])
})
test('One-time gigs close on success only and survive export',()=>{
 for(const id of Object.keys(gigs).filter(k=>k.startsWith('signal'))){
  const outcomes=new Set()
  for(let i=1;i<=100&&outcomes.size<2;i++){
   const s=adult(i);s.ap=6;s.stats.fill(i%2?18:3)
   const n=save(dispatch(s,{type:'gig',id}))
   outcomes.add(n.log[0].won)
   assert.equal(n.completed.includes(id),n.log[0].won)
  }
  assert.equal(outcomes.size,2)
 }
})
test('Earned traits are applied after the milestone and survive reload',()=>{
 for(const [id,index] of [['cat',9],['market',8]]){
  const s=adult();s.ap=6
  Object.assign(s.run.counters,{kind0:10,kind1:49,kind2:10,kind3:49,plannedWins:19})
  const n=save(dispatch(s,{type:'gig',id,prep:true}))
  assert.ok(n.log[0].won)
  for(const i of [index,10,11])assert.ok(n.run.flags.includes('trait'+i))
 }
})
