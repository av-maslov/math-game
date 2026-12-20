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
 '<circle cx="32" cy="33" r="29" fill="#e79513"/><circle cx="32" cy="30" r="27" fill="#ffdc49" stroke="#ffba19" stroke-width="3"/><circle cx="32" cy="30" r="21" stroke="#efa018" stroke-width="2" fill="none"/><text x="32" y="41" text-anchor="middle" fill="#b46b0b" font-size="31" font-weight="900">¢</text>':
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
 </svg><div class="group" id="g${i}"></div><span class="label">${['VEGA','MARS','ORION'][i]} <b id="num${i}">0</b></span></div>`
}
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
function drawSound(){$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').ariaLabel=sound?'Mute':'Unmute'}
function score(){$('score').innerHTML=icon('star')+stars}
function button(label,fn,cls='',attrs=''){return `<button class="${cls}" onclick="${fn}" ${attrs}>${label}</button>`}
const lessons=[[6,3,false],[8,2,true],[8,3,false]]
function start(g=game,m=mode,r=0){
 clearInterval(timer);timer=null;game=g;mode=m;round=r;done=false;moved=0
 $('arena').hidden=!game
 document.querySelector('.scene').classList.toggle('mission',!!game)
 $('sector').textContent=game?'MISSION 0'+(mode+1)+'   /   STAGE '+(round+1)+' OF 5':'FLIGHT ACADEMY   /   LESSON 0'+(mode+1)
 $('status').innerHTML=''
 $('nav').innerHTML=['Lessons','Missions'].map((s,i)=>button(icon(i?'game':'book')+s,'start('+i+',0)',game===i?'on':'')).join('')
 $('title').textContent=(game?['Asteroid patrol','Crack the vault','Reactor control']:['Share equally','Split the credits','Find the remainder'])[mode]
 $('subtitle').textContent=(game?['Blast the asteroid marked with the correct answer.','Use the remainders to unlock all five bolts.','Balance the reactor by entering both power settings.']:['Each drone needs the same number of energy crystals.','Each coin is worth one credit. Share them equally.','Crystals cannot be split. What stays on the station?'])[mode]
 $('tabs').innerHTML=(game?['Patrol','Vault','Reactor']:['Energy','Coins','Remainder']).map((s,i)=>button((game?'':i===2?icon('rest'):cargo(i===1,true))+s,`start(${game},${i})`,i===mode?'on':'')).join('')
 if(game)return mission()
 ;[total,count,coin]=lessons[mode]
 $('people').innerHTML=Array.from({length:count},(_,i)=>drone(i)).join('')
 $('pile').innerHTML=cargo(coin).repeat(total)
 $('question').textContent=`${total} ${coin?'coins':'crystals'} for ${count} drones. How many per drone?`
 $('hint').textContent='Each round gives one item to every drone. How many full rounds can you make?'
 controls()
}
function controls(){
 const rest=total%count,q=Math.floor(total/count)
 $('formula').innerHTML=`${total} ÷ ${count} = <b>${done?q:'?'}</b>`+(done&&rest?' R '+rest:'')
 let html=button(icon('reset'),'start(game,mode,round)','', 'aria-label="Restart"')
 if(done)html+=button(mode===2?'Missions →':'Next lesson →',mode===2?'start(1,0)':'start(0,mode+1)','primary')
 else if(!game)html+=button(icon('step')+'Step','step()','secondary')+button(timer?icon('pause')+'Pause':icon('play')+(moved?'Resume':'Divide'),'auto()','primary')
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
  $('status').innerHTML=`<span>Round ${moved/count} · ${remaining+count} − ${count} = ${remaining}</span>`
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('status').animate([{opacity:0,transform:'scale(.9)'},{opacity:1,transform:'scale(1)'}],{duration:350})
 }
 beep(i*4)
}
function step(){clearInterval(timer);timer=null;tick()}
function auto(){if(timer){clearInterval(timer);timer=null}else{timer=setInterval(tick,850);tick()}controls()}
function tick(){
 if(moved===total-total%count){finish();return}
 move(moved%count)
 $('hint').textContent=moved%count?`One per drone. Give out ${count-moved%count} more to finish this round.`:`Round complete! Each drone has ${moved/count}. Enough for another round!`
 if(moved===total-total%count)finish()
 else if(!game)controls()
}
function finish(){
 clearInterval(timer);timer=null;done=true;controls();beep(12)
 $('status').innerHTML='<span>Full rounds: '+Math.floor(total/count)+' · Remainder: '+total%count+'</span>'
 if(!game)$('actions').insertAdjacentHTML('afterbegin',button('Check','rejoin()','secondary'))
 const r=total%count,q=Math.floor(total/count)
 if(r){
  for(let i=r;i<count;i++){
   const hole=document.createElement('span')
   hole.className='slot';hole.textContent='?'
   $('pile').append(hole)
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)hole.animate([{opacity:0,transform:'scale(.3)'},{opacity:1,transform:'scale(1)'}],{duration:500})
  }
  $('question').textContent=`A full round needs ${count}. We are ${count-r} short.`
 }
 $('hint').textContent=`Each drone gets ${q}. `+(r?`The remainder is ${r}. That’s less than ${count}, so we stop. `:'Nothing left! ')+`${count} × ${q}${r?' + '+r:''} = ${total}.`
}
function rejoin(){
 document.querySelectorAll('.slot').forEach(n=>n.remove())
 $('actions').innerHTML=''
 const q=Math.floor(total/count),r=total%count
 let index=0
 $('question').textContent='Bring the cargo back. Will we get the starting number?'
 $('hint').textContent='Add each equal group back to the leftovers, one drone at a time.'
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
   $('question').textContent='All cargo recovered!'
   $('hint').textContent=`Check with multiplication. ${count} groups of ${q}${r?' plus '+r+' left over':''} gives ${count} × ${q}${r?' + '+r:''} = ${total}.`
   controls()
  }
 }
 timer=setInterval(collect,1100);collect()
}

const randomInt=n=>Math.floor(Math.random()*n)
function mission(){
 const arena=$('arena')
 arena.classList.remove('success')
 count=round+2
 const q=2+round+randomInt(4)
 const r=mode===0?0:mode===1?randomInt(count):1+randomInt(count-1)
 total=q*count+r
 const prompt=[`${total} ÷ ${count} = ?`,`Remainder of ${total} ÷ ${count}`,`${total} units • ${count} reactors`][mode]
 const meter=Array.from({length:5},(_,i)=>`<i class="${i<round?'lit':''}"></i>`).join('')
 const field=(id,label)=>`<label>${label}<input type="text" inputmode="numeric" autocomplete="off" maxlength="2" id="${id}" pattern="[0-9]+" required placeholder="?" enterkeyhint="${id==='quotient'?'next':'go'}"></label>`
 let board
 if(mode===0){
  const targets=[q-1,q,q+1,q+2]
  for(let i=3;i>0;i--){
   const j=randomInt(i+1)
   ;[targets[i],targets[j]]=[targets[j],targets[i]]
  }
  board='<div class="rocks">'+targets.map((n,i)=>button(`<svg viewBox="0 0 120 120"><path fill="#465674" stroke="#90b5d5" stroke-width="3" d="M7 43L27 12 68 4 99 23 115 64 92 105 53 114 16 91Z"/><path fill="#8297b2" d="M7 43L27 12 68 4 49 24 31 30 18 61Z"/><path fill="#25344e" d="M16 91L66 91 97 64 99 23 115 64 92 105 53 114Z"/><g fill="#17283c"><circle cx="36" cy="27" r="8"/><circle cx="84" cy="86" r="10"/><circle cx="25" cy="77" r="5"/></g></svg><strong>${n}</strong>`,`fire(this,${n})`,'rock',`style="--delay:-${i*.83}s"`)).join('')+'</div>'
 }else{
  const face=mode===1?'<div class="lock"><span>◆</span></div>':'<div class="core">ϟ</div>'
  board=`<form id="console">${face}${mode===2?field('quotient','Units each'):''}${field('remainder',mode===1?'Access code':'Left over')}${button(mode===1?'Unlock':'Power up','','primary','type="submit"')}</form>`
 }
 arena.innerHTML=`<div class="meter">${meter}</div><div class="task">${prompt}</div>${board}`
 $('formula').textContent=['Clear the route','Security vault','Power grid'][mode]
 $('actions').innerHTML=button('Hint','clue()','secondary')
 $('hint').textContent=['Tap the answer to fire.','Type the leftover amount. Enter 0 if nothing remains.','Type the equal share and the remainder. Use as much energy as possible.'][mode]
 if(mode){
  $('console').onsubmit=e=>{
   e.preventDefault()
   if(done)return
   if(mode===2&&Number($('quotient').value)!==q){
    const used=Number($('quotient').value)*count
    retry(used>total?`That needs ${used} units. Reduce the share.`:`${total-used} units still available. Give each reactor more.`,'quotient')
   }else if(Number($('remainder').value)!==r){
    retry(Number($('remainder').value)>=count?`The remainder must be smaller than ${count}.`:`${count} × ${q} = ${count*q}. Subtract that from ${total}.`,'remainder')
   }else win()
  }
  if(mode===2)$('quotient').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('remainder').focus()}}
 }
}
function retry(message,id){
 beep(-9);$('hint').textContent=message
 if(id){$(id).focus();$(id).select()}
}
function clue(){
 const q=Math.floor(total/count)
 $('hint').textContent=mode===0?`Which number times ${count} makes ${total}?`:`The largest multiple of ${count} that fits is ${count*q}. What is left from ${total}?`
}
function fire(rock,n){
 if(done)return
 if(n*count!==total){
  rock.disabled=true
  retry(`${n} × ${count} = ${n*count}. Aim for a ${n*count>total?'smaller':'larger'} number.`)
 }else{rock.classList.add('hit');win()}
}
function win(){
 done=true;stars++;score();beep(12)
 try{localStorage.stars=stars}catch{}
 $('arena').classList.add('success')
 $('arena').querySelectorAll('input,button').forEach(el=>el.disabled=true)
 $('arena').querySelectorAll('i')[round].classList.add('lit')
 $('arena').querySelector('.task').textContent=round===4?'Mission complete!': ['Direct hit!','Bolt released!','Reactor online!'][mode]
 const r=total%count,q=Math.floor(total/count)
 $('formula').textContent=`${total} ÷ ${count} = ${q}${r?' R '+r:''}`
 $('hint').textContent=`+1 ★    Check: ${count} × ${q}${r?' + '+r:''} = ${total}`
 $('actions').innerHTML=button(round===4?'Play again':'Next stage →','start(1,mode,(round+1)%5)','primary')
}
score();drawSound();start(0,0)

const words={
 ORBIT:'ОРБИТА',Lessons:'Уроки',Missions:'Миссии',VEGA:'ВЕГА',MARS:'МАРС',ORION:'ОРИОН',
 'Asteroid patrol':'Патруль астероидов','Crack the vault':'Открой сейф','Reactor control':'Запуск реакторов',
 'Share equally':'Делим поровну','Split the credits':'Делим кредиты','Find the remainder':'Делим с остатком',
 'Blast the asteroid marked with the correct answer.':'Сбей астероид с правильным ответом.',
 'Use the remainders to unlock all five bolts.':'Введи остатки, чтобы открыть пять замков.',
 'Balance the reactor by entering both power settings.':'Введи два числа, чтобы запустить реакторы.',
 'Each drone needs the same number of energy crystals.':'Каждому дрону нужно поровну кристаллов энергии.',
 'Each coin is worth one credit. Share them equally.':'Одна монета стоит один кредит. Раздели монеты поровну.',
 'Crystals cannot be split. What stays on the station?':'Кристаллы нельзя дробить. Что останется на станции?',
 Patrol:'Патруль',Vault:'Сейф',Reactor:'Реактор',Energy:'Энергия',Coins:'Монеты',Remainder:'Остаток',
 'Each round gives one item to every drone. How many full rounds can you make?':'Каждый круг даём по одному предмету каждому дрону. Сколько полных кругов получится?',
 'Missions →':'К миссиям →','Next lesson →':'Дальше →',Step:'По шагам',Pause:'Пауза',Resume:'Продолжить',Divide:'Разделить',Check:'Проверить',
 'Bring the cargo back. Will we get the starting number?':'Вернём груз. Получится исходное число?',
 'Add each equal group back to the leftovers, one drone at a time.':'Добавляем к остатку груз каждого дрона по очереди.',
 'All cargo recovered!':'Весь груз на месте!',
 'Units each':'На каждый','Access code':'Код доступа','Left over':'Остаток',Unlock:'Открыть','Power up':'Запуск',
 'Clear the route':'Очисти путь','Security vault':'Сейф','Power grid':'Энергосеть',Hint:'Подсказка',
 'Tap the answer to fire.':'Нажми на ответ, чтобы выстрелить.',
 'Type the leftover amount. Enter 0 if nothing remains.':'Введи остаток. Если ничего не осталось, введи 0.',
 'Type the equal share and the remainder. Use as much energy as possible.':'Введи долю каждого реактора и остаток. Используй максимум энергии.',
 'Mission complete!':'Миссия выполнена!','Direct hit!':'Точно в цель!','Bolt released!':'Замок открыт!','Reactor online!':'Реактор включён!',
 'Play again':'Ещё раз','Next stage →':'Дальше →'
}
const phrases=[
 [/^MISSION 0(\d+) +\/ +STAGE (\d+) OF 5/,'МИССИЯ 0$1 / ЭТАП $2 ИЗ 5'],
 [/FLIGHT ACADEMY +\/ +LESSON/,'ЛЁТНАЯ АКАДЕМИЯ / УРОК'],
 [/(\d+) coins for (\d+) drones. How many per drone\?/,'$1 монет на $2 дрона. Сколько получит каждый?'],
 [/(\d+) crystals for (\d+) drones. How many per drone\?/,'$1 кристаллов на $2 дрона. Сколько получит каждый?'],
 [/^Round (\d+)/,'Круг $1'],[/Full rounds:/,'Полных кругов:'],[/Remainder:/,'Остаток:'],
 [/One per drone. Give out (\d+) more to finish this round./,'Даём по одному. До конца круга осталось раздать ещё $1.'],
 [/Round complete! Each drone has (\d+). Enough for another round!/,'Круг завершён! У каждого по $1. Хватит ещё на круг!'],
 [/A full round needs (\d+). We are (\d+) short./,'Для круга нужно $1. Не хватает: $2.'],
 [/Each drone gets (\d+). /,'У каждого по $1. '],[/Nothing left!/,'Раздали всё!'],
 [/The remainder is (\d+). That’s less than (\d+), so we stop./,'Остаток — $1. Это меньше, чем $2, поэтому останавливаемся.'],
 [/Check with multiplication. (\d+) groups of (\d+)(?: plus (\d+) left over)? gives /,(_,a,b,c)=>`Проверим умножением. ${a} группы по ${b}${c?' и остаток '+c:''}. Всего: `],
 [/Remainder of /,'Остаток от '],[/(\d+) units • (\d+) reactors/,'Энергия: $1 • Реакторов: $2'],
 [/That needs (\d+) units. Reduce the share./,'Нужно $1 ед. энергии. Уменьши долю.'],
 [/(\d+) units still available. Give each reactor more./,'Осталось $1 ед. энергии. Дай каждому реактору больше.'],
 [/The remainder must be smaller than (\d+)./,'Остаток должен быть меньше $1.'],
 [/Subtract that from (\d+)./,'Вычти это число из $1.'],
 [/Which number times (\d+) makes (\d+)\?/,'Какое число при умножении на $1 даёт $2?'],
 [/The largest multiple of (\d+) that fits is (\d+). What is left from (\d+)\?/,'Ближайшее кратное $1 снизу — $2. Сколько останется от $3?'],
 [/Aim for a smaller number./,'Выбери число поменьше.'],[/Aim for a larger number./,'Выбери число побольше.'],
 [/Check:/,'Проверка:'],[/ R /,' ост. ']
]
// Keep original text nodes so toggling never restarts a round or replaces an input.
let russian=false
try{russian=localStorage.orbitLanguage==='ru'}catch{}
const originals=new WeakMap()
function translateNode(node){
 if(node.nodeType!==3){
  node.childNodes.forEach(translateNode)
  return
 }
 if(!originals.has(node))originals.set(node,node.data)
 const en=originals.get(node)
 const value=russian?(words[en]??phrases.reduce((v,[pattern,replacement])=>v.replace(pattern,replacement),en)):en
 if(node.data!==value)node.data=value
}
function accessibility(){
 $('sound').ariaLabel=russian?(sound?'Выключить звук':'Включить звук'):(sound?'Mute':'Unmute')
 const reset=$('actions').querySelector('[aria-label]')
 if(reset)reset.ariaLabel=russian?'Начать заново':'Restart'
}
function renderLanguage(){
 document.documentElement.lang=russian?'ru':'en'
 document.title=russian?'Орбита · Деление':'Orbit · Division Academy'
 $('language').innerHTML=russian?'EN / <b>RU</b>':'<b>EN</b> / RU'
 $('language').ariaLabel=russian?'Switch to English':'Переключить на русский'
 document.querySelectorAll('header,main').forEach(translateNode)
 accessibility()
}
function switchLanguage(){
 russian=!russian
 try{localStorage.orbitLanguage=russian?'ru':'en'}catch{}
 renderLanguage()
}
const observer=new MutationObserver(records=>{
 if(!russian)return
 for(const record of records)record.addedNodes.forEach(translateNode)
 accessibility()
})
observer.observe(document.body,{subtree:true,childList:true})
renderLanguage()
