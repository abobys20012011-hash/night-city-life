import test from 'node:test'
import assert from 'node:assert/strict'
import {create,offer} from '../src/engine.ts'
import {dispatch,slotFor,resale} from '../src/campaign.ts'
import {equipment} from '../src/catalog.ts'
import {profile,enter} from '../src/combat.ts'
import {encode,decode} from '../src/save.ts'
import {armoryClick,arsenal,resetArmory} from '../dist/armory.js'
function adult(){
 const s=dispatch(create('street','Тест',47),{type:'start'})
 s.age=s.log[0].age=80;s.run.asked=18;s.ap=6;s.cred=90;s.cash=1e6
 return s
}
const act=(s,id)=>dispatch(s,{type:'extra',id})
const save=s=>assert.deepEqual(decode(encode(s,1)),s)
test('every equipment card, purchase, try-on, remove, sale and boss restrictions',()=>{
 resetArmory()
 for(const [id,name,,,price] of equipment){
  let s=adult(),slot=slotFor(id)==='weapon'?'primary':slotFor(id)
  const before=structuredClone(s)
  armoryClick('arm:open:'+id,s,{popup:(title,html)=>{assert.equal(title,name);assert(!/NaN|undefined/.test(html));if(id==='EQ05')assert.match(html,/Sandayu Oda/)}})
  assert.deepEqual(s,before)
  if(+price){
   assert(arsenal(s).includes('arm:open:'+id))
   assert.throws(()=>act({...s,cash:+price-1},'shop:'+id))
   assert.throws(()=>act({...s,age:31},'shop:'+id))
   assert.throws(()=>act(s,'shop:'+id+':bogus'))
   s=act(s,'shop:'+id+':'+slot)
   assert.equal(s.cash,1e6-price)
   assert.throws(()=>act(s,'shop:'+id))
  }else{
   assert.throws(()=>act(s,'shop:'+id))
   s.run.items.push(id);s=act(s,'equip:'+id+':'+slot)
  }
  assert.equal(s.run.slots[slot],id);save(s)
  assert.throws(()=>act(s,'sell:'+id))
  const b=structuredClone(s);enter(b,0);save(b)
  assert.throws(()=>act(b,'equip:'+id+':'+slot))
  const battle=act(b,'fight:attack');save(battle)
  s=act(s,'equip:'+id+':'+slot);save(s)
  assert.deepEqual(profile(s),profile(before))
  if(+price){
   const sold=act(s,'sell:'+id);save(sold)
   assert.equal(sold.cash,s.cash+resale(id));assert(!sold.run.items.includes(id));assert.throws(()=>act(sold,'sell:'+id))
  }else assert.throws(()=>act(s,'sell:'+id))
 }
})
test('full wardrobe, gig chance and reserve swap',()=>{
 let s=adult();s.stats.fill(8)
 const base=offer(s,'night31').chance
 for(const [id,k] of Object.entries({EQ13:'primary',EQ21:'secondary',EQ23:'armor',EQ27:'head',EQ34:'face',EQ36:'legs',EQ41:'feet',EQ44:'gadget',EQ46:'accessory'}))s=act(s,'shop:'+id+':'+k)
 save(s);assert.equal(offer(s,'night31').chance,base+6)
 assert.equal(profile(s).kit.power,12)
 enter(s,0);s=act(s,'fight:swap');assert.equal(profile(s).kit.power,49);save(s)
})
