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
 for(let i=0;i<18;i++){
  const spark=part('spark')
  const direction='rotate('+i*20+'deg)'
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
