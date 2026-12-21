import {invested} from './perks2.ts'
import {goals,actors,equipment} from './catalog.ts'
import {attr} from './combat.ts'
import {gear,metrics} from './chrome.ts'
import {prices,baseCost,rank,team,ledger} from './city.ts'
import {has,hasT,currentDeck,earned,unlock,flag,did,give,rand,clamp} from './rules.ts'
import {check} from './content.ts'

export const allowed=(s,k)=>{
 const r=s.run
 if(k==='CO05'&&s.genes[1]<80)return false
 if(k==='GE02'&&(r.old||did(s,'chrome'))||k==='NO04'&&(r.old||s.city.shifts[0]))return false
 return ({SK06:earned(s,'B10')||earned(s,'SK05'),CO03:earned(s,'CO01'),CO07:earned(s,'GE03'),NO07:earned(s,'NO05')})[k]??true
}
export function drawGoals(s){
 const r=s.run,p={nomad:'NO',street:'SK',corpo:'CO'}[s.path]
 const pool=Object.keys(goals).filter(k=>k.startsWith(p)&&allowed(s,k)&&k!==r.active)
 const ids=[]
 while(pool.length&&ids.length<3+(s.perks.vision||0))ids.push(pool.splice(Math.floor(rand(r)*pool.length),1)[0])
 r.choices=ids.concat(Object.keys(goals).filter(k=>k.startsWith('GE')&&allowed(s,k)&&k!==r.active))
}
export function choose(s,k){
 const r=s.run
 check(r.choice&&(k==='keep'||k==='skip'||r.choices.includes(k)))
 if(k!=='keep'){r.active=k==='skip'?'':k;r.milestone=[]}
 r.asked=r.choice;r.choice=0;r.choices=[]
}
export const sc=(s,i)=>s.run.story[i]?.bond||0
export function wealth(s){
 const c=s.city
 return s.cash+invested(s)+(prices[c.home]||0)+(c.car?4900:0)+c.biz.reduce((v,l,i)=>v+baseCost[i]*[0,1,2.1,4.75][l],0)
}
export function rarityCounts(s){
 const items=s.chrome.owned.map(k=>gear[k].grade).concat(s.run.items.map(k=>['Common','Uncommon','Rare','Epic','Legendary','Iconic'].indexOf(equipment.find(q=>q[0]===k)?.[3])))
 return [2,3,4,5,6].map(n=>items.filter(x=>x===n).length)
}
export const liveSteps={SK03:[0,1,2,3],SK07:[0,1,2,3],GE06:[0,1,2,3,4],NO04:[0,3,4,5],CO05:[2,4],GE08:[5]}
export function progress(s,k){
 const r=s.run,c=s.city,[B,R,T,I,C]=s.stats,n=r.counters,a=s.age/2,v=s.cash,u=s.cred,h=c.heat,m=metrics(s),hum=100*m.human/m.max
 const friends=c.contacts.filter(p=>!p.lost&&p.bond[1]>=75).length+Object.values(r.story).filter(p=>!p.dead&&p.bond>=75).length
 const love=c.spouse>=0||c.contacts.some(p=>!p.lost&&p.bond[0]>=75),rep=c.rep[0],clan=c.rep[15]
 const own=s.chrome.owned,on=s.chrome.on,at=g=>on.filter(id=>gear[id].grade>=g).length
 const capital=wealth(s)
 const firms=c.biz.filter(Boolean).length,counts=rarityCounts(s)
 const won=b=>r.wins.includes(b),f=id=>did(s,id),contract=s.totals.wins,chrome=counts[4]>0||f('forbidden'),os=on.some(id=>gear[id].z===2&&gear[id].grade>=4),crew=team(s).length>=2
 const goal={
 SK01:[u>=10,contract>=15,!!r.story[0],sc(s,0)>=50,f('cycleDone')],
 SK02:[C>=12,Object.values(r.story).filter(p=>p.visits>0).length>=10,crew,v>=5e5,f('concert')],
 SK03:[on.length>=5,os,m.used>=.9*m.limit,hum<25,f('episode')],
 SK04:[s.totals.earned>=1e4,c.home>=0,n.passive>0,capital>=1e6],
 SK05:[u>=25,contract>=40,r.wins.length>0,u>=65,r.legend],
 SK06:[u>=50,f('maxTac')||won('B10'),chrome,u>=90,won('B13')],
 SK07:[love,v>=25e4,!h,hum>60,s.end==='escape'],
 CO01:[I>=10&&C>=10,c.shifts[0]>0,rep>=50,rank(s,0)>=2,v>=2e6,rank(s,0)===3],
 CO02:[rep>=30,R>=12&&C>=10,n.corporate>=35,own.some(k=>['CY04','CY16'].includes(k)),f('exec')],
 CO03:[I>=18&&T>=18,f('lab'),v>=5e6,f('relicX'),f('life'),f('eternal')],
 CO04:[rank(s,0)>=2,rep>=70,f('data'),f('leak'),f('escapeHunt'),f('free')],
 CO05:[T>=16,s.genes[1]>=80,at(4)>=3,own.includes('CY52'),hum>50,f('trial')],
 CO06:[v>=1e5,firms>0,n.producers>=3,n.passive>=5e4,capital>=8e6],
 CO07:[I>=20,gear[currentDeck(s)]?.grade>=4,r.net>=3,f('ai'),chrome,f('control')],
 NO01:[C>=10&&T>=10,clan>=50,n.nomad>=25,v>=5e5,f('defend'),f('chief')],
 NO02:[u>=30,n.badlands>=40,crew,v>=2e6,won('B05'),f('unite')],
 NO03:[C>=12&&R>=10,n.smuggling>=35,f('market'),n.passive>=3e4,v>=3e6,f('shipment')],
 NO04:[!c.shifts[0]&&!r.old,u>=25,v>=3e5,friends>=5,a>=50,hum>70],
 NO05:[T>=20&&I>=15,f('shop'),at(3)>=5,v>=15e5,f('design'),f('test')],
 NO06:[u>=50,clan>=80,c.rep.slice(0,4).some(v=>v<=-75),n.anti>=15,f('escapeHunt'),won('B11')],
 NO07:[T>=18&&I>=18,n.research>=30,f('ruin'),f('oldNet'),f('ai'),f('expedition')],
 GE01:[s.stats.every(x=>x>=10),[0,1,2].every(i=>n['kind'+i]>=10),s.stats.every(x=>x>=15)],
 GE02:[!f('chrome')&&!r.old,s.stats.filter(x=>x>=12).length>=3,u>=30,v>=5e5,r.tiers[3]>0],
 GE03:[I>=15&&T>=12,n.kind2>=30,gear[currentDeck(s)]?.grade>=4,rank(s,5)===3,f('net6')],
 GE04:[a>=30,B>=12,a>=50,v>=2e5,a>=80],
 GE05:[n.survived>=3,n.longshot>=5,f('critical'),f('highRisk'),u>=50],
 GE06:[friends>=3,love,c.home>=0,v>=1e5,a>=40&&hum>80&&s.stress<20],
 GE07:[10,5,5,3,1].map((v,i)=>counts[i]>=v),
 GE08:[u>=40,c.rep.filter(x=>x<=-75).length>=3,f('wanted'),n.pursuit>=3,won('B10'),!h]
 }[k]
 return goal.map((x,i)=>!!x||r.milestone.includes(k+i))
}
const hidden={SK01:46,SK06:47,CO07:48,GE02:49}
export function updateGoal(s){
 const r=s.run,k=r.active
 if(!k||!allowed(s,k))return
 const list=progress(s,k)
 const live=liveSteps[k]||[]
 list.forEach((x,i)=>{if(x&&!live.includes(i)&&!r.milestone.includes(k+i))r.milestone.push(k+i)})
 if(!list.every(Boolean))return
 if(!did(s,'done'+k)){
  flag(s,'done'+k)
  r.msg+=' Амбиция выполнена · '+goals[k][0]+' · '+goals[k][2]+' LP в конце жизни.'
 }
 if(!s.end&&['GE02','NO04'].includes(k))return
 const reward=goals[k][3],rt=reward.match(/RT(\d+)/),end=reward.match(/END_\w+/)
 if(end)flag(s,end[0])
 if(rt||hidden[k])unlock(s,'T'+(hidden[k]||49+Number(rt[1])))
 if(k==='CO03')give(s,'CY54')
 if(k==='NO07')give(s,'CY51')
 if(s.end||!['SK05','CO01','GE03','NO05'].includes(k))unlock(s,k)
}
export const complete=s=>s.run.active&&allowed(s,s.run.active)&&did(s,'done'+s.run.active)?s.run.active:''
export function meet(s,i){
 const r=s.run,c=s.city,[B,R,T,I,C]=attr(s),u=s.cred,e=earned(s,'SK02')
 return [u>=15,I>=10,u>=10,B>=8&&u>=15,r.story[3],I>=12,T>=8,sc(s,0)>=40,u>=30,
 u>=25,u>=5,s.cash>=5000,r.story[10],u>=(e?30:40),T>=10,c.rep[15]>=25,c.rep[0]>=40,u>=(e?15:20),c.rep[0]>=80,rank(s,0)>=2,u>=45,I>=18,c.place===6&&c.rep[8]>=20,
 did(s,'relic'),r.net>=4,c.rep[0]>=70,rank(s,0)===3,u>=20,I>=12,u>=5,c.rep[4]>=25,C>=10,c.rep[3]>=50,c.rep[0]>=30,c.rep[3]>=25,u>=5,T>=8,T>=10,B>=10,I>=12,did(s,'snake'),C>=8,I>=18&&T>=15,did(s,'oldNet')][i]
}

