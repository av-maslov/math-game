import {animate,reducedMotion} from './ui.js'

export function laserBurst(arena,target){
 if(reducedMotion.matches){
  target.classList.add('confirmed')
  return
 }
 const scene=arena.getBoundingClientRect()
 const rect=(target.offsetWidth?target:arena.querySelector('form')).getBoundingClientRect()
 const x=rect.left+rect.width/2-scene.left
 const y=rect.top+rect.height/2-scene.top
 const layer=document.createElement('div')
 layer.className='volley'
 layer.setAttribute('aria-hidden','true')
 arena.append(layer)
 function part(cls,left=x,top=y){
  const node=document.createElement('div')
  node.className=cls
  node.style.left=left+'px'
  node.style.top=top+'px'
  layer.append(node)
  return node
 }
 for(const side of [0,1]){
  const origin=scene.width*(side ? .94 : .06)
  const dx=x-origin,dy=y-scene.height
  const angle=Math.atan2(dy,dx)
  const distance=Math.hypot(dx,dy)
  const length=Math.min(135,distance*.55)
  const bolt=part('laser',origin,scene.height)
  bolt.style.width=length+'px'
  bolt.style.color=side?'#49edff':'#ff5166'
  const travel=d=>'rotate('+angle+'rad) translateX('+d+'px)'
  animate(bolt,[{transform:travel(-length),opacity:1},{transform:travel(distance-length),opacity:1}],{duration:245,delay:side*45,easing:'ease-in'})
 }
 const ring=part('shock')
 const wave=animate(ring,[{opacity:1,transform:'scale(.1)'},{opacity:0,transform:'scale(2.4)'}],{duration:660,delay:245,easing:'ease-out'})
 for(let i=0;i<10;i++){
  const spark=part('spark')
  const direction='rotate('+i*36+'deg)'
  spark.style.color=['#ffe98f','#fff','#65faff'][i%3]
  animate(spark,[{transform:direction,opacity:1},{transform:direction+' translateX('+(55+Math.random()*90)+'px) scaleX(.2)',opacity:0}],{delay:245,duration:350+Math.random()*300,easing:'ease-out'})
 }
 if(target.classList.contains('rock')){
  target.style.animationPlayState='paused'
  animate(target,[{opacity:1,scale:1,filter:'brightness(3)'},{opacity:0,scale:.1}],{delay:245,duration:420,fill:'forwards'})
 }
 if(wave)wave.onfinish=()=>layer.remove()
 else layer.remove()
}

const worlds=[
 ['Solara',36],['Ember',14],['Glacia',188],['Zephyr',275],['Terra Nova',148],
 ['Aurelia',42],['Cobalt',222],['Lyra',324],['Viridia',90],['Indigo',248],
 ['Helios',23],['Opal',169],['Rubra',349],['Cirrus',202],['Vesper',289],['Earth',210]
]
function world(index,role){
 const [,hue]=worlds[index]
 const ringed=index%3===2&&index!==15
 const bands=Array.from({length:10},(_,i)=>{
  const y=2+i*11
  return `<path d="M-5 ${y}q30 ${(i+index)%7-3} 60 3t60 -1" stroke="${i%2?'#fff':'#111232'}" stroke-width="${2+(i*index)%7}" opacity=".${1+i%3}" fill="none"/>`
 }).join('')
 const craters=Array.from({length:13},(_,i)=>`<circle cx="${(index*7+31*i)%96}" cy="${(index*9+17*i)%97}" r="${2+(i*7+index)%9}" fill="#150e33" stroke="#fff" opacity=".18"/>`).join('')
 const earth='<path fill="#66c686" d="M9 10L45 4 41 18 29 24 32 35 21 41 23 54 43 61 39 71 26 86 23 66 13 54 1 43ZM56 21L72 5 103 20 85 48 72 36 57 42 74 53 60 82 48 64 43 48 55 38Z"/>'
 return `<svg class="world ${role}" viewBox="-25 -25 150 150" style="--hue:${hue}" aria-hidden="true">
 <defs>
 <clipPath id="disc${index}"><circle cx="50" cy="50" r="48"/></clipPath>
 <radialGradient id="shade${index}" cx="25%" cy="24%" r="80%">
 <stop stop-color="#fff" stop-opacity=".48"/><stop offset=".47" stop-color="#132359" stop-opacity=".08"/>
 <stop offset=".85" stop-color="#070b28" stop-opacity=".86"/><stop offset="1" stop-color="#020418"/>
 </radialGradient></defs>
 <g transform="rotate(${index===15?0:index*13%62-31} 50 50)">
 ${ringed?'<ellipse cx="50" cy="50" rx="70" ry="15" stroke="#bca9a2" stroke-width="6" fill="none"/>':''}
 <circle cx="50" cy="50" r="48" fill="hsl(${hue} 72% 54%)"/>
 <g clip-path="url(#disc${index})">${index===15?earth:index%3===1?craters:bands}</g>
 <circle cx="50" cy="50" r="48" fill="url(#shade${index})" stroke="hsl(${hue} 95% 78%)" stroke-width=".8"/>
 ${ringed?'<path d="M-20 50a70 15 0 0 0 140 0" fill="none" stroke="#ffdfa1" stroke-width="6"/><path d="M-23 50a73 20 0 0 0 146 0" fill="none" stroke="#fff"/>':''}
 </g></svg>`
}

