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

// A single ship and static route markers keep the interlude cheap on tablets.
export function showRoute(arena,sector){
 const end=sector===15
 const stops=Array.from({length:16},(_,i)=>
  `<span class="stop${i<=sector?' visited':''}${i%5===0?' planet':''}"></span>`
 ).join('')
 const map=document.createElement('div')
 map.className='route'
 map.innerHTML=`
  <div class="destination">${end?'Home base reached!':['Asteroid belt','Vault station','Reactor belt'][Math.floor((sector-1)/5)]}</div>
  <div class="track" style="--progress:${sector*100/15}%">
   ${stops}
   <svg class="shuttle" viewBox="0 0 100 60" aria-hidden="true">
    <path d="M37 19L1 30L37 41Z" fill="#24ceff"/><path d="M33 25L9 30L33 35Z" fill="white"/>
    <path d="M60 22L24 2L38 23V37L24 58L60 38Z" fill="#7399d3" stroke="#dcfaff" stroke-width="2"/>
    <path d="M24 18L62 17L97 30L62 43L24 42L33 30Z" fill="#f3faff"/>
    <path d="M29 36L92 30L62 43L24 42Z" fill="#94abd0"/>
    <path d="M55 22L75 30L55 34L49 28Z" fill="#006080"/>
    <path d="M27 21H40V39H27L33 30Z" fill="#ffb332"/>
   </svg>
  </div>
  <div class="distance"><span>Route progress</span> <b>${sector} / 15</b></div>`
 arena.replaceChildren(map)
 animate(map,[{opacity:0},{opacity:1}],{duration:140})
 animate(map.querySelector('.shuttle'),[
  {transform:'translate(-50%,0)'},
  {transform:'translate(0,-14px) rotate(-8deg)'},
  {transform:'translate(50%,0)'}
 ],{duration:760,easing:'ease-in-out'})
}
