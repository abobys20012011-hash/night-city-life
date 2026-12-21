import {freeTherapy,budget,overloadForecast} from './engine.js'
import {combos} from './catalog.js'
import {decks,currentDeck,stressCost,clinicCred,clinicDiscount,price,sets,set,cy,rescue} from './rules.js'
import {chanceTone} from './chance.js'
import {gear,zones,grades,docs,plan,metrics,access,psyche,protectedByHeart} from './chrome.js'
import {tension,attributes} from './content.js'
export function overloadText(s,includeEpisode=true){
 const {episode,conditional,protection,perTurn}=overloadForecast(s)
 const pct=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:4})+'%'
 return (includeEpisode?'Приступ · '+pct(episode)+' за ход. ':'')+(protection?protection+' пропустит следующую проверку смерти.':'Риск гибели при приступе · '+pct(conditional)+'. За ход от приступа · до '+pct(perTurn)+'.')
}
const cash=n=>n.toLocaleString('ru-RU')+' €$'
const control=(k,label,cls='')=>`<button class="${cls}" data-do="cx:${k}">${label}</button>`
const spec=g=>`${g.desc} · CAP ${g.cap} · HUM −${g.load}`
const part=(s,z)=>gear[s.chrome.on.find(id=>gear[id].z===z)]
const rows=[[0,2,5,7,8,9],[1,10,3,4,6,11]]
const points=[[71,22],[78,38],[70,70],[83,113],[101,132],[34,123],[119,193],[74,157],[57,186],[59,270],[82,52],[87,210]]
function body(s){
 const links=rows.map((side,j)=>side.map((z,i)=>{
  const [x,y]=points[z]
  return `<g data-do="cx:zone:${z}" class="${part(s,z)?'fitted':''}"><path d="M${j*150} ${30+i*60} H${j?137:13} L${x} ${y}"/><circle cx="${x}" cy="${y}" r="3.5"/><circle cx="${x}" cy="${y}" r="11" opacity="0" pointer-events="all"/></g>`
 }).join('')).join('')
 const keys=side=>'<div class="zones">'+side.map(z=>control('zone:'+z,zones[z]+'<small>'+(part(s,z)?.name||'—')+'</small>',part(s,z)?'fitted':'')).join('')+'</div>'
 return `<div class="anatomy">${keys(rows[0])}<svg viewBox="0 0 150 360" aria-label="Схема имплантов">
 <defs><linearGradient id="tissue"><stop stop-color="#51272c"/><stop offset=".5" stop-color="#24171d"/><stop offset="1" stop-color="#683137"/></linearGradient>
 <g id="half"><path d="M75 48L64 44 64 57 41 68 32 82 27 119 16 165 12 190 19 203 27 191 28 171 43 134 49 104 56 133 49 168 46 191 52 241 48 264 58 312 55 330 43 345 44 350 67 350 70 340 67 315 71 263 69 243 75 190"/>
 <path d="M40 71L57 80 71 77 72 102 57 107 45 95 39 111 31 117M55 111L70 117V148L55 142M51 158L71 168 75 186M51 182L64 198 62 235 54 225ZM54 240L65 237 66 251 56 253ZM52 263L62 268 62 308M25 151L37 133 32 158 24 169M58 318L67 322M46 345L62 339" fill="none"/>
 <path d="M53 88L67 91M56 96L67 98M60 123L70 126M59 133L70 136M57 151L72 157M59 66L74 73" stroke-width="2"/></g></defs>
 <g stroke="#ce575c" stroke-width="1" fill="url(#tissue)"><use href="#half"/><use href="#half" transform="translate(150 0) scale(-1 1)"/>
 <path d="M59 18L65 10H85L91 18 90 37 82 49H68L60 37Z"/><path d="M61 27H89L85 34H65Z" fill="#e15c59"/><path d="M70 42H80M75 51V171" fill="none"/></g>
 ${links}</svg>${keys(rows[1])}</div>`
}
const card=(s,g)=>control('item:'+g.id,`<span class="row"><b>${g.name}</b><span class="gold">${s.chrome.on.includes(g.id)?'В теле':s.chrome.owned.includes(g.id)?'На складе':cash(price(s,g))}</span></span><small>${zones[g.z]} · ${grades[g.grade]}</small><small>${spec(g)}</small>`,'implant')
const catalog=Object.values(gear).sort((a,b)=>a.price-b.price)
export function showDecks(){mode='decks';zone=null}
let mode='body',doc=0,zone=null
export function resetCyber(){mode='body';doc=0;zone=null}
function discountNote(s,d,id){
 if(!clinicCred[d])return ''
 const pct=clinicDiscount(s,d,id)
 return pct?' · Скидка '+pct+'% учтена':' · Скидка 5% от '+clinicCred[d]+' Street Cred'
}
export function cyber(s){
 const m=metrics(s),c=s.chrome
 const p=psyche(s)
 const summary=`<div class="cxsummary"><div class="row"><b>Humanity</b><span>${m.human} / ${m.max}</span></div><progress value="${m.human}" max="${m.max}"></progress>
 <div class="row"><b>Вместимость</b><span>${m.used} / ${m.limit}</span></div><progress value="${m.used}" max="${m.limit}"></progress>
 <small>База ${m.base} · TECH +${m.tech} · Legacy +${m.legacyCap}${m.limit>m.base+m.tech+m.legacyCap?' · Бонусы +'+(m.limit-m.base-m.tech-m.legacyCap):''}</small>
 <div class="row"><b class="${p.stage>1?'gold':'green'}">${p.name}</b><span class="hazard">Приступ · ${p.risk}%</span></div>
 <details><summary>Нагрузка и терапия · +${p.combat} п.п. в бою</summary>
 <p>Нагрузка хрома −${m.load}. Временные потери −${c.loss}. При стрессе от 60 заказ с имплантами добавляет потерю 3–5 очков.</p>
 <p>База от 10 до 35 выпадает один раз на жизнь. Каждый уровень TECH даёт +5 до множителей. Специализация Техника и стабилизатор могут увеличить его. Человечность — 100 + 2 × COOL. В Legacy можно купить до +30 вместимости на будущие жизни.</p>
 ${c.locked?'<p>Обход защиты необратим. Стадия закреплена. '+overloadText(s)+'</p>':'<p>Отдых убирает до '+(7+3*(s.perks.repair||0))+' временных потерь, терапия — до 25. Снятие уменьшает нагрузку.</p>'}
 ${c.loss&&!c.locked?((s.ap||freeTherapy(s))&&s.cash>=300?control('therapy','Терапия · 300 €$ · '+(freeTherapy(s)?'0 AP':'1 AP'),'prepare'):'<small>Для терапии нужно 300 €$ и 1 AP.</small>'):''}
 </details></div>`
 const menu='<div class="filters">'+Object.entries({body:'Тело',decks:'Деки',list:'Слоты',stash:'Склад',shop:'Рипперы'}).map(([k,v])=>control('mode:'+k,v,k===mode?'chosen':'')).join('')+'</div>'
 let view=''
 if(mode==='body')view=body(s)+'<small>Выбери зону, чтобы сравнить импланты. Бирюзовым отмечены занятые слоты.</small>'
 if(mode==='decks'){
  const id=currentDeck(s)
  view='<article class="deckintro"><small>NET / ОС · '+(id?gear[id].name:'Нет деки')+'</small><h3>Кибердеки</h3>С 16 лет · один слот ОС. После покупки установи деку за 1 AP. Базовые скрипты работают с любой декой.</article>'+catalog.filter(g=>decks[g.id]).map(g=>card(s,g)).join('')
 }
 if(mode==='list')view=zones.map((name,z)=>control('zone:'+z,name+'<span>'+(s.chrome.on.filter(k=>gear[k].z===z).map(k=>gear[k].name).join(' · ')||'Свободно')+'</span>','slotrow')).join('')
 if(mode==='shop')view='<div class="filters">'+docs.map((n,i)=>control('doc:'+i,n,i===doc?'chosen':'')).join('')+'</div><p>'+(access(s,doc)||'Покупка без AP и без требования Street Cred'+discountNote(s,doc))+'</p>'+catalog.filter(g=>g.d===doc).map(g=>card(s,g)).join('')
 if(mode==='stash')view=c.owned.filter(k=>!c.on.includes(k)).map(k=>card(s,gear[k])).join('')||'<p>На складе пусто. Купленный или снятый имплант появится здесь.</p>'+control('mode:shop','К рипперам','prepare')
 return `<section class="cyber"><div class="row"><h2>Кибернетика</h2><small>${c.on.length} / 17 слотов</small></div>${summary}${menu}${view}<article><h3>Синергии</h3>${combos.map(([n,req,desc],i)=>'<details><summary class="'+(set(s,i)?'green':'')+'">'+(set(s,i)?'✓ ':'')+n+'</summary><p>'+req+'</p><small>'+desc+'</small></details>').join('')}<p>Защита · ${rescue(s)||'нет'} · Phoenix ${s.run.phoenix}/2</p></article></section>`
}
export function cyberClick(key,s,{popup,render,commit,dispatch,modal}){
 const [,k,id]=key.split(':')
 if(k==='therapy')return commit(dispatch(s,{type:'therapy'}))
 if(k==='mode'||k==='doc'){zone=null;if(k==='mode')mode=id;else doc=Number(id);modal.close();return render()}
 if(k==='zone'){
  zone=Number(id)
  return popup(zones[zone],'<p>Установлено · '+(s.chrome.on.filter(k=>gear[k].z===zone).map(k=>gear[k].name).join(' · ')||'пусто')+'</p>'+catalog.filter(g=>g.z===zone).map(g=>card(s,g)).join(''))
 }
 if(k==='item'){
  const {g,old,on:onPreview,fatal,next,reason,blocked,chance,action}=plan(s,id),m=metrics(s)
  const buy=action==='buy',remove=action==='remove'
  const label=buy?'Купить · '+cash(g.price):remove?'Снять · 1 AP':(old?'Заменить':'Установить')+' · 1 AP'
  return popup(g.name,`<small>${zones[g.z]} · ${grades[g.grade]}</small><p>${docs[g.d]} · ${cash(g.price)}${buy?discountNote(s,g.d,g.id):''}</p>
  <b class="green">${spec(g)}</b>
  ${buy&&s.cash>=g.price?'<p>После покупки и счетов за ход · '+cash(budget(s).after-g.price)+(budget(s).after<g.price?' · не хватит на счета':'')+'</p>':''}
  ${!remove&&s.run.active==='GE02'?'<p class="risk">Первая установка нарушит условие жизни без хрома. Снятие не вернёт амбицию.</p>':''}
  ${!remove&&next.limit>m.limit&&s.run.active==='SK03'?'<p>Цель 90% вместимости поднимется до '+Math.ceil(.9*next.limit)+'.</p>':''}
  ${id==='CY35'?'<p>Пропускает проверку смерти до броска, кроме старости. Перезарядка '+(s.chrome.cooldown||6)+' ходов. '+(s.chrome.cooldown?'Восстанавливается.':'Готово.')+'</p>':''}
  ${old&&!remove?'<p>Вместо '+gear[old].name+'<br>'+spec(gear[old])+'</p>':''}
  <div class="forecast"><small>${remove?'После снятия':'После установки'}</small>
  Вместимость ${m.used} → ${next.used} / ${next.limit}<br>Humanity ${m.human} → ${next.human} / ${next.max}
 <small class="hazard">${psyche(s,onPreview).name} · риск приступа ${psyche(s,onPreview).risk}%</small></div>
  ${remove?'<p>Имплант вернётся на склад.</p>':'<p class="successRate '+chanceTone(chance)+'">Успех установки · '+chance+'%. '+(chance<100?'При неудаче −15 HP, до +'+stressCost(s,tension.install)+' стресса. Имплант останется на складе.':'')+'</p>'}
  ${!remove&&psyche(s,onPreview).stage>=3?'<div class="risk">Высокая нагрузка. Приступы снижают человечность и отнимают AP. Сними часть хрома или пройди терапию до следующего хода.</div>':''}
  ${fatal&&!remove?'<p class="risk">Риск смерти за установку · '+(protectedByHeart(s)?0:((100-chance)*fatal/100))+'%. При сбое проверка '+fatal+'%. '+(protectedByHeart(s)?'Защита готова.':'')+'</p>':''}
  ${buy?'<small>Покупка отправит имплант на склад. Установка отдельно за 1 AP.</small>':''}
  ${buy&&blocked?'<p class="gold">Установка недоступна · '+blocked+'</p>':''}
  ${reason?'<p class="gold">'+reason+'</p>':control(action+':'+id,label,'primary')}
  ${zone!==null?control('zone:'+zone,'К списку зоны'):''}`)
 }
 if(k==='install'&&plan(s,id).fatal){
  return popup('Риск установки','<p>Возможна гибель при сбое установки '+gear[id].name+'.</p>'+control('accept:'+id,'Принять риск','red')+control('item:'+id,'Назад'))
 }
 if(k==='accept')return commit(dispatch(s,{type:'install',id}))
 if(['buy','install','remove'].includes(k)){
  const next=dispatch(s,{type:k,id})
  if(k==='buy'){mode='stash';zone=null}
  return commit(next)
 }
}
