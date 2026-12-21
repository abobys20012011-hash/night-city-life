import {letter,resolveLetter,verifyWorld} from './living.ts'
import {ties,handles} from './perks2.ts'
import {threads,endings} from './threads.ts'
import {actors} from './catalog.ts'
import {check} from './content.ts'
import {attr} from './combat.ts'
import {meet,lesson} from './goals.ts'
import {diplomacy,clamp,roll,maxLevel,xpRate,hasT} from './rules.ts'
import {gain,need} from './engine.ts'

check(endings.length===actors.length&&threads.length===actors.length&&threads.every(x=>x.length===4))
export const rankName=b=>['Враг','Неприязнь','Знакомый','Приятель','Друг','Близкий друг','Доверенное лицо','Нерушимая связь'][[-50,0,20,40,60,80,100,101].findIndex(x=>b<x)]
const name=i=>actors[i][0]
export function record(p,i){
 if(!p)return ''
 return [p.dead?'Погиб':rankName(p.bond)+' · '+p.bond,p.betrayed?'Помнит предательство':'',p.debt?'Ты в долгу':'',p.warn?'В опасности':'',p.saved?'Помнит спасение':'',p.left?'Помнит отказ':'',
 p.finish?['','Пути разошлись','Дело закрыто','Верный союз · '+threads[i][3]+' · +20% XP на тренировках'][p.finish]:!p.dead?'История '+(p.chapter||0)+'/3':'',p.news?['','Нашёл работу','Смена убежища','Поссорился с командой'][p.news]:''].filter(Boolean).join(' · ')
}
const ids=s=>actors.map((_,i)=>i).filter(i=>s.run.story[i]&&!s.run.story[i].dead)
const pick=(s,list)=>list[Math.floor(roll(s)*list.length/100)]
export function visit(s){
 const r=s.run,ps=r.story,known=ids(s)
 const ready=known.filter(i=>ps[i].bond>=0)
 const due=ready.find(i=>ps[i].debt||ps[i].warn)
 const invite=(i,type,other=-1)=>{r.encounter={k:6,i,type,other}}
 if(due!==undefined)return invite(due,ps[due].debt?'debt':'danger')
 if(ready.length&&roll(s)<18){
  const i=pick(s,ready),p=ps[i]
  const news=1+Math.floor(roll(s)*3/100)
  if(p.field===undefined)p.news=news
  p.bond=clamp(p.bond+ties(s,news===3?-4:2),-100)
  if(!p.finish&&i>7&&roll(s)<22){
   p.warn=true;r.msg=name(i)+' под угрозой. На следующей свободной связи понадобится помощь.'
   return
  }
 }
 if(roll(s)>=33)return
 const enemy=known.find(i=>ps[i].bond< -50&&!ps[i].reckoned&&!r.mail?.some(m=>m.kind==='vendetta'&&m.i===i))
 if(enemy!==undefined&&roll(s)<30)return invite(enemy,'revenge')
 const open=ready.filter(i=>!ps[i].finish)
 const strangers=actors.map((_,i)=>i).filter(i=>!ps[i]&&(meet(s,i)||[2,6,10,12,29,35,41].includes(i)))
 if(strangers.length&&(!open.length||roll(s)<32))return invite(pick(s,strangers),'intro')
 if(!open.length)return
 const i=pick(s,open.flatMap(i=>Array(1+Math.floor(ps[i].bond/40)+2*(ps[i].chapter||0)).fill(i)))
 const p=ps[i],others=ready.filter(j=>j!==i&&ps[j].bond>=20)
 if(others.length&&p.bond>=20&&!p.conflict&&roll(s)<18)return invite(i,'conflict',pick(s,others))
 invite(i,'arc')
}
const labels=['Пробиться силой','Проскочить мимо охраны','Вскрыть замок','Перехватить камеры','Заболтать охрану']
export function scene(s){
 if(s.run.encounter.type==='letter')return letter(s)
 const {i,type,other}=s.run.encounter,p=s.run.story[i],n=p?.chapter||0
 const trap=type==="arc"?i%4:0
 const hard=type==='danger'||type==='revenge'||type==='arc'&&n===1
 const diff=hard?11:type==='intro'?5:7+n*2
 const options=[]
 const add=(title,j,hint,mode='work',bonus=0)=>{
  const chance=j<0?100:clamp(62+(hard?4:type==="intro"?8:5)+4*(attr(s)[j]-diff)+bonus+diplomacy(s,j)-Math.floor(s.stress/20),12,96)
  options.push({title,j,hint,mode,chance})
 }
 let text=threads[i][n]
 if(type==='conflict'){
  text=name(other)+' требует отдать запись полиции. '+name(i)+' просит её уничтожить.'
  add('Стереть запись',-1,'+'+ties(s,15)+' доверия у одного, −20 у другого','first')
  add('Передать запись',-1,'−20 доверия у одного, +'+ties(s,15)+' у другого','second')
  add('Согласовать монтаж',4,'Оба получат +'+ties(s,10)+' или потеряют 12 доверия','peace')
 }else if(type==='debt'){
  text='Помнишь, кто вытащил тебя? Мне нужно провести человека через границу.'
  add('Сопроводить',1,'Закрыть долг. Провал стоит 15 HP')
  add('Договориться',4,'Закрыть долг. Провал стоит 15 HP')
  add('Отказаться',-1,'−35 доверия и потеря поддержки','leave')
 }else if(hard){
  text=(type==='danger'?'Меня зажали в тупике. Если не успеешь, мне конец.':type==='revenge'?'Расплата за предательство. Выход перекрыт.':text+['. В дверях двое с оружием. Связь заглушена.','. Сеть под напряжением. Двери заблокированы.','. Дрон уже взял след. Через секунду выстрел.','. На мосту засада. Связь пропала.'][trap])
  const hint=type==='danger'?'Провал · −15 HP и гибель контакта':type==='revenge'?'Провал · −15 HP и до 1500 €$': 'Провал · −15 HP и −10 доверия'
  const pair=[
   [['Прорваться силой',0],['Блефовать',4]],
   [['Изолировать цепь',2],['Перехватить управление',3]],
   [['Уйти с линии огня',1],['Сбить дрон',2]],
   [['Сдвинуть баррикаду',0],['Проскочить на скорости',1]]
  ][trap]
  for(const [title,stat] of pair)add(title,stat,hint)
 }else{
  const j=lesson(s,i).j
  const hint=type==='intro'?'Успех · знакомство и XP. Провал · −15 HP':n===2?'Финал · XP за успех. Провал завершит историю и отнимет 15 HP':'Успех · +'+ties(s,15)+' доверия и XP. Провал · −15 HP и −10 доверия'
  add(labels[j],j,hint)
  const alt=(j+(n===2?3:2))%5
  add(labels[alt],alt,hint)
  if(i===1&&p&&s.cash>=3000)add('Передать оборудование',-1,'−3000 €$ · +'+ties(s,8)+' доверия без XP','finance')
  if(p?.saved)add("Напомнить о спасении",4,"Бонус к COOL · +20 п.п.","work",20)
  if(p?.bond>=60&&!p.left)add('Позвать подкрепление',1,'Доверие 60 · +15 п.п. к проверке REF', 'work',15)
  add('Отказаться',-1,p?'−8 доверия, этап потерян':'Уйти без знакомства','leave')
  if(p&&i!==0)add('Продать наводку',-1,'+3000 €$ · HEAT +20 · враг навсегда','sell')
 }
 return {title:name(i),text:(handles(s).length?handles(s)[0]+", ":"")+text,options,tag:({intro:'Новое знакомство',arc:'Личная история · '+(n+1)+'/3',danger:'Последний шанс',revenge:'Месть',debt:'Ответная услуга',conflict:'Конфликт'})[type]}
}
export function answer(s,index,e){
 if(s.run.encounter.type==='letter')return resolveLetter(s,index,e)
 const r=s.run,{i,type,other}=r.encounter,ps=r.story
 const o=scene(s).options[index];check(o&&Number.isInteger(index))
 const {mode,j,chance}=o,win=j<0||roll(s)<chance
 r.encounter=null
 let p=ps[i]
 const hurt=()=>{s.hp=Math.max(1,s.hp-15)}
 const msg=t=>{r.msg=name(i)+' · '+t}
 if(type==='intro'){
  if(mode==='leave')return msg('Разошлись без знакомства')
  if(!win){hurt();return msg('Не удалось познакомиться')}
  p=ps[i]={bond:0,visits:1,at:s.age}
 }
 const bond=(who,d)=>{who.bond=clamp(who.bond+ties(s,d),-100);if(who.bond<0&&!who.finish)who.finish=1}
 if(type==='conflict'){
  p.conflict=true
  bond(p,mode==='first'?15:mode==='second'?-20:win?10:-12)
  bond(ps[other],mode==='second'?15:mode==='first'?-20:win?10:-12)
  return msg(p.bond+' доверия · '+name(other)+' · '+ps[other].bond)
 }
 if(type==='revenge'){
  p.reckoned=true
  if(!win){hurt();s.cash=Math.max(0,s.cash-1500)}
  return msg(win?'Удалось вырваться':'Засада. Потеря денег и здоровья')
 }
 if(type==='danger'){
  p.warn=false
  if(!win){hurt();p.dead=true;p.finish=1;return msg('Спасти не удалось. Контакт погиб')}
  p.saved=true;bond(p,20);return msg('Спасение · +'+ties(s,20)+' доверия')
 }
 if(type==='debt'){
  p.debt=false
  if(mode==='leave'){p.left=true;bond(p,-35);return msg('Долг не возвращён · −35 доверия')}
  if(!win)hurt()
  bond(p,win?10:-10);return msg(win?'Долг закрыт · +'+ties(s,10)+' доверия':'Провал · −10 доверия')
 }
 if(mode==='sell'){p.betrayed=true;p.bond=-75;p.finish=1;s.cash+=3000;s.city.heat=clamp(s.city.heat+20);return msg('Предательство · теперь враг')}
 p.chapter=(p.chapter||0)+1
 if(mode==='finance'){s.cash-=3000;bond(p,8);p.wins=(p.wins||0)+1}
 else if(mode==='leave'){p.left=true;bond(p,-8)}
 else if(!win){hurt();bond(p,-10)}
 else{
  p.wins=(p.wins||0)+1;bond(p,15)
  e.i=j;e.xp=s.stats[j]>=maxLevel(s)?0:Math.round(need(s.stats[j])*(p.chapter===3?.42:.22)*(1+xpRate(s,j)/100))
  gain(s,j,e.xp)
 }
 if(p.chapter===3){
  p.finish=p.bond<0||!(p.wins>=2)||mode==="leave"||!win?1:p.bond>=60&&!p.left?3:2
  if(p.finish>1)s.cash+=p.finish===3?3000:1200
 }
 msg((mode==='leave'?'Отказ':win?(type==='intro'?'Контакт получен':'Успех'):'Провал')+' · '+(p.finish>1?endings[i]+' ':'')+record(p,i))
}
export function validateSocial(s){
 verifyWorld(s)
 const r=s.run,a=r.encounter
 for(const p of Object.values(r.story)){
  for(const key of ['chapter','wins','finish','news'])if(p[key]!==undefined)check(Number.isInteger(p[key])&&p[key]>=0&&p[key]<=3)
  for(const key of ['saved','warn','left','betrayed','conflict','debt','reckoned','helped'])if(p[key]!==undefined)check(typeof p[key]==='boolean')
 }
 if(a?.k!==6)return
 const valid=n=>Number.isInteger(n)&&n>=0&&n<actors.length
 check(valid(a.i)&&!s.end&&!s.chrome.crisis&&!r.choice&&!r.battle&&['arc','intro','danger','debt','conflict','revenge','letter'].includes(a.type))
 const p=r.story[a.i]
 check(a.type==='intro'?!p:p&&!p.dead)
 if(a.type==='danger')check(p.warn)
 if(a.type==='debt')check(p.debt)
 if(a.type==='revenge')check(p.bond< -50&&!p.reckoned)
 if(a.type==='arc')check(!p.finish&&(p.chapter||0)<3)
 if(a.type==='conflict')check(valid(a.other)&&a.i!==a.other&&r.story[a.other]&&!r.story[a.other].dead)
}
export function aid(s,e){
 if(s.end||s.run.encounter||s.run.choice||s.run.battle||s.chrome.crisis)return
 const p=s.run.story
 const i=ids(s).find(i=>p[i].bond>=80&&!p[i].left&&!p[i].helped&&!p[i].warn)
 if(i===undefined)return
 const gig=e.id==='gig'&&e.outcome>=3
 if(!(s.hp<=25||s.city.heat>=80||s.cash===0||s.chrome.loss>=70||gig)||roll(s)>=25)return
 p[i].helped=p[i].debt=true
 let note=''
 if(s.hp<=25){s.hp+=20;if(e.hpChange!==undefined)e.hpChange+=20;note='+20 HP'}
 else if(s.city.heat>=80){s.city.heat-=25;note='−25 HEAT'}
 else if(s.chrome.loss>=70){s.chrome.loss-=10;note='+10 HUM'}
 else{s.cash+=500;s.totals.earned+=500;note='+500 €$'}
 s.run.msg=name(i)+' помогает · '+note+' · Услуга за услугу'
}
