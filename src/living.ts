import {actors} from './catalog.ts'
import {check} from './content.ts'
import {attr} from './combat.ts'
import {diplomacy,roll,clamp,maxLevel,xpRate,did,flag} from './rules.ts'
import {ties} from './perks2.ts'
import {gain,need} from './engine.ts'

const who=i=>actors[i][0]
const roles=[
 ['Курьер','Диспетчер','Глава службы доставки'],
 ['Механик','Бригадир','Владелец мастерской'],
 ['Аналитик','Начальник отдела','Директор филиала'],
 ['Стажёр клиники','Хирург','Главврач'],
 ['Репортёр','Редактор','Издатель']
]
const news=['Новая работа','Повышение','Потеря контракта','Смена профессии','Крупная сделка','Ссора','Примирение','Личный счёт','Открытие','Помощь','Провал','Отказ','Гибель','Спасение','Предательство']
const wealth=['В долгах','Стабильный доход','Есть капитал','Состояние']
const job=p=>roles[p.field][p.rank]
const time=a=>Math.floor(a/2)+(a%2?',5':'')
export const profile=p=>p?.field===undefined?'':job(p)+' · '+wealth[p.funds]+(p.rival!=null?' · Конфликт с '+who(p.rival):'')
const note=(s,i,k,other=-1)=>{
 const r=s.run,p=r.story[i]
 r.bulletin=[{i,k,other,at:s.age,role:p.field===undefined?-1:p.field*3+p.rank},...(r.bulletin||[])].slice(0,16)
}
export const headlines=s=>(s.run.bulletin||[]).map(({i,k,other,at,role})=>time(at)+' г. · '+who(i)+' — '+news[k]+(other>=0?' · '+who(other):role>=0&&k<=3?' · '+roles[Math.floor(role/3)][role%3]:''))
const tasks=[
 ['Двойное дно','На складе заблокировали смену. За воротами горит аккумуляторный отсек.','Выбить ворота','Увести погрузчик',0,1],
 ['Обходная линия','Мост закрыли. На другой стороне ждут донорское сердце. Холодильник продержится три минуты.','Проскочить по эстакаде','Убедить патруль',1,4],
 ['Последний генератор','В реанимации погас свет. На щите обуглились все метки.','Собрать резервную линию','Раскрутить маховик',2,0],
 ['Белый шум','Из базы стирают имена свидетелей. Архив ещё доступен с одного терминала.','Перенести архив','Изолировать накопитель',3,2],
 ['Прямой эфир','В студию пришли с ордером. Нужно выиграть минуту, чтобы запись ушла в эфир.','Потребовать прямого включения','Подменить сигнал',4,3],
 ['Нулевая частота','Старая станция передаёт голоса людей, которых нет в городских реестрах. До сноса башни один час.','Записать голоса','Взобраться на антенну',3,1]
]
export const builds=[
 ['Ночная школа',450000,'+5 п.п. к проверкам в новых делах знакомых'],
 ['Убежище',850000,'Дополнительно снимает 3 стресса каждые полгода'],
 ['Свободное радио',1400000,'+3 п.п. к шансам на гигах']
]
export const built=(s,j)=>did(s,'public'+j)
export const sponsor=s=>actors.findIndex((_,i)=>{const p=s.run.story[i];return p&&!p.dead&&p.bond>=60})
export function fund(s,j){
 const i=sponsor(s)
 check(Number.isInteger(j)&&builds[j]&&i>=0&&!built(s,j)&&s.age>=36&&s.cash>=builds[j][1])
 s.cash-=builds[j][1];flag(s,'public'+j);note(s,i,8)
 s.run.msg=who(i)+' открывает проект «'+builds[j][0]+'» · '+builds[j][2]
}
const queue=(s,i,kind,delay,other=-1)=>{
 const q=s.run.mail??=[]
 if(!q.some(x=>x.i===i&&x.kind===kind))q.push({i,kind,other,at:s.age,due:s.age+delay})
}
const live=(s,i)=>s.run.story[i]&&!s.run.story[i].dead
const validMail=(s,m)=>live(s,m.i)&&(m.kind==='vendetta'?s.run.story[m.i].betrayed:
 (m.other<0||live(s,m.other))&&!s.run.story[m.i].betrayed&&(m.other<0||!s.run.story[m.other].betrayed))
