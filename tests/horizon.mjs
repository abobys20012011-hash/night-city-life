import test from 'node:test'
import assert from 'node:assert/strict'
import {create,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {bosses} from '../src/catalog.ts'
import {gate,loot} from '../src/combat.ts'
import {ledger,route,nodes,spent,badges,clues,endings} from '../src/legacy.ts'
import {encode,decode} from '../src/save.ts'
import {page,confirmation,summary} from '../dist/expansion.js'
const save=s=>decode(encode(s,2))
const act=(s,id)=>dispatch(s,{type:'extra',id})
function adult(seed=98){
 const s=dispatch(create('corpo','V',seed),{type:'start'})
 s.age=s.log[0].age=82;s.run.asked=18;s.ap=6;s.cred=100;s.stats.fill(20)
 return s
}
test('endgame catalogs and acyclic purchases',()=>{
 assert.deepEqual([bosses.length,endings.length,clues.length,badges.length,Object.keys(nodes).length],[20,30,25,100,120])
 for(const k of Object.keys(nodes)){
  const a=route({},k)
  assert.equal(spent(a.tree),a.price);assert.ok(a.price>0)
 }
 for(const k of ['legacy','awards','arena','ops'])assert.doesNotMatch(page(adult(),k,9),/undefined|NaN/)
})
test('boss gates, victories, trophies and no replay',()=>{
 for(let i=15;i<20;i++){
  let s=adult();s.city.place=[0,1,5,2,6][i-15]
  if(i===19){assert.ok(!gate(s,i));s.run.wins.push('B19')}
  assert.ok(gate(s,i));s=save(act(s,'boss:'+i))
  s.run.battle.left=1
  for(let j=0;j<12&&s.run.battle;j++)s=act(s,'fight:attack')
  assert.ok(save(s).run.items.includes(loot[i]))
  assert.throws(()=>act(s,'boss:'+i))
 }
})
test('all 14 exits preview exact ending and settle once',()=>{
 for(let i=0;i<7;i++){
  let s=adult()
  assert.throws(()=>act(s,'horizon:'+i+':0'))
  if(i<5)s.run.wins.push('B'+(16+i))
  if(i===5){s.run.blocks=Object.fromEntries(Array.from({length:8},(_,k)=>[k,{side:1,end:0,at:50}]))}
  if(i===6)s.run.counters.mailCount=15
  const a=save(act(s,'horizon:'+i+':0'))
  assert.equal(a.ap,4);assert.throws(()=>act(a,'horizon:'+i+':1'))
  a.age++
  if(i===5)a.city.contacts.slice(0,3).forEach(p=>p.bond[1]=80)
  if(i===6)a.run.counters.mailFamily=5
  for(const j of [1,2]){
   const id='horizon:'+i+':'+j,k=16+i*2+j-1
   assert.ok(confirmation(a,id).includes(endings[k][0]))
   const t=save(act(a,id)),r=ledger(t.legacy).rows[0]
   assert.equal(r.ending,k);assert.ok(r.fresh.includes(32+k-16))
   assert.ok(summary(t).includes(endings[k][0]));assert.throws(()=>act(t,id))
  }
 }
})
test('trial modifiers, district upgrades and new rewards only for new records',()=>{
 const s=adult();s.stats.fill(3);s.city.place=0
 const base=offer(s,'wire1x0')
 s.run.counters.trial=7
 assert.equal(offer(s,'wire1x0').chance,base.chance-6)
 s.run.counters.trial=8
 s.city.place=0
 assert.equal(act(s,'boss:15').run.battle.top,Math.round(1.2*bosses[15].hp))
 s.perks={localPay0:1,localXP0:1,local03:1,tier13:1}
 const now=offer(s,'wire1x0')
 assert.ok(now.min>base.min&&now.results[0].xp>base.results[0].xp)
 assert.equal(now.chance,base.chance+5)
 const a=adult();a.run.wins.push('B16')
 const p=dispatch(a,{type:'retire'}).legacy,old=structuredClone(p.archive[0])
 delete old.horizon
 const rows=ledger({...p,archive:[old,p.archive[0],p.archive[0]]}).rows
 assert.ok(rows[0].fresh.every(i=>i<32));assert.ok(rows[1].fresh.includes(61));assert.deepEqual(rows[2].fresh,[])
})
