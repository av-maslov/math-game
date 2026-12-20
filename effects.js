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

// Fixed canopy and instrument panel, with motion confined to the view outside.
function cockpit(){
 const lights=Array.from({length:7},(_,i)=>
  `<rect x="${66+18*i}" y="327" width="12" height="8" fill="${i<5?'#5affda':'#ffc554'}"/>`).join('')
 const bars=Array.from({length:10},(_,i)=>
  `<rect x="${238+9*i}" y="${349-i*3}" width="5" height="${6+i*3}" fill="${i<8?'#29dfea':'#ffc241'}"/>`).join('')
 return `<svg class="canopy" viewBox="0 0 1000 380" preserveAspectRatio="none" aria-hidden="true">
 <defs>
 <linearGradient id="titanium" x2="0" y2="1"><stop stop-color="#526783"/><stop offset=".18" stop-color="#1b2a42"/><stop offset=".55" stop-color="#0f182b"/><stop offset="1" stop-color="#050913"/></linearGradient>
 <g id="strut">
 <path d="M0 0H212L65 288L0 306V267L36 259L147 0Z" fill="#060d1b" stroke="#7186a4" stroke-width="3"/>
 <path d="M156 0H192L49 279L0 292V277L43 264Z" fill="url(#titanium)"/>
 <path d="M200 6L65 269M20 24H129" stroke="#93dfff" stroke-width="2"/>
 <path d="M161 44L148 70M143 80L130 106M125 116L112 142" stroke="#ffca55" stroke-width="5"/>
 <path d="M0 266L201 298L221 315L348 301L374 380H0Z" fill="url(#titanium)" stroke="#4b6486" stroke-width="4"/>
 <path d="M26 292L180 310L215 364H39Z" fill="#051322" stroke="#395f79" stroke-width="3"/>
 ${lights}${bars}
 <path d="M59 347H167M17 276L130 294" stroke="#31d4ff" stroke-width="3"/>
 </g></defs>
 <path d="M0 0H1000V19L720 9H280L0 19Z" fill="url(#titanium)"/>
 <use href="#strut"/><use href="#strut" transform="translate(1000 0) scale(-1 1)"/>
 <path d="M324 380L360 295L389 281H611L640 295L676 380Z" fill="url(#titanium)" stroke="#7193ad" stroke-width="3"/>
 <path d="M345 380L376 302H624L655 380Z" fill="#041224" stroke="#236682" stroke-width="2"/>
 <g fill="none" stroke="#70ebff" opacity=".8" stroke-width="2">
 <path d="M362 107H332V138M668 138V107H638M332 205V236H362M638 236H668V205"/>
 <path d="M282 132H306M293 152H306M274 172H306M293 192H306M282 212H306M694 132H718M694 152H707M694 172H726M694 192H707M694 212H718"/>
 </g></svg>`
}
export function showRoute(arena,sector){
 const map=document.createElement('div')
 map.className='route'
 const stars=Array.from({length:150},(_,i)=>{
  const a=i*2.39996,r=18+(i*137)%540
  const x=Math.cos(a),y=Math.sin(a)
  const length=2+(i%6)*.02*r
  return `M${500+x*r} ${170+y*r}l${x*length} ${y*length}`
 }).join('')
 const stops=Array.from({length:15},(_,i)=>`<span class="stop ${i<sector?'visited':''}"></span>`).join('')
 map.innerHTML=`
 <svg class="warp" viewBox="0 0 1000 380" preserveAspectRatio="none" aria-hidden="true"><path d="${stars}" stroke="#c4f7ff" stroke-width="1.5" stroke-linecap="round"/></svg>
 ${world(sector,'arrival')}
 ${cockpit()}
 <div class="itinerary" role="status"><span>${worlds[sector-1][0]}</span> → <b>${worlds[sector][0]}</b></div>
 <div class="distance"><span>${sector===15?'Home base reached!':'Route progress'}</span> <b>${sector} / 15</b></div>
 <div class="track">${stops}</div>`
 arena.replaceChildren(map)
 animate(map.querySelector('.arrival'),[
  {transform:'translate(-50%,-50%) scale(.09) rotate(-12deg)'},
  {transform:'translate(-50%,-50%) scale(1) rotate(0deg)'}
 ],{duration:1950,easing:'cubic-bezier(.55,.02,.22,1)'})
 animate(map.querySelector('.warp'),[
  {transform:'scale(.33)',opacity:0},
  {opacity:.85,offset:.36},
  {transform:'scale(1.7)',opacity:0}
 ],{duration:850,iterations:2,easing:'ease-in'})
 animate(map.querySelectorAll('.visited')[sector-1],
  [{transform:'scale(1)'},{transform:'scale(1.7)'},{transform:'scale(1)'}],{delay:1480,duration:450})
}
