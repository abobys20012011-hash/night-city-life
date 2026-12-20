import {check} from './content.ts'
type Row=[string,number,number,number,number,number,number,boolean]
// Stable key, tier, approach, primary, secondary, min, max, single completion.
const rows:Row[]=[
 ['ring',1,0,0,1,420,690,false],['arena',1,0,1,0,520,840,false],
 ['keeper',1,0,0,4,550,880,true],['spar',1,0,1,2,400,750,false],
 ['reel',1,1,1,4,520,850,true],['cat',1,1,4,1,380,650,false],
 ['stage',1,1,1,2,490,740,false],['rain',1,1,2,1,450,760,false],
 ['radio',1,2,3,2,520,860,true],['metro',1,2,2,3,450,740,false],
 ['stars',1,2,3,4,480,780,false],['noise',1,2,2,1,470,720,false],
 ['market',1,3,4,3,460,760,false],['vinyl',1,3,4,2,540,870,true],
 ['derby',1,3,3,4,390,680,false],['crew',1,3,4,0,420,730,false],
 ['finals',2,0,0,1,3800,5600,true],['league',2,0,1,2,3000,4200,false],
 ['museum',2,1,1,4,3600,5100,true],['heron',2,1,4,1,3100,4400,false],
 ['echo',2,2,3,2,4000,5800,true],['grid',2,2,2,3,3200,4600,false],
 ['pier',2,3,4,3,3800,5500,true],['air',2,3,3,4,3000,4300,false]
]
export const gigs=Object.fromEntries(rows.map(([id,tier,kind,i,j,min,max,once])=>{
 check(/^[a-z]+$/.test(id)&&[1,2].includes(tier)&&kind>=0&&kind<4&&i!==j&&[i,j].every(v=>v>=0&&v<5)&&min>0&&min<=max&&max<=11000)
 return [id,{id,tier,kind,i,j,min,max,once,age:tier===1?16:18,cred:tier===1?0:10,ap:tier,req:tier===1?[3,2]:[6,4]}] as const
}))
check(Object.keys(gigs).length===rows.length)
export const contracts={}
for(let tier=3;tier<=6;tier++)for(let kind=0;kind<4;kind++){
 const id='night'+tier+kind,tag=[['nomad','badlands'],['smuggling','badlands'],['research','stealth'],['corporate']][kind]
 const tags=tier>=4&&kind===0?[...tag,'anti']:tag
 const min=[0,0,0,10500,24000,54000,125000][tier]
 gigs[id]={id,tier,kind,i:[0,1,3,4][kind],j:[[1,4,2,3],[2,3,1,0],[4,2,0,1],[3,0,4,2]][tier-3][kind],min,max:Math.round(min*1.6),once:false,age:18,cred:[0,0,0,20,35,55,80][tier],ap:tier<5?3:4,req:[tier*3,tier*2]}
 contracts[id]=[['Караван без света','Перевал','Сломанный конвой','Последняя колонна'],['Двойное дно','Слепая зона','Нулевой груз','Чужая граница'],['Снятый гриф','Тихий узел','Архив теней','Последняя копия'],['Подпись','Вне протокола','Пакет акций','Совет директоров']][kind][tier-3]
 gigs[id].tags=tags
}
for(const [tier,kind,j,name,brief] of [
 [3,1,1,'Мёртвый контакт','Снять пломбу датчика и пройти между импульсами охраны.'],
 [4,0,0,'Стальной заслон','Вернуть питание экзоскелету и удержать проход.'],
 [5,3,4,'Заводской дефект','Доказать подмену деталей и добиться отзыва партии.'],
 [6,2,3,'Холодный старт','Восстановить серверный контур и расшифровать журнал аварии.']
] as const){
 const id='forge'+tier
 gigs[id]={...gigs['night'+tier+kind],id,i:2,j,brief,tags:['fabrication']}
 contracts[id]=name
}
for(const g of Object.values(gigs))g.tags??=({grid:['research','stealth'],air:['corporate'],heron:['smuggling'],league:['nomad','badlands']})[g.id]||[]
// One-off contracts stay available until the first success. Each uses an alternate skill pair.
for(const [tier,kind,i,j,name,brief,tags] of [
 [3,0,0,2,'Глухая смена','Вручную закрыть шлюз и прикрыть выход шахтёров.',['nomad']],
 [3,1,1,3,'Третий лифт','Подменить маршрут лифта и забрать свидетеля до смены караула.',['stealth']],
 [3,2,3,4,'Голос диспетчера','Вычленить голос пропавшего пилота из ложных вызовов.',['research']],
 [3,3,4,0,'Чужой долг','Уговорить вышибалу отпустить должника под твоё поручительство.',['corporate']],
 [4,0,1,0,'Последний вагон','На ходу отцепить горящий вагон и отбить кабину.',['anti']],
 [4,1,2,4,'Двойная пломба','Пронести лекарства под видом деталей конвейера.',['smuggling']],
 [4,2,3,1,'Слепой поворот','Успеть перехватить управление беспилотным грузовиком до развязки.',['badlands']],
 [4,3,4,2,'Плохая партия','Доказать заводской брак и вернуть деньги за импланты рабочим.',['corporate']],
 [5,0,0,4,'Линия огня','Принять удар и вывести из окружения две враждующие бригады.',['anti']],
 [5,1,1,4,'Пустой кортеж','Сыграть роль телохранителя и покинуть приём с курьером.',['stealth']],
 [5,2,2,3,'Память воды','Собрать из обломков датчиков карту ядовитых стоков.',['research']],
 [5,3,4,3,'Короткая позиция','Раскрыть подлог в отчётах до голосования акционеров.',['corporate']],
 [6,0,2,0,'Город на предохранителе','Восстановить щиты под огнём до отключения районной больницы.',['anti']],
 [6,1,1,2,'Дорога под песком','Разобрать заграждение и провести караван под радаром патруля.',['smuggling','badlands']],
 [6,2,3,0,'Тепловой предел','Выдержать перегрев станции и вывести запертых операторов из сети.',['research']],
 [6,3,4,1,'До первого выстрела','Распознать провокацию на встрече кланов и удержать перемирие.',['nomad']]
] as const){
 const id='signal'+tier+kind,base=gigs['night'+tier+kind]
 gigs[id]={...base,id,i,j,brief,tags:[...tags],once:true,req:[tier*3-1,tier*2+2],min:Math.round(base.min*1.1),max:Math.round(base.max*1.1)}
 contracts[id]=name
}
