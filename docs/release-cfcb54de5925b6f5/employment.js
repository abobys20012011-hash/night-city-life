// Service is never rewritten. Credit changes promotion timing only.
export const credit=(s,i)=>Math.max(0,s.city.shifts[i]+(s.run.counters['merit'+i]||0)-(s.run.counters['delay'+i]||0))
export const activeJob=s=>s.city.career>=0&&s.city.shiftAt>=s.age-1?s.city.career:-1
export const packages=['Служебное жильё','Страховка · лечение −50%','Снаряжение · боевые заказы +5 п.п.','Импланты −10%','Страховка · лечение −50%','Снаряжение · сетевые заказы +5 п.п.','Импланты −10%','Служебное жильё','Снаряжение · боевые заказы +5 п.п.','Снаряжение · переговоры +5 п.п.','Арсенал КПП · боевые заказы +5 п.п.']
export function benefit(s){
 const i=activeJob(s)
 return i>=0&&s.city.shifts[i]>=3?i:-1
}
export function pension(s){
 const n=Math.max(...s.city.shifts)
 return s.age>=100&&n>=30?Math.min(4200,1200+60*(n-30)):0
}
export const toolsBonus=(s,kind)=>({2:0,5:2,8:0,9:3,10:0})[benefit(s)]===kind?5:0
export const employers=[0,2,6,3,1,14,10,15,8,5,16]
export const rivals=[1,3,5,2,12,9,6,7,11,4,1]
export const company=(s,i)=>s.run.counters['switch'+i]?rivals[i]:employers[i]
export const blockedUntil=(s,i)=>s.run.counters['fired'+i]||0
export const strikes=(s,i)=>s.run.counters['strikes'+i]||0
export const suspension=(s,i)=>Math.max(0,(s.run.counters['down'+i]||0)-s.city.shifts[i])
