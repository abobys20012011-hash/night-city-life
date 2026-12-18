import test from 'node:test'
import assert from 'node:assert/strict'
import {create,dispatch} from '../src/engine.ts'
import {plan,gear} from '../src/chrome.ts'
import {encode,decode} from '../src/save.ts'
const s=dispatch(create('street','Тест',47),{type:'start'})
s.age=s.log[0].age=36;s.ap=6;s.cred=0;s.cash=5e6
test('zero cred: every retail implant can be purchased and saved, unique locks retained',()=>{
 for(const id of Object.keys(gear)){
  const p=plan(s,id)
  if(['CY10','CY50','CY51','CY52','CY53','CY54'].includes(id)){
   assert.ok(p.reason && !p.reason.includes('Cred'));continue
  }
  assert.equal(p.reason,'',id)
  assert.equal(plan({...s,cash:p.g.price-1},id).reason,'Не хватает денег')
  const t=dispatch({...s,cash:p.g.price},{type:'buy',id})
  assert.equal(t.cash,0);assert.equal(t.ap,s.ap)
  assert.deepEqual(decode(encode(t,1)),t)
 }
})
test('clinic discounts have exact boundaries, no stacking with Corpo, lab keeps its quest',()=>{
 for(const [id,n] of [['CY06',10],['CY58',15],['CY10',20]]){
  const a=structuredClone(s);a.legacy.keys.push('B12')
  const low=plan({...a,cred:n-1},id),high=plan({...a,cred:n},id)
  assert.equal(low.reason,'');assert.equal(high.g.price,Math.round(low.g.price*.95))
  if(n===10)assert.equal(plan({...a,path:'corpo',cred:n},id).g.price,high.g.price)
 }
})
test('old receipts and stacked discounts survive reload, forged prices rejected',()=>{
 const a=dispatch({...s,cred:90},{type:'buy',id:'CY58'})
 const fee=gear.CY58.price
 for(const v of [fee,fee*.95]){
  for(const x of [v,v*.9,v*.9*.9]){
   a.log[0].fee=Math.round(x)
   assert.deepEqual(decode(encode(a,2)),a)
   a.log[0].fee++
   assert.throws(()=>decode(encode(a,2)))
  }
 }
})
