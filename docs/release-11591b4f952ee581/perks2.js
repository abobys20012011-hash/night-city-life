export const trials=['Без испытания','Hard Times · гиги −30%','Fragile Mind · стресс +25%','Chrome Rejection · нагрузка хрома +50%','Most Wanted · HEAT +50%','Mortal · риск смерти +25%','True Beginner · без дерева Legacy и скрытых талантов']
export const trial=s=>s.run.counters.trial||0
export const earnedTraits=['Параноик · скрытность +5 п.п., стресс +10%','Ветеран · бой +5 п.п.','Хромозависимый · вместимость +5, нагрузка хрома +10%','Бесстрашный · стресс −10%','Хладнокровный · COOL +1, рост отношений −15%','Любимец судьбы · гиги +2 п.п.','Призрак сети · сеть +5 п.п.','Сломленный · отдых −15%']
export const trait=(s,i)=>s.run.flags.includes('trait'+i)
export const ties=(s,n)=>n>0?Math.round(n*(trait(s,4)?.85:1)*(s.talents.includes('T7')?1.1:1)):n
export const pairings=[[1,4,'Паркур · скрытность +3 п.п.',1],[2,13,'Глубокая сеть · сеть +4 п.п.',2],[7,11,'Переговорщик · переговоры +4 п.п.',3],[8,9,'Полевой медик · бой +3 п.п.',0]]
export const pairs=s=>pairings.filter(([a,b])=>s.talents.includes('T'+a)&&s.talents.includes('T'+b))
export const legendNames=['Ghost','Chrome Monster','Immortal','Corpo Slayer','Blackwall Walker','Night City Legend','Self-Made','Pure Human']
export const handles=s=>legendNames.filter((_,i)=>s.run.flags.includes('title'+i))
export const gigEdge=(s,k)=>5*Number(trait(s,[1,0,6,-1][k]))+2*trait(s,5)+pairs(s).reduce((n,p)=>n+(p[3]===k?(k===1||k===0?3:4):0),0)
export const loadFactor=s=>(trial(s)===3?1.5:1)*(trait(s,2)?1.1:1)
export const special=['Разлом за Заслоном','Проект «Эхо»','Исчезновение Уотсона']
export const world=s=>s.run.counters.worldEnd>s.age?s.run.counters.world-1:-1
export const estates=[
 ['Операционная',95000,'Нужна клиника. Лечение за четверть цены и +3 п.п. к базовой установке хрома.'],
 ['Лаборатория',210000,'Нужен дата-центр. +8 п.п. к TECH и INT в операциях. Открывает секретный контракт.'],
 ['База наёмников',325000,'Нужен бункер или пентхаус. Командные контракты и +1 место в отряде.'],
 ['Управляющая компания',680000,'Два предприятия III уровня. Сбои сокращают выручку до 60% вместо полной остановки. Комиссия за каждого дополнительного управляющего снижается с 11 до 5 п.п. Содержание 900 €$ за ход.'],
 ['Центр реабилитации',850000,'Нужна операционная. В начале полугодия восстановление до 5 дополнительных HP и до 2 потерянных HUM.'],
 ['Частная сеть',1250000,'Нужна лаборатория. Подготовка сетевых гигов не тратит дополнительный AP.'],
 ['Штаб в Сити-центре',1800000,'Нужны база и управляющая компания. Один дополнительный командный контракт за ход при наличии свежей группы. +20% к доле игрока.']
]
export const property=(s,i)=>s.run.flags.includes('estate'+i)
export const trialDone=r=>r.trial&&r.age>=80&&(r.wins>=20||r.shifts>=25)
export const invested=s=>estates.reduce((sum,x,i)=>sum+(property(s,i)?x[1]:0),0)
