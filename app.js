import {$,button,icon,cargo} from './ui.js'
import {lesson} from './lessons.js?v=5'
import {mission} from './missions.js?v=5'
import {setupLanguage} from './language.js?v=5'

let active,stars=0,sound=true,audio
try{stars=Number(localStorage.stars)||0}catch{}
function beep(n=0){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 const a=audio.createOscillator(),v=audio.createGain()
 a.frequency.value=392*2**(n/12)
 v.gain.setValueAtTime(.08,audio.currentTime)
 v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.27)
 a.connect(v).connect(audio.destination);a.start();a.stop(audio.currentTime+.28)
}
function toggleSound(){sound=!sound;drawSound();beep()}
function drawSound(){$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').ariaLabel=sound?'Mute':'Unmute'}
function score(){$('score').innerHTML=icon('star')+stars}
function feedback(correct){
 if(!correct)return beep(-9)
 stars++
 score()
 beep(12)
 try{localStorage.stars=stars}catch{}
}
function start(game,mode,round=0){
 active?.stop()
 $('arena').hidden=!game
 document.querySelector('.scene').classList.toggle('mission',!!game)
 $('sector').textContent=game?'MISSION 0'+(mode+1)+'   /   STAGE '+(round+1)+' OF 5':'FLIGHT ACADEMY   /   LESSON 0'+(mode+1)
 $('status').innerHTML=''
 $('nav').innerHTML=['Lessons','Missions'].map((s,i)=>button(icon(i?'game':'book')+s,'start('+i+',0)',game===i?'on':'')).join('')
 $('title').textContent=(game?['Asteroid patrol','Crack the vault','Reactor control']:['Share equally','Find the remainder','Share in tens'])[mode]
 $('subtitle').textContent=(game?['Blast the asteroid marked with the correct answer.','Use the remainders to unlock all five bolts.','Balance the reactor by entering both power settings.']:['Each drone needs the same number of energy crystals.','Crystals cannot be split. What stays on the station?','Each pack holds 10 crystals. Give one pack to each drone.'])[mode]
 $('tabs').innerHTML=(game?['Patrol','Vault','Reactor']:['Energy','Remainder','72 ÷ 7']).map((s,i)=>button((game||i===2?'':i===1?icon('rest'):cargo(true))+s,`start(${game},${i})`,i===mode?'on':'')).join('')
 active=game?mission(mode,round,feedback,start):lesson(mode,beep)
}
// Only expose the controls referenced by the HTML buttons.
Object.assign(window,{start,toggleSound,switchLanguage:setupLanguage(()=>sound)})
for(const key of ['step','auto','rejoin','fire','clue']){
 window[key]=(...args)=>active[key]?.(...args)
}
score();drawSound();start(0,0)

if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready)
  .then(()=>{ $('offline').textContent='Ready offline' })
  .catch(()=>{}) // The standalone download also works when storage is disabled.
}
