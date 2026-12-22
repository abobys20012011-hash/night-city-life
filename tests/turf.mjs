import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {advanceTurf,report,turf,economy} from '../src/turf.ts'
import {streetOffer} from '../src/city.ts'
import {encode,decode} from '../src/save.ts'
import {page} from '../dist/expansion.js'
const act=(s,id)=>dispatch(s,{type:'extra',id:'turf:'+id})
const save=s=>decode(encode(s,1))
function adult(){
 const s=dispatch(create('corpo','V',99),{type:'start'})
 s.age=s.log[0].age=82;s.run.asked=18;s.ap=6;s.cred=100;s.cash=30000;s.city.place=0
 return s
}
test('Old save, charter, local recruitment, promotion, control and income',()=>{
 const old=save(adult())
 assert.match(page(old,'turf'),/Основать банду/)
 const s=act(old,'found0')
 assert.equal(old.run.turf,undefined)
 assert.throws(()=>act(s,'hire1'))
 assert.throws(()=>act(s,'take'))
 const a=act(act(act(s,'hire0'),'rank0'),'take')
 assert.equal(a.run.turf.map[0],17)
 assert.equal(a.city.heat,12)
 assert.match(page(a,'turf'),/Бригадир/)
 const b=save(dispatch(save(a),{type:'turn'}))
 assert.equal(b.run.turf.bank,report(a).income)
 assert.notEqual(b.run.turf.people[1].zone,1)
 const c=act(b.run.encounter?dispatch(b,{type:'extra',id:'resolve:2'}):b,'cash')
 assert.equal(c.cash,b.cash+b.run.turf.bank)
 assert.throws(()=>act(c,'cash'))
})
test('Market, forecast, dispute and betrayal',()=>{
 const s=act(act(adult(),'found2'),'hire0'),t=turf(s),e=economy(s)
 assert.ok(streetOffer(s,{zone:e.zone}).zonePay>=e.bonus)
 t.issue=0;t.people[0].trust=52;t.bank=900
 assert.equal(act(s,'talk').run.turf.issue,-1)
 const w=report(s),next=structuredClone(s)
 next.age++;advanceTurf(next,s)
 assert.equal(next.run.turf.map[w.z],w.force>w.defense?w.foe:t.map[w.z])
 assert.equal(next.run.turf.people[0].rank,0)
 assert.equal(next.run.turf.bank,600)
 assert.match(page(next,'turf'),/предаёт/)
})
test('Reject damaged territory data',()=>{
 const s=act(adult(),'found1')
 s.run.turf.feed=['<img>'];assert.throws(()=>save(s))
 s.run.turf.feed=[];s.run.turf.map[2]=18;assert.throws(()=>save(s))
})
test('Old lives can enter market early, defenders can turn back a raid',()=>{
 const s=act(adult(),'sync')
 assert.throws(()=>act(s,'sync'))
 const a=act(s,'found1'),t=turf(a)
 t.map.fill(17)
 const b=act(a,'guard')
 assert.equal(report(b).defense,report(a).defense+45)
 assert.throws(()=>act(b,'guard'))
 assert.equal(save(b).run.turf.guard,b.age)
})
test('Browser entry point parses with both city bulletins',async()=>{
 const {execFileSync}=await import('node:child_process')
 execFileSync(process.execPath,['--check','dist/app.js'])
})
