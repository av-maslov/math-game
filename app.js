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

document.addEventListener('fullscreenchange',()=>{
 const active=Boolean(document.fullscreenElement)
 const label=active?'Выйти из полноэкранного режима':'На весь экран'
 $('expand').title=label
 $('expand').ariaLabel=label
})

const gem='<svg aria-hidden="true" class="gem" viewBox="0 0 38 48"><use href="#gem"/></svg>'
const titles=['Равные группы','Складываем парами','Таблица умножения','Делим поровну','Обратное действие','Деление с остатком','Поворот прямоугольника','Равные прыжки','Сто двоек','Десятки и единицы','Умножение на десять','Умножение по частям']
let lesson=0,groups=3,divisor=3,row=2,col=8,practice=false,round=0,questions=[],score=0
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const label=n=>String(n).padStart(2,'0')
function equation(text,extra=''){
 return '<div class="equation '+extra+'" aria-live="polite">'+text.split(' ').map(x=>{
  const tag=['×','/','+','='].includes(x)?'i':x==='?'?'b':'span'
  return '<'+tag+'>'+x+'</'+tag+'>'
 }).join('')+'</div>'
}
function setNext(label){
 $('next').ariaLabel=label
 $('next').title=label
}
function setPosition(index,total,label){
 const text=String(index).padStart(2,'0')+' / '+total
 $('position').textContent=text
 $('position').ariaLabel=label+' '+text
 $('position').hidden=false
}
function closeMenu(){
 if($('mode-menu').matches(':popover-open'))$('mode-menu').hidePopover()
}
function setStage(){
 $('learn').setAttribute('aria-pressed',!practice)
 $('practice').setAttribute('aria-pressed',practice)
 for(const id of ['replay','back','next'])$(id).hidden=practice
 $('live-score').hidden=!practice
 $('back').disabled=!practice&&lesson===0
 $('next').disabled=false
 $('steps').hidden=practice
 setNext('Далее')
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
function bundle(){
 return '<span class="bundle">'+repeat(10,()=>'<i></i>')+'</span>'
}
function placeNumber(value){
 const tens=Math.floor(value/10),ones=value%10
 return '<div class="decimal-model" aria-label="'+value+'">'+
 repeat(tens,bundle)+'<div class="decimal-ones">'+repeat(ones,()=>'<i></i>')+'</div></div>'+
 equation(value<=10?String(value):value+' = '+(tens===1?'10':tens+' × 10')+(ones?' + '+ones:''))
}
function decimalSlide(){
 return '<div class="decimal-frame">'+placeNumber(21)+'</div>'
}
function animateDecimals(reveal){
 const frame=document.querySelector('.decimal-frame')
 const frames=Array.from({length:22},(_,value)=>value)
 const delays=[0,350,620,870,1100,1320,1540,1760,1980,2220,3000,3730,4220,4490,4760,5030,5300,5570,5840,6110,6850,7600]
 frames.forEach((value,index)=>{
  const draw=()=>{
   frame.innerHTML=placeNumber(value)
   if(value===10||value===20)reveal(frame.querySelector('.bundle:last-of-type'),0,0)
  }
  if(index===0)draw()
  else after(delays[index],draw)
 })
}
function timesTenExample(value,answer=value*10){
 return '<div class="ten-bundles">'+repeat(value,bundle)+'</div>'+equation(value+' × 10 = '+answer)
}
function timesTenSlide(){
 return '<div class="ten-examples">'+[2,3,5].map(value=>'<div class="ten-example">'+timesTenExample(value)+'</div>').join('')+'</div>'
}
function animateTimesTen(reveal){
 document.querySelectorAll('.ten-example').forEach((example,index)=>{
  const value=[2,3,5][index]
  example.innerHTML=timesTenExample(value,'?')
  reveal(example,index*1200,6)
  after(index*1200+700,()=>{
   example.innerHTML=timesTenExample(value)
   const number=example.querySelector('.equation span:last-child')
   number.innerHTML='<span class="shift-digit">'+value+'</span><span class="new-zero">0</span>'
   number.querySelector('.shift-digit').animate([{transform:'translateX(.45em)'},{transform:'none'}],
    {duration:280,easing:'ease-out'})
   reveal(number.querySelector('.new-zero'),230,0)
  })
 })
}
function splitSlide(){
 return '<div class="split-model" role="img" aria-label="Двенадцать рядов по десять и по два">'+
 '<div class="split-part"><span>12 × 10</span><div class="split-grid split-tens">'+repeat(120,()=>'<i></i>')+'</div><b>120</b></div>'+
 '<div class="split-part"><span>12 × 2</span><div class="split-grid split-ones">'+repeat(24,()=>'<i></i>')+'</div><b>24</b></div></div>'+
 '<div class="reveal-result">'+equation('12 × 12 = 120 + 24 = 144')+'</div>'
}
function animateSplit(reveal){
 const parts=document.querySelectorAll('.split-part')
 reveal(parts[0],700,0)
 reveal(parts[1],1430,0)
 reveal(parts[0].querySelector('b'),1280,0)
 reveal(parts[1].querySelector('b'),2020,0)
 predict(document.querySelector('.reveal-result'),'12 × 12 = ?',2640)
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
 else if(lesson===9)animateDecimals(reveal)
 else if(lesson===10)animateTimesTen(reveal)
 else if(lesson===11)animateSplit(reveal)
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
 showingHistory=false
 $('history').setAttribute('aria-pressed','false')
 setStage()
 const draw=[groupSlide,pairSlide,tableSlide,moneySlide,inverseSlide,remainderSlide,arraySlide,numberLineSlide,hundredSlide,decimalSlide,timesTenSlide,splitSlide]
 setPosition(lesson+1,titles.length,'Урок')
 $('slide').ariaLabel=titles[lesson]
 $('slide').innerHTML=draw[lesson]()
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
 if(lesson===titles.length-1)setNext('Практика')
 animateSlide()
}
function go(i){pendingPractice=null;practice=false;lesson=i;renderLesson();play()}
let adaptiveUsed=new Set()
let adaptiveCount=0
const practiceHistoryKey='starMathLastRound'
let previousTasks=[]
try{
 const saved=JSON.parse(localStorage.getItem(practiceHistoryKey))
 if(Array.isArray(saved))previousTasks=saved
}catch{}
function makeSet(daily){
 let parameters=generateRound(previousTasks)
 if(Array.isArray(daily)&&daily.length===practiceLength&&daily.every(validParameters)){
  const tasks=daily.map(item=>makeQuestion(...item).task)
  const used=new Set(previousTasks)
  if(new Set(tasks).size===practiceLength&&tasks.every(task=>!used.has(task)))parameters=daily
 }
 adaptiveCount=0
 const set=parameters.map(practiceQuestion)
 adaptiveUsed=new Set([...previousTasks,...set.map(question=>question.task)])
 previousTasks=set.map(question=>question.task)
 try{localStorage.setItem(practiceHistoryKey,JSON.stringify(previousTasks))}catch{}
 return set
}
function revisitMiss(question){
 const kind=question.parameters[0]
 const tierEnd=(Math.floor(round/10)+1)*10
 const upcoming=questions.slice(round+1,Math.min(tierEnd,round+6))
 if(upcoming.some(item=>item.parameters[0]===kind)||adaptiveCount>=6)return
 const later=questions.findIndex((item,index)=>index>round+5&&index<tierEnd&&!item.done&&item.parameters[0]===kind)
 const target=upcoming.findIndex((item,offset)=>
  offset>=2&&!item.done&&questions.slice(round+offset+2).some(other=>other.parameters[0]===item.parameters[0]))
 if(target<0)return
 const slot=round+target+1
 if(later>=0){
  ;[questions[slot],questions[later]]=[questions[later],questions[slot]]
  return
 }
 const variant=relatedQuestion(question.parameters,adaptiveUsed)
 if(!variant)return
 questions[slot]=variant
 adaptiveUsed.add(variant.task)
 adaptiveCount++
 previousTasks.push(variant.task)
 try{localStorage.setItem(practiceHistoryKey,JSON.stringify(previousTasks))}catch{}
}
const dailyScoresKey='starMathDailyScores'
let practiceDate=''
let showingHistory=false
let dailyScores={}
try{
 const saved=JSON.parse(localStorage.getItem(dailyScoresKey))
 if(saved&&typeof saved==='object')dailyScores=saved
}catch{}
function saveScore(){
 dailyScores[practiceDate]=Math.max(dailyScores[practiceDate]||0,score)
 try{localStorage.setItem(dailyScoresKey,JSON.stringify(dailyScores))}catch{}
}
function scorePlot(){
 const entries=Object.entries(dailyScores).filter(([date,value])=>
  /^\d{4}-\d{2}-\d{2}$/.test(date)&&Number.isInteger(value)&&value>=0&&value<=practiceLength)
  .sort(([a],[b])=>a.localeCompare(b)).slice(-10)
 if(!entries.length)return '<div class="equation quiz" aria-label="Нет завершённых раундов">★ —</div>'
 return '<div class="score-plot" role="list" aria-label="Результаты по дням">'+entries.map(([date,value])=>
  '<div class="score-column" role="listitem" aria-label="'+date+' · '+value+' / '+practiceLength+'">'+
  '<div class="score-track"><span style="--score:'+value/practiceLength+'"><b>'+value+'</b></span></div>'+
  '<time datetime="'+date+'">'+date.slice(8)+'.'+date.slice(5,7)+'</time></div>').join('')+'</div>'
}
function returnFromHistory(){
 if(practice&&questions.length)renderPractice()
 else renderLesson()
}
function openHistory(){
 if(showingHistory){returnFromHistory();return}
 pendingPractice=null
 stopDemo()
 showingHistory=true
 $('history').setAttribute('aria-pressed','true')
 $('learn').setAttribute('aria-pressed','false')
 $('practice').setAttribute('aria-pressed','false')
 for(const id of ['replay','position','steps','back','next','live-score'])$(id).hidden=true
 $('slide').ariaLabel='Результаты по дням'
 $('slide').innerHTML=scorePlot()
}
function placeValueHint({a,b,adding}){
 const tens=Math.floor(a/10)
 const ones=a%10
 const secondTens=Math.floor(b/10)
 const secondOnes=b%10
 const blocks=(bars,dots,removedBars=0,removedDots=0)=>
  '<div class="place-row"><div>'+repeat(bars,i=>'<span class="ten'+(i<removedBars?' removed':'')+'"></span>')+
  '</div><div>'+repeat(dots,i=>'<i'+(i<removedDots?' class="removed"':'')+'></i>')+'</div></div>'
 const result=adding?a+b:a-b
 const model=adding?blocks(tens,ones)+'<span aria-hidden="true">+</span>'+blocks(secondTens,secondOnes):
  blocks(tens-1,ones+10,secondTens,secondOnes)
 $('feedback').innerHTML='<div class="place-hint" role="img" aria-label="'+
  (adding?'Объединение единиц в десяток':'Размен десятка и вычитание')+'">'+model+
  '<span aria-hidden="true">→</span>'+blocks(Math.floor(result/10),result%10)+'</div>'
 if(!reduce.matches)document.querySelector('.place-hint .place-row:last-child').animate(
  [{opacity:0,transform:'translateX(-8px)'},{opacity:1,transform:'none'}],{delay:550,duration:400,fill:'backwards'})
}
function showPracticeHint(hint){
 if(!Array.isArray(hint)){placeValueHint(hint);return}
 const [groups,each,leftover]=hint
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
// Measure the unscaled content so a hint can change size without moving its anchors.
function fitPracticeFrame(){
 const frame=document.querySelector('.practice-frame')
 if(!frame)return
 const equation=frame.querySelector('.equation')
 const response=frame.querySelector('.practice-response')
 const widthScale=Math.min(1,(frame.clientWidth-8)/equation.offsetWidth)
 const responseRoom=frame.clientHeight-response.offsetTop-5
 const heightScale=Math.max(.55,Math.min(1,responseRoom/response.offsetHeight))
 frame.style.setProperty('--equation-scale',Math.min(widthScale,heightScale))
 frame.style.setProperty('--response-scale',heightScale)
}
window.addEventListener('resize',fitPracticeFrame)
document.fonts?.ready.then(fitPracticeFrame)
function renderPractice(){
 stopDemo()
 showingHistory=false
 $('history').setAttribute('aria-pressed','false')
 practice=true
 setStage()
 $('slide').ariaLabel='Практика'
 $('steps').replaceChildren()
 if(round===practiceLength){
  $('slide').innerHTML='<div class="equation quiz" aria-label="Верно с первой попытки">★ '+score+' / '+practiceLength+'</div>'
  $('slide').insertAdjacentHTML('beforeend','<button class="again" id="again">Ещё раз</button>')
  $('again').onclick=()=>{play();newPractice()}
  $('position').hidden=true
  $('live-score').hidden=true
  return
 }
 const q=questions[round]
 setPosition(round+1,practiceLength,'Задание')
 $('live-score').textContent='★ '+score
 $('live-score').ariaLabel='Верно с первой попытки: '+score
 $('slide').innerHTML='<div class="practice-frame">'+
  equation(q.done?q.task.replace('?',q.answer):q.task,'quiz')+
  '<div class="practice-response"><div class="answers">'+q.options.map(n=>'<button>'+n+'</button>').join('')+
  '</div><div id="feedback" role="status"></div></div></div>'
 if(q.done)after(reduce.matches?450:850,advancePractice)
 $('feedback').textContent=q.done?q.check:''
 if(!q.done&&q.missed.length)showPracticeHint(q.hint)
 fitPracticeFrame()
 for(const btn of document.querySelectorAll('.answers button')){
  const n=Number(btn.textContent)
  btn.disabled=q.done||q.missed.includes(n)
  if(q.missed.includes(n))btn.className='wrong'
  if(q.done&&n===q.answer)btn.className='right'
  btn.onclick=()=>{
   if(n===q.answer){
    if(!q.missed.length)score++
    q.done=true
    if(round===practiceLength-1)saveScore()
    play(true)
   }else{
    if(!q.missed.length)revisitMiss(q)
    q.missed.push(n)
   }
   renderPractice()
   if(!q.done)document.querySelector('.answers button:not(:disabled)')?.focus({preventScroll:true})
  }
 }
}
function advancePractice(){
 round++
 renderPractice()
 if(!$('mode-menu').matches(':popover-open')){
  document.querySelector('.answers button, #again')?.focus({preventScroll:true})
 }
}
const dailyUrl='https://raw.githubusercontent.com/av-maslov/math-game/academy-daily/daily.json'
let pendingPractice=null
let lastDailyDate=''
async function loadDaily(date){
 if(location.hostname!=='av-maslov.github.io')return
 try{
  const response=await fetch(dailyUrl,{signal:AbortSignal.timeout(1500)})
  if(response.ok)return (await response.json())?.[date]
 }catch{}
}
async function newPractice(){
 if(pendingPractice)return
 const request={}
 pendingPractice=request
 const date=new Date().toISOString().slice(0,10)
 const daily=lastDailyDate===date?undefined:await loadDaily(date)
 if(pendingPractice!==request)return
 pendingPractice=null
 lastDailyDate=date
 practiceDate=date
 questions=makeSet(daily)
 round=score=0
 renderPractice()
}
$('mode-menu').addEventListener('click',event=>{
 if(event.target.closest('button'))closeMenu()
})
$('history').onclick=openHistory
$('learn').onclick=()=>go(lesson)
$('practice').onclick=()=>{play();if(questions.length)renderPractice();else newPractice()}
$('back').onclick=()=>{
 if(!practice&&!showingHistory&&lesson>0)go(lesson-1)
}
$('next').onclick=()=>{
 if(practice||showingHistory)return
 if(lesson<titles.length-1)return go(lesson+1)
 play()
 if(questions.length&&round<practiceLength)renderPractice()
 else newPractice()
}
document.addEventListener('keydown',e=>{
 if(practice||showingHistory||e.repeat||e.altKey||e.ctrlKey||e.metaKey||$('mode-menu').matches(':popover-open'))return
 if(e.key==='ArrowRight')$('next').click()
 if(e.key==='ArrowLeft')$('back').click()
})
newPractice()
