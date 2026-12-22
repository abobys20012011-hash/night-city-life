import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {gigs,contracts} from '../src/gigs.ts'
import {hotspot,owners} from '../src/city.ts'
import {encode,decode} from '../src/save.ts'
function start(z){
 const s=dispatch(create('street','V',45),{type:'start'})
 s.age=s.log[0].age=82;s.run.asked=18;s.ap=6;s.cred=100;s.city.place=z;s.city.heat=20
 return s
}
const step=(s,b,k)=>dispatch(s,{type:'extra',id:'block:'+s.city.place+':'+b+':'+k})
const reload=s=>decode(encode(s,1))
const pool=Object.values(gigs)
test('tier quotas and local stories',()=>{
 assert.deepEqual([1,2,3,4,5,6].map(t=>pool.filter(g=>g.tier===t).length),[30,35,35,25,15,10])
 assert.equal(new Set(pool.filter(g=>g.zone!==undefined).map(g=>contracts[g.id])).size,90)
 const s=start(0)
 assert.equal(new Set(Array.from({length:8},(_,i)=>hotspot({...s,age:s.age+2*i}))).size,8)
 for(const g of pool.filter(g=>g.gate==='F'||g.gate==='N'||g.gate==='C')){
  s.city.rep.fill(0)
  assert.equal(offer(s,g.id).reason,'gate')
  assert.throws(()=>dispatch(s,{type:'gig',id:g.id}))
 }
})
test('8 districts × 2 leads × 2 endings, including reload and replay',()=>{
 for(let z=0;z<8;z++)for(const a of [0,1])for(const b of [0,1]){
  const s=start(z),g=pool.find(x=>x.zone===z&&!x.gate)
  assert.throws(()=>step({...s,ap:0},a,0))
  const v=reload(step(s,a,0))
  assert.equal(s.run.blocks,undefined)
  assert.equal(v.ap,5)
  assert.equal(v.city.heat,a?20:5)
  assert.equal(v.city.rep[owners[z]],s.city.rep[owners[z]]+a*10)
  assert.throws(()=>step(v,a,0))
  assert.throws(()=>step(v,b,1))
  v.age+=2
  const before=offer(v,g.id)
  const t=reload(step(v,b,1)),after=offer(t,g.id)
  assert.equal(t.ap,4)
  assert.equal(after.zonePay-before.zonePay,b*12)
  assert.equal(after.zoneChance,b?0:5)
  assert.ok(t.run.flags.includes("trait36"))
  if(b)assert.ok(after.min>before.min)
  assert.equal(after.chance,Math.min(98,before.chance+(b?0:5)+Number(g.kind===1)))
  assert.throws(()=>step(t,b,1))
  t.run.blocks[z].end=2
  assert.throws(()=>reload(t))
 }
})
