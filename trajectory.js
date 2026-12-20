// Idealized coplanar transfers. Radii in km, gravitational parameters in km³/s².
// The Moon shares Earth's solar orbit at this scale. The final leg uses Earth
// as its focus and ends 400 km above the mean terrestrial radius.
const orbitRadii=[39.482,30.069,19.191,9.537,5.203,2.77,1.524,.3871,.7233,1].map(au=>au*149597870.7)
function transferArc(start,end,mu){
 const a=(start+end)/2
 const e=(start-end)/(start+end)
 const b=Math.sqrt(1-e*e)
 const days=Math.PI*Math.sqrt(a**3/mu)/86400
 // Equal time intervals, with the angular rate increasing near periapsis.
 const points=Array.from({length:121},(_,i)=>{
  const mean=Math.PI*i/120
  let angle=mean
  for(let n=0;n<9;n++)angle-=(angle+e*Math.sin(angle)-mean)/(1+e*Math.cos(angle))
  const radius=a*(1+e*Math.cos(angle))
  const speed=Math.sqrt(mu*(2/radius-1/a))
  return {x:100-83*Math.cos(angle),y:96-83*b*Math.sin(angle),speed}
 })
 return {points,days,focus:100+83*e}
}
const transfers=orbitRadii.map((radius,i)=>i===9?transferArc(384400,6771,398600.44):
 transferArc(radius,orbitRadii[i+1],132712440018))

function trajectoryPanel(leg){
 const {points,focus}=transfers[leg]
 const path=points.map(p=>p.x.toFixed(2)+','+p.y.toFixed(2)).join(' ')
 return `<div class="trajectory">
  <span>Orbit simulation</span>
  <svg viewBox="0 0 200 112" aria-hidden="true">
   <g fill="none" stroke="#8475ad" stroke-dasharray="3 4">
    <circle cx="${focus}" cy="96" r="${focus-17}"/>
    <circle cx="${focus}" cy="96" r="${183-focus}"/>
   </g>
   <circle cx="${focus}" cy="96" r="10" fill="${leg===9?'#62caff':'#ffd765'}" opacity=".2"/>
   <circle cx="${focus}" cy="96" r="${leg===9?2:5}" fill="${leg===9?'#62caff':'#ffd765'}"/>
   <polyline points="${path}" fill="none" stroke="#78ffe4" stroke-width="1.8"/>
   <circle cx="17" cy="96" r="4" fill="#fff"/>
   <circle cx="183" cy="96" r="5" stroke="#78ffe4" fill="#241b40"/>
   <g class="craft"><circle r="9" fill="#ffdf75" opacity=".24"/><path d="M9 0L-6 -5L-3 0L-6 5Z" fill="#ffdf75" stroke="#fff"/></g>
  </svg>
  <div><b class="velocity"></b> <span>km/s</span> · <b class="elapsed"></b> <span>days</span></div>
 </div>`
}
export {transfers,trajectoryPanel}
