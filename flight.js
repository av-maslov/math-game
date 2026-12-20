import {transfers,trajectoryPanel} from './trajectory.js?v=27'
import {later,cancelJob,gameTime} from './clock.js?v=27'
import {$,reducedMotion} from './ui.js?v=27'

// The ten legs include two dwarf planets and Earth's Moon.
const worlds=['Pluto', 'Neptune', 'Uranus', 'Saturn', 'Jupiter', 'Ceres', 'Mars', 'Mercury', 'Venus', 'Moon', 'Earth']
const photos={
 Pluto:'worlds/Pluto.webp',
 Neptune:'worlds/Neptune.webp',
 Uranus:'worlds/Uranus.webp',
 Saturn:'worlds/Saturn.webp',
 Jupiter:'worlds/Jupiter.webp',
 Ceres:'worlds/Ceres.webp',
 Mars:'worlds/Mars.webp',
 Mercury:'worlds/Mercury.webp',
 Venus:'worlds/Venus.webp',
 Moon:'worlds/Moon.webp',
 Earth:'worlds/Earth.webp',
 Eros:'worlds/Eros.webp',
 Ida:'worlds/Ida.webp',
}
function flightName(index){return worlds[index]}

function transitPlanet(index,role){
 const name=flightName(index)
 const cls=role==='world'?role:'transit-planet '+role
 return `<img class="${cls}" data-world="${name}" src="${photos[name]}" alt="" draggable="false">`
}

// Each rock accelerates out from the vanishing point on its own trajectory.
const debris=[[-6,-2,0.35,2.1],[5,1.4,.75,1.8],[-4,2,1.2,2.3],[6,-2,1.65,2.35],
 [-6,-.6,2.2,2.15],[4,2.4,2.65,1.8],[-5,1,3.05,2.3],[6,-1.7,3.6,2.1]]
function asteroidPass(leg){
 return debris.map(([x,y,delay,duration],i)=>{
  const src=photos[(i+leg)%3?'Eros':'Ida']
  const angle=(leg*41+i*77)%360
  return `<img class="flyby" src="${src}" alt="" style="--dx:${x*100}%;--dy:${y*100}%;--angle:${angle}deg;animation-delay:${delay}s;animation-duration:${duration}s">`
 }).join('')
}

function updateFlight(index,mission=false){
 const backdrop=$('flightBackdrop')
 const appearance=mission?'mission':'lesson'
 if(backdrop.dataset.planet!==String(index)||backdrop.dataset.appearance!==appearance){
  backdrop.innerHTML=transitPlanet(index,'world')
  backdrop.dataset.planet=index
  backdrop.dataset.appearance=appearance
 }
 if(mission&&!$('missionCanopy')){
  const canopy=document.createElement('div')
  canopy.id='missionCanopy'
  canopy.innerHTML=cockpitFrame
  $('arena').before(canopy)
 }
}

function tripMap(index){
 if($('tripMap').dataset.index===String(index))return
 $('tripMap').dataset.index=index
 const points=[[11,59],[35,63],[53,44],[29,34],[51,18],[76,12],[99,20],[96,41],[116,54],[139,36],[152,13]]
 const path=points.map(point=>point.join(',')).join(' ')
 const dots=points.map(([x,y],i)=>`<circle class="${i===index?'here':i<index?'visited':''}" cx="${x}" cy="${y}" r="${i===index?5:3}"/>`).join('')
 $('tripMap').innerHTML=`<svg viewBox="0 0 165 73" aria-hidden="true"><polyline points="${path}"/>${dots}</svg><b>${index} / 10</b>`
}

export {flightName,updateFlight,tripMap}

const FLIGHT_DURATION=7200
const ORBIT_LOCK_AT=5800
const starTrails=Array.from({length:3},(_,layer)=>
 Array.from({length:27},(_,i)=>{
  const angle=i*2.399963+layer*.87
  const radius=25+(i*53+layer*23)%425
  const x=Math.cos(angle),y=Math.sin(angle)
  const length=2+radius*.09
  return `M${(360+x*radius).toFixed(1)} ${(144+y*radius).toFixed(1)}l${(x*length).toFixed(1)} ${(y*length).toFixed(1)}`
 }).join('')
).map(d=>`<path d="${d}"/>`).join('')

