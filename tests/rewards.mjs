import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch,operations} from '../src/campaign.ts'
import {profile,rewardName} from '../src/combat.ts'
import {encode,decode} from '../src/save.ts'
import {page} from '../dist/expansion.js'
let a=dispatch(create('street','V',47),{type:'start'})
a.age=a.log[0].age=80;a.run.asked=18;a.cred=45;a.ap=5;a.stats.fill(20)
const act=id=>a=dispatch(a,{type:'extra',id})
assert.throws(()=>act('boss:6'))
a.run.flags.push('tower')
assert.match(page(a,'gear',0),/Sandayu Oda/)
for(let i=0;i<15;i++)assert.ok(rewardName(i))
act('boss:6')
while(a.run.battle)act('fight:attack')
assert.match(a.run.msg,/Jinchu-Maru/)
assert(a.run.items.includes('EQ05'))
assert.throws(()=>act('boss:6'))
const base=profile(a).crit
act('equip:EQ05:secondary')
assert.equal(profile(a).crit,base)
act('equip:EQ05:primary')
assert.equal(profile(a).crit,base+5)
assert.deepEqual(decode(encode(a,1)),a)
a.stats[2]=1;a.run.net=5
const core=()=>operations(a).find(v=>v.id==='core').ready
assert(!core())
a.legacy.keys.push('B14')
assert(core())
a.run.net=4
assert(!core())
