import test from 'node:test'
import assert from 'node:assert/strict'
import {create,incident} from '../src/engine.ts'
import {dispatch,blocked} from '../src/campaign.ts'
import {scene,visit,aid} from '../src/social.ts'
import {step,editSlot,start} from '../src/routines.ts'
import {encode,decode} from '../src/save.ts'
const save=s=>decode(encode(s,1))
function life(){
 const s=dispatch(create('street','Тест',47),{type:'start'})
 s.age=s.log[0].age=38;s.run.asked=18;s.ap=0;s.stats.fill(10);s.cash=20000
 return s
}
const choose=(s,i)=>dispatch(s,{type:'extra',id:'resolve:'+i})
const friend=(bond=80)=>({bond,at:36,visits:4})
test('random introduction during routine persists, awards XP once and preserves cursor',()=>{
 let base=life();base.run.rng=1;let s=start(editSlot(base,0,['study','sport'],3),0)
 s=save(step(s).next)
 assert.equal(s.run.encounter.type,'intro')
 assert(blocked(s));assert(!step(s).next)
 assert.throws(()=>dispatch(s,{type:'turn'}))
 assert.deepEqual(scene(s),scene(save(s)))
 const a=save(choose(s,0));assert.deepEqual(a,choose(save(s),0))
 assert(a.log[0].xp>0);assert.equal(a.run.story[s.run.encounter.i].bond,15)
 assert.throws(()=>choose(a,0));assert.equal(step(a).next.ap,a.ap-1)
})
test('44 arcs, 132 scenes, no safe option for netrunner, three outcomes',()=>{
 const seen=new Set()
 for(let i=0;i<44;i++)for(let f=1;f<=3;f++){
  let s=life();s.run.story[i]=friend(f===3?80:5)
  for(let n=0;n<3;n++){
   s.run.encounter={k:6,type:'arc',i,other:-1}
   s.run.rng=f===1?1800:0
   s.xp.fill(0);s.stats=[3,10,10,19,3]
   const {options,text}=scene(save(s));seen.add(text)
   if(n===1){assert.equal(options.length,2);assert(options.every(o=>o.chance<100));if(i%4===0){assert.deepEqual(options.map(o=>o.j),[0,4]);assert(options.every(o=>o.chance>=20&&o.chance<=40))}assert.throws(()=>choose(s,2))}
   s.stats.fill(19)
   s=save(choose(s,f===1&&n!==1?options.findIndex(o=>o.mode==='leave'):0))
   if(s.run.story[i].finish)break
  }
  assert.equal(s.run.story[i].finish,f)
 }
 assert.equal(seen.size,132)
})
test('conflict, betrayal, revenge, mortality, aid and debt',()=>{
 let s=life();s.run.story={1:friend(),12:friend()};s.run.encounter={k:6,type:'conflict',i:1,other:12}
 s=save(choose(s,0));assert.equal(s.run.story[12].bond,60)
 s.run.encounter={k:6,type:'arc',i:1};s=save(choose(s,scene(s).options.length-1))
 assert.equal(s.run.story[1].bond,-75)
 s.run.encounter={k:6,type:'revenge',i:1};s=save(choose(s,1));assert(s.run.story[1].reckoned)
 s.run.story[12].warn=true;s.run.rng=1800;visit(s)
 assert.equal(s.run.encounter.type,'danger');s=save(choose(s,0));assert(s.run.story[12].dead)
 s=life();s.run.story[2]=friend();s.run.rng=0;s.hp=10;aid(s,{});assert.equal(s.hp,30)
 visit(s);assert.equal(s.run.encounter.type,'debt');s=save(choose(s,2));assert(s.run.story[2].left)
 s.run.story[3]=friend(100);s.run.rng=2000;const e={};incident(s,e,'gig',100,0);assert(s.run.story[3].debt);assert(!s.end)
})
