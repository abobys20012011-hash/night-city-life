import {trial,trials,challengeGoals,challengeMet,personality,pairs,handles,estates,world,special,property,invested} from './perks2.js'
import {barghestPass,lot,taskForce,raids,canRaid,buyReason,nemesis,cyber} from './district.js'
import {names} from './city.js'
const money=n=>n.toLocaleString('ru-RU')+' €$'
const button=(key,title,reason='')=>'<button class="option" data-do="x:p2:'+key+'" '+(reason?'disabled':'')+'>'+title+(reason?'<small>'+reason+'</small>':'')+'</button>'
const fold=(tag,title,body)=>'<details class="night" data-panel="'+tag+'"><summary>'+title+'</summary>'+body+'</details>'
export function challenge(s){
 if(!s||s.legacy.archive.length<2)return ''
 return '<article><label>Испытание на одну жизнь<select id="trial">'+trials.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label><small>+10 LP с 40 лет за 20 побед в гигах или 25 смен в одной профессии. Ещё +10 LP за условие испытания.</small><small>'+challengeGoals.slice(1).map((g,i)=>trials[i+1].split(' · ')[0]+' · '+g).join('<br>')+'</small></article>'
}
export function character(s){
 const n=s.run.counters
 return '<article><h3>'+ (handles(s).join(' · ')||'Личный путь')+'</h3><p>'+trials[trial(s)]+'</p>'+(trial(s)?'<small>Дополнительные 10 LP · '+challengeGoals[trial(s)]+(challengeMet(s)?' ✓':'')+'</small>':'')+
 pairs(s).map(p=>'<p class="green">Синергия · '+p[2]+'</p>').join('')+
 (n.nem?'<p>Nemesis · '+nemesis(s)+' · '+(n.nem>4?'охота окончена':cyber[n.nem-1])+' · побед '+(n.beaten||0)+'</p><small>'+cyber.map((v,i)=>{const key='duel'+(i+1);return ['Win','Left','Lost'].map((k,j)=>s.run.flags.includes(key+k)?v+' · '+['победа','уход','поражение'][j]:'').join('')}).filter(Boolean).join('<br>')+'</small>':'')+
 '</article>'+characterTraits(s)
}
export function jobs2(s){
 const l=lot(s)
 return fold('raids',barghestPass(s)?'Операции · 2 AP · льгота BARGHEST':'Операции · 3 AP', '<p>Два срыва завершают попытку. Каждый срыв стоит 12 HP и 10 HEAT. За успех +8 Cred, Arasaka −10 и шанс получить Neural Shield.</p>'+raids.map(([name,cred,pay,steps],i)=>i===3&&!property(s,1)?'':button('raid:'+i,name+' · '+steps.length+' этапа · '+money(pay),canRaid(s,i))).join(''))+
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

const when=h=>Math.floor(h/2)+' г.'+(h%2?' 6 мес.':'')
export function characterTraits(s){
 const all=personality(s),n=s.run.counters
 const active=all.filter(t=>t.active).sort((a,b)=>(b.at||0)-(a.at||0))
 const remaining=all.filter(t=>!t.active).sort((a,b)=>b.value/b.goal-a.value/a.goal)
 const row=t=>'<div class="trait-row"><b>'+t.name+'</b><span>'+(t.active?(t.at?when(t.at):'Получено'):t.value+' / '+t.goal)+'</span>'+
 '<p>'+t.effect+'</p><small>'+t.reason+'</small>'+
 (t.active?'':'<progress max="'+t.goal+'" value="'+t.value+'" aria-label="'+t.name+'"></progress>')+
 (t.wins&&!t.active?'<small>'+['Бой','Скрытность','Сеть','Переговоры'].map((k,i)=>k+' '+Math.min(10,t.wins[i])+'/10').join(' · ')+'</small>':'')+
 (t.i===7&&t.active?'<p class="gold">Восстановление · '+(n.restSteps||0)+'/3</p><small>Выбери «Отдых» в трёх разных полугодиях. Автоматический отдых не считается.'+(n.restedAt===s.age?' Этот ход уже засчитан.':'')+(!s.run.flags.includes('resolved3')?' Другой путь — успешно завершить Nothing Left.':'')+'</small>':'')+'</div>'
 return '<article class="personality"><h3>Характер · '+active.length+' / '+all.length+'</h3>'+
 '<small>Черты действуют в этой жизни. В зачёт идут идеальные и полные успехи.</small>'+
 active.map(row).join('')+(n.healedAt?'<p class="green">В '+when(n.healedAt)+' снята черта «Сломленный». Штраф за прежние потери снят.</p>':'')+
 (remaining.length?fold('criteria','Условия и прогресс · '+remaining.length,remaining.map(row).join('')):'')+'</article>'
}
