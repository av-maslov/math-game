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
function fruit(coin=false,small=false){
 return `<svg width="${small?28:64}" class="${small?'':'item'}" viewBox="0 0 64 64">${coin?
 '<circle cx="32" cy="33" r="29" fill="#e79513"/><circle cx="32" cy="30" r="27" fill="#ffdc49" stroke="#ffba19" stroke-width="3"/><circle cx="32" cy="30" r="21" stroke="#efa018" stroke-width="2" fill="none"/><text x="32" y="41" text-anchor="middle" fill="#b46b0b" font-size="31" font-weight="900">₽</text>':
 '<path d="M32 22Q34 10 26 5" stroke="#774123" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M32 15Q33 0 52 3Q48 18 32 15" fill="#52b534"/><path d="M32 19C-6 2 0 57 23 61Q32 59 41 61C64 57 70 2 32 19" fill="#db2936"/><path d="M32 19C-3 3 2 49 24 55C49 61 63 29 51 18Q44 13 32 19" fill="#ff4945"/><path d="M15 33Q15 26 22 25" stroke="#ffb6a4" stroke-width="6" fill="none" stroke-linecap="round"/>'}</svg>`
}
function animal(i){
 const c=['#ff913a','#fffaf2','#bb7546'][i], dark=['#cf5623','#e6cbbb','#814325'][i]
 const ears=['<path d="M31 80Q17 7 32 16L84 47" fill="#ff913a"/><path d="M37 64L34 30L61 51" fill="#903d27"/>','<ellipse cx="70" cy="40" rx="19" ry="39" fill="#fffaf2" transform="rotate(-13 70 40)"/><ellipse cx="70" cy="40" rx="10" ry="29" fill="#ffb3af" transform="rotate(-13 70 40)"/>','<circle cx="48" cy="50" r="28" fill="#bb7546"/><circle cx="48" cy="50" r="17" fill="#804123"/>'][i]
 const half=ears
 return `<div class="friend" id="f${i}"><svg viewBox="0 0 200 200">
 <ellipse cx="100" cy="186" rx="93" ry="12" fill="#6ba842" opacity=".34"/>
 ${half}<g transform="translate(200) scale(-1 1)">${half}</g>
 <rect x="28" y="37" width="144" height="103" rx="58" fill="${c}"/>
 <path d="M85 42l-6 -12q17 2 21 9l8 -11 9 14" fill="${c}"/>
 ${i===0?'<path d="M23 81Q62 75 100 101Q138 75 177 81Q168 127 100 132Q32 127 23 81" fill="#fff4dd"/>':i===2?'<ellipse cx="100" cy="99" rx="30" ry="23" fill="#ffe1b3"/>':''}
 <g fill="#382537"><ellipse cx="68" cy="78" rx="6" ry="8"/><ellipse cx="132" cy="78" rx="6" ry="8"/><path d="M91 89Q100 84 109 89Q100 104 91 89" fill="${i===1?'#e88283':'#382537'}"/></g>
 <g fill="white"><circle cx="66" cy="75" r="2"/><circle cx="130" cy="75" r="2"/></g>
 <path d="M88 99q6 8 12 -2q6 10 12 2M100 94v4" stroke="#472638" stroke-width="3" stroke-linecap="round" fill="none"/>
 <g fill="#ff917f" opacity=".8"><ellipse cx="50" cy="92" rx="10" ry="6"/><ellipse cx="150" cy="92" rx="10" ry="6"/></g>
 <path d="M11 124H189L174 178Q171 190 156 190H44Q29 190 26 178Z" fill="#bc6731"/>
 <path d="M21 139H179L176 152H24ZM27 157H173L169 170H31ZM32 175H168L163 184H37Z" fill="#eea453"/>
 <path d="M51 132L58 186M149 132L142 186M100 132V186" stroke="#ca7834" stroke-width="5"/>
 <rect x="5" y="117" width="190" height="20" rx="9" fill="#d78035"/><rect x="5" y="115" width="190" height="16" rx="8" fill="#ffbe67"/>
 <g fill="${c}" stroke="${dark}" stroke-width="2"><ellipse cx="37" cy="117" rx="14" ry="11"/><ellipse cx="163" cy="117" rx="14" ry="11"/></g>
 </svg><div class="group" id="g${i}"></div><span class="label">${['Лисёнок','Зайка','Мишка'][i]}</span></div>`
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
function drawSound(){$('sound').innerHTML=icon(sound?'sound':'mute');$('sound').ariaLabel=sound?'Выключить звук':'Включить звук'}
function score(){$('score').innerHTML=icon('star')+stars}
function button(label,fn,cls='',attrs=''){return `<button class="${cls}" onclick="${fn}" ${attrs}>${label}</button>`}
const lessons=[[6,3,false],[8,2,true],[8,3,false]]
function start(g=game,m=mode,r=0){
 clearInterval(timer);timer=null;game=g;mode=m;round=r;done=false;moved=0
 ;[total,count,coin]=game?[[6,3,false],[4,2,true],[9,3,false],[7,2,true],[8,3,false]][(round+mode*2)%5]:lessons[mode]
 if(game&&mode===1)total=count*(1+round%3)+1+round%(count-1)
 $('nav').innerHTML=['Уроки','Игры'].map((s,i)=>button(icon(i?'game':'book')+s,'start('+i+',0)',game===i?'on':'')).join('')
 $('title').textContent=game?['Раздай поровну','Найди остаток'][mode]:['Делим поровну','Делим деньги','Делим с остатком'][mode]
 $('subtitle').textContent=game?'Раунд '+(round+1)+' из 5 · За каждый ответ — звёздочка!':['Разделить поровну — значит дать каждому одинаковое количество.','Каждая монета стоит один рубль. Разделим деньги поровну.','Раздаём целые яблоки. Что останется после раздачи?'][mode]
 $('tabs').innerHTML=(game?['Раздача','Остаток']:['Яблоки','Монеты','С остатком']).map((s,i)=>button((game?'':i===2?icon('rest'):fruit(i===1,true))+s,`start(${game},${i})`,i===mode?'on':'')).join('')
 $('people').innerHTML=Array.from({length:count},(_,i)=>animal(i)).join('')
 $('pile').innerHTML=fruit(coin).repeat(total)
 $('question').textContent=`${total} ${coin?(total<5?'монеты':'монет'):(total<5?'яблока':'яблок')} на ${count===3?'троих':'двоих'}. ${game&&mode?'Сколько останется?':'Сколько получит каждый?'}`
 $('hint').textContent=''
 if(game){
 if(!mode)for(let i=0;i<count;i++){
 const f=$('f'+i);f.classList.add('playable');f.tabIndex=0;f.role='button';f.onclick=()=>give(i);f.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();give(i)}}
 }
 $('hint').textContent=mode?'Выбери число предметов, которые останутся после раздачи.':'Нажимай на зверят по очереди. Дай каждому по одному, затем начни новый круг.'
 }
 controls()
}
function controls(){
 const rest=total%count,q=Math.floor(total/count)
 $('formula').innerHTML=`${total} : ${count} = <b>${done?q:'?'}</b>`+(done&&rest?' ост. '+rest:'')
 let html=button(icon('reset'),'start(game,mode,round)','', 'aria-label="Начать заново"')
 if(done)html+=button(game?(round===4?'Сыграть ещё':'Дальше')+' →':mode===2?'Перейти к играм →':'Следующий урок →',game?'start(game,mode,(round+1)%5)':mode===2?'start(1,0)':'start(0,mode+1)','primary')
 else if(!game)html+=button(icon('step')+'По шагам','step()','secondary')+button(timer?icon('pause')+'Пауза':icon('play')+(moved?'Продолжить':'Разделить'),'auto()','primary')
 else if(mode)html+='<div class="answers">'+Array.from({length:count+1},(_,i)=>button(i,'answer('+i+')','secondary')).join('')+'</div>'
 else html+=button('Готово','answer(total-moved)','primary')
 $('actions').innerHTML=html
}
function move(i){
 const node=$('pile').firstElementChild,from=node.getBoundingClientRect()
 $('g'+i).append(node);moved++
 const to=node.getBoundingClientRect()
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)node.animate([{transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(1.3)`},{transform:'none'}],{duration:420,easing:'ease-in-out'})
 beep(i*4)
}
function give(i){
 if(done)return
 if(moved>=total-total%count){$('hint').textContent='На новый круг не хватит. Нажми «Готово».';return}
 if($('g'+i).childElementCount>Math.floor(moved/count)){$('hint').textContent='Этот друг уже получил свою долю в этом круге. Выбери другого.';return}
 move(i);$('hint').textContent=moved===total-total%count?'Проверь, у всех ли поровну, и нажми «Готово».':'Продолжай раздавать поровну!'
}
function answer(n){
 if(done)return
 if(n!==total%count){$('hint').textContent=!mode?'Можно раздать ещё. Заверши круг и проверь снова.':n>=count?'Из этого остатка получится ещё целый круг!':`Подсказка: ${count} × ${Math.floor(total/count)} = ${total-total%count}. Сколько осталось от ${total}?`;return}
 stars++;try{localStorage.stars=stars}catch{}score()
 if(mode){$('actions').innerHTML='';$('hint').textContent='Верно! Проверим раздачей.';timer=setInterval(tick,480);tick()}else finish()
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
 clearInterval(timer);timer=null;done=true;controls();beep(12)
 const r=total%count,q=Math.floor(total/count)
 $('hint').textContent=(game?(round===4?'Победа! Все 5 раундов пройдены! ':'Верно! +1 ★ '):'')+`У каждого по ${q}. `+(r?`Остаток — ${r}. Это меньше, чем ${count}, поэтому на новый круг не хватит. `:'Раздали всё! ')+`${count} × ${q}${r?' + '+r:''} = ${total}.`
}
score();drawSound();start(0,0)
