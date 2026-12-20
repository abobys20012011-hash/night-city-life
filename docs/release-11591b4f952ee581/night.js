import {trial,trials,trait,earnedTraits,pairs,handles,estates,world,special,property,invested} from './perks2.js'
import {lot,taskForce,raids,canRaid,buyReason,nemesis,cyber} from './district.js'
import {names} from './city.js'
const money=n=>n.toLocaleString('ru-RU')+' €$'
const button=(key,title,reason='')=>'<button class="option" data-do="x:p2:'+key+'" '+(reason?'disabled':'')+'>'+title+(reason?'<small>'+reason+'</small>':'')+'</button>'
const fold=(tag,title,body)=>'<details class="night" data-panel="'+tag+'"><summary>'+title+'</summary>'+body+'</details>'
export function challenge(s){
 if(!s||s.legacy.archive.length<2)return ''
 return '<article><label>Испытание на одну жизнь<select id="trial">'+trials.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label><small>+20 LP при завершении жизни с 40 лет и 20 победами в гигах или 25 сменами в одной профессии. Выбери одно испытание или оставь обычные правила.</small></article>'
}
export function character(s){
 const n=s.run.counters
 return '<article><h3>'+ (handles(s).join(' · ')||'Личный путь')+'</h3><p>'+trials[trial(s)]+'</p>'+
 earnedTraits.map((v,i)=>trait(s,i)?'<p class="gold">'+v+'</p>':'').join('')+
 pairs(s).map(p=>'<p class="green">Синергия · '+p[2]+'</p>').join('')+
 (n.nem?'<p>Nemesis · '+nemesis(s)+' · '+(n.nem>4?'охота окончена':cyber[n.nem-1])+' · побед '+(n.beaten||0)+'</p><small>'+cyber.map((v,i)=>{const key='duel'+(i+1);return ['Win','Left','Lost'].map((k,j)=>s.run.flags.includes(key+k)?v+' · '+['победа','уход','поражение'][j]:'').join('')}).filter(Boolean).join('<br>')+'</small>':'')+
 '<small>Выжил после броска смерти · '+(n.survived||0)+' · Боевые победы '+(n.kind0||0)+' · Сеть '+(n.kind2||0)+'</small>'+fold('criteria','Как меняются черты','<p>Ветеран и Призрак сети · 50 полных побед своего типа. Хромозависимый · 8 разных установленных имплантов. Бесстрашный · 3 пережитых броска смерти. Любимец судьбы · выжить при риске от 80%.</p><p>Параноик · пережить предательство бойца. Хладнокровный · 3 предательства или подставы. Сломленный · потерять двоих близких. Черты остаются до конца жизни.</p>')+'</article>'
}
export function jobs2(s){
 const l=lot(s)
 return fold('raids','Операции · 3 AP', '<p>Два срыва завершают попытку. Каждый срыв стоит 12 HP и 10 HEAT. За успех +8 Cred, Arasaka −10 и шанс получить Neural Shield.</p>'+raids.map(([name,cred,pay,steps],i)=>i===3&&!property(s,1)?'':button('raid:'+i,name+' · '+steps.length+' этапа · '+money(pay),canRaid(s,i))).join(''))+
 fold('lot','Аукцион · '+l.name,'<p>Одна закрытая ставка. Новый лот через полгода. Списание только при победе.</p>'+(l.reason?'<small>'+l.reason+'</small>':l.bids.map((v,i)=>button('bid:'+i,money(v)+' · '+[22,55,89][i]+'%',s.cash<v?'Мало денег':'')).join('')))
}
export function buildings(s){
 return fold('buildings','Объекты и развитие','<p>В капитале · '+money(invested(s))+'</p>'+estates.map(([title,cost,hint],i)=>'<p>'+hint+'</p>'+(property(s,i)?'<p class="green">✓ '+title+'</p>':button('buy:'+i,title+' · '+money(cost),buyReason(s,i)))).join(''))
}
export function crew(s){
 const g=taskForce(s)
 return fold('squad','Групповой контракт · 1 AP','<p>'+g.list.map(p=>names[p.i]).join(' · ')+'</p><p>Больше разных ролей — выше шанс. Все участники заняты до следующего хода. Их доля 30%. При провале один получит травму на два хода.</p>'+button('squad:0','Отправить · '+g.chance+'% · тебе '+money(g.pay),g.reason))
}
export function alertCity(s){
 const k=world(s)
 return k<0?'':'<article><h3>'+special[k]+'</h3><p>'+['Сеть −8 п.п.','Скрытность +6 п.п.','Выплаты гигов +15%'][k]+' · осталось ходов '+(s.run.counters.worldEnd-s.age)+'</p></article>'
}
