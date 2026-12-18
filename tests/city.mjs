import test from 'node:test'
import assert from 'node:assert/strict'
import {create,dispatch,budget,offer} from '../src/engine.ts'
import {decode,encode} from '../src/save.ts'
import {deals,rank} from '../src/city.ts'
const turn=a=>dispatch(a,{type:'turn'})
const run=(a,id)=>dispatch(a,{type:'city',id})
function adult(){
 let a=dispatch(create('nomad','Тест',47),{type:'start'})
 while(a.age<36)a=turn(a)
 a.cash=1e6
 return a
}
const check=a=>assert.deepEqual(decode(encode(a,1)),a)
test('all 8 districts, local cooldown, factions and promotions',()=>{
 const a=adult()
 for(let i=0;i<8;i++){
  const n=run(i===3?a:run(a,'go'+i),'local');check(n);assert.throws(()=>run(n,'local'))
 }
 for(let i=0;i<16;i++){const n=run(a,'rep'+i);assert.equal(n.city.rep[i],12);check(n)}
 for(let i=0;i<10;i++){
  let n=a
  for(let j=0;j<4;j++){n=run(n,'job'+i);assert.throws(()=>run(n,'job0'));n=turn(n)}
  assert.ok(rank(n,i)>0);check(n)
 }
 assert.equal(a.city.career,-1)
})
test('heat, budget and invalid travel',()=>{
 let n=adult();n.city.heat=80
 assert.equal(turn(n).ap,5)
 assert.equal(run(n,'cool').city.heat,50)
 assert.throws(()=>run(n,'go3'));assert.throws(()=>run(n,'fake'))
 const b=run(n,'job0');assert.equal(budget(b).income,b.cash-n.cash)
})
test('crew, pay share, cooldown and release',()=>{
 let s=adult()
 assert.throws(()=>run(s,'hire0'))
 s=run(run(run(s,'talk0'),'talk0'),'hire0')
 const n=dispatch(s,{type:'mate',index:0})
 assert.ok(offer(n,'metro').max<offer(s,'metro').max)
 assert.equal(offer(n,'metro').chance-offer(s,'metro').chance,12)
 check(dispatch(n,{type:'gig',id:'metro'}))
 const a=run(n,'solo0');check(a);assert.equal(a.city.partner,-1)
 assert.throws(()=>run(a,'solo0'));assert.throws(()=>dispatch(a,{type:'mate',index:0}))
 check(run(turn(a),'leave0'))
})
test('family accrual, age, separation and save',()=>{
 let s=adult()
 for(let i=0;i<5;i++)s=run(s,'talk1')
 s=turn(run(s,'marry1'));s=run(s,'child')
 assert.equal(budget(s).due,1600);check(s)
 assert.throws(()=>run(s,'child'));assert.throws(()=>run(s,'study0'))
 for(let i=0;i<8;i++)s=turn(s)
 s=run(run(s,'study0'),'divorce');check(s)
 assert.equal(budget(s).due,1100);assert.equal(s.city.kids[0].study,1)
})
test('homes, zero AP car ride once and business settlement',()=>{
 let a=run(run(adult(),'home0'),'car')
 assert.equal(budget(a).due,400)
 assert.throws(()=>run(a,'home0'))
 let b=run(a,'go1');assert.equal(b.ap,a.ap);b=run(b,'go2');assert.equal(b.ap,a.ap-1)
 b=run(b,'biz0');check(b)
 const n=turn(b);assert.equal(n.cash,budget(b).after);assert.equal(budget(n).profit,0)
 const x=run(n,'staff0');assert.equal(budget(x).upkeep,450);check(turn(x))
 for(let i=0;i<4;i++){
  let y=adult()
  for(let j=0;j<3;j++)y=run(y,'biz'+i)
  assert.throws(()=>run(y,'biz'+i));check(turn(y))
 }
})
import {access,plan} from '../src/chrome.ts'
import {gigAfter} from '../src/city.ts'
test('corporate access, protection and dangerous gigs',()=>{
 let a=adult()
 assert.equal(access(a,2),'')
 const before=plan(a,'CY06').g.price
 for(let i=0;i<4;i++)a=run(a,'rep2')
 assert.equal(access(a,2),'')
 assert.ok(plan(a,'CY06').g.price<before)
 a.city.rep[12]=60;a.city.heat=80
 assert.equal(turn(a).ap,6)
 a=turn(a)
 a=run(run(run(a,'talk0'),'talk0'),'hire0')
 a=dispatch(a,{type:'mate',index:0})
 const n=structuredClone(a)
 gigAfter(n,4,.98,true);assert.ok(n.city.contacts[0].lost);assert.equal(n.city.partner,-1)
 assert.equal(a.city.partner,0)
 a.city.contacts[0].bond[3]=5
 gigAfter(a,2,.01,false);assert.equal(a.city.partner,-1);assert.equal(a.city.contacts[0].crew,false)
})
test('every visible city transaction can be saved',()=>{
 const a=adult()
 for(const d of deals(a))if(!d.reason)check(run(a,d.key))
 for(const id of ['talk0','talk0','talk0','gift0','date0','hire0'])Object.assign(a,run(a,id))
 check(a)
})
