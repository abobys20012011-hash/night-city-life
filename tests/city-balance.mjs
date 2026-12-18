import {create,dispatch,budget} from '../src/engine.ts'

import {encode,decode} from '../src/save.ts'
import assert from 'node:assert/strict'
const act=(s,id)=>dispatch(s,{type:'city',id})
for(const route of ['career','business','family']){
 let gaps=0,owners=0,kids=0
 const balances=[]
 for(let i=0;i<1000;i++){
  let a=dispatch(create(['nomad','street','corpo'][i%3],'Тест',i*38761),{type:'start'})
  const start=a.cash
  while(a.age<60){
   if(a.age>=26&&a.age<36)a=dispatch(a,{type:'act',id:'work'})
   if(a.age>=36){
    a=act(a,'job'+(i%10))
    if(route==='family'){
     if(a.age<=37){for(let k=0;k<3;k++)a=act(a,'talk0')}
     if(a.age===38)a=act(a,'marry0')
     if(a.age===40)a=act(a,'child')
    }
    if(route==='business'&&a.cash>=15000&&!a.city.biz[0]){
     a=act(act(a,'biz0'),'staff0')
    }
    if(a.cash>=11500&&a.city.home<0&&route!=='business')a=act(a,'home0')
    if(a.city.heat>=60&&a.ap>=2)a=act(a,'cool')
    if(budget(a).gap)gaps++
   }
   const b=budget(a)
   a=dispatch(a,{type:'turn'})
   assert.equal(a.cash,b.after)
   assert.equal(a.cash,start+a.totals.earned-a.totals.spent)
  }
  assert.deepEqual(decode(encode(a,1)),a)
  balances.push(a.cash);owners+=Number(!!a.city.biz[0]);kids+=a.city.kids.length
 }
 balances.sort((a,b)=>a-b)
 console.log({route,gaps,owners,kids,deciles:[balances[100],balances[500],balances[900]]})
}
