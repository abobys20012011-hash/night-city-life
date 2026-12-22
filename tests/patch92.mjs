import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {encode,decode} from '../src/save.ts'
import {ledger,endings} from '../src/legacy.ts'
import {summary,page,endPreview,lp} from '../dist/expansion.js'
import {epilogue,chaptersFor,specials,headline} from '../dist/epilogue.js'
function adult(){
 const s=dispatch(create('street','V',47),{type:'start'})
 s.age=s.log[0].age=80;s.run.asked=18;s.ap=6
 return s
}
const retire=s=>decode(encode(dispatch(s,{type:'retire'}),1))
test('All base stories, every special chapter and all 16384 subsets',()=>{
 const keys=Object.keys(specials)
 assert.equal(keys.length+endings.length,44)
 const r={events:[],winsB:[],goal:''}
 for(let i=0;i<endings.length;i++){
  const html=epilogue({r,ending:i},[],[])
  assert.ok(html.includes(endings[i][0]));assert.doesNotMatch(html,/undefined|NaN/)
 }
 for(let mask=0;mask<2**keys.length;mask++){
  r.events=keys.filter((k,i)=>mask&(1<<i))
  const list=chaptersFor(r)
  assert.equal(list.length,r.events.length)
  assert.ok(r.events.every(k=>list.includes(k)))
 }
})
test('Completed ambition leads, other victories persist and LP preview matches settlement',()=>{
 const s=adult()
 s.run.active='GE06';s.run.flags.push('doneGE06','END_GE06','END_SK06','END_B14','final4','cycleEnd5')
 s.run.wins=['B13','B14','B15']
 const preview=endPreview(s,'retire')
 const n=retire(s),row=ledger(n.legacy).rows[0]
 assert.equal(headline(row),'A Life Worth Living')
 assert.ok(preview.includes(lp(row.lp))&&preview.includes(headline(row)))
 assert.equal(chaptersFor(row.r).length,4)
 const html=summary(n)
 for(const name of ['Smasher Slayer','По ту сторону стекла','A New Legend','Адам Смэшер'])assert.ok(html.includes(name))
 assert.match(page(n,'archive'),/Эпилоги · 5 \/ 44/)
})
test('Old records without contact snapshots keep LP and hide locked titles',()=>{
 const n=retire(adult()),total=ledger(n.legacy).total
 delete n.legacy.archive[0].voices
 const old=decode(encode(n,1))
 assert.equal(ledger(old.legacy).total,total)
 assert.doesNotMatch(page(old,'archive'),/Smasher Slayer|Личные связи|undefined/)
})
test('Contact states persist, invalid ids rejected and unmet actors omitted',()=>{
 const s=adult()
 s.run.story={0:{bond:80,at:40,visits:2},1:{dead:true,visits:1},2:{dead:true},3:{bond:-75,at:40,visits:3,betrayed:true},4:{bond:85,at:40,visits:4,finish:3}}
 const n=retire(s)
 assert.deepEqual(n.legacy.archive[0].voices.map(v=>v.outcome),['close','lost','cut','ally'])
 assert.match(summary(n),/Дэвид Мартинес/)
 assert.match(summary(n),/Боец вышел из зала/)
 n.legacy.archive[0].voices[0].id=999
 assert.throws(()=>decode(encode(n,1)))
})
