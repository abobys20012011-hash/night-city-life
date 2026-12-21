import {settle} from '../src/legacy.ts'
import {create,dispatch} from '../src/engine.ts'
import {metrics,psyche,gear,plan} from '../src/chrome.ts'
import {encode,decode} from '../src/save.ts'
import assert from 'node:assert/strict'
for(const load of [0,4,12]){
 let episodes=0,crises=0,failures=0,operations=0
 for(let i=0;i<1000;i++){
  let a=dispatch(create(['street','nomad','corpo'][i%3],'Тест',i*38761),{type:'start'})
  a.age=a.log[0].age=36;a.ap=6;a.stats[2]=i%2?20:5;a.cash=1e6;a.cred=80
  const start=a.cash
  for(const id of ['CY55','CY11','CY17','CY32','CY21','CY25','CY27','CY36','CY41','CY46','CY12','CY33'].slice(0,load)){
   if(!a.ap)a=dispatch(a,{type:'turn'})
   if(a.end||a.chrome.crisis)break
   a=dispatch(a,{type:'buy',id})
   if(plan(a,id).reason)continue
   a=dispatch(a,{type:'install',id});operations++
   if(a.log[0].failed)failures++
  }
  for(let j=0;j<20&&!a.end;j++){
   if(a.chrome.crisis){crises++;a=dispatch(a,{type:'disconnect'})}
   if(a.ap&&a.hp>25&&a.chrome.on.length)a=dispatch(a,{type:'gig',id:'metro'})
   if(a.end)break
   a=dispatch(a,{type:'turn'})
   if(a.log[0].episode)episodes++
   assert.ok(metrics(a).used<=metrics(a).limit&&psyche(a).stage<=5)
  }
  assert.equal(a.cash,start+a.totals.earned-a.totals.spent)
  a=settle(a);assert.deepEqual(decode(encode(a,1)),a)
 }
 if(load)assert.ok(operations>0&&failures>0)
 console.log({load,operations,failures,episodes,crises})
}
