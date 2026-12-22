export const trials=['Без испытания','Hard Times · гиги −30%','Fragile Mind · стресс +25%','Chrome Rejection · нагрузка хрома +50%','Most Wanted · HEAT +50%','Mortal · риск смерти +25%','True Beginner · без дерева Legacy и скрытых талантов','Слепая зона · шанс заказов −6 п.п.','Тяжёлый вес · боссы +20% HP']
export const trial=s=>s.run.counters.trial||0
export const earnedTraits=['Параноик · скрытность +5 п.п., стресс +10%','Ветеран · боевые заказы +5 п.п.','Хромозависимый · вместимость +5, нагрузка хрома +10%','Бесстрашный · стресс −10%','Хладнокровный · COOL +1, рост отношений −15%','Любимец судьбы · гиги +2 п.п.','Призрак сети · сеть +5 п.п.','Сломленный · снятие стресса отдыхом −15%','Дипломат · переговоры +4 п.п.','Следопыт · скрытность +3 п.п.','Тактик · подготовка даёт ещё +3 п.п.','Универсал · все заказы +2 п.п.']
const milestones=[
 ['care','Помочь лично','Попутчик|Добрый сосед|Волонтёр|Опора квартала'],
 ['paid','Взять оплачиваемое дело','Подмастерье|Сдельщик|Самозанятый|Подрядчик'],
 ['gather','Собраться вместе','Душа компании|Завсегдатай|Организатор|Хозяин вечера'],
 ['press','Продать репортаж','Очевидец|Внештатник|Репортёр|Редактор'],
 ['mailCount','Закончить личные истории','Наблюдатель|Рассказчик|Хронист|Биограф'],
 ['mailFamily','Закончить истории семьи','Домосед|Родная душа|Хранитель дома|Семейная память'],
 ['district','Завершить истории районов','Земляк|Проводник|Старожил|Голос улиц']
]
const aspects=['бой','скрытность','сеть','переговоры']
const growth=milestones.flatMap(([key,goal,list],j)=>list.split('|').map((name,k)=>({
 key,goal,name,need:(j>=5?[1,2,4,7]:j===4?[3,10,20,35]:[2,5,10,15])[k],kind:([3,0,3,2,1,3,1][j]+k)%4
})))
growth.forEach(t=>earnedTraits.push(t.name+' · '+aspects[t.kind]+' +1 п.п.'))
export const trait=(s,i)=>s.run.flags.includes('trait'+i)
export const ties=(s,n)=>n>0?Math.round(n*(trait(s,4)?.85:1)*(s.talents.includes('T7')?1.1:1)):n
export const pairings=[[1,4,'Паркур · скрытность +3 п.п.',1],[2,13,'Глубокая сеть · сеть +4 п.п.',2],[7,11,'Переговорщик · переговоры +4 п.п.',3],[8,9,'Полевой медик · бой +3 п.п.',0]]
export const pairs=s=>pairings.filter(([a,b])=>s.talents.includes('T'+a)&&s.talents.includes('T'+b))
export const legendNames=['Ghost','Chrome Monster','Immortal','Corpo Slayer','Blackwall Walker','Night City Legend','Self-Made','Pure Human']
export const handles=s=>legendNames.filter((_,i)=>s.run.flags.includes('title'+i))
export const gigEdge=(s,k,prep=false)=>traitBonus(s,k,prep)+pairs(s).reduce((n,p)=>n+(p[3]===k?(k===1||k===0?3:4):0),0)
export const loadFactor=s=>(trial(s)===3?1.5:1)*(trait(s,2)?1.1:1)
export const special=['Разлом за Заслоном','Проект «Эхо»','Исчезновение Уотсона']
export const world=s=>s.run.counters.worldEnd>s.age?s.run.counters.world-1:-1
export const estates=[
 ['Операционная',95000,'Нужна клиника. Лечение за четверть цены и +3 п.п. к базовой установке хрома. Терапия за 0 AP раз в 4 хода.'],
 ['Лаборатория',210000,'Нужен дата-центр. +8 п.п. к TECH и INT в многоэтапных рейдах. Открывает секретный контракт.'],
 ['База наёмников',325000,'Нужен бункер или пентхаус. Командные контракты и +1 место в отряде.'],
 ['Управляющая компания',680000,'Два предприятия III уровня. Сбои сокращают выручку до 60% вместо полной остановки. Комиссия за каждого дополнительного управляющего снижается с 11 до 5 п.п. Содержание 900 €$ за ход.'],
 ['Центр реабилитации',850000,'Нужна операционная. В начале полугодия восстановление до 5 дополнительных HP и до 4 потерянных HUM.'],
 ['Частная сеть',1250000,'Нужна лаборатория. Подготовка сетевых гигов не тратит дополнительный AP.'],
 ['Штаб в Сити-центре',1000000,'Нужны база и управляющая компания. Один дополнительный командный контракт за ход при наличии свежей группы. +20% к доле игрока.']
]
export const property=(s,i)=>s.run.flags.includes('estate'+i)
export const challengeGoals=['','20 побед в гигах','Достичь 60 стресса','Установить 3 разные модели хрома','Набрать 60 HEAT','3 опасных гига или победа над боссом','Прожить без улучшений Legacy','Победить на 4 разных тирах','Победить двух боссов']
export const challengeMet=s=>!![false,s.totals.wins>=20,s.run.flags.includes('stress60'),s.run.flags.filter(k=>/^wornCY[0-9]{2,3}$/.test(k)).length>=3,s.run.flags.includes('heat60'),s.run.counters.dangerous>=3||s.run.wins.length>0,true,s.run.tiers.filter(Boolean).length>=4,s.run.wins.length>=2][trial(s)]
export const trialDone=r=>r.trial&&r.age>=80&&(r.wins>=20||r.shifts>=25)
export const invested=s=>estates.reduce((sum,x,i)=>sum+(property(s,i)?x[1]:0),0)

