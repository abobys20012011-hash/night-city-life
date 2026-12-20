import test from 'node:test'
import assert from 'node:assert/strict'
import {page} from '../dist/expansion.js'
import {gigs} from '../dist/gigs.js'
import {create} from '../dist/engine.js'
test('Statistics renders all gig tags and known weapon names without leaking save fields',()=>{
 const s=create('street','Тест',47)
 assert.match(page(s,'goal'),/Успешные заказы/)
 const tags=[...new Set(Object.values(gigs).flatMap(g=>g.tags))]
 Object.assign(s.run.counters,Object.fromEntries(tags.map(k=>[k,73])),{passive:0,useEQ01:4,attemptSpec1:44,worldEnd:56,futureField:999})
 const before=JSON.stringify(s)
 const html=page(s,'goal')
 assert.equal(html.split('<b>73</b>').length-1,tags.length)
 assert.match(html,/Инженерные заказы/)
 assert.match(html,/Unity<\/span><b>4/)
 assert.match(html,/0 €\$/)
 for(const key of Object.keys(s.run.counters))assert.ok(!html.includes(key),key)
 assert.equal(JSON.stringify(s),before)
})
