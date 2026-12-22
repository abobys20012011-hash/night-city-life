import {test} from 'node:test'
import assert from 'node:assert/strict'
import {create,preview,stressPenalty,offer} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {advanceCity,deals,grace,ledger as company} from '../src/city.ts'
import {gigs} from '../src/gigs.ts'
import {gear,plan} from '../src/chrome.ts'
import {encode,decode} from '../src/save.ts'
import {ledger} from '../src/legacy.ts'
import {lesson,progress,wealth} from '../src/goals.ts'
import {cityView} from '../dist/city-ui.js'
const roundtrip=s=>decode(encode(s,1))
function setup(seed=42,path){
 const s=dispatch(create(path||['nomad','street','corpo'][seed%3],'V',seed),{type:'start'})
 s.age=s.log[0].age=82;s.run.asked=18;s.cash=5000000;s.stats.fill(12);s.ap=6;s.cred=100
 return s
}
test('Training catch-up is capped, excludes work and matches the applied XP',()=>{
 const s=setup();s.stats[2]=3;s.stats[4]=3
 assert.equal(preview(s,'help').catchup,25)
 assert.equal(preview(s,'work').catchup,0)
 const a=roundtrip(dispatch(s,{type:'act',id:'help'}))
 assert.equal(a.xp[2],preview(s,'help').xp)
 s.stats[2]=8;assert.equal(preview(s,'help').catchup,0)
 s.age=35;s.stats[2]=1;assert.equal(preview(s,'help').catchup,0)
})
test('Stress penalties rise above 80, ease with focus and never increase success',()=>{
 const s=setup()
 let last=100
 for(const [stress,penalty] of [[79,0],[80,5],[84,5],[85,7],[90,9],[95,11],[100,13]]){
  s.stress=stress
  const g=offer(s,'night50')
  assert.equal(g.strain,penalty);assert.ok(g.chance<=last);last=g.chance
  assert.equal(stressPenalty({...s,perks:{focus:2}}),Math.max(0,penalty-4))
 }
})
test('All 150 gigs with and without preparation validate receipts, XP, odds and payouts',()=>{
 assert.equal(Object.keys(gigs).length,150)
 for(const id of Object.keys(gigs))for(const prep of [false,true])for(const seed of [11,72,93,191,621]){
  const s=setup(seed,({S:'street',N:'nomad',C:'corpo'})[gigs[id].gate]);if(gigs[id].gate==='F')s.city.rep.fill(50);s.stress=seed%101
  const g=offer(s,id,prep);assert.equal(g.reason,'')
  assert.equal(g.results.reduce((n,r)=>n+r.pct,0),100)
  assert.ok(g.results.every(r=>r.pct>=0&&r.min<=r.max))
  const t=roundtrip(dispatch(s,{type:'gig',id,prep})),e=t.log[0],v=g.results[e.outcome]
  assert.equal(v.xp,e.xp)
  assert.ok(e.cash-(e.extraPay||0)>=v.min&&e.cash-(e.extraPay||0)<=v.max)
 }
})
test('All 11 jobs quote the exact premium and all 44 lessons scale with skill',()=>{
 const s=setup();s.city.place=6
 for(let i=0;i<11;i++){
  const pay=()=>deals(s).find(d=>d.key==='job'+i).pay
  s.city.shifts[i]=30;const base=pay()
  s.run.counters['premium'+i]=31
  assert.equal(pay(),Math.round(base*1.1))
  assert.equal(roundtrip(dispatch(s,{type:'city',id:'job'+i})).cash-s.cash,pay())
 }
 for(let i=0;i<44;i++){
  s.stats.fill(4);const low=lesson(s,i)
  s.stats.fill(17);const high=lesson(s,i)
  assert.equal(low.difficulty,4);assert.ok(low.cost<high.cost&&high.difficulty===18)
 }
})
test('Company capital tracks upgrade spending and a managed holding can earn CO06',()=>{
 const s=setup()
 for(let i=0;i<4;i++)for(let level=0;level<3;level++){
  const capital=wealth(s),d=deals(s).find(v=>v.key==='biz'+i)
  s.cash-=d.fee;d.apply(s.city)
  assert.equal(wealth(s),capital)
 }
 s.cash=8000000;s.city.staff.fill(1);s.run.counters.passive=50000;s.run.counters.producers=4
 assert.ok(progress(s,'CO06').every(Boolean))
 assert.ok(company(s).commission<=42)
 assert.match(cityView(s,'assets'),/75%/)
})
test('A spouse and crew retain bonds for 12 turns, friends for eight',()=>{
 const s=setup(),c=s.city
 c.spouse=0;c.contacts[1].crew=true
 for(const p of c.contacts){p.last=s.age-8;p.bond.fill(60)}
 advanceCity(s)
 assert.deepEqual(c.contacts.slice(0,3).map(p=>p.bond[0]),[60,60,58])
 s.age+=4;advanceCity(s);assert.equal(c.contacts[0].bond[0],58)
 assert.equal(grace(c,c.contacts[1]),12)
})
test('Repriced chrome keeps discounted historical receipts, rejects other amounts',()=>{
 const changes=Object.values(gear).filter(g=>g.price!==g.previousPrice)
 assert.equal(changes.length,35)
 for(const g of changes){
  const s=setup();s.legacy.keys.push('B11','B12','B08')
  const a=dispatch(s,{type:'buy',id:g.id})
  assert.equal(s.cash-a.cash,plan(s,g.id).g.price)
  roundtrip(a)
  a.log[0].fee=g.previousPrice;roundtrip(a)
  a.log[0].fee++;assert.throws(()=>roundtrip(a))
 }
})
test('Legacy bonuses are applied to new records only and reload without duplication',()=>{
 const s=setup();s.run.tiers.fill(1)
 const ended=dispatch(s,{type:'retire'}),p=ended.legacy
 const n=ledger(p).total
 assert.equal(ledger(p).rows[0].parts['Разные уровни гигов'],800)
 assert.equal(ledger(roundtrip(ended).legacy).total,n)
 delete p.archive[0].balance99
 assert.ok(ledger(roundtrip(ended).legacy).total<n)
})
import {xpRate,stressCost} from '../src/rules.ts'
import {talent} from '../src/catalog.ts'
test('Talent text and actual XP / stress values agree',()=>{
 const s=setup()
 for(const [i,n] of [[0,8],[26,40],[33,50],[41,-12]]){
  s.talents=['T'+i]
  assert.equal(xpRate(s,2),n)
  assert.ok(talent[i][1].includes(Math.abs(n)+'%'))
 }
 for(const [i,n] of [[38,80],[43,120]]){
  s.talents=['T'+i]
  assert.equal(stressCost(s,100),n)
  assert.ok(talent[i][1].includes('20%'))
 }
})
