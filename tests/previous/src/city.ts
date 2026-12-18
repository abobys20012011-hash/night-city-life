import {check} from './content.ts'
import {natural,mod} from './chrome.ts'
import type {Life} from './engine.ts'
export const factions=['Arasaka','Militech','Biotechnica','Kang Tao','Maelstrom','Tyger Claws','Valentinos','6th Street','Animals','Voodoo Boys','The Mox','Scavengers','NCPD','MaxTac','NetWatch','Aldecaldos']
export const districts=['Watson','Westbrook','City Center','Heywood','Santo Domingo','Pacifica','Dogtown','Badlands']
export const owners=[4,5,0,6,7,9,8,15]
export const jobs=['Стажёр|Аналитик|Директор|Глава корпорации','Ассистент|Медтех|Риппер|Легендарный риппердок','Связной|Посредник|Правая рука|Криминальный авторитет','Механик|Технолог|Конструктор|Главный инженер','Кадет|Инструктор|Офицер|Командир','Оператор|Архивист|Сетевой архитектор|Легендарный нетраннер','Продавец|Закупщик|Владелец сети|Магнат','Водитель|Проводник|Старейшина|Глава клана','Новичок|Профи|Ветеран|Легенда города','Агент|Брокер|Куратор|Влиятельный фиксер'].map(x=>x.split('|'))
export const industries=['Корпорация','Медицина','Криминал','Инженерия','Служба','Нетраннинг','Торговля','Клан','Наёмник','Фиксер']
export const stats=[3,2,4,2,0,3,4,1,0,4]
export const heatNames=['Чисто','Наблюдение','Розыск','Преследование','Корпоративная охота','Операция MaxTac']
export const reports=['Город без потрясений','Технопрорыв · сеть +10 п.п.','Кризис · зарплаты −20%','Война банд · рискованные смены +10 HEAT','Фестиваль · переговоры +10 п.п.','Утечки · скрытность +10 п.п.','Корпоративная война · местные заказы +30%','Спортивная лига · бой +10 п.п.']
export const local=['Проверить свет на рынке','Провести показ мод','Организовать форум','Устроить уличный матч','Запустить конвейер','Вернуть эфир на пляж','Провести ночной турнир','Сопроводить караван']
export const fares=[60,120,160,50,70,50,110,90]
export const danger=[2,1,0,1,2,3,4,2]
export const news=(s:Life)=>Math.floor((((s.seed^Math.imul(s.age,0x9e3779b1))>>>0)/2**32)*8)
export const heat=(s:Life)=>Math.floor(s.city.heat/20)
export const rank=(s:Life,i:number)=>Math.min(3,[3,8,16].filter((n,j)=>s.city.shifts[i]>=n&&natural(s,stats[i])+mod(s,stats[i])>=[3,5,8][j]).length)
export const names=['Мира','Тео','Вега','Лин','Рэй','Кай','Ника','Иво','Элла','Сэм']
export const roles=['Techie','Driver','Solo','Netrunner','Medtech','Fixer','Scout','Techie','Solo','Driver']
export const goals=['Собрать студию','Выиграть ралли','Открыть спортзал','Запустить радио','Открыть клинику','Собрать команду','Найти старый маяк','Построить мастерскую','Устроить турнир','Объехать пустоши']
export const affinity=[2,1,0,2,3,3,1,2,0,1]
export const childNames=['Ари','Дани','Крис']
export const skills=['Фокус','Скорость','Выносливость','Память','Чуткость','Обаяние','Наблюдательность','Изобретательность','Реакция','Стойкость']
export const chips=['Prism Cache','Soft Step','Flex Bone','Cyberdeck','Pulse Twin','Mirror Skin','Iris 01','Fine Touch','Reflex Loop','Spring']
export const people=()=>names.map((_,i)=>({bond:[10,10,10,10],last:0,crew:false,runs:0,busy:0,injured:0,lost:false}))
export const capacity=(s:Life)=>Math.min(8,2+Math.floor(s.cred/10))
export const team=(s:Life)=>s.city.contacts.filter(p=>p.crew)
export const helper=(s:Life)=>s.city.contacts[s.city.partner]
export const assist=(s:Life,kind:number)=>helper(s)?(affinity[s.city.partner]===kind?12:8):0
export function gigAfter(s:Life,outcome:number,draw:number,dangerous:boolean){
 const id=s.city.partner
 if(id<0)return ''
 s.city=structuredClone(s.city)
 const p=helper(s)
 p.last=s.age;p.runs++;p.bond[2]=clamp(p.bond[2]+4)
 if(p.bond[3]<20&&draw<.15){
  p.crew=false;s.city.partner=-1;p.bond[1]=0;s.city.heat=clamp(s.city.heat+15)
  return names[id]+' · предательство'
 }
 if(outcome===4&&dangerous&&draw>.95){
  p.lost=true;p.crew=false;s.city.partner=-1
  if(s.city.spouse===id)s.city.spouse=-1
  return names[id]+' · гибель'
 }
 if(outcome===4){
  p.injured=s.age+2;s.city.partner=-1
  return names[id]+' · травма на два хода'
 }
 return names[id]+' · помощь в заказе'
}
export const homes=['Квартира','Апартаменты','Пентхаус','Бункер']
export const prices=[7500,26000,68000,125000]
export const firms=['Клуб','Клиника','Дата-центр','Промышленный цех']
export const baseCost=[12000,22000,35000,50000]
export function ledger(s:Life){
 const c=s.city
 const rent=c.home<0?500:0
 const upkeep=(c.car?100:0)+c.staff.reduce((v,x)=>v+x*350,0)
 const lines=c.biz.map((level,i)=>{
  const disrupted=level>0&&((Math.imul(s.seed+17*i,2654435761)^Math.imul(s.age,1597334677))>>>0)%100<Math.max(2,danger[c.place]*3+heat(s)*2-(c.home===3?8:0))
  const staffed=c.staff[i]||c.managed[i]===s.age
  const gross=level&&staffed&&!disrupted?Math.round((900+i*450)*level*(news(s)===2?.65:1)):0
  return {gross,disrupted}
 })
 return {rent,upkeep,lines,profit:lines.reduce((v,x)=>v+x.gross,0),comfort:[1,4,8,10][c.home]||0}
}
export const initial=()=>({home:-1,car:false,biz:[0,0,0,0],managed:[0,0,0,0],staff:[0,0,0,0],contacts:people(),partner:-1,spouse:-1,kids:[] as {born:number,parent:number,study:number}[],place:3,heat:0,rep:Array<number>(16).fill(0),career:-1,shifts:Array<number>(10).fill(0),localAt:0,shiftAt:0,travelAt:0})
export type City=ReturnType<typeof initial>
export const valid=(n:number,max:number)=>Number.isInteger(n)&&n>=0&&n<=max
export function validateCity(s:Life){
 const c=s.city
 check(Number.isInteger(c.home)&&c.home>=-1&&c.home<=3&&typeof c.car==='boolean')
 for(const a of [c.biz,c.managed,c.staff])check(Array.isArray(a)&&a.length===4)
 check(c.biz.every((x,i)=>valid(x,3)&&valid(c.staff[i],x?1:0)&&valid(c.managed[i],x?s.age:0)))
 check(Array.isArray(c.contacts)&&c.contacts.length===names.length)
 for(const p of c.contacts){
  check(Array.isArray(p.bond)&&p.bond.length===4&&p.bond.every(v=>valid(v,100))&&valid(p.last,s.age)&&valid(p.runs,1e10)&&valid(p.busy,s.age)&&valid(p.injured,s.age+2)&&typeof p.crew==='boolean'&&typeof p.lost==='boolean')
 }
 check([c.spouse,c.partner].every(i=>Number.isInteger(i)&&i>=-1&&i<names.length))
 check(team(s).length<=capacity(s)&&(c.partner<0||helper(s).crew&&helper(s).injured<=s.age&&helper(s).busy!==s.age))
 check(Array.isArray(c.kids)&&c.kids.length<=3&&c.kids.every(k=>valid(k.born,s.age)&&k.born>=36&&valid(k.parent,names.length-1)&&valid(k.study,300)))
 check(valid(c.place,7)&&valid(c.heat,100)&&valid(c.career+1,10)&&typeof c.career==='number')
 check(Array.isArray(c.rep)&&c.rep.length===16&&c.rep.every(x=>Number.isInteger(x)&&Math.abs(x)<=100))
 check(Array.isArray(c.shifts)&&c.shifts.length===10&&c.shifts.every(x=>valid(x,s.age)))
 for(const v of [c.localAt,c.shiftAt,c.travelAt])check(valid(v,s.age))
}
export const clamp=(n:number,min=0)=>Math.max(min,Math.min(100,n))
export function localBonus(s:Life,kind:number){
 const c=s.city
 return (c.place%4===kind?(news(s)===6?30:10):0)+(c.rep[owners[c.place]]>=40?5:0)
}
export const oddsBonus=(s:Life,kind:number)=>([7,5,1,4][kind]===news(s)?10:0)-2*heat(s)
export type Deal={key:string,name:string,ap:number,fee:number,pay:number,stress:number,i:number,xp:number,reason:string,info:string,apply:(c:City)=>void}
export function deals(s:Life){
 const c=s.city,all:Deal[]=[]
 function add(key:string,name:string,apply:Deal['apply'],opts:Partial<Deal>={}){
  const a={key,name,apply,ap:1,fee:0,pay:0,stress:0,i:-1,xp:0,reason:'',info:'',...opts}
  a.reason=a.reason||(s.ap<a.ap?'Мало AP':s.cash<a.fee?'Не хватает денег':'')
  all.push(a)
 }
 const adult=s.age<36?'С 18 лет':'',teen=s.age<32?'С 16 лет':''
 const rep=(w:City,f:number,n:number)=>w.rep[f]=clamp(w.rep[f]+n,-100)
 const place=c.place,f=owners[place]
 districts.forEach((name,i)=>{
  const fee=Math.round(fares[i]*(c.rep[owners[i]]>=40?.5:1))
  add('go'+i,name,w=>{w.place=i;w.travelAt=s.age;w.heat=clamp(w.heat-5)},{
   fee:c.car?0:fee,ap:c.car&&c.travelAt!==s.age?0:1,reason:i===place?'Ты здесь':s.age<26?'С 13 лет':'',info:factions[owners[i]]+' · риск '+danger[i]+'/4 · HEAT −5'})
 })
 add('local',local[place],w=>{rep(w,f,8);w.localAt=s.age},{reason:teen||(c.localAt===s.age?'Уже выполнено':c.rep[f]<=-40?'Нужна репутация выше −40':''),pay:350+danger[place]*80,stress:Math.round((4+danger[place]*2)*.6),i:[2,4,3,0,2,3,1,1][place],xp:90,info:factions[f]+' +8 · раз за ход'})
 factions.forEach((name,i)=>{
  const change=i>=4&&i<=11?8:i>=12&&i<=14?-10:0
  add('rep'+i,name,w=>{rep(w,i,12);w.heat=clamp(w.heat+change);if(change>0)rep(w,12,-5)},{
   reason:teen||(c.rep[i]>=100?'Максимум':''),info:'Репутация +12'+(change>0?' · HEAT +8 · NCPD −5':change<0?' · HEAT −10':''),stress:2})
 })
 add('legal','Оплатить услуги посредника',w=>{w.heat=clamp(w.heat-55)},{fee:1400,reason:c.heat<40?'Доступно при HEAT от 40':'',info:'HEAT −55 · предотвращает потерю AP, если уровень упадёт ниже 60'})
 add('cool','Взять паузу',w=>{w.heat=clamp(w.heat-30)},{reason:!c.heat?'HEAT уже 0':'',info:'HEAT −30',ap:2})
 industries.forEach((name,i)=>{
  const r=rank(s,i),risky=i===2||i===8,h=risky?(news(s)===3?25:15):0
  const dept=[0,2,6,3,1,14,10,15,8,5][i]
  const pay=Math.round(([1100,1900,3500,6500][r]+i*25)*(risky?1.3:1)*(news(s)===2?.8:1))
  add('job'+i,jobs[i][r],w=>{w.career=i;w.shifts[i]++;w.shiftAt=s.age;w.heat=clamp(w.heat+h);rep(w,dept,4)},{
   ap:2,pay,i:stats[i],xp:160,stress:risky?11:7,reason:adult||(c.shiftAt===s.age?'Смена уже прошла':c.rep[dept]<=-40?'Работодатель отказал':''),
   info:industries[i]+' · '+factions[dept]+' +4'+(h?' · HEAT +'+h:'')})
 })
 c.contacts.forEach((p,i)=>{
  const [love,trust,respect,loyalty]=p.bond
  const blocked=p.lost?'Связь потеряна':p.injured>s.age?'Восстанавливается':p.busy===s.age?'На задании':''
  const meet=(w:City,by:number[])=>{
   const n=w.contacts[i];n.last=s.age;n.bond=n.bond.map((v,j)=>clamp(v+by[j]))
  }
  add('talk'+i,'Общение · '+names[i],w=>meet(w,[14,12,5,8]),{reason:p.lost?'Связь потеряна':'',stress:-4,info:'Симпатия +14 · доверие +12 · уважение +5 · верность +8'})
  add('gift'+i,'Подарок · '+names[i],w=>meet(w,[22,6,8,12]),{fee:150,reason:p.lost?'Связь потеряна':'',info:'Симпатия +22 · доверие +6 · уважение +8 · верность +12'})
  if(love>=40&&s.age>=36&&c.spouse===-1)add('date'+i,'Свидание · '+names[i],w=>meet(w,[18,16,6,10]),{fee:100,reason:blocked,stress:-8,info:'Симпатия +18 · доверие +16 · уважение +6 · верность +10'})
  if(!p.crew)add('hire'+i,'Нанять · '+names[i],w=>{w.contacts[i].crew=true;meet(w,[0,0,8,12])},{fee:450+i*40,reason:teen||blocked||(trust<30?'Нужно 30 доверия':team(s).length>=capacity(s)?'Команда заполнена':''),info:roles[i]+' · открывает совместные и отдельные заказы'})
  if(p.crew){
   add('leave'+i,'Расстаться с бойцом · '+names[i],w=>{w.contacts[i].crew=false;if(w.partner===i)w.partner=-1},{reason:blocked,info:'Освободить место в команде'})
   add('solo'+i,'Поручение · '+names[i],w=>{const n=w.contacts[i];n.busy=s.age;n.runs++;meet(w,[0,3,8,3]);if(w.partner===i)w.partner=-1},{reason:blocked,info:'Самостоятельное задание · до следующего хода',pay:490+respect*4+Math.min(400,p.runs*35)})
  }
  if(c.spouse<0)add('marry'+i,'Брак · '+names[i],w=>{w.spouse=i;meet(w,[10,10,10,10])},{reason:adult||blocked||(love<70||trust<60?'Нужно 70 симпатии и 60 доверия':''),fee:500,info:'Семейные расходы 500 €$ за ход'})
 })
 if(c.spouse>=0){
  add('divorce','Развод',w=>{w.contacts[w.spouse].bond[0]=10;w.spouse=-1},{info:'Дети остаются в семье. Расходы на них сохранятся.'})
  if(c.kids.length<3)add('child','Пополнение в семье',w=>w.kids.push({born:s.age,parent:w.spouse,study:0}),{reason:c.kids.some(k=>k.born===s.age)?'Уже было пополнение в этом ходу':'',info:'До 18 лет +300 €$ расходов за ход · +2 к максимуму Humanity'})
 }
 c.kids.forEach((k,i)=>add('study'+i,'Обучение · '+childNames[i],w=>w.kids[i].study++,{fee:200,reason:s.age-k.born>=36?'Обучение завершено':s.age-k.born<8?'С 4 лет':'',info:'Образование +1 · совместное занятие снимает стресс',stress:-5}))
 homes.forEach((name,i)=>add('home'+i,name,w=>{w.home=i},{fee:Math.max(0,prices[i]-(prices[c.home]||0)),reason:adult||(i<=c.home?'Уже куплено или улучшено':''),info:'Без аренды · стресс −'+[1,4,8,10][i]+' за ход'+(i===3?' · защита бизнеса':'')}))
 add('car','Городской электрокар',w=>{w.car=true},{fee:4900,reason:adult||(c.car?'Уже куплено':''),info:'Первая поездка за ход без AP. Проезд бесплатный, обслуживание 100 €$ за ход.'})
 firms.forEach((name,i)=>{
  const level=c.biz[i]
  add('biz'+i,name,w=>{w.biz[i]++;w.managed[i]=s.age},{fee:Math.round(baseCost[i]*(level===0?1:level*.75)),reason:adult||(level===3?'Максимальный уровень':''),info:(level?'Улучшение до ур. '+(level+1):'Открыть предприятие')+' · базовая выручка '+(900+i*450)*Math.min(level+1,3)+' €$ за ход'})
  if(level){
   add('manage'+i,'Управлять · '+name,w=>{w.managed[i]=s.age},{reason:c.staff[i]?'Есть управляющий':c.managed[i]===s.age?'Уже работает':'',info:'Запуск на текущие полгода'})
   add('staff'+i,(c.staff[i]?'Уволить':'Нанять')+' управляющего',w=>{w.staff[i]=1-w.staff[i]},{info:name+' · автоматический запуск за 350 €$ в ход'})
  }
 })
 return all
}
export function advanceCity(s:Life){
 const c=s.city
 const pressure=heat(s)>=3&&c.rep[12]<60?1:0
 for(const p of c.contacts)if(p.last&&s.age+1-p.last>6&&!p.lost)p.bond=p.bond.map(v=>clamp(v-2))
 c.heat=clamp(c.heat-5)
 return pressure
}
export function transact(s:Life,key:string){
 const d=deals(s).find(x=>x.key===key)
 check(d&&!d.reason)
 s.city=structuredClone(s.city)
 d.apply(s.city)
 s.ap-=d.ap;s.cash+=d.pay-d.fee
 const stress=Math.max(-s.stress,Math.min(100-s.stress,d.stress))||0
 s.stress+=stress
 return {fee:d.fee,cash:d.pay,stress,xp:d.xp,i:d.i,cityKey:key,label:d.name}
}

export const familyCost=(s:Life)=>(s.city.spouse>=0?500:0)+300*s.city.kids.filter(k=>s.age-k.born<36).length
