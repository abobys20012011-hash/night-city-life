import {advanceTurf,turfAct} from './turf.ts'
import {runRoute} from './horizon.ts'
import {reply} from './diary.ts'
import {resolveBlock} from './city.ts'
import {grade,chapters,pathsOfWork} from './specs.ts'
import {evolve,deliver,fund} from './living.ts'
import {project,track,schedule,cityStory,resolveDeep} from './district.ts'
import {trial,ties} from './perks2.ts'
import {answerJob,afterShift} from './careers.ts'
import {visit,answer,aid} from './social.ts'
import {actors,goals,bosses,equipment} from './catalog.ts'
import {attr,eq,enter,gate,fight} from './combat.ts'
import {diplomacy,repGain,did,flag,inc,has,hasT,deck,clamp,earned,roll,risk,unlock,give,netPower,stressCost,injureChance,xpRate,maxLevel} from './rules.ts'
import {gain,need,dispatch as base,incident,ageRisk,preview,heal,offer,ceiling} from './engine.ts'
import {finalReward,rememberBadges,settle,upgrade} from './legacy.ts'
import {check,actions,attributes} from './content.ts'
import {lesson,drawGoals,progress,allowed,choose,sc,meet,updateGoal} from './goals.ts'
import {rank,team,ledger,jobs} from './city.ts'

export const finales=['Штурм башни Arasaka','Прорыв Blackwall','Устранить директора','Адам Смэшер']
export const cycle=['The New Kid','Rising Stars','Too Much Chrome','The Betrayal','The Final Run']
export const fate=['Canon','Lone Survivor','Save David','To the Moon','Nobody Dies Tonight','A New Legend']
export const scenes=[
 ['Насос встал','В лагере осталось воды на два дня. Мастер ушёл с последним караваном.',['Разобрать насос',2,5],['Привезти воду',0,5],['Поделиться запасом',-1]],
 ['Обрыв связи','Курьер не вышел на связь. Маяк мигает между вагонами.',['Поймать сигнал',3,7],['Догнать поезд',1,6],['Сообщить диспетчеру',-1]],
 ['Лишний пассажир','На блокпосту открывают каждый багажник. Чужак просит о помощи.',['Убедить охрану',4,8],['Обойти пост',1,8],['Оставить у мотеля',-1]],
 ['Бесхозный сейф','Дилер предлагает разделить находку. Замок ещё под током.',['Обесточить',2,10],['Вскрыть вручную',0,10],['Взять долю',-1]],
 ['Красная линия','Сигнал проходит прямо в зрительный нерв. До перегрузки пара секунд.',['Изолировать ядро',3,18],['Разомкнуть контур',2,17],['Сжечь буфер',-1]],
 ['Дрон на хвосте','Над улицей гудят винты. Патруль перекрывает квартал.',['Уйти дворами',1,12],['Подменить приказ',4,13],['Сдаться патрулю',-1]]]
