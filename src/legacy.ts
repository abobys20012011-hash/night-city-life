import {routes} from './horizon.ts'
import {chapters} from './specs.ts'
import {trait,earnedTraits,trial,trialDone,challengeMet,handles} from './perks2.ts'
import {bosses,goals,actors} from './catalog.ts'
import {hasT} from './rules.ts'
import {paths,families,check} from './content.ts'
import {gear} from './chrome.ts'
import type {Life} from './engine.ts'
export type Tree=Record<string,number>
export const branches=['Fate','Talents','Mind','Chrome','Wealth','Influence','Net','Body','Fortune']
export const nodes:Record<string,{branch:number,name:string,desc:string,cost:number[],parent:string}>={}
function node(branch:number,id:string,name:string,desc:string,cost:number[],parent=''){
 check(!nodes[id]&&(!parent||nodes[parent]?.branch===branch))
 nodes[id]={branch,name,desc,cost,parent}
}
node(0,'fate','Новая судьба','−5 п.п. к обычной семье в пользу редких',[3,7,15,30,60])
node(0,'tolerance','Адаптация','+10 к переносимости хрома',[5,12,25],'fate')
node(0,'neural','Совместимость','+10 к нейросовместимости',[5,12,25],'fate')
node(0,'birth','Стартовый счёт','+250 €$ при рождении',[4,10,20],'fate')
node(1,'learn','Схватывать на лету','+5% XP действий и гигов',[3,8,18])
node(1,'extra','Четвёртый талант','Ещё один случайный талант',[25],'learn')
node(1,'fifth','Пятый талант','Ещё один случайный талант',[100],'extra')
node(1,'train','Специалист','+1 к главному атрибуту пути',[15],'learn')
node(2,'int','Эрудиция','+1 INT при рождении',[5,15])
node(2,'rest','Тишина','Отдых снимает ещё 2 стресса',[4,10],'int')
node(2,'calm','Самоконтроль','−1 стресс от действий и гигов с нагрузкой',[30],'rest')
node(2,'idle','Выдох','−1 стресс за каждый оставшийся AP в конце хода',[8,18],'rest')
node(2,'study','Академия','+15% XP учёбы',[6,14],'int')
node(3,'tech','Инженер','+1 TECH при рождении',[5,15])
node(3,'cap','Вместимость имплантов','+5 к вместимости за уровень',[8,20,45,75,110,150])
node(3,'human','Якорь','+5 к максимуму Humanity',[8,20],'tech')
node(3,'install','Точная настройка','+2 п.п. к шансу установки',[12,25],'cap')
node(3,'repair','Заземление','Отдых возвращает ещё 3 HUM при доступном восстановлении',[8,18],'human')
node(4,'pay','Контракт','+5% к оплате действий и гигов',[4,10])
node(4,'salary','Повышение','+10% к оплате карьерных смен',[8,20],'pay')
node(4,'rent','Договор аренды','Аренда дешевле на 50 €$ за ход',[5,12,25],'pay')
node(4,'profit','Дивиденды','+5% выручки бизнеса',[15,35],'salary')
node(4,'home','Уют','В своём жилье −2 стресса в конце хода',[6,15],'rent')
node(5,'cool','Харизма','+1 COOL при рождении',[5,15])
node(5,'talk','Дипломат','+3 п.п. на переговорах в гигах',[7,16],'cool')
node(5,'team','Сработанность','+2 п.п. к успеху гига с напарником',[9,20],'talk')
node(5,'district','Свои люди','+4% оплаты гигов по профилю района',[9,20],'cool')
node(6,'net','Сигнал','+3 п.п. в сетевых гигах',[3,9,20])
node(6,'stealth','Скрытый канал','+3 п.п. в скрытных гигах',[6,14],'net')
node(6,'game','Симулятор','+15% XP видеоигр',[5,12],'net')
node(6,'prep','Разведка','+3 п.п. при подготовке к гигу',[10,25],'stealth')
node(7,'body','Здоровье','+1 BODY при рождении',[5,15])
node(7,'ref','Реакция','+1 REF при рождении',[6,16],'body')
node(7,'fight','Ринг','+3 п.п. в боевых гигах',[6,14],'ref')
node(7,'heal','Регенерация','Отдых возвращает ещё 5 HP',[4,10,20],'body')
node(7,'sport','Атлет','+15% XP спорта',[5,12],'body')
node(8,'luck','Удача','+1 п.п. к успеху всех гигов',[5,15,40])
node(8,'perfect','В яблочко','Ещё 3% успешных гигов становятся идеальными',[12,30],'luck')
node(8,'safety','Запасной выход','−10% от доли катастроф среди провалов',[15,35],'luck')
node(8,'focus','Холодная голова','На 2 п.п. меньше штраф за высокий стресс в гигах',[8,18],'safety')
node(0,'vision','Горизонты','+1 вариант амбиции пути в 13 и 18 лет',[7,18],'fate')
export const weights=(t:Tree={})=>Object.values(families).map(([v],i)=>Math.round((v+[-5,1.6,2,1,.4][i]*(t.fate||0))*10)/10)
export const birthStats=(path:Life['path'],t:Tree)=>paths[path].stats.map((n,i)=>n+(t[['body','ref','tech','int','cool'][i]]||0)+(n===3?t.train||0:0))
export const count=(t:Tree={})=>3+(t.extra||0)+(t.fifth||0)
export const empty=()=>({keys:[] as string[],tree:{} as Tree,archive:[] as RecordLife[]})
export type Profile=ReturnType<typeof empty>
export const identity=(s:Life)=>s.seed+'-'+s.path+'-'+s.name
// Current balances stay accurate for capital and inventory scoring.
export function rememberBadges(s,old){
 for(const state of [old,s]){
  if(state.cash>=100000&&!s.run.flags.includes('saved100k'))s.run.flags.push('saved100k')
  if(state.chrome.on.length>=5&&!s.run.flags.includes('woreFive'))s.run.flags.push('woreFive')
 }
}
export function pendingBadge(s,i){
 return i===8&&(s.cash>=100000||s.run.flags.includes('saved100k'))||
        i===9&&(s.chrome.on.length>=5||s.run.flags.includes('woreFive'))
}
function facts(s:Life){
 const c=s.city,base=birthStats(s.path,s.perks)
 const r=s.run,k=r.active
 const goal=k&&r.flags.includes('done'+k)&&!(k==='GE02'&&r.flags.includes('chrome')||k==='NO04'&&c.shifts[0])?k:''
 // Keep only outcomes witnessed during this life, never mutable story objects.
 const voices=Object.entries(r.story).flatMap(([key,p])=>{
  const outcome=p.dead?'lost':p.betrayed?'cut':p.finish===3?'ally':p.finish===2?'resolved':p.finish===1?'broken':p.bond>=75?'close':''
  return outcome&&p.visits>0?[{id:Number(key),outcome}]:[]
 })
 const personalityIds=earnedTraits.flatMap((_,i)=>trait(s,i)?[i]:[])
 const n=r.counters
 const horizon={blocks:Object.values(r.blocks||{}).length?Array.from({length:8},(_,i)=>r.blocks[i]?.end!==undefined?1<<i:0).reduce((a,b)=>a+b):0,car:c.car,adult:c.kids.some(k=>s.age-k.born>=36),heat:c.heat,corrupt:r.corrupt,mail:n.mailCount||0,family:n.mailFamily||0,press:n.press||0,kinds:[0,1,2,3].map(i=>n['kind'+i]||0),open:routes.map((_,i)=>!!n['horizon'+i])}
 return {horizon,intThreshold:true,balance99:true,discoveries:['quiet','barghestPass','duel4Win','firstChief','raidPaid0','raidPaid1','raidPaid2','raidPaid3'].filter(k=>r.flags.includes(k)),finalRewards:true,personalityIds,voices,expandedAwards:true,masters:[0,1,2,3,4].filter(i=>chapters(s,i)===3),saved100k:pendingBadge(s,8),woreFive:pendingBadge(s,9),trial:trial(s),titles:handles(s),favorite:Object.keys(r.counters).filter(k=>/^useEQ[0-9]+$/.test(k)).sort((a,b)=>r.counters[b]-r.counters[a])[0]?.slice(3)||"",economy:14,challenge:challengeMet(s),mirrorRepeat:s.legacy.archive.some(v=>v.winsB.includes('B15')),earned:s.totals.earned,careerTotal:c.shifts.reduce((v,n)=>v+n,0),friends:c.contacts.filter(p=>!p.lost&&p.bond[1]>=75).length+Object.values(r.story).filter(p=>!p.dead&&p.bond>=75).length,tiers:r.tiers,goal,winsB:r.wins,events:r.flags.filter(x=>/^(END_|final|cycleEnd)/.test(x)),born:hasT(s,35),id:identity(s),name:s.name,path:s.path,seed:s.seed,end:s.end,age:s.age,cred:s.cred,jobs:s.totals.jobs,wins:s.totals.wins,
  levels:s.stats.reduce((v,n,i)=>v+n-base[i],0),cash:s.cash,gear:[...s.chrome.on],kids:c.kids.length,married:c.spouse>=0,
  firms:c.biz.filter(Boolean).length,home:c.home>=0,shifts:Math.max(...c.shifts),max:s.stats.filter(x=>x>=20).length,int:s.stats[3]}
}
type RecordLife=ReturnType<typeof facts>
type Rule=[string,number,string,(r:RecordLife)=>boolean]
export const endings:Rule[]=[
 ['Город запомнит',25,'Над входом в Afterlife зажгли ещё одну звезду.',r=>r.end==='legend'],
 ['За городской чертой',12,'На рассвете огни города исчезли из зеркала.',r=>r.end==='escape'],
 ['Цена сделки',15,'В эфире навсегда остался твой позывной.',r=>r.end==='deal'],
 ['Последний рубеж',10,'Канал замолчал посреди боя.',r=>['boss','operation'].includes(r.end)],
 ['Последний сигнал',15,'Сигнал остался в Сети. Твоего голоса в нём больше нет.',r=>r.end==='overload'],
 ['Цена апгрейда',5,'В клинике погас свет. Риппер молча закрыл карту.',r=>r.end==='install'],
 ['Легенда Найт-Сити',50,'В баре спорят о твоём последнем заказе. У каждого своя версия.',r=>r.cred>=150&&r.end!=='retire'],
 ['Призрак Сети',30,'Из городских реестров исчезло всё, кроме пустой строки.',r=>(r.intThreshold?r.int>=20:r.int===20)&&r.cred>=50],
 ['Хромированный монстр',25,'Витрина риппера теперь напоминает твой портрет.',r=>r.gear.length>=8],
 ['Владелец города',30,'Город просыпается под вывесками твоих компаний.',r=>r.firms===4&&r.cash>=100000],
 ['Король улиц',20,'Каждый второй фиксёр начинал с твоей рекомендации.',r=>r.cred>=60],
 ['До последнего заказа',5,'Аванс остался на счёте. Вторую часть так и не перевели.',r=>r.end==='gig'],
 ['За одним столом',12,'На семейной фотографии все смеются. Даже ты.',r=>r.kids>=2&&r.married],
 ['Верхний этаж',12,'Пропуск в башню остался в ящике стола рядом с первой зарплатой.',r=>r.shifts>=30],
 ['Тихая жизнь',8,'За окном воют сирены. Сегодня можно не брать трубку.',r=>r.end==='retire'||r.age>=120],
 ['Незнакомец',5,'Бармен помнит твоё имя. Для этого города уже немало.',()=>true]]
