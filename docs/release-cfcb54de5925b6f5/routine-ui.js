import {slots,current} from './routines.js'
import {actions,attributes} from './content.js'
import {ru} from './ru.js'
const name=id=>ru[id]
const seq=list=>list.map(name).join(' → ')
const button=(key,label,cls='',off=false)=>'<button class="'+cls+'" data-do="rt:'+key+'" '+(off?'disabled':'')+'>'+label+'</button>'
export function routines(s){
 const c=current(s)
 return '<div class="routines"><div class="row"><h3>Рутины</h3><small>1–12 ходов</small></div>'+
 '<p>Занятия идут по кругу до конца AP. Один ход — полгода. При событии или повышении уровня игра ждёт тебя.</p>'+
 (s.run.auto&&!s.run.routines?'<p>Старый план перенесён в первый слот. Проверь порядок перед запуском.</p>':'')+
 slots(s).map(({list,turns},i)=>{
 const active=c?.slot===i
 return '<article class="routineCard '+(active?'paused':'')+'"><div class="row"><h3>Рутина 0'+(i+1)+'</h3>'+
 (active?'<small class="gold">Пауза · осталось '+(c.until-s.age)+'</small>':list.length?'<small>'+list.length+' / 8</small>':'<small>Пусто</small>')+'</div>'+
 (list.length?'<p>'+seq(list)+'</p>'+(active?'<p class="gold">Дальше · '+(s.ap?name(list[c.i]):'+6 мес. → '+name(list[c.i]))+'</p><div class="rtPair">'+button('resume','Продолжить','primary')+button('cancel','Завершить')+'</div>':
 '<div class="rtControls">'+button('less:'+i,'−','',turns===1)+'<b>'+turns+' '+(turns===1?'ход':turns<=4?'хода':'ходов')+'</b>'+button('more:'+i,'+','',turns===12)+button('edit:'+i,'Изменить')+'</div>'+button('start:'+i,c?'Другая рутина на паузе':'Запустить  »','primary',!!c)):button('edit:'+i,'Создать  +'))+'</article>'
 }).join('')+'</div>'
}
export function editor(list){
 return '<div class="rtDraft"><small>Очередь · '+list.length+' / 8</small><p>'+(seq(list)||'Нажимай на занятия в нужном порядке. Повторы разрешены.')+'</p></div>'+
 '<div class="rtPair">'+button('undo','Убрать шаг','',!list.length)+button('clear','Очистить','',!list.length)+'</div>'+
 '<div class="rtList">'+Object.entries(actions).map(([id,[i,x,d,m,a]])=>button('add:'+id,'<b>+ '+name(id)+'</b><small>1 AP · '+(i<0?'Восстановление':attributes[i])+(a>8?' · с '+a+' лет':'')+'</small>','',list.length===8)).join('')+'</div>'+
 button('save',list.length?'Сохранить':'Оставить пустой','primary')
}
