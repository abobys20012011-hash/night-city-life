import {settle} from '../src/legacy.ts'
import {freshRun,price} from '../src/rules.ts'
import {contracts} from '../src/gigs.ts'
import {initial} from '../src/city.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import {create,dispatch as raw,actionsPerTurn,maxAP,need,gain,preview} from '../src/engine.ts'
import {encode,decode} from '../src/save.ts'
import {paths} from '../src/content.ts'
const dispatch=(s,c)=>settle(raw(s,c))
const born=(p='street',n=42)=>create(p,'БОЕЦ',n)
const start=s=>dispatch(s,{type:'start'}),turn=s=>dispatch(s,{type:'turn'}),act=(s,id)=>dispatch(s,{type:'act',id})
const s=start(born())
for(const path in paths)test(path,()=>{
 const f=new Set()
 for(let i=0;i<1000;i++){
  const a=born(path,i*38761)
  assert.deepEqual(a,born(path,i*38761));assert.equal(a.path,path);assert.equal(a.ap,actionsPerTurn(a));assert.equal(a.age,16);assert.equal(new Set(a.talents).size,3);f.add(a.family)
 }
 assert.equal(f.size,5)
})
test('AP boundaries',()=>assert.deepEqual([8,12.5,13,16,18,40.5,41,56,71].map(n=>maxAP(n*2)),[3,3,4,5,6,6,5,4,3]))
test('atomic rejection',()=>{
 for(const id of ['work','rest','constructor','xxx'])assert.throws(()=>act(s,id))
 assert.throws(()=>turn(born()));assert.throws(()=>start(s));assert.throws(()=>born('unknown'))
 assert.deepEqual(s,start(born()))
})
test('spend, rollover, refresh',()=>{
 let a=s
 for(let i=0;i<3;i++)a=act(a,'study')
 assert.equal(a.ap,0);assert.throws(()=>act(a,'help'));assert.equal(turn(a).age,17);assert.equal(turn(a).ap,3);assert.equal(s.xp[3],0)
})
test('XP cap',()=>{let a=start(born());gain(a,3,110);assert.equal(a.stats[3],2);assert.equal(a.xp[3],10);assert.equal(need(2),314);gain(a,3,1e6);assert.equal(a.stats[3],20);assert.equal(a.xp[3],0)})
test('money, stress, work',()=>{let a=act(s,'help');assert.ok(a.cash>s.cash);assert.ok(a.stress>0);assert.equal(turn(a).stress,0);for(let i=0;i<10;i++)a=turn(a);assert.equal(a.ap,4);assert.ok(act(a,'work').cash>a.cash)})
test('save roundtrip and long run',()=>{let a=s;for(let i=0;i<220&&!a.end;i++){while(a.ap)a=act(a,'help');a=turn(a)}assert.equal(a.log.length,100);for(const v of [born(),a,s])assert.deepEqual(decode(encode(v,5)),v)})
test('bad saves',()=>{for(const raw of ['{','x'.repeat(100001),encode(s,1).replace('БОЕЦ','БОТ'),encode(s,2).replace('Version":8','Version":9'),...[{ap:44},{xp:[0]},{talents:[]},{cash:-1},{path:'bad'},{log:[]}].map(o=>encode({...s,...o},2))])assert.throws(()=>decode(raw))})

