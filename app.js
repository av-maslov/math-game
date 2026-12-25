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
const titles=['Равные группы','Складываем парами','Таблица умножения','Делим поровну','Обратное действие','Деление с остатком','Поворот прямоугольника','Равные прыжки','Сто двоек']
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
 return '<div class="tree">'+[8,4,2,1].map(n=>'<div class="level">'+repeat(n,j=>'<span>'+(24/n)+(j<n-1?'<i>+</i>':'')+'</span>')+'</div>').join('')+'</div>'+equation('3 × 8 = 24')
}
function tableSlide(){
 const axis=n=>'<span>'+n+'</span>'
 return '<div class="matrix"><span>×</span>'+repeat(9,i=>axis(i+1))+repeat(9,i=>axis(i+1)+repeat(9,j=>
 '<button style="--heat:'+Math.round(22+((i+1)*(j+1)-1)*26/80)+'%" data-x="'+(i+1)+'" data-y="'+(j+1)+'" aria-label="'+(i+1)+' × '+(j+1)+' = '+(i+1)*(j+1)+'">'+(i+1)*(j+1)+'</button>'))+'</div><div id="relation"></div>'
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
 return '<div class="amount">15 €</div><div class="money">'+repeat(3,()=>'<div><strong>5 €</strong><span>↓</span>'+person+'</div>')+'</div>'+'<div class="reveal-result">'+equation('15 / 3 = 5')+'</div>'
}
function inverseSlide(){
 return '<div class="inverse">'+equation('5 × 3 = 15')+'<div>↓</div>'+equation('15 / 3 = 5')+equation('15 / 5 = 3')+'</div>'
}
function remainderLine(step,quotient,remainder){
 const limit=(quotient+1)*step
 const marks=Array.from({length:quotient+2},(_,index)=>index*step)
 marks.push(17)
 marks.sort((a,b)=>a-b)
 const ticks=marks.map(value=>'<span style="left:'+(100*value/limit)+'%"'+
 (value===17?' class="remainder-end"':'')+'>'+value+'</span>').join('')
 return '<div class="number-line remainder-line" role="img" aria-label="'+
 quotient+' прыжка по '+step+' и остаток '+remainder+'">'+
 '<div class="hops" style="grid-template-columns:repeat('+quotient+', '+(100*step/limit)+'%) '+(100*remainder/limit)+'%">'+
 '<i></i>'.repeat(quotient)+'<i class="remainder-hop"></i></div>'+
 '<div class="ticks">'+ticks+'</div></div>'
}
function remainderSlide(){
 const q=Math.floor(17/divisor),r=17%divisor
 return '<div class="switch">'+[3,5].map(d=>'<button data-d="'+d+'" aria-pressed="'+(d===divisor)+'">17 / '+d+'</button>').join('')+'</div>'+
 '<div class="sharing">'+repeat(divisor,()=>'<div>'+repeat(q,()=>'<i></i>')+'</div>')+'<div class="left">'+repeat(r,()=>'<i></i>')+'</div></div>'+
 remainderLine(divisor,q,r)+
 '<div class="reveal-result">'+equation('17 / '+divisor+' = '+q+' jää '+r)+'</div><div class="proof">'+q+' × '+divisor+' + '+r+' = 17</div>'
}
function arraySlide(){
 return '<div class="array-stage" role="img" aria-label="24 кристалла. Четыре ряда по шесть. После поворота — шесть рядов по четыре.">'+
 '<div class="crystal-array">'+gem.repeat(24)+'</div></div>'+
 '<div class="reveal-result">'+equation('6 × 4 = 4 × 6 = 24')+'</div>'
}
function numberLineSlide(){
 const ticks=repeat(5,index=>'<span>'+index*6+'</span>')
 const hops=repeat(4,()=>'<i></i>')
 return '<div class="number-line" role="img" aria-label="От 0 до 24 — четыре прыжка по 6">'+
 '<div class="hops">'+hops+'</div><div class="ticks">'+ticks+'</div></div>'+
 '<div class="reveal-result">'+equation('24 / 6 = 4')+'</div>'
}
function animateArray(reveal){
 const array=document.querySelector('.crystal-array')
 const result=document.querySelector('.reveal-result')
 const finalEquation=result.dataset.result??result.innerHTML
 predict(document.querySelector('.reveal-result'),'6 × 4 = ?',950)
 after(950,()=>{
  result.innerHTML=equation('6 × 4 = 24')
  array.animate([{transform:'rotate(0)'},{transform:'rotate(90deg)'}],
   {duration:740,easing:'ease-in-out',fill:'forwards'})
 })
 after(1750,()=>{
  result.innerHTML=finalEquation
  reveal(result,0,0)
 })
}
function animateNumberLine(reveal){
 document.querySelectorAll('.hops i').forEach((hop,index)=>reveal(hop,450+index*350,8))
 predict(document.querySelector('.reveal-result'),'24 / 6 = ?',1920)
}
function hundredSlide(){
 const terms=repeat(100,index=>'<span>2'+(index===99?'':'<i>+</i>')+'</span>')
 return '<div class="hundred-stage"><div class="hundred" role="img" aria-label="Сто двоек, сложенных вместе">'+terms+'</div></div>'+
 '<div class="reveal-result">'+equation('2 × 100 = 200')+'</div>'
}
function animateHundred(){
 const terms=document.querySelector('.hundred')
 terms.animate([{transform:'scale(1.58)'},{transform:'scale(1.58)',offset:.24},{transform:'scale(1)'}],
  {duration:2400,easing:'ease-in-out',fill:'backwards'})
 predict(document.querySelector('.reveal-result'),'2 + 2 + … + 2 = ?',2700)
}
// Pending reveals belong to the current demonstration only.
const demoTimers=new Set()
function after(delay,callback){
 const timer=setTimeout(()=>{
  demoTimers.delete(timer)
  callback()
 },delay)
 demoTimers.add(timer)
}
function stopDemo(){
 for(const timer of demoTimers)clearTimeout(timer)
 demoTimers.clear()
 for(const animation of $('slide').getAnimations({subtree:true}))animation.cancel()
 document.querySelector('.matrix')?.classList.remove('demo-squares')
}
function animateTable(){
 const matrix=document.querySelector('.matrix')
 const selected=[row,col]
 highlight(...selected,false)
 matrix.classList.add('demo-squares')
 $('relation').innerHTML=equation('1 × 1 · 2 × 2 · 3 × 3')
 matrix.querySelectorAll('.square').forEach((cell,index)=>{
  cell.animate([{backgroundColor:'#ffcf58',color:'#14213a'},{backgroundColor:'#342958',color:'#bbacff'}],
   {duration:450,delay:index*115})
 })
 after(1350,()=>{
  matrix.classList.remove('demo-squares')
  highlight(3,5,false)
  ;[row,col]=selected
  $('relation').innerHTML=equation('3 + 3 + 3 + 3 + 3 = ?')
  matrix.querySelectorAll('[data-x="3"]').forEach((cell,index)=>{
   if(index<5)cell.animate([{backgroundColor:'#ffcf58',color:'#14213a'},{backgroundColor:'#224766',color:'#e6eeff'}],
    {duration:430,delay:index*220})
  })
  after(1240,()=>$('relation').innerHTML=equation('3 + 3 + 3 + 3 + 3 = 15'))
 })
 after(3350,()=>{
  highlight(...selected,false)
  $('relation').innerHTML=equation(selected[0]+' × '+selected[1]+' = ?')
  after(950,()=>highlight(...selected))
 })
 // Temporary examples must not replace the learner's selection.
 row=selected[0]
 col=selected[1]
}
function predict(container,question,delay){
 const result=container.dataset.result??container.innerHTML
 container.dataset.result=result
 container.innerHTML=equation(question)
 after(delay,()=>{container.innerHTML=result})
}
function animateSlide(){
 if(reduce.matches)return
 stopDemo()
 const reveal=(el,delay,y=-12,x=0)=>el.animate([{transform:'translate('+x+'px,'+y+'px)',opacity:0},{transform:'none',opacity:1}],{duration:380,delay,fill:'backwards',easing:'ease-out'})
 const revealAll=(selector,interval)=>document.querySelectorAll(selector).forEach((el,i)=>reveal(el,i*interval))
 if(lesson===0){
  revealAll('.bay',420)
  document.querySelectorAll('.equation span').forEach((el,i)=>reveal(el,Math.min(i,groups)*420))
 }else if(lesson===1){
  revealAll('.level',650)
  reveal(document.querySelector('.equation'),2250)
 }
 else if(lesson===2)animateTable()
 else if(lesson===3){
  predict(document.querySelector('.reveal-result'),'15 / 3 = ?',2240)
  const bills=[...document.querySelectorAll('.money strong')]
  const mid=bills[1].getBoundingClientRect().x
  bills.forEach((el,i)=>reveal(el,850+i*430,-40,mid-el.getBoundingClientRect().x))
  document.querySelectorAll('.money span').forEach((arrow,i)=>reveal(arrow,850+i*430))
 }else if(lesson===4)revealAll('.inverse .equation',900)
 else if(lesson===6)animateArray(reveal)
 else if(lesson===7)animateNumberLine(reveal)
 else if(lesson===8)animateHundred()
 else{
  predict(document.querySelector('.reveal-result'),'17 / '+divisor+' = ?',3100)
  const sharing=document.querySelector('.sharing')
  const bounds=sharing.getBoundingClientRect()
  const dots=[...sharing.querySelectorAll('i')]
  const spacing=Math.min(27,bounds.width/12)
  for(const [index,dot] of dots.entries()){
   const box=dot.getBoundingClientRect()
   const x=bounds.left+bounds.width/2+(index%6-2.5)*spacing-box.x-box.width/2
   const y=bounds.top+bounds.height/2+(Math.floor(index/6)-1)*spacing-box.y-box.height/2
   const delay=index<15?(index%Math.floor(17/divisor)*divisor+Math.floor(index/Math.floor(17/divisor)))*85:15*85
   dot.animate([{transform:'translate('+x+'px,'+y+'px)'},{transform:'none'}],{duration:420,delay:620+delay,fill:'backwards',easing:'ease-in-out'})
  }
  document.querySelectorAll('.remainder-line .hops i').forEach((hop,index)=>{
   reveal(hop,1250+index*290,6)
  })
  reveal(document.querySelector('.proof'),3100)
 }
}
function renderLesson(){
 stopDemo()
 setStage()
 const draw=[groupSlide,pairSlide,tableSlide,moneySlide,inverseSlide,remainderSlide,arraySlide,numberLineSlide,hundredSlide]
 $('slide').innerHTML='<h1>'+titles[lesson]+'</h1>'+draw[lesson]()+
 '<div class="under"><button class="inline" id="replay">'+replay+'Повторить</button></div>'
 if(lesson===0){
  $('less').onclick=()=>{groups--;go(lesson)}
  $('more').onclick=()=>{groups++;go(lesson)}
 }
 if(lesson===2){
  highlight(row,col,false)
  document.querySelector('.matrix').onclick=e=>{
   const {x,y}=e.target.dataset
   if(x){stopDemo();highlight(+x,+y);play()}
  }
 }
 for(const btn of document.querySelectorAll('[data-d]'))btn.onclick=()=>{divisor=+btn.dataset.d;go(lesson)}
 $('replay').onclick=()=>{play();animateSlide()}
 $('steps').innerHTML=titles.map((title,i)=>'<button aria-label="'+title+'" aria-current="'+(lesson===i)+'" class="'+(i<lesson?'past':'')+'"></button>').join('')
 ;[...$('steps').children].forEach((el,i)=>el.onclick=()=>go(i))
 if(lesson===titles.length-1)$('next').innerHTML='Практика <span>→</span>'
 animateSlide()
}
function go(i){practice=false;lesson=i;renderLesson();play()}
function rand(n){return Math.floor(Math.random()*n)}
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[j],a[i]]=[a[i],a[j]]}
 return a
}
const practiceLength=16
const practiceKinds=10
const practiceHistoryKey='starMathLastRound'
let previousTasks=[]
try{
 const saved=JSON.parse(localStorage.getItem(practiceHistoryKey))
 if(Array.isArray(saved))previousTasks=saved
}catch{}
function makeQuestion(kind,a,b,r){
 const total=a*b
 const sum=Array(b).fill(a).join(' + ')
 const product=a+' × '+b+' = '+total
 const [task,answer,check,hint]=[
  [sum+' = ?',total,product,[b,a,0]],
  [a+' × '+b+' = ?',total,sum+' = '+total,[b,a,0]],
  [a+' × '+b+' = '+b+' × ?',a,product,[a,b,0]],
  [total+' / '+a+' = ?',b,product,[a,b,0]],
  [a+' × ? = '+total,b,total+' / '+a+' = '+b,[b,a,0]],
  [total+' / '+b+' = ?',a,product,[b,a,0]],
  [(total+r)+' / '+a+' = '+b+' jää ?',r,product,[a,b,r]],
  [(total+r)+' / '+a+' = ? jää '+r,b,product,[a,b,r]],
  [total+' / ? = '+a,b,product,[b,a,0]],
  ['? / '+a+' = '+b,total,product,[a,b,0]]
 ][kind]
 const proof=kind===6||kind===7?a+' × '+b+' + '+r+' = '+(total+r):check
 return {task,answer,check:proof,hint}
}
function makeSet(){
 const kinds=Array.from({length:practiceKinds},(_,kind)=>kind)
 const order=shuffle(shuffle([...kinds]).concat(shuffle([...kinds]).slice(0,practiceLength-practiceKinds)))
 const used=new Set(previousTasks)
 const set=order.map(kind=>{
  const pool=[]
  for(let a=3;a<=9;a++){
   for(let b=2;b<=(kind===0?5:9);b++){
    for(let r=1;r<=(kind===6||kind===7?a-1:1);r++){
     const candidate=makeQuestion(kind,a,b,r)
     if(!used.has(candidate.task))pool.push(candidate)
    }
   }
  }
  const question=pool[rand(pool.length)]
  used.add(question.task)
  const {answer,hint}=question
  const wrong=kind===6?Array.from({length:hint[0]},(_,k)=>k).filter(n=>n!==answer):
   [answer-1,answer+1,answer+2,answer>2?answer-2:answer+3]
  return {...question,options:shuffle([answer,...shuffle(wrong).slice(0,2)]),missed:[],done:false}
 })
 previousTasks=set.map(question=>question.task)
 try{localStorage.setItem(practiceHistoryKey,JSON.stringify(previousTasks))}catch{}
 return set
}
function showPracticeHint([groups,each,leftover]){
 const crystals='<i></i>'.repeat(each)
 const markup='<div class="sharing practice-hint" role="img" aria-label="Кристаллы в равных группах'+
 (leftover?' и отдельные кристаллы в остатке':'')+'">'+
 repeat(groups,()=>'<div>'+crystals+'</div>')+
 (leftover?'<div class="left">'+'<i></i>'.repeat(leftover)+'</div>':'')+'</div>'
 $('feedback').innerHTML=markup
 if(reduce.matches)return
 document.querySelectorAll('.practice-hint i').forEach((crystal,index)=>{
  crystal.animate([{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'none'}],
   {delay:index*24,duration:200,fill:'backwards'})
 })
}
function renderPractice(){
 stopDemo()
 practice=true
 setStage()
 $('steps').innerHTML='<span>★ '+score+' / '+practiceLength+'</span>'
 if(round===practiceLength){
  $('slide').innerHTML='<h1>Все задания решены!</h1><div class="equation quiz" aria-label="Верно с первой попытки">★ '+score+' / '+practiceLength+'</div>'
  $('next').textContent='Ещё раз'
  return
 }
 const q=questions[round]
 $('slide').innerHTML='<div class="kicker" aria-label="Номер задания">'+String(round+1).padStart(2,'0')+' / '+practiceLength+'</div>'+
  equation(q.done?q.task.replace('?',q.answer):q.task,q.task.split(' ').length>=9?'quiz long-equation':'quiz')+'<div class="answers">'+q.options.map(n=>'<button>'+n+'</button>').join('')+'</div><div id="feedback" role="status"></div>'
 $('next').disabled=!q.done
 $('next').innerHTML=(round===practiceLength-1?'Готово':'Далее')+' <span>→</span>'
 $('feedback').textContent=q.done?q.check:''
 if(!q.done&&q.missed.length)showPracticeHint(q.hint)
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
 if(!practice&&lesson<titles.length-1)return go(lesson+1)
 play()
 if(!practice&&questions.length&&round<practiceLength)renderPractice()
 else if(!practice||round===practiceLength)newPractice()
 else{round++;renderPractice()}
}
document.addEventListener('keydown',e=>{
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowRight')$('next').click()
 if(e.key==='ArrowLeft')$('back').click()
})
renderLesson()
