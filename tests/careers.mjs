import test from 'node:test'
import assert from 'node:assert/strict'
import {create,budget,clinicFee} from '../src/engine.ts'
import {blocked,dispatch} from '../src/campaign.ts'
import {jobScene} from '../src/careers.ts'
import {company,credit,suspension,toolsBonus,benefit} from '../src/employment.ts'
import {deals,rank} from '../src/city.ts'
import {encode,decode} from '../src/save.ts'
import {plan,gear} from '../src/chrome.ts'
import {start,step,editSlot} from '../src/routines.ts'
const save=s=>decode(encode(s,1))
function setup(i,n){
 const s=dispatch(create('corpo','Тест',47),{type:'start'})
 s.age=s.log[0].age=100;s.run.asked=18;s.ap=6;s.stats.fill(15);s.cash=1e6;s.run.rng=1000;s.city.shifts[i]=n
 return s
}
const work=(s,i)=>dispatch(s,{type:'city',id:'job'+i})
const choose=(s,i=0)=>dispatch(s,{type:'extra',id:'resolve:'+i})
const job=(s,i)=>deals(s).find(x=>x.key==='job'+i)
test('10 competitors, early promotion, professional contacts and no double reward',()=>{
 const scenes=new Set()
 for(let i=0;i<10;i++){
  const a=save(work(setup(i,1),i));assert(blocked(a));assert.throws(()=>work(a,i));assert.throws(()=>dispatch(a,{type:'turn'}))
  scenes.add(jobScene(a).text);a.run.rng=1
  const b=save(choose(a));assert.equal(rank(b,i),1);assert.equal(b.city.shifts[i],2);assert.equal(credit(b,i),3);assert(b.log[0].xp>0);assert.throws(()=>choose(b))
  const c=save(work(setup(i,3),i));scenes.add(jobScene(c).text);c.run.rng=1
  assert.equal(Object.keys(save(choose(c)).run.story).length,1)
  for(const variant of [0,1]){
   const d=setup(i,16);d.run.rng=2000
   const x=work(d,i);x.run.encounter={i,k:7,type:'field',variant}
   scenes.add(jobScene(save(x)).text)
  }
 }
 assert.equal(scenes.size,30)
})
test('strike, demotion, crisis dismissal lasts exactly two turns and routine does not bypass decision',()=>{
 let a=setup(0,7);a.run.counters.strikes0=1
 a=work(a,0);a.run.encounter={k:7,type:'field',i:0,variant:0};a.run.rng=1900
 a=save(choose(a));assert.equal(suspension(a,0),3);assert.equal(rank(a,0),1)
 a=setup(0,18);a=start(editSlot(a,0,['study'],4),0);a=work(a,0)
 for(let variant=0;variant<4;variant++){
  a.run.encounter={k:7,type:'crisis',i:0,variant};a.run.rng=1900
  assert(!step(a).next);assert.equal(jobScene(a).options.length,2)
  let b=save(choose(a));assert.equal(b.city.career,-1);assert.equal(b.city.shifts[0],19)
  assert.match(job(b,0).reason,/12 мес/);b.age++;assert.match(job(b,0).reason,/6 мес/);b.age++;assert.equal(job(b,0).reason,'')
 }
})
test('all employer switches and premium expiry',()=>{
 for(let i=0;i<10;i++){
  let s=work(setup(i,19),i),old=company(s,i)
  s.run.encounter={k:7,type:'offer',i,variant:0}
  const b=save(choose(s));assert.notEqual(company(b,i),old)
  for(let n=20;n<=24;n++){
   b.city.shifts[i]=s.city.shifts[i]=n
   assert(Math.abs(job(b,i).pay-job(s,i).pay*(n===24?1:1.1))<=1)
  }
 }
})
test('benefit window, actual clinic fee, chrome purchases, housing, gear, pension posted once',()=>{
 for(let i=0;i<10;i++){
  let s=work(setup(i,2),i);assert.equal(benefit(s),i)
  if([0,7].includes(i))assert.equal(budget(s).rent,0)
  if([1,4].includes(i)){s.hp=70;assert.equal(clinicFee(s),75);assert.equal(save(dispatch(s,{type:'clinic'})).cash,s.cash-75)}
  if([2,5,8,9].includes(i))assert.equal(toolsBonus(s,i===9?3:i===5?2:0),5)
  if([3,6].includes(i)){
   const id=Object.keys(gear).find(k=>!plan(s,k).reason)
   const fee=plan(s,id).g.price;assert(fee<gear[id].price)
   assert.equal(save(dispatch(s,{type:'buy',id})).cash,s.cash-fee)
  }
  s.age++;assert.equal(benefit(s),i);s.age++;assert.equal(benefit(s),-1)
 }
 const a=setup(1,30);a.age=99;assert.equal(budget(a).pension,0);a.age++
 const b=budget(a);assert.equal(b.pension,1200);assert.equal(save(dispatch(a,{type:'turn'})).cash,a.cash+b.pension-b.due)
})
test('Dogtown patrol, faction, shift lock and promotions',()=>{
 const s=setup(10,0)
 assert.throws(()=>work(s,10))
 s.city.place=6
 const a=save(work(s,10))
 assert.equal(a.city.rep[16],4);assert.equal(a.city.career,10)
 assert.throws(()=>work(a,3));assert.equal(job(s,10).name,'Щенок')
 for(const [n,name] of [[3,'Пёс'],[8,'Гончая'],[16,'Цербер']]){
  s.city.shifts[10]=n;assert.equal(job(s,10).name,name)
 }
 for(const n of [1,3,6,14]){
  s.city.shifts[10]=n
  const b=save(work(s,10));assert(jobScene(b).options.length>=2)
  save(choose(b))
 }
})
test('old city arrays retain previous faction reputation and career',()=>{
 const s=setup(8,4);s.city.shifts.pop();s.city.rep.pop();s.city.rep[8]=33
 const b=save(s);assert.equal(b.city.rep[8],33);assert.equal(b.city.rep[16],0)
 assert.equal(b.city.shifts[8],4);assert.equal(b.city.shifts[10],0)
})
