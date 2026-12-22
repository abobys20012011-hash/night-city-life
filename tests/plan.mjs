import {create,ageRisk,offer,preview} from '../src/engine.ts'
import {dispatch,blocked,operations} from '../src/campaign.ts'
import {ledger,weights,settle,upgrade,merge} from '../src/legacy.ts'
import {talent,actors,goals,bosses,implant,quick,equipment,combos} from '../src/catalog.ts'
import {sets,cy,has,risk,saveLife} from '../src/rules.ts'
import {plan,metrics,validateChrome} from '../src/chrome.ts'
import {encode,decode} from '../src/save.ts'
import {moves,enter,gate,fight} from '../src/combat.ts'
import {progress} from '../src/goals.ts'
import assert from 'node:assert/strict'
const saved=a=>decode(encode(a,10))
const start=(seed=9)=>dispatch(create(['nomad','street','corpo'][seed%3],'V',seed),{type:'start'})
const adult=(seed=9)=>{
 const a=start(seed);a.run.asked=18;a.age=a.log[0].age=40;a.cred=120;a.cash=9e6;a.stats.fill(17);a.ap=6;return a
}
assert.deepEqual([talent,actors,Object.keys(goals),bosses,implant,quick,equipment,combos].map(v=>v.length),[85,44,29,20,100,8,115,12])
for(const g of implant)assert.equal(typeof g.desc,'string')
for(const list of sets){
 const a=adult();a.stats.fill(20);a.chrome.on=a.chrome.owned=list.map(cy);validateChrome(a);saved(a)
}
for(const g of implant){
 const a=adult();a.chrome.owned=[g.id];const b=plan(a,g.id);assert(!b.reason,g.id);a.chrome.on=b.on;saved(a)
}
for(const k of Object.keys(goals))assert.equal(progress(adult(),k).length,goals[k][1].split('; ').length,k)
let a=adult()
a.talents=['T34','T47','T23']
assert.equal(risk(a,40),10.4)
a.chrome.on=['CY35','CY53'];assert.deepEqual(Array.from({length:5},()=>saveLife(a)),['Second Heart','Phoenix Protocol','Phoenix Protocol','Death Defier',''])
a=adult();a.age=a.log[0].age=80
let end=dispatch(a,{type:'retire'});end=saved(end)
assert.equal(merge(end,end).legacy.archive.length,1)
assert.equal(settle(end).legacy.archive.length,1)
const plus=upgrade(end,'fate')
assert.deepEqual(upgrade(plus,'reset'),end)
assert.equal(saved(create('nomad','Test',5,plus.legacy)).perks.fate,1)
const counts={}
for(let i=0;i<20;i++){
 for(let j=0;j<+(process.env.N||5);j++){
  const a=adult(j+121)
  a.stats.fill([10,15,20][j%3]);a.run.items=['EQ04','EQ07','EQ08','EQ10'];a.run.slots={primary:'EQ04',armor:'EQ07',gadget:'EQ08',accessory:'EQ10'}
  a.city.place=i===4?7:i===5?0:6;a.city.heat=100;a.run.net=6
  a.run.flags=['tower','lab','mil'];a.chrome.on=a.chrome.owned=['CY10','CY11']
  if(i>=15)a.city.place=[0,1,5,2,6][i-15];if(i===19)a.run.wins.push("B19")
  if(i===11)a.stats[3]=18; if(i===14)a.legacy.archive=[{...end.legacy.archive[0],winsB:['B13']}]
  assert(gate(a,i),i+'gate')
  enter(a,i)
  assert.throws(()=>dispatch(a,{type:'turn'}))
  let state=a,turns=0
  while(state.run.battle&&turns++<100){
   if(j<2)state=saved(state)
   const opts=moves(state).filter(v=>!v.lock)
   const id=opts.find(v=>v.id==='refuse')||([11,13].includes(i)||j%4===3?opts.find(v=>v.id==='Q07')||opts.find(v=>v.id==='Q01'):opts.find(v=>v.id==='power'))||opts.find(v=>v.id==='attack')
   state=dispatch(state,{type:'extra',id:'fight:'+id.id})
   if(state.run.encounter)break
  }
  assert(!state.run.battle)
  if(j<2)saved(state)
  const stat=counts[i+1]??=[0,0]
  if(state.run.wins.includes(bosses[i].id))stat[0]++
  stat[1]+=turns
 }
}
console.log('wins/turns',counts)
let ages=0
for(let i=0;i<+(process.env.LIVES||10);i++){
 let s=start(i)
 assert.equal(new Set(s.talents).size,3)
 while(!s.end&&s.age<800){
  if(i<3)s=saved(s)
  let c=s.run.choice?{type:'extra',id:'goal:'+(s.run.asked?'keep':'GE04')}:s.run.encounter?{type:'extra',id:s.run.encounter.k>=6?'resolve:0':'resolve:2'}:{type:'turn'}
  if(c.type==='turn'&&s.ap>2&&s.age<90)c={type:'act',id:['sport','game','study','help','friends'][i%5]}
  s=dispatch(s,c)
 }
 assert(s.end);assert.equal(s.legacy.archive.length,1)
 ages+=s.age/2
 if(i%100===0)saved(s)
}
console.log('years',ages,'PASS')
