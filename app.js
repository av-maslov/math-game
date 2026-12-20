import {lessonProblem} from './exercises.js?v=20'
import {$,button,icon} from './ui.js?v=20'
import {lesson,lessons} from './lessons.js?v=20'
import {mission} from './missions.js?v=20'
import {setupLanguage} from './language.js?v=20'
import {playSound,isSoundOn,toggleAudio} from './audio.js?v=20'
import {flightName,updateFlight} from './flight.js?v=20'

import {stats,begin} from './progress.js?v=20'

let active,currentLesson,journey
const modes=['Campaign','Survival','Time attack','Training','Daily mission']
function selectMode(mode,table=0){
 $('menu').close()
 journey=begin(mode,table)
 start(1,0)
}
function menu(){
 const panel=$('menu')
 panel.innerHTML='<div class="row"><b>Missions</b>'+button('×',"document.getElementById('menu').close()")+'</div>'+
 modes.map((name,i)=>button('<span>'+name+'</span><small>'+['10 ◆','♥ ♥ ♥','60 s','× 2 … 12','10 ★'][i]+'</small>',i===3?'tables()':'selectMode('+i+')',journey.mode===i?'current':'')).join('')+
 button('Parent dashboard','dashboard()')
 panel.showModal()
}
function tables(){
 $('menu').innerHTML='<div class="row"><b>Training</b>'+button('←','menu()')+'</div><div class="grid">'+
 Array.from({length:11},(_,i)=>button('× '+(i+2),'selectMode(3,'+(i+2)+')')).join('')+'</div>'
}
function dashboard(){
 const accuracy=data=>data.solved?Math.round(100*data.clean/data.solved)+'%':'—'
 const weak=Object.entries(stats.tables).filter(([,v])=>v.errors).sort((a,b)=>b[1].errors-a[1].errors)
 $('menu').innerHTML='<div class="row"><b>Parent dashboard</b>'+button('←','menu()')+'</div>'+
 '<div class="row"><span>Solved</span>'+stats.solved+'</div><div class="row"><span>First try</span>'+accuracy(stats)+'</div>'+
 '<b>Tables to practice</b><div class="grid">'+(weak.map(([n,v])=>button('× '+Number(n)+' <small>↻ '+v.errors+'</small>','selectMode(3,'+Number(n)+')')).join('')||'—')+'</div>'+
 '<div class="row"><b>Last sessions</b><span>Solved</span><span>First try</span></div>'+
 Object.entries(stats.days).slice(-7).reverse().map(([date,d])=>'<div class="row"><span>'+date.replace(/[^0-9-]/g,'')+'</span>'+d.solved+'<span>'+accuracy(d)+'</span></div>').join('')
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen()
  else await document.documentElement.requestFullscreen({navigationUI:'hide'})
 }catch{}
}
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
 $('score').innerHTML=icon('star')+stats.stars
}
function feedback(effect){
 playSound(effect)
 score()
}
function newTrip(){
 if(journey.mode===0)delete stats.campaign
 selectMode(journey.mode,journey.table)
}
function start(game,mode,round=0,replay=false){
 active?.stop()
 if(game&&!journey)journey=begin(0)
 if(!game&&journey?.mode===2)journey=null
 $('tripMap').hidden=!game||journey.mode!==0
 $('arena').hidden=!game
 document.body.classList.toggle('mission-mode',!!game)
 document.querySelector('.scene').classList.toggle('mission',!!game)
 $('formula').replaceChildren()
 $('nav').innerHTML=['Lessons','Missions'].map((s,i)=>button(icon(i?'game':'book')+s,'start('+i+',0)',game===i?'on':'')).join('')
 $('sector').textContent=game?(journey.mode?'Space mission':'Campaign'):'FLIGHT ACADEMY   /   LESSON 0'+(mode+1)
 $('title').textContent=game?(journey.mode?modes[journey.mode]:flightName(journey.planet)):lessons[mode]
 $('subtitle').hidden=true
 $('tabs').classList.toggle('numbers',!game)
 $('tabs').innerHTML=game?button('Modes','menu()','modeBtn')+(document.fullscreenEnabled?button('⛶','fullscreen()','modeBtn','title="Fullscreen"'):''):lessons.map((_,i)=>button(i+1,`start(0,${i})`,i===mode?'on':'',`aria-pressed="${i===mode}"`)).join('')
 if(!game){
  if(!replay)currentLesson=lessonProblem(mode)
  $('tabs').insertAdjacentHTML('beforeend',button('New','start(0,'+mode+')','newProblem'))
  updateFlight(0)
 }
 active=game?mission(journey,feedback,()=>start(1,0)):lesson(mode,playSound,currentLesson)
}
Object.assign(window,{menu,selectMode,tables,dashboard,fullscreen,start,newTrip,toggleSound,switchLanguage:setupLanguage(isSoundOn)})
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
