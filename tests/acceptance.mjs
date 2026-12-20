import assert from 'node:assert/strict'
import {create,offer,actionsPerTurn} from '../src/engine.ts'
import {dispatch,operations,blocked} from '../src/campaign.ts'
import {deck,has,cy,sets,set,risk,hasT} from '../src/rules.ts'
import {choose,updateGoal,progress,allowed,meet} from '../src/goals.ts'
import {goals,actors,equipment,bosses} from '../src/catalog.ts'
import {gear,metrics,plan} from '../src/chrome.ts'
import {enter,moves,profile,intent} from '../src/combat.ts'
import {encode,decode} from '../src/save.ts'
import {ledger,merge,settle,upgrade} from '../src/legacy.ts'
const saved=s=>decode(encode(s,1))
const step=(s,id)=>dispatch(s,typeof id==='string'?{type:'extra',id}:id)
function birth(path='street',seed=140){return step(create(path,'V',seed),{type:'start'})}
function adult(){
 const s=birth()
 s.age=s.log[0].age=82;s.ap=6;s.run.asked=18;s.cash=15000000;s.cred=150;s.stats.fill(20)
 return s
}
for(const path of ['street','nomad','corpo']){
 let s=birth(path)
 while(!s.run.choice)s=step(s,{type:'turn'})
 assert.equal(s.age,26);assert.equal(s.run.choices.length,11);assert.deepEqual(saved(s),s)
 s=step(s,'goal:GE04');assert.throws(()=>step(s,'goal:skip'))
 while(!s.run.choice)s=step(s,s.run.encounter?'resolve:2':{type:'turn'})
 assert.equal(s.age,36);s=step(saved(s),'goal:GE06');assert.equal(s.run.active,'GE06')
 assert(!s.run.choice);assert.throws(()=>step(s,'goal:GE04'))
}
for(const [i,ks] of sets.entries()){
 let s=adult();s.chrome.owned=ks.map(cy);s.chrome.on=[...s.chrome.owned]
 const before=metrics(s);assert(set(s,i))
 const id=cy(ks[0])
 s=step(s,{type:'remove',id});assert(!set(s,i))
 assert.deepEqual(plan(s,id).next,before)
}
const compressor=adult()
compressor.chrome.owned=compressor.chrome.on=[9,52,44,51,18].map(cy)
compressor.stats[2]=14
assert(metrics(compressor).used<=metrics(compressor).limit)
assert.match(plan(compressor,'CY09').reason,/вместимости/)
compressor.chrome.on=[cy(9)]
assert.equal(plan(compressor,'CY09').reason,'')
for(const path of ['street','nomad','corpo']){
 const s=birth(path);s.run.asked=18;s.age=s.log[0].age=41
 const a=step(s,{type:'turn'})
 assert(a.run.encounter)
 assert.equal(a.run.encounter.choices[2].p,100)
 assert.deepEqual(step(a,'resolve:0'),step(saved(a),'resolve:0'))
 assert.throws(()=>step(step(a,'resolve:0'),'resolve:0'))
}
for(const [n,k] of Object.keys(goals).entries()){
 let a=adult(),r=a.run,c=a.city
 r.active=k;r.net=6;a.legacy.keys=['B10','CO01','GE03','NO05']
 a.age=a.log[0].age=166;a.ap=3
 a.genes[1]=100
 r.counters={corporate:35,nomad:25,badlands:40,smuggling:35,research:30,anti:15,passive:60000,producers:4,kind0:10,kind1:10,kind2:30,survived:3,longshot:5,pursuit:3}
 r.flags='cycleDone concert episode maxTac exec lab relicX life eternal data leak escapeHunt free trial ai control defend chief unite market shipment shop design test ruin oldNet expedition net6 highRisk critical wanted tower'.split(' ')
 r.wins=['B05','B10','B11','B13'];r.legend=true
 r.tiers=[10,10,10,10,10,10];r.items=equipment.map(x=>x[0])
 a.chrome.owned=Object.keys(gear);a.chrome.on=[10,51,27,11,17].map(cy)
 if(k==='SK03'){a.chrome.on=[4,51,44,11,17].map(cy);a.chrome.loss=110;a.talents=['T0','T2','T4']}
 if(k==='SK03'){while(a.stats[2]>1&&metrics(a).used<.9*metrics(a).limit)a.stats[2]--;assert(metrics(a).used<=metrics(a).limit)}
 if(k==='NO05')a.chrome.on=[2,21,34,37,43].map(cy)
 if(k==='GE02')a.chrome.on=[]
 if(['CO05','GE06','NO04','SK07'].includes(k)){a.chrome.on=[10,44,16].map(cy);a.genes[0]=100;a.talents=['T25','T32','T36']}
 if(k==='SK07')a.end='escape'
 a.totals.wins=100;a.totals.earned=5e6
 c.home=2;c.shifts[0]=k==='NO04'?0:20;c.shifts[5]=22;c.rep[0]=c.rep[15]=95;c.rep[1]=c.rep[2]=c.rep[3]=-90
 c.biz=[3,3,3,3]
 c.contacts.forEach((p,i)=>{p.crew=i<2;p.bond.fill(90);r.story[i]={bond:100,visits:1,at:0}})
 if(k==='NO04'||k==='GE02')a.end='age'
 const ok=progress(a,k)
 assert(ok.every(Boolean),k+' '+ok)
 updateGoal(a);assert(r.flags.includes('done'+k),k)
 const row=ledger(settle({...a,end:a.end||'age'}).legacy).rows[0]
 assert.equal(row.parts['Амбиция'],goals[k][2]*100)
 const b=birth();b.run.active=k;updateGoal(b);assert(!b.run.flags.includes('done'+k))
}
for(let i=0;i<44;i++){
 const s=adult();s.run.story[i]={bond:75,visits:5,at:0}
 const n=step(s,'lesson:'+i);assert.equal(n.ap,4);assert.deepEqual(saved(n),n);assert.throws(()=>step(n,'lesson:'+i))
}
for(const branch of [0,1]){
 let s=adult()
 s.run.story[0]={bond:100,visits:6,at:0};s.run.story[1]={bond:80,visits:5,at:0}
 for(const id of ['cycle0','cycle1',branch?'safe2':'rush2',branch?'safe3':'rush3','cycle4']){
  let completed=false
  for(let i=0;i<15&&!completed;i++){
   s.ap=6;s=step(s,'op:'+id);completed=s.run.flags.includes(id)
  }
  assert(completed)
 }
 s=saved(s);assert.throws(()=>step(s,'op:cycle4'))
 assert.equal(s.run.flags.filter(k=>k.startsWith('cycleEnd')).length,1)
 if(!branch)assert.throws(()=>step(s,'contact:0'))
}
for(const id of ['attack','power','block','dodge','swap','kit','Q01','Q02','Q03','Q04','Q05','Q06','Q07','Q08','CY33','CY37','CY21','CY22','CY23','CY24','wire','CY01','CY02','CY03','CY04','CY05','CY50']){
 const a=adult()
 a.chrome.on=a.chrome.owned=(id==='Q08'?['CY10','CY51']:id==='wire'?['CY06','CY23']:id.startsWith('CY')?[id]:['CY10'])
 a.run.items=['EQ01','EQ02','EQ09'];a.run.slots={primary:'EQ01',secondary:'EQ02',gadget:'EQ09'};a.legacy.keys=['B04'];a.hp=55
 enter(a,12)
 const n=step(a,'fight:'+id)
 assert.deepEqual(n,saved(n))
 if(id.startsWith('CY')&&n.run.battle)assert.throws(()=>step(n,'fight:'+id))
}
for(const id of ['CY35','CY53','T34','none']){
 let hit=0
 for(let i=1;i<30;i++){
  let a=adult();a.run.rng=i*45678
  if(id.startsWith('CY'))a.chrome.on=a.chrome.owned=[id]
  if(id==='T34')a.talents=[id]
  a.hp=1;enter(a,12,true)
  const n=step(a,'fight:block')
  if(n.run.battle)continue
  hit++
  if(id!=='none'){assert(n.log[0].saved);assert.equal(n.end,'');assert.equal(n.hp,1)}
  else assert(n.log[0].prob)
  assert(!n.run.wins.length)
 }
 assert(hit)
}
const a=adult();enter(a,0)
assert(!moves(a).some(x=>x.id.startsWith('Q')))
a.run.battle.st=0
assert.throws(()=>step(a,'fight:power'));assert.throws(()=>step(a,'fight:Q01'))
const retreats=new Set()
for(let n=0;n<100;n++){a.run.rng=n*1234567;retreats.add(!!step(a,'fight:leave').run.battle)}
assert.equal(retreats.size,2)
for(const [end,factor] of Object.entries({age:1,operation:1.2,legend:1.5,retire:.8})){
 const a=adult();a.end=end
 const row=ledger(settle(a).legacy).rows[0]
 const sum=Object.entries(row.parts).filter(([k])=>!k.startsWith('Итог')).reduce((v,[k,n])=>v+n,0)
 assert.equal(row.lp,Math.round(sum*factor*(row.r.born?1.2:1)))
 a.talents=['T35']
 const b=settle(a)
 assert.equal(ledger(merge(b,b).legacy).total,Math.round(sum*factor*1.2))
}
console.log('PASS choices, sets, encounters, goals, contacts, story, moves, rescues, retreat and LP')
