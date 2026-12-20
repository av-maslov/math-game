import {$,button,field,reducedMotion} from './ui.js'
import {tripProblem,choices} from './exercises.js?v=18'
import {laserBurst} from './effects.js?v=18'
import {updateFlight,tripMap,flyToPlanet} from './flight.js?v=18'

const weapons=[
 ['Pulse laser','lime'],['Ion blaster','red'],['Plasma cannon','yellow'],
 ['Photon beam','lime'],['Nova laser','red'],['Starlight beam','yellow'],
 ['Comet blaster','yellow'],['Quasar cannon','red'],['Aurora ray','lime'],['Solar lance','yellow']
]

export function mission(journey,feedback,refresh){
 const arena=$('arena')
 const {planet,armed,problem}=journey
 let timer,stopFlight,finished=false
 updateFlight(planet,true)
 tripMap(planet)
 if(planet===10){
  arena.innerHTML='<div class="task">Earth reached!</div>'
  $('actions').innerHTML=button('Play again','newTrip()','primary')
  return {stop(){}}
 }

 const [weapon,color]=weapons[planet]
 const {prompt,answer}=problem
 const asteroid='<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="black" stroke="white" stroke-width="3" d="M7 25h8V15h13V8h24v7h14v11h8v28h-9v12H52v7H26v-8H14v-9H7Z"/><path fill="white" d="M16 25h12V15h24v8H35v10H16ZM51 51h14v12H51ZM16 49h10v12H16Z"/></svg>'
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
   note.dataset.result='success'
   note.textContent='Weapon unlocked'
   journey.armed=true
   journey.problem=tripProblem(planet,true)
   timer=setTimeout(refresh,650)
  }else{
   feedback('hit')
   laserBurst(arena,target,color)
   note.dataset.result='success'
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
   note.dataset.result='error'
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
    note.dataset.result='error'
   note.textContent='Try again'
   }
  },
  clue(){
   delete note.dataset.result
   note.textContent=problem.hint
  },
  stop(){clearTimeout(timer);stopFlight?.();arena.replaceChildren()}
 }
}
