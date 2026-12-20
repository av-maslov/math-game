import {$,icon,cargo,button,animate} from './ui.js'
function drone(i,fleet){
 const color=['#42e4ff','#ffad38','#bb8cff'][i%3]
 const hull=['M38 52L68 29H132L162 52L149 92L123 105H77L51 92Z','M51 88V49Q56 19 100 19T149 49V88L130 102H70Z','M47 40L68 27H132L153 40V78L122 105H78L47 78Z'][i%3]
 const lens=['<path d="M56 54H144L134 75L100 82L66 75Z"/><path d="M69 62L96 67M104 67L131 62" stroke-width="6"/>','<circle cx="100" cy="61" r="30"/><circle cx="100" cy="61" r="19" stroke-width="5"/><circle cx="100" cy="61" r="10" fill="currentColor"/><circle cx="96" cy="57" r="4" fill="white"/>','<rect x="57" y="46" width="86" height="31" rx="8"/><path stroke-width="8" d="M69 60H131"/><path stroke="#fff" d="M75 60H125"/>'][i%3]
 const wing=`<path d="M49 54H30L14 76L22 99L46 90L61 65" fill="url(#metal${i})"/><path d="M29 70L21 80L26 92L34 82Z" fill="currentColor"/><path d="M32 89L19 110L40 100" fill="#46617e"/>`
 return `<div class="friend" id="f${i}" style="color:${color}"><svg viewBox="0 0 200 164">
 <defs><linearGradient id="metal${i}" x2=".28" y2="1"><stop stop-color="#fff"/><stop offset=".44" stop-color="#adc4d9"/><stop offset=".46" stop-color="#7693b4"/><stop offset=".8" stop-color="#465b7b"/><stop offset="1" stop-color="#15233b"/></linearGradient></defs>
 <g class="float" style="animation-delay:-${i*.8}s" stroke="#0a1122" stroke-width="3" stroke-linejoin="round">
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
const lessons=[[6,3],[8,3],[72,7]]
export function lesson(mode,beep){
 let moved=0,done=false,timer=null
 const [total,count]=lessons[mode]
 const fleet=total===72
 const unit=fleet?10:1
 const pack='<span class="pack">10</span>'
 $('people').classList.toggle('fleet',fleet)
 $('people').innerHTML=Array.from({length:count},(_,i)=>drone(i,fleet)).join('')
 $('pile').innerHTML=fleet?pack.repeat(count)+cargo().repeat(2):cargo().repeat(total)
 $('question').textContent=`${total} crystals for ${count} drones. How many per drone?`
 $('hint').textContent='Each round gives one item to every drone. How many full rounds can you make?'
 if(fleet){
  $('status').innerHTML='<span>72 = 7 × 10 + 2</span>'
  $('hint').textContent='Split 72 into 7 tens and 2 ones. Can the two loose crystals make another round?'
 }
 controls()
 return {step,auto,rejoin,stop:()=>clearInterval(timer)}
function controls(){
 const rest=total%count,q=Math.floor(total/count)
 $('formula').innerHTML=`${total} ÷ ${count} = <b>${done?q:'?'}</b>`+(done&&rest?' R '+rest:'')
 let html=button(icon('reset'),'start(0,'+mode+')','', 'aria-label="Restart"')
 if(done)html+=button(mode===lessons.length-1?'Missions →':'Next lesson →',mode===lessons.length-1?'start(1,0)':'start(0,'+(mode+1)+')','primary')
 else html+=button(icon('step')+'Step','step()','secondary')+button(timer?icon('pause')+'Pause':icon('play')+(moved?'Resume':'Divide'),'auto()','primary')
 $('actions').innerHTML=html
}
function fly(node,from){
 const to=node.getBoundingClientRect()
 animate(node,[{transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(1.2)`},{transform:'none'}],{duration:420,easing:'ease-in-out'})
}
function move(i){
 const node=$('pile').firstElementChild,from=node.getBoundingClientRect()
 $('g'+i).append(node);moved+=unit
 fly(node,from)
 $('num'+i).textContent=$('g'+i).childElementCount*unit
 if(fleet){
  $('status').innerHTML=`<span>72 − ${moved} = ${total-moved}</span>`
 }else if(moved%count===0){
  const remaining=total-moved
  $('status').innerHTML=`<span>Round ${moved/count} · ${remaining+count} − ${count} = ${remaining}</span>`
  animate($('status'),[{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1)'}],{duration:350})
 }
 beep(i%3*4)
}
function step(){clearInterval(timer);timer=null;tick()}
function auto(){if(timer){clearInterval(timer);timer=null}else{timer=setInterval(tick,850);tick()}controls()}
function tick(){
 if(moved===total-total%count){finish();return}
 move((moved/unit)%count)
 $('hint').textContent=fleet?'One pack per drone. Each pack moves 10 crystals at once.':moved%count?`One per drone. Give out ${count-moved%count} more to finish this round.`:`Round complete! Each drone has ${moved/count}. Enough for another round!`
 if(moved===total-total%count)finish()
 else controls()
}
function finish(){
 clearInterval(timer);timer=null;done=true;controls();beep(12)
 $('status').innerHTML='<span>Full rounds: '+Math.floor(total/count)+' · Remainder: '+total%count+'</span>'
 if(fleet)$('status').innerHTML='<span>72 − 7 × 10 = 2</span>'
 $('actions').insertAdjacentHTML('afterbegin',button('Check','rejoin()','secondary'))
 const r=total%count,q=Math.floor(total/count)
 if(r){
  for(let i=r;i<count;i++){
   const hole=document.createElement('span')
   hole.className='slot';hole.textContent='?'
   $('pile').append(hole)
   animate(hole,[{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1)'}],{duration:500})
  }
  $('question').textContent=`A full round needs ${count}. We are ${count-r} short.`
 }
 $('hint').textContent=`Each drone gets ${q}. `+(r?`The remainder is ${r}. That’s less than ${count}, so we stop. `:'Nothing left! ')+`${count} × ${q}${r?' + '+r:''} = ${total}.`
}
function rejoin(){
 document.querySelectorAll('.slot').forEach(n=>n.remove())
 $('actions').innerHTML=''
 const q=Math.floor(total/count),r=total%count
 let index=0
 $('question').textContent='Bring the cargo back. Will we get the starting number?'
 $('hint').textContent='Add each equal group back to the leftovers, one drone at a time.'
 function collect(){
  const nodes=[...$('g'+index).children]
  const positions=nodes.map(n=>n.getBoundingClientRect())
  $('pile').append(...nodes)
  nodes.forEach((n,j)=>fly(n,positions[j]))
  $('num'+index).textContent=0
  beep(8-index*3);index++
  $('status').innerHTML='<span>'+[...(r?[r]:[]),...Array(index).fill(q)].join(' + ')+' = '+(r+index*q)+'</span>'
  if(index===count){
   clearInterval(timer);timer=null
   $('question').textContent='All cargo recovered!'
   $('hint').textContent=`Check with multiplication. ${count} groups of ${q}${r?' plus '+r+' left over':''} gives ${count} × ${q}${r?' + '+r:''} = ${total}.`
   controls()
  }
 }
 timer=setInterval(collect,fleet?650:1100);collect()
}

}