const cockpitFrame=`<svg class="cockpit-frame" viewBox="0 0 720 300" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="canopy" x2="0" y2="1"><stop stop-color="#453569"/><stop offset=".18" stop-color="#211936"/><stop offset=".85" stop-color="#17122d"/><stop offset="1" stop-color="#392953"/></linearGradient></defs>
 <path d="M0 0H98Q86 40 56 194Q50 221 76 229L220 276H500L644 229Q670 221 664 194L622 0H720V300H0Z" fill="url(#canopy)" stroke="#77679c" stroke-width="3"/>
 <path d="M105 0L91 61M615 0L629 61M70 235L144 259M650 235L576 259" fill="none" stroke="#78ffe4" stroke-linecap="round" stroke-width="2"/>
 <path d="M190 300Q220 253 260 253H460Q500 253 530 300" fill="#17112c" stroke="#685087" stroke-width="3"/>
</svg>`

export function flyToPlanet(arena,from,to,refresh,quick){
 const scene=arena.closest('.scene')
 const still=reducedMotion.matches||quick
 scene.classList.add('in-transit')
 arena.innerHTML=`
 <div class="cockpit-flight${still?' still':''}">
  <svg class="flight-stream" viewBox="0 0 720 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${starTrails}</svg>
  ${transitPlanet(from,'departure')}
  ${transitPlanet(to,'destination')}
  ${still?'':'<div class="windshield">'+asteroidPass(from)+'</div>'}
  <svg class="orbit-brackets" viewBox="0 0 120 120" aria-hidden="true">
   <path d="M25 13H13v12m82-12h12v12m0 70v12H95m-70 0H13V95" fill="none" stroke="#78ffe4" stroke-width="2.5"/>
   <ellipse cx="60" cy="61" rx="57" ry="17" transform="rotate(-22 60 61)" fill="none" stroke="#78ffe4" stroke-dasharray="3 5"/>
   <circle cx="106" cy="38" r="3" fill="#ffdf75"/>
  </svg>
  ${trajectoryPanel(from)}
  <div class="flight-route"><span>${flightName(from)}</span> <span aria-hidden="true">→</span> <b>${flightName(to)}</b></div>
  <div class="flight-readout" role="status">${still?'Orbit locked':'In flight'}</div>
  <div class="flight-throttle" aria-hidden="true"><i></i></div>
 </div>`

 const readout=arena.querySelector('.flight-readout')
 const {points,days}=transfers[from]
 const craft=arena.querySelector('.craft')
 const velocity=arena.querySelector('.velocity')
 const elapsed=arena.querySelector('.elapsed')
 const frames=points.map(({x,y},i)=>{
  const prev=points[Math.max(0,i-1)],next=points[Math.min(points.length-1,i+1)]
  const heading=Math.atan2(next.y-prev.y,next.x-prev.x)
  return {transform:`translate(${x}px,${y}px) rotate(${heading}rad)`}
 })
 const start=gameTime()
 let telemetry
 if(still)craft.style.transform=frames.at(-1).transform
 else craft.animate(frames,{duration:ORBIT_LOCK_AT,fill:'forwards'})
 function display(fraction){
  velocity.textContent=points[Math.round(fraction*(points.length-1))].speed.toFixed(1)
  elapsed.textContent=(fraction*days).toFixed(days<10?1:0)
 }
 function updateTelemetry(){
  display(Math.min(1,(gameTime()-start)/ORBIT_LOCK_AT))
  telemetry=later(updateTelemetry,125)
 }
 if(!still)updateTelemetry()
 function lockOrbit(){
  cancelJob(telemetry)
  display(1)
  arena.classList.add('orbit-locked')
  readout.textContent='Orbit locked'
  $('title').textContent=flightName(to)
  tripMap(to)
 }
 if(still)lockOrbit()
 const braking=still?null:later(()=>{readout.textContent='Braking'},4550)
 const arrival=still?null:later(lockOrbit,ORBIT_LOCK_AT)
 const end=later(refresh,still?650:FLIGHT_DURATION)
 return ()=>{
  cancelJob(telemetry)
  cancelJob(braking)
  cancelJob(arrival)
  cancelJob(end)
  scene.classList.remove('in-transit')
  arena.classList.remove('orbit-locked')
 }
}