function unlink(s,i){
 const p=s.run.story[i]
 if(p.rival!=null){delete s.run.story[p.rival].rival;delete p.rival}
}
// Calendar draws never advance the RNG for fights or meetings.
function die(s,k){
 let x=s.seed^Math.imul(s.age,1597334677)^Math.imul(k,2654435761)
 x=Math.imul(x^(x>>>16),0x7feb352d)
 return ((x^(x>>>15))>>>0)%10000
}
export function evolve(s,old,c){
 const r=s.run,ps=r.story
 if(c.type==='extra'){
  for(const key of Object.keys(ps)){
   const i=+key,p=ps[i],before=old.run.story[i]||{}
   if(p.dead){if(!before.dead){unlink(s,i);note(s,i,12)}continue}
   if(p.betrayed&&!before.betrayed){note(s,i,14);queue(s,i,'vendetta',10+die(s,i)%21)}
   else if(p.saved&&!before.saved){note(s,i,13);queue(s,i,'return',4+die(s,i)%9)}
   else if(p.left&&!before.left)queue(s,i,'regret',6+die(s,i)%11)
   else if(p.finish===3&&!before.finish&&!p.saved)queue(s,i,'return',6+die(s,i)%9)
  }
 }
 if(r.mail?.length){
  for(const m of r.mail)if(m.kind==='split'&&!validMail(s,m))unlink(s,m.i)
  r.mail=r.mail.filter(x=>validMail(s,x))
 }
 if(c.type!=='turn'||s.age<36||s.age%4)return
 const ids=actors.map((_,i)=>i).filter(i=>live(s,i))
 if(!ids.length)return
 const fresh=ids.filter(i=>ps[i].field===undefined)
 const pool=fresh.length&&die(s,2)<6500?fresh:ids
 const i=pool[die(s,3)%pool.length],p=ps[i],d=die(s,4)%100
 let k=0
 if(p.field===undefined){delete p.news;p.field=die(s,5)%5;p.rank=0;p.funds=1}
 else if(p.rival!=null)return
 else if(d<35&&p.rank<2){p.rank++;p.funds=Math.min(3,p.funds+1);k=1}
 else if(d<55){p.rank=Math.max(0,p.rank-1);p.funds=Math.max(0,p.funds-1);k=2}
 else if(d<70){p.field=(p.field+1+die(s,6)%4)%5;p.rank=0;k=3}
 else if(d<85&&ids.length>1&&!p.betrayed&&p.bond>=0){
  const j=ids.find(j=>j!==i&&ps[j].rival==null&&ps[j].bond>=0&&!ps[j].betrayed)
  if(j!==undefined){p.rival=j;ps[j].rival=i;note(s,i,5,j);queue(s,i,'split',1,j);return}
  return
 }else{p.funds=Math.min(3,p.funds+1);k=4}
 note(s,i,k)
 if(k===2&&p.funds===0&&i>7&&!p.finish&&p.bond>=0&&!p.debt&&!p.warn&&die(s,9)<3500){
  p.warn=true
  if(!r.msg&&!r.encounter&&!s.chrome.crisis&&!r.choice)r.msg=who(i)+' теряет контракт. За долги уже пришли.'
 }
 if(p.bond<0||p.betrayed||p.warn||p.debt)return
 const a=attr(s),best=a.indexOf(Math.max(...a))
 if(!did(s,'signal')&&die(s,7)<160){queue(s,i,'task5',1);flag(s,'signal')}
 else if(die(s,8)<3800&&!did(s,'task'+best)){queue(s,i,'task'+best,1);flag(s,'task'+best)}
}
export function deliver(s){
 const r=s.run
 const m=r.mail?.filter(m=>m.due<=s.age).sort((a,b)=>a.due-b.due)[0]
 if(m)r.encounter={k:6,type:'letter',i:m.i,other:m.other,kind:m.kind}
}
const current=s=>s.run.mail?.find(m=>m.i===s.run.encounter.i&&m.kind===s.run.encounter.kind)
export function letter(s){
 const {kind,i,at,other}=current(s),p=s.run.story[i],options=[]
 const add=(title,j,hint)=>options.push({title,j,hint,chance:j<0?100:clamp(62+diplomacy(s,j)+4*(attr(s)[j]-(kind==='task5'?16:8))+5*built(s,0)-Math.floor(s.stress/15),12,95)})
 let text='',tag='Эхо прошлого'
 const pay=3000+3000*(p.funds||0)+2000*(p.rank||0)
 const loss=Math.min(s.cash,6000+pay)
 if(kind==='vendetta'){
  text='В '+time(at)+' ты продал наводку. Теперь '+who(i)+' '+(p.rank===2?'использует служебные связи и ':'')+'требует вернуть долг. Двое уже стоят у двери.'
  const cost='Провал · −15 HP и −'+loss+' €$'
  add('Выломать решётку',0,cost);add('Стравить вышибал',4,cost)
 }else if(kind==='return'){
  text=(p.saved?'В '+time(at)+' ты спас мне жизнь.':'Мы своё дело довели до конца.')+' Теперь моя очередь. Могу оплатить счёт или подчистить твоё досье.'
  add('Принять перевод',-1,'+'+pay+' €$');add('Зачистить следы',-1,'−35 HEAT · −10 стресса')
 }else if(kind==='regret'){
  text='В '+time(at)+' ты отказался помочь. Теперь здание идёт под снос. Дашь людям ещё одну ночь, чтобы вывезти вещи?'
  add('Остановить бригаду',4,'Успех · +'+ties(s,20)+' доверия. Провал · −10 доверия')
  add('Пройти мимо',-1,'−5 доверия')
 }else if(kind==='split'){
  tag='Раскол'
  text=who(other)+' опубликовал счета. '+who(i)+' требует снять материал, иначе их общее дело закроется.'
  add('Снять публикацию',-1,who(i)+' +'+ties(s,12)+' · '+who(other)+' −18')
  add('Оставить в эфире',-1,who(other)+' +'+ties(s,12)+' · '+who(i)+' −18')
  add('Проверить каждую цифру',3,'Оба · +'+ties(s,10)+' доверия или −10 при провале')
 }else{
  const n=+kind.slice(4),t=tasks[n]
  tag=n===5?'Редкий сигнал':'Личное задание'
  text=t[0]+'. '+t[1]
  const hint='Успех · '+(n===5?50000:pay)+' €$ и XP. Провал · −10 HP, −8 доверия'
  add(t[2],t[4],hint);add(t[3],t[5],hint)
 }
 return {title:who(i),tag,text:(profile(p)?profile(p)+'. ':'')+text,options,pay,loss}
}
export function resolveLetter(s,index,e){
 const r=s.run,m=current(s),{kind,i,other}=m,p=r.story[i],{options,pay,loss}=letter(s),o=options[index]
 check(Number.isInteger(index)&&o)
 const win=o.j<0||roll(s)<o.chance
 r.mail.splice(r.mail.indexOf(m),1);r.encounter=null
 const bond=(a,n)=>{a.bond=clamp(a.bond+ties(s,n),-100);if(a.bond<0&&!a.finish)a.finish=1}
 let result=''
 if(kind==='vendetta'){
  p.reckoned=true
  if(!win){s.cash-=loss;s.hp=Math.max(1,s.hp-15)}
  result=win?'Погоня сорвалась':'Расплата · −'+loss+' €$ · ранение'
 }else if(kind==='return'){
  if(!index)s.cash+=pay
  else{s.city.heat=Math.max(0,s.city.heat-35);s.stress=Math.max(0,s.stress-10)}
  result=index?'Следы уничтожены':'Перевод получен'
 }else if(kind==='regret'){
  bond(p,index?-5:win?20:-10);result='Доверие '+p.bond
 }else if(kind==='split'){
  const q=r.story[other]
  bond(p,index===2?win?10:-10:index?-18:12);bond(q,index===2?win?10:-10:index?12:-18)
  if(index===2&&win)note(s,i,6,other)
  unlink(s,i);result='Доверие '+p.bond+' · '+who(other)+' '+q.bond
 }else if(win){
  const j=o.j;s.cash+=kind==='task5'?50000:pay
  e.i=j;e.xp=s.stats[j]>=maxLevel(s)?0:Math.round(need(s.stats[j])*.35*(1+xpRate(s,j)/100))
  gain(s,j,e.xp);result='Дело закрыто · +'+e.xp+' XP'
 }else{s.hp=Math.max(1,s.hp-10);bond(p,-8);result='Ранение · доверие '+p.bond}
 if(kind!=='split'||index!==2||!win)note(s,i,kind==='vendetta'?7:kind==='regret'&&index?11:win?9:10,other)
 r.msg=who(i)+' · '+result
}
const id=n=>Number.isInteger(n)&&n>=0&&n<actors.length
const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<=n
export function verifyWorld(s){
 const r=s.run,q=r.mail??[],b=r.bulletin??[],a=r.encounter
 check(Array.isArray(q)&&q.length<=actors.length*5&&Array.isArray(b)&&b.length<=16)
 for(const v of b)check(id(v.i)&&int(v.k,news.length-1)&&(v.other===-1||id(v.other))&&int(v.at,s.age)&&(v.role===-1||int(v.role,14)))
 for(const [i,p] of Object.entries(r.story)){
  if(p.field!==undefined)check(int(p.field,4)&&int(p.rank,2)&&int(p.funds,3))
  if(p.rival!=null)check(id(p.rival)&&r.story[p.rival]?.rival===+i&&+i!==p.rival)
 }
 const keys=new Set()
 for(const m of q){
  const key=m.i+':'+m.kind
  check(!keys.has(key)&&id(m.i)&&validMail(s,m)&&int(m.at,s.age)&&int(m.due,m.at+30)&&m.due>m.at&&['return','vendetta','regret','split','task0','task1','task2','task3','task4','task5'].includes(m.kind))
  check(m.kind==='split'?id(m.other)&&r.story[m.i].rival===m.other:m.other===-1)
  keys.add(key)
 }
 if(a?.type==='letter')check(a.k===6&&current(s)?.due<=s.age&&current(s).other===a.other)
}
