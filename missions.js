import {$,button,reducedMotion} from './ui.js?v=19'
import {tripProblem,choices} from './exercises.js?v=19'
import {laserBurst} from './effects.js?v=19'
import {updateFlight,tripMap,flyToPlanet} from './flight.js?v=19'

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
 const options=choices(answer).map(n=>{
  const label=armed?asteroid+'<strong>'+n+'</strong>':String(n)
  return button(label,`choose(this,${n})`,armed?'rock':'accessChoice')
 }).join('')
 arena.innerHTML=`
  <div class="phase">${armed?weapon:problem.remainder?'Find the remainder':'Unlock the weapon'}</div>
  <div class="task">${prompt}</div>
  <div class="${armed?'rocks':'accessChoices'}">${options}</div>
  <div class="missionFeedback" aria-live="polite"></div>`
 $('actions').innerHTML=button('Hint','clue()','secondary')
 const note=arena.querySelector('.missionFeedback')

 function correct(target){
  if(finished)return
  finished=true
  arena.querySelectorAll('button').forEach(el=>el.disabled=true)
  $('actions').replaceChildren()
  if(!armed){
   feedback('unlock')
   target.classList.add('accepted')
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

 return {
  choose(target,number){
   if(finished||target.disabled)return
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
