import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {enter,moves} from '../src/combat.ts'
import {validateChrome} from '../src/chrome.ts'
import {cy} from '../src/rules.ts'
import {encode,decode} from '../src/save.ts'
for(const level of [15,18,20])for(const i of [10,11,12,13]){
 let wins=0,rounds=0
 for(let j=0;j<200;j++){
 const a=dispatch(create('corpo','Хром',j),{type:'start'})
 a.stats.fill(level);a.stats[2]=20;if(i===11)a.stats[3]=Math.max(18,level)
 a.run.asked=18;a.age=a.log[0].age=90;a.cred=100;a.ap=4;a.run.net=6;a.run.flags=['mil']
 const net=i===11||i===13
 a.chrome.owned=a.chrome.on=(net?[10,51,44,11]:i===10&&level<20?[4,44,33]:[4,52,44,33]).map(cy)
 validateChrome(a)
 a.run.items=['EQ05','EQ07','EQ08','EQ10'];a.run.slots={primary:'EQ05',gadget:'EQ08',armor:'EQ07',accessory:'EQ10'}
 enter(a,i)
 let s=a
 while(s.run.battle){
  const m=moves(s).filter(x=>!x.lock)
  const id=(net?['refuse','Q08','Q01','block']:['power','attack']).find(k=>m.some(x=>x.id===k))
  s=dispatch(s,{type:'extra',id:'fight:'+id});rounds++
  if(j<4)s=decode(encode(s,1))
 }
 if(s.run.wins.length)wins++
 }
 console.log(level,i+1,wins,rounds/200)
 if(level===20)assert(wins>0)
}
