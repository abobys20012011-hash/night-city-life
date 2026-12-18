import assert from 'node:assert/strict'
import test from 'node:test'
import {create,budget,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {ledger,news,deals} from '../src/city.ts'
import {decode,encode} from '../src/save.ts'
import {cityView} from '../dist/city-ui.js'
function fixture(seed=47){
 const s=dispatch(create('street','Тест',seed),{type:'start'})
 s.age=s.log[0].age=120;s.run.asked=18;s.cash=2e6;s.ap=6;s.stats.fill(16);s.cred=90
 return s
}
const run=(s,id)=>dispatch(s,{type:'city',id})
test('one manager is free, festival, holding, and review only affect that turn',()=>{
 const a=fixture();a.city.biz.fill(3)
 a.city.staff[0]=1;assert.equal(ledger(a).commission,0)
 a.city.staff.fill(1);assert.equal(ledger(a).commission,33)
 a.run.flags.push('estate3');assert.equal(ledger(a).commission,15)
 const b=run(a,'audit')
 assert.equal(ledger(a).commission,15);assert.equal(ledger(b).commission,0)
 assert.deepEqual(b,decode(encode(b,1)))
 const c=dispatch(b,{type:'turn'})
 assert.equal(c.cash,budget(b).after);assert.equal(ledger(c).commission,news(c)===4?0:15)
 for(let age=40;age<120;age++){a.age=age;if(news(a)===4){assert.equal(ledger(a).commission,0);assert.throws(()=>run(a,'audit'));return}}
 assert.fail('festival')
})
test('credit preview matches actual credit and successful gig saves round trip',()=>{
 let wins=0
 for(let i=1;i<=50;i++){
  const a=fixture(i);a.run.credit=95
  const g=offer(a,'night51'),b=dispatch(a,{type:'gig',id:'night51'})
  if(b.log[0].won){assert.equal(b.cred-a.cred,g.credGain);wins++}
  assert.deepEqual(b,decode(encode(b,1)))
 }
 assert(wins>10)
})
test('injured and absent contacts cannot interact until available',()=>{
 const a=fixture(),p=a.city.contacts[0];p.crew=true
 for(const field of ['busy','injured']){
  p[field]=a.age+Number(field==='injured')
  for(const id of ['talk0','gift0','solo0'])assert.throws(()=>run(a,id))
  p[field]=0
 }
 assert(!deals(a).find(d=>d.key==='talk0').reason)
})
test('housing benefit and rent in assets agree with wallet',()=>{
 const a=fixture();a.city.career=0;a.city.shiftAt=a.age;a.city.shifts[0]=4
 assert.equal(budget(a).rent,0);assert.match(cityView(a,'assets'),/Служебное жильё/)
 a.city.shiftAt-=2;assert.equal(budget(a).rent,500);assert.match(cityView(a,'assets'),/Аренда · 500/)
})
