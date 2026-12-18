import {create,offer,preview} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {ledger,upgrade} from '../src/legacy.ts'
import {encode,decode} from '../src/save.ts'
import {deals} from '../src/city.ts'
import {maxLevel} from '../src/rules.ts'
import {lesson} from '../src/goals.ts'
import assert from 'node:assert/strict'
const extra=id=>({type:'extra',id}), act=id=>({type:'act',id}), turn={type:'turn'}
let prior
function simulate(seed,group){
 const net=group===2
 let s=dispatch(create(['nomad','street','corpo'][seed%3],'Q',seed,group===3?prior:undefined),{type:'start'})
 const path=net?['study','help']:['sport','game']
 let moves=0
 while(!s.end&&moves++<3000){
  const r=s.run,a=s.age/2
  let c
  if(r.choice)c=extra('goal:'+(r.active?'keep':'GE04'))
  else if(r.encounter)c=extra(r.encounter.k>=6?'resolve:0':'resolve:2')
  else if(!s.ap||a>=58||!group&&s.ap<=2)c=turn
  else if(s.stress>78)c=act('rest')
  else if(a<16||group===0)c=act(group===0?(a>=13?'work':'help'):path[s.ap%2])
  else if(s.hp<65)c=act('rest')
  else{
   const k=net?1:2,p=r.story[k]
   const l=lesson(s,k)
   if(a>=18&&(net?s.stats[3]>=10:s.cred>=10)&&(!p||p.bond<50)&&p?.at!==s.age)c=extra('contact:'+k)
   else if(l.ready&&s.stats[l.j]<maxLevel(s)&&s.cash>l.cost+5000)c=extra('lesson:'+k)
   else{
    for(const id of (net?['night62','night52','night42','night32','grid','noise','metro']:['night60','night50','night40','night30','league','arena','ring'])){
     const g=offer(s,id)
     if(!g.reason&&g.chance>=40){c={type:'gig',id};break}
    }
    if(!c)c=s.ap>2?act(path[s.ap%2]):turn
   }
  }
  s=dispatch(s,c)
  if(seed%30===0&&moves%20===0)s=decode(encode(s,1))
 }
 assert(s.end)
 assert.deepEqual(decode(encode(s,3)),s)
 return s
}
for(let g=0;g<4;g++){
 const rows=[]
 for(let i=0;i<Number(process.env.SAMPLE||15);i++){
  const s=simulate(i+1001,g),l=ledger(s.legacy)
  if(g===1&&!prior){
   let a=s
   for(const k of ['fate','learn','pay','body','ref','fight','birth','train','extra','luck','fate','vision'])try{a=upgrade(a,k)}catch{}
   prior=a.legacy
  }
  rows.push([s.age/2,l.rows.at(-1).lp/100,s.cash,s.cred,Math.max(...s.stats),s.totals.wins])
 }
 console.log(g,rows[0].map((_,i)=>{const a=rows.map(r=>r[i]).sort((a,b)=>a-b);return [a[0],a[Math.floor(a.length/2)],a.at(-1)].join('/')}))
}
