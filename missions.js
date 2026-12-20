import {$,button,reducedMotion} from './ui.js?v=20'
import {record,isBoss} from './progress.js?v=20'
import {laserBurst} from './effects.js?v=20'
import {updateFlight,tripMap,flyToPlanet} from './flight.js?v=20'

const weapons=[
 ['Pulse laser','lime'],['Rocket launcher','red'],['Plasma cannon','yellow'],
 ['Photon beam','lime'],['Nova laser','red'],['Starlight beam','yellow'],
 ['Comet blaster','yellow'],['Quasar cannon','red'],['Aurora ray','lime'],['Solar lance','yellow']
]

export function mission(journey,feedback,refresh){
 const arena=$('arena')
 const {planet,armed,problem}=journey
 const {mode}=journey
 let timer,clock,stopFlight,finished=false
 updateFlight(planet,true)
 if(!mode)tripMap(planet)
 function status(){
  const extra=['', '♥'.repeat(journey.lives),Math.max(0,Math.ceil((journey.deadline-Date.now())/1000))+' s','× '+journey.table,journey.solved+' / 10'][mode]
  $('formula').textContent=extra+'  ★ '+journey.stars+'   ×'+journey.combo
 }
 status()
 if(journey.done){
  arena.innerHTML=`<div class="landing">${!mode?'<div class="lander">▲</div>':''}<b>${!mode?'Earth reached!':mode===1?'Game over':mode===2?'Time up':'Mission complete!'}</b>
  <div><span>Solved</span> ${journey.solved}　★ ${journey.stars}</div>
  <div><span>First try</span> ${journey.clean} / ${journey.solved}</div></div>`
  $('actions').innerHTML=mode===4?button('Modes','menu()','primary'):button('Play again','newTrip()','primary')
  return {stop(){}}
 }
 function expired(){
  if(mode!==2||Date.now()<journey.deadline)return false
  journey.done=true
  refresh()
  return true
 }
 if(mode===2)clock=setInterval(()=>{if(!expired())status()},250)
 const boss=isBoss(journey)&&armed
 const [weapon,color]=weapons[mode?journey.solved%3:planet]
 const {prompt}=problem
 const asteroid='<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="black" stroke="white" stroke-width="3" d="M7 25h8V15h13V8h24v7h14v11h8v28h-9v12H52v7H26v-8H14v-9H7Z"/><path fill="white" d="M16 25h12V15h24v8H35v10H16ZM51 51h14v12H51ZM16 49h10v12H16Z"/></svg>'
 const alien='<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="red" d="M5 22h10V10h8v12h34V10h8v12h10v40H62v10H49V60H31v12H18V62H5Z"/><path fill="yellow" d="M16 27h15v6H16zm33 0h15v6H49z"/></svg>'
 const options=problem.options.map(n=>{
  const label=armed?(boss?alien:asteroid)+'<strong>'+n+'</strong>':String(n)
  return button(label,`choose(this,${n})`,armed?'rock':'accessChoice',journey.misses.includes(n)?'disabled':'')
 }).join('')
 const phase=problem.remainder?'Find the remainder':armed?weapon:'Unlock the weapon'
 arena.innerHTML=`
  <div class="radar" aria-hidden="true"></div>
  <div class="phase">${boss?'<span>Boss</span> '+'■'.repeat(3-journey.hits):phase}</div>
  <div class="task">${prompt}</div>
  <div class="${armed?'rocks':'accessChoices'}">${options}</div>
  <div class="missionFeedback" aria-live="polite"></div>`
 $('actions').innerHTML=button('Hint','clue()','secondary')
 const note=arena.querySelector('.missionFeedback')
 function explain(){
  note.dataset.result='solution'
  const parts=problem.explanation.split(' = ')
  note.innerHTML=parts[0]+' = <b>'+parts[1]+'</b>'
  if(!reducedMotion.matches)note.querySelector('b').animate([{opacity:0},{opacity:1}],{delay:650,duration:350,fill:'backwards'})
  if(!reducedMotion.matches)note.animate([{transform:'scale(.7)'},{transform:'scale(1)'}],350)
 }
 if(journey.misses.length===2)explain()
 function correct(target){
  finished=true
  arena.querySelectorAll('button').forEach(el=>el.disabled=true)
  $('actions').replaceChildren()
  note.dataset.result='success'
  if(!armed){
   feedback('unlock')
   target.classList.add('accepted')
   note.textContent='Weapon unlocked'
   timer=setTimeout(refresh,650)
  }else{
   feedback('shot')
   laserBurst(arena,target,color)
   note.textContent=journey.combo&&journey.combo%3===0?'Combo +1 ★':journey.planet===planet?'Direct hit!':'Course cleared'
   timer=setTimeout(()=>{
    if(planet===journey.planet)return refresh()
    feedback('engine')
    stopFlight=flyToPlanet(arena,planet,journey.planet,refresh)
   },reducedMotion.matches?180:mode===2?350:925)
  }
 }
 return {
  choose(target,number){
   if(finished||target.disabled||expired())return
   const ok=record(journey,number)
   status()
   if(ok)correct(target)
   else{
    target.disabled=true
    feedback('miss')
    note.dataset.result='error'
    note.textContent='Try again'
    if(!reducedMotion.matches)arena.animate([{transform:'translateX(-4px)',boxShadow:'inset 0 0 0 4px red'},{transform:'translateX(4px)'},{transform:'none',boxShadow:'inset 0 0 0 2px lime'}],320)
    if(journey.misses.length===2)explain()
    if(journey.done){finished=true;timer=setTimeout(refresh,600)}
   }
  },
  clue(){
   if(journey.misses.length===2)return explain()
   delete note.dataset.result
   note.textContent=problem.hint
  },
  stop(){clearInterval(clock);clearTimeout(timer);stopFlight?.();arena.replaceChildren()}
 }
}