// Contact missions are short, repeatable training contracts after trust 50.
const caseNames=[
 'Ночной эскорт','Тоннель в архив','Линия огня','Проверка новобранцев','Спарринг на крыше','Чужие ключи','Протез для курьера','Последний автобус','Залог под честное слово',
 'Чистая работа','Дело на двоих','Ровный пульс','Сеанс тишины','Закрытый аукцион','След в записи','Караван без маяка','Личный приказ','Двойная ставка','Белый пропуск','Подмена подписи','Без опознавательных знаков','Мёртвый канал','Ночной терминал',
 'Старый рифф','Обратный сигнал','Сопровождение колонны','Резервная копия',
 'Возвращение чемпиона','Перехват Snake Nation','Потерянная хроника','Проверка нервов','Семейный совет','Груз Kang Tao','Слепой сектор','Под охраной','Монтаж памяти','Аварийный декодер','Точная сборка','Два ствола','Теневой узел','Забытый маршрут','Приём без приглашения','Контур сознания','Второй голос']
const lessons=[1,3,0,0,0,3,2,1,4,1,4,2,4,4,3,1,1,4,4,4,1,3,0,4,3,0,3,0,3,3,2,4,1,1,0,4,2,2,0,3,1,4,3,2]
export function lesson(s,i){
 const j=lessons[i],p=s.run.story[i],level=s.stats[j]
 return {j,name:caseNames[i],cost:Math.round(320*level+24*level*level),ready:p&&!p.dead&&p.bond>=50&&p.at!==s.age&&s.age>=36&&s.ap>=2&&s.cash>=Math.round(320*level+24*level*level),
  difficulty:Math.min(level+(level<9?0:level<15?1:2),18),rep:({15:15,16:0,18:0,19:0,22:8,25:0,30:4,32:3,33:0,34:3,40:15})[i]}
}
