import {check} from './content.ts'
import {diplomacy,clamp,did,flag,inc,give,roll,maxLevel} from './rules.ts'
import {personality,trait,trial,property,estates,special,world} from './perks2.ts'
import {metrics,gear,plan} from './chrome.ts'
import {eq} from './combat.ts'
import {rank,names,roles,conflict,districts,factions,news} from './city.ts'
import {effective,need,gain} from './engine.ts'
export const raids=[
 ['PROJECT: NIGHTFALL',35,180000,['Лаборатория Arasaka · внешняя охрана','Контейнер с прототипом','Ложный сигнал тревоги','Эвакуация через крышу']],
 ['Нулевой маршрут',20,65000,['Проход через блокпост','Подмена грузовика','Погоня по солончаку']],
 ['Тихий этаж',55,290000,['Подземная парковка','Сеть лифтов','Архив совета','Охрана на лестнице','Последний поезд']],
 ['Комната 404',40,165000,['Пустой терминал','Цифровой двойник','Дверь без номера']]
]
const cases=[
 ['Breaking Point','Стресс на пределе. Смена сорвана.','Клиника предлагает вернуться к работе под наблюдением.','−30 стресса'],
 ['Losing Yourself','В зеркале чужое лицо. Найди источник помех.','Врач готов восстановить нервные связи.','Снять до 20 накопленной потери HUM'],
 ['Hunted','Патруль ушёл, но на машине остался маяк.','Найди того, кто ведёт слежку.','−35 HEAT'],
 ['Nothing Left','На поминках тебе передали старую запись.','Исполни последнюю просьбу друзей.','−25 стресса и снятие черты «Сломленный»'],
 ['Downfall','Счета почти пусты. В архиве есть неоплаченный контракт.','Докажи, что заказ был выполнен.','+12 000 €$'],
 ['Digital Nightmare','Заражение оставило след в памяти.','Изолируй последнюю копию сигнала.','−30 Corruption'],
 ['Second Chance','После ранения осталась боль в груди.','Достань аппарат для восстановления тканей.','До +35 HP'],
 [special[0],'За стеной проснулся чужой голос. Сеть −8 п.п. на 3 хода.','Найди человека, который открыл канал.','+35 000 €$'],
 [special[1],'Из-под лаборатории эвакуируют район. Скрытность +6 п.п. на 3 хода.','Выведи свидетеля через санитарный кордон.','+35 000 €$'],
 [special[2],'Уотсон пропал с карт. Гиги +15% к выплате на 3 хода.','Верни район в городскую сеть.','+35 000 €$']
]
const responses=[
 [['Попросить подмену',4],['Дотянуть до конца смены',0],['Обсудить границы',4],['Составить график',3]],
 [['Проверить прошивку',3],['Изолировать порт',2],['Удержать сознание',0],['Синхронизировать хром',2]],
 [['Срезать маяк',2],['Уйти от патруля',1],['Перехватить канал',3],['Разговорить связного',4]],
 [['Восстановить запись',2],['Выслушать до конца',4],['Доставить капсулу',1],['Встретиться с семьёй',4]],
 [['Поднять проводки',3],['Найти заказчика',4],['Сверить подписи',2],['Потребовать выплату',4]],
 [['Отделить процесс',3],['Выдернуть кабель',1],['Очистить буфер',3],['Сменить модуль',2]],
 [['Переждать боль',0],['Позвать врача',4],['Собрать аппарат',2],['Успеть в клинику',1]],
 [['Заглушить голос',3],['Отключить усилитель',2],['Найти след',3],['Выйти на контакт',4]],
 [['Пройти оцепление',4],['Укрыться в толпе',1],['Вынести на руках',0],['Вскрыть шлюз',2]],
 [['Проверить карту',3],['Дойти пешком',0],['Поднять антенну',2],['Запустить ретранслятор',3]]
]
const approaches=[
 [['Вскрыть сеть',3],['Пройти тихо',1],['Взять штурмом',0]],
 [['Разобрать замок',2],['Подменить пропуск',4]],
 [['Удержать дверь',0],['Выдать себя за охрану',4]],
 [['Уйти по тросам',1],['Отключить периметр',3]],
 [['Запустить поезд',2],['Запрыгнуть на ходу',1]]
]
const rivals=['Медный пёс','Немой','Тень порта','Север','Пилот']
export const nemesis=s=>rivals[s.seed%5]
export const cyber=['Оптика','Рефлектор','Броня','Маскировка']
function recover(s){
 const n=s.run.counters
 if(!trait(s,7))return
 s.run.flags=s.run.flags.filter(k=>k!=='trait7')
 n.healedLosses=n.losses||0
 n.healedAt=s.age
 delete n.restSteps
 delete n.restedAt
}
export function track(s,old,c){
 const r=s.run,n=r.counters,m=metrics(s),e=s.log[0]
 if(trial(s)===4&&s.city.heat>old.city.heat)s.city.heat=clamp(s.city.heat+Math.ceil((s.city.heat-old.city.heat)/2))
 if(c.type==='gig'&&!e.won&&e.outcome>=3&&!s.end&&!n.nem&&(e.deathCheck||s.city.heat>=50)){n.nem=1;n.back=s.age+2}
 if(c.type==='extra'&&c.id.startsWith('fight:')&&old.run.slots.primary)inc(s,'use'+old.run.slots.primary)
 if(c.type==='install'&&!e.failed)flag(s,'worn'+c.id)
 for(const [i,p] of Object.entries(r.story)){
  const before=old.run.story[i]
  if(p.betrayed&&!before?.betrayed)inc(s,'cold')
  if(p.dead&&!before?.dead&&before?.bond>=60)inc(s,'losses')
 }
 s.city.contacts.forEach((p,i)=>{if(p.lost&&!old.city.contacts[i].lost&&Math.max(...p.bond)>=60)inc(s,'losses')})
 if(c.type==='extra'&&old.run.encounter?.k===7&&old.run.encounter.type==='race'&&old.run.encounter.i===0&&c.id==='resolve:0')inc(s,'cold')
 if(c.type==='gig'&&e.won&&e.prepared)inc(s,'plannedWins')
 if(trait(s,7)&&c.type==='act'&&c.id==='rest'&&n.restedAt!==s.age){
  n.restedAt=s.age
  if(inc(s,'restSteps')>=3)recover(s)
 }
 for(const t of personality(s)){
  if(!t.active&&t.value>=t.goal)flag(s,'trait'+t.i)
  if(trait(s,t.i)&&!trait(old,t.i))n['earnedAt'+t.i]=s.age
 }
 const tags=[n.kind1>=50,m.used>=m.limit*.9&&m.human<m.max*.35,n.survived>=5,(n.anti||0)+(n.against||0)>=30,r.net>=6,r.wins.includes('B13'),s.totals.earned>=1e7,s.age>=120&&!r.old&&!did(s,'chrome')&&!s.chrome.on.length]
 tags.forEach((yes,i)=>{if(yes)flag(s,'title'+i)})
 n.peak=Math.max(n.peak||0,s.cash)
 const danger=[s.stress>=95,m.human<=m.max*.2,s.city.heat===100,n.losses>=2,n.peak>=100000&&s.cash<=n.peak*.2&&e.id!=='buy'&&e.id!=='city'&&e.id!=='extra'&&old.cash>n.peak*.2,r.corrupt>=85,s.hp<=25&&s.hp>0]
 danger.forEach((yes,i)=>{if(yes)flag(s,'trigger'+i)})
 if(c.type==='turn'&&s.age===100&&s.cred===0&&!s.end&&!did(s,'quiet')){flag(s,'quiet');s.cred+=1;r.msg='Тихий юбилей · неизвестный слушатель оставил +1 Cred'}
 if(c.type==='city'&&c.id==='job0'&&[8,16,30,50].includes(s.city.shifts[0])){s.cred+=2;r.msg='Репутация за пределами офиса · +2 Cred'}
}
export function schedule(s){
 const n=s.run.counters
 if(s.age<36)return
 const queue=i=>{s.run.encounter={k:8,kind:1,i,stage:0,miss:0}}
 for(let i=0;i<7;i++)if(did(s,'trigger'+i)&&!did(s,'resolved'+i))return queue(i)
 // Independent city calendar. Does not consume a roll from a gig or a meeting.
 const dice=((Math.imul(s.seed+71,2654435761)^Math.imul(s.age,1597334677))>>>0)%10000
 if(dice<9&&world(s)<0){
  const i=7+dice%3
  if(!did(s,'resolved'+i)){n.world=i-6;n.worldEnd=s.age+3;return queue(i)}
 }
 if(n.nem&&n.nem<5&&s.age>=(n.back||0)&&dice%5===0)s.run.encounter={k:8,kind:2,i:0,stage:0,miss:0}
}
export function canRaid(s,i){
 const a=raids[i]
 return !a||i===3&&!property(s,1)?'Закрыто':did(s,'raidPaid'+i)?'Завершено':s.age<36?'С 18 лет':s.cred<a[1]?'Нужно '+a[1]+' Cred':s.ap<(barghestPass(s)?2:3)?'Мало AP':s.hp<=25?'Сначала восстанови HP':s.run.counters.retry>s.age?'Подготовка до следующего полугодия':''
}
export const barghestPass=s=>s.city.place===6&&rank(s,10)===3&&!did(s,'barghestPass')
export function deepScene(s){
 if(s.run.encounter.kind===3)return streetScene(s)
 const {kind,i,stage,miss}=s.run.encounter,n=s.run.counters
 const ops=kind===0,enemy=kind===2
 const title=ops?raids[i][0]:enemy?nemesis(s):cases[i][0]
 const tag=ops?'Операция · '+(stage+1)+'/'+raids[i][3].length:enemy?'Nemesis · '+(n.nem===4?'Легенда':'Ранг '+n.nem):'Событие · '+(stage+1)+'/2'
 const text=ops?raids[i][3][stage]+'. Срывы '+miss+'/2. Награда '+raids[i][2].toLocaleString('ru-RU')+' €$ и 8 Cred.':enemy?'Враг вернулся. Имплант · '+cyber[n.nem-1]+'. Побед над ним · '+(n.beaten||0)+'. После четвёртой встречи охота закончится.':cases[i][stage+1]+' Награда · '+cases[i][3]+'.'
 const diff=ops?[13,10,16,15][i]+miss:enemy?8+n.nem*2+Math.min(2,n.beaten||0):8+stage*2
 const actions=ops?approaches[stage]:enemy?approaches[n.nem%4]:responses[i].slice(stage*2,stage*2+2)
 const options=actions.map(([title,j])=>({title,j,chance:clamp((ops?61:enemy?63:66)+diplomacy(s,j)+4*(effective(s,j)-diff)+(property(s,1)&&ops&&(j===3||j===2)?8:0)-Math.floor(s.stress/20),5,96),hint:ops?'Провал · −12 HP, +10 HEAT, второй срыв завершит дело':enemy?'Победа · 5000 €$ за ранг. Провал · −12 HP и +10 HEAT':'Провал · −8 HP. Два провала лишат награды'}))
 options.push({title:ops?'Прервать операцию':enemy?'Уйти через посредника':'Закрыть историю',j:-1,chance:100,hint:ops?'AP не вернутся. Повтор через полгода':enemy?'Потеря до 3000 €$, враг станет сильнее':'Без награды, навсегда в этой жизни'})
 return {title,tag,text:(stage?(s.run.encounter.last===1?'Прошлый этап пройден. ':'Срыв на прошлом этапе. '):'')+text,options}
}
export function resolveDeep(s,index){
 if(s.run.encounter.kind===3)return decideStreet(s,index)
 const r=s.run,a=r.encounter,{i,kind}=a,n=r.counters,scene=deepScene(s),o=scene.options[index]
 check(o&&Number.isInteger(index))
 const leave=o.j<0,ok=!leave&&roll(s)<o.chance
 if(!leave&&!ok){s.hp=Math.max(1,s.hp-(kind===1?8:12));if(kind!==1)s.city.heat=clamp(s.city.heat+10);a.miss++}
 a.stage++
 if(kind===0){
  if(leave||a.miss>1){n.retry=s.age+1;r.msg='Операция сорвана'}
  else if(a.stage===raids[i][3].length){
   check(!did(s,'raidPaid'+i));flag(s,'raidPaid'+i);s.cash+=raids[i][2];s.cred+=8
   s.city.rep[0]=clamp(s.city.rep[0]-10,-100);inc(s,'against')
   r.msg=scene.title+' · операция завершена · Arasaka −10'
   if(!r.items.includes('EQ10')&&roll(s)<15){give(s,'EQ10');r.msg+=' · Neural Shield'}
  }else {a.last=ok?1:2;return}
 }else if(kind===1){
  if(!leave&&a.stage<2){a.last=ok?1:2;return}
  flag(s,'resolved'+i)
  if(!leave&&a.miss<2){
   if([0,3].includes(i))s.stress=Math.max(0,s.stress-(i?25:30))
   if(i===3)recover(s)
   if(i===1)s.chrome.loss=Math.max(0,s.chrome.loss-20)
   if(i===2)s.city.heat=Math.max(0,s.city.heat-35)
   if(i===4)s.cash+=12000
   if(i===5)r.corrupt=Math.max(0,r.corrupt-30)
   if(i===6)s.hp=Math.min(s.scar?90:100,s.hp+35)
   if(i>=7)s.cash+=35000
   r.msg=scene.title+' · '+cases[i][3]
  }else r.msg=scene.title+' · без награды'
 }else{
  if(ok){s.cash+=5000*n.nem;inc(s,'beaten')}
  flag(s,'duel'+n.nem+(ok?'Win':leave?'Left':'Lost'))
  if(leave)s.cash=Math.max(0,s.cash-3000)
  n.back=s.age+3
  n.nem++
  r.msg=scene.title+(ok?' · победа':leave?' · уход':' · поражение')+(n.nem>4?' · охота окончена':' · вернётся с новым хромом')
 }
 r.encounter=null
}
export function lot(s){
 const pool=['EQ03','CY02','EQ06','CY06','EQ08','CY05','EQ10','CY03']
 const key=pool[(s.age+(s.seed%8))%8],g=gear[key],base=g?plan(s,key).g.price:Number(eq[key][4])
 const owned=g?s.chrome.owned.includes(key):s.run.items.includes(key)
 return {key,name:g?g.name:eq[key][1],bids:[.6,.8,.95].map(f=>Math.round(f*base)),reason:s.age<36||s.cred<15?'С 18 лет и 15 Cred':owned?'Уже куплено':s.run.counters.bid===s.age?'Торги закрыты':g&&plan({...s,cash:1e9},key).reason||''}
}
export function taskForce(s){
 let list=s.city.contacts.map((p,i)=>({...p,i})).filter(p=>p.crew&&!p.lost&&p.busy!==s.age&&p.injured<=s.age)
 if(property(s,6)&&list.length>=4&&s.run.counters.squad!==s.age)list=list.slice(0,Math.ceil(list.length/2))
 const chance=clamp(32+list.length*6+new Set(list.map(p=>roles[p.i])).size*5+Math.floor(s.cred/6),5,93)
 return {list,chance,pay:Math.round((6000+Math.min(s.cred,120)*115)*.7*(property(s,6)?1.2:1)),reason:!property(s,2)?'Нужна база наёмников':list.length<2?'Нужны два свободных бойца':s.run.counters.squad===s.age&&(!property(s,6)||s.run.counters.secondCrew===s.age)?'Уже отправлены':!s.ap?'Нет AP':''}
}
export const buyReason=(s,i)=>property(s,i)?'В собственности':s.age<36?'С 18 лет':![s.city.biz[1],s.city.biz[2],s.city.home>=2,s.city.biz.filter(x=>x===3).length>=2,property(s,0),property(s,1),property(s,2)&&property(s,3)][i]?'Не выполнены условия':s.cash<estates[i][1]?'Мало денег':''
export function project(s,id){
 const [,key,num]=id.split(':'),i=Number(num),n=s.run.counters
 check(Number.isInteger(i)&&i>=0)
 if(key==='raid'){
  check(!canRaid(s,i));if(barghestPass(s)){s.ap-=2;flag(s,'barghestPass')}else s.ap-=3;s.run.encounter={k:8,kind:0,i,stage:0,miss:0};return
 }
 if(key==='buy'){
  check(i<estates.length&&!buyReason(s,i));s.cash-=estates[i][1];flag(s,'estate'+i);s.run.msg=estates[i][0]+' · объект открыт';return
 }
 if(key==='bid'){
  const l=lot(s)
  check(i<3&&!l.reason&&s.cash>=l.bids[i]);n.bid=s.age
  if(roll(s)<[22,55,89][i]){s.cash-=l.bids[i];give(s,l.key);s.run.msg='Лот получен · '+l.name}
  else s.run.msg='Ставку перебили. Деньги остались на счету.'
  return
 }
 check(key==='squad')
 const {list,chance,pay,reason}=taskForce(s);check(!reason)
 if(n.squad===s.age)n.secondCrew=s.age
 n.squad=s.age;s.ap--;if(list.some(p=>p.i===s.city.partner))s.city.partner=-1
 for(const p of list){const member=s.city.contacts[p.i];member.busy=s.age;member.runs++}
 if(roll(s)<chance){s.cash+=pay;s.run.msg='Команда вернулась · твои 70% уже на счету'}
 else{
  const p=list[Math.floor(roll(s)*list.length/100)]
  s.city.contacts[p.i].injured=s.age+2;s.run.msg=names[p.i]+' · травма на два хода. Без выплаты.'
 }
}
export function verifyDeep(s){
 const a=s.run.encounter,n=s.run.counters
 check((n.nem||0)<=5&&(n.world||0)<=3)
 if(n.front!==undefined||n.side!==undefined)check(n.front>0&&n.front<=(conflict(s)?.cycle??-1)+1&&[1,2].includes(n.side))
 for(let i=0;i<6;i++)if(n['endingCity'+i]!==undefined)check([1,2,3,4,5].includes(n['endingCity'+i]))
 if(n.thread!==undefined||n.returnAt!==undefined||n.threadSide!==undefined)check(n.thread>=1&&n.thread<=6&&!n['endingCity'+(n.thread-1)]&&[1,2].includes(n.threadSide)&&n.returnAt>=38&&n.returnAt<=s.age+2)
 if(a?.k!==8)return
 const valid=(v,max)=>Number.isInteger(v)&&v>=0&&v<=max
 check(!s.end&&!s.chrome.crisis&&!s.run.battle&&!s.run.choice&&valid(a.kind,3)&&valid(a.i,[3,9,0,6][a.kind])&&valid(a.stage,a.kind===0?raids[a.i][3].length-1:1)&&valid(a.miss,Math.min(a.stage,1)))
 if(a.kind===3){
  check(s.age>=36&&a.miss===0&&!n['endingCity'+a.i])
  if(a.stage)check(n.thread===a.i+1&&s.age>=n.returnAt)
  else check(!n.thread&&(a.i!==6||conflict(s).phase<2&&!conflict(s).backing&&s.city.place===conflict(s).area))
 }
 if(a.kind===0)check(!did(s,'raidPaid'+a.i))
 if(a.kind===1)check(!did(s,'resolved'+a.i))
 if(a.kind===2)check(n.nem>=1&&n.nem<=4)
}

