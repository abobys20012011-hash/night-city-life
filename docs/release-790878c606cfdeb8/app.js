import {bulletin as turfBulletin} from './expansion.js'
import {page as diaryPage,letters,options,target} from './diary.js'
import {vibrate,feedbackPanel} from './feedback.js'
import {traitBonus,trait,earnedTraits,property as ownsEstate} from './perks2.js'
import {armoryClick,resetArmory} from './armory.js'
import {specialPanel,advances} from './specialties.js'
import {character,challenge,jobs2,alertCity} from './night.js'
import {slots,current,start,editSlot,step,cancel} from './routines.js'
import {editor,routines} from './routine-ui.js'
import {required,menu,fast,summary,page,confirmation,exitChoices} from './expansion.js'
import {dispatch,blocked} from './campaign.js'
import {birthStats,weights,count,merge,ledger as legendLedger} from './legacy.js'
import {stressCost as appliedStress} from './rules.js'
import {talent} from './catalog.js'
import {overloadText} from './cyber.js'
import {dangerPremium,actionsPerTurn,banking,partialRate,yieldPerAP} from './engine.js'
import {previousGear} from './chrome.js'
import {stressCost,maxLevel,rescue} from './rules.js'
import {contracts} from './gigs.js'
let branch=0,original=null,running=false,stop=false
import {names,familyCost,heat,streets,owners,districts,factions,hotspot} from './city.js'
import {repeatShift,sections,bulletin,cityView,cityDialog} from './city-ui.js'
import {showDecks,cyber,cyberClick,resetCyber} from './cyber.js'
import {plan,metrics,gear,mod,psyche,protectedByHeart} from './chrome.js'
import {gigs} from './gigs.js'
import {stressPenalty,ageRisk,offer,injury,ceiling,heal,clinicFee} from './engine.js'
import {stories,kinds} from './ru.js'
import {showScan} from './scan.js'
import {tension,paths,families,traits,actions,economy,attributes,limits} from './content.js'
import {create,preview,budget,maxAP,years,recovery,effective,need} from './engine.js'
import {encode,decode} from './save.js'
import {checkpoint,openStore,write,originalSave} from './store.js'
import {ru as t} from './ru.js'
const $=s=>document.querySelector(s),main=$('main'),modal=$('dialog'),status=$('#status'),file=$('#file')
for(const [id,n] of Object.entries(contracts))stories[id]=[n,gigs[id].brief||['Защитить караван от перехвата','Доставить груз через границу','Добыть архив, не оставив следов','Закрыть сделку в башне'][gigs[id].kind]]
const icons={
 settings:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M7 4h4v4H7zM13 10h4v4h-4zM9 16h4v4H9z',
 ok:'m5 12 4 4L19 6',close:'M5 5l14 14M19 5 5 19'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
$('header button').innerHTML=icon('settings')
let timer
let point,s=null,backup=null,tab='life',path='street',pending,busy=false,broken=false,denied=false
const signed=n=>(n>0?'+':'')+n
const age=h=>Math.floor(h/2)+(h%2?' г. 6 мес.':' г.')
const money=n=>n.toLocaleString('ru-RU')+' €$'
const btn=(key,label,cls='')=>'<button data-do="'+key+'" class="'+cls+'">'+label+'</button>'
// Decorate visible numbers only. CSS widths, SVG and other attributes stay untouched.
import {chanceTone} from './chance.js'
const metricPattern=/[+−-]?\d+(?:[.,]\d+)?(?:%|\s*п\.п\.)/gu
function emphasize(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 const nodes=[]
 while(walker.nextNode()){
  const node=walker.currentNode
  if(/[0-9]/.test(node.data)&&!node.parentElement.closest('.pct,svg'))nodes.push(node)
 }
 for(const node of nodes){
  let pos=0
  const parts=[]
  for(const match of node.data.matchAll(metricPattern)){
   const mark=document.createElement('span')
   mark.className='pct'
   mark.textContent=match[0].replace('.',match[0].includes('%')?',':'.')
   parts.push(node.data.slice(pos,match.index),mark)
   pos=match.index+match[0].length
  }
  if(pos)node.replaceWith(...parts,node.data.slice(pos))
 }
}
function popup(title,body){
 modal.className=''
 modal.setAttribute('aria-labelledby','sheetTitle')
 modal.innerHTML='<div class="row"><h2 id="sheetTitle">'+title+'</h2><button data-do="close" aria-label="Закрыть">'+icon('close')+'</button></div>'+body
 emphasize(modal)
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function blocks(left,total=left){
 return `<span class="ap" role="img" aria-label="Очки действий: ${left} из ${total}">AP ${Array.from({length:total},(_,i)=>`<i class="${i<left?'lit':''}"></i>`).join('')}</span>`
}
function pathCard(k){
 const data={...paths[k],stats:birthStats(k,s?.legacy.tree||{})}
 const group=match=>attributes.filter((_,i)=>match(data.stats[i])).map(a=>a+' '+data.stats[attributes.indexOf(a)]).join(' · ')
 return `<button class="path" data-do="pick-${k}" aria-pressed="${path===k}">
 <span class="row"><b>${data.name}</b><span class="tick">${icon('ok')}</span></span>
 <span class="sub">${t[k][0]} · ${t[k][1]}</span>
 <small class="green">Сильные стороны</small>${group(n=>n>1)}
 <small class="gold">Слабые стороны</small>${group(n=>n===1)}
 <small>Шансы происхождения</small>
 ${weights(s?.legacy.tree).map((w,i)=>`<span class="row odds"><span>${t[k][i+2]}</span><em>${w.toLocaleString('ru-RU')}%</em></span>`).join('')}</button>`
}
let stopScan
function hiddenChoice(){
 const keys=s?.legacy.keys.filter(k=>/^T[0-9]+$/.test(k)).map(k=>Number(k.slice(1))).filter(i=>talent[i])||[]
 if(!keys.length)return ''
 return '<label>Приоритет скрытого таланта<select id="preferred"><option value="0">Равные шансы</option>'+keys.map(i=>'<option value="'+i+'">'+talent[i][0]+'</option>').join('')+'</select></label><small id="rollInfo"></small>'
}
function showChance(){
 const pick=$('#preferred')
 if(!pick)return
 pick.disabled=$('#trial')?.value==='6'
 const n=pick.options.length-1,chosen=Number(pick.value)>0
 $('#rollInfo').textContent=pick.disabled?'В этом испытании скрытые таланты отключены.':'На первом броске скрытая группа — 0,5%. '+(chosen?'Выбранный талант имеет двойной вес. Его шанс — ':'Шанс каждого — ')+(chosen?1/(n+1):.5/n).toLocaleString('ru-RU',{maximumFractionDigits:4})+'%. Суммарный бонус AP от талантов и Overdrive ограничен +3.'
}
function choose(){
 stopScan?.()
 main.innerHTML=`<section class="intro"><div class="step">Новая жизнь · Выбор пути</div>
 <p class="hint"><span id="starting">Случайное происхождение · талантов при рождении ${count(s?.legacy.tree)}</span></p>
 <div class="paths">${Object.keys(paths).map(pathCard).join('')}</div>
 <form>${challenge(s)}${hiddenChoice()}<label>Имя персонажа<input maxlength="18" placeholder="Введите имя" value="Алекс" autocomplete="off"></label><div class="dock"><button class="primary" type="submit">Начать как ${paths[path].name}</button></div></form>
 ${s?btn('cancel','Вернуться к персонажу'):''}</section>`
 emphasize(main)
 if($('#preferred'))$('#preferred').onchange=showChance
 showChance()
 if($('#trial'))$('#trial').onchange=()=>{
  showChance()
  const tree=$('#trial').value==='6'?{}:s.legacy.tree
  $('#starting').textContent='Случайное происхождение · талантов при рождении '+count(tree)
  document.querySelectorAll('.path').forEach(el=>el.querySelectorAll('.odds em').forEach((v,i)=>v.textContent=weights(tree)[i].toLocaleString('ru-RU')+'%'))
 }
 $('form').onsubmit=e=>{
  e.preventDefault();if(busy)return
  let next
  try{const mode=Number($('#trial')?.value||0);next=create(path,$('form input').value.trim(),crypto.getRandomValues(new Uint32Array(1))[0],s?.legacy,...(mode===6?[{},false,[]]:[undefined,false,undefined,Number($('#preferred')?.value||0)]));if(mode)next.run.counters.trial=mode;if(s)next.run.routines=slots(s)}
  catch{return popup('Проверь имя','От 1 до 18 символов. Подойдут буквы, цифры, пробел, точка, дефис и подчёркивание.')}
  commit(next,!!s,true)
 }
}
function bio(){
 const f=Object.keys(families).indexOf(s.family)
 return `<div class="banner ${s.path}"><div><small>${paths[s.path].name} / ${t[s.path][0]}</small><h2>${s.name}</h2>${t[s.path][2+f]} · ${s.family}</div></div>`
}
const list=(title,items)=>'<article><h3>'+title+'</h3>'+items.map(([a,b])=>'<div class="row line"><span>'+a+'</span><em>'+b+'</em></div>').join('')+'</article>'
function traitCard(id,i){
 if(id.startsWith('T')){
 const [name,desc,grade]=talent[Number(id.slice(1))]
 return `<article class="trait birthCard" data-rarity="${grade}"><small>Талант 0${i+1}<b>${grade}</b></small><h2>${name}</h2><div>${desc}</div></article>`
 }
 const mods=Object.entries(traits[id])
 const tone=mods.length>1?'gold':mods.some(([k,v])=>k==='stress'&&v>0)?'red':'green'
 return `<article class="trait ${tone}"><small>Талант 0${i+1} · Врождённый</small><h2>${t[id]}</h2>${mods.map(([k,v])=>t[k]?.startsWith?.('%')?'<span class="pct">'+signed(v)+'%</span>'+t[k].slice(1):signed(v)+(k==='rest'?t.restBonus:t[k]||' '+k)).join(' · ')}</article>`
}
function origin(){
 return s.talents.map(traitCard).join('')+list('Генетика · потенциал',s.genes.map((v,i)=>[t.genes[i],v+' / 100']))
}
function stats(){
 return '<article><h3>Атрибуты</h3><p>База + черты и таланты + хром = итог</p>'+attributes.map((k,i)=>{
 const n=s.stats[i],cap=n===maxLevel(s),b=effective(s,i)-n
 return `<div class="stat"><div class="row"><b>${k} · ${t.stats[i]}</b><em>${n} + ${b-mod(s,i)} + ${mod(s,i)} = ${n+b}</em></div><progress max="${need(n)}" value="${cap?need(n):s.xp[i]}"></progress><small>${cap?'MAX':s.xp[i]+' / '+need(n)+' XP'}</small></div>`
 }).join('')+'</article>'
}
const tagNames={nomad:'Кочевники',badlands:'Пустоши',smuggling:'Контрабанда',research:'Исследования',stealth:'Тайные операции',corporate:'Корпорации',anti:'Против корпораций',fabrication:'Инженерия'}
let gigTag=''
function mailbox(){
 const i=diaryPage(s),n=s.run.counters,phase=Number(!!n.mailOpen)
 const history=letters.map((l,k)=>n['mailDone'+k]?'<p>'+l[5]+'<br><small>'+l[1+Math.floor((n['mailDone'+k]-1)/2)]+'</small></p>':'').join('')
 const wait=n.mailAt===s.age
 const labels=()=>options(s,i).map((o,b)=>btn('x:mail:'+i+':'+b+':'+phase,o.label+'<small>'+['1 AP',o.cash?'+'+o.cash+' €$':'',o.stress?'Стресс '+(o.stress>0?'+':'')+o.stress:'',o.heat?'HEAT +5':'',o.trust?names[target(s,i)]+' · доверие +'+o.trust:'',o.study?'Учёба ребёнка +2':''].filter(Boolean).join(' · ')+'</small>')).join('')
 return `<article class="pulse"><small>ЛИЧНЫЕ ИСТОРИИ / ${phase?'ОТВЕТ':'ПОЧТА'}</small>
 ${wait?'<p>'+(phase?'Ждём ответа':'История завершена')+'</p><small>Следующее письмо через 6 мес.</small>':i<0?'<p>Новых писем пока нет.</p>':'<h3>'+letters[i][0]+'</h3>'+(phase?'<p>'+letters[i][3+n.mailSide]+'</p>':'')+(s.ap?labels():'Нужен 1 AP')}
 <details><summary>Архив · ${n.mailCount||0} / 50</summary>${history||'Здесь останутся итоги твоих решений.'}</details></article>`
}
function streetPanel(){
 const z=s.city.place,h=hotspot(s),t=streets[z],p=s.run.blocks?.[z],wait=p?p.at+2-s.age:0
 const perk=b=>b?'Оплата +12%':'Шанс +5 п.п.'
 const done=p?.end!==undefined
 const action=b=>btn('x:block:'+z+':'+b+':'+Number(!!p),t[(p?7:3)+b]+'<small>1 AP · '+(p?perk(b):b?factions[owners[z]]+' +10':'HEAT −15')+'</small>')
 const state=q=>!q?'Новая история':q.end!==undefined?perk(q.end):q.at+2>s.age?'Осталось ходов · '+(q.at+2-s.age):'Ждут решения'
 return `<article class="pulse">
 <div class="row"><small>NC / ЭФИР</small><b class="gold">+15% · ${s.age%2?6:12} мес.</b></div>
 <h3>${districts[h]} · ${streets[h][0]}</h3>
 ${btn('zone:'+h,'Заказы района ›')}
 <hr><small>${districts[z]} / ${done?'ИТОГ':p?'02':'01'} · ${t[1]}</small>
 <p>${done?t[7+p.end]:p?wait>0?t[3+p.side]:t[5+p.side]:t[2]}</p>
 ${done?btn('zone:'+z,perk(p.end)+' · к заказам ›'):years(s)<16?'<small>Истории районов откроются в 16 лет</small>':wait>0?'<b>Продолжение через '+wait*6+' мес.</b>':(p?'<small>Бонус на заказы района до конца жизни</small>':'')+(s.ap?action(0)+action(1):'<p>Нужен 1 AP. История подождёт.</p>')}
 <details><summary>Истории районов · ${Object.values(s.run.blocks||{}).filter(q=>q.end!==undefined).length}/8</summary>
 <p>Для продолжения вернись в район через MORE → Город. Заказы можно брать из любой точки.</p>
 ${districts.map((name,i)=>'<div class="row"><b>'+name+'</b><small>'+state(s.run.blocks?.[i])+'</small></div>').join('')}
 ${btn('world','Карта города ›')}</details></article>`
}
function zoneInfo(g){
 return g.zone===undefined?'':'<small class="cyan">'+districts[g.zone]+(g.zonePay?' · Оплата +'+g.zonePay+'%':'')+(g.zoneChance?' · Шанс +5 п.п.':'')+'</small>'
}
let zone=-1,kind=-1,tier=0,available=false
const reason=g=>({gate:g.lock,hurt:'Нужно лечение',age:'С '+g.age+' лет',cred:'Нужно '+g.cred+' Cred',ap:'Мало AP',done:'Выполнено',used:'В следующем ходу'})[g.reason]
const payout=g=>money(g.min).slice(0,-3)+'–'+money(g.max)
function board(){
 const all=Object.keys(gigs).map(id=>offer(s,id))
 const shown=all.filter(g=>(zone<0||zone===g.zone)&&(!gigTag||g.tags.includes(gigTag))&&(kind<0||g.kind===kind||kind===4&&g.i===2)&&(!tier||tier===g.tier)&&(!available||!g.reason))
 const chip=(id,title,on)=>'<button data-do="'+id+'" aria-pressed="'+on+'">'+title+'</button>'
 return jobs2(s)+`<div class="row"><h2>Заказы</h2><small>Доступно ${all.filter(g=>!g.reason).length} из ${all.length}</small></div>
 <p>${years(s)<16?'Первые заказы откроются в 16 лет. Пока можно изучить условия.':'За успех получаешь деньги и Street Cred. За попытку — опыт.'}</p>
 <div class="filters">${['Все',...kinds,'XP TECH'].map((k,i)=>chip('kind'+i,k,kind===i-1)).join('')}</div>
 <div class="filters">${['Тир','I','II','III','IV','V','VI'].map((k,i)=>chip('tier'+i,k,tier===i)).join('')}${chip('available','Доступные',available)}</div>
 <details class="gigTags" ${zone>=0?'open':''}><summary>Район · ${districts[zone]||'весь город'} · ${shown.length}</summary><div class="filters">${['Все',...districts].map((n,i)=>chip('filterZone:'+ (i-1),n+(hotspot(s)===i-1?' +15%':''),zone===i-1)).join('')}</div></details>
 <details class="gigTags" ${gigTag?'open':''}><summary>Метки амбиций · ${tagNames[gigTag]||'все'}</summary><div class="filters">${chip('tag:','Все',!gigTag)+Object.entries(tagNames).map(([k,v])=>chip('tag:'+k,v,gigTag===k)).join('')}</div></details>
 ${shown.length&&!shown.some(g=>!g.reason&&g.chance>=60)?fallbackGig(all):''}
 <div class="jobs">${shown.map(g=>`<button class="job" data-do="open-${g.id}">
 <small class="row"><span>${['','I','II','III','IV','V','VI'][g.tier]} / ${kinds[g.kind]}</span><span>${g.ap} AP${g.reserved?" + резерв "+g.reserved:""}</span></small>
 <span class="jobcore"><span><strong>${stories[g.id][0]}</strong>${g.once?"<small>Разовый · до первого успеха</small>":""}<small>${attributes[g.i]} + ${attributes[g.j]} · XP → ${attributes[g.i]}</small></span>
 <span class="winbox ${chanceTone(g.chance)}"><span class="pct">${g.chance}%</span><span>УСПЕХ</span></span></span>
 ${zoneInfo(g)}${g.rental?'<small>Аренда деки · 15% уже вычтены</small>':''}
 ${g.danger?`<span class="dangerline">Риск смерти <span>${Number(g.deathRisk.toFixed(3))}%</span></span>`:''}
 <span class="row"><b class="gold">${payout(g)}</b><small class="${g.reason?'':'green'}">${reason(g)||'Открыть ›'}</small></span></button>`).join('')||'<p>Нет подходящих заказов. Измени фильтры или вернись позже.</p>'}</div>`
}
const wounds=['Здоров','Лёгкая травма','Серьёзная травма','Критическая травма']
const riskText=g=>g.danger?`${rescue(s)?'<p>'+rescue(s)+' пропустит проверку смерти и потратит защиту при катастрофе.</p>':''}<div class="risk"><b>Риск смерти за попытку · ${Number(g.deathRisk.toFixed(3))}%</b><small>Провал до −${g.wound} HP. Катастрофа до −${g.severe} HP и одна проверка смерти с риском ${g.conditional}%. ${protectedByHeart(s)?rescue(s)+' готов. ':''}При выживании возможна постоянная травма.</small></div>`:'<p>Без риска травмы и смерти.</p>'
function fallbackGig(all){
 const best=all.filter(g=>!g.reason&&g.chance>=60).sort((a,b)=>Number(b.kind===kind)-Number(a.kind===kind)||b.chance-a.chance)[0]
 return best?btn('open-'+best.id,'Другой доступный заказ · '+stories[best.id][0]+' · '+best.chance+'%','prepare'):''
}
function runJob(id,prep){
 const g=offer(s,id,prep)
 if(g.danger)return popup('Опасный заказ',`<p>${stories[id][0]} · ${g.ap} AP${g.reserved?' + резерв '+g.reserved:''}</p>${riskText(g)}${btn((prep?'riskprep-':'risk-')+id,'Принять риск','primary')}${btn('close','Отказаться')}`)
 return commit(dispatch(s,{type:'gig',id,prep}))
}
function health(){
 const fee=clinicFee(s)
 return `<article class="care"><div class="row"><h3>${wounds[injury(s)]}</h3><b>${s.hp} / ${ceiling(s)} HP</b></div>
 <progress max="${ceiling(s)}" value="${s.hp}"></progress>
 <small>Шанс успеха −${[0,3,8,15][injury(s)]} п.п. из-за травмы${s.stress>=80?' и −'+stressPenalty(s)+' п.п. из-за стресса':''}.</small>
 ${s.scar?'<p>Постоянная травма · максимум HP снижен до 90.</p>':''}
 ${fee?`<p>Отдых вернёт ${preview(s,'rest').hpChange} HP за 1 AP. В конце хода восстановится ${heal(s,5+5*(s.ap-banking(s))+5*ownsEstate(s,4))} HP, если оставить текущие AP.</p>
 ${s.cash>=fee&&s.ap?btn('clinic','Клиника · 1 AP · '+money(fee),'prepare'):'<small>Клиника требует 1 AP и '+money(fee)+'.</small>'}`:''}</article>`
}
const outcomes=['Идеально','Успех','Частично','Провал','Катастрофа']
function brief(id,prep=false){
 const g=offer(s,id,prep)
 const boosted=offer(s,id,true)
 const stat=(i,n)=>attributes[i]+' '+effective(s,i)+' / '+n
 popup(stories[id][0],`<div class="chanceTop"><div class="${chanceTone(g.chance)}"><small>Полный успех</small><span class="pct">${g.chance}%</span></div><div class="fatal"><small>Риск смерти</small>${g.danger?Number(g.deathRisk.toFixed(3)):0}%</div></div>
 <div class="forecast"><b>В среднем за AP</b><small>${[false,true].map(on=>{const x=on?boosted:offer(s,id);return (on?'С подготовкой':'Обычно')+' · '+money(yieldPerAP(x,on))+' · '+x.chance+'% успеха · риск '+Number(x.deathRisk.toFixed(3))+'%'+(x.reason==='ap'?' · мало AP':'')}).join('<br>')}</small></div>
 ${traitBonus(s,g.kind,prep)?'<small class="green">Черты · +'+traitBonus(s,g.kind,prep)+' п.п. до ограничения шанса</small>':''}
 ${g.reserved?'<p class="green">Из резерва будет списано '+g.reserved+' AP.</p>':''}
 ${g.tier>=3&&g.chance<45?'<small>Частичный успех · '+Number((100*partialRate(g.tier,g.chance)).toFixed(1))+'% ставки. При шансе от 45% платят 55%.</small>':''}
 ${zoneInfo(g)}${g.outfit?'<p class="cyan">Экипировка · +'+g.outfit+' п.п. к шансу · уже учтено</p>':''}
 ${g.spec?'<p class="cyan">Специализация · +3 п.п. к шансу'+(g.silent?' · −1 AP':g.cut?' · +'+g.cut+'% к выплате':'')+' · уже учтено</p>':''}
 ${g.rental?'<p class="gold">Аренда деки · 15% из выплаты уже вычтены. При провале плата нулевая. Установи свою деку, чтобы получать полную сумму.</p>':''}
 ${g.tier>=3?'<p class="gold">+15% за идеальный исход'+(g.kind===2?' или полный успех с подготовкой':'')+' · один бонус сверх ставки</p>':''}
 ${g.danger&&g.tier>=3?'<p class="gold">За риск +'+dangerPremium+'% · уже в выплатах</p>':''}
 <small>Идеально или успех · +${g.credGain} Cred</small><p>${stories[id][1]} · ${g.tags.map(t=>tagNames[t]||t).join(" / ")}</p><small>Тир ${['','I','II','III','IV','V','VI'][g.tier]} · ${kinds[g.kind]} · с ${g.age} лет · ${g.cred} Cred</small>
 ${s.city.partner>=0?'<p>Напарник · '+names[s.city.partner]+'. Доля 15% уже вычтена из наград. При катастрофе возможна травма.'+(g.danger?' При катастрофе риск гибели напарника 5%.':'')+(s.city.contacts[s.city.partner].bond[3]<20?' При низкой верности риск предательства 15%.':'')+'</p>':''}
 <p>Твои параметры / ориентир<br>${stat(g.i,g.req[0])} · ${stat(g.j,g.req[1])}</p>
 ${!g.reason&&!boosted.reason?btn((prep?'open-':'prep-')+id,prep?'✓ Подготовка · отменить':'Подготовка · '+(boosted.ap+boosted.reserved-offer(s,id).ap-offer(s,id).reserved)+' AP · до '+boosted.chance+'%','prepare '+chanceTone(boosted.chance)):!g.reason?'<small>Для подготовки нужен ещё 1 AP.</small>':''}
 ${g.results.map((r,k)=>`<div class="line result r${k}"><span class="pct">${r.pct}%</span><div><div class="row"><b>${outcomes[k]}</b><span>${r.max?payout(r):'0 €$'}</span></div><small>+${r.xp} XP ${attributes[g.i]} · стресс +${r.stress}${metrics(s).load&&s.stress+r.stress>=60?' · −'+(2+Math.ceil(g.tier/2))+' HUM':''}</small></div></div>`).join('')}
 ${metrics(s).load?'<small>Если стресс достигнет 60, потеряешь '+(2+Math.ceil(g.tier/2))+' HUM.</small>':''}
 ${riskText(g)}
 <small>Одна попытка за ход. ${g.once?'После полного успеха заказ закроется.':'Можно повторять.'}</small>
 ${g.reason?'<p class="gold">'+reason(g)+'</p>':btn((prep?'ready-':'run-')+id,'Выполнить · '+g.ap+' AP'+(g.reserved?' + резерв '+g.reserved:''),'primary')}`)
}
const title=e=>e.id==='oldChrome'?previousGear[e.retired].name:e.id==='retire'?'Уход на покой':e.id==='extra'?e.label:e.id==='city'?e.label:e.item?gear[e.item].name+' · '+(e.failed?'Сбой установки':({buy:'На складе',remove:'Снят',install:'Установлен'})[e.id]):e.gig?stories[e.gig][0]+' · '+(outcomes[e.outcome]||(e.won?'Успех':'Провал'))+(e.prepared?' · подготовка':''):t[e.id]
function levelNotice(e){
 const i=e.i??(e.gig?gigs[e.gig].i:actions[e.id][0])
 const box=$('#levels'),item=document.createElement('div')
 item.textContent='↑ '+t.stats[i]+' · '+attributes[i]+'   '+(e.level-1)+' → '+e.level
 box.append(item)
 setTimeout(()=>item.remove(),3500)
}
function effect(e,id){
 if(e.bill)return [e.saved&&(typeof e.saved==='string'?e.saved:'Second Heart'),e.episode&&'Приступ · стресс '+signed(e.stress)+' за ход','Доход '+money(e.bill.income),'списано '+money(e.bill.paid+(e.bill.fees||0)),'итог '+delta(e.bill.income-e.bill.paid-(e.bill.fees||0)),e.bill.gap&&'не хватило '+money(e.bill.gap),e.stress&&signed(e.stress)+' стресс'].filter(Boolean).join(' · ')
 return [e.mate,e.hum&&signed(e.hum)+' HUM',e.saved&&(typeof e.saved==='string'?e.saved:'Second Heart'),e.fee&&'−'+money(e.fee),e.hpChange&&signed(e.hpChange)+' HP',e.deathCheck&&(e.age===s.age&&s.end&&s.log[0]===e?'Гибель':'Проверка смерти пройдена'),e.scar&&'Постоянная травма',e.won&&'+'+(e.credit??gigs[e.gig].tier)+' Cred',e.xp&&'+'+e.xp+' XP '+attributes[e.i??(e.gig?gigs[e.gig].i:actions[id][0])],e.level&&'ур. '+e.level,e.cash&&'+'+money(e.cash),e.stress&&signed(e.stress)+' стресс'].filter(Boolean).join(' · ')
}
const delta=n=>(n>0?'+':'')+money(n)
function forecast(b){
 return `<div class="forecast">
 ${heat(s)>=3&&s.city.rep[12]<60?'<p class="gold">Высокий HEAT · −1 AP в следующем ходу. В разделе «Фракции» можно снизить HEAT.</p>':''}
 ${warning()}${ageRisk(s)?'<p class="gold hazard">Риск естественной смерти за ход · '+ageRisk(s)+'%</p>':''}
 <div class="row"><span>После хода</span><strong class="gold">${money(b.after)}</strong></div>
 <small>${b.due?'К оплате '+money(b.due):'До 18 лет расходы покрывает семья'}</small>
 ${b.gap?'<div class="shortage">Не хватает '+money(b.gap)+' · стресс +'+b.penalty+'</div>':''}
 </div>`
}
function wallet(){
 const b=budget(s)
 const row=(label,value,cls='')=>`<div class="row line"><span>${label}</span><strong class="${cls}">${value}</strong></div>`
 const earned=id=>s.log.filter(e=>e.age===s.age&&e.id===id).reduce((v,e)=>v+e.cash,0)
 const last=s.log.find(e=>e.bill)?.bill
 return `<p>${age(s.age)} → ${age(s.age+1)} · 6 мес.</p>
 ${row('На начало хода',money(s.cash-b.income+b.fees))}
 ${row('Помощь семье',delta(earned('help')),'green')}
 ${row('Подработка',delta(earned('work')),'green')}
 ${earned('city')?row('Город и карьера',delta(earned('city')),'green'):''}
 ${row('Заказы',delta(earned('gig')),'green')}
 ${earned('extra')?row('События и премии',delta(earned('extra')),'green'):''}
 ${b.fees?row('Покупки и услуги',delta(-b.fees),'red'):''}
 ${row('На счету',money(s.cash),'gold')}
 ${b.due?row('Базовые нужды',money(b.due-b.upkeep-b.rent-familyCost(s)))+row('Аренда',money(b.rent)):''}
 ${b.pension?row('Пенсия',delta(b.pension),'green'):''}
 ${b.business?row('Бизнес в конце хода',delta(b.business),'green'):''}
 ${b.upkeep?row('Персонал и транспорт',money(b.upkeep)):''}
 ${familyCost(s)?row('Семья',money(familyCost(s))):''}
 ${forecast(b)}
 ${row('Итог за ход',delta(b.net),b.net<0?'red':'green')}
 <small>Бизнес и регулярные расходы рассчитываются в конце хода.</small>
 ${b.gap?'<p>Спишется только '+money(b.paid)+'. Долга не будет. Стресс после отдыха и нехватки денег — '+b.stress+' из 100.</p>':''}
 ${years(s)>=13?'<p>За 1 AP на подработке ты получишь '+money(preview(s,'work').cash)+'. '+(b.due?'Ставка растёт с COOL.':'С 18 лет ставка вырастет, появятся расходы на жизнь и аренду.')+'</p>':''}
 ${last?'<h3>Прошлый ход</h3><p>Доход '+money(last.income)+' · списано '+money(last.paid+(last.fees||0))+' · итог '+delta(last.income-last.paid-(last.fees||0))+'</p>':''}`
}
function warning(){
 const p=psyche(s)
 return p.risk?`<p class="gold hazard">${p.name} · риск приступа ${p.risk}%. При приступе +${appliedStress(s,p.stage*tension.episode)} стресса, −${p.stage*2} HUM${p.penalty?', −'+p.penalty+' AP':''}. ${s.chrome.locked?overloadText(s,false):''}</p>`:''
}
function life(){
 const b=budget(s)
 const stage=years(s)<13?'Детство':years(s)<18?'Юность':years(s)<56?'Зрелость':'Старший возраст'
 const turn=`<article class="turn"><div class="row"><h3>${stage} · ${age(s.age)}</h3><small>Ход ${s.age-15}</small></div>
 <p>${s.ap?'На отдых · '+(s.ap-banking(s))+' AP. Стресс −'+b.rest+'.':'AP закончились. Заверши ход для восстановления.'}</p>
 ${ageRisk(s)?'<small class="gold hazard">Возрастной риск за ход · '+ageRisk(s)+'%</small>':''}
 ${warning()}<button class="budget" data-do="budget"><span>Бюджет за ход ›</span><strong class="${b.net<0?'red':'green'}">${delta(b.net)}</strong></button>
 ${b.gap?'<small class="shortage">Не хватает '+money(b.gap)+' · стресс +'+b.penalty+'</small>':''}
 ${s.age>=141?'<small class="gold">Резерв V–VI · '+(s.run.counters.reserve||0)+'/2 AP. Остаток хода сначала пополняет резерв, затем идёт на отдых. 2 AP хватит на подготовку при 3 AP за ход.</small>':''}
 ${blocks(s.ap,actionsPerTurn(s))}${btn('turn','Завершить ход · +6 мес.','primary')}</article>`
 return `<div class="columns life"><aside>${turn}${repeatShift(s)}${fast(s)}${mailbox()}${turfBulletin(s)}${streetPanel()}${s.run.migration.length?'<details><summary>Перенос имплантов</summary>'+s.run.migration.join('<br>')+'</details>':''}${alertCity(s)}${bulletin(s)}${injury(s)||s.scar||s.stress>=80?health():''}<article aria-live="polite"><h3>Последнее событие</h3>${entry(s.log[0])}</article></aside>
 <section><h3>Занятия</h3><div class="tasks">${Object.keys(actions).map(id=>{
 const e=preview(s,id)
 return `<button data-do="act-${id}" ${e.reason?'disabled':''}><span>${t[id]}<small>${effect(e,id)||t[e.reason]}${e.catchup&&e.xp?' · бонус за отставание +'+e.catchup+'%':''}</small></span><em>${e.reason==='age'?'С '+e.a+' лет':e.reason?t[e.reason]:blocks(1)}</em></button>`
 }).join('')}</div>${routines(s)}</section></div>`
}
function entry(e){return '<div class="entry">'+age(e.age)+' · '+title(e)+'<small>'+effect(e,e.id)+'</small></div>'}
function finale(){
 const h=s.totals
 const cause=({boss:'Гибель в бою',operation:'Финальная операция',retire:'Уход на покой',escape:'Отъезд',legend:'Легенда',deal:'Сделка'})[s.end]||(s.end==='overload'?'Необратимый киберпсихоз':s.end==='install'?'Сбой установки · '+(gear[s.log[0].item]||previousGear[s.log[0].retired]).name:s.end==='age'?'Естественная смерть':'Гибель на заказе «'+stories[s.log[0].gig][0]+'»')
 const row=(k,v)=>`<div class="row line"><span>${k}</span><b>${v}</b></div>`
 return `<div class="columns"><section><article class="finale">
 <small>ИТОГИ ЖИЗНИ · ${paths[s.path].name}</small>
 <h2>${s.name}</h2><strong>${age(s.age)}</strong><p>${cause}</p>
 ${row('Street Cred',s.cred)}${row('Дети',s.city.kids.length)}${row('Предприятия',s.city.biz.filter(Boolean).length)}${row('Имплантов',s.chrome.on.length)}${row('На счету',money(s.cash))}
 ${h.partial?'<p>Ранние записи недоступны. Заказы, доходы и расходы подсчитаны по сохранившейся истории.</p>':''}
 ${row('Полных успехов',h.wins+' из '+h.jobs)}${row('Заработано',money(h.earned))}${row('Потрачено',money(h.spent))}
 ${summary(s)}${btn('new','Новая жизнь','primary')}${btn('export','Сохранить итоги · JSON','prepare')}
 </article>${stats()}</section><article><h3>Последние события</h3>${s.log.slice(0,8).map(entry).join('')}</article></div>`
}
function render(top=true,scan=false){
 draw(top,scan)
 emphasize(main)
}
function navigation(){return `<nav aria-label="Разделы игры">${['life','char','cyber','gigs','more'].map(k=>btn(k,k.toUpperCase(),(tab===k||k==='more'&&!['life','char','cyber','gigs'].includes(tab))?'active':'')).join('')}${btn('turn','+6 MO','quick')}</nav>`}
function draw(top,scan){
 stopScan?.()
 status.textContent=denied?'Нет доступа':broken?'Ошибка':s?'Сохранено':'v1.8.0'
 if(top)scrollTo(0,0)
 if(!s){
  if(denied||broken){main.innerHTML='<h2>Сохранение недоступно</h2><p>Проверь доступ к хранилищу браузера. Данные не перезаписаны.</p>'+btn('settings','Сохранения');return}
  return choose()
 }
 if(!s.active||scan){
  stopScan=showScan(main,s,scan,{btn,blocks,money,traitCard})
  return
 }
 if(!s.chrome.crisis&&!s.end&&blocked(s)){main.innerHTML=(current(s)?'<article class="rtWait"><b>Рутина 0'+(current(s).slot+1)+' на паузе</b><small>Очередь сохранена. Сначала сделай выбор.</small></article>':'')+required(s);scrollTo(0,0);return}
 const extra=!s.chrome.crisis&&page(s,tab,branch)
 if(extra){main.innerHTML=extra+(s.end?'':navigation());return}
 if(s.end){main.innerHTML=finale();scrollTo(0,0);return}
 if(s.chrome.crisis){
  main.innerHTML=`<article class="crisis"><small>АВАРИЙНЫЙ ПРОТОКОЛ · 06</small><h2>Чужой сигнал</h2><p>Ты кладёшь руку на стол. На экране риппера она ещё движется. Система просит выбрать, чей сигнал считать настоящим.</p>
  <p>Отключение вернёт все импланты на склад, обнулит временные потери и займёт 1 AP. Деньги и импланты сохранятся.</p>
  ${btn('disconnect','Отключить хром','primary')}
  <p>Обход оставит импланты и боевой бонус +60 п.п., но навсегда закрепит киберпсихоз. ${overloadText(s)}</p>
  ${btn('override','Обойти защиту','red')}</article>`;scrollTo(0,0);return
 }
 main.innerHTML=`<div class="hud"><div class="row"><div class="identity"><b>${s.name}</b><small>${age(s.age)} · ${paths[s.path].name}</small></div><button class="wallet" data-do="budget"><small>Баланс ›</small><span class="gold">${money(s.cash)}</span></button><div><small>Cred</small>${s.cred}</div>${blocks(s.ap,actionsPerTurn(s))}</div>
 <div class="row vitals"><span>Humanity ${metrics(s).human} / ${metrics(s).max}</span><span>HP ${s.hp} · Стресс ${s.stress}</span></div><div class="meter" style="width:${100*metrics(s).human/metrics(s).max}%"></div></div>
 ${tab in sections&&tab!=='log'?cityView(s,tab):tab==='cyber'?cyber(s):tab==='gigs'?board():tab==='life'?life():tab==='char'?'<div class="columns"><section>'+stats()+specialPanel(s)+character(s)+list('Параметры',[['Вместимость хрома','Занято '+metrics(s).used+' / '+metrics(s).limit],['Человечность','Осталось '+metrics(s).human+' / '+metrics(s).max]])+'</section><section>'+bio()+btn('replay','Повторить сканирование','replay')+origin()+'</section></div>':'<article><h2>Журнал жизни</h2>'+s.log.map(entry).join('')+'</article>'}
 ${navigation()}`
}
async function commit(next,replace=false,scan=false,quiet=false){
 if(busy)return
 busy=true;status.textContent='Запись…'
 try{
  await write(next,replace)
  if(replace&&s)backup=s
  const top=!s?.active||replace
  const before=s
  s=next;broken=false;
  if(before&&!replace&&!running&&next.log[0]!==before.log[0]){
   const event=next.log[0]
   vibrate(next.end?'loss':event?.level?'upgrade':event?.id==='gig'&&!event.won?'loss':event?.id)
  }
  clearTimeout(timer)
  $('#notice').textContent=''
  if(top){resetArmory();resetCyber();$('#levels').replaceChildren();zone=-1;kind=-1;tier=0;available=false;gigTag=''}
  if(s.chrome.crisis||['override','disconnect'].includes(s.log[0]?.id))tab='life'
  let receipt=false
  if(!quiet&&!top&&s.active&&!s.end&&!s.chrome.crisis){
   const e=s.log[0]
   receipt=!!(e.gig||e.item||before.run.battle&&!s.run.battle||s.run.msg&&!s.run.battle&&e.id==='extra')
   if(!receipt){
   for(const value of advances(before,s)){
    const el=document.createElement('div');el.textContent=value;$('#levels').append(el);setTimeout(()=>el.remove(),3800)
   }
   if(e.level)levelNotice(e)
   $('#notice').textContent=s.run.msg||title(e)+' · '+(effect(e,e.id)||age(e.age))
   timer=setTimeout(()=>$('#notice').textContent='',s.run.msg?4000:2200)
   }
  }
  if(!receipt&&!top&&!running&&!s.end){
   for(const text of traitChanges(before,s)){
    const el=document.createElement('div');el.textContent=text;$('#levels').append(el);setTimeout(()=>el.remove(),4800)
   }
  }
  const expanded=top?[]:[...main.querySelectorAll('details[open][data-panel]')].map(el=>el.dataset.panel)
  modal.close();if(running&&!blocked(s))return true
  if(top)tab='life'
  else if(blocked(before)&&!blocked(s)&&current(s))tab='auto'
  render(top,scan)
  if(receipt)showResult(before,s.log[0])
  for(const el of main.querySelectorAll('details[data-panel]'))if(expanded.includes(el.dataset.panel))el.open=true
  return true
 }catch(e){
  console.error(e);status.textContent='Ошибка'
  popup('Ход не записан',e.message==='conflict'?'В другой вкладке есть изменения. Обнови страницу.':'Проверь свободное место и разрешения браузера. Прежние данные сохранены.')
 }finally{busy=false}
}
function pointInfo(){
 if(!point)return '<small>Ручная точка ещё не создана.</small>'
 try{
  const v=decode(point)
  return '<p>'+v.name+' · '+age(v.age)+' · '+money(v.cash)+'</p><small>'+paths[v.path].name+' · '+v.ap+' AP · '+v.cred+' Cred</small>'
 }catch{return '<small>Точка повреждена. Создай новую.</small>'}
}
async function pin(){
 if(!s?.active||s.end||busy)return
 busy=true
 try{point=await checkpoint(point);settings(true)}
 catch{popup('Точка не записана','Обнови страницу и проверь свободное место. Прогресс не изменён.')}
 finally{busy=false}
}
function settings(saved=false){
 let valid=false
 try{if(point)valid=!!decode(point)}catch{}
 popup('Настройки',`<div class="settingsBody">
 <div class="row"><strong>Night City Incremental</strong><small>v1.8.0</small></div>
 ${feedbackPanel()}
 <section class="pinSlot"><h3>Ручная точка</h3>${saved?'<small role="status" class="green">Точка сохранена</small>':''}
 ${pointInfo()}
 <div class="saveGrid">${s?.active&&!s.end?btn('pin',point?'Обновить точку':'Создать точку','prepare'):''}${valid?btn('restorePoint','Загрузить'):''}</div></section>
 <h3>Перенос прогресса</h3><p>Автосохранение и ручная точка хранятся в этом браузере. Перед очисткой данных экспортируй текущую жизнь.</p>
 <div class="saveGrid">${s?btn('export','Экспорт JSON'):''}${denied?'':btn('import','Импорт JSON')}${original?btn('raw','До обновления'):''}${backup?btn('backup','Резервная копия'):''}</div>
 <details><summary>Справочник</summary><p>AP — очки действий. Один ход длится полгода. В конце хода свободные очки идут в резерв или на отдых.</p><p>XP — опыт атрибута. С 18 лет отстающие атрибуты получают до 25% дополнительного опыта за тренировку. При стрессе от 80 падают шансы на гиге.</p><p>TECH увеличивает вместимость хрома. Переносимость снижает нагрузку на Humanity, совместимость повышает шанс установки.</p><p>LP — очки наследия. Повторное завершение той же жизни не приносит новых LP.</p></details>
 <details><summary>Авторы и лицензии</summary><p>Заголовки · Circuit, создан для игры. Основной шрифт · Manrope · <a href="./OFL.txt" target="_blank" rel="noopener">SIL Open Font License</a>.</p></details>
 ${s?btn('new','Новая жизнь'):''}</div>`)
}
function confirmLoad(v){
 pending=v
 popup('Восстановить жизнь?',`<p>${v.name} · ${paths[v.path].name} · ${age(v.age)} · ${money(v.cash)}</p><p>Архив Legacy объединится без повторных выплат. Текущий персонаж будет заменён. Его копия останется в настройках.</p>${btn('load','Восстановить','primary')}`)
}
document.onclick=e=>{
 const key=e.target.closest('[data-do]')?.dataset.do
 if(!e.target.isConnected)return
 if(key==='halt'){stop=true;return}
 if(!key||busy)return
 if(running)return
 if(key.startsWith('arm:'))return armoryClick(key,s,{popup,render})
 if(key.startsWith('rt:'))return routineClick(key)
 if(key.startsWith('track:')){
  tab='arena';modal.close();render()
  const target=document.getElementById('boss-'+key.slice(6))?.closest('article')
  target?.classList.add('tracked');target?.scrollIntoView({block:'center'});return
 }
 if(key.startsWith('page:')||key.startsWith('branch:')){
  if(key.startsWith('track:')){
  tab='arena';modal.close();render()
  const target=document.getElementById('boss-'+key.slice(6))?.closest('article')
  target?.classList.add('tracked');target?.scrollIntoView({block:'center'});return
 }
 if(key.startsWith('page:'))tab=key.slice(5);else branch=Number(key.slice(7))
  modal.close();return render()
 }
 if(key.startsWith('confirm:'))return popup('Подтверждение',confirmation(s,key.slice(8)))
 if(key.startsWith('perk:')||key==='yes:reset'||key.startsWith('yes:route:')){
  const id=key.slice(key.indexOf(':')+1)
  return commit(dispatch(s,{type:'upgrade',id}),false,false,true)
 }
 if(key.startsWith('x:')||key.startsWith('yes:')){
  const id=key.slice(key.indexOf(':')+1)
  if(key.startsWith('x:goal:')&&s.run.active&&id!=='goal:keep')return popup('Смена амбиции',confirmation(s,id))
  return commit(dispatch(s,id==='retire'?{type:'retire'}:{type:'extra',id}))
 }
 if(key.startsWith('cx:'))return cyberClick(key,s,{popup,render,commit,dispatch,modal})
 if(key.startsWith('pick-')){
  path=key.slice(5);$('form button').textContent='Начать как '+paths[path].name;document.querySelectorAll('.path').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do===key));return
 }
 if(key==='disconnect')return commit(dispatch(s,{type:'disconnect'}))
 if(key==='override')return popup('Точка невозврата','<p>Даже снятие всего хрома больше не вернёт контроль. '+overloadText(s)+' Это решение необратимо в этой жизни.</p>'+btn('lock','Подтвердить обход','red')+btn('close','Назад'))
 if(key==='lock')return commit(dispatch(s,{type:'override'}))
 if(key==='settings')return settings()
 if(key==='pin'&&s?.active&&!s.end){
  if(point)return popup('Заменить ручную точку?',pointInfo()+btn('pinYes','Заменить','primary')+btn('settings','Отмена'))
  return pin()
 }
 if(key==='pinYes')return pin()
 if(key==='restorePoint'&&point)return confirmLoad(decode(point))
 if(key==='new')return popup('Начать заново?',`<p>Legacy сохраняется. За прерванную жизнь LP не начисляются. При создании нового персонажа текущая жизнь перейдёт в резервную копию и заменит предыдущий резерв. Экспортируй важные сохранения заранее.</p>${btn('choose','Выбрать путь','primary')}`)
 if(key==='choose'){modal.close();scrollTo(0,0);return choose()}
 if(key==='replay')return render(true,true)
 if(key==='cancel')return render()
 if(key==='close')return modal.close()
 if(key==='import')return file.click()
 if(key==='backup')return confirmLoad(backup)
 if(key==='load')return commit(merge(s,pending),true)
 if(key==='export'||key==='raw'){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([key==='raw'?original:encode(s,1)],{type:'application/json'}));a.download='Night-City-'+(key==='raw'?'original-':'')+(s?.age||0)+'-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
 }
 if(key.startsWith('mate:'))return commit(dispatch(s,{type:'mate',index:Number(key.slice(5))}),false,false,true)
 if(key==='decks'){showDecks();tab='cyber';modal.close();return render()}
 if(key==='more')return popup('Разделы',menu(sections)+exitChoices(s))
 if(key.startsWith('filterZone:')){zone=Number(key.split(':')[1]);return render(false)}
 if(key.startsWith('zone:')){zone=Number(key.slice(5));kind=-1;tier=0;available=false;gigTag='';modal.close();tab='gigs';return render()}
 if(key==='districtGigs'){
  zone=-1
  kind=s.city.place%4;tier=0;available=false;gigTag='';tab='gigs'
  modal.close();return render()
 }
 if(key.startsWith('deal:'))return cityDialog(s,key.slice(5),popup,btn)
 if(key.startsWith('do:'))return commit(dispatch(s,{type:'city',id:key.slice(3)}))
 if(['life','char','cyber','gigs',...Object.keys(sections)].includes(key)){const moved=tab!==key;modal.close();tab=key;render();if(moved)main.firstElementChild?.classList.add('tabIn');return}
 if(key.startsWith('tag:')){gigTag=key.slice(4);return render(false)}
 if(key.startsWith('kind')){kind=Number(key.slice(4))-1;return render(false)}
 if(key.startsWith('tier')){tier=Number(key.slice(4));return render(false)}
 if(key==='available'){available=!available;return render(false)}
 if(key.startsWith('open-'))return brief(key.slice(5))
 if(key.startsWith('prep-'))return brief(key.slice(5),true)
 if(key==='clinic')return popup('Лечение','<p>Восстановить '+heal(s,100)+' HP за 1 AP и '+money(clinicFee(s))+'?</p>'+btn('treat','Оплатить','primary'))
 if(key==='treat')return commit(dispatch(s,{type:'clinic'}))
 if(key.startsWith('riskprep-'))return commit(dispatch(s,{type:'gig',id:key.slice(9),prep:true}))
 if(key.startsWith('risk-'))return commit(dispatch(s,{type:'gig',id:key.slice(5)}))
 if(key.startsWith('ready-'))return runJob(key.slice(6),true)
 if(key.startsWith('run-'))return runJob(key.slice(4),false)
 if(key==='budget')return popup('Бюджет',wallet())
 if(key==='turn'&&(s.ap||budget(s).due))return popup('Завершить ход?',`${forecast(budget(s))}<p>${s.ap?'На отдых уйдёт '+(s.ap-banking(s))+' AP. ':''}${banking(s)?banking(s)+' AP уйдёт в резерв. ':''}Стресс после хода — ${budget(s).stress} из 100.</p>${btn('advance','+6 месяцев','primary')}`)
 if(key==='start'||key==='turn'||key==='advance')return commit(dispatch(s,{type:key==='start'?'start':'turn'}))
 if(key.startsWith('act-'))return commit(dispatch(s,{type:'act',id:key.slice(4)}))
}
file.onchange=async()=>{
 const f=file.files[0];file.value=''
 if(!f)return
 try{if(f.size>8000000)throw Error();confirmLoad(decode(await f.text()))}
 catch{popup('Файл отклонён','Файл повреждён, слишком велик или создан в другой версии. Прогресс не изменён.')}
}
try{const data=await openStore();point=data.point;original=originalSave();s=data.state;broken=data.broken;backup=broken?data.recent||data.backup:data.backup}catch{denied=true}
render()
let draft
function routineClick(key){
 const [,op,arg]=key.split(':'),i=Number(arg),a=slots(s)[i]
 if(blocked(s))return
 if(op==='start'||op==='resume')return batch(op==='start'?i:null)
 if(op==='cancel')return commit(cancel(s),false,false,true)
 if(op==='less'||op==='more')return commit(editSlot(s,i,a.list,a.turns+(op==='more'?1:-1)),false,false,true)
 if(op==='edit')draft={i,list:[...a.list],turns:a.turns}
 else if(op==='add'&&draft.list.length<8)draft.list.push(arg)
 else if(op==='clear')draft.list=[]
 else if(op==='undo')draft.list.pop()
 else if(op==='save')return commit(editSlot(s,draft.i,draft.list,draft.turns),false,false,true)
 const offset=op==='edit'?0:modal.querySelector('.rtList')?.scrollTop||0
 popup('Рутина 0'+(draft.i+1),editor(draft.list))
 modal.querySelector('.rtList').scrollTop=offset
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stop=true})
async function batch(i){
 if(running||busy||blocked(s))return
 running=true;stop=false
 try{
  if(i!==null&&!await commit(start(s,i),false,false,true))return
  if(!current(s))return
  const begin=s.age
  let reason=''
  while(current(s)){
   if(stop||document.hidden){reason='halt';break}
   const c=current(s),a=slots(s)[c.slot]
   main.innerHTML='<article class="rtRunning"><h2>Рутина 0'+(c.slot+1)+'</h2><p>'+age(s.age)+' · '+s.ap+' AP · '+(c.until-s.age)+' ход. осталось</p><h3>'+(s.ap?t[a.list[c.i]]:'Переход · +6 мес.')+'</h3>'+btn('halt','Пауза','primary')+'</article>'
   scrollTo(0,0)
   await new Promise(r=>setTimeout(r,220))
   if(stop||document.hidden){reason='halt';break}
   const result=step(s)
   reason=result.reason
   if(result.next&&!await commit(result.next,false,false,true))return
   if(reason)break
  }
  render()
  if(blocked(s))return
  const c=current(s),e=s.log[0]
  const why={personality:'Черта «Сломленный» снята. Отдых снова снимает стресс в полном объёме.',halt:'Остановлено вручную или при сворачивании.',injury:'Проверь состояние здоровья.',level:'↑ '+t.stats[e.i??actions[e.id]?.[0]]+' · уровень '+e.level,human:'Humanity · '+psyche(s).name,risk:'Проверка риска · старение '+ageRisk(s)+'% · приступ '+psyche(s).risk+'%. Подтверди только одно полугодие.',funds:'Проверь бюджет перед следующим ходом.',age:'Занятие пока недоступно по возрасту.',empty:'Занятие больше не даёт эффекта.',done:'Все ходы завершены.'}
  popup(c?'Рутина на паузе':'Рутина завершена','<p>'+(why[reason]||'')+'</p><p>Прошло полугодий · '+(s.age-begin)+' · осталось AP · '+s.ap+'</p>'+
    (c?'<p>Дальше · '+(s.ap?t[slots(s)[c.slot].list[c.i]]:'+6 мес.')+'</p>'+(reason==='risk'?btn('turn','Проверить и завершить один ход','primary'):reason==='level'||reason==='human'||reason==='personality'||reason==='halt'?btn('rt:resume','Продолжить','primary'):''):'')+btn('close','Закрыть'))
  if(reason==='story')modal.querySelector('p').textContent=s.run.msg
 }finally{running=false}
}
// Reports use actual state changes, including caps, discounts and bonuses.
import {bosses,equipment} from './catalog.js'
function traitChanges(old,next){
 return earnedTraits.flatMap((v,i)=>trait(next,i)===trait(old,i)?[]:[trait(next,i)?'Новая черта · '+v:'Восстановление · '+v.split(' · ')[0]+' больше не действует'])
}
function showResult(old,e){
 const fight=old.run.battle, gig=e.gig, chrome=e.item
 const win=fight&&s.run.wins.length>old.run.wins.length
 const category=gig?'GIG':chrome?'CYBERWARE':fight?'BOSS':'EVENT'
 const heading=gig?stories[gig][0]:chrome?gear[chrome].name:fight?bosses[fight.i].name:'Событие'
 const outcome=gig?outcomes[e.outcome]:chrome?e.failed?'Сбой установки':({buy:'На складе',install:'Установлен',remove:'Снят'})[e.id]:fight?win?'Победа':s.run.msg.includes('Уход')?'Отступление':'Поражение':'Итоги'
 const tone=gig?e.outcome===2?'gold':e.outcome>2?'red':'green':e.failed||fight&&!win?'red':chrome||win?'green':'gold'
 const a=metrics(old),b=metrics(s)
 const rows=[]
 const add=(label,value,color='')=>rows.push('<div><span>'+label+'</span><b class="'+color+'">'+value+'</b></div>')
 const change=(label,n,invert=false)=>{if(n)add(label,signed(n),(invert?n<0:n>0)?'green':invert?'gold':'red')}
 let note=s.run.msg
 if(gig){
  note=['Заказ выполнен идеально. Получена повышенная выплата.','Заказ выполнен.','Заказ выполнен частично.','Заказ сорвался.','Заказ сорвался. Ты выжил.'][e.outcome]
  if(e.extraPay)note+=' Бонус уже в выплате · +'+money(e.extraPay)
  if(e.mate)note+=' '+e.mate
  if(s.run.msg)note+=' '+s.run.msg
 }
 if(chrome){
  const removed=old.chrome.on.find(id=>!s.chrome.on.includes(id))
  note=e.failed?'Имплант остался на складе. Повторная попытка стоит 1 AP.':e.id==='buy'?'Покупка в разделе CYBER → Склад. Установка стоит 1 AP.':e.id==='remove'?'Имплант вернулся на склад.':removed?gear[removed].name+' возвращён на склад.':'Имплант подключён. Его эффекты уже действуют.'
 }
 if(gig||s.cash!==old.cash)add('Баланс',delta(s.cash-old.cash),s.cash>old.cash?'green':s.cash<old.cash?'gold':'')
 if(e.xp)add('Опыт · '+attributes[e.i??gigs[gig]?.i],'+'+e.xp+' XP','cyan')
 s.stats.forEach((v,i)=>{if(v>old.stats[i])add('↑ '+t.stats[i],old.stats[i]+' → '+v,'green')})
 for(const t of advances(old,s))add('Специализация',t,'green')
 change('Street Cred',s.cred-old.cred)
 change('Розыск',s.city.heat-old.city.heat,true)
 change('Здоровье',s.hp-old.hp)
 change('Стресс',s.stress-old.stress,true)
 if(chrome&&e.id!=='buy'){
  add('Humanity',a.human+' → '+b.human+' / '+b.max)
  add('Вместимость',b.used+' / '+b.limit)
 }else change('Humanity',b.human-a.human)
 if(e.saved)add('Спасение',typeof e.saved==='string'?e.saved:'Second Heart','green')
 for(const text of traitChanges(old,s))add('Характер',text,'gold')
 if(e.scar)add('Травма','Постоянная','gold')
 if(old.ap!==s.ap)add('AP',old.ap+' → '+s.ap)
 const chance=gig?'Полный успех · '+offer(old,gig,!!e.prepared).chance+'%':chrome&&e.id==='install'?'Успех установки · '+plan(old,chrome).chance+'%':''
 const item=equipment.find(([id])=>!old.run.items.includes(id)&&s.run.items.includes(id))
 const link=blocked(s)?'':item?btn('page:gear','Арсенал · '+item[1]):chrome&&e.id==='buy'?btn('cx:item:'+chrome,'К установке'):''
 modal.className='report '+tone
 modal.setAttribute('aria-labelledby','report-name')
 modal.innerHTML='<section class="sheet"><small>'+category+'</small><h2 id="report-name">'+heading+'</h2><h3>'+outcome+'</h3><small>'+chance+'</small><div class="receipt"><p></p>'+rows.join('')+'</div></section><footer>'+link+btn('close','Продолжить','primary')+'</footer>'
 modal.querySelector('p').textContent=note
 emphasize(modal)
 modal.showModal()
 modal.querySelector('.primary').focus({preventScroll:true})
}
