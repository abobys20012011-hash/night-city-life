import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch,operations} from '../src/campaign.ts'
import {plan,gear} from '../src/chrome.ts'
import {deck,decks} from '../src/rules.ts'
import {encode,decode} from '../src/save.ts'
import {required,page,menu} from '../dist/expansion.js'
import {sections} from '../dist/city-ui.js'
let s=dispatch(create('street','V',47),{type:'start'})
s.run.choice=13;s.run.choices=['SK07']
assert.match(required(s),/HEAT 0/)
assert.doesNotMatch(required(s),/✓|END_SK07/)
s.run.choice=0;s.run.active='SK07'
assert.equal(page(s,'goal',0).split('Сейчас соблюдается').length,3)
assert.equal(menu(sections).split('<small>').length,20)
assert.match(menu(sections),/page:turf/)
assert.doesNotMatch(menu(sections),/undefined/)
assert.equal(Object.keys(decks).length,8)
for(const id of Object.keys(decks)){
 let a=dispatch(create('street','V',47),{type:'start'})
 const lite=id==='CY55'
 a.age=a.log[0].age=lite?32:80;a.run.asked=lite?13:18;a.cash=gear[id].price;a.ap=5
 if(lite)a.stats[3]=5
 else {a.stats.fill(19);a.cred=90;a.legacy.keys=['canto']}
 assert(!operations(a).find(o=>o.id==='link0').ready)
 assert(!plan(a,id).reason,id+' '+plan(a,id).reason)
 a=dispatch(a,{type:'buy',id})
 assert.equal(a.cash,gear[id].price-Math.round(gear[id].price*(gear[id].d>=2?.95:1)))
 if(lite){assert.equal(gear[id].price,600);assert.equal(plan(a,id).chance,100)}
 assert(!plan(a,id).reason,id+' '+plan(a,id).reason)
 a=dispatch(a,{type:'install',id})
 if(lite)assert(deck(a))
 if(deck(a))assert(operations(a).find(o=>o.id==='link0').ready)
 assert.deepEqual(decode(encode(a,1)),a)
}
