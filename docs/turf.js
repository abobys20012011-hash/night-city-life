import {check} from './content.js'
import {owners,districts,factions} from './city.js'

export const crews=['Красный шум','Ночной эфир','Нулевой квартал']
export const ranks=['Вне банды','Новичок','Бригадир','Капитан']
export const locals=[
 ['Руна','механик','собирает дроны'],['Воск','медик','дежурит в клинике'],
 ['Пиксель','разведчица','продаёт карты'],['Гранит','охранник','сопровождает груз'],
 ['Сова','водитель','возит курьеров'],['Клин','техник','чинит сеть'],
 ['Индиго','стрелок','работает в клубе'],['Маяк','связист','ищет пропавших']]
const events=[
 ['Блэкаут','Спрос на резервное питание',-12,32],
 ['Забастовка в порту','Не хватает перевозчиков',-8,25],
 ['Фестиваль крыш','Наплыв гостей',12,12],
 ['Обвал рынка чипов','Срочные поставки электроники',-15,35],
 ['Строительный бум','Подрядчики ищут охрану',10,20],
 ['Ночь гонок','Команды скупают запчасти',6,18]]
const mine=17
function roll(s,k,n){
 let x=s.seed^Math.imul(s.age,2654435761)^Math.imul(k,1597334677)
 x=Math.imul(x^(x>>>16),0x45d9f3b)
 return ((x^(x>>>16))>>>0)%n
}
export function turf(s){
 return s.run.turf??{name:-1,map:[...owners],bank:0,raid:0,guard:0,issue:-1,feed:[],
  people:locals.map((_,i)=>({zone:i,skill:1,rank:0,trust:65}))}
}
export const ownerName=(t,z)=>t.map[z]===mine?crews[t.name]:factions[t.map[z]]
export function economy(s){
 const [title,detail,rate,bonus]=events[roll(s,8,events.length)]
 return {title,detail,rate,bonus,zone:roll(s,9,8)}
}
export function demand(s,z){
 if(!s.run.turf)return 0
 const e=economy(s)
 return e.zone===z?e.bonus:roll(s,100+z,4)*4
}
const strength=p=>p.rank?4*p.rank+p.skill+Math.floor(p.trust/25):0
const resistance=[12,19,42,16,24,28,50,21]
export function report(s,t=turf(s)){
 const z=roll(s,1,8),rivals=[0,1,3,4,5,6,7,8,9,10,11,15,16].filter(f=>f!==t.map[z])
 const foe=rivals[roll(s,2,rivals.length)],force=10+roll(s,3,43)
 const team=t.people.filter(p=>p.rank),count=t.map.filter(x=>x===mine).length
 const power=5+team.reduce((v,p)=>v+strength(p),0)
 const defense=t.map[z]===mine?Math.floor(power/Math.max(1,count))+(t.guard===s.age?45:0):resistance[z]+roll(s,4,13)
 const income=t.map.reduce((v,f,i)=>v+(f===mine?Math.round((700+resistance[i]*34)*(100+demand(s,i))/100):0),0)
 return {z,foe,force,defense,power,count,income,team:team.length}
}
function note(t,msg){t.feed.unshift(msg);t.feed.length=Math.min(8,t.feed.length)}
// Settle the forecast shown BEFORE the player advances six months.
export function advanceTurf(s,old){
 if(s.age<32)return
 const t=s.run.turf=turf(s)
 if(old.age<32)return
 const {z,foe,force,defense,income}=report(old,t)
 t.bank=Math.min(99999999,t.bank+income)
 if(force>defense)t.map[z]=foe
 note(t,districts[z]+' · '+(force>defense?'захватили '+factions[foe]:'оборону держит '+ownerName(t,z)))
 if(t.issue>=0){t.people[t.issue].trust-=35;t.issue=-1}
 t.people.forEach((p,i)=>{
  if(!p.rank){
   p.zone=(p.zone+1+roll(s,21+i,7))%8
   p.skill=Math.min(6,p.skill+(roll(s,33+i,3)===0?1:0))
   p.trust=Math.min(65,p.trust+10)
   return
  }
  p.trust=Math.max(0,p.trust-2)
  if(p.trust<25){
   p.rank=0
   const loss=Math.floor(t.bank/3)
   t.bank-=loss
   note(t,locals[i][0]+' предаёт банду · потеряно '+loss+' €$')
  }
 })
 const ids=t.people.flatMap((p,i)=>p.rank?[i]:[])
 if(ids.length>=2&&roll(s,44,4)===0){
  t.issue=ids[roll(s,45,ids.length)]
  note(t,locals[t.issue][0]+' оспаривает долю добычи')
 }
}
export function orders(s,t=turf(s)){
 const list=[],z=s.city.place,{power,team,z:target}=report(s,t)
 function add(id,label,ap,cost,reason,run){
  list.push({id,label,ap,cost,reason:reason||(s.ap<ap?'Мало AP':s.cash<cost?'Мало денег':''),run})
 }
 if(!s.run.turf&&s.age>=32)add('sync','Подключить рынок города',0,0,'',()=>'Рынок подключён')
 if(t.name<0){
  crews.forEach((name,i)=>add('found'+i,name,1,3000,s.age<36?'С 18 лет':s.cred<5?'Нужно 5 Cred':'',()=>{t.name=i;return 'Основана банда «'+name+'»'}))
  return list
 }
 if(t.issue>=0){
  const p=t.people[t.issue]
  add('talk','Выслушать обе стороны',1,0,'',()=>{p.trust=Math.min(100,p.trust+5);t.issue=-1;return 'Спор решён · доверие +5'})
  add('bonus','Выплатить долю',0,1200,'',()=>{p.trust=Math.min(100,p.trust+20);t.issue=-1;return 'Спор решён · доверие +20'})
 }
 if(t.map[z]!==mine)add('take','Захватить '+districts[z]+' · сила '+power+'/'+resistance[z],2,1500,
  !team?'Нужен участник':t.raid===s.age?'Один захват за ход':power<resistance[z]?'Усиль банду':'',()=>{
   const f=t.map[z]
   s.city.rep[f]=Math.max(-100,s.city.rep[f]-15)
   s.city.heat=Math.min(100,s.city.heat+12)
   t.map[z]=mine;t.raid=s.age
   return districts[z]+' под контролем · '+factions[f]+' −15 · HEAT +12'
  })
 if(t.map[target]===mine)add('guard','Усилить оборону · +45',1,500,t.guard===s.age?'Уже усилена':'',()=>{t.guard=s.age;return 'Выставлена охрана · '+districts[target]})
 add('cash','Забрать '+t.bank+' €$',0,0,!t.bank?'Касса пуста':'',()=>{const v=t.bank;t.bank=0;s.cash+=v;return 'Доход районов · '+v+' €$'})
 t.people.forEach((p,i)=>{
  const name=locals[i][0]
  if(!p.rank)add('hire'+i,'Нанять',1,500+100*p.skill,p.zone!==z?'Нужно приехать':p.trust<50?'Не доверяет':'',()=>{
   p.rank=1;return name+' вступает в банду'
  })
  else{
   if(p.rank<3)add('rank'+i,'Повысить',1,1500*p.rank,p.trust<50?'Доверие от 50':'',()=>{
    p.rank++;p.trust=Math.min(100,p.trust+15);return name+' · '+ranks[p.rank]
   })
   add('bond'+i,'Доверие +30',0,650,p.trust===100?'Максимум':'',()=>{
    p.trust=Math.min(100,p.trust+30);return name+' · доверие '+p.trust
   })
  }
 })
 return list
}
export function turfAct(s,key){
 const t=turf(s),a=orders(s,t).find(o=>'turf:'+o.id===key)
 check(a&&!a.reason)
 s.run.turf=t
 s.ap-=a.ap;s.cash-=a.cost
 s.run.msg=a.run()
 note(t,s.run.msg)
}
export function validateTurf(s){
 const t=s.run.turf
 if(t===undefined)return
 const int=(v,n,min=0)=>Number.isInteger(v)&&v>=min&&v<=n
 check(t&&s.age>=32&&int(t.name,2,-1)&&int(t.bank,99999999)&&int(t.guard,s.age)&&int(t.raid,s.age))
 check(Array.isArray(t.map)&&t.map.length===8&&t.map.every(x=>int(x,t.name<0?16:17)))
 check(Array.isArray(t.people)&&t.people.length===8&&t.people.every(p=>p&&int(p.zone,7)&&int(p.skill,6,1)&&int(p.rank,t.name<0?0:3)&&int(p.trust,100)))
 check(int(t.issue,7,-1)&&(t.issue===-1||t.people[t.issue].rank>0))
 check(Array.isArray(t.feed)&&t.feed.length<=8&&t.feed.every(v=>typeof v==='string'&&v.length<=150&&!/[<>&]/.test(v)))
}
