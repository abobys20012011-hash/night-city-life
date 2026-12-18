import assert from 'node:assert/strict'
import test from 'node:test'
import {create,actionsPerTurn,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {moves,enter} from '../src/combat.ts'
import {deals} from '../src/city.ts'
import {company} from '../src/employment.ts'
import {jobScene} from '../src/careers.ts'
import {ledger} from '../src/legacy.ts'
import {progress} from '../src/goals.ts'
import {plan,validateChrome} from '../src/chrome.ts'
import {cy,injureChance} from '../src/rules.ts'
import {encode,decode} from '../src/save.ts'
function fresh(seed=47){
 const s=dispatch(create('street','Тест',seed),{type:'start'})
 s.stats.fill(20);s.age=s.log[0].age=80;s.ap=6;s.cred=91;s.cash=1e6;s.run.asked=18
 return s
}
const extra=(s,id)=>dispatch(s,{type:'extra',id})
const save=s=>decode(encode(s,1))
const wear=(s,...ids)=>{s.chrome.on=ids.map(cy);s.chrome.owned=[...s.chrome.on];validateChrome(s);return s}
test('Newton works on all 12 modules alone or with Axolotl',()=>{
 for(const i of [1,2,3,4,5,50,37,33,21,22,23,24]){
  const time=(...items)=>{
   const s=wear(fresh(),i,...items);enter(s,0)
   return Number(moves(s).find(o=>o.id===cy(i)).desc.split(' ')[1])
  }
  assert.equal(time(14),time()-1);assert.equal(time(14,15),Math.max(1,time(15)-1))
 }
})
test('Pain Editor reduces actual injuries without changing their probability',()=>{
 let found=false
 for(let seed=0;seed<400;seed++){
  const s=fresh(seed);s.stats.fill(5)
  const t=wear(structuredClone(s),38)
  assert.equal(injureChance(s,true),injureChance(t,true))
  const cmd={type:'gig',id:'night60'},a=dispatch(s,cmd),b=dispatch(t,cmd)
  if(a.log[0].outcome===4&&!a.end&&a.hp===5){
   assert.equal(b.hp,29);assert.equal(offer(t,cmd.id).severe,71);save(b);found=true;break
  }
 }
 assert(found)
})
test('CO02 price at zero and high Cred, purchase and save',()=>{
 const s=fresh();s.city.rep[0]=50;s.legacy.keys.push('CO02')
 for(const id of ['CY04','CY16'])for(const cred of [0,25]){
  s.cred=cred
  const expected=Math.round((id==='CY04'?650000:700000)*.9*(s.talents.includes('T12')?.9:1))
  assert.equal(plan(s,id).g.price,expected)
  assert.equal(save(dispatch(s,{type:'buy',id})).cash,s.cash-expected)
 }
})
test('deck rental only affects tier III+ with payouts, no entry fee',()=>{
 const outcomes=new Set()
 for(let seed=0;seed<150;seed++){
  const a=fresh(seed);a.stats.fill(10);a.cash=0
  const b=wear(structuredClone(a),55)
  for(const id of ['night32','night42','night52','night62']){
   const g=offer(a,id),own=offer(b,id)
   assert(g.rental&&!own.rental);assert(Math.abs(g.min-own.min*.85)<=1)
   const t=save(dispatch(a,{type:'gig',id})),e=t.log[0]
   outcomes.add(e.outcome);assert.equal(t.cash,e.cash)
   if(e.outcome>=3)assert.equal(t.cash,0)
  }
  assert(!offer(a,'grid').rental&&!offer(a,'night61').rental)
 }
 assert.equal(outcomes.size,5)
})
test('badges persist after spending, removal, reload and retirement without inflating capital',()=>{
 const s=wear(fresh(),11,17,36,41,46);s.cash=100000
 const a=save(dispatch(s,{type:'buy',id:'CY01'}))
 const b=save(dispatch(a,{type:'remove',id:'CY17'}))
 const t=save(dispatch(b,{type:'retire'}))
 const l=ledger(t.legacy),r=t.legacy.archive[0]
 assert(l.won.has(8)&&l.won.has(9));assert.equal(r.cash,b.cash);assert(r.cash<100000);assert.equal(r.gear.length,4)
 assert(!s.run.flags.includes('woreFive'))
})
test('career, corporate and clan lessons, and social bonuses',()=>{
 const s=fresh();s.stats.fill(10);s.talents=[];s.city.shifts[0]=6;s.run.rng=0
 s.run.encounter={k:7,type:'offer',i:0,variant:0}
 const a=structuredClone(s);a.talents=['T52','T11','T55','T7']
 assert.equal(jobScene(a).options[2].chance,jobScene(s).options[2].chance+5)
 assert.equal(extra(a,'resolve:1').city.rep[0]-a.city.rep[0],12)
 assert(extra(a,'resolve:2').log[0].xp>extra(s,'resolve:2').log[0].xp)
 a.run.encounter=null
 for(const [i,k] of [[15,15],[16,0]]){
  a.run.story[i]={bond:80,at:54,visits:5}
  const t=extra(a,'lesson:'+i)
  assert.equal(t.city.rep[k]-a.city.rep[k],10);assert.equal(t.run.story[i].bond,91)
 }
})
test('loyalty raise applies only in non-hazardous careers',()=>{
 for(let i=0;i<10;i++){
  const s=fresh(),job=()=>deals(s).find(d=>d.key==='job'+i).pay
  const before=job();s.city.rep[company(s,i)]=50
  assert(Math.abs(job()-before*([2,8].includes(i)?1:1.1))<=1)
 }
})
test('age savings over 20 turns and SK02 requires actual meetings',()=>{
 for(const [n,extra] of [[31,8],[60,4]]){
  const s=fresh();s.talents=['T'+n];let sum=0
  for(s.age=82;s.age<102;s.age++)sum+=actionsPerTurn(s)-5
  assert.equal(sum,extra)
 }
 const s=fresh()
 for(let i=0;i<9;i++)s.run.story[i]={bond:15,visits:1,at:35}
 s.run.story[22]={dead:true};assert(!progress(s,'SK02')[1])
 s.run.story[22].visits=1;assert(progress(s,'SK02')[1])
})
