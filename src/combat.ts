import {grade,master,chapters} from './specs.ts'
import {bosses,equipmentById,loadout,quick} from './catalog.ts'
import {has,hasT,cy,clamp,roll,pain,hpFactor,healing,risk,deck,deckStats,netPower,corrupt,flag,inc,give,unlock,earned,did,set,stressCost} from './rules.ts'
import {effective,incident,ceiling} from './engine.ts'
import {metrics,gear} from './chrome.ts'
import {check} from './content.ts'

export const eq=equipmentById
export const equip=(s,id)=>Object.values(s.run.slots).includes(id)
export const attr=s=>s.stats.map((_,i)=>effective(s,i))
export const gate=(s,i)=>{
 const enough=s.cred>=bosses[i].cred
 const r=s.run,c=s.city,[B,R,T,I]=attr(s)
 return s.age>=36&&!!s.ap&&!r.wins.includes(bosses[i].id)&&!did(s,'deal'+i)&&[
 enough,enough,enough,enough&&(r.net||did(s,'data')),enough&&c.place===7,enough&&(c.place===0||c.rep[4]>=25),
 enough&&did(s,'tower'),enough&&c.place===6,enough&&did(s,'lab'),c.heat===100||did(s,'hunt'),
 enough&&did(s,'mil'),I>=18&&r.net>=4&&deck(s),enough||did(s,'raid'),
 r.net>=5&&deck(s)&&(has(s,10)||has(s,51)),r.net>=5&&s.legacy.archive.some(v=>v.winsB.some(k=>['B13','B14','B15'].includes(k)))
,enough&&c.place===0,enough&&c.place===1,enough&&c.place===5,enough&&c.place===2,enough&&c.place===6&&r.wins.includes("B19")
 ][i]
}
export function profile(s){
 const [B,R,T,I,C]=attr(s),kit=loadout(s),type=eq[s.run.slots.primary]?.[2],w=Number(s.run.slots.primary?.slice(2)||0)
 const p=kit.power||8,melee=p+4*B+R,std=p+2*B+2*R+(type==='weapon/standard'?Math.round(.75*R):0)
 const a=type==='weapon/precision'?p+B+4*R:!w||type==='weapon/melee'?melee:std
 const hp=Math.round((100+8*B)*hpFactor(s))+(kit.hp||0),armor=10*Number(grade(s,2)>=3)+2*T+(kit.armor||0),res=2*I+(kit.res||0)
 const ram=(kit.ram||0)+2*Number(grade(s,1)>=2)+Number(chapters(s,2)>=2)+Math.round((4+Math.floor(I/2)+deckStats(s)[0]+2*has(s,11)+4*has(s,12)+8*has(s,51)+4*hasT(s,59))*(hasT(s,30)?1.25:1))
 return {B,R,T,I,C,w,melee,std,a,n:10+4*I+2*T,hp,armor,res,ram,st:100+2*B+(kit.st||0),acc:3*Number(chapters(s,2)>0)+(kit.acc||0),crit:(kit.crit||0)+5*Number(hasT(s,64)),kit}
}
export function enter(s,i,final=false){
 check(gate(s,i)&&!s.run.battle)
 const x=profile(s),g=bosses[i],mirror=i===14
 const top=Math.round((mirror?Math.max(900,Math.round(2.1*x.hp)):g.hp)*(s.run.counters.trial===8?1.2:1))
 s.ap--
 s.run.battle={i,final,top,left:top,max:x.hp,hp:Math.max(1,Math.round(s.hp*x.hp/ceiling(s))),ram:x.ram,st:Math.round(x.st*(s.hp<=25?.65:s.hp<=55?.85:1)),
  stats:mirror?[x.R,x.I,x.armor,x.res]:g.stats,power:mirror?Math.max(72,Math.round(.78*Math.min(170,Math.max(x.a,deck(s)?x.n:0)))):g.power,round:1,cd:{},os:0,active:0,blind:false,jam:false,shield:false,fire:0,breach:0,bio:false,used:false,
  last:'',mute:0,deal:false,asked:false,history:[]}
}
// Name, cadence, power increase, response, consequence of an uncountered hit.
export const patterns=[
 ['Стальной хук',3,28,'block',0,0],
 ['Слепая зона',4,24,'dodge',10,0],
 ['Размах тесака',3,36,'dodge',0,0],
 ['Короткое замыкание',3,20,'block',0,1],
 ['Песчаный вихрь',4,30,'attack',12,0],
 ['Перегрузка приводов',3,25,'power',15,0],
 ['Призрачный разрез',4,28,'dodge',5,0],
 ['Прицельная очередь',4,40,'block',12,0],
 ['Гидравлический пресс',3,45,'power',8,0],
 ['Огонь на подавление',3,32,'block',20,0],
 ['Разбор связки',3,40,'change',10,0],
 ['Охота за сигналом',3,28,'net',0,2],
 ['Ракетный залп',3,48,'dodge',15,0],
 ['Обнуление',4,34,'net',0,3],
 ['Обратный импульс',3,45,'change',12,1],
 ['Запорный контур',3,35,'power',16,0],
 ['Бреющий полёт',2,30,'dodge',10,0],
 ['Гидроудар',4,60,'block',22,1],
 ['Стирание',3,42,'attack',0,3],
 ['Ложное пробуждение',3,55,'change',15,2]
] as const
const answers={block:'Защита',dodge:'Уклонение',attack:'Удар',power:'Мощный',net:'Сетевой скрипт',change:'Другая атака'}
export function pattern(i,phase=1,round=1){
 const [name,period,power,answer,st,ram]=patterns[i]
 const wait=(period-round%period)%period
 const bonus=power+5*(phase-1)
 const cost=[st&&('−'+st+' сил'),ram&&('−'+ram+' RAM')].filter(Boolean).join(' · ')
 return {name,period,wait,bonus,answer,st,ram,hint:answers[answer],cost}
}
export function countersMove(b,special,id){
 if(special.wait)return false
 if(special.answer==='net')return /^Q0[1-8]$/.test(id)||id==='feedback'||id==='wire'
 if(special.answer==='change')return b.last!==id&&(['attack','power','pierce','counter','suppress','wire','feedback'].includes(id)||/^Q0[125678]$|^CY2[1-4]$/.test(id))
 return id===special.answer
}
export function intent(s){
 const b=s.run.battle,j=b.i+1,p=100*b.left/b.top,t=b.round
 const [r,i,a,d]=b.stats
 const gates=[[],[50],[50],[50],[50],[50],[70,35],[60,25],[50],[65,30],[70,35],[50],[50],[75,50,25],[50],[50],[65,25],[70,35],[55,20],[80,40],[75,50,25]][j]
 const phase=1+gates.filter(k=>p<=k).length
 const special=pattern(b.i,phase,t)
 const armor=Math.max(0,a-(j===1&&p<=50?15:j===6&&p<=70?20:j===9&&p<=65||j===13&&p<=50?30:0))
 const mult=j===3&&p<=50||j===9&&p<=30?1.3:j===6&&p<=35||j===7&&p<=25||j===8&&p<=50||j===10&&p<=35?1.25:j===13?p<=25?1.4:p<=75?1.15:1:1
 const digital=[4,12,14,19].includes(j)||j===20&&phase%2===0||j===15&&p<=50&&deck(s)
 const warning=j===14&&t%4===0?'Подавление Blackwall':j===11||j===15?'Чередуй атаки':j===13?'Фаза '+['','Оценка','Полная мощность','Пролом брони','Последний рубеж'][phase]:[12,14].includes(j)&&t%3===0?'Заражение +'+(j===12?3:4):j===4&&t%3===0?'Подавление импланта':''
 return {phase,special,nextGate:gates[phase-1],digital,warning,armor,res:Math.max(0,d-(b.breach?(j===14?65:25):0)),ref:r+(j===5&&p<=50?4:0),int:i,raw:b.power*mult,
  penalty:equip(s,'EQ08')?0:j===2&&p>50&&effective(s,2)<12?20:j===7&&p<=60&&effective(s,2)<15?15:0}
}
const active={1:[2,5,20,10],2:[2,5,30,15],3:[3,6,35,0],4:[3,5,45,20],5:[3,6,40,0],50:[3,6,55,20],37:[0,5],33:[0,5],21:[0,3],22:[0,3],23:[0,3],24:[0,4]}
export const techniques={
 'weapon/melee':{id:'counter',name:'Контрудар',st:15,factor:1.84,aim:8,desc:'После защиты · входящий физический урон −30%'},
 'weapon/standard':{id:'suppress',name:'Подавление',st:18,factor:1.09,aim:10,desc:'При попадании входящий физический урон −35%'},
 'weapon/precision':{id:'pierce',name:'Бронебойный',st:25,factor:1.35,aim:-5,desc:'Игнорирует 55 брони · крит +10 п.п.'}
}
const technique=s=>techniques[eq[s.run.slots.primary]?.[2]]
function strikeStats(s,id,x,y,digital=false,k=0){
  const r=s.run,b=r.battle,j=b.i+1
  const stat=digital?x.I:x.R,enemy=digital?y.int:y.ref
  const low=metrics(s).human<metrics(s).max*.25
  const common=.08*Number(grade(s,digital?1:0)>=3)+.15*hasT(s,64)+.3*(hasT(s,46)&&low)+.2*(has(s,31)&&b.hp<=.35*b.max)+.22*set(s,5)
  const mult=common+(digital?netPower(s):1+(x.kit.physical||0)/100+.15*(hasT(s,57)&&[7,9,11,13].includes(j))+(b.os&&(b.active!==5||!x.w||eq[r.slots.primary]?.[2]==='weapon/melee'||[21,22,23].includes(k))?active[b.active][2]/100:0))
  const repeat=b.last===id?(j===11?.8:j===15?.75:1):1
  const pierce=!digital&&b.round===1&&master(s,0)
  const armor=digital?y.res:Math.max(0,y.armor-(pierce?25:0)-(master(s,0)&&!s.chrome.on.length&&y.armor>=80?45:0)-(id==='pierce'?55:0))
  const t=technique(s)
  const aim=id==='power'?-13:t?.id===id?t.aim:0
  const chance=clamp(80+2*(stat-enemy)+x.acc-y.penalty+aim,10,98)
  const critRate=clamp(5+stat/2+x.crit+(id==='pierce'?10:0),5,45)
  return {chance,critRate,armor,mult,repeat}
}
const physicalBase=(s,x,id)=>id==='attack'?x.a:id==='power'?1.65*x.a:technique(s)?.id===id?technique(s).factor*x.a:0
export function forecastStrike(s,id,x=profile(s),y=intent(s)){
 const base=physicalBase(s,x,id)
 check(base>0)
 const stats=strikeStats(s,id,x,y)
 const raw=base*stats.mult*stats.repeat
 const amount=(spread,crit)=>s.run.battle.i===13?0:damageAt(raw,stats.armor,spread,1,crit)
 return {...stats,min:amount(.9,1),max:amount(1.1,1),critical:amount(1.1,1.5)}
}
function counterStats(s,x,y,factor,id){
 const b=s.run.battle
 const countered=countersMove(b,y.special,id)
 const raw=y.raw*(y.special.wait?1:countered?.65:1+y.special.bonus/100)
 if(b.blind)factor*=.6
 if(b.shield)factor*=.5
 if(!y.digital&&b.jam)factor*=.55
 if(b.os&&b.active===3)factor*=.85
 if(b.os&&b.active===5&&!y.digital)factor*=.65
 const retaliation=countered&&(id==='block'||id==='dodge')?Math.max(1,Math.round(.6*x.a*100/(100+y.armor))):0
 const chance=clamp(80+2*(y.digital?y.int-x.I:y.ref-x.R),10,98)
 const armor=y.digital?x.res:x.armor+30*(has(s,40)&&b.hp<=.25*b.max)
 return {chance,armor,factor,raw,countered,retaliation}
}
export function incomingForecast(s,block=false){
 const x=profile(s),y=intent(s),reply=counterStats(s,x,y,block?.4:1,block?'block':'')
 const amount=spread=>pain(s,damageAt(reply.raw,reply.armor,spread,reply.factor,1))
 return {...reply,min:amount(.9),max:amount(1.1)}
}
export function moves(s){
 const b=s.run.battle,x=profile(s),y=intent(s)
 if(b.deal)return [{id:'deal',name:'Принять сделку · конец без победы'},{id:'refuse',name:'Отказаться и продолжить'}]
 const options=[]
 const add=(id,name,st=0,ram=0,lock='',desc='')=>{
  if(st&&has(s,43))st+=5
  options.push({id,name,st,ram,lock:lock||(st>b.st?'Мало сил':ram>b.ram?'Мало RAM':''),desc})
 }
 const dodge=clamp(5*Number(grade(s,3)>=2)+(50+2*(x.R-y.ref)+(b.os?active[b.active][3]:0))*(has(s,30)?1.1:1),15,90)
 const flee=clamp((55+2*(x.R-y.ref))*(has(s,49)?1.15:1)*(hasT(s,63)?1.15:1),10,90)
 const strike=(id,name,cost,desc,lock='')=>{
  const f=forecastStrike(s,id,x,y)
  const hint=b.i===13?'Физический иммунитет':f.min+'–'+f.max+' урона · крит '+f.critRate+'% до '+f.critical+(f.repeat<1?' · повтор −'+Math.round(100-100*f.repeat)+'%':'')
  add(id,name+(b.i===13?'':' · '+f.chance+'%'),cost,0,lock,hint+' · '+desc)
 }
 strike('attack','Удар',0,'+5 сил')
 strike('power','Мощный',grade(s,0)>=2?20:25,'×1,65 урона')
 const t=technique(s)
 if(t)strike(t.id,t.name,t.st,t.desc,t.id==='counter'&&b.last!=='block'?'Сначала выбери защиту':'')
 add('block','Защита',0,0,'','−60% урона · +30 сил')
 add('dodge','Уклонение · '+Math.round(dodge)+'%',12)
 if(s.run.slots.secondary){
  const slots=s.run.slots
  const other=profile({...s,run:{...s.run,slots:{...slots,primary:slots.secondary,secondary:slots.primary}}})
  add('swap','Сменить · '+eq[slots.secondary][1],0,0,'','Атака '+x.a+' → '+other.a+' · входящий урон −30% на этот ход')
 }
 if(equip(s,'EQ09'))add('kit','Аптечка',0,0,!s.run.kit||b.used?'Израсходована':b.hp===b.max?'HP полное':'','+20% HP')
 if(deck(s)&&master(s,1))add('feedback','Обратный ток',0,3,b.mute===-1?'Подавлено':'','×1,25 сети · при попадании −40% входящего урона на ход')
 if(deck(s))for(const [id,name,cost,desc] of quick){
  const k=+id.slice(1)
  if(k===5&&x.I<10||k===6&&!earned(s,'B04')||k===7&&(!has(s,10)||has(s,51))||k===8&&!set(s,6))continue
  add(id,name,0,+cost,b.mute===-1||b.mute===-2&&k>=7?'Подавлено':'',k===5&&b.i===13?'Уязвимость Blackwall · −65 сопротивления на 4 действия при попадании':desc)
 }
 for(const k of Object.keys(active).map(Number))if(has(s,k)){
  const lock=b.mute===k?'Подавлено':b.cd[k]?'Откат · '+b.cd[k]:active[k][0]&&b.os?'Уже активен':k===33&&b.hp===b.max?'HP полное':''
  add(cy(k),gear[cy(k)].name,({21:15,22:15,23:10,24:20})[k]||0,0,lock,'Откат '+cooldown(s,k)+' ход.')
  if(k===23&&deck(s))add('wire','Monowire · сеть',0,3,lock)
 }
 add('leave','Отступить · '+Math.round(flee)+'%',0,0,'','Без награды')
 return options.map(o=>{
  const responds=countersMove(b,y.special,o.id)
  const retaliation=responds?counterStats(s,x,y,1,o.id).retaliation:0
  return {...o,dodge,flee,responds,desc:retaliation?[o.desc,'Ответный урон '+retaliation+' при выживании'].filter(Boolean).join(' · '):o.desc}
 })
}
const cooldown=(s,k)=>Math.max(1,Math.ceil(active[k][1]*(has(s,15)?.6:1))-Number(has(s,14)))
const damageAt=(raw,armor,spread,m,crit)=>Math.max(1,Math.round(raw*100/(100+armor)*spread*Math.max(.2,m)*crit))
const damage=(s,raw,armor,m=1,crit=1)=>damageAt(raw,armor,.9+roll(s)/500,m,crit)
export const loot=['EQ03','CY18','CY29','','EQ04','CY44','EQ05','','CY52','EQ07','','','EQ11','','EQ93','EQ111','EQ112','EQ113','EQ114','EQ115']
export const bossLP=(s,i)=>i===14&&s.legacy.archive.some(v=>v.winsB.includes('B15'))?120:bosses[i].lp
export function rewardName(i){
 const id=loot[i]
 if(id?.startsWith('CY'))return gear[id].name+' · склад имплантов'
 if(id)return eq[id][1]+' · арсенал'+(i===12?' · талант The Unkillable':i===14?' · талант Mirror Mind':'')
 return ({3:'Скрипт Ghost Override',7:'Покупка Phoenix Protocol',10:'Покупка Project Overdrive',11:'Покупка Canto',13:'Доступ к операции «Сердце сети» без требования TECH',14:'Талант Mirror Mind'})[i]
}
function win(s,b){
 const g=bosses[b.i],r=s.run
 check(!r.wins.includes(g.id));r.wins.push(g.id);unlock(s,g.id)
 const prize=loot[b.i]
 if(prize)give(s,prize)
 if(b.i===12){unlock(s,'T47');flag(s,'END_SK06')}
 if(b.i===13)flag(s,'END_B14')
 if(b.i===14)unlock(s,'T64')
 if(b.final){r.legend=true;flag(s,'final'+b.final)}
 if(b.i===7||b.i===12){const n=b.i===7?22:25;r.story[n]={...(r.story[n]||{}),dead:true}}
 r.msg=g.name+' · победа. +'+bossLP(s,b.i)+' LP в конце жизни. '+rewardName(b.i)
}
export function fight(s,id,e){
 const r=s.run,b=r.battle,m=moves(s).find(v=>v.id===id)
 check(m&&!m.lock)
 const j=b.i+1,x=profile(s),y=intent(s),g=bosses[b.i]
 if(id==='deal'){flag(s,'deal13');s.end='deal';r.battle=null;return}
 if(id==='refuse'){b.deal=false;return}
 const oldPhase=y.phase
 b.st-=m.st;b.ram-=m.ram;b.mute=0
 const k=id==='wire'?23:id.startsWith('CY')?Number(id.slice(2)):0,q=id.startsWith('Q')?Number(id.slice(1)):0
 let incoming=1,out=0,hit='',loss=0,evaded=false
 const med=()=>b.hp=Math.min(b.max,b.hp+Math.round(.2*b.max*healing(s)))
 const sync=()=>s.hp=Math.max(1,Math.round(b.hp*ceiling(s)/b.max))
 if(id==='leave'&&roll(s)<m.flee){sync();r.battle=null;r.msg='Уход из боя · без награды';return}
 if(id==='counter'&&!y.digital)incoming=.7
 if(id==='swap'){incoming=.7;const w=r.slots.primary;r.slots.primary=r.slots.secondary;if(w)r.slots.secondary=w;else delete r.slots.secondary
  // Weapon changes preserve damage and cannot generate health or stamina.
  const next=profile(s)
  b.hp=Math.max(1,Math.floor(b.hp*next.hp/b.max));b.max=next.hp
  b.st=Math.min(b.st,next.st)
 }
 if(id==='block'){incoming=.4;b.st=Math.min(x.st,b.st+30)}
 if(id==='dodge'){evaded=roll(s)<m.dodge;incoming=.8}
 if(id==='kit'){med();r.kit=false;b.used=true}
 for(const key in b.cd)b.cd[key]=Math.max(0,b.cd[key]-1)
 if(k){
  b.cd[k]=cooldown(s,k)
  if(active[k][0]){b.os=active[k][0];b.active=k}
  if(k===50)s.stress=clamp(s.stress+stressCost(s,2))
  if(k===37)evaded=true
  if(k===33)med()
  if(k===24)s.city.heat=clamp(s.city.heat+5)
 }
 if(q===3)b.blind=true
 if(q===4)b.jam=true
 if(q===6)b.shield=true
 if(q>=7)corrupt(s,q===7?5:10)
 const digital=!!q||id==='wire'||id==='feedback'
 const base=id==='feedback'?1.25*x.n:physicalBase(s,x,id)|| (id==='wire'?.85*x.n:q?[0,1,.8,0,0,.5,.75,1.75,2.2][q]*x.n:({21:1.5*x.melee,22:1.45*x.melee,23:1.25*x.melee,24:1.6*x.std})[k]||0)
 if(id==='attack')b.st=Math.min(x.st,b.st+5)
 const fire=b.fire;b.fire=0
 if(base){
  const {chance,critRate,armor,mult,repeat}=strikeStats(s,id,x,y,digital,k)
  if(j===14&&!digital)hit='Иммунитет'
  else if(roll(s)>=chance)hit='Промах'
  else{
   const crit=roll(s)<critRate
   out=damage(s,base*mult*repeat,armor,1,crit?1.5:1)
   if(id==='suppress'&&!y.digital)incoming*=.65
   if(id==='feedback')b.blind=true
   if(crit)hit='Крит'
   if(q===2)b.fire=damage(s,.35*x.n*mult,y.res)
   if(q===5)b.breach=j===14?5:3
  }
 }
 let impact=""
 b.left=Math.max(0,b.left-out)
 if(b.left>0){
  const reply=counterStats(s,x,y,incoming,id)
  if(!y.special.wait)impact=' · '+y.special.name+(reply.countered?' · сорвано':'')
  b.blind=b.shield=false
  if(!y.digital)b.jam=false
  if(!evaded&&roll(s)<reply.chance){
   loss=pain(s,damage(s,reply.raw,reply.armor,reply.factor))
   if(!y.special.wait&&!reply.countered){
    const st=Math.min(b.st,y.special.st),ram=Math.min(b.ram,y.special.ram)
    b.st-=st;b.ram-=ram
    if(st)impact+=' · −'+st+' сил'
    if(ram)impact+=' · −'+ram+' RAM'
   }
   b.hp=Math.max(0,b.hp-loss)
   if(has(s,32)&&b.hp>0&&b.hp<=.25*b.max&&!b.bio){med();b.bio=true}
  }
  if(b.hp>0&&reply.retaliation){
   b.left=Math.max(0,b.left-reply.retaliation);out+=reply.retaliation
  }
  if(j===4&&b.round%3===0)b.mute=Number(Object.keys(active).find(n=>has(s,+n))||0)
  if(j===12&&b.round%3===0){corrupt(s,3);b.mute=-1}
  if(j===14){if(b.round%3===0)corrupt(s,4);if(b.round%4===0)b.mute=-2}
 }
 b.last=id
 if(b.os&&!active[k]?.[0])b.os--
 if(b.breach)b.breach--
 b.ram=Math.min(x.ram,b.ram+1)
 b.left=Math.max(0,b.left-fire)
 sync()
 b.history.unshift(b.round+' · '+m.name+' '+hit+' · урон '+(out+fire)+' / получено '+loss+impact)
 b.history.length=Math.min(5,b.history.length);b.round++
 if(b.hp<=0){
  incident(s,e,b.final?'operation':'boss',risk(s,g.risk),roll(s)/100)
  if(!s.end){s.hp=1;flag(s,'critical');if(j===10)flag(s,'maxTac')}
  r.msg=s.end?'Смерть в бою':(e.saved||'Проверка пройдена')+' · поражение, 1 HP'
  r.battle=null;return
 }
 if(!b.left){win(s,b);r.battle=null;return}
 const phase=intent(s).phase
 if(phase>oldPhase&&((j===10&&oldPhase===1)||j===11))b.mute=Number(Object.keys(active).find(n=>active[n][0]&&has(s,+n))||0)
 if(j===14&&phase>1&&!b.asked)b.deal=b.asked=true
}
