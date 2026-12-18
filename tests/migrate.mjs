import {create,dispatch} from './previous/src/engine.ts'
import {gear} from './previous/src/chrome.ts'
import {encode as old} from './previous/src/save.ts'
import {decode,encode} from '../src/save.ts'
import assert from 'node:assert/strict'
for(const [id,g] of Object.entries(gear)){
 let s=dispatch(create('nomad','До',11),{type:'start'})
 s.age=40;s.log[0].age=40;s.chrome.owned=[id];s.chrome.on=[id];s.stats[2]=20
 const b=decode(old(s,1))
 assert.equal(b.run.migration.length,1)
 assert.equal(b.cash,s.cash+(b.chrome.owned.length?0:g.price))
 assert.deepEqual(decode(encode(b,2)),b)
}
assert.equal(decode(old(create('street','Тест',8),1)).active,false)
console.log('35 old IDs + inactive passed')
