import {ownerName} from './turf.js'
import {chronicles} from './district.js'
import {conflict,frontBonus,grace} from './city.js'
import {buildings,crew} from './night.js'
import {credit,benefit,packages as benefits,pension,company,strikes,suspension} from './employment.js'
import {skills,chips,ledger,homes,firms,baseCost,team,names,roles,goals,affinity,childNames,capacity,deals,factions,districts,owners,reports,news,heat,heatNames,jobs,industries,rank,stats,localBonus} from './city.js'
import {attributes} from './content.js'
const money=n=>n.toLocaleString('ru-RU')+' €$'
export const sections={world:'Город',career:'Карьера',groups:'Фракции',social:'Контакты',crew:'Команда',family:'Семья',assets:'Имущество',log:'Журнал'}
export const bulletin=s=>`<button data-do="world" class="bulletin"><span class="row"><b>${districts[s.city.place]} ›</b><small class="${s.city.heat>=60?'red':''}">HEAT ${s.city.heat}</small></span><small>${reports[news(s)]}</small></button>`
function cost(d){
 return [d.ap&&d.ap+' AP',d.fee&&'−'+money(d.fee),d.pay&&'+'+money(d.pay),d.xp&&'+'+d.xp+' XP '+attributes[d.i],d.stress&&(d.stress>0?'+':'')+d.stress+' стресс'].filter(Boolean).join(' · ')
}
export function cityView(s,tab){
 const a=deals(s),c=s.city
 const tile=(key,extra='')=>{
  const d=a.find(x=>x.key===key)
  return `<button class="deal" data-do="deal:${key}" ${d.reason?'disabled':''}><b>${d.name}</b><small>${d.info}</small>${extra}<small class="gold">${cost(d)}</small><small class="${d.reason?'':'green'}">${d.reason||'Подробнее ›'}</small></button>`
 }
 const grid=items=>'<div class="districts">'+items.join('')+'</div>'
 const head=`<div class="row"><h2>${sections[tab]}</h2><button data-do="more" class="prepare">Все разделы</button></div>`
 const status=`<article class="cityhero"><small>HEAT · ${c.heat} / 100</small><h3>${heatNames[heat(s)]}</h3><progress max="100" value="${c.heat}"></progress><small>Шанс заказа −${heat(s)*2} п.п. При HEAT от 60 теряешь 1 AP в следующем ходу. Репутация NCPD от 60 защищает от штрафа. Каждый ход −5 HEAT.</small></article>`
 if(tab==='social'||tab==='crew'){
  const count=team(s).length
  const list=names.map((name,i)=>{
   const n=c.contacts[i]
   if(tab==='crew'&&!n.crew)return ''
   const picked=c.partner===i
   const bond=n.bond.map((v,j)=>`<div><small>${['Симпатия','Доверие','Уважение','Верность'][j]} · ${v}</small><progress value="${v}" max="100"></progress></div>`).join('')
   if(n.lost)return `<article>${name} · погибший член команды</article>`
   return `<details class="person" data-panel="contact${i}"><summary><span class="row"><b>${name} · ${Math.floor(s.age/2)}${n.last&&s.age-n.last>=grace(c,n)?' · пора связаться':''}</b><small>${roles[i]} ${picked?' · рядом':n.crew?' · в команде':''}</small></span></summary>
   <small>${skills[i]} · ${chips[i]} · уровень ${1+Math.floor(n.runs/3)}</small><p>${goals[i]} · заданий ${n.runs}</p><div class="bonds">${bond}</div>
   ${n.crew?`<button class="prepare" data-do="mate:${i}" ${n.injured>s.age||n.busy===s.age?'disabled':''}>${picked?'Идти без напарника':'Взять на заказы · доля 15%'}</button><small>+12 п.п. · ${['Бой','Скрытность','Сеть','Переговоры'][affinity[i]]}. Остальные +8 п.п. ${i===4?'При верности 40+ один раз за жизнь может спасти на гиге · шанс 25%. ':''}Катастрофа может травмировать напарника на два хода. На опасном заказе при катастрофе риск гибели напарника 5%. При верности ниже 20 риск предательства 15%.</small>`:''}
   ${['talk','gift',...(a.some(d=>d.key==='date'+i)?['date']:[]),...(n.crew?['solo','leave']:['hire']),...(c.spouse<0?['marry']:[])].map(k=>tile(k+i)).join('')}</details>`
  }).join('')
  return head+(tab==='crew'?crew(s):'')+`<p>Команда ${count} / ${capacity(s)} · +1 место за 10 Cred, максимум 8. Без общения отношения ухудшаются через 8 ходов, в браке и команде — через 12.</p>`+(list||'<p>Познакомься с будущими напарниками в разделе «Контакты».</p><button data-do="social">Контакты</button>')
 }
 if(tab==='family')return head+`<article class="cityhero"><small>СЕМЕЙНОЕ ДЕРЕВО</small><h3>${s.name}${c.spouse>=0?' + '+names[c.spouse]:''}</h3>
 ${c.kids.map((k,i)=>`<p>↳ ${childNames[i]} · ${Math.floor((s.age-k.born)/2)} г. · второй родитель ${names[k.parent]} · образование ${k.study}</p>`).join('')||'<p>Детей пока нет.</p>'}</article>
 ${c.spouse<0?'<p>Брак доступен с 18 лет при 70 симпатии и 60 доверия.</p><button data-do="social">Контакты</button>':(c.kids.length<3?tile('child'):'')+tile('divorce')}
 ${c.kids.map((_,i)=>tile('study'+i)).join('')}`
 if(tab==='assets'){
  const b=ledger(s)
  return head+buildings(s)+`<article class="cityhero"><small>БИЗНЕС · ПРОГНОЗ ЗА ПОЛГОДА</small><h2>${money(b.profit-b.upkeep+(c.car?100:0))}</h2><p>Выручка ${money(b.profit)} · расходы ${money(b.upkeep-(c.car?100:0))}</p><button data-do="budget" class="prepare">Весь бюджет</button></article>
  <p>Комиссия сети · ${money(b.commissionPaid)} уже вычтено. Ставка до ${b.commission}%. Рост сбора ограничен 75% прибыли добавленной точки. За каждого управляющего после первого +${s.run.flags.includes('estate3')?5:14} п.п. В дни фестиваля или после ревизии — 0%. При ручном запуске за 1 AP комиссии нет. В кризис выручка падает на 35%. Опасный район и высокий HEAT повышают риск простоя.</p>
  ${a.some(d=>d.key==='audit')?tile('audit'):''}
  ${firms.map((name,i)=>`<details class="person" data-panel="firm${i}"><summary>${name} · ${c.biz[i]?'ур. '+c.biz[i]+' · '+money(b.lines[i].gross):money(baseCost[i])}</summary>
  <p>${b.lines[i].disrupted?b.lines[i].gross?'Сбой · сохранено 60% выручки':'Простой на полгода. Дохода не будет.':c.staff[i]?'Работает управляющий.':c.managed[i]===s.age?'Запущено до конца хода.':'Управление вручную.'}</p>
  ${tile('biz'+i)}${c.biz[i]?tile('manage'+i)+tile('staff'+i):''}</details>`).join('')}
  <h3>Жильё и транспорт</h3><p>${homes[c.home]||(s.age<36?'Жильё семьи':b.rent?'Аренда · '+money(b.rent):'Служебное жильё')} · ${c.car?'Электрокар':'Без машины'}. При улучшении жилья зачтётся цена предыдущего.</p>
  ${grid(homes.map((_,i)=>tile('home'+i)).concat(tile('car')))}
  <small>${c.home<0?(b.rent?'Первое жильё окупит аренду за '+Math.ceil(7500/b.rent)+' ходов.':'Служебное жильё уже покрывает аренду.'):''}</small><h3>Инвентарь</h3><p>Хром на складе · ${s.chrome.owned.length-s.chrome.on.length}</p><button data-do="cyber">Открыть CYBER</button>`
 }
 if(tab==='world')return head+`<article class="cityhero"><small>РАЙОН / 0${c.place+1} · ${s.run.turf?ownerName(s.run.turf,c.place):factions[owners[c.place]]}</small><h2>${districts[c.place]}</h2><p>${reports[news(s)]}</p><small>${['Бой','Скрытность','Сеть','Переговоры'][c.place%4]} · надбавка к оплате +${localBonus(s,c.place%4)}%</small></article>`+cityNews(s,tile)+tile('local')+'<h3>Поездки</h3>'+grid(districts.map((_,i)=>tile('go'+i)))
 if(tab==='groups')return head+status+tile('cool')+(c.heat>=40?tile('legal'):'')+'<p>Выбери фракцию, чтобы помочь ей. При репутации от 40 поездки в её район стоят вдвое дешевле. При −40 закрывается доступ к её поручениям.</p>'+grid(factions.map((_,i)=>tile('rep'+i,`<small>Отношение · ${c.rep[i]}</small><progress value="${100+c.rep[i]}" max="200"></progress>`)))
 if(tab==='career')return head+'<p>Первое высшее звание даёт +3 Cred, победа в конкурсе на 15-й смене ещё +2 один раз за жизнь. На высшем звании BARGHEST в Догтауне первый рейд по льготе стоит 2 AP.</p><p>Одна смена за полгода. Стаж сохраняется. При репутации у работодателя от 50 мирные профессии получают +10% к ставке. В BARGHEST, криминале и у наёмников вместо этого действует надбавка за риск +30%. Конкурсы меняют продвижение. Льготы действуют с 3-й смены до конца следующего полугодия. Пенсия с 50 лет за 30 смен в одной профессии · от 1 200 до 4 200 €$ за ход.</p>'+ (pension(s)?'<p class="green">Пенсия · '+money(pension(s))+'</p>':'')+'<p> На высшей должности каждая смена с 17-й по 80-ю добавляет к ставке 225 €$, каждый уровень профильного навыка выше 8 — ещё 870 €$.</p>'+grid(jobs.map((ladder,i)=>{
  const r=rank(s,i)
  return tile('job'+i,`<small class="hint">${c.career===i?'Текущая · ':''}${factions[company(s,i)]} · Смены ${c.shifts[i]} · Продвижение ${credit(s,i)}</small><small class="${benefit(s)===i?'green':''}">${benefits[i]}${benefit(s)===i?' · активно':''}</small><small>Выговоры ${strikes(s,i)}/2${suspension(s,i)?' · понижение ещё '+suspension(s,i)+' смен':''}${s.run.counters['premium'+i]>c.shifts[i]?' · +10% ещё '+(s.run.counters['premium'+i]-c.shifts[i])+' смен':''}</small><small>${r===3?'Высшая должность':'Далее · '+ladder[r+1]+' · '+[3,8,16][r]+' продвижения, '+attributes[stats[i]]+' '+[3,5,8][r]}</small>`)
 }))
}
export function cityDialog(s,key,popup,btn){
 const d=deals(s).find(x=>x.key===key)
 if(!d||d.reason)return
 popup(d.name,`<p>${d.info}</p><div class="forecast">${cost(d)}</div><small>После действия · ${s.ap-d.ap} AP · ${money(s.cash+d.pay-d.fee)}</small>${btn('do:'+key,'Подтвердить','primary')}${btn('close','Отмена')}`)
}

