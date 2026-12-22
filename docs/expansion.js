import {headline,chaptersFor,specials,epilogue} from './epilogue.js'
import {arsenal} from './armory.js'
import {pathsOfWork} from './specs.js'
import {headlines,profile as citizen,builds,built,sponsor} from './living.js'
import {earnedTraits,trials,legendNames} from './perks2.js'
import {deepScene} from './district.js'
import {jobScene} from './careers.js'
import {record as socialRecord,scene} from './social.js'
import {equipment,actors,bosses,talent,goals,combos} from './catalog.js'
import {pattern,incomingForecast,bossLP,rewardName,intent,gate,moves,profile,eq,attr} from './combat.js'
import {liveSteps,wealth,rarityCounts,lesson,allowed,progress,complete,meet} from './goals.js'
import {finalReward,ledger,spent,nodes,branches,endings,badges,route,awardStatus,clues,identity} from './legacy.js'
import {finalPlan,scenes,operations,finales,canFinal,cycle,fate,odds,dispatch} from './campaign.js'
import {paths,attributes,actions} from './content.js'
import {repGain,has,hasT,deck,sets,set,cy,risk,rescue,did,earned,maxLevel} from './rules.js'
import {metrics,gear} from './chrome.js'
import {chanceTone} from './chance.js'
import {routines} from './routine-ui.js'
import {factions,districts} from './city.js'
const cash=n=>n.toLocaleString('ru-RU')+' €$'
export const lp=n=>(n/100).toLocaleString('ru-RU')+' LP'
const button=(key,name,hint='',disabled=false,cls='')=>`<button data-do="${key}" class="option ${cls}" ${disabled?'disabled':''}>${name}${hint?'<small>'+hint+'</small>':''}</button>`
const action=(id,...args)=>button('x:'+id,...args)
const pct=n=>`<span class="${chanceTone(n)}"><b class="pct">${n}%</b></span>`
const card=(heading,inner)=>'<article><h3>'+heading+'</h3>'+inner+'</article>'
const line=(a,b)=>`<div class="row line"><span>${a}</span><b>${b}</b></div>`
const grid=v=>'<div class="choices">'+v+'</div>'
const panel=(name,v)=>'<section class="story"><div class="step">'+name+'</div>'+v+'</section>'
const details=(name,v,open=false)=>`<details ${open?'open':''}><summary>${name}</summary>${v}</details>`
const pages={turf:'Районы и банда',goal:'Амбиция',ops:'Операции',people:'Истории',arena:'Боссы',gear:'Арсенал',auto:'Рутины',legacy:'Legacy',archive:'Afterlife',awards:'Награды'}
const jump=k=>button('page:'+k,pages[k])
const navLabels={turf:'Syndicate',goal:'Ambition',ops:'Missions',people:'Stories',arena:'Bosses',gear:'Armory',decks:'Decks',auto:'Routines',legacy:'Legacy',archive:'Afterlife',awards:'Awards'}
export function menu(sections){
 const names={...pages,legacy:'Наследие',archive:'Архив',decks:'Кибердеки',...sections}
 const order=['goal','turf','ops','people','arena','gear','decks','world','career','groups','social','crew','family','assets','auto','legacy','archive','awards','log']
 return '<div class="citymenu allpages">'+order.map(k=>{
  const key=Object.hasOwn(pages,k)?'page:'+k:k
  return '<button data-do="'+key+'"><small>'+(navLabels[k]||k).toUpperCase()+'</small><span>'+names[k]+'<b aria-hidden="true">›</b></span></button>'
 }).join('')+'</div>'
}
export const fast=s=>`<div class="shortcuts">${['goal','ops','arena','auto'].map(jump).join('')}</div>`
import {routes,routeState} from './horizon.js'
function horizons(s){
 return card('После полуночи · 7 операций','<p>С 18 лет. Подготовка открывает выбор через полгода. Решение завершает жизнь. Можно отложить его и подготовить другие операции.</p>'+routes.map((t,i)=>{
  const p=routeState(s,i)
  const action=!p.started?button('x:horizon:'+i+':0',t[2]+' · '+p.cost+' AP',t[1],!p.entry||s.age<36||s.ap<p.cost):!p.ready?'<p>Продолжение через полгода</p>':[1,2].map(j=>button('confirm:horizon:'+i+':'+j,t[j===1?4:7]+' · 1 AP','Завершить жизнь · '+(j===1?'22 LP':t[3]+' · 26 LP'),!s.ap||j===2&&!p.alt)).join('')
  return details((p.ready?'◆ ':p.entry?'✓ ':'')+t[0],action)
 }).join(''))
}
const enemies=bosses.map(b=>b.req)
export function warn(s,i){
 const g=bosses[i]
 return 'Смерть при поражении · '+(rescue(s)?rescue(s)+' пропустит проверку и потратит заряд':risk(s,g.risk)+'%')
}
export function endPreview(s,id){
 const next=dispatch(s,id==='retire'?{type:'retire'}:{type:'extra',id})
 const row=ledger(next.legacy).rows.find(v=>v.r.id===identity(next))
 return 'Итого '+lp(row.lp)+' · '+headline(row)
}
const cleanReward=(k,reward)=>{
 const grants={SK02:'Раньше открываются встречи с Роуг и Декстером',CO02:'Скидка 10% на Apogee и COX-2 при репутации Arasaka от 50 · заменяет скидку за Cred',NO05:'Доступ к покупке Phoenix Protocol',CO03:'Eternity и концовка Immortal',NO07:'Blackwall Core и концовка Last Frontier',SK06:'Талант The Unkillable и концовка Smasher Slayer'}
 if(grants[k])return grants[k]
 if(reward.startsWith('END_'))return 'Концовка · '+reward.split(' — ')[0].slice(9)
 return reward.replace(/^RT[0-9]+ /,'').replace(/END_\w+ /g,'').replace(' (существующий Hidden)','')
}
const goalCard=(s,k,select=false)=>{
 const [name,steps,value,reward]=goals[k],done=progress(s,k)
 const rows=steps.split('; ').map((v,i)=>{
  const live=liveSteps[k]?.includes(i)||k==='GE02'&&i===0
  const met=!select&&done[i]&&(!live||complete(s)===k)
  const label=k==='SK01'&&i===2?'Познакомиться с Дэвидом · Cred 15':k==='SK01'&&i===4?'Завершить Break the Cycle · Cred 45, доверие 60':k==='NO04'&&i===0?'Ни одной смены в карьере «Корпорация»':k==='CO03'&&i===3?'Экспериментальный Relic из операций':k==='SK07'&&i===2?'Розыск на момент отъезда · HEAT 0':k==='SK07'&&i===3?'Humanity при отъезде выше 60%':v
  return '<p class="goalstep '+(met?'green':'')+'"><span>'+(met?'✓':'○')+'</span><span>'+label+(!select&&live&&!met?'<small>'+(done[i]?'Сейчас соблюдается':'Проверяется при завершении')+'</small>':'')+'</span></p>'
 }).join('')
 const n=s.run.counters
 const progressText={
  SK02:'Посещено персонажей · '+Object.values(s.run.story).filter(p=>p.visits>0).length+' / 10',
  SK03:'Для 90% нужно '+Math.ceil(.9*metrics(s).limit)+' объёма. Рост вместимости поднимает порог.',
  CO02:'Корпоративные гиги · '+(n.corporate||0)+' / 35. Нужен Apogee или COX-2.',
  CO04:'Нужно уйти от погони после утечки. Сдача не засчитывается.',
  CO05:'Нейросовместимость · '+s.genes[1]+' / 80',
  CO06:'Прибыльных точек · рекорд '+(n.producers||0)+' / 3 · пик дохода '+cash(n.passive||0),
  NO01:'Заказы кочевников · '+(n.nomad||0)+' / 25',
  NO02:'Заказы Пустошей · '+(n.badlands||0)+' / 40',
  NO03:'Контрабанда · '+(n.smuggling||0)+' / 35 · пик дохода '+cash(n.passive||0),
  NO06:'Против корпораций · '+(n.anti||0)+' / 15',
  NO07:'Исследования · '+(n.research||0)+' / 30',
  GE02:'Любая установка импланта нарушит условие до конца жизни.',
  GE05:'Проверки · '+(n.survived||0)+' / 3. Защита пропускает бросок. Побед с шансом ниже 40% · '+(n.longshot||0)+' / 5.',
  GE07:rarityCounts(s).map((count,j)=>['Редкие','Эпические','Легендарные','Именные','Запрещённые'][j]+' '+count+'/'+[10,5,5,3,1][j]).join(' · ')
 }[k]
 return details(name+' · '+value+' LP',(progressText?'<p>'+progressText+'</p>':'')+rows+'<small class="prize">'+cleanReward(k,reward)+'</small>'+(select?action('goal:'+k,'Выбрать','',false,'primary'):'')+(k==='SK07'&&done.slice(0,4).every(Boolean)&&!select?button('confirm:escape','Покинуть город'):'') ,!select)
}
export function required(s){
 const r=s.run
 if(r.choice){
 const general=r.choices.filter(k=>k.startsWith('GE'))
 return panel('Амбиции / '+r.choice+' лет',card('Кем ты хочешь стать?',(r.active?'Текущая · '+goals[r.active][0]+button('x:goal:keep','Оставить текущую'):'')+
 '<p>'+(r.choice===13?'В 18 лет можно будет сменить цель. Разверни название, чтобы увидеть вехи и награду.':'Последняя возможность выбора. При смене теряешь итоговые LP прежней цели, даже если уже выполнил её. Предыдущие открытия сохранятся.')+'</p>'+
 action('goal:skip','Продолжить без амбиции'))+card(paths[s.path].name,r.choices.filter(k=>!general.includes(k)).map(k=>goalCard(s,k,true)).join(''))+card('Общие',general.map(k=>goalCard(s,k,true)).join('')+(r.old?'<p>Ограничения с рождения нельзя подтвердить в перенесённой жизни.</p>':'')))
 }
 if(r.encounter){
 if([6,7,8].includes(r.encounter.k)){
  const {title,text,tag,options}=r.encounter.k===8?deepScene(s):r.encounter.k===7?jobScene(s):scene(s)
  return panel(tag,card(title,'<p>'+text+'</p>'+options.map((o,i)=>action('resolve:'+i,o.title+(o.j<0?'':' · '+pct(o.chance)),(o.j<0?'':attributes[o.j]+' '+attr(s)[o.j]+' · ')+o.hint)).join('')))
 }
 const {k,choices}=r.encounter
 return panel('Встреча / '+r.encounter.id,card(scenes[k][0],'<p>'+scenes[k][1]+'</p>'+choices.map((o,i)=>action('resolve:'+i,o.label+' · '+pct(o.p),(o.i<0?'Гарантия':attributes[o.i]+' '+attr(s)[o.i]+' / '+o.d)+' · '+(k===4?['Стабилизация или потеря HUM','Стабилизация или потеря HUM','−20 HUM'][i]:k===5?i===2?'Штраф до 2500 €$ и потеря HP':'Сбросить хвост или потерять HP':i===2?'+100 €$':'Награда или стресс'))).join('')))
 }
 const b=r.battle
 if(!b)return ''
 const y=intent(s),x=profile(s),g=bosses[b.i],hidden=b.i===13
 const raw=incomingForecast(s),guard=incomingForecast(s,true),skill=y.special,choices=moves(s)
 return panel('Бой / '+g.id+' · Ход '+b.round,`<article class="duel">
 <small>ФАЗА 0${y.phase} · ${b.final?'ФИНАЛ':'ТИР '+g.tier}</small><h2>${g.name}</h2>
 ${hidden?'<p>Физический иммунитет · Q05 пробивает защиту на 4 действия</p>':line('Противник',b.left+' / '+b.top)+'<progress value="'+b.left+'" max="'+b.top+'"></progress>'}
 ${b.deal?'':`<div class="bossMove ${skill.wait?'':'now'}"><b>${skill.name} · ${skill.wait?'ход '+(b.round+skill.wait):'СЕЙЧАС'}</b>
 <small>+${skill.bonus}% к силе удара${skill.cost?' · при попадании '+skill.cost:''}</small>
 <span>Ответ · ${skill.hint}</span><small>${!skill.wait&&!choices.some(v=>v.responds&&!v.lock)?'Ответ недоступен. Блок всё ещё снижает урон.':'Ответ отменяет усиление и потерю сил или RAM от приёма. Сила удара −35%.'}${y.nextGate&&!hidden?' Следующая фаза при '+y.nextGate+'% HP.':''}</small></div>`}
 <div class="telegraph">${y.digital?'Сетевой удар':'Физическая атака'} ${hidden?'':'· сила '+Math.round(raw.raw)} ${y.warning}<small>${warn(s,b.i)}${b.mute?' · Подавление активно':''}</small></div>
 ${hidden||b.deal?'':'<div class="duelForecast"><span>Попадание врага <b>'+raw.chance+'%</b></span><span>Без ответа <b>'+raw.min+'…'+raw.max+' HP</b></span><span>С блоком <b>'+guard.min+'…'+guard.max+' HP</b></span></div><small>Защита врага · броня '+y.armor+' · сеть '+y.res+' · твоя '+(y.digital?'цифровая защита ':'броня ')+raw.armor+'</small>'}
 <div class="meters">${[['HP',b.hp,b.max],['Силы',b.st,x.st],['RAM',b.ram,x.ram]].map(([name,v,m])=>`<div>${name} <b>${v}/${m}</b><progress max="${m}" value="${v}"></progress></div>`).join('')}</div>
 <small>${eq[r.slots.primary]?.[1]||'Кулаки'} · ${b.os?'ОС '+b.os+' ход. · ':''}Заражение ${r.corrupt}%</small>
 ${b.history.length?'<p class="gold">'+b.history[0]+'</p>':''}
 </article>${grid(choices.map(v=>action('fight:'+v.id,(v.responds?'↳ Ответ · ':'')+v.name,v.lock||[(v.st?v.st+' сил':''),(v.ram?v.ram+' RAM':''),v.desc].filter(Boolean).join(' · '),!!v.lock)).join(''))}
 ${details('Журнал боя',b.history.map(v=>'<p>'+v+'</p>').join(''))}`)
}
const causes={boss:'Гибель в бою',operation:'Гибель в финале',deal:'Сделка',escape:'Отъезд',retire:'Уход на покой',age:'Старость',install:'Сбой установки',overload:'Киберпсихоз',gig:'Гибель на заказе',legend:'Легенда'}
function record(row,index){
 const {r,ending,parts,fresh,lp:value,first}=row
 const cocktail=['Неон','Бархат','Горизонт','Импульс','Сигнал'][r.seed%5]+' / '+r.name+' #'+(index+1)
 return card((r.winsB.includes('B13')||r.cred>=100||r.end==='legend'?'★ Именной коктейль · ':'Afterlife · ')+cocktail,`${epilogue(row,fate,finales)}
 <small>${paths[r.path].name} · ${r.age/2} г. · ${causes[r.end]} · Cred ${r.cred} · Гиги ${r.wins}/${r.jobs}</small>
 <p>${legendNames.filter(t=>r.titles?.includes(t)).join(' · ')}${r.favorite&&eq[r.favorite]?' · Любимое оружие · '+eq[r.favorite][1]:''}</p>
 ${r.personalityIds?.length?details('Характер · '+r.personalityIds.length,r.personalityIds.map(i=>'<p>'+earnedTraits[i]+'</p>').join('')):''}
 ${r.masters?.length?'<p class="gold">Мастер · '+r.masters.map(i=>pathsOfWork[i].name).join(' / ')+'</p>':''}
 ${r.trial?'<small>'+trials[r.trial]+'</small>':''}
 <p>Боссы · ${r.winsB.map(id=>bosses.find(b=>b.id===id)?.name||id).join(', ')||'—'}<br>Хром · ${r.gear.map(k=>gear[k].name).join(', ')||'—'}</p>
 ${r.goal?goals[r.goal][0]:''}
 ${fresh.length?'<p class="gold">★ '+fresh.map(i=>badges[i][0]).join(' · ')+'</p>':''}
 ${details('+'+lp(value)+(first?' · новая судьба · '+endings[ending][0]:''),Object.entries(parts).filter(([,v])=>v).map(([k,v])=>line(k,lp(v))).join(''),true)}`)
}
export function summary(s){
 const rows=ledger(s.legacy).rows,i=rows.findIndex(v=>v.r.id===identity(s))
 return (i>=0?record(rows[i],i):'')+grid(jump('legacy')+jump('archive'))
}
function legacy(s,key,branch){
 const p=s.legacy,l=ledger(p),t=p.tree
 const hero=`<article class="legend"><small>LEGACY · ${l.rows.length} ЖИЗНЕЙ</small><h2>${lp(l.free)}</h2><p>Получено ${lp(l.total)} · Вложено ${lp(spent(t))}</p>${grid(['legacy','archive','awards'].map(jump).join(''))}</article>`
 if(key==='archive'){
  const found=new Set(l.rows.flatMap(row=>chaptersFor(row.r)))
  const total=endings.length+Object.keys(specials).length
  const collection=card('Эпилоги · '+(l.seen.size+found.size)+' / '+total,
   '<small>Судьба определяет награду за концовку. Особые истории сохраняются вместе с ней.</small>'+
   details('Судьбы · '+l.seen.size+' / '+endings.length,endings.map(([name],i)=>line(l.seen.has(i)?name:'???',l.seen.has(i)?'✓':'—')).join(''))+
   details('Особые истории · '+found.size+' / '+Object.keys(specials).length,Object.entries(specials).map(([k,[name]])=>line(found.has(k)?name:'???',found.has(k)?'✓':'—')).join('')))
  return hero+collection+(l.rows.map(record).reverse().join('')||'<p>Первая запись появится после завершения жизни.</p>')
 }
 if(key==='awards'){
  const status=awardStatus(s)
  const entries=badges.map(([name,v,desc],i)=>{
   const {met,progress}=status[i],won=l.won.has(i),hidden=i>=28&&i<53&&!won&&!met
   const info=!s.end&&!won&&!met&&progress&&!hidden?'<br>'+progress.map(n=>n.toLocaleString('ru-RU')).join(' / ')+'<progress max="'+progress[1]+'" value="'+Math.min(...progress)+'"></progress>':''
   return line((won?'✓ ':met?'◆ ':'')+(hidden?'Секрет '+(i-27):name)+'<small>'+(hidden?clues[i-28]:desc)+info+'</small>',v+' LP')
  })
  const close=status.flatMap(({met,progress},i)=>{
   if(s.end||i>=28||met||l.won.has(i)||!progress||!progress[0])return []
   const [now,target]=progress
   return [{i,ratio:now/target,left:target-now}]
  }).sort((a,b)=>b.ratio-a.ratio||a.i-b.i).slice(0,3)
  const near=close.length?card('Ближайшие достижения',close.map(({i,left})=>
   '<div class="nextAward"><span>'+badges[i][0]+'</span><b>'+badges[i][1]+' LP</b><small>'+badges[i][2]+' · осталось '+left.toLocaleString('ru-RU')+'</small><progress max="1" value="'+status[i].progress[0]/status[i].progress[1]+'"></progress></div>'
  ).join('')):''
  const group=(a,b,title)=>card(title+' · '+entries.slice(a,b).filter((_,j)=>l.won.has(a+j)).length+'/'+(b-a),entries.slice(a,b).join(''))
  return hero+near+'<p>◆ Условие выполнено сейчас. Награда за первое открытие начисляется в финале с учётом множителей жизни.</p>'+group(0,28,'Достижения')+group(53,100,'Новые достижения')+group(28,53,'Секреты')+card('Судьбы · '+l.seen.size+'/'+endings.length,endings.map(([n,v],i)=>line(l.seen.has(i)?n:'???',l.seen.has(i)?v+' LP':'—')).join(''))+card('Открытия',p.keys.map(k=>/^T\d+$/.test(k)?talent[+k.slice(1)]?.[0]||k:bosses.find(b=>b.id===k)?.name||goals[k]?.[0]||(k==='canto'?'Схема Canto':k)).join(' · ')||'Пока нет')
 }
 const n=t.cap||0,price=nodes.cap.cost[n]
 const capacity=card(nodes.cap.name+' · '+n+'/'+nodes.cap.cost.length,
  '<p>Сейчас +'+metrics(s).legacyCap+' · В следующей жизни +'+5*n+'</p>'+
  (price?button('perk:cap','Добавить +5 · <b class="gold">'+price+' LP</b>','Со следующей жизни · +'+(5*n)+' → +'+(5*n+5)+(l.free<price*100?' · Не хватает '+lp(price*100-l.free):''),l.free<price*100):'<p class="green">Максимум · +30</p>'))
 const groups=new Map()
 for(const [k,v] of Object.entries(nodes)){
  if(k==='cap'||v.branch!==branch)continue
  const label=branch===9?(k.startsWith('map')?'Финальные операции':v.name.split(' · ')[0]):k.startsWith('tier')?v.name.split(' · ')[0]:''
  if(!groups.has(label))groups.set(label,[])
  groups.get(label).push([k,v])
 }
 const branchHTML=[...groups].map(([label,list])=>{
  const body=list.map(([k,v])=>actionNode(k,v,t[k]||0,v.cost[t[k]||0],v.parent,t,l)).join('')
  return label?details(label+' · '+list.filter(([k])=>t[k]).length+'/'+list.length,body):body
 }).join('')
 return hero+capacity+'<p>Покупки и сброс меняют следующую жизнь. Каждая ступень добавляет указанный эффект.</p><div class="branches">'+branches.map((n,i)=>button('branch:'+i,n,'',false,branch===i?'chosen':'')).join('')+'</div>'+branchHTML+(spent(t)?button('confirm:reset','Сбросить · вернуть '+lp(spent(t))):'')+details('Активно в этой жизни',Object.entries(s.perks).map(([k,v])=>line(nodes[k].name,v)).join('')||'Нет улучшений')
}
function actionNode(k,v,n,cost,parent,t,l){
 if(parent&&!t[parent]){
  const {ids,price}=route(t,k)
  return button('confirm:route:'+k,v.name+' · '+lp(price),v.desc+'<br>Вместе с '+ids.slice(0,-1).map(id=>nodes[id].name).join(' → ')+(price>l.free?'<br>Не хватает '+lp(price-l.free):''),price>l.free)
 }
 return button('perk:'+k,v.name+' · '+n+'/'+v.cost.length+'<br><b class="gold">'+(cost?cost+' LP':'МАКС')+'</b>',(parent?'↳ '+nodes[parent].name+' · ':'')+v.desc,!cost||cost*100>l.free||!!parent&&!t[parent],n?'owned':'')
}
// Only display player metrics. The same save object also stores timers and internal IDs.
const labels={
 kind0:'Бой',kind1:'Скрытность',kind2:'Взлом сети',kind3:'Переговоры',
 longshot:'Успехи при шансе ниже 40%',fabrication:'Инженерные заказы',
 badlands:'Заказы в Пустошах',stealth:'Тайные операции',corporate:'Заказы корпораций',
 research:'Исследования',smuggling:'Контрабанда',nomad:'Заказы кочевников',anti:'Заказы против корпораций',
 passive:'Рекорд пассивного дохода',producers:'Рекорд прибыльных предприятий',
 survived:'Пережито бросков смерти',pursuit:'Успешные уходы от погони',enc:'Случайные встречи',
 beaten:'Победы в дуэлях',against:'Завершённые рейды',losses:'Потеряно близких',cold:'Жестокие поступки'
}
function statistics(s){
 const {tiers,counters}=s.run
 const rows=line('Успешные заказы',s.totals.wins)+line('По тирам I–VI',tiers.join(' / '))
 const totals=line('Капитал с имуществом',cash(wealth(s)))+Object.entries(labels).filter(([k])=>Object.hasOwn(counters,k))
  .map(([k,label])=>line(label,k==='passive'?cash(counters[k]):counters[k])).join('')
 const weapons=equipment.filter(([id])=>counters['use'+id]>0)
  .map(([id,name])=>line('Ходы с оружием · '+name,counters['use'+id])).join('')
 return rows+totals+weapons
}
export function page(s,key,branch){
 const r=s.run
 if(!pages[key])return ''
 let body=''
 if(key==='turf')body=syndicate(s)
 if(key==='auto')body=routines(s)
 if(key==='gear')body=arsenal(s)
 if(key==='goal'){
  body=card('Цель жизни','<small>Требования амбиций учитывают базовые атрибуты. В операциях учитываются и бонусы.</small>'+(r.active?goalCard(s,r.active)+(complete(s)?'<p class="green">Условия выполнены</p>':!allowed(s,r.active)?'<p class="red">Нарушено условие на всю жизнь</p>':''):'<p>'+(r.asked===18?'Жизнь без амбиции':r.asked?'Второй выбор в 18 лет':'Первый выбор в 13 лет')+'</p>'))+grid(jump('ops')+jump('people')+jump('legacy')+jump('archive'))+
  card('Статистика',statistics(s))
 }
 if(key==='ops'){
  const ops=operations(s)
  body=horizons(s)+card('Контур · NET '+r.net+'/6',`<p>Заражение ${r.corrupt}% · ${deck(s)?'Кибердек подключён':'Для развития NET нужен кибердек'}</p>${deck(s)?'':button('decks','Кибердеки · от 600 €$')}<small>NET с 16 лет · остальные операции с 18 · 1 AP. При неудаче стресс растёт. Задания наставников в «Историях» ускоряют прокачку. Для нового этапа повтори попытку.</small>`)+
  card('Break the Cycle',did(s,'cycleDone')?fate.find((v,i)=>did(s,'cycleEnd'+i)):r.story[0]?.bond<0?'Контакт потерян':r.story[0]?cycle[r.counters.cycle||0]:jump('people')+'<small>Познакомься с Дэвидом при Cred 15</small>')+
  card('Операции',ops.sort((a,b)=>Number(b.ready)-Number(a.ready)).map(o=>action('op:'+o.id,o.label+' · '+pct(o.p),[o.need,o.i>=0?attributes[o.i]+' '+attr(s)[o.i]+' / '+o.d:'',o.cost?cash(o.cost):''].filter(Boolean).join(' · '),!o.ready)).join('')||'Все выполнены')+
  card('Финальные контракты','<p>Завершено · '+finales.filter((_,i)=>did(s,'final'+(i+1))).length+'/4 · +'+finalReward(r.flags)+' LP</p><small>За 1 / 2 / 3 / 4 победы в этой жизни всего 8 / 20 / 36 / 55 LP после множителей. Для первых трёх контрактов выбери подход перед стартом.</small>'+finales.map((name,i)=>button('confirm:final:'+i,name,did(s,'final'+(i+1))?'Завершено':['Коды штаба · Cred 70','Canto · NET 5','Архив · Cred 60',r.wins.includes('B13')?'Уже побеждён в этой жизни':'Cred 50 или коды штаба'][i],!canFinal(s,i))).join(''))+
  details('Саботаж · 1 AP',grid(factions.map((v,i)=>action('enemy:'+i,v+' · '+s.city.rep[i],'−30 репутации · +25 HEAT',!s.ap||s.age<36)).join('')))
 }
 if(key==='arena'){
  body=card('Легендарные противники','<p>С 18 лет · 1 AP. Оружие и импланты выдаются на текущую жизнь. LP поступят после финала.</p>'+grid(jump('gear')+jump('ops')))+bosses.map((g,i)=>card('<span id="boss-'+i+'">'+g.name+'</span>','<p class="gold">'+pattern(i).name+' · каждый '+pattern(i).period+'-й ход</p><small>Ответ · '+pattern(i).hint+'</small><small>'+enemies[i]+(i===6?' · TECH 15 или сканер снимает штраф точности':i===14?' · повторная победа 120 LP':i===13?' · Q05 снижает защиту на 65 на 4 действия':'')+'</small><p class="gold">'+bossLP(s,i)+' LP · '+rewardName(i)+'</p>'+(i!==13&&r.slots.gadget==='EQ08'?'<p>Слабость · '+(g.stats[2]>g.stats[3]?'цифровая':'физическая')+'</p>':'')+(r.wins.includes(g.id)?'<p class="green">Побеждён</p>':button('confirm:boss:'+i,'Вступить в бой',warn(s,i),!gate(s,i))))).join('')
 }
 if(key==='people'){
  const feed=headlines(s),friend=sponsor(s)
  const events=feed.length?card('Городская хроника','<p class="gold">'+feed[0]+'</p>'+(feed.length>1?details('Архив · '+(feed.length-1),feed.slice(1).map(x=>'<p>'+x+'</p>').join('')):'')):''
  const projects=card('Районные проекты',details('Вложиться в город','<p>С 18 лет · нужен союзник с доверием 60. Эффект до конца жизни.</p>'+(friend>=0?'<p>Партнёр · '+actors[friend][0]+'</p>':'')+builds.map(([title,price,hint],j)=>built(s,j)?'<p class="green">✓ '+title+' · '+hint+'</p>':button('confirm:fund:'+j,title+' · '+cash(price),hint,friend<0||s.age<36||s.cash<price)).join('')))
  body=events+projects+card('Контакты','<small>С 16 лет · 1 AP. Одна встреча за ход. Разверни имя, чтобы увидеть условия. Атрибут рядом с именем получает XP на тренировке. Доверие 50 открывает личное задание и тренировку, от 75 контакт считается близким другом.</small>')+actors.map(([name,req,desc],i)=>{
   const p=r.story[i],ok=!!p||meet(s,i),disabled=!ok||s.age<32||!s.ap||p?.at===s.age
   const l=lesson(s,i)
   const mission=p?.bond>=50&&!p.dead?action('lesson:'+i,l.name+' · '+pct(odds(s,l.j,l.difficulty)),attributes[l.j]+' XP · 2 AP · '+cash(l.cost)+' · с 18 лет'+(l.rep!==undefined?' · '+factions[l.rep]+' +'+repGain(s,l.rep,8):''),!l.ready):''
   return {ready:ok,name,html:details(name+' · '+attributes[l.j]+' · '+(p?.dead?'Погиб':p?socialRecord(p,i):ok?'Доступно':req),(!p?.dead&&citizen(p)?'<p class="gold">'+citizen(p)+'</p>':'')+mission+'<p>'+desc+'</p>'+(p?.dead||p?.bond< -50?'Связь потеряна':p?.bond<0?action('contact:'+i,'Примирение · 500 €$','До +15 доверия · исход истории сохранится',disabled||s.cash<500):p?.bond===100?'Абсолютное доверие':action('contact:'+i,p?'Встретиться':'Познакомиться',p?.at===s.age?'Уже встречались':req,disabled)+(p&&!(i===0&&r.active==='SK01'&&!did(s,'cycleDone'))?button('confirm:contact:'+i+':sell','Предать · +3 000 €$','Связь будет потеряна · HEAT +20',disabled):'')))}
  }).sort((a,b)=>Number(b.ready)-Number(a.ready)).map(v=>v.html).join('')
 }
 if(['legacy','archive','awards'].includes(key))body=legacy(s,key,branch)
 return panel(pages[key]+' / '+s.name,`<div class="pagetop">${button('life',s.end?'← Итоги':'← LIFE')}<b>${s.ap} AP · ${cash(s.cash)}</b>${s.end?button('new','Новая жизнь'):button('more','Меню')}</div>`+body+(s.end?button('new','Новая жизнь','',false,'primary'):exitChoices(s)))
}
export const exitChoices=s=>(s.run.legend?button('confirm:legend','Завершить легендой · ×1,5 LP'):'')+(s.age>=80?button('confirm:retire','Уйти на покой · ×0,8 LP'):'')
export function confirmation(s,id){
 const [key,arg]=id.split(':'),i=+arg
 let msg='Действие необратимо.'
 if(key==='final'&&i<3){
  const protection=rescue(s)
  return '<h3>'+finales[i]+'</h3><p>Выбери подход. Нажатие запускает операцию.</p>'+[false,true].map(prep=>{
   const f=finalPlan(s,i,prep)
   const fatal=protection?protection+' · при провале защита будет израсходована':'Смерть при провале · '+f.fatal+'% · за попытку до помощи друзей · '+Number(((100-f.chance)*f.fatal/100).toFixed(2))+'%'
   return button('yes:'+id+(prep?':prep':''),f.title+' · '+f.ap+' AP',attributes[f.stat]+' '+attr(s)[f.stat]+' · успех '+pct(f.chance)+'<br>'+fatal+(s.ap<f.ap?'<br>Не хватает AP':''),!f.ready)
  }).join('')+'<small>Победа откроет статус легенды. Можно продолжать жизнь.</small>'+button('close','Назад')
 }
 if(key==='boss'||key==='final'){
  const target=key==='boss'?i:12
  msg=(key==='boss'?bosses[i].name:finales[i])+' · 1 AP. '+warn(s,target)+'. После победы можно продолжать. '+pattern(target).name+' · ответ — '+pattern(target).hint+'.'
  if(key==='final')msg+=' Победа даст статус легенды и войдёт в зачёт финальных контрактов.'
  if(key==='boss'&&i===12)msg+=' Победа здесь закроет финальный контракт со Смэшером до следующей жизни. Для статуса легенды заходи через «Операции».'
 }
 if(['legend','retire','escape','horizon'].includes(key))msg='Жизнь завершится. '+endPreview(s,id)
 if(key==='fund')msg=builds[i][0]+' · списать '+cash(builds[i][1])+'? '+builds[i][2]+'. Вклад не возвращается.'
 if(key==='route'){
  const {ids,price}=route(s.legacy.tree,arg)
  msg=ids.map(k=>nodes[k].name+' · '+nodes[k].cost[0]+' LP').join('<br>')+'<br>Итого '+lp(price)+'. Остаток '+lp(ledger(s.legacy).free-price)+'. Бонусы со следующей жизни.'
 }
 if(key==='reset')msg='Вернётся '+lp(spent(s.legacy.tree))+'. Изменения вступят в силу в следующей жизни.'
 if(key==='goal')msg='Старая амбиция потеряет основную награду. Второго выбора больше не будет.'
 return '<p>'+msg+'</p>'+button('yes:'+id,'Подтвердить','',false,'primary')+button('close','Назад')
}

