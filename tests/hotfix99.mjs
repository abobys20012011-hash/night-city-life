import test from 'node:test'
import assert from 'node:assert/strict'
import {create,need,overloadForecast,dangerPremium} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {deals,jobs,rank,stats} from '../src/city.ts'
import {actions} from '../src/content.ts'
import {talent,goals} from '../src/catalog.ts'
import {ledger,endings} from '../src/legacy.ts'
function ready(seed=47){
 const s=dispatch(create('street','QA',seed),{type:'start'})
 s.age=s.log[0].age=100;s.run.asked=18;s.ap=6;s.cash=1e6
 return s
}
test('first top rank via training pays once in every career',()=>{
 for(let i=0;i<jobs.length;i++){
  const s=ready(),j=stats[i]
  s.city.shifts[i]=16;s.city.place=6;s.city.career=i
  s.stats[j]=7;s.xp[j]=need(7)-1
  const id=Object.keys(actions).find(k=>actions[k][0]===j&&actions[k][1]>0)
  const a=dispatch(s,{type:'act',id})
  assert.equal(rank(a,i),3);assert.equal(a.cred,3)
  assert.ok(a.run.flags.includes('firstChief'))
  const b=dispatch(a,{type:'city',id:'job'+i})
  assert.equal(b.cred,3)
 }
})
test('seniority pays on shifts 17 through 80 inclusive',()=>{
 const s=ready(123);s.stats.fill(8);s.talents=[]
 const pay=n=>{s.city.shifts[0]=n-1;return deals(s).find(a=>a.key==='job0').pay}
 assert.equal(pay(17),11200+225)
 assert.equal(pay(80),11200+64*225)
 assert.equal(pay(81),pay(80))
})
test('medic can intervene before being injured, once per life',()=>{
 const s=ready(1);s.age=s.log[0].age=40;s.cred=100;s.talents=[];s.city.partner=4
 const p=s.city.contacts[4];p.crew=true;p.bond.fill(80)
 s.seed=s.rng=38761
 const gig={type:'gig',id:'night60'}
 const a=dispatch(s,gig)
 assert.equal(a.log[0].saved,'Рэй · полевая реанимация')
 assert.equal(a.city.partner,-1);assert.ok(a.run.flags.includes('fieldMedic'))
 s.run.flags.push('fieldMedic')
 assert.equal(dispatch(s,gig).end,'gig')
})
test('INT 20 through 25 qualifies, historical records retain original LP',()=>{
 for(const level of [19,20,21,25]){
  const s=ready();s.stats[3]=level;s.cred=50;s.talents=['T33','T1','T2']
  const a=dispatch(s,{type:'retire'})
  const result=()=>endings[ledger(a.legacy).rows[0].ending][0]
  assert.equal(result(),level>=20?'Призрак Сети':'Тихая жизнь')
  delete a.legacy.archive[0].intThreshold
  assert.equal(result(),level===20?'Призрак Сети':'Тихая жизнь')
 }
})
test('overload forecast follows talent modifiers and next turn cooldown',()=>{
 const s=ready();s.talents=['T36','T23']
 const f=overloadForecast(s)
 assert.equal(f.episode,32.5);assert.equal(f.conditional,4);assert.equal(f.perTurn,1.3)
 s.chrome.on=['CY35'];s.chrome.cooldown=1
 assert.equal(overloadForecast(s).perTurn,0);assert.equal(s.chrome.cooldown,1)
 s.chrome.cooldown=2;assert.equal(overloadForecast(s).conditional,4)
})
test('talent descriptions hide internal labels without stripping ending keys',()=>{
 assert.equal(dangerPremium,27)
 for(const [,desc] of talent)assert.doesNotMatch(desc,/END_|исходных 50/)
 for(const k of ['NO06','GE08'])assert.ok(goals[k][3].includes('END_'+k))
})