export function showRoute(arena,sector){
 const map=document.createElement('div')
 map.className='route'
 const stars=Array.from({length:58},(_,i)=>`M${(i*137)%1200} ${(i*73)%280}h${i%4?2:22}`).join('')
 const stops=Array.from({length:15},(_,i)=>`<span class="stop ${i<sector?'visited':''}"></span>`).join('')
 map.innerHTML=`
 <svg class="streaks" viewBox="0 0 1200 280" preserveAspectRatio="none" aria-hidden="true"><path d="${stars}" stroke="#b7eaff" stroke-width="1.5"/></svg>
 ${world(sector-1,'origin')}${world(sector,'arrival')}
 <div class="itinerary" role="status"><span>${worlds[sector-1][0]}</span> → <b>${worlds[sector][0]}</b></div>
 <div class="flight">
 <svg viewBox="0 0 190 90" aria-hidden="true">
  <defs><linearGradient id="exhaust"><stop stop-color="#23dcff" stop-opacity="0"/><stop offset="1" stop-color="#77faff"/></linearGradient></defs>
  <path d="M0 45L85 31V59Z" fill="url(#exhaust)"/><path d="M40 45L80 39V51Z" fill="#fff"/>
  <path d="M140 40L68 3L92 43L68 87L140 50Z" fill="#6283b2" stroke="#e1faff" stroke-width="2"/>
  <path d="M73 30L132 27L186 45L132 63L73 60L83 45Z" fill="#f3faff"/>
  <path d="M78 53L186 45L132 63L73 60Z" fill="#8da7ce"/>
  <path d="M125 33L153 45L125 50L113 42Z" fill="#046083" stroke="#36daff" stroke-width="2"/>
  <path d="M78 31H94V59H78L84 45Z" fill="#ffb332"/>
 </svg></div>
 <div class="distance"><span>${sector===15?'Home base reached!':'Route progress'}</span> <b>${sector} / 15</b></div>
 <div class="track">${stops}</div>`
 arena.replaceChildren(map)
 const timing={duration:1850,easing:'cubic-bezier(.42,0,.24,1)'}
 const fly=(selector,...values)=>animate(map.querySelector(selector),values.map(transform=>({transform})),timing)
 fly('.origin','translateX(48%) scale(1.6)','translateX(-20%) scale(.8)','translateX(-76%) scale(.35)')
 fly('.arrival','translateX(60%) scale(.13)','translateX(28%) scale(.35)','none')
 fly('.flight','translateX(-56%) scale(.63) rotate(-10deg)','translate(0,-12%) scale(1.18)','translateX(36%) scale(.62) rotate(9deg)')
 fly('.streaks','translateX(0)','translateX(-50%)')
 animate(map.querySelectorAll('.visited')[sector-1],
  [{transform:'scale(1)'},{transform:'scale(1.7)'},{transform:'scale(1)'}],{delay:1480,duration:450})
}
