import {animate,reducedMotion} from './ui.js?v=22'

export function laserBurst(arena,target,color){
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
  bolt.style.color={lime:"#78ffe4",red:"#ff849e",yellow:"#ffdf75"}[color]
  if(color==="yellow")Object.assign(bolt.style,{height:"12px",borderRadius:"50%"})
  if(color==="red")Object.assign(bolt.style,{width:"28px",height:"9px",boxShadow:"-20px 0 #ffdf75,-38px 0 white"})
  const travel=d=>'rotate('+angle+'rad) translateX('+d+'px)'
  animate(bolt,[{transform:travel(-length),opacity:1},{transform:travel(distance-(color==="red"?28:length)),opacity:1}],{duration:245,delay:side*45,easing:'ease-in'})
 }
 const ring=part('shock')
 const wave=animate(ring,[{opacity:1,transform:'scale(.1)'},{opacity:0,transform:'scale(2.4)'}],{duration:660,delay:245,easing:'ease-out'})
 for(let i=0;i<10;i++){
  const spark=part('spark')
  const direction='rotate('+i*36+'deg)'
  spark.style.color=['#ffdf75','white','#78ffe4'][i%3]
  animate(spark,[{transform:direction,opacity:1},{transform:direction+' translateX('+(55+Math.random()*90)+'px) scaleX(.2)',opacity:0}],{delay:245,duration:350+Math.random()*300,easing:'ease-out'})
 }
 if(target.classList.contains('rock')){
  target.style.animationPlayState='paused'
  animate(target,[{opacity:1,scale:1,filter:'brightness(3)'},{opacity:0,scale:.1}],{delay:245,duration:420,fill:'forwards'})
 }
 if(wave)wave.onfinish=()=>layer.remove()
 else layer.remove()
}