import {turf,orders,report,economy,ownerName,crews,locals,ranks,demand} from './turf.js'
export function bulletin(s){
 if(s.age<32)return ''
 const t=turf(s),w=report(s,t)
 return button('page:turf',t.issue>=0?'Спор в банде · реши до конца хода':economy(s).title+' · '+districts[economy(s).zone],
 'Атака на '+districts[w.z]+' · '+(t.name<0?'Районы и банда':crews[t.name]+' · '+cash(t.bank))+' ›')
}
function syndicate(s){
 if(s.age<32)return card('Районы и банда','С 16 лет доступны сводки районов, с 18 лет можно основать банду.')
 const t=turf(s),w=report(s,t),e=economy(s),here=s.city.place,list=orders(s,t)
 const buttons=re=>grid(list.filter(a=>re.test(a.id)).map(a=>action('turf:'+a.id,a.label,[a.ap?a.ap+' AP':'',a.cost?cash(a.cost):'',a.reason].filter(Boolean).join(' · '),!!a.reason)).join(''))
 const map=districts.map((d,i)=>'<div class="'+(i===w.z?'front':t.map[i]===17?'held':'')+'"><strong>'+(i===here?'◆ ':'')+d+'</strong><span>'+ownerName(t,i)+'</span><small>Заказы +'+demand(s.run.turf?s:{...s,run:{...s.run,turf:t}},i)+'%</small></div>').join('')
 const people=t.people.map((p,i)=>{
  const [name,role,job]=locals[i]
  return '<section>'+line(name+' · '+role,p.rank?ranks[p.rank]:districts[p.zone])+
   '<small class="'+(p.rank&&p.trust<40?'red':'')+'">'+(p.rank?'Доверие '+p.trust+'/100':job)+' · опыт '+p.skill+'/6</small>'+
   buttons(new RegExp('^(hire|bond|rank)'+i+'$'))+'</section>'
 })
 const group=members=>people.filter((_,i)=>!!t.people[i].rank===members).join('')
 return (t.issue<0?'':card('Спор о доле · '+locals[t.issue][0],'<p>Через полгода доверие упадёт ещё на 35. Ниже 25 участник уйдёт с третью кассы.</p>'+buttons(/^(talk|bonus)/)))+
 card(e.title,(s.run.turf?'':'<p>Прогноз для старого сохранения. Включится через ход или при создании банды.</p>'+buttons(/^sync$/))+'<p>'+districts[e.zone]+' · '+e.detail+'. Заказы +'+e.bonus+'%, выручка бизнесов по городу '+(e.rate>0?'+':'')+e.rate+'%.</p>'+
 '<div class="turfmap">'+map+'</div><p class="red">Следующая атака · '+factions[w.foe]+' → '+districts[w.z]+'</p>'+line('Атака / оборона',w.force+' / '+w.defense)+
 '<small>При равенстве побеждает оборона. ◆ Твой район</small>'+buttons(/^guard/)+button('world','Сменить район ›'))+
 (t.name<0?card('Основать банду','<p>Выбери название. Нанимай людей в своём районе и забирай территории.</p>'+buttons(/^found/)):
 card(crews[t.name],line('Сила · '+w.team+' в банде',w.power)+line('Районы · '+w.count+'/8',cash(w.income)+' за ход')+
 '<small>Захват в текущем районе даёт +12 HEAT и −15 репутации у противника. Сила обороны делится между районами.</small>'+buttons(/^(take|cash)/)+
 '<p>Доверие −2 за ход. Ниже 25 участник предаст банду и заберёт треть кассы.</p>'+group(true)))+
 card('Люди города',group(false)||'Весь состав в сборе')+
 (t.feed.length?card('Хроника районов',t.feed.map(m=>'<p>'+m+'</p>').join('')):'')
}
