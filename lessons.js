import {$,icon,cargo,button,animate} from './ui.js'
function drone(i,fleet){
 const color=['#42e4ff','#ffad38','#bb8cff'][i%3]
 const hull=['M38 52L68 29H132L162 52L149 92L123 105H77L51 92Z','M51 88V49Q56 19 100 19T149 49V88L130 102H70Z','M47 40L68 27H132L153 40V78L122 105H78L47 78Z'][i%3]
 const lens=['<path d="M56 54H144L134 75L100 82L66 75Z"/><path d="M69 62L96 67M104 67L131 62" stroke-width="6"/>','<circle cx="100" cy="61" r="30"/><circle cx="100" cy="61" r="19" stroke-width="5"/><circle cx="100" cy="61" r="10" fill="currentColor"/><circle cx="96" cy="57" r="4" fill="white"/>','<rect x="57" y="46" width="86" height="31" rx="8"/><path stroke-width="8" d="M69 60H131"/><path stroke="#fff" d="M75 60H125"/>'][i%3]
 const wing=`<path d="M49 54H30L14 76L22 99L46 90L61 65" fill="url(#metal${i})"/><path d="M29 70L21 80L26 92L34 82Z" fill="currentColor"/><path d="M32 89L19 110L40 100" fill="#46617e"/>`
 return `<div class="friend" id="f${i}" style="color:${color}"><svg viewBox="0 0 200 164">
 <defs><linearGradient id="metal${i}" x2=".28" y2="1"><stop stop-color="#fff"/><stop offset=".44" stop-color="#adc4d9"/><stop offset=".46" stop-color="#7693b4"/><stop offset=".8" stop-color="#465b7b"/><stop offset="1" stop-color="#15233b"/></linearGradient></defs>
 <g stroke="#0a1122" stroke-width="3" stroke-linejoin="round">
 <path d="M48 58V17M144 56V31" stroke="#8fadc4"/><circle cx="48" cy="16" r="4" fill="currentColor"/>
 ${wing}<g transform="translate(200) scale(-1 1)">${wing}</g>
 <path d="${hull}" fill="url(#metal${i})"/>
 <path d="M76 37L88 26H112L124 37" fill="currentColor" stroke="none"/>
 <path d="M72 86L87 97H113L128 86" fill="#13243c"/>
 <g stroke="currentColor" stroke-width="2" fill="#06101f" class="glow">${lens}</g>
 <path d="M91 91h18" stroke="currentColor"/></g>
 <path d="M9 123L23 110H177L191 123V147L179 160H21L9 147Z" fill="#060e1eee" stroke="currentColor" stroke-width="2"/>
 <path d="M12 128V144M188 128V144" stroke="currentColor" stroke-width="5"/>
 </svg><div class="group" id="g${i}"></div><span class="label">${fleet?'D'+(i+1):['VEGA','MARS','ORION'][i%3]} <b id="num${i}">0</b></span></div>`
}
const lessons=['Share equally','Find the remainder','Share in tens','Tens and ones','The final challenge']
export function lesson(mode,beep,{total,count}){
 let moved=0,done=false,timer=null,playing=false,busy=false,stopped=false
 const packs=Math.floor(total/10)
 const fleet=count>3
 const pack='<span class="pack">10</span>'
 $('people').classList.toggle('fleet',fleet)
 $('people').innerHTML=Array.from({length:count},(_,i)=>drone(i,fleet)).join('')
 $('pile').innerHTML=pack.repeat(packs)+cargo().repeat(total%10)
 // Each item keeps its own berth, even when it is on a drone.
 const berths=new Map()
 // Assign final columns before launch. The bay grid never depends on occupancy.
 const slots=Math.floor((packs+total%10)/count)
 $('people').style.setProperty('--slots',slots)

 for(const item of [...$('pile').children]){
  const berth=document.createElement('span')
  berth.className=item.classList.contains('pack')?'berth ten':'berth'
  item.replaceWith(berth)
  berth.append(item)
  item.style.setProperty('--column',1+Math.floor(berths.size/count))
  berths.set(item,berth)
 }
 $('question').textContent=mode===1?`${total} ÷ ${count} = ?`:'How many crystals will each drone get?'
 controls()
 return {step,auto,rejoin,stop(){stopped=true;$('question').classList.remove('explanation');$('people').replaceChildren();$('pile').replaceChildren();clearTimeout(timer);$('actions').style.visibility=''}}
function controls(){
 const rest=total%count,q=Math.floor(total/count)
 $('formula').innerHTML=mode===1&&!done?'':`${total} ÷ ${count} = <b>${done?q:'?'}</b>`+(done&&rest?' R '+rest:'')
 let html=button(icon('reset'),'start(0,'+mode+',0,true)','', 'aria-label="Restart"')
 if(done)html+=button(mode===lessons.length-1?'Missions →':'Next lesson →',mode===lessons.length-1?'start(1,0)':'start(0,'+(mode+1)+')','primary')
 else html+=button(icon('step')+'Step','step()','secondary')+button(playing?icon('pause')+'Pause':icon('play')+(moved?'Resume':'Divide'),'auto()','primary')
 $('actions').innerHTML=html
}
// Measure only the items in flight.
async function transfer(items,destination){
 const before=items.map(node=>node.getBoundingClientRect())
 for(const item of items)(destination||berths.get(item)).append(item)
 const after=items.map(node=>node.getBoundingClientRect())
 const flights=[]
 items.forEach((node,index)=>{
  const from=before[index],to=after[index]
  const dx=from.x-to.x+(from.width-to.width)/2
  const dy=from.y-to.y+(from.height-to.height)/2
  if(!dx&&!dy)return
  const lift=Math.min(42,Math.abs(dy)*.24)
  const frames=[0,.25,.5,.75,1].map(t=>{
   const scale=1+(from.width/to.width-1)*(1-t)
   return {transform:`translate3d(${dx*(1-t)}px,${dy*(1-t)-Math.sin(Math.PI*t)*lift}px,0) scale(${scale})`}
  })
  const motion=animate(node,frames,{duration:590,easing:'cubic-bezier(.36,0,.24,1)'})
  if(motion)flights.push(motion.finished)
 })
 await Promise.allSettled(flights)
}
function step(){
 playing=false
 clearTimeout(timer)
 controls()
 tick()
}
function auto(){
 playing=!playing
 clearTimeout(timer)
 controls()
 if(playing)tick()
}
async function tick(){
 if(busy||done||stopped)return
 busy=true
 const node=$('pile').querySelector('.berth > *')
 const unit=node.classList.contains('pack')?10:1
 const i=(unit===10?moved/10:moved-packs*10)%count
 if(mode!==1&&(!moved||moved===packs*10)){
  $('question').textContent=unit===10?'Give each drone a pack of 10.':packs?'Now share the loose crystals.':'Give each drone one crystal per round.'
 }
 await transfer([node],$('g'+i))
 if(stopped)return
 moved+=unit
 busy=false
 $('num'+i).textContent=Number($('num'+i).textContent)+unit
 if(moved===total-total%count)return finish()
 $('status').innerHTML=`<span>${total} − ${moved} = ${total-moved}</span>`
 beep(i%3*4)
 if(playing)timer=setTimeout(tick,230)
 else controls()
}
function finish(){
 playing=false;done=true;controls();beep(12)
 $('status').textContent=''
 $('actions').insertAdjacentHTML('afterbegin',button('Check','rejoin()','secondary'))
 const r=total%count,q=Math.floor(total/count)
 if(r){
  for(const berth of [...$('pile').querySelectorAll('.berth:empty')].slice(r-count)){
   const hole=document.createElement('span')
   hole.className='slot';hole.textContent='?'
   berth.append(hole)
  }
  $('question').classList.add('explanation')
  $('question').textContent=`Each drone gets ${q} crystals. ${r===1?'One crystal remains':r+' crystals remain'}, but we need ${count} to give each drone one more.`
 }else{
  $('question').textContent=packs?`10 + ${q-10} = ${q}`:'Every drone has an equal share.'
 }
}
function rejoin(){
 $('question').classList.remove('explanation')

 $('actions').style.visibility='hidden'
 for(const el of $('actions').children)el.disabled=true
 const q=Math.floor(total/count),r=total%count
 let index=0
 $('question').textContent='Add the groups back together.'
 async function collect(){
  if(!index)document.querySelectorAll('.slot').forEach(n=>n.remove())
  const nodes=[...$('g'+index).children]

  await transfer(nodes)
  if(stopped)return
  $('num'+index).textContent=0
  beep(8-index*3);index++
  $('status').innerHTML='<span>'+[...(r?[r]:[]),...Array(index).fill(q)].join(' + ')+' = '+(r+index*q)+'</span>'
  if(index===count){

   $('question').textContent='Check with multiplication'
   $('status').innerHTML=`<span>${count} × ${q}${r?' + '+r:''} = ${total}</span>`
   $('actions').style.visibility=''
   controls()
  }else timer=setTimeout(collect,180)
 }
 collect()
}

}
export {lessons}