export function repeatShift(s){
 if(s.age<36)return ''
 const i=s.city.career
 if(i<0)return '<button class="shiftPick" data-do="career">Выбрать карьеру <span>›</span></button>'
 const d=deals(s).find(a=>a.key==='job'+i)
 const done=s.city.shiftAt===s.age
 return `<article class="shiftCard">
 <button class="shiftPick" data-do="career"><small>Карьера · ${industries[i]}</small><span>Сменить ›</span></button>
 <div class="row"><b>${d.name}</b><strong class="gold">+${money(d.pay)}</strong></div>
 <small>${d.ap} AP · Стресс +${d.stress}${d.info.includes('HEAT')?' · '+d.info.split(' · ').at(-1):''}</small>
 <button class="shiftGo" data-do="do:${d.key}" ${d.reason?'disabled':''}>${done?'Смена пройдена · через 6 мес.':d.reason||'Выйти на смену'}</button>
 </article>`
}
function cityNews(s,tile){
 const f=conflict(s)
 if(!f)return ''
 const name=id=>factions[id]
 const profile=['Бой','Скрытность','Сеть','Переговоры'][f.area%4]
 const route=f.area===s.city.place?
  '<button class="option" data-do="districtGigs">Заказы района · '+profile+' ›<small>Открыть все тиры по профилю</small></button>':
  tile('go'+f.area,'<small>Профиль заказов · '+profile+'</small>')
 const stories=chronicles(s)
 const text=f.phase<2?f.sides.map(name).join(' против ')+'. Профильные гиги района получают +12% к базовой оплате. '+(f.backing?'Ты поддержал '+name(f.winner)+'.':f.left===1?'В следующем полугодии начнётся перемирие.':'Шанс вмешаться появится при смене полугодия в районе.'):
 'Контроль у '+name(f.winner)+'. '+(f.backing?'За поддержку профильные гиги района получают +15% к базовой оплате.':'При репутации от 20 у победителя профильные гиги района получают +8% к базовой оплате.')
 return '<article><small>'+(f.phase<2?'КОНФЛИКТ':'ПЕРЕМИРИЕ')+' · ОСТАЛОСЬ ПОЛУГОДИЙ '+f.left+'</small><h3>'+districts[f.area]+'</h3><p>'+text+'</p>'+(frontBonus(s)?'<small class="green">Включено в надбавку района · +'+frontBonus(s)+'%</small>':'')+route+'</article>'+
 (stories.length?'<article><h3>Хроника города</h3>'+stories.map(v=>'<p>'+v.title+'<small>'+v.text+'</small></p>').join('')+'</article>':'')
}