export const badges:Rule[]=[
 ['Дебют',1,'Первый успешный гиг',r=>r.wins>0],['Профи',3,'25 успешных гигов',r=>r.wins>=25],
 ['Знакомое лицо',2,'10 Street Cred',r=>r.cred>=10],['Звезда',5,'100 Street Cred',r=>r.cred>=100],
 ['Предел',4,'Базовый атрибут 20',r=>r.max>0],['Двойной пик',8,'Два базовых атрибута 20',r=>r.max>=2],
 ['Ключи',2,'Своё жильё',r=>r.home],['Основатель',3,'Свой бизнес',r=>r.firms>0],
 ['Шесть цифр',5,'100 000 €$ на счету',r=>r.cash>=100000||!!r.saved100k],['Новая оболочка',3,'Пять активных имплантов',r=>r.gear.length>=5||!!r.woreFive],
 ['Стаж',2,'Десять смен в одной отрасли',r=>r.shifts>=10],['Долгожитель',5,'80 лет',r=>r.age>=160],
 ['Первая дуэль',2,'Победить босса',r=>r.winsB.length>0],
 ['Охотник',4,'Победить пять боссов за жизнь',r=>r.winsB.length>=5],
 ['За гранью',5,'Победить Mirror',r=>r.winsB.includes('B15')],
 ['Высшая лига',3,'Выполнить заказ VI уровня',r=>r.tiers[5]>0],
 ['Весь город',4,'Успех на всех шести уровнях заказов',r=>r.tiers.every(n=>n>0)],
 ['Свои люди',3,'Три близких друга к концу жизни',r=>r.friends>=3],
 ['Портфель',4,'Владеть четырьмя предприятиями',r=>r.firms===4],
 ['Миллионер',4,'Миллион на счету в конце жизни',r=>r.cash>=1e6],
 ['Мастер дела',3,'Освоить специализацию до конца',r=>r.masters.length>0],
 ['Громкое имя',2,'Получить прозвище',r=>r.titles.length>0],
 ['Вызов принят',3,'Выполнить цель испытания',r=>!!r.trial&&r.challenge],
 ['Своим путём',3,'Завершить жизнь с выполненной амбицией',r=>!!r.goal],
 ['На вершине',3,'Получить первое высшее звание',r=>r.discoveries.includes('firstChief')],
 ['Универсал',6,'Освоить две специализации за жизнь',r=>r.masters.length>=2],
 ['Вся серия',8,'Закрыть четыре разных финальных контракта',r=>finalReward(r.events)===55],
 ['Своя команда',5,'Завершить две личные истории союзом',r=>(r.voices||[]).filter(v=>v.outcome==='ally').length>=2],
 ['Частота 50',5,'Встретить пятидесятилетие с нулевым Cred',r=>r.discoveries.includes('quiet')],
 ['Служебный вход',4,'Использовать льготу Цербера для рейда в Догтауне',r=>r.discoveries.includes('barghestPass')],
 ['Охотник стал добычей',6,'Победить Nemesis в четвёртой встрече',r=>r.discoveries.includes('duel4Win')],
 ['Четыре из четырёх',7,'Завершить все четыре рейда',r=>[0,1,2,3].every(i=>r.discoveries.includes('raidPaid'+i))]]
