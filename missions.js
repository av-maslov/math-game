import {$,button,field,reducedMotion} from './ui.js'
import {tripProblem,choices} from './exercises.js?v=17'
import {laserBurst} from './effects.js?v=17'
import {updateFlight,tripMap,flyToPlanet} from './flight.js?v=17'

const weapons=[
 ['Pulse laser','#76faff'],['Ion blaster','#fa85f9'],['Plasma cannon','#ffce68'],
 ['Photon beam','#83f4a1'],['Nova laser','#ff807d'],['Starlight beam','#9dafff'],
 ['Comet blaster','#ffac64'],['Quasar cannon','#fd94c6'],['Aurora ray','#a1ffc2'],['Solar lance','#fff0ad']
]

export function mission(journey,feedback,refresh){
 const arena=$('arena')
 const {planet,armed,problem}=journey
 let timer,stopFlight,finished=false
 updateFlight(planet)
 tripMap(planet)
 if(planet===10){
  arena.innerHTML='<div class="task">Earth reached!</div>'
  $('actions').innerHTML=button('Play again','newTrip()','primary')
  return {stop(){}}
 }

 const [weapon,color]=weapons[planet]
 const {prompt,answer}=problem
 const asteroid='<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="#35285a" stroke="#987dca" stroke-width="3" d="M7 25h8V15h13V8h24v7h14v11h8v28h-9v12H52v7H26v-8H14v-9H7Z"/><path fill="#70558e" d="M16 25h12V15h24v8H35v10H16ZM51 51h14v12H51ZM16 49h10v12H16Z"/></svg>'
 const options=armed?choices(answer).map(n=>button(asteroid+'<strong>'+n+'</strong>',`fire(this,${n})`,'rock')).join(''):''
 arena.innerHTML=`
  <div class="phase">${armed?weapon:'Unlock the weapon'}</div>
  <div class="task">${prompt}</div>
  ${armed?`<div class="rocks">${options}</div>`:
   `<form id="console"><div class="lock" aria-hidden="true">▣</div>${field('answer',problem.remainder?'Remainder':'Access code')}<button class="primary" type="submit">Unlock</button></form>`}
  <div class="missionFeedback" aria-live="polite"></div>`
 $('actions').innerHTML=button('Hint','clue()','secondary')
 const note=arena.querySelector('.missionFeedback')

 function correct(target){
  if(finished)return
  finished=true
  arena.querySelectorAll('button,input').forEach(el=>el.disabled=true)
  $('actions').replaceChildren()
  if(!armed){
   feedback('unlock')
   arena.querySelector('.lock').classList.add('unlocked')
   note.textContent='Weapon unlocked'
   journey.armed=true
   journey.problem=tripProblem(planet,true)
   timer=setTimeout(refresh,650)
  }else{
   feedback('hit')
   laserBurst(arena,target,color)
   note.textContent='Course cleared'
   journey.planet++
   journey.armed=false
   journey.problem=journey.planet<10?tripProblem(journey.planet,false):null
   timer=setTimeout(()=>{
    stopFlight=flyToPlanet(arena,planet,journey.planet,refresh)
   },reducedMotion.matches?180:925)
  }
 }

 if(!armed)$('console').onsubmit=event=>{
  event.preventDefault()
  if(Number($('answer').value)===answer)correct()
  else{
   feedback('miss')
   note.textContent='Try again'
   $('answer').select()
  }
 }

 return {
  fire(target,number){
   if(finished)return
   if(number===answer)correct(target)
   else{
    target.disabled=true
    feedback('miss')
    note.textContent='Try again'
   }
  },
  clue(){
   note.textContent=problem.hint
  },
  stop(){clearTimeout(timer);stopFlight?.();arena.replaceChildren()}
 }
}
