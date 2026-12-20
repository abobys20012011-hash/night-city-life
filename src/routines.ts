import {actions,check} from './content.ts'
import {preview,ageRisk,budget,injury} from './engine.ts'
import {psyche} from './chrome.ts'
import {dispatch,blocked} from './campaign.ts'

const range=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max
export function validateRoutines(r){
 if(r.routines===undefined){check(!r.cursor);return}
 check(Array.isArray(r.routines)&&r.routines.length===3)
 for(const a of r.routines){
  check(Array.isArray(a.list)&&a.list.length<=8&&range(a.turns,1,12))
  check(a.list.every(k=>typeof k==='string'&&Object.hasOwn(actions,k)))
 }
 const c=r.cursor
 if(c!=null)check(typeof c==='object'&&!Array.isArray(c)&&range(c.slot,0,2)&&range(c.i,0,r.routines[c.slot].list.length-1)&&range(c.until,1,1e8))
}
export function slots(s){
 const old=s.run.auto
 return s.run.routines||Array.from({length:3},(_,i)=>!i&&old?{list:old.list.slice(0,8),turns:Math.min(12,old.left)}:{list:[],turns:4})
}
export const current=s=>s.run.cursor?.until>s.age&&!s.end?s.run.cursor:null
function patch(s,routines,cursor){
 const run={...s.run,auto:null,routines,cursor}
 validateRoutines(run)
 return {...s,run}
}
export function editSlot(s,slot,list,turns){
 check(!blocked(s)&&range(slot,0,2))
 return patch(s,slots(s).map((v,i)=>i===slot?{list:[...list],turns}:v),current(s)?.slot===slot?null:current(s))
}
export const cancel=s=>patch(s,slots(s),null)
export function start(s,slot){
 check(!blocked(s)&&!current(s)&&range(slot,0,2))
 const a=slots(s)[slot]
 check(a.list.length>0)
 return patch(s,slots(s),{slot,i:0,until:s.age+a.turns})
}
// A transition and its cursor are committed together. Choices always stay in the campaign state.
export function step(s){
 const c=current(s)
 if(blocked(s)||!c)return {reason:'blocked'}
 const list=slots(s)[c.slot].list,id=list[c.i]
 const turn=s.ap===0
 if(s.hp<=25)return {reason:'injury'}
 if(turn){
  if(psyche(s).risk||ageRisk(s))return {reason:'risk'}
  if(budget(s).gap)return {reason:'funds'}
 }else{
  const why=preview(s,id).reason
  if(why)return {reason:why}
 }
 const next=dispatch(s,turn?{type:'turn'}:{type:'act',id})
 next.run.cursor=next.age>=c.until||next.end?null:{...c,i:turn?c.i:(c.i+1)%list.length}
 const e=next.log[0]
 const reason=blocked(next)?'blocked':s.run.flags.includes('trait7')&&!next.run.flags.includes('trait7')?'personality':e.level?'level':injury(next)>injury(s)?'injury':
  psyche(next).stage!==psyche(s).stage?'human':next.run.msg?'story':
  (s.cash>0&&next.cash===0)?'funds':!next.run.cursor?'done':''
 return {next,reason}
}