export const clues=['Иногда полвека тишины громче славы.','У старшего пса есть пропуск. Испытай его дома.','Последнее слово в давней вражде должно остаться за тобой.','Для последнего рейда пригодится собственная лаборатория.']
// Stable order: four old secrets, 21 new ones, then 47 public achievements.
const districtNames=['Watson','Westbrook','City Center','Heywood','Santo Domingo','Pacifica','Dogtown','Badlands']
branches.push('Horizon')
const methods=['бой','скрытность','сеть','переговоры']
districtNames.forEach((name,z)=>{
 node(9,'localPay'+z,name+' · заказчики','Районные заказы · +6% к оплате',[6])
 node(9,'localXP'+z,name+' · практика','Районные заказы · +8% XP',[8],'localPay'+z)
 methods.forEach((m,k)=>node(9,'local'+z+k,name+' · '+m,'+3 п.п. к этому подходу в районе',[9],'localXP'+z))
})
for(let t=1;t<=6;t++)methods.forEach((name,k)=>node(8,'tier'+t+k,'Тир '+t+' · '+name,'+2 п.п. к этому подходу на данном тире',[3+t*2],t===1?'luck':'tier'+(t-1)+k))
routes.forEach(([name],i)=>node(9,'map'+i,name,'Подготовка финальной операции стоит 1 AP вместо 2',[12]))
routes.forEach((t,i)=>{
 for(let j=0;j<2;j++){
  const k=i*2+j,flag='END_horizon'+k,title=t[5+j*3]
  endings.push([title,22+4*j,t[6+j*3],r=>r.end==='legend'&&r.events?.includes(flag)])
  badges.push(['След · '+title,5,'Открыть развязку «'+title+'»',r=>!!r.horizon&&r.events.includes(flag)])
  clues.push(t[0]+(j?' · найди обходной путь':' · выбери прямой путь'))
 }
})
const hidden=[
 ['Последний автобус','Пройти 8 районов без машины',h=>h.blocks===255&&!h.car],
 ['Сухой закон','Победить Водолея без хрома на момент финала',(h,r)=>r.winsB.includes('B18')&&!r.gear.length],
 ['Две частоты','Победить Ласточку и Цензора за одну жизнь',(h,r)=>r.winsB.includes('B17')&&r.winsB.includes('B19')],
 ['Родительский комитет','Завершить 5 семейных историй и вырастить ребёнка',h=>h.family>=5&&h.adult],
 ['Без купюр','Продать 12 репортажей и закончить жизнь без розыска',h=>h.press>=12&&!h.heat],
 ['Чистый лист','Победить Полночь при нулевом заражении в финале',(h,r)=>r.winsB.includes('B20')&&!h.corrupt],
 ['Запасной выход','Подготовить три финальные операции и уйти на покой',(h,r)=>h.open.filter(Boolean).length>=3&&r.end==='retire']
]
hidden.forEach(([name,desc,test],i)=>{
 badges.push([name,6,desc,r=>!!r.horizon&&test(r.horizon,r)])
 clues.push(['Восемь районов пешком','Победи у воды и попрощайся с металлом','Сведи в одном эфире певицу и цензора','Дождись совершеннолетия после пяти семейных писем','После дюжины публикаций сбрось хвост','После полуночи очисти сеть','Подготовь три плана, но выбери пенсию'][i])
})
function badge(name,desc,test){badges.push([name,2,desc,r=>!!r.horizon&&test(r.horizon,r)])}
districtNames.forEach((name,i)=>badge('Свой · '+name,'Завершить историю района '+name,h=>!!(h.blocks&(1<<i))))
bosses.slice(15).forEach(b=>badge('Трофей · '+b.name,'Победить · '+b.name,(h,r)=>r.winsB.includes(b.id)))
for(let t=0;t<6;t++)badge('Специалист тира '+(t+1),'Выиграть 5 заказов тира '+(t+1),(h,r)=>r.tiers[t]>=5)
routes.forEach(([name],i)=>badge('План · '+name,'Подготовить операцию «'+name+'»',h=>h.open[i]))
methods.forEach((m,i)=>[5,15,30,60].forEach(n=>badge(m+' · '+n,'Победы в заказах этого типа · '+n,h=>h.kinds[i]>=n)))
;[3,8,15,25,40].forEach(n=>badge('Письма · '+n,'Завершить личные истории · '+n,h=>h.mail>=n))
export function awardStatus(s:Life){
 const r=facts(s)
 const values={0:[r.wins,1],1:[r.wins,25],2:[r.cred,10],3:[r.cred,100],4:[r.max,1],5:[r.max,2],7:[r.firms,1],8:[r.cash,100000],9:[r.gear.length,5],10:[r.shifts,10],11:[r.age/2,80],12:[r.winsB.length,1],13:[r.winsB.length,5],16:[r.tiers.filter(Boolean).length,6],17:[r.friends,3],18:[r.firms,4],19:[r.cash,1e6],20:[r.masters.length,1],25:[r.masters.length,2],26:[new Set(r.events.filter(k=>/^final[1-4]$/.test(k))).size,4],27:[(r.voices||[]).filter(v=>v.outcome==='ally').length,2]}
 return badges.map((b,i)=>({met:!s.end&&b[3](r),progress:values[i]}))
}
// Include each missing ancestor once, preserving purchased ranks.
export function route(t:Tree,id:string){
 check(Object.hasOwn(nodes,id)&&(t[id]||0)<nodes[id].cost.length)
 const ids=[id]
 for(let k=nodes[id].parent;k&&!t[k];k=nodes[k].parent)ids.unshift(k)
 const tree={...t}
 for(const k of ids)tree[k]=(tree[k]||0)+1
 return {ids,tree,price:spent(tree)-spent(t)}
}
export function spent(t:Tree){
 check(t&&Object.getPrototypeOf(t)===Object.prototype)
 let sum=0
 for(const [id,n] of Object.entries(t)){
  check(Object.hasOwn(nodes,id))
  const {cost,parent}=nodes[id]
  check(Number.isInteger(n)&&n>=1&&n<=cost.length&&(!parent||!!t[parent]))
  sum+=cost.slice(0,n).reduce((a,b)=>a+b,0)
 }
 return sum*100
}
export function finalReward(events:string[]){
 const count=new Set(events.filter(k=>/^final[1-4]$/.test(k))).size
 return [0,8,20,36,55][count]
}
export function ledger(p:Profile){
 const seen=new Set<number>(),won=new Set<number>()
 let total=0
 const rows=p.archive.map(r=>{
  const chosen=endings.findIndex((e,i)=>i>=16&&e[3](r))
  const ending=chosen>=16?chosen:endings.findIndex(e=>e[3](r)),first=!seen.has(ending)
  seen.add(ending)
  const fresh:number[]=[]
  badges.forEach((b,i)=>{if((i<12||i<24&&r.expandedAwards||i>=24&&r.discoveries)&&!won.has(i)&&b[3](r)){won.add(i);fresh.push(i)}})
  const parts:Record<string,number>={'Возраст':(r.age-16)*10,'Уровни':r.levels*50,'Гиги':r.tiers.reduce((v,n,i)=>v+n*[10,25,50,100,300,800][i],0),'Боссы':r.winsB.reduce((v,k)=>v+(r.economy===14&&k==='B15'&&r.mirrorRepeat?120:bosses.find(b=>b.id===k).lp)*100,0),'Амбиция':r.goal?100*goals[r.goal][2]:0,
   'Street Cred':Math.floor(r.cred/10)*200,'Капитал':Math.min(10,Math.floor(r.cash/10000))*100,'Имущество':(Number(r.home)+r.firms*2)*100,
   'Карьера':Math.min(10,Math.floor(r.shifts/5))*100,'Семья':(Number(r.married)+Math.min(3,r.kids))*100,
   'Концовка':endings[ending][1]*100,'Первое открытие':first?500:0,'Достижения':fresh.reduce((n,i)=>n+badges[i][1]*100,0)}
  // Prices and previous payouts stay frozen for archived lives.
  if(r.economy===12||(r.economy===13||r.economy===14)){
   parts['Гиги']=r.tiers.reduce((v,n,i)=>v+Math.round((Math.min(n,12)+.45*Math.max(0,n-12))*[15,30,55,100,240,500][i]),0)
   parts['Street Cred']=Math.min(20,Math.floor(r.cred/10))*150
   parts['Карьера']=Math.min(5000,r.shifts*65+Math.max(0,r.careerTotal-r.shifts)*25)
   parts['Заработок']=Math.min(2400,Math.floor(Math.sqrt(r.earned/1000)*100))
   parts['Близкие друзья']=Math.min(8,r.friends)*200
   parts['Семья']=(Number(r.married)*3+Math.min(3,r.kids)*3)*100
   parts['Имущество']=(Number(r.home)*3+r.firms*3)*100
   parts['Уровни']=r.levels*70
   if((r.economy===13||r.economy===14)){
    parts['Карьера']=Math.min(8500,Math.min(80,r.shifts)*78+Math.max(0,r.shifts-80)*38+(r.careerTotal-r.shifts)*32)
   }
  }

  if(r.balance99){
   // Reward breadth and close relationships once per life. Legacy prices never change retroactively.
   parts['Освоенные специализации']=r.masters.length*400
   parts['Союзы']=Math.min(5,(r.voices||[]).filter(v=>v.outcome==='ally').length)*300
   parts['Разные уровни гигов']=Math.max(0,r.tiers.filter(Boolean).length-2)*200
   parts['Семья']+=Math.min(3,r.kids)*200
  }
  const factor=({retire:.8,legend:1.5,operation:1.2})[r.end]||1
  const gross=Object.values(parts).reduce((a,b)=>a+b,0)
  const adjusted=Math.round(gross*factor*(r.born?1.2:1))
  const challengeLP=r.economy===14&&!r.challenge?1000:2000
  const extra=r.finalRewards?100*finalReward(r.events):0
  if(extra)parts['Финальные контракты']=extra
  const lp=adjusted+extra+(trialDone(r)?challengeLP:0)
  if(trialDone(r))parts['Испытание']=challengeLP
  if(factor!==1||r.born)parts['Итог ×'+factor+(r.born?' · Born Legend ×1,2':'')]=adjusted-gross
  total+=lp
  return {r,ending,first,fresh,parts,lp}
 })
 return {rows,seen,won,total,free:total-spent(p.tree)}
}
export function settle(s:Life):Life{
 if(!s.end||s.legacy.archive.some(r=>r.id===identity(s)))return s
 return {...s,legacy:{...s.legacy,archive:[...s.legacy.archive,facts(s)]}}
}
export function merge(current:Life|null,next:Life):Life{
 if(!current||!current.legacy.archive.length&&!current.legacy.keys.length)return next
 const ids=new Set(current.legacy.archive.map(r=>r.id))
 return {...next,legacy:{keys:[...new Set([...current.legacy.keys,...next.legacy.keys])],tree:current.legacy.archive.length?current.legacy.tree:next.legacy.tree,archive:[...current.legacy.archive,...next.legacy.archive.filter(r=>!ids.has(r.id))]}}
}
export function upgrade(s:Life,id:string):Life{
 check(s.active&&!s.chrome.crisis)
 const tree=id==='reset'?{}:id.startsWith('route:')?route(s.legacy.tree,id.slice(6)).tree:{...s.legacy.tree,[id]:(s.legacy.tree[id]||0)+1}
 check(spent(tree)<=ledger(s.legacy).total)
 return {...s,legacy:{...s.legacy,tree}}
}
export function validateProfile(p:Profile,perks:Tree){
 check(p&&Array.isArray(p.archive))
 const ids=new Set()
 for(const r of p.archive){
  check(typeof r.name==='string'&&/^[\p{L}\p{N} _.-]{1,18}$/u.test(r.name)&&typeof r.path==='string'&&Object.hasOwn(paths,r.path)&&r.id===r.seed+'-'+r.path+'-'+r.name&&!ids.has(r.id))
  for(const k of ['saved100k','woreFive'])if(r[k]!==undefined)check(typeof r[k]==='boolean')
  if(r.intThreshold!==undefined)check(r.intThreshold===true)
  if(r.balance99!==undefined)check(r.balance99===true&&Array.isArray(r.masters))
  if(r.discoveries!==undefined)check(Array.isArray(r.discoveries)&&r.discoveries.every(k=>typeof k==='string'&&/^(quiet|barghestPass|duel4Win|firstChief|raidPaid[0-3])$/.test(k))&&new Set(r.discoveries).size===r.discoveries.length&&Array.isArray(r.masters))
  if(r.horizon!==undefined){
   const h=r.horizon
   check(h&&[h.blocks,h.mail,h.family,h.press].every(v=>Number.isSafeInteger(v)&&v>=0)&&h.blocks<=255&&h.mail<=50&&h.family<=10&&h.press<=50&&[h.adult,h.car].every(b=>typeof b==='boolean')&&[h.heat,h.corrupt].every(v=>Number.isFinite(v)&&v>=0&&v<=100))
   check(Array.isArray(h.open)&&h.open.length===7&&h.open.every(v=>typeof v==='boolean')&&Array.isArray(h.kinds)&&h.kinds.length===4&&h.kinds.every(v=>Number.isSafeInteger(v)&&v>=0))
  }
  if(r.finalRewards!==undefined)check(r.finalRewards===true)
  if(r.personalityIds!==undefined)check(Array.isArray(r.personalityIds)&&r.personalityIds.length<=earnedTraits.length&&r.personalityIds.every(i=>Number.isInteger(i)&&i>=0&&i<earnedTraits.length)&&new Set(r.personalityIds).size===r.personalityIds.length)
  if(r.voices!==undefined)check(Array.isArray(r.voices)&&r.voices.length<=actors.length&&r.voices.every(v=>v&&Number.isInteger(v.id)&&v.id>=0&&v.id<actors.length&&['lost','cut','close','ally','resolved','broken'].includes(v.outcome))&&new Set(r.voices.map(v=>v.id)).size===r.voices.length)
  if(r.masters!==undefined)check(Array.isArray(r.masters)&&r.masters.length<=5&&new Set(r.masters).size===r.masters.length&&r.masters.every(i=>Number.isInteger(i)&&i>=0&&i<=4))
  if(r.economy===14)check(typeof r.challenge==='boolean'&&typeof r.mirrorRepeat==='boolean')
  if(r.trial!==undefined)check(Number.isInteger(r.trial)&&r.trial>=0&&r.trial<=8&&(!r.trial||ids.size>=2))
  if(r.titles!==undefined)check(Array.isArray(r.titles)&&r.titles.every(v=>typeof v==='string'))
  if(r.favorite)check(/^EQ[0-9]+$/.test(r.favorite))
  if(r.economy===12||(r.economy===13||r.economy===14)){
   check([r.earned,r.careerTotal,r.friends].every(n=>Number.isSafeInteger(n)&&n>=0)&&r.careerTotal>=r.shifts)
  }
  ids.add(r.id)
  check(Array.isArray(r.tiers)&&r.tiers.length===6&&r.tiers.every(x=>Number.isInteger(x)&&x>=0)&&Array.isArray(r.events)&&r.events.every(x=>typeof x==='string')&&Array.isArray(r.winsB)&&r.winsB.every(k=>bosses.some(b=>b.id===k))&&(!r.goal||Object.hasOwn(goals,r.goal)))
  check(['boss','operation','legend','escape','deal','age','install','gig','overload','retire'].includes(r.end)&&typeof r.home==='boolean'&&typeof r.married==='boolean'&&Array.isArray(r.gear)&&r.gear.every(k=>typeof k==='string'&&Object.hasOwn(gear,k)))
  check([r.seed,r.age,r.cred,r.jobs,r.wins,r.levels,r.cash,r.kids,r.firms,r.shifts,r.max,r.int].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1e12)&&r.age>=16&&r.wins<=r.jobs&&r.levels<=125)
 }
 const l=ledger(p)
 check(l.free>=0&&spent(perks)<=l.total&&Number.isSafeInteger(l.total))
}
