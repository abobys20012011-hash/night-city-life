import test from 'node:test'
import assert from 'node:assert/strict'
import {create,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {encode,decode} from '../src/save.ts'
import {page,letters,reply,options} from '../src/diary.ts'
import {implant,equipment,links} from '../src/catalog.ts'
import {personality} from '../src/perks2.ts'
import {boost} from '../src/rules.ts'
function start(){
 const s=dispatch(create('street','V',45),{type:'start'})
 s.age=s.log[0].age=82;s.run.asked=18;s.ap=6;s.cred=100
 s.city.spouse=0;s.city.kids=[{parent:0,born:54,study:0}]
 return s
}
const reload=s=>decode(encode(s,1))
test('gear and links',()=>{
 assert.equal(new Set(implant.map(x=>x.id)).size,100)
 assert.equal(equipment.filter(x=>x[2].startsWith('weapon')).length,60)
 assert.equal(new Set(equipment.map(x=>x[0])).size,110)
 links.forEach((ids,j)=>{
 const s=start(),k=[2,3,0,2,1][j]
 s.chrome.on=ids.map(v=>'CY'+v)
 const v=boost(s,k,['fabrication'])
 s.chrome.on.pop()
 assert.equal(v-boost(s,k,['fabrication']),6)
 })
})
test('50 letters, every branch, single AP and durable history',()=>{
 assert.equal(letters.length,50)
 for(const a of [0,1])for(const b of [0,1]){
 let s=start()
 for(let t=0;t<50;t++){
  s.age+=1;s.ap=6
  if(t===0)s.city.kids[0].born=s.age-26
  const i=page(s)
  assert.ok(i>=0)
  const cmd={type:'extra',id:'mail:'+i+':'+a+':0'}
  const v=reload(dispatch(s,cmd))
  assert.equal(v.ap,5);assert.throws(()=>dispatch(v,cmd))
  v.age++
  s=reload(dispatch(v,{type:'extra',id:'mail:'+i+':'+b+':1'}))
  assert.equal(s.run.counters['mailDone'+i],1+2*a+b)
 }
 assert.equal(page(s),-1)
 assert.equal(personality(s).length,40)
 }
})
test('divorce, lost contact, study and no AP',()=>{
 const s=start()
 const i=page(s)
 assert.throws(()=>reply({...s,ap:0},i,0,0))
 reply(s,i,0,0)
 assert.equal(s.city.contacts[0].bond[1],18)
 s.city.spouse=-1;s.city.contacts[0].lost=true;s.age++
 assert.equal(options(s,i)[0].trust,0)
 reply(s,i,0,1)
})