export const odds=(s,i,d)=>i<0?100:clamp(Math.round(61+(d<=8?6:d<=12?3:0)+4*(attr(s)[i]-d)+diplomacy(s,i)-Math.floor(s.stress/20)),5,98)
function encounter(s,k){
 const r=s.run
 r.encounter={id:s.age+'-'+inc(s,'enc'),k,choices:scenes[k].slice(2).map(([label,i,d])=>({label,i,d:d||0,p:odds(s,i,d)}))}
}
function resolve(s,i){
 const r=s.run,{k,choices}=r.encounter,o=choices[i]
 check(o)
 const safe=o.i<0,win=safe||roll(s)<o.p
 r.encounter=null
 if(k===4){
  r.corrupt=40
  const loss=safe?20:win?0:Math.round(40*(has(s,13)?.7:1))
  s.chrome.loss=Math.min(200,s.chrome.loss+loss);r.msg='Канал отсечён · заражение 40% · −'+loss+' HUM'
 }else if(k===5){
  s.city.heat=win?Math.max(0,s.city.heat-(safe?50:15)):100
  if(safe)s.cash-=Math.min(2500,s.cash)
  if(!win||safe)s.hp=Math.max(1,s.hp-Math.round((safe?5:25)*(hasT(s,63)?.85:1)))
  if(win&&!safe){inc(s,'pursuit');flag(s,'hunt');if(did(s,'leak')||s.city.rep.slice(0,4).some(x=>x<=-75))flag(s,'escapeHunt')}
  r.msg=win&&!safe?'Погоня окончена':'Патруль задержал тебя'
 }else{
  const pay=safe?100:win?(k===3?6500:1250+Math.min(3750,s.cred*30)):0
  s.cash+=pay
  if(!win)s.stress=clamp(s.stress+stressCost(s,6))
  r.msg=win?'Получено '+pay+' €$':'Неудача · стресс вырос'
  if(k===3&&win&&!safe&&roll(s)<35*(1+.3*hasT(s,39)+.3*hasT(s,62))){
   const prize=['EQ03','EQ06','EQ08','EQ10'].find(k=>!r.items.includes(k))
   if(prize){give(s,prize);r.msg+=' · '+eq[prize][1]}
  }
 }
}
export function operations(s){
 const r=s.run,c=s.city,[B,R,T,I,C]=attr(s),u=s.cred,f=k=>did(s,k),n=r.counters,rows=[]
 const op=(id,label,need,condition,i,d,effect=()=>{},cost=0)=>{
  if(f(id))return
  rows.push({id,label,need,ready:!!condition&&s.age>=(id.startsWith('link')?32:36)&&s.ap>0&&s.cash>=cost,i,d,p:odds(s,i,d),cost,effect})
 }
 const net=['Проверить канал','Ложный адрес','Закрытый реестр','Нулевая трасса','Сигнал из-за стены','Глубокий контур']
 if(r.net<6)op('link'+r.net,net[r.net],'Кибердек · INT '+(5+r.net*2),deck(s)&&I>=5+r.net*2,3,6+r.net*2,()=>{r.net++;if(r.net===5)flag(s,'ai')})
 op('canto','Схема Canto','NET 4 · INT 18',r.net>=4&&I>=18,3,18,()=>unlock(s,'canto'))
 op('core','Сердце сети · Blackwall Core','NET 5 · TECH 15 или победа над [REDACTED]',r.net>=5&&(T>=15||earned(s,'B14')),2,18,()=>{give(s,'CY51');flag(s,'forbidden')})
 op('relic','Энграмма Johnny','NET 2 · Relic для знакомства с Джонни',r.net>=2,3,10)
 op('tower','Досье башни','Arasaka 30 или NET 3',c.rep[0]>=30||r.net>=3,4,11)
 op('raid','Коды штаба','Досье башни · Cred 65',f('tower')&&u>=65,1,15)
 op('mil','Перехват Militech','Cred 50',u>=50,2,13)
 op('lab','Доступ в лабораторию','Cred 50 или TECH 18',u>=50||T>=18,2,14)
 op('market','Тайный рынок','Cred 25',u>=25,4,8)
 op('data','Забрать архив','Досье башни',f('tower'),3,12)
 op('leak','Продать секреты','Архив · HEAT до 100',f('data'),4,12,()=>{c.heat=100;flag(s,'hunt')})
 op('free','Сменить личность','Пережить охоту после утечки',f('escapeHunt')&&f('leak'),4,14)
 op('hunt','Вызвать MaxTac','Cred 40 · HEAT до 100',u>=40,1,10,()=>c.heat=100)
 op('shop','Построить мастерскую','TECH 15',T>=15,2,13,()=>{},25000)
 op('ruin','Заброшенный комплекс','30 исследовательских гигов',n.research>=30,2,16)
 op('oldNet','Архив DataKrash','Комплекс',f('ruin'),3,16,()=>{flag(s,'ai');flag(s,'forbidden')})
 op('relicX','Экспериментальный Relic','Операция «Доступ в лабораторию» · INT 18 · амбиция CO03',f('lab')&&I>=18,3,18)
 const k=r.active
 if(k&&allowed(s,k)){
  const steps={SK02:['concert'],CO02:['exec'],CO03:['life','eternal'],CO05:['trial'],CO07:['control'],NO01:['defend','chief'],NO02:['unite'],NO03:['shipment'],NO05:['design','test'],NO07:['expedition']}[k]||[]
  const list=progress(s,k),labels=goals[k][1].split('; ')
  steps.forEach((id,j)=>{
   const ix=list.length-steps.length+j
   op(id,labels[ix],'Предыдущие вехи амбиции',list.slice(0,ix).every(Boolean),['chief','unite','concert','exec'].includes(id)?4:['control','life','expedition'].includes(id)?3:2,15+j,()=>{if(id==='expedition')flag(s,'forbidden')})
  })
 }
 const links=[
  ['kings','Старое имя King',[27,37,38,39],0,15,'Снова вместе. Команда вернулась в строй.',4],
  ['snakeRun','Дорога Snake Nation',[28,40],1,13,'У клана снова есть безопасный маршрут.',15],
  ['familyTruth','Семейная тайна',[30,31,32],4,13,'Семья раскрыла заговор.',3],
  ['dream','Два слоя памяти',[35,36],2,12,'Запись восстановлена. Внутри архив башни.',0],
  ['mind','Копия сознания',[42,43],3,18,'Сохранилась новая энграмма.',14]]
 for(const [key,title,ids,stat,diff,msg,faction] of links)if(ids.some(i=>r.story[i])){
  op(key,title,'Доверие 50 · '+ids.map(i=>actors[i][0]).join(', '),ids.every(i=>sc(s,i)>=50&&!r.story[i].dead),stat,diff,()=>{
   c.rep[faction]=clamp(c.rep[faction]+repGain(s,faction,20),-100)
   if(key==='dream')flag(s,'data')
   if(key==='mind')flag(s,'relic')
   r.msg=msg+' Репутация +20.'
  })
 }
 const stage=n.cycle||0
 if(stage<5&&r.story[0]&&!r.story[0].dead&&r.story[0].bond>=0){
  const ready=sc(s,0)>=stage*15&&u>=[15,20,25,35,45][stage]
  const step=()=>inc(s,'cycle')
  const req='Доверие '+stage*15+' · Cred '+[15,20,25,35,45][stage]
  if(stage===2||stage===3){
   op('safe'+stage,stage===2?'Уговорить снять хром':'Предупредить команду',req,ready,stage===2?4:3,13,step)
   op('rush'+stage,stage===2?'Оставить хром':'Продать координаты',req,ready,-1,0,()=>{s.cash+=1e4;step()})
  }else op('cycle'+stage,cycle[stage],req,ready,stage===1?1:0,8+stage*2,()=>{
   step()
   if(stage<4){s.cash+=3000;r.msg=stage===0?'Первый заказ закрыт. Дэвид ждёт тебя в гараже.':'За командой следят. Пульс Дэвида зашкаливает.';return}
   const safe=f('safe2'),warn=f('safe3'),lucy=sc(s,1)>=75,all=safe&&warn&&lucy&&sc(s,0)===100&&T>=17&&team(s).length>=3
   const result=r.wins.includes('B13')?5:all?4:safe&&warn&&lucy?3:safe?2:warn?0:1
   if(all)flag(s,'savedAll')
   if(result<2)r.story[0].dead=true
   if(result===1)for(let i=1;i<8;i++)r.story[i]={...r.story[i],dead:true}
   flag(s,'cycleDone');flag(s,'cycleEnd'+result);r.msg='BREAK THE CYCLE · '+fate[result]
  })
 }
 return rows
}
export const canFinal=(s,i)=>s.age>=36&&s.ap&&[
 did(s,'raid')&&s.cred>=70,deck(s)&&s.run.net>=5&&has(s,10),did(s,'data')&&s.cred>=60,gate(s,12)
 ][i]&&!did(s,'final'+(i+1))
