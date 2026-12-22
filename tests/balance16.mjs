import test from 'node:test'
import assert from 'node:assert/strict'
import {create,preview,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {profile} from '../src/combat.ts'
import {gear,plan} from '../src/chrome.ts'
import {talent,equipment} from '../src/catalog.ts'
import {encode,decode} from '../src/save.ts'
function adult(seed=47){
 const s=dispatch(create('street','V',seed),{type:'start'})
 s.age=s.log[0].age=86;s.run.asked=18;s.stats.fill(20);s.ap=6;s.cred=100;s.cash=3e6
 return s
}
const step=(s,id)=>dispatch(s,{type:'extra',id})
const reload=s=>decode(encode(s,1))
test('all weapons can leave the primary slot without breaking a battle save',()=>{
 for(const [id,,slot] of equipment.filter(v=>v[2].startsWith('weapon'))){
  const s=adult(),other=id==='EQ51'?'EQ49':'EQ51'
  s.run.items=[id,other];s.run.slots={primary:id,secondary:other}
  let a=step(s,'boss:0')
  for(let j=0;j<2;j++){
   const old=a.run.battle
   a=reload(step(a,'fight:swap'))
   const b=a.run.battle
   assert.equal(b.max,profile(a).hp);assert.ok(b.st<=profile(a).st)
   assert.ok(b.hp/b.max<=old.hp/old.max+.005)
  }
 }
})
test('100 implant previews and every talent stay finite',()=>{
 const s=adult()
 for(const id of Object.keys(gear)){
  s.chrome.owned=[id];const p=plan(s,id)
  assert.ok(p.chance>0&&p.chance<=100&&Number.isFinite(p.next.human))
 }
 for(const i of talent.keys()){
  s.talents=['T'+i]
  for(let k=0;k<4;k++)for(const prep of [false,true]){
   const g=offer(s,'night6'+k,prep)
   assert.ok(g.chance>=5&&g.chance<=98&&g.max>=g.min&&g.min>0)
   assert.equal(g.results.reduce((a,v)=>a+v.pct,0),100)
  }
 }
})
test('high COOL with chrome can earn more than the historical receipt limit',()=>{
 const s=adult()
 s.chrome.owned=s.chrome.on=['CY63','CY66','CY70','CY90','CY96']
 assert.ok(preview(s,'work').cash>2500)
 const a=reload(dispatch(s,{type:'act',id:'work'}))
 assert.equal(a.cash-s.cash,preview(s,'work').cash)
})
