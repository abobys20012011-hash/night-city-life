// Short mechanical impacts: filtered friction, resonant body, delayed latch.
let ctx,bus,level=0,active=0
const buffers=new Map()
try{level=Math.min(100,Math.max(0,Number(localStorage.getItem('nc.sfx'))||0))}catch{}
function fade(){
 if(bus)bus.gain.setTargetAtTime(document.hidden?0:level/100,ctx.currentTime,.025)
}
document.addEventListener('visibilitychange',fade)
function arm(){
 if(!level||!window.AudioContext)return
 try{
  if(!ctx){
   ctx=new AudioContext()
   bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination);fade()
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }catch{}
}
document.addEventListener('click',arm,true)
export function soundPanel(){
 return '<label>Механические эффекты · <span id="volume">'+level+'%</span><input id="sfx" type="range" min="0" max="100" step="5" value="'+level+'"></label><small>0% — без звука</small>'
}
document.addEventListener('input',e=>{
 if(e.target.id!=='sfx')return
 level=Number(e.target.value)
 document.getElementById('volume').textContent=level+'%'
 try{localStorage.setItem('nc.sfx',String(level))}catch{}
 arm();fade()
})
document.addEventListener('change',e=>{if(e.target.id==='sfx')play('install')})
const voices={tab:[490,.075,.15],turn:[84,.48,.42],install:[205,.32,.32],gig:[151,.22,.28],loss:[69,.65,.38],upgrade:[330,.26,.25]}
function impact(name){
 if(buffers.has(name))return buffers.get(name)
 const [hz,length,amp]=voices[name],sr=ctx.sampleRate
 const b=ctx.createBuffer(1,Math.ceil(length*sr),sr),a=b.getChannelData(0)
 let prev=0,last=0,low=0,peak=.001
 const damp=Math.exp(-10/(length*sr)),coef=2*damp*Math.cos(2*Math.PI*hz/sr)
 for(let i=0;i<a.length;i++){
  const t=i/a.length,x=Math.random()*2-1
  low+=.22*(x-low)
  const hit=Math.exp(-75*t)+(t>.29?.55*Math.exp(-52*(t-.29)):0)
  const body=coef*prev-damp*damp*last+low*hit
  last=prev;prev=body
  a[i]=(body*hz/sr+.45*(x-low)*hit+.08*low*Math.exp(-5*t))*(1-t)
  peak=Math.max(peak,Math.abs(a[i]))
 }
 for(let i=0;i<a.length;i++)a[i]*=amp/peak
 buffers.set(name,b);return b
}
export function play(name){
 if(!level||!bus||document.hidden||active>=3||!voices[name])return
 try{
  const src=ctx.createBufferSource()
  src.buffer=impact(name);src.playbackRate.value=.95+Math.random()*.1
  src.connect(bus);src.onended=()=>{active--;src.disconnect()}
  src.start();active++
 }catch{}
}
