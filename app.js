import {lessonProblem,tripProblem} from './exercises.js?v=19'
import {$,button,icon} from './ui.js?v=19'
import {lesson,lessons} from './lessons.js?v=19'
import {mission} from './missions.js?v=19'
import {setupLanguage} from './language.js?v=19'
import {playSound,isSoundOn,toggleAudio} from './audio.js?v=19'
import {flightName,updateFlight} from './flight.js?v=19'

let active,currentLesson,stars=0
let journey={planet:0,armed:false,problem:tripProblem(0,false)}
try{stars=Number(localStorage.stars)||0}catch{}

function drawSound(){
 $('sound').innerHTML=icon(isSoundOn()?'sound':'mute')
 $('sound').ariaLabel=isSoundOn()?'Mute':'Unmute'
}
function toggleSound(){
 toggleAudio()
 drawSound()
 playSound('select')
}
function score(){
 $('score').innerHTML=icon('star')+stars
}
function feedback(effect){
 playSound(effect)
 if(effect!=='hit')return
 stars++
 score()
 try{localStorage.stars=stars}catch{}
}
function newTrip(){
 journey={planet:0,armed:false,problem:tripProblem(0,false)}
 start(1,0)
}
function start(game,mode,round=0,replay=false){
 active?.stop()
 $('tripMap').hidden=!game
 $('arena').hidden=!game
 document.body.classList.toggle('mission-mode',!!game)
 document.querySelector('.scene').classList.toggle('mission',!!game)
 $('formula').replaceChildren()
 $('nav').innerHTML=['Lessons','Missions'].map((s,i)=>button(icon(i?'game':'book')+s,'start('+i+',0)',game===i?'on':'')).join('')
 $('sector').textContent=game?'Space mission':'FLIGHT ACADEMY   /   LESSON 0'+(mode+1)
 $('title').textContent=game?flightName(journey.planet):lessons[mode]
 $('subtitle').hidden=true
 $('tabs').classList.toggle('numbers',!game)
 $('tabs').innerHTML=game?'':lessons.map((_,i)=>button(i+1,`start(0,${i})`,i===mode?'on':'',`aria-pressed="${i===mode}"`)).join('')
 if(!game){
  if(!replay)currentLesson=lessonProblem(mode)
  $('tabs').insertAdjacentHTML('beforeend',button('New','start(0,'+mode+')','newProblem'))
  updateFlight(0)
 }
 active=game?mission(journey,feedback,()=>start(1,0)):lesson(mode,playSound,currentLesson)
}
Object.assign(window,{start,newTrip,toggleSound,switchLanguage:setupLanguage(isSoundOn)})
for(const key of ['step','auto','rejoin','choose','clue']){
 window[key]=(...args)=>active[key]?.(...args)
}
score()
drawSound()
start(0,0)

if('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.Capacitor?.isNativePlatform()){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready)
  .then(()=>$('download')?.classList.add('ready')).catch(()=>{})
}
