import {economy,demand,ownerName} from './turf.ts'
import {property,ties} from './perks2.ts'
import {credit,benefit,suspension,blockedUntil,company} from './employment.ts'
import {flag,repGain,careerXP,hasT,stressCost,teamPower,maxLevel,xpRate} from './rules.ts'
import {check} from './content.ts'
import {natural,mod} from './chrome.ts'
import type {Life} from './engine.ts'
export const factions=['Arasaka','Militech','Biotechnica','Kang Tao','Maelstrom','Tyger Claws','Valentinos','6th Street','Animals','Voodoo Boys','The Mox','Scavengers','NCPD','MaxTac','NetWatch','Aldecaldos','BARGHEST']
export const districts=['Watson','Westbrook','City Center','Heywood','Santo Domingo','Pacifica','Dogtown','Badlands']
export const owners=[4,5,0,6,7,9,16,15]
function patron(s,i){const f=s.run.turf?.map[i];return f===undefined||f===17?owners[i]:f}
export const jobs=['Стажёр|Аналитик|Директор|Глава корпорации','Ассистент|Медтех|Риппер|Легендарный риппердок','Связной|Посредник|Правая рука|Криминальный авторитет','Механик|Технолог|Конструктор|Главный инженер','Кадет|Инструктор|Офицер|Командир','Оператор|Архивист|Сетевой архитектор|Легендарный нетраннер','Продавец|Закупщик|Владелец сети|Магнат','Водитель|Проводник|Старейшина|Глава клана','Новичок|Профи|Ветеран|Легенда города','Агент|Брокер|Куратор|Влиятельный фиксер','Щенок|Пёс|Гончая|Цербер'].map(x=>x.split('|'))
export const industries=['Корпорация','Медицина','Криминал','Инженерия','Служба','Нетраннинг','Торговля','Клан','Наёмник','Фиксер','BARGHEST · Догтаун']
export const stats=[3,2,4,2,0,3,4,1,0,4,0]
export const heatNames=['Чисто','Наблюдение','Розыск','Преследование','Корпоративная охота','Операция MaxTac']
export const reports=['Город без потрясений','Технопрорыв · сеть +10 п.п.','Кризис · зарплаты −20%','Война банд · рискованные смены +10 HEAT','Фестиваль · переговоры +10 п.п., без комиссии сети','Утечки · скрытность +10 п.п.','Корпоративная война · местные заказы +30%','Спортивная лига · бой +10 п.п.']
export const local=['Проверить свет на рынке','Провести показ мод','Организовать форум','Устроить уличный матч','Запустить конвейер','Вернуть эфир на пляж','Восстановить КПП BARGHEST','Сопроводить караван']
export const fares=[60,120,160,50,70,50,110,90]
export const danger=[2,1,0,1,2,3,4,2]
export const news=(s:Life)=>Math.floor((((s.seed^Math.imul(s.age,0x9e3779b1))>>>0)/2**32)*8)
export const heat=(s:Life)=>Math.floor(s.city.heat/20)
export const rank=(s:Life,i:number)=>Math.max(0,[3,8,16].filter((n,j)=>credit(s,i)>=n&&natural(s,stats[i])+mod(s,stats[i])>=[3,5,8][j]).length-Number(suspension(s,i)>0))
export const names=['Мира','Тео','Вега','Лин','Рэй','Кай','Ника','Иво','Элла','Сэм']
export const roles=['Techie','Driver','Solo','Netrunner','Medtech','Fixer','Scout','Techie','Solo','Driver']
export const goals=['Собрать студию','Выиграть ралли','Открыть спортзал','Запустить радио','Открыть клинику','Собрать команду','Найти старый маяк','Построить мастерскую','Устроить турнир','Объехать пустоши']
export const affinity=[2,1,0,2,3,3,1,2,0,1]
export const childNames=['Ари','Дани','Крис']
export const skills=['Фокус','Скорость','Выносливость','Память','Чуткость','Обаяние','Наблюдательность','Изобретательность','Реакция','Стойкость']
export const chips=['Prism Cache','Soft Step','Flex Bone','Cyberdeck','Pulse Twin','Mirror Skin','Iris 01','Fine Touch','Reflex Loop','Spring']
export const people=()=>names.map((_,i)=>({bond:[10,10,10,10],last:0,crew:false,runs:0,busy:0,injured:0,lost:false}))
export const capacity=(s:Life)=>Math.min(8,2+Number(property(s,2))+Math.floor(s.cred/10))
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
  if(!s.end)flag(s,'trait0')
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
export const prices=[8500,28500,72000,125000]
export const firms=['Клуб','Клиника','Дата-центр','Промышленный цех']
export const baseCost=[15000,27000,43000,62000]
const revenues=[[0,1000,2200,4750],[0,1550,3650,8250],[0,2250,5400,11900],[0,2850,7400,16200]]
const wages=[0,350,550,900]
export function ledger(s:Life){
 const c=s.city
 const rent=c.home<0&&![0,7].includes(benefit(s))?500-50*(s.perks.rent||0):0
 const upkeep=900*property(s,3)+(c.car?100:0)+c.staff.reduce((v,x,i)=>v+x*wages[c.biz[i]],0)
 // A cut of managed revenue only, waived on festival days.
 const managers=c.staff.filter(Boolean).length
 const commission=news(s)===4||s.run.counters.audit===s.age?0:Math.max(0,managers-1)*(property(s,3)?5:14)
 const lines=c.biz.map((level,i)=>{
  const disrupted=level>0&&((Math.imul(s.seed+17*i,2654435761)^Math.imul(s.age,1597334677))>>>0)%100<Math.max(2,danger[c.place]*3+heat(s)*2-(c.home===3?8:0))
  const staffed=c.staff[i]||c.managed[i]===s.age
  const activeRevenue=level===3&&s.run.counters.audit===s.age&&news(s)!==4?[6200,10800,15900,21600][i]:revenues[i][level]
  const gross=level&&staffed&&(!disrupted||property(s,3))?Math.round((s.run.turf?1+economy(s).rate/100:1)*(disrupted?.6:1)*activeRevenue*(news(s)===2?.65:1)*(1+.05*(s.perks.profit||0)+.2*hasT(s,22))):0
  return {gross,disrupted,wage:c.staff[i]*wages[level]}
 })
 // Recompute in descending order so that hiring order cannot change the bill.
 const managed=lines.filter((_,i)=>c.staff[i]).sort((a,b)=>(b.gross-b.wage)-(a.gross-a.wage))
 let bill=0,total=0
 managed.forEach((v,i)=>{
  total+=v.gross
  const proposed=Math.round(total*i*(commission?(property(s,3)?5:14):0)/100)
  const extra=Math.min(proposed-bill,Math.floor(Math.max(0,v.gross-v.wage)*.75))
  bill+=extra;v.gross-=extra
 })
 return {rent,commission,commissionPaid:bill,upkeep,lines,profit:Math.round(lines.reduce((v,x)=>v+x.gross,0)+Math.max(0,lines.reduce((v,x)=>v+x.gross,0)-upkeep)*(.15*hasT(s,51)+.3*hasT(s,54)+.1*hasT(s,56))),comfort:c.home<0?0:[1,4,8,10][c.home]+2*(s.perks.home||0)}
}
export const initial=()=>({home:-1,car:false,biz:[0,0,0,0],managed:[0,0,0,0],staff:[0,0,0,0],contacts:people(),partner:-1,spouse:-1,kids:[] as {born:number,parent:number,study:number}[],place:3,heat:0,rep:Array<number>(17).fill(0),career:-1,shifts:Array<number>(11).fill(0),localAt:0,shiftAt:0,travelAt:0})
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
 check(valid(c.place,7)&&valid(c.heat,100)&&valid(c.career+1,11)&&typeof c.career==='number')
 check(Array.isArray(c.rep)&&c.rep.length===17&&c.rep.every(x=>Number.isInteger(x)&&Math.abs(x)<=100))
 check(Array.isArray(c.shifts)&&c.shifts.length===11&&c.shifts.every(x=>valid(x,s.age)))
 for(const v of [c.localAt,c.shiftAt,c.travelAt])check(valid(v,s.age))
}
export const clamp=(n:number,min=0)=>Math.max(min,Math.min(100,n))
export function localBonus(s:Life,kind:number){
 const c=s.city
 return (c.place%4===kind?frontBonus(s)+4*(s.perks.district||0)+(news(s)===6?30:10):0)+(c.rep[patron(s,c.place)]>=40?5:0)
}
export const oddsBonus=(s:Life,kind:number)=>([7,5,1,4][kind]===news(s)?10:0)-2*heat(s)
export type Deal={key:string,name:string,ap:number,fee:number,pay:number,stress:number,i:number,xp:number,reason:string,info:string,apply:(c:City)=>void}
export function deals(s:Life){
 const c=s.city,all:Deal[]=[]
 function add(key:string,name:string,apply:Deal['apply'],opts:Partial<Deal>={}){
  const a={key,name,apply,ap:1,fee:0,pay:0,stress:0,i:-1,xp:0,reason:'',info:'',...opts}
  if(key.startsWith('solo'))a.pay=Math.round(a.pay*teamPower(s))
  a.stress=stressCost(s,a.stress)
  a.reason=a.reason||(s.ap<a.ap?'Мало AP':s.cash<a.fee?'Не хватает денег':'')
  if(a.i>=0&&a.xp){
   const bonus=key.startsWith('job')?careerXP(s,a.i):xpRate(s,a.i)
   a.xp=s.stats[a.i]>=maxLevel(s)?0:Math.round(a.xp*(1+bonus/100))
  }
  all.push(a)
 }
 const adult=s.age<36?'С 18 лет':'',teen=s.age<32?'С 16 лет':''
 const rep=(w:City,f:number,n:number)=>w.rep[f]=clamp(w.rep[f]+repGain(s,f,n),-100)
 const place=c.place,f=patron(s,place)
 districts.forEach((name,i)=>{
  const fee=Math.round(fares[i]*(c.rep[patron(s,i)]>=40?.5:1))
  add('go'+i,name,w=>{w.place=i;w.travelAt=s.age;w.heat=clamp(w.heat-5)},{
   fee:c.car?0:fee,ap:c.car&&c.travelAt!==s.age?0:1,reason:i===place?'Ты здесь':s.age<26?'С 13 лет':'',info:(s.run.turf?ownerName(s.run.turf,i):factions[owners[i]])+' · риск '+danger[i]+'/4 · HEAT −5'})
 })
 add('local',local[place],w=>{rep(w,f,8);w.localAt=s.age},{reason:teen||(c.localAt===s.age?'Уже выполнено':c.rep[f]<=-40?'Нужна репутация выше −40':''),pay:740+danger[place]*125,stress:Math.round((4+danger[place]*2)*.6),i:[2,4,3,0,2,3,2,1][place],xp:145,info:factions[f]+' +'+repGain(s,f,8)+' · раз за ход'})
 factions.forEach((name,i)=>{
  const change=i>=4&&i<=11?8:i>=12&&i<=14?-10:0
  add('rep'+i,name,w=>{rep(w,i,12);w.heat=clamp(w.heat+change);if(change>0)rep(w,12,-5)},{
   reason:teen||(i===16&&place!==6?'Только в Догтауне':c.rep[i]>=100?'Максимум':''),info:'Репутация +'+repGain(s,i,12)+(change>0?' · HEAT +8 · NCPD −5':change<0?' · HEAT −10':''),stress:2})
 })
 add('legal','Оплатить услуги посредника',w=>{w.heat=clamp(w.heat-55)},{fee:1400,reason:c.heat<40?'Доступно при HEAT от 40':'',info:'HEAT −55 · предотвращает потерю AP, если уровень упадёт ниже 60'})
 add('cool','Взять паузу',w=>{w.heat=clamp(w.heat-30)},{reason:!c.heat?'HEAT уже 0':'',info:'HEAT −30',ap:2})
 industries.forEach((name,i)=>{
  const r=rank(s,i),risky=i===2||i===8||i===10,h=risky?(news(s)===3?25:15):0
  const dept=company(s,i),reliable=!risky&&c.rep[dept]>=50
  const seniority=r===3?Math.max(0,Math.min(64,c.shifts[i]-15))*225:0
  const skill=r===3?Math.max(0,s.stats[stats[i]]-8)*870:0
  const rate=Math.round(([1850,3750,7050,11200][r]+i*25+seniority+skill)*(1+.1*(s.perks.salary||0)+.25*hasT(s,51))*(risky?1.3:reliable?1.1:1)*(news(s)===2?.8:1))
  const pay=(s.run.counters['premium'+i]||0)>c.shifts[i]?Math.round(rate*1.1):rate
  add('job'+i,jobs[i][r],w=>{w.career=i;w.shifts[i]++;w.shiftAt=s.age;w.heat=clamp(w.heat+h);rep(w,dept,4)},{
   ap:2,pay,i:stats[i],xp:[205,265,350,455][r],stress:risky?9:6,reason:adult||(i===10&&place!==6?'Смена только в Догтауне':blockedUntil(s,i)>s.age?'Повторный найм через '+(blockedUntil(s,i)-s.age)*6+' мес.':c.shiftAt===s.age?'Смена уже прошла':c.rep[dept]<=-40?'Работодатель отказал':''),
   info:industries[i]+(reliable?' · репутация +10% к ставке':'')+(r===3?' · за стаж и навык +'+(seniority+skill)+' €$ к ставке':'')+' · '+factions[dept]+' +'+repGain(s,dept,4)+(h?' · HEAT +'+h:'')})
 })
 c.contacts.forEach((p,i)=>{
  const [love,trust,respect,loyalty]=p.bond
  const blocked=p.lost?'Связь потеряна':p.injured>s.age?'Восстанавливается':p.busy===s.age?'На задании':''
  const meet=(w:City,by:number[])=>{
   const n=w.contacts[i];n.last=s.age;n.bond=n.bond.map((v,j)=>clamp(v+ties(s,by[j])))
  }
  const describe=(values:number[])=>values.map((v,j)=>['Симпатия','доверие','уважение','верность'][j]+' +'+Math.min(100-p.bond[j],ties(s,v))).join(' · ')
  add('talk'+i,'Общение · '+names[i],w=>meet(w,[14,12,5,8]),{reason:blocked,stress:-4,info:describe([14, 12, 5, 8])})
  add('gift'+i,'Подарок · '+names[i],w=>meet(w,[22,6,8,12]),{fee:150,reason:blocked,info:describe([22, 6, 8, 12])})
  if(love>=40&&s.age>=36&&c.spouse===-1)add('date'+i,'Свидание · '+names[i],w=>meet(w,[18,16,6,10]),{fee:100,reason:blocked,stress:-8,info:describe([18, 16, 6, 10])})
  if(!p.crew)add('hire'+i,'Нанять · '+names[i],w=>{w.contacts[i].crew=true;meet(w,[0,0,8,12])},{fee:450+i*40,reason:teen||blocked||(trust<30?'Нужно 30 доверия':team(s).length>=capacity(s)?'Команда заполнена':''),info:roles[i]+' · открывает совместные и отдельные заказы'})
  if(p.crew){
   add('leave'+i,'Расстаться с бойцом · '+names[i],w=>{w.contacts[i].crew=false;if(w.partner===i)w.partner=-1},{reason:blocked,info:'Освободить место в команде'})
   add('solo'+i,'Поручение · '+names[i],w=>{const n=w.contacts[i];n.busy=s.age;n.runs++;meet(w,[0,3,8,3]);if(w.partner===i)w.partner=-1},{reason:blocked,info:'Самостоятельное задание · до следующего хода',pay:750+respect*8+Math.min(1850,p.runs*85)})
  }
  if(c.spouse<0)add('marry'+i,'Брак · '+names[i],w=>{w.spouse=i;meet(w,[10,10,10,10])},{reason:adult||blocked||(love<70||trust<60?'Нужно 70 симпатии и 60 доверия':''),fee:500,info:'Семейные расходы 500 €$ за ход'})
 })
 if(c.spouse>=0){
  add('divorce','Развод',w=>{w.contacts[w.spouse].bond[0]=10;w.spouse=-1},{info:'Дети остаются в семье. Расходы на них сохранятся.'})
  if(c.kids.length<3)add('child','Пополнение в семье',w=>w.kids.push({born:s.age,parent:w.spouse,study:0}),{reason:c.kids.some(k=>k.born===s.age)?'Уже было пополнение в этом ходу':'',info:'До 18 лет +300 €$ расходов за ход · +2 к максимуму Humanity'})
 }
 c.kids.forEach((k,i)=>add('study'+i,'Обучение · '+childNames[i],w=>w.kids[i].study++,{fee:150,reason:s.age-k.born>=36?'Обучение завершено':s.age-k.born<8?'С 4 лет':'',info:'Образование +1 · совместное занятие снимает стресс',stress:-7}))
 homes.forEach((name,i)=>add('home'+i,name,w=>{w.home=i},{fee:Math.max(0,prices[i]-(prices[c.home]||0)),reason:adult||(i<=c.home?'Уже куплено или улучшено':''),info:'Без аренды · стресс −'+[1,4,8,10][i]+' за ход'+(i===3?' · защита бизнеса':'')}))
 add('car','Городской электрокар',w=>{w.car=true},{fee:4900,reason:adult||(c.car?'Уже куплено':''),info:'Первая поездка за ход без AP. Проезд бесплатный, обслуживание 100 €$ за ход.'})
 if(c.staff.filter(Boolean).length>1){
  const b=ledger(s)
  const full=ledger({...s,run:{...s.run,counters:{...s.run.counters,audit:s.age}}})
  const net=full.profit-b.profit
  add('audit','Провести ревизию сети',()=>{},{ap:2,reason:!net?'Экономии нет':'',info:'Снять комиссию и повысить выручку предприятий III уровня до конца хода · сейчас +'+net+' €$ к прогнозу'})
 }
 firms.forEach((name,i)=>{
  const level=c.biz[i]
  add('biz'+i,name,w=>{w.biz[i]++;w.managed[i]=s.age},{fee:Math.round(baseCost[i]*[1,1.1,2.65,0][level]),reason:adult||(level===3?'Максимальный уровень':''),info:(level?'Улучшение до ур. '+(level+1):'Открыть предприятие')+' · базовая выручка '+revenues[i][Math.min(3,level+1)]+' €$ за ход · управляющий '+wages[Math.min(3,level+1)]+' €$'})
  if(level){
   add('manage'+i,'Управлять · '+name,w=>{w.managed[i]=s.age},{reason:c.staff[i]?'Есть управляющий':c.managed[i]===s.age?'Уже работает':'',info:'Запуск на текущие полгода'})
   add('staff'+i,(c.staff[i]?'Уволить':'Нанять')+' управляющего',w=>{w.staff[i]=1-w.staff[i]},{info:name+' · зарплата '+wages[level]+' €$ · изменение чистого дохода за ход '+(()=>{
    const next=ledger({...s,city:{...c,staff:c.staff.map((x,j)=>j===i?1-x:x)}}),now=ledger(s)
    const delta=next.profit-next.upkeep-now.profit+now.upkeep
    return (delta>0?'+':'')+delta+' €$'
   })()})
  }
 })
 return all
}
export const grace=(c,p)=>p.crew||p===c.contacts[c.spouse]?12:8
export function advanceCity(s:Life){
 const c=s.city
 const pressure=heat(s)>=3&&c.rep[12]<60?1:0
 for(const p of c.contacts)if(p.last&&s.age+1-p.last>grace(c,p)&&!p.lost)p.bond=p.bond.map(v=>clamp(v-2))
 c.heat=clamp(c.heat-5)
 return pressure
}
export function transact(s:Life,key:string){
 const d=deals(s).find(x=>x.key===key)
 check(d&&!d.reason)
 s.city=structuredClone(s.city)
 d.apply(s.city)
 if(key==='audit')s.run.counters.audit=s.age
 s.ap-=d.ap;s.cash+=d.pay-d.fee
 const stress=Math.max(-s.stress,Math.min(100-s.stress,d.stress))||0
 s.stress+=stress
 return {fee:d.fee,cash:d.pay,stress,xp:d.xp,i:d.i,cityKey:key,label:d.name}
}