import {budget} from '../src/engine.ts'
import {readFileSync} from 'node:fs'
const adult={...s,age:36,ap:6,cash:0}
test('family covers 17.5 to 18, first bill at 18.5',()=>{
 const a=turn({...start(born('street',3)),age:35,cash:900})
 assert.equal(a.cash,900);assert.equal(budget(a).due,800)
 assert.equal(turn(a).cash,100);assert.equal(turn(turn(a)).cash,0)
})
test('two shifts cover expenses, no double income',()=>{
 for(const path in paths){
  const a=act(act({...start(born(path,3)),age:36,cash:0,ap:6},'work'),'work')
  const b=budget(a)
  assert.ok(b.income>=800);assert.equal(b.net,a.cash-800)
  const n=turn(a);assert.equal(n.cash,b.net);assert.equal(budget(n).income,0)
  assert.deepEqual(decode(encode(n,1)),n)
 }
})
test('shortfall after rest, no debt and stress cap',()=>{
 for(const [cash,ap,stress,expected] of [[0,6,40,12],[400,1,20,19],[0,0,97,100],[800,0,80,80]]){
  const a={...start(born('street',3)),age:36,cash,stress,ap},n=turn(a)
  assert.equal(n.cash,0);assert.equal(n.stress,expected)
  assert.equal(n.log[0].bill.gap,800-cash)
  assert.equal(n.stress,budget(a).stress)
 }
})
test('0.1.7 mid-turn import preserves actual pay and balance',()=>{
 const raw=readFileSync(new URL('legacy-017.json',import.meta.url),'utf8')
 const a=decode(raw);assert.equal(a.run.choice,18);assert.equal(a.run.choices.length,10);assert(!a.run.choices.includes("GE02"));assert.deepEqual(a,{...JSON.parse(raw).state,legacy:{tree:{},archive:[],keys:[]},perks:{},run:{...freshRun(),old:true,rng:a.run.rng,choice:18,choices:a.run.choices},city:initial(),chrome:blank(),cred:0,completed:[],hp:100,scar:false,end:'',totals:historyTotals(JSON.parse(raw).state.log)})
 assert.equal(budget(a).income,a.log[0].cash)
 assert.deepEqual(decode(encode(a,2)),a)
 const n=turn(a);assert.equal(n.cash,Math.max(0,a.cash-800))
 n.log[0].bill.paid++
 assert.throws(()=>decode(encode(n,3)))
})

