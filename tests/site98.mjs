import test from 'node:test'
import assert from 'node:assert/strict'
import {create} from '../src/engine.ts'
import {dispatch} from '../src/campaign.ts'
import {conflict} from '../src/city.ts'
import {cityView} from '../dist/city-ui.js'
import {page} from '../dist/expansion.js'
const s=dispatch(create('nomad','V',88),{type:'start'})
s.age=44;s.cred=91;s.cash=83000;s.totals.wins=22;s.totals.jobs=24
test('Nearest three unreached goals remain spoiler-free',()=>{
 const html=page(s,'awards',0).split('◆')[0]
 assert.match(html,/Ближайшие достижения/)
 assert.equal(html.match(/class="nextAward"/g).length,3)
 assert.match(html,/Звезда/)
 assert.doesNotMatch(html,/Частота 50|Дебют|undefined/)
})
test('Travel opens normal fare confirmation, local opens gig filter',()=>{
 const area=conflict(s).area
 s.city.place=(area+1)%8
 const panel=()=>cityView(s,'world').split('Поездки')[0]
 assert.ok(panel().includes('deal:go'+area))
 s.city.place=area
 assert.match(panel(),/districtGigs/)
})