export const familyCost=(s:Life)=>(s.city.spouse>=0?500:0)+300*s.city.kids.filter(k=>s.age-k.born<36).length

// A district changes every three years. Support locks in the outcome for this cycle.
export function conflict(s:Life){
 if(s.age<36)return null
 const cycle=Math.floor((s.age-36)/6),phase=(s.age-36)%6
 const area=((s.seed>>>0)+cycle*3)%8
 const sides=[owners[area],[5,4,1,7,6,14,15,16][area]]
 const n=s.run.counters
 const backing=n.front===cycle+1?n.side||0:0
 const winner=sides[backing?backing-1:((s.seed>>>5)+cycle)%2]
 return {area,sides,phase,cycle,backing,winner,left:phase<2?2-phase:6-phase}
}
export function frontBonus(s:Life){
 const f=conflict(s)
 if(!f||f.area!==s.city.place)return 0
 return f.phase<2?12:f.backing?15:s.city.rep[f.winner]>=20?8:0
}

// Headline, story, opening, two leads, two delayed reports, two endings.
export const streets=[
 ['Ночные смены остались без транспорта','Последний рейс','Водитель Джун нашла в депо автобус, списанный вместе с людьми в салоне. Камера ещё пишет.','Вывести пассажиров через сервисный тоннель','Передать запись Maelstrom','Спасённые водители составили карту слепых зон. Джун просит решить судьбу автобуса.','Maelstrom нашли автора поддельной накладной. В счёт долга он отдал депо.','Вернуть ночной маршрут','Открыть грузовую линию'],
 ['Отели скупают частные записи','Номер 404','Горничная Мэй нашла архив гостей, которых отель отказывается признавать. К утру этаж снесут.','Спрятать гостей в театре','Отдать ключи Tyger Claws','Гости узнали среди актёров директора отеля. Теперь у Мэй есть его пропуск.','Когти вскрыли сейф директора. Внутри оказались права на весь этаж.','Устроить убежище за кулисами','Сдавать этаж под закрытые встречи'],
 ['На бирже остановились торги','Лишняя минута','Все часы биржи отстают ровно на минуту. За это время со счетов уборщиков уходит зарплата.','Заменить ведомость до списания','Показать сбой аудитору Arasaka','Уборщики вернули деньги и нашли в подвале старый терминал расчётов.','Аудитор занял место уволенного начальника и предложил доступ к торгам.','Сохранить окно для тайных входов','Ввести комиссию за срочные сделки'],
 ['Квартал защищает старые мастерские','Под слоем краски','На стене автомастерской проступили имена жильцов, выселенных по поддельным договорам.','Снять копии для семей','Попросить Valentinos найти нотариуса','Семьи выиграли дело и подарили мастерской соседний гараж.','Нотариус отказался от претензий. Ключи от гаража принесли в бар.','Связать дворы потайным проходом','Запустить кузовной цех'],
 ['Заводы переходят на резервное питание','Третья смена','За забором закрытой фабрики каждую ночь запускается сборочная линия. Внутри заперты техники.','Обесточить ворота','Вызвать патруль 6th Street','Техники вышли сами и вынесли чертежи подземной сети.','Патруль освободил цех и оставил тебе пульт управления.','Настроить пропуска для своих','Наладить выпуск запчастей'],
 ['Пляж ловит сигнал с затонувшей вышки','Глубокая волна','Рация спасателя передаёт голоса исчезнувшей команды. Сигнал идёт из серверной под пирсом.','Оповестить родных по закрытой линии','Открыть канал Voodoo Boys','Семьи опознали голоса. Это предупреждения о засадах, записанные за день до шторма.','Нетраннеры подняли буфер вышки. В нём остались маршруты контрабандистов.','Раздать приёмники дозорным','Продавать прогнозы перевозчикам'],
 ['На стадионе закрыли все ворота','Сектор без номеров','Врач прячет раненых под трибуной. На выходе сканируют браслеты, а их сектор стёрт из базы.','Провести людей через раздевалки','Согласовать коридор с BARGHEST','Пациенты вернулись чинить клинику. Один из них нашёл старую схему обхода КПП.','Командир снял оцепление в обмен на дежурства врача. Пустой сектор снова открыли.','Оставить коридор для эвакуации','Открыть склад медикаментов'],
 ['Караваны ищут объезд солончаков','Сухой колодец','На дне высохшего колодца мигает маяк пропавшей цистерны. Следы колёс обрываются у скалы.','Вывести водителя по следам маяка','Передать координаты Aldecaldos','Водитель показал тоннель в скале. За ним целая стоянка брошенных машин.','Клан расчистил завал и нашёл подземную станцию заправки.','Спрятать в тоннеле запасные машины','Пустить через станцию караваны']
]
export const hotspot=s=>(s.seed%8+Math.floor(s.age/2))%8
export function streetOffer(s,g){
 const z=g.zone
 if(z===undefined)return {zonePay:0,zoneChance:0,lock:''}
 const p=s.run.blocks?.[z],f=s.run.turf?.map[z]??owners[z]
 const lock=g.gate==='F'&&f!==17&&s.city.rep[f]<20?factions[f]+' ≥ 20':({S:['street','Стриткид'],C:['corpo','Корпо'],N:['nomad','Номад']}[g.gate]||[] )
 return {zonePay:demand(s,z)+(hotspot(s)===z?15:0)+(p?.end===1?12:0),zoneChance:p?.end===0?5:0,lock:typeof lock==='string'?lock:lock.length&&s.path!==lock[0]?'Путь · '+lock[1]:''}
}
export function resolveBlock(s,z,b,stage){
 const p=s.run.blocks?.[z],t=streets[z],f=owners[z]
 check(s.city.place===z&&s.age>=32&&s.ap>=1&&stage===Number(!!p))
 if(!p){
  s.run.blocks??={}
  s.run.blocks[z]={at:s.age,side:b}
  if(b)s.city.rep[f]=Math.min(100,s.city.rep[f]+10)
  else s.city.heat=Math.max(0,s.city.heat-15)
  s.run.msg=t[1]+' · '+t[3+b]
 }else{
  check(p.end===undefined&&s.age>=p.at+2)
  p.end=b
  s.run.msg=t[1]+' · '+t[7+b]+(b?' · оплата +12%':' · шанс +5 п.п.')
 }
 s.ap--
}
