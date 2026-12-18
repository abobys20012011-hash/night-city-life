import {create,dispatch,offer} from '../src/engine.ts'
import assert from 'node:assert/strict'
const sample=Number(process.argv[2]||500)
for(const route of ['work','ring','reserved','prepared']){
 const ages=[],cash=[],outcomes=[0,0,0,0,0]
 let deaths=0,checks=0
 for(let seed=0;seed<sample;seed++){
  let s=dispatch(create(['nomad','street','corpo'][seed%3],'Тест',seed*38761),{type:'start'})
  const start=s.cash
  while(!s.end&&s.age<400){
   if(s.age===50)cash.push(s.cash)
   if(s.age>=32&&route!=='work'&&!offer(s,'ring',route==='prepared').reason){
    s=dispatch(s,{type:'gig',id:'ring',prep:route==='prepared'})
    if(route==='reserved')s.ap-- // simulation control, equalize remaining rest AP without preparation
    outcomes[s.log[0].outcome]++;checks+=Number(!!s.log[0].deathCheck)
    if(s.end)break
   }
   if(s.age>=26)for(let i=0;i<2&&s.ap;i++)s=dispatch(s,{type:'act',id:'work'})
   s=dispatch(s,{type:'turn'})
  }
  assert.ok(s.end);assert.equal(s.cash,start+s.totals.earned-s.totals.spent)
  deaths+=Number(s.end==='gig');ages.push(s.age/2)
 }
 const median=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)]
 console.log({route,sample,deaths,checks,medianAge:median(ages),medianCashAt25:median(cash),outcomes})
}