const routes=[
 [['Пройти под огнём',1],['Обойти посты через техэтаж',2]],
 [['Прямое подключение',3],['Собрать изолированный контур',2]],
 [['Выманить на встречу',4],['Перехватить кортеж',1]]
] as const
export function finalPlan(s,i,prepared=false){
 check(Number.isInteger(i)&&i>=0&&i<3)
 const [title,stat]=routes[i][Number(prepared)]
 const ap=prepared?2:1
 const chance=odds(s,stat,prepared?16:18)
 const fatal=risk(s,52+i*9-(prepared?24:0))
 return {title,stat,ap,chance,fatal,ready:!!canFinal(s,i)&&s.ap>=ap}
}
function operation(s,i,e,prepared){
 check(canFinal(s,i))
 if(i===3){check(!prepared);return enter(s,12,4)}
 const r=s.run,plan=finalPlan(s,i,prepared)
 check(plan.ready)
 s.ap-=plan.ap
 if(roll(s)<plan.chance){
  flag(s,'final'+(i+1));r.legend=true
  r.msg=finales[i]+' · '+plan.title+' · успех. Статус легенды. За финальные контракты в конце жизни +'+finalReward(r.flags)+' LP всего.'
 }else{
  incident(s,e,'operation',plan.fatal,roll(s)/100)
  r.msg=plan.title+' · '+(!s.end?'Провал · ты выжил':'Операция провалена')
 }
}
function contact(s,i,betray){
 const r=s.run
 check(s.ap&&s.age>=32&&actors[i]&&!r.story[i]?.dead&&(meet(s,i)||r.story[i]))
 const p=r.story[i]??={bond:0,visits:0,at:0}
 check(p.at!==s.age&&p.bond<100&&p.bond>=-50)
 p.at=s.age;p.visits++;s.ap--
 if(p.bond<0){check(!betray&&s.cash>=500);s.cash-=500;p.bond=Math.min(0,p.bond+15);r.msg='Примирение · доверие '+p.bond+' · исход истории сохранён';return}
 if(betray){
  check(p.visits>1&&!(i===0&&r.active==='SK01'&&!did(s,'cycleDone')));p.finish=1;p.betrayed=true;p.bond=-75;s.cash+=3000;s.city.heat=clamp(s.city.heat+20);r.msg='Связь разорвана · +3000 €$';return
 }
 if(p.visits>1)p.bond=clamp(p.bond+ties(s,25))
 r.msg=actors[i][0]+' · '+(p.visits===1?'контакт получен':'доверие '+p.bond)
 if(p.bond>=50){
  if([12,11].includes(i)){s.stress=Math.max(0,s.stress-12);s.chrome.loss=Math.max(0,s.chrome.loss-8)}
  else if([1,5,14,21,24,28,39].includes(i))s.cash+=2500
  else s.cash+=1500
  if(!p.chip){p.chip=true;give(s,['EQ01','EQ02','EQ08','EQ09'][i%4]);r.msg+=' · подарок '+eq[['EQ01','EQ02','EQ08','EQ09'][i%4]][1]}
 }
}
export const slotFor=k=>eq[k][2].split('/')[0]
export function fitted(slots,arg,slot){
 check(Object.hasOwn(eq,arg)&&(slotFor(arg)==='weapon'?['primary','secondary'].includes(slot):slot===slotFor(arg)))
 const next={...slots}
 for(const k in next)if(next[k]===arg)delete next[k]
 if(slots[slot]!==arg)next[slot]=arg
 return next
}
export const resale=id=>Math.floor(Number(eq[id]?.[4])*0.3)||0
export function briefCase(s,i){
 const stage=chapters(s,i),work=pathsOfWork[i]
 if(stage===3)return null
 const [name,text,a,j,b,k,end]=work.cases[stage],cost=stage?3:2
 const reason=grade(s,i)<=stage?'Нужен ранг '+(stage+1):s.age<36?'С 18 лет':s.run.counters['attemptSpec'+i]===s.age?'Следующая попытка через полгода':s.ap<cost?'Нужно '+cost+' AP':''
 const pay=[4800,16500,45000][stage],stress=stressCost(s,5+stage*2)
 const options=[{label:a,j},{label:b,j:k}].map((o,index)=>({...o,chance:odds(s,o.j,[7,12,16][stage]+index)}))
 return {stage,name,text,options,cost,reason,pay,stress,end}
}
function assignment(s,i,stage,index,e){
 const c=briefCase(s,i)
 check(c&&stage===c.stage&&!c.reason)
 const o=c.options[index],r=s.run
 s.ap-=c.cost;r.counters['attemptSpec'+i]=s.age
 const won=roll(s)<o.chance
 if(won){
  r.counters['pathCase'+i]=stage+1;s.cash+=c.pay
  e.i=o.j;e.xp=s.stats[o.j]>=maxLevel(s)?0:Math.round(need(s.stats[o.j])*.25*(1+xpRate(s,o.j)/100))
  gain(s,o.j,e.xp)
  r.msg=c.name+' · '+c.end+(stage===2?' · Мастер · '+pathsOfWork[i].name:'')
 }else{
  s.stress=clamp(s.stress+c.stress)
  r.msg=c.name+' · Провал. Задание сохранено. Повтори через полгода.'
 }
}
function extra(s,key,e){
 const [act,arg,slot]=key.split(':'),i=Number(arg),r=s.run
 if(r.battle){check(act==='fight');return fight(s,arg,e)}
 if(r.choice){check(act==='goal');return choose(s,arg)}
 if(r.encounter){check(act==='resolve');if(r.encounter.k===8){resolveDeep(s,i);if(r.encounter)e.step=true;return};if(r.encounter.k===7)return answerJob(s,i,e);if(r.encounter.k===6)return answer(s,i,e);return resolve(s,i)}
 if(act==='mail'){check(/^mail:([0-9]|[1-4][0-9]):[01]:[01]$/.test(key));return reply(s,i,+slot,+key.split(':')[3])}
 if(act==='block'){check(/^block:[0-7]:[01]:[01]$/.test(key));resolveBlock(s,i,+slot,+key.split(':')[3]);if(Object.values(r.blocks).filter(p=>p.end!==undefined).length===8&&!r.items.includes('EQ110')){give(s,'EQ110');r.msg+=' · Медаль района'};return}
 if(act==='special'){
  check(/^special:[0-4]:[0-2]:[01]$/.test(key))
  return assignment(s,i,+slot,+key.split(':')[3],e)
 }
 if(act==='fund')return fund(s,i)
 if(act==='p2')return project(s,key)
 if(act==='turf')return turfAct(s,key)
 if(act==='horizon'){check(/^horizon:[0-6]:[0-2]$/.test(key));return runRoute(s,i,+slot)}
 if(act==='boss')return enter(s,i)
 if(act==='final'){check(/^final:[0-3](:prep)?$/.test(key));return operation(s,i,e,slot==='prep')}
 if(act==='legend'){check(r.legend);s.end='legend';return}
 if(act==='escape'){check(r.active==='SK07'&&progress(s,'SK07').slice(0,4).every(Boolean));s.end='escape';return}
 if(act==='lesson'){
  const l=lesson(s,i),j=l.j,p=r.story[i];check(l.ready)
  p.at=s.age;s.ap-=2;s.cash-=l.cost
  const win=roll(s)<odds(s,j,l.difficulty)
  const xp=s.stats[j]===maxLevel(s)?0:Math.round((win?.36:.17)*need(s.stats[j])*(1+xpRate(s,j)/100)*(p.finish===3?1.2:1))
  gain(s,j,xp);p.bond=clamp(p.bond+ties(s,win?10:2))
  if(win){
   flag(s,'mission'+i)
   if(l.rep!==undefined)s.city.rep[l.rep]=clamp(s.city.rep[l.rep]+repGain(s,l.rep,8),-100)
   if([12,11].includes(i)){s.stress=Math.max(0,s.stress-25);s.chrome.loss=Math.max(0,s.chrome.loss-15)}
   if([8,17,22,30].includes(i)){s.cash+=l.cost+Math.min(12500,2500+90*s.cred);s.city.heat=clamp(s.city.heat+25)}
   if(i===1)flag(s,'tower')
   if(i===7)s.city.car=true
   if(i===21)flag(s,'forbidden')
   if(i===43)flag(s,'relic')
   if(i===28)flag(s,'snake')
   if(i===2)give(s,'EQ03')
   if(i===6)give(s,'CY11')
  }
  r.msg=l.name+(win?' · успех':' · неудача')+' · +'+xp+' XP '+attributes[j]
  return
 }
 if(act==='contact')return contact(s,i,slot==='sell')
 if(act==='op'){
  const o=operations(s).find(o=>o.id===arg);check(o?.ready)
  s.ap--;s.cash-=o.cost
  if(o.i<0||roll(s)<o.p){flag(s,arg);r.msg=o.label+' · успех';o.effect()}
  else{s.stress=clamp(s.stress+stressCost(s,5));r.msg='Неудача · '+o.label}
  return
 }
 if(act==='enemy'){check(s.ap&&s.age>=36&&i>=0&&i<=16);s.ap--;s.city.rep[i]=clamp(s.city.rep[i]-30,-100);s.city.heat=clamp(s.city.heat+25);return}
 if(act==='sell'){
  const price=resale(arg)
  check(price>0&&r.items.includes(arg)&&!Object.values(r.slots).includes(arg))
  s.cash+=price;r.items.splice(r.items.indexOf(arg),1);e.label='Продано · '+eq[arg][1];return
 }
 if(act==='shop'){
  const price=Number(eq[arg]?.[4]);check(price>0&&s.cash>=price&&!r.items.includes(arg)&&s.age>=32)
  if(slot)r.slots=fitted(r.slots,arg,slot)
  s.cash-=price;give(s,arg);e.label=(slot?'Экипировано · ':'Куплено · ')+eq[arg][1];return
 }
 if(act==='equip'){
  check(r.items.includes(arg))
  r.slots=fitted(r.slots,arg,slot)
  e.label=(r.slots[slot]?'Экипировано · ':'Снято · ')+eq[arg][1]
  return
 }
 if(act==='kit'){check(!r.kit&&s.cash>=1000);s.cash-=1000;r.kit=true;return}
 if(act==='charge'){check(r.phoenix<2&&s.cash>=150000);r.phoenix++;s.cash-=150000;return}
 throw Error('invalid action')
}
export const blocked=s=>!!(s.end||s.chrome.crisis||s.run.choice||s.run.encounter||s.run.battle)
export function dispatch(old,c){
 if(c.type==='upgrade'){check(!old.run.battle&&!old.run.choice&&!old.run.encounter);return upgrade(old,c.id)}
 let s
 if(c.type==='extra'){
  check(old.active&&!old.end&&!old.chrome.crisis)
  s={...old,stats:[...old.stats],xp:[...old.xp],chrome:structuredClone(old.chrome),city:structuredClone(old.city),run:structuredClone(old.run),totals:{...old.totals},legacy:{...old.legacy,keys:[...old.legacy.keys]}}
  s.run.msg=''
  const e={age:s.age,id:'extra',label:'',cash:0,xp:0,level:0,stress:0,fee:0}
  extra(s,c.id,e)
  const up=s.stats.findIndex((v,i)=>v>old.stats[i])
  if(up>=0){e.level=s.stats[up];e.i=up}
  e.cash=Math.max(0,s.cash-old.cash);e.fee=Math.max(0,old.cash-s.cash)
  e.label=e.label||(e.step?(s.run.encounter.last===1?'Этап пройден':'Срыв на этапе') : s.run.msg||s.run.battle?.history[0]||({goal:'Выбор амбиции',boss:'Встреча с боссом',fight:'Бой',shop:'Покупка',equip:'Экипировка',final:'Операция',enemy:'Саботаж',kit:'Аптечка',charge:'Обслуживание',legend:'Легенда',escape:'Отъезд'})[c.id.split(':')[0]]||'Событие').slice(0,175)
  s.log=[e,...old.log.slice(0,99)];s.totals.earned+=e.cash;s.totals.spent+=e.fee
 }else{
  check(!blocked(old)||old.chrome.crisis)
  s=base(old,c)
  s.legacy={...old.legacy,keys:[...old.legacy.keys]}
 }
 const r=s.run
 if(s.hp<=25&&s.hp>0)flag(s,'critical')
 if(s.city.heat===100)flag(s,'wanted')
 if(trial(s)===2&&s.stress>=60)flag(s,'stress60')
 if(trial(s)===4&&s.city.heat>=60)flag(s,'heat60')
 const contest=old.run.encounter?.k===7&&old.run.encounter.type==='race'&&old.city.shifts[old.run.encounter.i]===15
 const job=old.run.encounter?.i
 if(!s.end&&!did(s,'firstChief')&&jobs.some((_,i)=>s.city.shifts[i]>0&&rank(s,i)===3)){
  flag(s,'firstChief');s.cred+=3;r.msg+=' · Первое высшее звание +3 Cred'
 }
 if(contest&&(r.counters['merit'+job]||0)>(old.run.counters['merit'+job]||0)&&!did(s,'careerFinal')){
  flag(s,'careerFinal');s.cred+=2;r.msg+=' · Финал конкурса +2 Cred'
 }
 if(!s.end&&!r.battle&&s.hp>0&&s.hp<=25&&has(s,32)&&r.bio!==s.age&&c.type!=='extra'){s.hp+=heal(s,20);r.bio=s.age}
 if(c.type==='turn'){
  const l=ledger(old),n=r.counters
  n.passive=Math.max(n.passive||0,l.profit-l.upkeep+(old.city.car?100:0))
  n.producers=Math.max(n.producers||0,l.lines.filter(x=>x.gross>x.wage).length)
  if(s.log[0].episode===5&&!s.end)flag(s,'episode')
 }
 if(!s.end&&!s.chrome.crisis&&!r.battle&&!r.choice&&!r.encounter){
  if((!r.asked&&s.age>=26)||(r.asked===13&&s.age>=36))r.choice=s.age>=36?18:13
  else if(r.corrupt>=100)encounter(s,4)
  else if(c.type==='turn'&&old.city.heat>=80)encounter(s,5)
  else if(c.type==='turn'&&s.age>=32&&s.age%7===0)encounter(s,roll(s)<10*(1+.2*hasT(s,15)+hasT(s,39))?3:s.city.place===7?0:1+s.age%2)
 }
 if(c.type==='city'&&/^job(?:[0-9]|10)$/.test(c.id)&&!blocked(s))afterShift(s)
 if(c.type==='gig'||c.type==='turn')aid(s,s.log[0])
 track(s,old,c)
 if(c.type==='turn'&&!s.end)advanceTurf(s,old)
 if(Object.values(r.blocks||{}).filter(p=>p.end!==undefined).length===8)give(s,'EQ110')
 if(r.wins.includes('B15'))give(s,'EQ93')
 if(!s.end)evolve(s,old,c)
 if(c.type==='turn'&&!blocked(s)&&!r.msg)schedule(s)
 if(c.type==='turn'&&!blocked(s)&&s.age>=32&&!r.msg){deliver(s);cityStory(s);if(!blocked(s))visit(s)}
 if(r.choice&&!r.choices.length)drawGoals(s)
 updateGoal(s)
 rememberBadges(s,old)
 return settle(s)
}
