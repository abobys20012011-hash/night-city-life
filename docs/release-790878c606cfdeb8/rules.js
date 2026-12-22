import {grade} from './specs.js'
import {trial,trait} from './perks2.js'
import {benefit} from './employment.js'
import {talent,implant,links} from './catalog.js'
export const clamp=(n,a=0,b=100)=>Math.max(a,Math.min(b,n))
export const cy=n=>'CY'+String(n).padStart(2,'0')
export const has=(s,n)=>s.chrome.on.includes(cy(n))
export const hasT=(s,n)=>s.talents.includes('T'+n)
export const sets=[[4,28,15],[5,21,39],[37,48,19],[6,12,16],[35,32,33],[50,22,52],[10,51],...links]
export const set=(s,n)=>sets[n].every(k=>has(s,k))
export const decks={CY55:[1,3],CY56:[2,5],CY57:[3,8],CY07:[3,10],CY08:[3,10],CY06:[6,20],CY58:[7,24],CY10:[8,30]}
export const currentDeck=s=>s.chrome.on.find(id=>Object.hasOwn(decks,id))
export const deck=s=>!!currentDeck(s)
export const deckStats=s=>decks[currentDeck(s)]||[0,0]
export const maxLevel=s=>hasT(s,33)?25:20
export function talentRoll(rand,n,hidden,preferred=0,expanded=true){
 const pool=talent.map((v,i)=>i).filter(i=>i<46||(i>=65?expanded:hidden.includes(i))),out=[]
 while(out.length<n){
  const groups=['Common','Uncommon','Rare','Epic','Legendary','Negative','Hidden'].map(grade=>pool.filter(k=>talent[k][2]===grade))
  const rates=[45,27,16,6,1,5,100/199].map((v,i)=>groups[i].length?v:0)
  let x=rand()*rates.reduce((a,b)=>a+b)
  const group=groups[rates.findIndex(v=>(x-=v)<0)]
  // Preference only changes the distribution inside the hidden tier.
  const picks=preferred&&group.includes(preferred)?[...group,preferred]:group
  const id=picks[Math.floor(rand()*picks.length)]
  pool.splice(pool.indexOf(id),1);out.push('T'+id)
 }
 return out
}
export function xpRate(s,i){
 const t=n=>+hasT(s,n)
 return 8*t(0)+15*t([1,4,3,2,5][i])+25*t(16)+40*t(26)*Number(i===2||i===3)+50*t(33)-12*t(41)+50*t(49)*Number(!s.chrome.on.length)+35*t(58)+(i===3&&has(s,12)?10:0)
}
export const stressCost=(s,n)=>n<=0?n:Math.round(n*(trial(s)===2?1.25:1)*(trait(s,0)?1.1:1)*(trait(s,3)?.9:1)*(1-.15*hasT(s,10)-.2*hasT(s,38)+.2*hasT(s,43)+.15*has(s,50)))
export const hpFactor=s=>1+.15*hasT(s,8)-.2*hasT(s,42)+.25*(hasT(s,49)&&!s.chrome.on.length)+.15*hasT(s,61)+.35*has(s,44)+(s.run.battle?.oldFrame?.75:.60)*has(s,52)+.25*set(s,1)
export const healing=s=>1+.2*hasT(s,9)-.2*hasT(s,40)+.25*has(s,33)+.3*has(s,39)+.4*has(s,53)
export const risk=(s,n)=>n?clamp(Number((n*(trial(s)===5?1.25:1)*(hasT(s,23)?.8:1)*(hasT(s,34)?.65:1)*(hasT(s,45)?1.2:1)*(hasT(s,47)?.5:1)*(hasT(s,61)?.7:1)*(set(s,4)?.8:1)).toFixed(3)),1,99):0
export const rescue=s=>has(s,35)&&!s.chrome.cooldown?'Second Heart':has(s,53)&&s.run.phoenix?'Phoenix Protocol':hasT(s,34)&&!s.run.defied?'Death Defier':''
export function saveLife(s){
 const k=rescue(s)
 if(k==='Second Heart')s.chrome.cooldown=6
 if(k==='Phoenix Protocol')s.run.phoenix--
 if(k==='Death Defier')s.run.defied=true
 return k
}
export function injureChance(s,serious){
 let m=s.run.flags.includes("mission4")?.9:1
 for(const [k,v] of [[3,.8],[29,.85],[36,.9],[39,.6],...(serious?[[5,.7],[45,.7],[52,.6]]:[])])if(has(s,k))m*=v
 return m*(serious&&hasT(s,29)?.6:1)
}
export const boost=(s,kind,tags)=>{
 const h=n=>+has(s,n),t=n=>+hasT(s,n)
 return 6*set(s,[9,11,7,8][kind])+6*Number(tags.includes("fabrication")&&set(s,10))+[10*h(1)+15*h(2)+20*h(3)+25*h(4)+5*h(18)+12*h(22)+8*h(23)+15*h(24)+5*h(25)+8*h(26)+5*h(28)+35*h(50)+10*set(s,0)+8*t(17)+12*t(27),
 10*h(19)+15*h(37)+10*h(48)+10*set(s,2)+8*t(18),
 deckStats(s)[1]+5*h(7)*Number(tags.includes('stealth'))+8*h(23)+5*t(13)+10*t(30),5*t(11)][kind]+(tags.includes('anti')?10*t(57):0)
}
export const netPower=s=>1+.5*hasT(s,48)+.25*hasT(s,59)+.25*has(s,16)+.5*has(s,51)+.25*set(s,3)
export const teamPower=s=>1+.2*hasT(s,21)+.25*hasT(s,55)
export function rand(s){
 s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0
 return s.rng/2**32
}
export function corrupt(s,n){
 s.run.corrupt=clamp(Math.round((s.run.corrupt+n*(hasT(s,48)?.6:1))*10)/10)
}
export function freshRun(){
 return {old:false,hidden:[],migration:[],phoenix:2,defied:false,corrupt:0,bio:0,tiers:[0,0,0,0,0,0],credit:0,
  counters:{},flags:[],wins:[],items:[],slots:{},kit:true,net:0,story:{},active:'',choices:[],choice:0,asked:0,
  milestone:[],encounter:null,battle:null,final:'',legend:false,auto:null,msg:'',rng:0}
}
export const flag=(s,k)=>{if(!s.run.flags.includes(k))s.run.flags.push(k)}
export const did=(s,k)=>s.run.flags.includes(k)
export const inc=(s,k,n=1)=>s.run.counters[k]=(s.run.counters[k]||0)+n
export const unlock=(s,k)=>{if(trial(s)===6)flag(s,"local"+k);if(!s.legacy.keys.includes(k))s.legacy.keys.push(k)}
export const earned=(s,k)=>s.legacy.keys.includes(k)&&(trial(s)!==6||did(s,'local'+k))
export const give=(s,k)=>{
 const arr=k.startsWith('CY')?s.chrome.owned:s.run.items
 if(!arr.includes(k))arr.push(k)
}
export const clinicCred=[0,0,10,15,20]
export const repGain=(s,i,n)=>n>0&&((i<4&&hasT(s,52))||(i===15&&hasT(s,55)))?Math.round(n*1.2):n
export const diplomacy=(s,j)=>j===4?5*Number(hasT(s,11))+4*Number(grade(s,4)>=3):0
export const careerXP=(s,j)=>xpRate(s,j)+20*hasT(s,71)+20*hasT(s,52)
export const pain=(s,n)=>has(s,38)?Math.round(n*.75):n
export const clinicDiscount=(s,d,id='')=>d===3&&['CY04','CY16'].includes(id)&&earned(s,'CO02')&&s.city.rep[0]>=50?10:
 clinicCred[d]&&(s.cred>=clinicCred[d]||d===2&&(s.path==='corpo'||Math.max(...s.city.rep.slice(0,4))>=40))?5:0
export const price=(s,g)=>Math.round(g.price*(1-clinicDiscount(s,g.d,g.id)/100)*(hasT(s,12)?.9:1)*([3,6].includes(benefit(s))?.9:1))
export const roll=s=>rand(s.run)*100
