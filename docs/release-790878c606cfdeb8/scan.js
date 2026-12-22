import {birthStats} from './legacy.js'
import {talent} from './catalog.js'
import {actionsPerTurn} from './engine.js'
import {paths,families,traits,attributes} from './content.js'
import {effective,maxAP} from './engine.js'
import {ru as t} from './ru.js'

// Only labels cycle. The saved character is already complete.
export function showScan(main,s,animate,{btn,blocks,money,traitCard}){
 const replay=s.active
 const base={...s,stats:birthStats(s.path,s.perks),chrome:{...s.chrome,on:[]}}
 const names=t[s.path].slice(2)
 const family=names[Object.keys(families).indexOf(s.family)]
 const panel=(label,value,tone='')=>`<article><small>${label}</small><div class="${tone}">${value}</div></article>`
 const values=(keys,nums)=>keys.map((k,i)=>`<span>${k} <b>${nums[i]}</b></span>`).join('')
 const rows=[
  [1550,'Происхождение',names,panel('Происхождение',family)],
  [1450,'Стартовый капитал',Object.values(families).map(v=>money(v[1])),panel('Стартовый капитал',money(families[s.family][1]+250*(s.perks.birth||0)),'gold')],
  ...s.talents.map((id,i)=>[[2850,1780,1300,1150,1000][i],'Талант 0'+(i+1)+' · Врождённый',talent.filter((v,k)=>v[2]!=='Hidden'&&(k<65||s.run.talentPool===2)).map(v=>v[0]),traitCard(id,i)]),
  [1290,'Генетика',s.genes.map((v,i)=>t.genes[i]+' '+v),panel('Генетика · из 100',values(t.genes,s.genes),'geneGrid')],
  [1300,'Атрибуты',attributes.map((a,i)=>a+' '+effective(base,i)),panel('Атрибуты',values(attributes,attributes.map((_,i)=>effective(base,i))),'attrGrid')]
 ]
 main.innerHTML=`<section class="biometry"><div class="step">Биометрия · ${paths[s.path].name} · ${s.name}</div>
 <div class="scan" aria-hidden="true"><svg viewBox="0 0 64 48"><path d="M16 6H12Q4 6 4 14V34Q4 42 12 42H16M48 6H52Q60 6 60 14V34Q60 42 52 42H48"/><rect x="19" y="13" width="26" height="22" rx="7"/></svg></div>
 <div class="readings" aria-live="polite"></div><div class="dock"></div></section>`
 const root=main.firstElementChild,out=root.querySelector('.readings'),dock=root.querySelector('.dock')
 let timeout,follow=true,index=0
 const controller=new AbortController()
 const stop=()=>{clearTimeout(timeout);controller.abort()}
 for(const event of ['touchmove','wheel','keydown'])window.addEventListener(event,()=>follow=false,{signal:controller.signal,passive:true})
 function track(behavior='smooth'){
  if(follow&&!document.querySelector('dialog[open]')){
   const delta=out.getBoundingClientRect().bottom-dock.getBoundingClientRect().top
   if(delta>0)scrollBy({top:delta+8,behavior})
  }
 }
 function settle(){
  out.insertAdjacentHTML('beforeend',rows[index++][3])
 }
 function finish(){
  stop()
  out.querySelector('.rolling')?.remove()
  while(index<rows.length)settle()
  out.insertAdjacentHTML('beforeend',`<article class="row summary"><h3>Итог</h3>8 лет · Ход 1 ${blocks(actionsPerTurn({...base,age:16}))}</article>`)
  root.classList.remove('running')
  dock.innerHTML=replay?btn('char','Вернуться к персонажу','primary'):btn('start','Начать жизнь','primary')
  if(animate)track('instant')
 }
 function roll(){
  if(index===rows.length)return finish()
  const [duration,label,options]=rows[index]
  out.insertAdjacentHTML('beforeend',panel(label,''))
  const card=out.lastElementChild
  card.className='rolling'
  card.setAttribute('aria-hidden','true')
  const start=performance.now()
  let frame=index*3
  function tick(){
   const progress=(performance.now()-start)/duration
   if(progress>=1){
    card.remove()
    settle()
    track()
    timeout=setTimeout(roll,165)
    return
   }
   card.lastElementChild.textContent=options[frame++%options.length]
   timeout=setTimeout(tick,64+185*progress**3)
  }
  tick()
  track()
 }
 if(animate&&!document.documentElement.classList.contains('still')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  root.classList.add('running')
  dock.innerHTML='<button class="skip">Пропустить сканирование</button>'
  dock.firstElementChild.onclick=finish
  roll()
 }else{follow=false;finish()}
 return stop
}