// Each first choice is stored until its follow-up can occupy a free turn.
const streets=[
 ['Чужой ключ',6,10,'На двери двора появился считыватель. В списке жильцов нет половины квартала.',
 'Отдать ключ Valentinos','Открыть двор через The Mox',
 'Valentinos вернули ключи жильцам. Теперь у ворот берут плату с гостей.',
 'Во дворе снова работает ночной рынок. К утру торговцам принесли счёт за охрану.'],
 ['Последний бензовоз',15,16,'На границе встала цистерна. В баке воды больше, чем горючего. Оба лагеря ждут поставку.',
 'Позвать механиков клана','Передать груз патрулю BARGHEST',
 'Клан восстановил фильтры. В старом баке нашли метки пропавшего каравана.',
 'Патруль вернул пустой тягач. Водитель оставил в кабине карту тайных стоянок.'],
 ['Нулевая ведомость',0,1,'В отчёте подрядчика уволили целую смену задним числом. В журнале сохранились две подписи.',
 'Запросить аудит Arasaka','Отдать копию Militech',
 'Аудит вернул зарплаты. Компания требует от рабочих подписать отказ от претензий.',
 'После утечки директора сняли. Новый руководитель хочет выкупить молчание смены.'],
 ['Пропуск на двоих',16,15,'К воротам Догтауна приехала санитарная машина. В базе BARGHEST есть только водитель.',
 'Обратиться к коменданту','Провести врача с кланом',
 'У врача теперь есть пропуск. Комендант просит назвать адреса пациентов.',
 'Врач развернул полевую клинику. Караван не может вывезти раненых через пост.'],
 ['Ночная частота',9,14,'Из эфира пропадают вызовы скорой. Voodoo Boys и NetWatch одновременно просят доступ к вышке.',
 'Передать эфир Voodoo Boys','Вызвать NetWatch',
 'Диспетчеры слышат весь район. В эфир попали и частные разговоры.',
 'Связь восстановлена только для зарегистрированных квартир. Подвалы молчат.'],
 ['Красная линия',4,5,'Банды делят станцию. Последний поезд стоит в тоннеле с пассажирами.',
 'Попросить Maelstrom дать ток','Договориться с Tyger Claws',
 'Поезд вышел из тоннеля. Теперь Maelstrom требует отключить соседний дом.',
 'Станция открыта. Tyger Claws забирают выручку у кассира.']
] as const
const origin=s=>['street','nomad','corpo'].indexOf(s.path)
export function cityStory(s){
 const r=s.run,n=r.counters
 if(s.age<36||s.end||s.chrome.crisis||r.battle||r.encounter||r.choice||r.msg)return
 const queue=(i,stage)=>{r.encounter={k:8,kind:3,i,stage,miss:0}}
 if(n.thread){
  if(s.age>=n.returnAt)queue(n.thread-1,1)
  return
 }
 if(s.age<(n.nextStory||40))return
 const f=conflict(s)
 if(f.phase<2&&s.city.place===f.area&&!f.backing)return queue(6,0)
 const i=[...(s.city.place===6||s.city.shifts[10]?[3]:[]),origin(s),...(news(s)===1||news(s)===5?[4]:[]),...(news(s)===3||news(s)===6?[5]:[])].find(i=>!n['endingCity'+i])
 if(i!==undefined)queue(i,0)
}
export function chronicles(s){
 const n=s.run.counters
 return streets.flatMap(([title,a,b,,, ,x,y],i)=>{
  const end=n['endingCity'+i],open=n.thread===i+1
  if(!end&&!open)return []
  const side=open?n.threadSide:end>2?2:1
  return [{title,text:end===5?'Ты остался в стороне.':(side===1?x:y)+' '+(open?'Продолжение '+(n.returnAt>s.age?'· осталось полугодий '+(n.returnAt-s.age)+'.':'при первой возможности.'):[1,3].includes(end)?'Сделка закрыта в пользу '+factions[side===1?a:b]+'.':'Свидетели передали дело журналистам.')}]
 })
}
function streetScene(s){
 const {i,stage}=s.run.encounter,n=s.run.counters
 const pick=(title,hint)=>({title,hint,j:-1,chance:100})
 if(i===6){
  const f=conflict(s)
  return {title:districts[f.area]+' · борьба за район',tag:'Фракции',text:'До развязки осталось полугодий · '+f.left+'. Поддержанная сторона победит. В период её контроля местные профильные гиги получат +15% к базовой оплате.',options:[...f.sides.map((v,k)=>pick('Поддержать '+factions[v],'+10 к репутации · '+factions[f.sides[1-k]]+' −6 · HEAT +5')),pick('Сохранить нейтралитет','Стороны решат исход сами')]}
 }
 const [title,a,b,start,left,right,x,y]=streets[i],ally=factions[n.threadSide===1?a:b]
 return {title,tag:'Город · '+(stage+1)+'/2',text:stage?(n.threadSide===1?x:y):start,options:stage?[
  pick('Закрыть сделку',ally+' +8 · +2 500 €$ · HEAT +8'),
  pick('Передать материалы журналистам',ally+' −5 · +3 Cred · HEAT −10')
 ]:[pick(left,factions[a]+' +6 · '+factions[b]+' −3'),pick(right,factions[b]+' +6 · '+factions[a]+' −3'),pick('Не вмешиваться','Завершить без последствий')]}
}
function decideStreet(s,index){
 const r=s.run,{i,stage}=r.encounter,n=r.counters,c=s.city,scene=streetScene(s)
 check(Number.isInteger(index)&&index>=0&&index<scene.options.length)
 const rep=(id,v)=>{c.rep[id]=clamp(c.rep[id]+v,-100)}
 if(i===6){
  const f=conflict(s)
  if(index<2){
   rep(f.sides[index],10);rep(f.sides[1-index],-6);c.heat=clamp(c.heat+5)
   n.front=f.cycle+1;n.side=index+1
  }
  n.nextStory=s.age+2
 }else if(stage){
  rep(streets[i][n.threadSide],index?-5:8)
  if(index)s.cred+=3
  else s.cash+=2500
  c.heat=clamp(c.heat+(index?-10:8))
  n['endingCity'+i]=2*(n.threadSide-1)+index+1
  delete n.thread;delete n.threadSide;delete n.returnAt
  n.nextStory=s.age+5
 }else if(index===2){n['endingCity'+i]=5;n.nextStory=s.age+5}
 else{
  rep(streets[i][1+index],6);rep(streets[i][2-index],-3)
  n.thread=i+1;n.threadSide=index+1;n.returnAt=s.age+2
 }
 r.msg=scene.title+' · '+scene.options[index].title+' · '+scene.options[index].hint
 r.encounter=null
}
