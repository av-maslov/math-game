const $=id=>document.getElementById(id)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const cue=new Audio('cue.mp3')
let sound=true
try{sound=localStorage.starSound!=='off'}catch{}
function play(success=false){
 if(!sound)return
 cue.volume=success ? .42 : .24
 cue.playbackRate=success?1.25:1
 cue.preservesPitch=false
 cue.currentTime=0
 cue.play().catch(()=>{})
}
function showSound(){$('audio').setAttribute('aria-pressed',sound)}
showSound()
$('audio').onclick=()=>{
 sound=!sound
 try{localStorage.starSound=sound?'on':'off'}catch{}
 showSound()
 if(sound)play();else cue.pause()
}
$('expand').hidden=!document.fullscreenEnabled
$('expand').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}
}

const gem='<svg aria-hidden="true" class="gem" viewBox="0 0 38 48"><use href="#gem"/></svg>'
const replay='<svg viewBox="0 0 24 24"><path d="M4 5v6h6M4 11a8 8 0 1 1 2 7"/></svg>'
const titles=['Equal groups','Repeated addition','Multiplication','Division','The reverse link']
let lesson=0,groups=3,each=4,practice=false,round=0,questions=[],score=0
function equation(text,extra=''){
 return '<div class="equation '+extra+'" aria-live="polite">'+text.split(' ').map(x=>{
  const tag=['×','/','+','='].includes(x)?'i':x==='?'?'b':'span'
  return '<'+tag+'>'+x+'</'+tag+'>'
 }).join('')+'</div>'
}
function setStage(){
 $('learn').setAttribute('aria-pressed',!practice)
 $('practice').setAttribute('aria-pressed',practice)
 $('back').disabled=!practice&&lesson===0
 $('next').disabled=false
 $('next').innerHTML='<span>Next</span> →'
}
function groupArt(){
 return '<div class="groups" role="img" aria-label="'+groups+' groups of '+each+' crystals">'+
 ('<div class="bay">'+gem.repeat(each)+'</div>').repeat(groups)+'</div>'
}
function animateGroups(){
 if(reduce.matches)return
 const bays=[...document.querySelectorAll('.bay')]
 for(const animation of $('slide').getAnimations({subtree:true}))animation.cancel()
 const result=$('slide').querySelector('.summary')
 const beat=lesson===1?740:310
 const delayResult=lesson===3?groups*each*105:lesson===4?groups*each*95:groups*beat
 result.animate([{opacity:.1},{opacity:1}],{duration:250,delay:delayResult,fill:'backwards'})
 for(const [g,bay] of bays.entries()){
  const box=bay.getBoundingClientRect()
  if(lesson===1){
   const timing={delay:g*beat,duration:beat}
   bay.animate([{borderColor:'#ffcf58',backgroundColor:'#473717'},{borderColor:'#5ea9d7',backgroundColor:'transparent'}],timing)
   document.querySelectorAll('.count')[g].animate([{opacity:0},{opacity:1,color:'#ffcf58'},{opacity:1,color:'#bacbe0'}],{...timing,fill:'backwards'})
  }
  for(const [i,item] of [...bay.children].entries()){
   const delay=lesson===3?(i*groups+g)*105:lesson===4?(g*each+i)*95:g*beat+i*45
   const start=lesson===3?{transform:'translate('+(innerWidth*.28-box.x-box.width/2)+'px,-70px) scale(.4)',opacity:0}:{transform:'translateY(-12px) scale(.75)',opacity:0}
   item.animate([start,{transform:'none',opacity:1}],{duration:340,delay,fill:'backwards',easing:'ease-out'})
  }
 }
}
function renderLesson(){
 setStage()
 const total=groups*each
 const sum=Array(groups).fill(each).join(' + ')
 const product=groups+' × '+each
 const phrases=[
  'Each group holds '+each+' crystals. Use − and + to change the number of groups.',
  'Add '+each+' once for each group. Count along as the groups light up.',
  'A shorter way to write '+sum+' is '+product+'.',
  'Share '+total+' crystals equally among '+groups+' groups. How many go in each?',
  'Division undoes multiplication. Change the group size and watch both equations.'
 ]
 const expressions=[sum,sum,product,total+' / '+groups,product]
 const result=lesson===3?each:total
 const size=lesson===4?each:groups
 const label=lesson===4?'crystals per group':'groups'
 $('slide').innerHTML='<div class="kicker">Lesson 0'+(lesson+1)+' / 05</div><h1>'+titles[lesson]+'</h1><p>'+phrases[lesson]+'</p>'+
 '<div class="stage"><button class="round" id="less" aria-label="Fewer '+label+'">−</button>'+groupArt()+'<button class="round" id="more" aria-label="More '+label+'">+</button></div>'+
 equation(expressions[lesson]+' = '+result)+
 '<div class="under">'+(lesson===4?'<strong>'+total+' / '+groups+' = '+each+'</strong>':lesson===1?'<span>'+Array.from({length:groups},(_,i)=>'<b class="count">'+(i+1)*each+'</b>').join(' → ')+'</span>':'')+
 '<button class="inline" id="replay">'+replay+'Replay</button></div>'
 $('slide').querySelector('.equation span:last-child').className='summary'
 $('less').disabled=size<=2
 $('more').disabled=size>=4
 for(const [id,delta] of [['less',-1],['more',1]]){
  $(id).onclick=()=>{
   if(lesson===4)each+=delta
   else groups+=delta
   renderLesson()
   if(!$(id).disabled)$(id).focus({preventScroll:true})
   play()
  }
 }
 $('replay').onclick=()=>{play();animateGroups()}
 $('steps').innerHTML=titles.map((title,i)=>'<button aria-label="'+title+'" aria-current="'+(lesson===i)+'" class="'+(i<lesson?'past':'')+'"></button>').join('')
 ;[...$('steps').children].forEach((el,i)=>el.onclick=()=>go(i))
 $('next').innerHTML=(lesson===4?'Practice':'Next')+' <span>→</span>'
 animateGroups()
}
function go(i){practice=false;lesson=i;renderLesson();play()}
function rand(n){return Math.floor(Math.random()*n)}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[j],a[i]]=[a[i],a[j]]}
 return a
}
function makeSet(){
 const set=[]
 for(let i=0;i<8;i++){
  const a=2+rand(3+i%4),b=2+rand(i<4?3:7),total=a*b
  const sum=Array(a).fill(b).join(' + ')
  const type=i%4
  const [title,desc,task,answer,check]=[
   ['Count the crystals',a+' groups have '+b+' crystals each. How many in all?',sum+' = ?',total,a+' × '+b+' = '+total],
   ['Multiply','Find the total in '+a+' groups of '+b+'.',a+' × '+b+' = ?',total,sum+' = '+total],
   ['Share equally','Split '+total+' crystals into '+a+' equal groups.',total+' / '+a+' = ?',b,a+' × '+b+' = '+total],
   ['Find the missing number','Use division to work backwards.',a+' × ? = '+total,b,total+' / '+a+' = '+b]
  ][type]
  const wrong=shuffle([answer-1,answer+1,answer+2,answer>2?answer-2:answer+3])
  set.push({title,desc,task,answer,check,options:shuffle([answer,...wrong.slice(0,2)]),missed:[],done:false})
 }
 return set
}
function renderPractice(){
 practice=true
 setStage()
 $('steps').innerHTML='<span>★ '+score+' / 8</span>'
 if(round===8){
  $('slide').innerHTML='<div class="kicker">Practice complete</div><h1>Mission complete!</h1><p>You solved all 8 questions. You got '+score+' right on the first try.</p>'
  $('next').textContent='Play again'
  return
 }
 const q=questions[round]
 $('slide').innerHTML='<div class="kicker">Practice 0'+(round+1)+' / 08</div><h1>'+q.title+'</h1><p>'+q.desc+'</p>'+
  equation(q.done?q.task.replace('?',q.answer):q.task,'quiz')+'<div class="answers">'+q.options.map(n=>'<button>'+n+'</button>').join('')+'</div><div id="feedback" role="status"></div>'
 $('next').disabled=!q.done
 $('next').innerHTML=(round===7?'Finish':'Next')+' <span>→</span>'
 $('feedback').textContent=q.done?'Correct!  '+q.check:q.missed.length===2?q.check:q.missed.length?'Try again. '+(q.task.includes('/')?'Check with multiplication.':'Think about equal groups.'):''
 for(const btn of document.querySelectorAll('.answers button')){
  const n=Number(btn.textContent)
  btn.disabled=q.done||q.missed.includes(n)
  if(q.missed.includes(n))btn.className='wrong'
  if(q.done&&n===q.answer)btn.className='right'
  btn.onclick=()=>{
   if(n===q.answer){
    if(!q.missed.length)score++
    q.done=true
    play(true)
   }else q.missed.push(n)
   renderPractice()
   if(q.done)$('next').focus({preventScroll:true})
  }
 }
}
function newPractice(){questions=makeSet();round=score=0;renderPractice()}
$('learn').onclick=()=>go(lesson)
$('practice').onclick=()=>{play();if(questions.length)renderPractice();else newPractice()}
$('back').onclick=()=>{
 if(!practice)return go(lesson-1)
 if(!round)return go(lesson)
 round--;renderPractice();play()
}
$('next').onclick=()=>{
 if(!practice&&lesson<4)return go(lesson+1)
 play()
 if(!practice&&questions.length&&round<8)renderPractice()
 else if(!practice||round===8)newPractice()
 else{round++;renderPractice()}
}
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowRight')$('next').click()
 if(e.key==='ArrowLeft')$('back').click()
})
renderLesson()
