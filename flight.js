import {$} from './ui.js'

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

function updateFlight(index){
 const backdrop=$('flightBackdrop')
 if(backdrop.dataset.planet!==String(index)){
  backdrop.innerHTML=world(index)
  backdrop.dataset.planet=index
 }
}

function tripMap(index){
 const points=[[11,59],[35,63],[53,44],[29,34],[51,18],[76,12],[99,20],[96,41],[116,54],[139,36],[152,13]]
 const path=points.map(point=>point.join(',')).join(' ')
 const dots=points.map(([x,y],i)=>`<circle class="${i===index?'here':i<index?'visited':''}" cx="${x}" cy="${y}" r="${i===index?5:3}"/>`).join('')
 $('tripMap').innerHTML=`<svg viewBox="0 0 165 73" aria-hidden="true"><polyline points="${path}"/>${dots}</svg><b>${index} / 10</b>`
}

export {flightName,updateFlight,tripMap}
