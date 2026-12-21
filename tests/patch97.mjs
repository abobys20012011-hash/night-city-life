import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {encode,decode} from '../src/save.ts'
import {ledger,route,awardStatus} from '../src/legacy.ts'
import {confirmation,page} from '../dist/expansion.js'
const save=s=>decode(encode(s,1))
function adult(seed=2){
 const s=dispatch(create('street','V',seed),{type:'start'})
 s.age=s.log[0].age=141;s.run.asked=18;s.ap=2;s.stats.fill(18);s.cred=100;s.cash=1e6
 return s
}
test('Legacy path purchases are atomic and take effect next life',()=>{
 const s=dispatch(adult(),{type:'retire'})
 const buy=(s,id)=>dispatch(s,{type:'upgrade',id})
 assert.throws(()=>buy(adult(),'route:calm'))
 assert.throws(()=>buy(s,'route:constructor'))
 assert.deepEqual(route({},'calm').ids,['int','rest','calm'])
 assert.match(confirmation(s,'route:calm'),/39 LP/)
 const t=save(buy(s,'route:calm'))
 assert.deepEqual(t.perks,{})
 assert.equal(ledger(s.legacy).free-ledger(t.legacy).free,3900)
 assert.throws(()=>buy(t,'route:calm'))
 assert.equal(route(t.legacy.tree,'idle').price,800)
 assert.equal(ledger(save(buy(t,'reset')).legacy).free,ledger(s.legacy).free)
})
test('Secrets stay hidden until earned and never reprice old lives',()=>{
 const s=adult()
 assert.match(page(s,'awards',0),/Секрет 1/)
 assert.doesNotMatch(page(s,'awards',0),/Частота 50/)
 s.run.flags.push('quiet','barghestPass','duel4Win','firstChief','raidPaid0','raidPaid1','raidPaid2','raidPaid3')
 assert.ok(awardStatus(s)[28].met)
 const p=save(dispatch(s,{type:'retire'})).legacy
 const old=structuredClone(p.archive[0]);delete old.discoveries
 const rows=ledger({...p,archive:[old,...p.archive,...p.archive]}).rows
 assert.ok(rows[0].fresh.every(i=>i<24))
 assert.deepEqual(rows[1].fresh,[24,28,29,30,31])
 assert.deepEqual(rows[2].fresh,[])
})
