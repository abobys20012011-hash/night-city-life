import assert from 'node:assert/strict'
import test from 'node:test'
import {create,budget,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {ledger,news,deals,stats} from '../src/city.ts'
import {ledger as lp} from '../src/legacy.ts'
import {encode,decode} from '../src/save.ts'
import {progress} from '../src/goals.ts'
const adult=seed=>{
 const s=dispatch(create('corpo','Тест',seed),{type:'start'})
 s.age=s.log[0].age=120;s.ap=5;s.run.asked=18;s.stats.fill(12);s.cash=1e7
 return s
}
test('All 10 careers respect salary preview, XP cap, seniority and one shift per turn',()=>{
 for(let i=0;i<10;i++){
  const s=adult(7),key='job'+i,deal=()=>deals(s).find(a=>a.key===key)
  s.city.shifts[i]=16;const base=deal().pay
  s.city.shifts[i]=80;const peak=deal().pay
  assert(peak>base);s.city.shifts[i]=81;assert.equal(deal().pay,peak)
  const d=deal(),cmd={type:'city',id:key},b=dispatch(s,cmd)
  assert.equal(b.cash-s.cash,d.pay);assert.equal(b.log[0].xp,d.xp)
  assert.throws(()=>dispatch(b,cmd));assert.deepEqual(decode(encode(b,1)),b)
  s.stats[stats[i]]=s.talents.includes('T33')?25:20
  assert.equal(deal().xp,0)
 }
})
test('Four managed firms can hit CO06 with an audit in a normal half-year even with a car',()=>{
 for(let seed=10;seed<130;seed++){
  const a=adult(seed);a.city.biz.fill(3);a.city.staff.fill(1);a.city.car=true
  const before=ledger(a)
  if(!before.commission||before.lines.some(x=>x.disrupted))continue
  const audited=dispatch(a,{type:'city',id:'audit'})
  assert.equal(audited.ap,a.ap-2);assert.throws(()=>dispatch(audited,{type:'city',id:'audit'}))
  const l=ledger(audited);assert(l.profit>before.profit)
  if(news(a)===2||l.lines.some(x=>x.disrupted)||l.profit!==54500)continue
  assert.equal(l.upkeep,3700)
  const b=dispatch(audited,{type:'turn'})
  assert.equal(b.run.counters.passive,50900)
  assert.equal(b.cash,budget(audited).after)
  assert(progress(b,'CO06').every(Boolean));return
 }
 assert.fail('no suitable seed')
})
test('Previous archive rewards survive a new life and cannot be paid twice',()=>{
 let a=dispatch(adult(5),{type:'retire'})
 const r=a.legacy.archive[0]
 r.economy=12;r.shifts=r.careerTotal=80
 const old=lp(a.legacy)
 assert.equal(old.rows[0].parts['Карьера'],5000)
 const b=dispatch(create('nomad','Тест',6,a.legacy),{type:'start'})
 b.age=b.log[0].age=120;b.run.asked=18;b.city.shifts[0]=80
 const end=dispatch(b,{type:'retire'})
 const after=lp(decode(encode(end,2)).legacy)
 assert.equal(after.rows[0].lp,old.rows[0].lp)
 assert.equal(after.rows[1].parts['Карьера'],6240)
 assert.throws(()=>dispatch(end,{type:'retire'}))
})
