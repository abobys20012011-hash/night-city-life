import test from 'node:test'
import assert from 'node:assert/strict'
import {create,preview,clinicFee,offer,dispatch} from '../src/engine.ts'
import {talent} from '../src/catalog.ts'
import {metrics} from '../src/chrome.ts'
import {careerXP} from '../src/rules.ts'
import {encode,decode} from '../src/save.ts'
test('expanded pool, stable grades, old and new save replay',()=>{
 const seen=new Set()
 for(let n=0;n<6000;n++){
  const seed=Math.imul(n,2654435761)>>>0
  const born=expanded=>create('nomad','QA',seed,undefined,undefined,false,[],0,expanded)
  const a=born(false),b=born(true)
  const grades=s=>s.talents.map(k=>talent[+k.slice(1)][2])
  assert.deepEqual(grades(a),grades(b))
  assert.equal(new Set(b.talents).size,3)
  for(const id of b.talents)seen.add(+id.slice(1))
  if(n<100)for(const s of [a,b])assert.deepEqual(decode(encode(s,1)),s)
 }
 assert.equal(seen.size,66)
 for(let i=65;i<85;i++)assert.ok(seen.has(i))
})
function life(id){
 const s=dispatch(create('street','QA',1),{type:'start'})
 s.stats.fill(3);s.age=42;s.ap=6;s.hp=60;s.cred=100;s.talents=id?['T'+id]:[]
 return s
}
test('daily life and training bonuses',()=>{
 for(const [id,k,key] of [[65,'work','cash'],[66,'rest','hpChange'],[67,'study','xp'],[68,'help','xp']])assert.ok(preview(life(id),k)[key]>preview(life(),k)[key])
 assert.equal(clinicFee(life(69)),150)
 assert.equal(careerXP(life(71),0),20)
 assert.equal(metrics(life(81)).limit-metrics(life()).limit,18)
 assert.equal(metrics(life(81)).max-metrics(life()).max,25)
})
test('conditional gig bonuses and payouts',()=>{
 const gig=(i,id='ring',prep=false)=>offer(life(i),id,prep)
 for(const [i,id,k] of [[70,'cat',1],[72,'ring',3],[79,'night40',1],[82,'ring',1]])assert.ok(gig(i,id).results[k].xp>gig(null,id).results[k].xp)
 for(let k=0;k<4;k++)assert.ok(gig(73+k,'night3'+k).min>gig(null,'night3'+k).min)
 for(const [i,prep,n] of [[77,false,9],[78,true,9],[82,false,12],[84,false,10]])assert.equal(gig(i,'ring',prep).chance-gig(null,'ring',prep).chance,n)
 const team=i=>{const s=life(i);s.city.partner=1;return offer(s,'ring')}
 assert.ok(team(83).min>team().min&&team(83).chance>team().chance)
 assert.equal(gig(84,'ring',true).min,gig(null,'ring',true).min)
 let protectedRuns=0
 for(let seed=1;seed<300;seed++){
  const hp=i=>dispatch({...life(i),seed:seed*38761},{type:'gig',id:'ring'}).hp
  if(hp(80)>hp())protectedRuns++
 }
 assert.ok(protectedRuns>0)
})
