const $=id=>document.getElementById(id)
const icons={
 book:'M12 6Q7 2 2 4V19Q7 17 12 21Q17 17 22 19V4Q17 2 12 6V21',
 game:'M8 6H16Q21 5 22 17Q22 22 17 17L15 15H9L7 17Q2 22 2 17Q3 5 8 6ZM6 11H10M8 9V13M16 11h.2M18 9h.2',
 sound:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 mute:'M3 9H7L12 5V19L7 15H3ZM16 10L21 15M21 10L16 15',
 step:'M5 5L15 12L5 19ZM19 5V19',play:'M6 4L19 12L6 20Z',pause:'M7 5V19M17 5V19',
 reset:'M4 10A8 8 0 1 1 6 18M4 4V10H10',
 star:'M12 2L15 8L22 9L17 14L18 21L12 18L6 21L7 14L2 9L9 8Z',
 rest:'M4 12H20M12 5h.1M12 19h.1'}
function icon(k){return `<svg width="24" height="24" viewBox="0 0 24 24"><path d="${icons[k]}" fill="${k==='star'?'#ffcd32':k==='play'?'currentColor':'none'}" stroke="${k==='star'?'#efa312':'currentColor'}" stroke-width="${k==='rest'?4:2.2}" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
function cargo(coin=false,small=false){
 return `<svg width="${small?28:64}" class="${small?'':'item'}" viewBox="0 0 64 64">${coin?
 '<circle cx="32" cy="33" r="29" fill="#e79513"/><circle cx="32" cy="30" r="27" fill="#ffdc49" stroke="#ffba19" stroke-width="3"/><circle cx="32" cy="30" r="21" stroke="#efa018" stroke-width="2" fill="none"/><text x="32" y="41" text-anchor="middle" fill="#b46b0b" font-size="31" font-weight="900">₽</text>':
 '<g class="crystal"><path d="M32 2L55 19 50 45 32 62 14 45 9 19Z" fill="#087dcc" stroke="#90fffb" stroke-width="2"/><path d="M9 19L32 2 23 22 14 45Z" fill="#61faff"/><path d="M32 2L55 19 41 22Z" fill="#afffff"/><path d="M23 22L32 2 41 22 37 44 32 62 24 44Z" fill="#00e8d5"/><path d="M55 19L50 45 37 44Z" fill="#008caa"/><path d="M14 45L24 44 32 62Z" fill="#1ccada"/><path d="M50 45L37 44 32 62Z" fill="#5050ff"/><path d="M36 13L20 35H31L27 50 45 27H34Z" fill="white" stroke="#0986af" stroke-width="1.5"/></g>'}</svg>`
}
function drone(i){
 const color=['#42e4ff','#ffad38','#bb8cff'][i]
 const hull=['M38 52L68 29H132L162 52L149 92L123 105H77L51 92Z','M51 88V49Q56 19 100 19T149 49V88L130 102H70Z','M47 40L68 27H132L153 40V78L122 105H78L47 78Z'][i]
 const lens=['<path d="M56 54H144L134 75L100 82L66 75Z"/><path d="M69 62L96 67M104 67L131 62" stroke-width="6"/>','<circle cx="100" cy="61" r="30"/><circle cx="100" cy="61" r="19" stroke-width="5"/><circle cx="100" cy="61" r="10" fill="currentColor"/><circle cx="96" cy="57" r="4" fill="white"/>','<rect x="57" y="46" width="86" height="31" rx="8"/><path stroke-width="8" d="M69 60H131"/><path stroke="#fff" d="M75 60H125"/>'][i]
 const wing=`<path d="M49 54H30L14 76L22 99L46 90L61 65" fill="url(#metal${i})"/><path d="M29 70L21 80L26 92L34 82Z" fill="currentColor"/><path d="M32 89L19 110L40 100" fill="#46617e"/>`
 return `<div class="friend" id="f${i}" style="color:${color}"><svg viewBox="0 0 200 164">
 <defs><linearGradient id="metal${i}" x2=".28" y2="1"><stop stop-color="#fff"/><stop offset=".44" stop-color="#adc4d9"/><stop offset=".46" stop-color="#7693b4"/><stop offset=".8" stop-color="#465b7b"/><stop offset="1" stop-color="#15233b"/></linearGradient></defs>
 <g class="float" style="animation-delay:-${i*.8}s" stroke="#0a1122" stroke-width="3" stroke-linejoin="round">
 <path d="M48 58V17M144 56V31" stroke="#8fadc4"/><circle cx="48" cy="16" r="4" fill="currentColor"/>
 ${wing}<g transform="translate(200) scale(-1 1)">${wing}</g>
 <path d="${hull}" fill="url(#metal${i})"/>
 <path d="M76 37L88 26H112L124 37" fill="currentColor" stroke="none"/>
 <path d="M72 86L87 97H113L128 86" fill="#13243c"/>
 <g stroke="currentColor" stroke-width="2" fill="#06101f" class="glow">${lens}</g>
 <path d="M91 91h18" stroke="currentColor"/></g>
 <path d="M9 123L23 110H177L191 123V147L179 160H21L9 147Z" fill="#060e1eee" stroke="currentColor" stroke-width="2"/>
 <path d="M12 128V144M188 128V144" stroke="currentColor" stroke-width="5"/>
 </svg><div class="group" id="g${i}"></div><span class="label">${['ВЕГА','МАРС','ОРИОН'][i]} <b id="num${i}">0</b></span></div>`
}
let guess=null, checking=false
let game=0,mode=0,total,count,coin,moved,timer,done,round=0,stars=0,sound=true,audio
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
function drawSound(){$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').ariaLabel=sound?'Выключить звук':'Включить звук'}
function score(){$('score').innerHTML=icon('star')+stars}
function button(label,fn,cls='',attrs=''){return `<button class="${cls}" onclick="${fn}" ${attrs}>${label}</button>`}
const lessons=[[6,3,false],[8,2,true],[8,3,false]]
function start(g=game,m=mode,r=0){
 clearInterval(timer);timer=null;game=g;mode=m;round=r;done=false;moved=0;guess=null;checking=false
 ;[total,count,coin]=game?[[6,3,false],[4,2,true],[9,3,false],[7,2,true],[8,3,false]][(round+mode*2)%5]:lessons[mode]
 if(game&&mode===1)total=[7,5,8,10,5][round]
 if(game&&mode===2){
  count=3;total=[9,11,8,12,10][round];coin=round%2===1
 }
 $('sector').textContent=game?'МИССИЯ 0'+(mode+1)+'  /  ЭТАП 0'+(round+1)+' ИЗ 05':'БОРТОВОЙ ТРЕНАЖЁР  /  УРОК 0'+(mode+1)
 $('status').innerHTML=''
 $('nav').innerHTML=['Уроки','Миссии'].map((s,i)=>button(icon(i?'game':'book')+s,'start('+i+',0)',game===i?'on':'')).join('')
 $('title').textContent=game?['Загрузи дроны','Вычисли остаток','Рассчитай груз'][mode]:['Делим поровну','Делим деньги','Делим с остатком'][mode]
 $('subtitle').textContent=game?['Распредели груз между дронами поровну.','Сколько предметов останется на станции?','Найди частное и остаток за два хода.'][mode]:['Для старта каждому дрону нужно поровну кристаллов энергии.','Каждая монета стоит один рубль. Разделим деньги поровну.','Кристаллы нельзя дробить. Сколько останется на станции?'][mode]
 $('tabs').innerHTML=(game?['Груз','Остаток','Эксперт']:['Энергия','Монеты','С остатком']).map((s,i)=>button((game?'':i===2?icon('rest'):cargo(i===1,true))+s,`start(${game},${i})`,i===mode?'on':'')).join('')
 $('people').innerHTML=Array.from({length:count},(_,i)=>drone(i)).join('')
 $('pile').innerHTML=cargo(coin).repeat(total)
 $('question').textContent=`${total} ${coin?(total<5?'монеты':'монет'):(total<5?'кристалла':'кристаллов')} на ${count===3?'троих':'двоих'}. ${game&&mode===1?'Сколько останется?':'Сколько получит каждый?'}`
 $('hint').textContent='Каждый круг — по одному предмету каждому дрону. Посчитай, сколько кругов получится.'
 if(game){
 if(!mode)for(let i=0;i<count;i++){
 const f=$('f'+i);f.classList.add('playable');f.tabIndex=0;f.role='button';f.onclick=()=>give(i);f.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();give(i)}}
 }
 $('hint').textContent=mode===2?'Сначала выбери, сколько получит каждый дрон.':mode?'Выбери число предметов, которые останутся после раздачи.':'Нажимай на дронов по очереди. Дай каждому по одному, затем начни новый круг.'
 }
 controls()
}
function controls(){
 const rest=total%count,q=Math.floor(total/count)
 $('formula').innerHTML=`${total} : ${count} = <b>${done?q:guess??'?'}</b>`+(done&&rest?' ост. '+rest:'')
 let html=button(icon('reset'),'start(game,mode,round)','', 'aria-label="Начать заново"')
 if(done)html+=button(game?(round===4?'Сыграть ещё':'Дальше')+' →':mode===2?'К миссиям →':'Следующий урок →',game?'start(game,mode,(round+1)%5)':mode===2?'start(1,0)':'start(0,mode+1)','primary')
 else if(!game)html+=button(icon('step')+'По шагам','step()','secondary')+button(timer?icon('pause')+'Пауза':icon('play')+(moved?'Продолжить':'Разделить'),'auto()','primary')
 else if(mode===2&&guess===null)html+='<div class="answers">'+[1,2,3,4,5].map(i=>button(i,'answer('+i+')','secondary')).join('')+'</div>'
 else if(mode)html+='<div class="answers">'+Array.from({length:count+1},(_,i)=>button(i,'answer('+i+')','secondary')).join('')+'</div>'
 else html+=button('Готово','answer(total-moved)','primary')
 $('actions').innerHTML=html
}
function fly(node,from){
 const to=node.getBoundingClientRect()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)node.animate([{transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(1.2)`},{transform:'none'}],{duration:420,easing:'ease-in-out'})
}
function move(i){
 const node=$('pile').firstElementChild,from=node.getBoundingClientRect()
 $('g'+i).append(node);moved++
 fly(node,from)
 $('num'+i).textContent=$('g'+i).childElementCount
 if(moved%count===0){
  const remaining=total-moved
  $('status').innerHTML=`<span>Круг ${moved/count} · ${remaining+count} − ${count} = ${remaining}</span>`
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('status').animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1)'}],{duration:350})
 }
 beep(i*4)
}
function give(i){
 if(done||checking)return
 if(moved>=total-total%count){$('hint').textContent='На новый круг не хватит. Нажми «Готово».';return}
 if($('g'+i).childElementCount>Math.floor(moved/count)){$('hint').textContent='Этот дрон уже получил свою долю в этом круге. Выбери другой.';return}
 move(i);$('hint').textContent=moved===total-total%count?'Проверь, у всех ли поровну, и нажми «Готово».':'Продолжай раздавать поровну!'
}
function answer(n){
 if(done||checking)return
 if(mode===2&&guess===null){
  if(n!==Math.floor(total/count)){
   $('hint').textContent=n*count>total?`Нужно ${n} × ${count} = ${n*count}. Столько нет. Попробуй меньше.`:'Хватит ещё на один круг. Попробуй больше.'
   return
  }
  guess=n;controls();beep(5)
  $('question').textContent=`Сколько останется из ${total}, если каждый получит по ${n}?`
  $('hint').textContent=`Дроны заберут ${count} × ${n}. Выбери остаток.`
  return
 }
 if(n!==total%count){$('hint').textContent=!mode?'Можно раздать ещё. Заверши круг и проверь снова.':n>=count?'Из этого остатка получится ещё целый круг!':`Подсказка: ${count} × ${Math.floor(total/count)} = ${total-total%count}. Сколько осталось от ${total}?`;return}
 stars++;try{localStorage.stars=stars}catch{}score()
 if(mode){checking=true;$('actions').innerHTML='';$('hint').textContent='Верно! Проверим раздачей.';timer=setInterval(tick,480);tick()}else finish()
}
function step(){clearInterval(timer);timer=null;tick()}
function auto(){if(timer){clearInterval(timer);timer=null}else{timer=setInterval(tick,850);tick()}controls()}
function tick(){
 if(moved===total-total%count){finish();return}
 move(moved%count)
 $('hint').textContent=moved%count?`Раздаём по одному. В этом круге осталось раздать ещё ${count-moved%count}.`:`Круг завершён! У каждого по ${moved/count}. `+(total-moved>=count?'Хватит ещё на один круг.':'')
 if(moved===total-total%count)finish()
 else if(!game)controls()
}
function finish(){
 clearInterval(timer);timer=null;done=true;checking=false;controls();beep(12)
 $('status').innerHTML='<span>Полных кругов: '+Math.floor(total/count)+' · Остаток: '+total%count+'</span>'
 if(!game)$('actions').insertAdjacentHTML('afterbegin',button('Проверить','rejoin()','secondary'))
 const r=total%count,q=Math.floor(total/count)
 if(r){
  for(let i=r;i<count;i++){
   const hole=document.createElement('span')
   hole.className='slot';hole.textContent='?'
   $('pile').append(hole)
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)hole.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1)'}],{duration:500})
  }
  $('question').textContent='Для нового круга нужно '+count+'. Не хватает: '+(count-r)+'.'
 }
 $('hint').textContent=(game?(round===4?'Победа! Все 5 раундов пройдены! ':'Верно! +1 ★ '):'')+`У каждого по ${q}. `+(r?`Остаток — ${r}. Это меньше, чем ${count}, поэтому на новый круг не хватит. `:'Раздали всё! ')+`${count} × ${q}${r?' + '+r:''} = ${total}.`
}
function rejoin(){
 document.querySelectorAll('.slot').forEach(n=>n.remove())
 $('actions').innerHTML=''
 const q=Math.floor(total/count),r=total%count
 let index=0
 $('question').textContent='Соберём груз обратно. Получится исходное число?'
 $('hint').textContent='Возвращаем груз по одному дрону. Прибавим к остатку все равные части.'
 function collect(){
  const nodes=[...$('g'+index).children]
  const positions=nodes.map(n=>n.getBoundingClientRect())
  $('pile').append(...nodes)
  nodes.forEach((n,j)=>fly(n,positions[j]))
  $('num'+index).textContent=0
  beep(8-index*3);index++
  $('status').innerHTML='<span>'+[...(r?[r]:[]),...Array(index).fill(q)].join(' + ')+' = '+(r+index*q)+'</span>'
  if(index===count){
   clearInterval(timer);timer=null
   $('question').textContent='Весь груз на месте!'
   $('hint').textContent=`${count} группы по ${q}${r?' и остаток '+r:''}. Всего: ${count} × ${q}${r?' + '+r:''} = ${total}. Умножение помогает проверить деление.`
   controls()
  }
 }
 timer=setInterval(collect,1100);collect()
}
score();drawSound();start(0,0)
