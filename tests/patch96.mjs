import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch,finalPlan} from '../src/campaign.ts'
import {enter,moves,pattern,intent,incomingForecast} from '../src/combat.ts'
import {ledger,finalReward} from '../src/legacy.ts'
import {encode,decode} from '../src/save.ts'
import {required,confirmation,page} from '../dist/expansion.js'
const save=s=>decode(encode(s,1))
const act=(s,id)=>dispatch(s,{type:'extra',id})
function adult(seed=47){
 const s=dispatch(create('street','V',seed),{type:'start'})
 s.age=s.log[0].age=84;s.run.asked=18;s.ap=6;s.cred=100;s.stats.fill(18)
 s.run.flags.push('raid','data','hunt','lab','mil','tower')
 s.chrome.owned=['CY10'];s.chrome.on=['CY10'];s.run.net=6
 return s
}
test('Every boss has a forecast, valid response, phase escalation and stable reload',()=>{
 const names=new Set()
 for(let i=0;i<20;i++){
  const s=adult()
  enter(s,0)
  const b=s.run.battle;b.i=i;b.left=b.top=3000
  const p=pattern(i)
  names.add(p.name);assert.equal(intent(s).special.wait,p.period-1)
  b.round=p.period;b.last='attack'
  const snapshot=structuredClone(s)
  assert.ok(required(s).includes(p.name))
  const answer=moves(s).find(v=>v.responds&&!v.lock)
  assert.ok(answer,i+' has no answer')
  assert.equal(intent(s).special.wait,0)
  assert.deepEqual(s,snapshot)
  const result=act(save(s),'fight:'+answer.id)
  assert.match(result.run.battle.history[0],/сорвано/)
  assert.equal(intent(result).special.wait,p.period-1)
  b.left=500;assert.ok(intent(s).special.bonus>p.bonus)
 }
 assert.equal(names.size,20)
})
test('Block retaliation, damage ranges and no free resource drain on counter',()=>{
 for(let seed=1;seed<=64;seed++){
  const s=adult(seed);enter(s,0)
  const b=s.run.battle;b.round=3;b.i=9;b.top=b.left=3000;b.st=50
  const forecast=incomingForecast(s,true),next=act(s,'fight:block').run.battle
  assert.equal(next.st,80);assert.equal(b.left-next.left,forecast.retaliation)
  const loss=b.hp-next.hp
  assert.ok(!loss||loss>=forecast.min&&loss<=forecast.max)
 }
})
test('Prepared final paths cost 2 AP, match displayed odds and cannot be replayed after success',()=>{
 for(let i=0;i<3;i++){
  const s=adult()
  const fast=finalPlan(s,i),prep=finalPlan(s,i,true)
  assert.ok(prep.fatal<=fast.fatal)
  const ui=confirmation(s,'final:'+i)
  for(const plan of [fast,prep]){
   assert.ok(ui.includes(plan.title));assert.ok(ui.includes(plan.chance+'%'))
  }
  assert.ok(page(s,'ops').includes('55 LP'))
  assert.throws(()=>act({...s,ap:1},'final:'+i+':prep'))
  for(const suffix of ['',':prep']){
   let n
   for(let seed=1;seed<64;seed++){
    n=save(act(adult(seed),'final:'+i+suffix))
    if(n.run.legend)break
   }
   assert.ok(n.run.legend);assert.equal(n.ap,s.ap-(suffix?2:1))
   assert.throws(()=>act(n,'final:'+i))
  }
 }
 assert.throws(()=>act(adult(),'final:3:prep'))
 assert.throws(()=>act(adult(),'final:0:fake'))
})
test('Endgame LP is unique per operation, independent of multipliers, historical awards frozen',()=>{
 const s=adult(),list=['final1','final2','final3','final4']
 for(let i=0;i<=4;i++)assert.equal(finalReward(list.slice(0,i)),[0,8,20,36,55][i])
 assert.equal(finalReward([...list,'final1','final5']),55)
 s.run.flags.push(...list);s.run.legend=true
 const n=save(act(s,'legend')),p=n.legacy
 const v=ledger(p).total
 delete p.archive[0].finalRewards
 assert.equal(v-ledger(save(n).legacy).total,5500)
})
