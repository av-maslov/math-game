import {later,cancelJob,gameTime} from './clock.js?v=21'
import {$,reducedMotion} from './ui.js?v=21'

const worlds=[
 ['Solara',36],['Ember',14],['Glacia',188],['Zephyr',275],['Terra Nova',148],
 ['Aurelia',42],['Cobalt',222],['Lyra',324],['Viridia',90],['Indigo',248],['Earth',210]
]
function world(index){
 const [,hue]=worlds[index]
 const ringed=index%3===2&&index!==10
 const bands=Array.from({length:10},(_,i)=>{
  const y=2+i*11
  return `<path d="M-5 ${y}q30 ${(i+index)%7-3} 60 3t60 -1" stroke="${i%2?'#fff':'#111232'}" stroke-width="${2+(i*index)%7}" opacity=".${1+i%3}" fill="none"/>`
 }).join('')
 const craters=Array.from({length:13},(_,i)=>`<circle cx="${(index*7+31*i)%96}" cy="${(index*9+17*i)%97}" r="${2+(i*7+index)%9}" fill="#150e33" stroke="#fff" opacity=".18"/>`).join('')
 const earth='<path fill="#66c686" d="M9 10L45 4 41 18 29 24 32 35 21 41 23 54 43 61 39 71 26 86 23 66 13 54 1 43ZM56 21L72 5 103 20 85 48 72 36 57 42 74 53 60 82 48 64 43 48 55 38Z"/>'
 return `<svg class="world" viewBox="-25 -25 150 150" style="--hue:${hue}" aria-hidden="true">
 <defs>
 <clipPath id="disc${index}"><circle cx="50" cy="50" r="48"/></clipPath>
 <radialGradient id="shade${index}" cx="25%" cy="24%" r="80%">
 <stop stop-color="#fff" stop-opacity=".48"/><stop offset=".47" stop-color="#132359" stop-opacity=".08"/>
 <stop offset=".85" stop-color="#070b28" stop-opacity=".86"/><stop offset="1" stop-color="#020418"/>
 </radialGradient></defs>
 <g transform="rotate(${index===10?0:index*13%62-31} 50 50)">
 ${ringed?'<ellipse cx="50" cy="50" rx="70" ry="15" stroke="#bca9a2" stroke-width="6" fill="none"/>':''}
 <circle cx="50" cy="50" r="48" fill="hsl(${hue} 72% 54%)"/>
 <g clip-path="url(#disc${index})">${index===10?earth:index%3===1?craters:bands}</g>
 <circle cx="50" cy="50" r="48" fill="url(#shade${index})" stroke="hsl(${hue} 95% 78%)" stroke-width=".8"/>
 ${ringed?'<path d="M-20 50a70 15 0 0 0 140 0" fill="none" stroke="#ffdfa1" stroke-width="6"/><path d="M-23 50a73 20 0 0 0 146 0" fill="none" stroke="#fff"/>':''}
 </g></svg>`
}


function flightName(index){return worlds[index][0]}

function updateFlight(index,mission=false){
 const backdrop=$('flightBackdrop')
 const appearance=mission?'mission':'lesson'
 if(backdrop.dataset.planet!==String(index)||backdrop.dataset.appearance!==appearance){
  backdrop.innerHTML=mission?transitPlanet(index,'world'):world(index)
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

const planetArt=new Map()
function transitPlanet(index,role){
 const key=index+role
 if(!planetArt.has(key))planetArt.set(key,drawPlanet(index,role))
 return planetArt.get(key)
}
function drawPlanet(index,role){
 const color=index===10?'green':index%2?'red':'yellow'
 const terrain=Array.from({length:14},(_,i)=>
  `<rect x="${(index*13+i*29)%80+8}" y="${(i*i*7+index*17)%80+8}" width="${4+4*(i%3)}" height="4" fill="black"/>`).join('')
 const pattern=index===10
  ? '<path fill="black" d="M25 25l23-9 10 21-14 8 8 18-25 12-10-12 9-14-13-7zm45 11 19 7-6 28-23 13-7-13 12-10-4-10z"/>'
  : index%2
   ? '<g fill="black"><circle cx="32" cy="48" r="13"/><circle cx="69" cy="29" r="8"/><circle cx="58" cy="69" r="7"/></g>'
   : '<path stroke="black" stroke-width="3" d="M14 26l72-10M9 43l82-12M10 62l80-13M19 79l64-10"/>'
 return `<svg class="transit-planet ${role}" viewBox="0 0 100 100" aria-hidden="true">
  <clipPath id="transit-disc-${index}"><circle cx="50" cy="50" r="42"/></clipPath>
  <circle cx="50" cy="50" r="42" fill="${color}" stroke="${color}"/>
  <g clip-path="url(#transit-disc-${index})"> <g transform="rotate(${index===10?0:index*37} 50 50)">${pattern}</g>${index===10?'':terrain}</g>
 </svg>`
}

const cockpitFrame=`<svg class="cockpit-frame" viewBox="0 0 720 300" preserveAspectRatio="none" aria-hidden="true">
 <path d="M1 0H120L52 216L238 282H482L668 216L600 0H719V300H1Z" fill="black" stroke="white" stroke-width="2"/>
 <path d="M139 0L64 219M581 0L656 219M12 248H91L150 269H30ZM708 248H629L570 269H690Z" fill="none" stroke="lime" stroke-width="2"/>
 <path d="M330 109H313V126M390 109H407V126M313 161V178H330M407 161V178H390" stroke="lime" fill="none"/>
 <path d="M222 300L255 251H465L498 300Z" fill="black" stroke="white" stroke-width="2"/>
 <path d="M12 15H84M636 15H708" stroke="yellow" stroke-width="3"/>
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
  <svg class="orbit-brackets" viewBox="0 0 120 120" aria-hidden="true">
   <path d="M25 13H13v12m82-12h12v12m0 70v12H95m-70 0H13V95" fill="none" stroke="lime" stroke-width="2.5"/>
   <ellipse cx="60" cy="61" rx="57" ry="17" transform="rotate(-22 60 61)" fill="none" stroke="lime" stroke-dasharray="3 5"/>
   <circle cx="106" cy="38" r="3" fill="yellow"/>
  </svg>
  <div class="flight-route"><span>${flightName(from)}</span> <span aria-hidden="true">→</span> <b>${flightName(to)}</b></div>
  <div class="flight-readout" role="status">${still?'Orbit locked':'In flight'}</div>
  <div class="flight-throttle" aria-hidden="true"><i></i></div>
 </div>`

 const readout=arena.querySelector('.flight-readout')
 function lockOrbit(){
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
  cancelJob(braking)
  cancelJob(arrival)
  cancelJob(end)
  scene.classList.remove('in-transit')
  arena.classList.remove('orbit-locked')
 }
}