import {offer} from '../src/engine.ts'
import {gigs} from '../src/gigs.ts'
import {stories} from '../web/ru.js'
const gig=(a,id)=>dispatch(a,{type:'gig',id})
test('all gigs, deterministic roll, rewards and cooldown',()=>{
 assert.equal(Object.keys(gigs).length,150)
 for(const id in gigs){
  assert.ok(stories[id]?.[1]||contracts[id])
  const results=new Set()
  for(let seed=0;seed<120;seed++){
   let a=start(born(({S:'street',N:'nomad'})[gigs[id].gate]||'corpo',seed));while(a.age<36)a=turn(a);a.cred=100;if(gigs[id].gate==='F')a.city.rep.fill(50)
   const g=offer(a,id),n=gig(a,id),e=n.log[0]
   results.add(e.won)
   assert.equal(n.ap,a.ap-g.ap);assert.equal(n.cash-a.cash,e.cash)
   assert.equal(n.cred,a.cred+(e.won?Math.floor(g.tier*(1+.2*a.talents.includes("T14")+.5*a.talents.includes("T35"))):0));assert.equal(budget(n).income,e.cash)
   assert.equal(e.xp,g.results[e.outcome].xp)
   assert.deepEqual(n,gig(decode(encode(a,1)),id))
   assert.throws(()=>gig(decode(encode(n,2)),id))
   if(!n.end&&n.hp>25)assert.equal(offer(turn(n),id).reason,e.won&&g.once?'done':'')
  }
  assert.equal(results.size,2)
 }
})
test('eligibility and level messages',()=>{
 assert.throws(()=>gig(s,'ring'));assert.throws(()=>gig(adult,'pier'))
 assert.throws(()=>gig({...adult,cred:10,ap:1},'pier'))
 assert.throws(()=>gig(adult,'constructor'))
 const a={...adult,xp:adult.stats.map(n=>need(n)-1)}
 assert.equal(gig(a,'ring').log[0].level,a.stats[0]+1)
 assert.equal(act(a,'study').log[0].level,a.stats[3]+1)
})
test('three tier II settlements and long history',()=>{
 let a={...adult,cred:10}
 for(let i=0;i<60;i++){
  for(const id of ['air','heron','grid'])if(a.ap>=2)a=gig(a,id)
  a=decode(encode(turn(a),3))
 }
 assert.equal(a.log.length,100)
})
test('all five results, prep cost, cap and cancellation-safe preview',()=>{
 const seen=new Set()
 for(let seed=0;seed<400;seed++){
  const a={...adult,seed}
  const g=offer(a,'ring',true)
  assert.equal(g.chance,Math.min(98,offer(a,'ring').chance+10))
  assert.equal(g.results.reduce((v,r)=>v+r.pct,0),100)
  const n=dispatch(a,{type:'gig',id:'ring',prep:true}),e=n.log[0]
  seen.add(e.outcome);assert.equal(n.ap,4)
  assert.ok(e.cash>=g.results[e.outcome].min&&e.cash<=g.results[e.outcome].max)
 }
 assert.equal(seen.size,5)
 assert.throws(()=>dispatch({...adult,ap:1},{type:'gig',id:'ring',prep:true}))
})
test('injury, recovery, clinic fee and permanent limit',()=>{
 let a={...adult,hp:20,scar:true,cash:900}
 assert.throws(()=>gig(a,'ring'));assert.equal(offer(a,'radio').deathRisk,0)
 assert.equal(act(a,'rest').hp,38);assert.equal(turn(a).hp,55)
 const n=dispatch(a,{type:'clinic'})
 assert.equal(n.hp,90);assert.equal(n.cash,550);assert.equal(n.ap,5)
 assert.equal(budget(n).net,-900);assert.equal(turn(n).log[0].bill.fees,350)
 assert.deepEqual(decode(encode(n,1)),n)
 assert.throws(()=>dispatch({...a,cash:1},{type:'clinic'}))
})
test('one death check for a catastrophe, none for peaceful gigs',()=>{
 const seen=new Set()
 for(let seed=0;seed<5000&&seen.size<3;seed++){
  const a={...start(born('nomad',seed)),age:36,ap:6}
  const n=gig(a,'ring')
  assert.equal(!!n.log[0].deathCheck,n.log[0].outcome===4)
  assert.equal(gig(a,'radio').hp,100)
  if(n.log[0].deathCheck){
   seen.add(n.end?'dead':n.scar?'scar':'alive')
   assert.deepEqual(decode(encode(n,1)),n)
   if(n.end){assert.throws(()=>turn(n));assert.equal(n.hp,0)}
  }
 }
 assert.equal(seen.size,3)
})
import {ageRisk,historyTotals} from '../src/engine.ts'
test('age risk, lifetime totals beyond 100 events, terminal state',()=>{
 for(const [age,risk] of [[8,0],[50,0],[55,.1],[80,4],[105,47.5],[120,60]])assert.equal(ageRisk({...s,age:age*2}),risk)
 let n=s,earned=0,spent=0
 while(!n.end&&n.age<400){
  n=act(n,'help');earned+=n.log[0].cash
  n=turn(n);spent+=n.log[0].bill.paid
 }
 assert.equal(n.end,'age');assert.equal(n.totals.earned,earned);assert.equal(n.totals.spent,spent)
 assert.equal(n.cash,s.cash+earned-spent)
 assert.throws(()=>act(n,'help'));assert.throws(()=>turn(n))
 assert.deepEqual(decode(encode(n,1)),n)
 assert.ok(historyTotals(n.log).partial)
})
import {blank,gear,metrics,plan,access} from '../src/chrome.ts'
const rich={...adult,cash:1000000,cred:80}
const cyber=(a,type,id)=>dispatch(a,{type,id})
test('100 items, separate install, no duplicate or free swap',()=>{
 assert.equal(Object.keys(gear).length,100)
 for(const id in gear){
  if(['CY10','CY50','CY51','CY52','CY53','CY54'].includes(id)){assert.throws(()=>cyber(rich,'buy',id));continue}
  const a=cyber(rich,'buy',id)
  assert.equal(a.cash,rich.cash-price(rich,gear[id]));assert.equal(a.chrome.on.length,0)
  assert.throws(()=>cyber(a,'buy',id))
  assert.deepEqual(decode(encode(a,2)),a)
  if(plan(a,id).blocked)assert.throws(()=>cyber(a,'install',id))
  else{
   const n=cyber(a,'install',id)
   assert.equal(n.ap,a.ap-1);assert.deepEqual(decode(encode(n,2)),n)
   if(!n.log[0].failed){
    assert.throws(()=>cyber(n,'install',id))
    assert.deepEqual(cyber(n,'remove',id).chrome.on,[])
   }
  }
 }
})
test('access, OS exclusivity and capacity validation',()=>{
 assert.throws(()=>cyber(s,'buy','CY01'));assert.throws(()=>cyber(adult,'buy','CY01'))
 assert.equal(access(adult,3),'');assert.ok(access({...adult,age:35},3));assert.equal(access({...adult,path:'corpo'},2),'')
 const a=cyber(cyber(rich,'buy','CY01'),'buy','CY07')
 a.chrome.on=['CY07']
 assert.deepEqual(plan(a,'CY01').on,['CY01'])
 a.chrome.on.push('CY01');assert.throws(()=>decode(encode(a,1)))
})
import {psyche,protectedByHeart} from '../src/chrome.ts'
test('six stages and reversible loss, recovery and irreversible choice',()=>{
 const a={...rich,chrome:blank()}
 const m=metrics(a)
 for(const [i,percent] of [100,70,50,30,10,0].entries()){
  a.chrome.loss=m.max-Math.floor(m.max*percent/100)
  assert.equal(psyche(a).stage,i)
  assert.equal(psyche(a).risk,[0,1,6,16,34,65][i])
 }
 assert.equal(dispatch(a,{type:'therapy'}).chrome.loss,m.max-25)
 assert.equal(act(a,'rest').chrome.loss,m.max-7)
 assert.ok(offer(a,'ring').chance>offer(rich,'ring').chance)
 let n=a
 for(let i=0;i<20&&!n.chrome.crisis;i++)n=turn(n)
 assert.ok(n.chrome.crisis);assert.throws(()=>turn(n))
 const emergency=decode(encode(n,4))
 const safe=dispatch(emergency,{type:'disconnect'})
 assert.equal(psyche(safe).stage,0)
 const locked=dispatch(emergency,{type:'override'})
 assert.equal(locked.chrome.locked,true);assert.throws(()=>dispatch(locked,{type:'therapy'}))
 assert.deepEqual(decode(encode(locked,5)),locked)
})
test('failed swap preserves old item and inventory; heart cools down',()=>{
 let attempts=0,blocked=0
 for(let seed=0;seed<8000&&!blocked;seed++){
  const a={...start(born('nomad',seed)),age:36,ap:6,cred:80,cash:100000}
  a.stats[2]=10;a.chrome.owned=['CY01','CY04','CY35'];a.chrome.on=['CY01','CY35']
  const n=cyber(a,'install','CY04')
  if(n.log[0].failed){
   attempts++;assert.deepEqual(n.chrome.on,a.chrome.on);assert.deepEqual(n.chrome.owned,a.chrome.owned)
   if(n.log[0].saved){
    blocked++;assert.equal(n.end,'');assert.equal(n.chrome.cooldown,6)
    let x=decode(encode(n,1))
    for(let j=0;j<6;j++){assert.ok(!protectedByHeart(x));x=turn(x)}
    assert.ok(protectedByHeart(x))
   }
  }
 }
 assert.ok(attempts&&blocked)
})
import {chanceTone} from '../web/chance.js'
test('chance colors and stress pace without modifiers',()=>{
 assert.deepEqual([0,49,50,74,75,100].map(chanceTone),['low','low','medium','medium','high','high'])
 const a={...adult,cash:2000,talents:[],stress:50}
 assert.deepEqual(['study','sport','help','game','work','rest'].map(k=>preview(a,k).stress),[4,3,2,2,6,-12])
 assert.equal(budget({...a,ap:1}).rest,7)
 assert.deepEqual(offer(a,'ring').results.map(r=>r.stress),[2,5,7,8,12])
 assert.equal(act(a,'rest').stress,38)
 assert.equal(act({...a,stress:5},'rest').stress,0)
})
test('Frugal reduces needs only, from 300 to 270',()=>assert.equal(budget({...start(born('street',42)),age:36}).due,770))
