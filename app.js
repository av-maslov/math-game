import {lessonProblem} from './exercises.js?v=14'
let currentLesson
import {$,button,icon,cargo} from './ui.js'
import {lesson,lessons} from './lessons.js?v=14'
import {mission} from './missions.js?v=14'
import {setupLanguage} from './language.js?v=14'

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
const checkpoints=new Set()
function tripScore(){
 $('earned').textContent='★ '+checkpoints.size+' / 15'
}
function feedback(correct,checkpoint){
 if(!correct)return beep(-9)
 checkpoints.add(checkpoint)
 tripScore()
 stars++
 score()
 beep(12)
 try{localStorage.stars=stars}catch{}
}
function start(game,mode,round=0,replay=false){
 active?.stop()
 $('trip').hidden=!game
 if(game)tripScore()
 $('arena').hidden=!game
 document.querySelector('.scene').classList.toggle('mission',!!game)
 $('sector').textContent=game?'MISSION 0'+(mode+1)+'   /   STAGE '+(round+1)+' OF 5':'FLIGHT ACADEMY   /   LESSON 0'+(mode+1)
 $('status').innerHTML=''
 $('nav').innerHTML=['Lessons','Missions'].map((s,i)=>button(icon(i?'game':'book')+s,'start('+i+',0)',game===i?'on':'')).join('')
 $('title').textContent=game?['Asteroid patrol','Crack the vault','Reactor control'][mode]:lessons[mode]
 $('subtitle').hidden=!game
 $('subtitle').textContent=game?['Blast the asteroid marked with the correct answer.','Use the remainders to unlock all five bolts.','Balance the reactor by entering both power settings.'][mode]:''
 $('tabs').classList.toggle('numbers',!game)
 const labels=game?['Patrol','Vault','Reactor']:lessons.map((_,i)=>i+1)
 $('tabs').innerHTML=labels.map((s,i)=>button(s,`start(${game},${i})`,i===mode?'on':'',`aria-pressed="${i===mode}"`)).join('')
 if(!game){
  if(!replay)currentLesson=lessonProblem(mode)
  $('tabs').insertAdjacentHTML('beforeend',button('New','start(0,'+mode+')','newProblem'))
 }
 active=game?mission(mode,round,feedback,start):lesson(mode,beep,currentLesson)
}
// Only expose the controls referenced by the HTML buttons.
Object.assign(window,{start,newTrip(){checkpoints.clear();start(1,0)},toggleSound,switchLanguage:setupLanguage(()=>sound)})
for(const key of ['step','auto','rejoin','fire','clue']){
 window[key]=(...args)=>active[key]?.(...args)
}
score();drawSound();start(0,0)

if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready)
  .then(()=>{ $('download').classList.add('ready') })
  .catch(()=>{}) // The standalone download also works when storage is disabled.
}
