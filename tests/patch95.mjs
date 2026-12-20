import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {decode,encode} from '../src/save.ts'
import {moves,forecastStrike,incomingForecast,enter,profile} from '../src/combat.ts'
import {armoryClick} from '../dist/armory.js'
import {required} from '../dist/expansion.js'
const save=s=>decode(encode(s,1))
const act=(s,id)=>dispatch(s,{type:'extra',id:'fight:'+id})
function build(id,seed=47){
 const s=dispatch(create('street','V',seed),{type:'start'})
 s.age=s.log[0].age=82;s.run.asked=18;s.ap=6;s.stats.fill(10);s.cred=100
 s.run.items=['EQ13','EQ14','EQ01'];s.run.slots={primary:id}
 enter(s,0)
 return s
}
test('Block permits one melee counter, including after reload',()=>{
 const s=build('EQ13')
 assert.throws(()=>act(s,'counter'))
 const b=save(act(s,'block'))
 assert.match(required(b),/Контрудар/)
 const a=save(act(b,'counter'))
 assert.ok(a.run.battle.st<b.run.battle.st)
 assert.throws(()=>act(a,'counter'))
 assert.throws(()=>act(a,'pierce'))
})
test('Switching changes technique and keeps secondary stats inactive',()=>{
 const s=build('EQ01');s.run.slots.secondary='EQ14'
 assert.ok(moves(s).some(m=>m.id==='suppress'))
 const a=save(act(s,'swap'))
 assert.equal(a.run.slots.primary,'EQ14')
 assert.ok(moves(a).some(m=>m.id==='pierce'))
 assert.throws(()=>act(a,'suppress'))
 a.run.battle.st=0;assert.throws(()=>act(a,'pierce'))
})
test('All physical previews obey armor, criticals, stamina and RNG purity',()=>{
 for(const [w,id] of [['EQ01','suppress'],['EQ14','pierce'],['EQ13','counter'],['EQ01','attack'],['EQ13','power']]){
  let hits=0
  for(let i=1;i<=128;i++){
   const s=build(w,i),b=s.run.battle;b.stats[2]=85;b.top=b.left=2500
   if(id==='counter')b.last='block'
   const copy=structuredClone(s),f=forecastStrike(s,id)
   moves(s);required(s)
   assert.deepEqual(s,copy)
   if(id==='pierce')assert.equal(f.armor,30)
   const n=act(s,id),d=b.left-n.run.battle.left
   if(!d)continue
   hits++
   assert.ok(d>=f.min&&d<=f.critical)
   if(!n.run.battle.history[0].includes('Крит'))assert.ok(d<=f.max)
  }
  assert.ok(hits>0)
 }
})
test('Incoming preview includes actual physical and digital mitigation',()=>{
 for(const digital of [false,true])for(const block of [false,true])for(let i=1;i<=64;i++){
  const s=build('EQ01',i),b=s.run.battle
  if(digital)b.i=3
  const f=incomingForecast(s,block)
  const n=act(s,block?'block':'attack'),damage=b.hp-n.run.battle.hp
  assert.ok(!damage||damage>=f.min&&damage<=f.max)
 }
})
test('Reserve fitting shows the post-switch comparison without editing character',()=>{
 const s=build('EQ13');s.run.battle=null
 const before=structuredClone(s)
 armoryClick('arm:open:EQ14:secondary',s,{popup:(name,html)=>{
  assert.match(html,/Бронебойный/);assert.match(html,/После переключения/)
  assert.ok(html.includes(profile(s).a+' → '));assert.doesNotMatch(html,/undefined|NaN/)
 }})
 assert.deepEqual(s,before)
})
