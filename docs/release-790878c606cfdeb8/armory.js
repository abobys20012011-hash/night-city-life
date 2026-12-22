import {budget} from './engine.js'
import {equipment,bosses} from './catalog.js'
import {eq,profile,techniques} from './combat.js'
import {slotFor,fitted,resale} from './campaign.js'
const slots={primary:'Основное',secondary:'Запасное',head:'Голова',face:'Лицо',armor:'Торс',legs:'Ноги',feet:'Обувь',gadget:'Гаджет',accessory:'Аксессуар'}
const types={weapon:'Оружие',...slots}
const guns={melee:'Ближний бой · BODY',standard:'Стрелковое · BODY / REF',precision:'Точное · REF'}
const grades={Common:['Обычное','#bac6cd'],Uncommon:['Необычное','#69db9e'],Rare:['Редкое','#65c6ff'],Epic:['Эпическое','#d398ff'],Legendary:['Легендарное','#ffb04e'],Iconic:['Культовое','#ffdf6e']}
const stats={power:'Сила оружия',a:'Базовая атака',hp:'HP',armor:'Броня',res:'Цифр. защита',st:'Запас сил',ram:'RAM',acc:'Точность',crit:'Крит',physical:'Физ. урон',stealth:'Скрытность',talk:'Переговоры',net:'Сеть'}
const unit=k=>['acc','crit','stealth','talk','net'].includes(k)?' п.п.':k==='physical'?'%':''
const cash=n=>Number(n).toLocaleString('ru-RU')+' €$'
const art={
 standard:'M6 17H22L26 12H56V17H76V20H56L51 27H43L46 37H38L34 27H27L22 38H15L18 25L6 30ZM29 12V8H43V12M46 17H53M26 21H34',
 precision:'M4 20H19L25 16H57V20H76V23H54L44 27H39L42 34H35L32 27H25L19 34H13L16 26L4 29ZM27 10H45V15H27ZM51 24L61 36M51 24L47 36',
 melee:'M9 35L24 27L27 31L12 39ZM21 23L31 36M26 27L62 7L75 5L65 14L30 31Z',
 head:'M18 29V21L25 11L35 6H49L58 14L62 28H50L46 38H34L29 32H20ZM21 23H60M29 24L34 30H45L49 24M34 7L32 17H46L44 7',
 face:'M10 15L22 11H58L70 15L65 30L48 33L40 25L32 33L15 30ZM17 18H36L28 26H20ZM63 18H44L52 26H60Z',
 armor:'M32 5L20 9L11 29L20 33L25 21V40H55V21L60 33L69 29L60 9L48 5L40 12ZM40 12V39M28 17L36 20M52 17L44 20M29 31H35M45 31H51',
 legs:'M27 5H53L57 39H44L40 19L36 39H23ZM27 11H53M26 19H34V25H26M54 19H46V25H54',
 feet:'M18 10H36L41 21L52 26L63 28L67 36H15ZM16 31H65M33 16L40 14M36 21L43 19M40 26L47 23',
 gadget:'M20 6H57L62 12V32L56 38H20L16 32V11ZM24 12H54V28H24ZM27 21H34L38 16L42 24L47 20H52M44 33H54',
 accessory:'M40 4L58 14V30L40 40L22 30V14ZM40 11L51 17V27L40 33L29 27V17ZM40 17V27M35 22H45'
}
function icon(row){
 const type=row[2].split('/').pop()
 return '<svg class="armIcon" viewBox="0 0 80 44" aria-hidden="true"><path d="'+art[type]+'"/></svg>'
}
const btn=(key,text,cl='',off=false)=>'<button class="'+cl+'" data-do="'+key+'" '+(off?'disabled':'')+'>'+text+'</button>'
let mode,category,cheap
export function resetArmory(){mode='shop';category='all';cheap=false}
resetArmory()
const desc=row=>Object.entries(row[6]).map(([k,v])=>stats[k]+' '+(v>0?'+':'')+v+unit(k)).join(' · ')||'Лечение · 20% HP'
const kind=row=>guns[row[2].split('/')[1]]||types[row[2]]
const tabs=(key,opts,selected)=>'<div class="filters">'+Object.entries(opts).map(([v,n])=>'<button data-do="arm:'+key+':'+v+'" aria-pressed="'+(v===selected)+'">'+n+'</button>').join('')+'</div>'
function tile(s,row){
 const [id,name,,grade,price]=row,[label,color]=grades[grade],wear=Object.values(s.run.slots).includes(id)
 const boss=bosses.find(b=>b.id===price)
 const status=wear?'Надето':s.run.items.includes(id)?'В наличии':boss?boss.name:price==='DISTRICT'?'8 историй районов':cash(price)
 return '<button class="armTile" style="--tone:'+color+'" data-do="arm:open:'+id+'"><small>'+label+' · '+kind(row)+'</small>'+icon(row)+'<strong>'+name+'</strong><span>'+desc(row)+'</span><b>'+status+'</b></button>'
}
export function arsenal(s){
 const r=s.run,x=profile(s)
 const list=equipment.filter(([id,,,,price])=>(category==='all'||category===slotFor(id))&&(mode==='shop'?+price&&!r.items.includes(id)&&(!cheap||+price<=s.cash):mode==='owned'?r.items.includes(id):!Number(price))).sort((a,b)=>a[4]-b[4])
 const summary=Object.entries(slots).map(([k,v])=>{
  const id=r.slots[k]
  return btn(id?'arm:open:'+id:'arm:slot:'+k,'<small>'+v+'</small><b>'+(eq[id]?.[1]||'+ Выбрать')+'</b>')
 }).join('')
 const meters=['a','armor','res','hp','st','ram'].map(k=>'<div><small>'+stats[k]+'</small><b>'+x[k]+'</b></div>').join('')
 const services=(!r.kit?btn('x:kit','Зарядить аптечку · 1 000 €$','option',s.cash<1000):'')+(r.phoenix<2?btn('x:charge','Заряд Phoenix · 150 000 €$','option',s.cash<150000):'')
 return '<article class="armRack"><div class="row"><h3>Снаряжение</h3><b class="gold">'+cash(s.cash)+'</b></div><div class="armMeters">'+meters+'</div><details data-panel="loadout" '+(mode==='owned'?'open':'')+'><summary>На персонаже · '+Object.keys(r.slots).length+' / 9</summary><div class="armSlots">'+summary+'</div></details></article>'+
 tabs('mode',{shop:'Магазин',owned:'Гардероб · '+r.items.length,boss:'Трофеи'},mode)+
 tabs('cat',{all:'Все',weapon:'Оружие',head:'Голова',face:'Лицо',armor:'Торс',legs:'Ноги',feet:'Обувь',gadget:'Гаджеты',accessory:'Аксессуары'},category)+
 '<div class="row"><small>'+list.length+' предм. · на эту жизнь</small>'+(mode==='shop'?tabs('price',{toggle:'По карману'},cheap?'toggle':''):'')+'</div>'+
 (mode==='shop'&&s.age<32?'<p class="gold">Продажа с 16 лет. Примерка доступна уже сейчас.</p>':'')+
 '<div class="armGrid">'+list.map(row=>tile(s,row)).join('')+'</div>'+
 (!list.length?'<p>Здесь пока пусто. Выбери другую категорию.</p>':'')+
 (services?'<article><h3>Обслуживание</h3>'+services+'</article>':'')
}
function inspect(s,id,slot){
 const row=eq[id],[,name,,grade,price,note]=row,r=s.run,own=r.items.includes(id),weapon=slotFor(id)==='weapon'
 const worn=Object.keys(r.slots).find(k=>r.slots[k]===id)
 slot=slot||(weapon?'primary':slotFor(id))
 const removing=r.slots[slot]===id,boss=bosses.findIndex(b=>b.id===price)
 const before=profile(s),after=profile({...s,run:{...r,slots:fitted(r.slots,id,slot)}})
 const reserve=slot==='secondary'&&!removing
 const active=reserve?profile({...s,run:{...r,slots:{...fitted(r.slots,id,slot),primary:id,secondary:r.slots.primary}}}):after
 const tech=techniques[row[2]]
 const changes=Object.keys(stats).filter(k=>k!=='power').map(k=>{
  const v=before[k]??before.kit[k]??0,w=active[k]??active.kit[k]??0
  return v===w?'':'<div class="row"><span>'+stats[k]+'</span><b class="'+(w>v?'green':'red')+'">'+v+' → '+w+unit(k)+'</b></div>'
 }).join('')
 const target=eq[r.slots[slot]]?.[1]||'Пусто'
 const cmd='arm:open:'+id+':'
 let actions=''
 if(own){
  actions=btn('x:equip:'+id+':'+slot,removing?'Снять':weapon?'Взять · '+slots[slot]:'Надеть','primary')
  if(!worn&&resale(id))actions+=btn('arm:sell:'+id,'Продать · '+cash(resale(id)))
 }else if(price==='DISTRICT')actions='Заверши все 8 историй районов в LIFE'
 else if(boss>=0)actions=btn('track:'+boss,'Победить · '+bosses[boss].name+' ›<small>'+bosses[boss].req+'</small>','option')
 else{
  const reason=s.age<32?'С 16 лет':s.cash<price?'Не хватает '+cash(price-s.cash):''
  actions='<p>Цена <b class="gold">'+cash(price)+'</b> · '+(reason||'Останется '+cash(s.cash-price)+' · после счетов '+cash(budget(s).after-price)+(budget(s).after<price?' · не хватит на счета':''))+'</p>'+btn('x:shop:'+id+':'+slot,weapon?'Купить · '+slots[slot]:'Купить и надеть','primary',!!reason)+btn('x:shop:'+id,'Купить в гардероб','',!!reason)
 }
 return '<div class="armTry" style="--tone:'+grades[grade][1]+'">'+icon(row)+'<b>'+grades[grade][0]+' · '+kind(row)+'</b><p>'+desc(row)+'</p>'+(note?'<p>'+note+'</p>':'')+
 (tech?'<p class="gold">'+tech.name+' · '+tech.st+' сил базово</p><small>'+tech.desc+' · урон ×'+tech.factor.toLocaleString('ru-RU')+' · точность '+(tech.aim>0?'+':'')+tech.aim+' п.п.</small>':'')+
 (weapon?'<div class="filters">'+['primary','secondary'].map(k=>btn(cmd+k,slots[k],slot===k?'chosen':'')).join('')+'</div>':'')+
 '<small>'+(removing?'После снятия':reserve?'После переключения · вместо '+(eq[r.slots.primary]?.[1]||'кулаков'):slots[slot]+' · '+target)+'</small><div class="armDelta">'+(changes||'Параметры не изменятся')+'</div>'+
 (slot==='secondary'?'<p>Смена занимает ход. В этот ход входящий урон снижен на 30%.</p>':'')+actions+'</div>'
}
export function armoryClick(key,s,{popup,render}){
 const [,act,v,k]=key.split(':')
 if(act==='open')return popup(eq[v][1],inspect(s,v,k))
 if(act==='sell')return popup('Продать предмет?', '<p>'+eq[v][1]+' · '+cash(resale(v))+'</p>'+btn('x:sell:'+v,'Подтвердить продажу','primary')+btn('arm:open:'+v,'Назад'))
 if(act==='mode'){mode=v;category='all';cheap=false}
 if(act==='cat')category=v
 if(act==='price')cheap=!cheap
 if(act==='slot'){category=['primary','secondary'].includes(v)?'weapon':v;mode=s.run.items.some(id=>slotFor(id)===category)?'owned':'shop';cheap=false}
 render(false)
 if(act==='slot')document.querySelector('.armGrid')?.scrollIntoView({block:'center'})
}
