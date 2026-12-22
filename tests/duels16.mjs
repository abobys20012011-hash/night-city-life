import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {moves} from '../src/combat.ts'
import {decode,encode} from '../src/save.ts'
import assert from 'node:assert/strict'
for(const primary of ['EQ05','EQ22','EQ93']){
 const result=[]
 for(let i=15;i<20;i++){
  let wins=0
  for(let seed=1;seed<=40;seed++){
   let s=dispatch(create('street','V',seed),{type:'start'})
   s.age=s.log[0].age=86;s.ap=6;s.cred=110;s.stats.fill(20);s.run.asked=18;s.city.place=[0,1,5,2,6][i-15]
   if(i===19)s.run.wins.push('B19')
   s.run.slots={primary,armor:'EQ07',head:'EQ94',legs:'EQ101',feet:'EQ104',accessory:'EQ109',gadget:'EQ45',face:'EQ34'}
   s.run.items=Object.values(s.run.slots);s.chrome.owned=s.chrome.on=['CY04','CY44','CY67','CY75','CY91']
   const act=id=>dispatch(s,{type:'extra',id})
   s=act('boss:'+i)
   if(seed===1)s=decode(encode(s,1))
   for(let turn=0;turn<100&&s.run.battle;turn++){
    const m=moves(s).filter(v=>!v.lock)
    const next=m.find(v=>v.responds&&['power','attack','pierce','suppress','counter'].includes(v.id))||m.find(v=>v.id==='power')||m.find(v=>v.id==='block')
    s=act('fight:'+next.id)
   }
   assert.ok(!s.run.battle)
   if(s.run.wins.includes('B'+(i+1)))wins++
  }
  result.push(wins)
 }
 console.log(primary,result)
}
