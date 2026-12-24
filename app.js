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
const titles=['Равные группы','Складываем парами','Таблица умножения','Делим поровну','Обратное действие','Деление с остатком']
let lesson=0,groups=3,divisor=3,row=2,col=8,practice=false,round=0,questions=[],score=0
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const label=n=>String(n).padStart(2,'0')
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
 $('next').innerHTML='Далее <span>→</span>'
 $('slide').className=practice?'training':'lesson'+lesson
}
const person='<svg width="38" height="42" viewBox="0 0 40 44" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="20" cy="10" r="8"/><path d="M5 41v-6a15 14 0 0 1 30 0v6Z"/></svg>'
function groupSlide(){
 return '<div class="stage"><button class="round" id="less" aria-label="Убрать группу" '+(groups===2?'disabled':'')+'>−</button><div class="groups">'+
 repeat(groups,()=>'<div class="bay">'+gem.repeat(5)+'</div>')+'</div><button class="round" id="more" aria-label="Добавить группу" '+(groups===4?'disabled':'')+'>+</button></div>'+
 equation(Array(groups).fill(5).join(' + ')+' = 5 × '+groups+' = '+5*groups)
}
function pairSlide(){
 return '<div class="tree">'+[8,4,2,1].map((n,i)=>'<div class="level">'+repeat(n,j=>'<span>'+(24/n)+(j<n-1?'<i>+</i>':'')+'</span>')+'</div>').join('')+'</div>'+equation('3 × 8 = 24')
}
function tableSlide(){
 const axis=n=>'<span>'+n+'</span>'
 return '<div class="matrix"><span>×</span>'+repeat(9,i=>axis(i+1))+repeat(9,i=>axis(i+1)+repeat(9,j=>
 '<button data-x="'+(i+1)+'" data-y="'+(j+1)+'" aria-label="'+(i+1)+' × '+(j+1)+' = '+(i+1)*(j+1)+'">'+(i+1)*(j+1)+'</button>'))+'</div><div id="relation"></div>'
}
function highlight(x,y,animated=true){
 row=x;col=y
 for(const cell of document.querySelector('.matrix').children){
  const a=+cell.dataset.x,b=+cell.dataset.y
  const pos=Array.prototype.indexOf.call(cell.parentNode.children,cell)
  cell.className=a===x&&b===y?'chosen':a===y&&b===x?'mirror':a===b&&a?'square':
   (pos===y||pos===10*x)?'axis':(a===x&&b<y||b===y&&a<x)?'path':''
 }
 $('relation').innerHTML=equation(x+' × '+y+(x===y?'':' = '+y+' × '+x)+' = '+x*y)
 if(animated&&!reduce.matches){
  const a=document.querySelector('.chosen'),b=document.querySelector('.mirror')
  if(b){
   const start=a.getBoundingClientRect(),end=b.getBoundingClientRect()
   b.animate([{transform:'translate('+(start.x-end.x)+'px,'+(start.y-end.y)+'px)'},{transform:'none'}],{duration:620,easing:'ease-in-out'})
  }else a.animate([{transform:'scale(.7)'},{transform:'scale(1)'}],350)
 }
}
function moneySlide(){
 return '<div class="money">'+repeat(3,()=>'<div><strong>5 €</strong><span>↓</span>'+person+'</div>')+'</div>'+equation('15 / 3 = 5')
}
function inverseSlide(){
 return '<div class="inverse">'+equation('5 × 3 = 15')+'<div>↓</div>'+equation('15 / 3 = 5')+equation('15 / 5 = 3')+'</div>'
}
function remainderSlide(){
 const q=Math.floor(17/divisor),r=17%divisor
 return '<div class="switch">'+[3,5].map(d=>'<button data-d="'+d+'" aria-pressed="'+(d===divisor)+'">17 / '+d+'</button>').join('')+'</div>'+
 '<div class="sharing">'+repeat(divisor,()=>'<div>'+repeat(q,()=>'<i></i>')+'</div>')+'<div class="left">'+repeat(r,()=>'<i></i>')+'</div></div>'+
 equation('17 / '+divisor+' = '+q+' ост. '+r)+'<div class="proof">'+q+' × '+divisor+' + '+r+' = 17</div>'
}
function animateSlide(){
 if(reduce.matches)return
 for(const a of $('slide').getAnimations({subtree:true}))a.cancel()
 const reveal=(el,delay,y=-12,x=0)=>el.animate([{transform:'translate('+x+'px,'+y+'px)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay,fill:'backwards',easing:'ease-out'})
 const revealAll=(selector,interval)=>document.querySelectorAll(selector).forEach((el,i)=>reveal(el,i*interval))
 if(lesson===0){
  revealAll('.bay',420)
  document.querySelectorAll('.equation span').forEach((el,i)=>reveal(el,Math.min(i,groups)*420))
 }else if(lesson===1)revealAll('.level',820)
 else if(lesson===2)highlight(row,col)
 else if(lesson===3){
  const bills=[...document.querySelectorAll('.money strong')]
  const mid=bills[1].getBoundingClientRect().x
  bills.forEach((el,i)=>reveal(el,i*430,-40,mid-el.getBoundingClientRect().x))
  revealAll('.money span',430)
 }else if(lesson===4)revealAll('.inverse .equation',900)
 else{
  document.querySelectorAll('.sharing>div').forEach((box,i)=>{
   ;[...box.children].forEach((dot,j)=>reveal(dot,(i===divisor?15+j:j*divisor+i)*105,-26))
  })
  reveal(document.querySelector('.proof'),1850)
 }
}
function renderLesson(){
 setStage()
 const desc=[
  'В каждой группе по 5 кристаллов. Меняй число групп кнопками − и +.',
  '3 × 8 значит, что тройку складывают 8 раз. Объедини тройки в пары.',
  'Нажми на число. Поменяй множители местами — ответ тот же!',
  'Разделим 15 евро поровну между тремя друзьями. Сколько получит каждый?',
  'Умножение даёт общее число. Деление помогает найти любой из множителей.',
  'Подели 17 кристаллов поровну. Что останется после раздачи?'
 ]
 const draw=[groupSlide,pairSlide,tableSlide,moneySlide,inverseSlide,remainderSlide]
 $('slide').innerHTML='<div class="kicker">Урок '+label(lesson+1)+' / 06</div><h1>'+titles[lesson]+'</h1><p>'+desc[lesson]+'</p>'+draw[lesson]()+
 '<div class="under"><button class="inline" id="replay">'+replay+'Повторить</button></div>'
 if(lesson===0){
  $('less').onclick=()=>{groups--;go(lesson)}
  $('more').onclick=()=>{groups++;go(lesson)}
 }
 if(lesson===2){
  highlight(row,col,false)
  document.querySelector('.matrix').onclick=e=>{
   const {x,y}=e.target.dataset
   if(x){highlight(+x,+y);play()}
  }
 }
 for(const btn of document.querySelectorAll('[data-d]'))btn.onclick=()=>{divisor=+btn.dataset.d;go(lesson)}
 $('replay').onclick=()=>{play();animateSlide()}
 $('steps').innerHTML=titles.map((title,i)=>'<button aria-label="'+title+'" aria-current="'+(lesson===i)+'" class="'+(i<lesson?'past':'')+'"></button>').join('')
 ;[...$('steps').children].forEach((el,i)=>el.onclick=()=>go(i))
 if(lesson===5)$('next').innerHTML='Практика <span>→</span>'
 animateSlide()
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
  const a=3+rand(3),b=2+rand(i<2?3:7),total=a*b,r=1+rand(a-1)
  const sum=Array(b).fill(a).join(' + ')
  const [title,desc,task,answer,check]=[
   ['Сложение','Сколько кристаллов всего?',sum+' = ?',total,a+' × '+b+' = '+total],
   ['Умножение','Сложи число '+a+' с самим собой. Всего слагаемых — '+b+'.',a+' × '+b+' = ?',total,sum+' = '+total],
   ['Перестановка','Какое число пропущено?',a+' × '+b+' = '+b+' × ?',a,b+' × '+a+' = '+total],
   ['Поровну','Раздели '+total+' евро между друзьями поровну.',total+' / '+a+' = ?',b,b+' × '+a+' = '+total],
   ['Найди множитель','Используй деление.',a+' × ? = '+total,b,total+' / '+a+' = '+b],
   ['Деление','Проверь ответ умножением.',total+' / '+b+' = ?',a,a+' × '+b+' = '+total],
   ['Найди остаток','Сколько кристаллов останется?',(total+r)+' / '+a+' = '+b+' ост. ?',r,a+' × '+b+' + '+r+' = '+(total+r)],
   ['Деление с остатком','Сколько достанется каждому?',(total+r)+' / '+a+' = ? ост. '+r,b,b+' × '+a+' + '+r+' = '+(total+r)]
  ][i]
  const wrong=shuffle(i===6?Array.from({length:a},(_,k)=>k).filter(n=>n!==r):[answer-1,answer+1,answer+2,answer>2?answer-2:answer+3])
  set.push({title,desc,task,answer,check,options:shuffle([answer,...wrong.slice(0,2)]),missed:[],done:false})
 }
 return set
}
function renderPractice(){
 practice=true
 setStage()
 $('steps').innerHTML='<span>★ '+score+' / 8</span>'
 if(round===8){
  $('slide').innerHTML='<div class="kicker">Практика завершена</div><h1>Все задания решены!</h1><p>С первой попытки решено '+score+' из 8.</p>'
  $('next').textContent='Ещё раз'
  return
 }
 const q=questions[round]
 $('slide').innerHTML='<div class="kicker">Практика 0'+(round+1)+' / 08</div><h1>'+q.title+'</h1><p>'+q.desc+'</p>'+
  equation(q.done?q.task.replace('?',q.answer):q.task,'quiz')+'<div class="answers">'+q.options.map(n=>'<button>'+n+'</button>').join('')+'</div><div id="feedback" role="status"></div>'
 $('next').disabled=!q.done
 $('next').innerHTML=(round===7?'Готово':'Далее')+' <span>→</span>'
 $('feedback').textContent=q.done?'Верно!  '+q.check:q.missed.length===2?q.check:q.missed.length?'Попробуй ещё раз. '+(q.task.includes('/')?'Проверь умножением.':'Вспомни равные группы.'):''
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
 if(!practice&&lesson<5)return go(lesson+1)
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
