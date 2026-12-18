// 0.1 draft. Arrays always follow the attributes order.
export const attributes=['BODY','REF','TECH','INT','COOL']
export const paths={
 street:{name:'Street Kid',focus:'COOL',stats:[2,2,1,1,3]},
 nomad:{name:'Nomad',focus:'TECH',stats:[2,2,3,1,1]},
 corpo:{name:'Corpo',focus:'INT',stats:[1,1,2,3,2]}
}
export const families={common:[60,50],uncommon:[25,125],rare:[11,350],epic:[3.5,750],legendary:[.5,1500]}
export const traits:Record<string,Record<string,number>>={
 diligent:{xp:5},fast:{REF:1},strong:{BODY:1},charming:{COOL:1},inventor:{TECH:1},bright:{INT:1},
 calm:{stress:-1},sensitive:{stress:1},focused:{xp:15,stress:1},earner:{pay:25},sleepy:{xp:-5,rest:4},resilient:{rest:3}
}
// stat index, base XP, stress, money, minimum age
export const actions:Record<string,number[]>={
 study:[3,100,4,0,8],sport:[0,100,3,0,8],help:[2,80,2,15,8],friends:[4,80,-3,0,8],game:[1,90,2,0,8],rest:[-1,0,-12,0,8],work:[4,40,6,120,13]
}
export const limits={max:20,log:100,rest:7,ap:[[13,3],[16,4],[18,5],[41,6],[56,5],[71,4],[Infinity,3]]}
export function check(ok:unknown):asserts ok{if(!ok)throw Error('invalid')}
export function validate(){
 for(const {stats,focus} of Object.values(paths))check(stats.length===5&&stats.every(n=>n>=1&&n<=4)&&attributes.includes(focus))
 check(Object.values(families).reduce((s,[w])=>s+w,0)===100)
 for(const [w,m] of Object.values(families))check(w>0&&m>=0)
 for(const [k,v] of Object.entries(traits))check(/^[a-z]+$/.test(k)&&Object.entries(v).every(([a,n])=>[...attributes,'xp','stress','pay','rest'].includes(a)&&Number.isInteger(n)))
 for(const [i,x,s,m,a] of Object.values(actions))check(i>=-1&&i<5&&x>=0&&Math.abs(s)<=100&&m>=0&&a>=8)
}
validate()

// 0.2.1 provisional half-year prices and pay per AP.
export const economy={adult:18,needs:300,rent:500,work:400,perCool:20,shortStress:12}
check(Object.values(economy).every(v=>Number.isSafeInteger(v)&&v>0))

export const tension={gig:[2,5,7,8,12],episode:3,install:6}
