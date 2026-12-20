import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {gate} from '../src/combat.ts'
import {bosses} from '../src/catalog.ts'
import {metrics} from '../src/chrome.ts'
import {encode,decode} from '../src/save.ts'
import {factions,owners} from '../src/city.ts'
const start=k=>dispatch(create('street','Тест',k),{type:'start'})
test('fixed birth roll, growing TECH, no loss vs 0.8.1',()=>{
 const bases=new Set()
 for(let k=1;k<=256;k++){
  const s=start(k),m=metrics(s)
  assert(m.base>=10&&m.base<=35)
  assert.deepEqual(metrics(decode(encode(s,1))),m)
  bases.add(m.base)
  s.stats[2]++
  assert.equal(metrics(s).tech,m.tech+5)
  assert(metrics(s).limit>=m.limit+5)
 }
 assert.equal(bases.size,26)
})
test('boss gates match cards and still enforce district and story',()=>{
 const s=start(47);s.age=36;s.run.net=1;s.run.flags=['tower','lab','mil']
 assert.equal(factions[owners[6]],'BARGHEST')
 for(const [i,n] of [3,6,10,12,15,18,23,25,28,0,35,0,50].entries()){
  if(!n)continue
  assert.equal(bosses[i].cred,n)
  assert.equal(bosses[i].req.split(' ')[1],String(n))
  s.city.place=i===4?7:i===5?0:6
  s.cred=n-1;assert(!gate(s,i))
  s.cred=n;assert(gate(s,i))
 }
 s.city.place=0;assert(!gate(s,7))
 s.run.flags=['raid'];s.cred=0;assert(gate(s,12));assert(!gate(s,0))
})
import {ledger,spent} from '../src/legacy.ts'
test('capacity can be purchased directly and refunded without changing current equipment',()=>{
 let s=start(47)
 const buy=s=>dispatch(s,{type:'upgrade',id:'cap'})
 assert.throws(()=>buy(s))
 for(let i=1;i<=12;i++){
  const t=dispatch(create('street','Тест',i,s.legacy),{type:'start'})
  t.age=t.log[0].age=120;t.run.asked=18;t.stats.fill(18);t.cred=100;t.cash=2e6
  s=dispatch(t,{type:'retire'})
 }
 const free=ledger(s.legacy).free
 assert.equal(spent({tech:1,cap:3}),7800)
 for(let i=1;i<=6;i++){
  s=decode(encode(buy(s),1))
  assert.equal(s.legacy.tree.cap,i)
  assert.equal(metrics(s).legacyCap,0)
  assert.equal(ledger(s.legacy).free,free-spent(s.legacy.tree))
 }
 assert.throws(()=>buy(s))
 const a=dispatch(create('street','Тест',211,s.legacy),{type:'start'})
 assert.equal(metrics(a).legacyCap,30)
 assert(metrics(a).limit>=metrics(start(211)).limit+30)
 const b=decode(encode(dispatch(a,{type:'upgrade',id:'reset'}),1))
 assert.equal(ledger(b.legacy).free,free)
 assert.deepEqual(metrics(b),metrics(a))
 assert.equal(metrics(create('street','Тест',212,b.legacy)).legacyCap,0)
})
