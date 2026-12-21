import {ties} from './perks2.ts'
import {actors} from './catalog.ts'
import {industries,rank,jobs,stats,factions} from './city.ts'
import {company,employers,rivals,strikes} from './employment.ts'
import {check} from './content.ts'
import {gain,need,effective} from './engine.ts'
import {clamp,roll,maxLevel,careerXP,diplomacy,repGain} from './rules.ts'

// Rival, professional contact, selection, field assignment, two approaches each.
const files=[
 ['Ота',16,'Начальник требует повесить недостачу на коллегу. Взамен обещает его кресло.','Подставить коллегу','Извлечь переписку',4,3,'Совет прячет расходы на слежку в зарплатах стажёров.','Проверить ведомость','Договориться о возврате',3,4],
 ['Леон',11,'Два пациента, один аппарат. Конкурент требует обслужить спонсора первым.','Собрать второй контур','Выторговать аппарат',2,4,'Травму скрывает неисправный сканер. Пациент уже на столе.','Стабилизировать вручную','Перепрошить сканер',1,2],
 ['Клык',2,'Смотрящий назначит старшим того, кто вернёт пропавшую кассу.','Прижать должника','Предложить сделку',0,4,'Сделку накрыли. Улица перекрыта с двух сторон.','Проломить ограду','Уйти по крышам',0,1],
 ['Инга',6,'На защите проекта конкурента узнаёшь свой чертёж.','Собрать прототип','Восстановить историю правок',2,3,'Манипулятор зажал рабочего. Аварийная кнопка сорвана.','Разжать захват','Закоротить привод',0,2],
 ['Бриггс',20,'На отборе командиров инструктор бросает дымовую шашку в казарму.','Вынести раненого','Вывести взвод голосом',0,4,'На посту грузовик без номеров идёт на таран.','Поднять заслон','Сбить машину с курса',1,0],
 ['Спектр',1,'Место архитектора получит первый, кто вытащит архив из горящего узла.','Перенести образ','Охладить стойку',3,2,'Напарник застыл в глубоком погружении. Пульс падает.','Найти обратный маршрут','Отключить в нужный миг',3,1],
 ['Роза',10,'Владелец сети ищет закупщика. Партия уценена, но пломбы целы не везде.','Сбить цену','Проверить пломбы',4,2,'На складе две накладные с одинаковой подписью.','Сверить архив','Разговорить кладовщика',3,4],
 ['Седой',15,'Совет клана выбирает ведущего колонны. Песок скрыл дорогу.','Вести по следу','Настроить маяк',1,2,'У последней машины лопнула ось. Буря в десяти минутах.','Поставить заплатку','Вытолкнуть из колеи',2,0],
 ['Гром',3,'На пробах в ударную группу нужно пройти двор под огнём.','Прикрыть группу щитом','Обойти по карнизу',0,1,'Клиент зажат в лифте, а двери заминированы.','Снять запал','Вытащить через люк',2,0],
 ['Моль',13,'Две команды претендуют на один заказ. Заказчик выбирает посредника.','Развести зоны работы','Сверить записи звонков',4,3,'Связной в панике выдал адрес укрытия.','Назначить ложную встречу','Успеть к связному',4,1],
 ['Клык',11,'С КПП пропал груз медикаментов. Клык требует задержать весь квартал.','Остановить фургон','Сверить метки груза',0,2,'У ворот стадиона заклинило створку. Внутри осталась смена.','Поднять створку','Перезапустить привод',0,2]
]
const senior=[
 ['Аудиторы требуют список сотрудников с нелегальным хромом.','Обезличить реестр','Взять ответственность',3,4],
 ['Карантин отрезал клинику от банка крови.','Наладить фильтрацию','Провести курьера',2,1],
 ['Банда требует выдать информатора до полуночи.','Запутать следы','Убедить главаря',3,4],
 ['Проект отзывают за час до начала серийной сборки.','Испытать под нагрузкой','Доказать подлог',2,3],
 ['Штаб отдал приказ бросить группу в окружении.','Вывести по каналу','Добиться отмены',1,4],
 ['След клиента обнаружен в памяти чужого импланта.','Стереть сигнатуру','Отсоединить модуль',3,2],
 ['Таможня арестовала весь сезонный запас.','Оспорить арест','Разобрать пломбу',4,2],
 ['Два клана претендуют на последнюю скважину.','Разделить доступ','Запустить старую помпу',4,2],
 ['Отряд попал под огонь собственной турели.','Закрыть бойцов','Вырвать кабель',0,1],
 ['Клиент предлагает двойную оплату за имена команды.','Подменить досье','Обвести клиента вокруг пальца',3,4],
 ['Патруль BARGHEST требует закрыть ворота перед колонной беженцев.','Взять командование','Открыть запасной шлюз',4,2]
]
const disasters=['Банкротство','Массовое сокращение','Корпоративная война','Предательство руководства']
const fallout=['Филиал закрывают. Осталась одна ставка на ликвидацию.','В новом расписании нет твоего имени.','Отряд конкурентов блокирует офис.','Начальство записало на тебя пропавший груз.']
export function afterShift(s){
 const c=s.city,i=c.career,n=c.shifts[i],v=s.run.counters
 const draw=roll(s)
 let type=''
 if(n>=5&&draw<3&&s.age>=(v.nextCrisis||0))type='crisis'
 else if([2,7,15].includes(n))type='race'
 else if(n===4)type='field'
 else if(i!==10&&n>=6&&draw<13&&c.rep[company(s,i)]>=15&&s.age>=(v.nextOffer||0))type='offer'
 else if(n>=6&&draw<30&&n-(v['case'+i]||0)>=3)type='field'
 if(!type)return
 if(type==='offer')v.nextOffer=s.age+8
 if(type==='crisis')v.nextCrisis=s.age+10
 v['case'+i]=n
 s.run.encounter={k:7,i,type,variant:Math.floor(roll(s)*4/100)}
}
export function validateJob(s){
 const a=s.run.encounter
 if(a?.k!==7)return
 check(Number.isInteger(a.i)&&a.i>=0&&a.i<11&&a.i===s.city.career&&s.city.shiftAt===s.age&&['race','field','offer','crisis'].includes(a.type)&&Number.isInteger(a.variant)&&a.variant>=0&&a.variant<4&&!s.end&&!s.run.battle&&!s.run.choice&&!s.chrome.crisis)
}
const target=(s,i)=>company(s,i)===employers[i]?rivals[i]:employers[i]
export function jobScene(s){
 const {i,type,variant}=s.run.encounter,c=s.city,n=c.shifts[i],f=files[i],p=s.run.story[f[1]]
 const options=[],boss=factions[company(s,i)],r=rank(s,i)
 let title=industries[i]+' · '+boss,text='',tag=jobs[i][r]
 const add=(title,j,hint,mode='try',bonus=0)=>{
  const difficulty=type==='crisis'?13:n<=2?5:n<=7?8:n<=15?11:14
  const chance=j<0?100:clamp(62+(difficulty<=10?5:2)+4*(effective(s,j)-difficulty)-Math.floor(s.stress/15)+bonus+diplomacy(s,j),12,96)
  options.push({title,j,hint,mode,chance})
 }
 if(type==='offer'){
  const rival=factions[target(s,i)]
  text=rival+' предлагает перейти вместе с клиентской базой. Стаж останется. Бывший работодатель запомнит уход.'
  add('Перейти в '+rival,-1,'+2500 €$ · ставка +10% на 4 смены · '+boss+' −20','switch')
  add('Остаться',-1,boss+' +'+repGain(s,company(s,i),10)+' · премия 900 €$','stay')
  add('Потребовать встречное предложение',4,'Успех · +4000 €$ и XP. Провал · выговор')
 }else if(type==='crisis'){
  tag=disasters[variant];text=fallout[variant]+' При провале тебя уволят. Повторный найм через год.'
  add(['Провести аудит','Защитить показатели','Прорвать оцепление','Восстановить журнал'][variant],[3,stats[i],0,2][variant],'Сохранить место · XP')
  add(['Выкупить время','Уговорить комиссию','Увести группу','Разоблачить начальника'][variant],[4,4,1,3][variant],'Сохранить место · XP')
 }else{
  const race=type==='race',event=race?f.slice(2,7):n>=8&&variant%2===0?senior[i]:f.slice(7)
  tag=race?'Конкурс · соперник '+f[0]:'Профессиональное задание'
  text=event[0]+(race?' Для повышения всё ещё нужен профильный навык.':'')
  const hint=race?'Победа · +1 к продвижению и XP. Проигрыш · −1 и выговор':(p?.dead||p?.bond<0?'Премия и XP':(p?'Доверие до +'+ties(s,12):'Знакомство')+' · '+actors[f[1]][0]+' · премия и XP')+'. Провал · выговор'
  add(event[1],event[3],hint+(race&&i===0?' · HEAT +10 при подставе':''),race&&i===0?'frame':'try')
  add(event[2],event[4],hint)
  if(!race&&p?.bond>=40&&!p.dead)add('Подключить союзника',stats[i],hint+' · +15 п.п.','try',15)
  if(race&&i===0)add('Предупредить коллегу',4,'Успех · +1 к продвижению. Провал · увольнение на год','warn')
  else if(race)add('Уступить место',-1,'−1 к продвижению · без выговора','pass')
 }
 return {tag,title,text:text+' Выговоры · '+strikes(s,i)+'/2. Два подряд — понижение на три смены.',options}
}
export function answerJob(s,index,e){
 const {i,type}=s.run.encounter,o=jobScene(s).options[index]
 check(o&&Number.isInteger(index))
 const c=s.city,v=s.run.counters,r=s.run,old=rank(s,i),dept=company(s,i)
 const rep=(k,n)=>c.rep[k]=clamp(c.rep[k]+repGain(s,k,n),-100)
 const plus=k=>v[k+i]=(v[k+i]||0)+1
 const finish=t=>{r.msg=industries[i]+' · '+t;r.encounter=null}
 if(o.mode==='switch'){
  v['strikes'+i]=0
  rep(dept,-20);v['switch'+i]=1-(v['switch'+i]||0);const to=company(s,i)
  c.rep[to]=Math.max(5,c.rep[to]);v['premium'+i]=c.shifts[i]+4;s.cash+=2500
  return finish('Новый работодатель · '+factions[to]+' · четыре смены с надбавкой')
 }
 if(o.mode==='stay'){v['strikes'+i]=0;rep(dept,10);s.cash+=900;return finish('Бонус за верность · '+factions[dept]+' +'+repGain(s,dept,10))}
 if(o.mode==='pass'){v['strikes'+i]=0;plus('delay');return finish('Место получает '+files[i][0]+' · продвижение −1')}
 if(o.mode==='frame')c.heat=clamp(c.heat+10)
 if(roll(s)>=o.chance){
  if(type==='crisis'||o.mode==='warn'){
   v['fired'+i]=s.age+2;c.career=-1;v['strikes'+i]=0
   return finish('Увольнение · найм через год. Стаж сохранён, другие профессии открыты')
  }
  if(type==='race')plus('delay')
  rep(dept,-5)
  const down=plus('strikes')>=2
  if(down){v['down'+i]=c.shifts[i]+3;v['strikes'+i]=0}
  return finish((type==='race'?files[i][0]+' выигрывает · продвижение −1 · ':'')+(down?'Понижение на три смены':'Выговор 1/2')+' · '+factions[dept]+' −5')
 }
 v['strikes'+i]=0
 e.i=o.j;e.xp=s.stats[o.j]>=maxLevel(s)?0:Math.round(need(s.stats[o.j])*.18*(1+careerXP(s,o.j)/100))
 gain(s,o.j,e.xp)
 if(type==='race')plus('merit')
 s.cash+=type==='offer'?4000:500+old*450
 let result=type==='race'?'Конкурс выигран · продвижение +1':type==='crisis'?'Место сохранено':'Задание выполнено'
 if(type==='field'){
  const id=files[i][1],p=r.story[id]
  if(!p){r.story[id]={bond:ties(s,12),visits:1,at:s.age};result+=' · Новый контакт · '+actors[id][0]}
  else if(!p.dead&&p.bond>=0){const d=Math.min(ties(s,12),100-p.bond);p.bond+=d;result+=' · '+actors[id][0]+' доверие +'+d}
 }
 if(rank(s,i)>old)result+=' · Повышение · '+jobs[i][rank(s,i)]
 finish(result)
}
