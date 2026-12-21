let taps=false,still=false
try{
 taps=localStorage.getItem('nc.taps')==='1'
 still=localStorage.getItem('nc.still')==='1'
}catch{}
const canTap=typeof navigator.vibrate==='function'
document.documentElement.classList.toggle('still',still)
const toggle=(key,label,value)=>'<label class="ncToggle">'+label+'<input type="checkbox" id="'+key+'" '+(value?'checked':'')+'></label>'
export function feedbackPanel(){
 return '<section class="prefs">'+(canTap?toggle('taps','Вибрация важных событий',taps):'')+toggle('still','Без анимаций',still)+'</section>'
}
document.addEventListener('change',e=>{
 const {id,checked}=e.target
 if(!['taps','still'].includes(id))return
 if(id==='taps'){taps=checked;if(canTap)navigator.vibrate(taps?18:0)}
 else{still=checked;document.documentElement.classList.toggle('still',still)}
 try{localStorage.setItem('nc.'+id,checked?'1':'0')}catch{}
})
export function vibrate(name){
 if(document.hidden)return
 try{
  if(taps&&canTap&&['loss','upgrade','install'].includes(name))navigator.vibrate(name==='loss'?[28,45,28]:18)
 }catch{}
}
