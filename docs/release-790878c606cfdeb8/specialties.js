import {practice,grade,pathsOfWork,chapters,thresholds,connected} from './specs.js'
import {briefCase} from './campaign.js'
import {attributes} from './content.js'
import {chanceTone} from './chance.js'
const icons=[
 'M4 4h16v9l-8 8-8-8z M8 8l4 4 4-4 M12 12v5',
 'M4 4h16v16H4z M8 8h8v8H8z M1 8h3m-3 8h3M20 8h3m-3 8h3M8 1v3m8-3v3M8 20v3m8-3v3',
 'M15 3l-4 4 1 4 4 1 5-5v6l-4 4-5-1-6 6-4-4 6-6-1-5 4-4z',
 'M3 20v-9a9 9 0 0118 0v9l-5-3-4 4-4-4z M7 10l3 2m7-2-3 2',
 'M3 5h18v12h-8l-5 4v-4H3z M7 9h10M7 13h6'
]
const colors=['#ff7779','#65e6f0','#ffd169','#bd9bff','#75e6ad']
export function specialPanel(s){
 return '<article class="builds"><h3>Специализации</h3><small>Можно совмещать все пять. Нажми на ветку, чтобы увидеть бонусы и задания. Прогресс действует до конца жизни.</small>'+
 pathsOfWork.map((p,i)=>{
  const lvl=grade(s,i),n=practice(s,i),done=chapters(s,i),c=briefCase(s,i)
  const bars=thresholds.map((v,j)=>{
   const lo=thresholds[j-1]||0,w=Math.max(0,Math.min(100,(n-lo)*100/(v-lo)))
   return '<i><b style="width:'+w+'%"></b></i>'
  }).join('')
  return `<details data-panel="spec${i}" class="night spec" style="--tint:${colors[i]}">
   <summary><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[i]}"/></svg><span><strong>${p.name}</strong><span class="bars">${bars}</span></span>
   <span class="specCount">${done===3?'Мастер':'Ранг '+lvl+'/3'}<small>${lvl===3?'Макс.':n+' / '+thresholds[lvl]}</small></span></summary>
   <small>${p.source}</small>
   ${p.perks.map((v,j)=>'<div class="specPerk '+(j<lvl?'earned':'')+'"><b>'+(j<lvl?'✓':thresholds[j])+'</b><span>'+v+'</span></div>').join('')}
   <p class="${done===3?'green':'gold'}">${done===3?'✓ ':'За три задания · '}${p.reward}${i===4&&done===3&&!connected(s)?' · Нет подходящего контакта':''}</p>
   ${done?'<small>Выполнено · '+p.cases.slice(0,done).map(v=>v[0]).join(' / ')+'</small>':''}
   ${c?`<div class="caseFile"><small>ЗАДАНИЕ 0${done+1} / 03 · ${c.cost} AP</small><strong>${c.name}</strong><p>${c.text}</p>
    <small>Успех · ${c.pay.toLocaleString('ru-RU')} €$ и опыт навыка до лимита. Провал · +${c.stress} стресса. Одна попытка в ветке за полугодие.</small>
    ${c.reason?'<p class="gold">'+c.reason+'</p>':''}
    ${c.options.map((o,j)=>`<button class="option" data-do="x:special:${i}:${done}:${j}" ${c.reason?'disabled':''}><span>${o.label}<small>${attributes[o.j]}</small></span><span class="${chanceTone(o.chance)}"><b class="pct">${o.chance}%</b></span></button>`).join('')}</div>`:''}
  </details>`
 }).join('')+'</article>'
}
export function advances(old,s){
 return pathsOfWork.flatMap((p,i)=>grade(s,i)>grade(old,i)?['↑ '+p.name+' · ранг '+grade(s,i)]:[])
}