// These are the same counters used to grant traits. The two event-only traits
// are granted at the betrayal and Death Roll sites, never inferred from totals.
export function personality(s){
 const n=s.run.counters
 const wins=[0,1,2,3].map(i=>n['kind'+i]||0)
 const rows=[
  ['Пережить предательство напарника на заказе',0,1],
  ['Победы в боевых заказах',wins[0],50],
  ['Установить разные модели имплантов',s.run.flags.filter(k=>k.startsWith('wornCY')).length,8],
  ['Пережить броски смерти без спасения',n.survived,3],
  ['Предать знакомого или подставить коллегу в Arasaka',n.cold,3],
  ['Выжить без спасения при риске смерти от 80%',0,1],
  ['Победы в сетевых заказах',wins[2],50],
  ['Потерять двух близких с уровнем связи от 60',Math.max(0,(n.losses||0)-(n.healedLosses||0)),2],
  ['Победы в переговорах',wins[3],50],
  ['Победы в скрытных заказах',wins[1],50],
  ['Победы с подготовкой',n.plannedWins,20],
  ['По 10 побед в каждом подходе',wins.reduce((a,b)=>a+Math.min(10,b),0),40]
 ]
 for(const t of growth)rows.push([t.goal,t.key==="district"?Object.values(s.run.blocks||{}).filter(p=>p.end!==undefined).length:n[t.key]||0,t.need])
 return rows.map(([reason,value,goal],i)=>{
  const active=trait(s,i),[name,effect]=earnedTraits[i].split(' · ')
  return {i,name,effect,reason,active,goal,value:active?goal:Math.min(goal,value||0),at:n['earnedAt'+i],wins:i===11?wins:null}
 })
}
export const traitBonus=(s,k,prep)=>growth.reduce((v,t,i)=>v+Number(t.kind===k&&trait(s,12+i)),0)+5*Number(trait(s,[1,0,6,-1][k]))+2*trait(s,5)+4*Number(k===3&&trait(s,8))+3*Number(k===1&&trait(s,9))+2*trait(s,11)+3*Number(prep&&trait(s,10))
