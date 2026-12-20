import {later,cancelJob,gameTime} from './clock.js?v=22'
import {$,button,reducedMotion} from './ui.js?v=22'
import {guide} from './guide.js?v=22'
import {stats,record,isBoss} from './progress.js?v=22'
import {laserBurst} from './effects.js?v=22'
import {updateFlight,tripMap,flyToPlanet} from './flight.js?v=22'

const objectives=['Power the drones','Charge the laser','Break the shields','Recover energy','Repair the ship','Defend the base','Power the reactor','Clear the belt','Final battle','Return to Earth']
const weapons=[
 ['Pulse laser','lime'],['Rocket launcher','red'],['Plasma cannon','yellow'],
 ['Photon beam','lime'],['Nova laser','red'],['Starlight beam','yellow'],
 ['Comet blaster','yellow'],['Quasar cannon','red'],['Aurora ray','lime'],['Solar lance','yellow']
]

export {weapons}
export function mission(journey,feedback,refresh){
 const arena=$('arena')
 const {planet,armed,problem}=journey
 const {mode}=journey
 const secret=mode===0&&armed&&journey.combo>=5&&journey.combo%5===0
 const startTime=gameTime()
 const remaining=()=>journey.remaining-(gameTime()-startTime)
 let timer,clock,stopFlight,finished=false
 updateFlight(planet,true)
 if(!mode)tripMap(planet)
 function status(){
  const extra=['', '♥'.repeat(journey.lives),Math.max(0,Math.ceil((remaining())/1000))+' s','× '+journey.table,journey.solved+' / 10'][mode]
  $('formula').textContent=extra+'  ★ '+journey.stars+'   ×'+journey.combo
 }
 status()
 if(journey.done){
  arena.innerHTML=`<div class="landing">${!mode?'<div class="lander">▲</div>':''}<b>${!mode&&planet===10?'Earth reached!':mode===1?'Game over':mode===2?'Time up':'Mission complete!'}</b>
  <div><span>Solved</span> ${journey.solved}　★ ${journey.stars}</div>
  <div><span>First try</span> ${journey.clean} / ${journey.attempts}</div></div>`
  $('actions').innerHTML=(mode===4||journey.replay!=null)?button('Modes','menu()','primary'):button('Play again','newTrip()','primary')
  return {stop(){}}
 }
 function expired(){
  if(mode!==2||remaining()>0)return false
  journey.done=true
  refresh()
  return true
 }
 function tickClock(){
  if(!expired()){status();clock=later(tickClock,1000)}
 }
 if(mode===2)clock=later(tickClock,Math.max(1,remaining()%1000||1000))
 const boss=isBoss(journey)&&armed
 const loadout=()=>weapons[mode?journey.solved%3:stats.equipped??planet]
 const [weapon,color]=loadout()
 const {prompt}=problem
 const asteroid='<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="#66568f" stroke="#ae96d7" stroke-width="2" d="M6 28Q8 16 24 11L43 5Q64 7 72 26L76 49Q70 72 42 76L19 69Q3 64 6 28Z"/><path fill="#41355e" d="M7 46Q27 77 73 43Q66 76 40 74L19 67Q8 63 7 46"/><g fill="#423460" stroke="#9582ba"><circle cx="27" cy="21" r="7"/><circle cx="55" cy="17" r="4"/><circle cx="60" cy="61" r="5"/></g></svg>'
 const alien='<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="#71376c" stroke="#ff849e" stroke-width="2" d="M4 10L22 18Q40 6 58 18L76 10L70 57Q40 92 10 57Z"/><path fill="#ffb5a4" d="M14 22L36 28Q17 36 14 22M66 22L44 28Q63 36 66 22"/></svg>'
 const symbols=['&lt;','=','&gt;']
 const emblem=['◆','ϟ','▥','◆','✚','◈','☢','✦','☠','▲'][planet]
 const module=`<svg viewBox="0 0 80 80" aria-hidden="true"><path fill="#292143" stroke="#8d7cb9" stroke-width="2" d="M4 30Q4 18 16 18H64Q76 18 76 30V57Q76 70 63 70H17Q4 70 4 57Z"/><circle cx="40" cy="17" r="13" fill="#40305d" stroke="#9382be"/><text x="40" y="23" text-anchor="middle" fill="#78ffe4" font-size="16">${emblem}</text></svg>`
 const options=problem.options.map(n=>{
  const value=problem.kind==='compare'?symbols[n]:n
  const label=armed?(boss||secret?alien:mode||planet===7?asteroid:module)+'<strong>'+value+'</strong>':String(value)
  return button(label,`choose(this,${n})`,armed?'rock':'accessChoice',journey.misses.includes(n)?'disabled':'')
 }).join('')
 const phase=problem.kind==='compare'?'Compare':problem.kind==='repair'?'Correct the error':problem.remainder?'Find the remainder':mode?weapon:armed?objectives[planet]:'Unlock the weapon'
 arena.innerHTML=`
  <div class="radar" aria-hidden="true"></div>
  <div class="phase">${secret?'<span>Secret raid</span> ★ ':''}${boss?'<span>'+objectives[planet]+'</span> '+ '■'.repeat(3-journey.hits):'<span>'+phase+'</span>'}</div>
  <div class="task${prompt.length>11?' wide':''}">${prompt}</div>
  <div class="${armed?'rocks':'accessChoices'}">${options}</div>
  <div class="missionFeedback" aria-live="polite"></div>`
 $('actions').innerHTML=button('Hint','clue()','secondary')
 const note=arena.querySelector('.missionFeedback')
 if(!mode){
  const hud=document.createElement('div')
  hud.className='gear'
  hud.innerHTML='<span>'+weapon+'</span><div>'+'▰'.repeat(stats.weapons.length)+'</div>'+
    '<div class="systems">' + (boss?'▣'.repeat(3-journey.hits):emblem)+'</div>'
  arena.append(hud)
  if(armed&&stats.weapons.length>=2&&!journey.misses.length&&journey.scanned==null){
   $('actions').insertAdjacentHTML('afterbegin',button('Scan','scan()','secondary'))
  }
 }
 if(journey.scanned!=null)arena.querySelectorAll('button')[journey.scanned].disabled=true
 function explain(){
  note.dataset.result='solution'
  arena.querySelector('.task').innerHTML=guide(problem)
  arena.classList.add('teaching')
  note.textContent=problem.prompt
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
   note.innerHTML='<span>Weapon unlocked</span> · <span>'+weapons[planet][0]+'</span>'
   timer=later(refresh,650)
  }else{
   feedback('shot')
   laserBurst(arena,target,loadout()[1])
   const gain=' +'+journey.reward+' ★'
   note.textContent=journey.planet!==planet?'★'.repeat(journey.rating)+'  / '+gain:gain
   if(!mode)arena.querySelector('.gear')?.classList.add('powered')
   timer=later(()=>{
    if(planet===journey.planet)return refresh()
    feedback('engine')
    stopFlight=flyToPlanet(arena,planet,journey.planet,refresh,stats.quick)
   },reducedMotion.matches?180:mode===2?350:925)
  }
 }
 return {
  equip(){
   const label=arena.querySelector('.gear span')
   if(label)label.textContent=loadout()[0]
  },
  scan(){
   if(finished||journey.scanned!=null||journey.misses.length)return
   const index=problem.options.findIndex(n=>n!==problem.answer)
   journey.scanned=index
   arena.querySelectorAll('button')[index].disabled=true
   feedback('select')
   $('actions').firstElementChild.remove()
  },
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
    if(!reducedMotion.matches)arena.animate([{transform:'translateX(-4px)',boxShadow:'inset 0 0 0 4px #ff849e'},{transform:'translateX(4px)'},{transform:'none',boxShadow:'inset 0 0 0 2px #78ffe4'}],320)
    if(journey.misses.length===2)explain()
    $('actions').querySelector('[onclick="scan()"]')?.remove()
    if(journey.done){finished=true;timer=later(refresh,600)}
   }
  },
  clue(){
   if(journey.misses.length===2)return explain()
   delete note.dataset.result
   note.textContent=problem.hint
  },
  stop(){if(mode===2)journey.remaining=remaining();cancelJob(clock);arena.classList.remove('teaching');cancelJob(timer);stopFlight?.();arena.replaceChildren()}
 }
}
