import {$,button,field} from './ui.js'
import {exercise,choices} from './exercises.js'
import {laserBurst,showRoute} from './effects.js?v=9'

export function mission(mode,round,feedback,start){
 let done=false,advance,flight
 const {count,total,q,r}=exercise(mode,round)
 const arena=$('arena')
 arena.classList.remove('success')
 const prompt=[`${total} ÷ ${count} = ?`,`Remainder of ${total} ÷ ${count}`,`${total} units • ${count} reactors`][mode]
 const meter=Array.from({length:5},(_,i)=>`<i class="${i<round?'lit':''}"></i>`).join('')
 let board
 if(mode===0){
  const targets=choices(q)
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
 return {fire,clue,stop(){
  clearTimeout(advance)
  clearTimeout(flight)
  arena.replaceChildren()
 }}
function retry(message,id){
 feedback(false);$('hint').textContent=message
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
 }else{win(rock)}
}
function win(target=arena.querySelector('.lock,.core')){
 if(done)return
 done=true
 feedback(true)
 laserBurst(arena,target)
 flight=setTimeout(()=>showRoute(arena,mode*5+round+1),950)
 $('arena').classList.add('success')
 $('arena').querySelectorAll('input,button').forEach(el=>el.disabled=true)
 $('arena').querySelectorAll('i')[round].classList.add('lit')
 $('arena').querySelector('.task').textContent=round===4?'Mission complete!': ['Direct hit!','Bolt released!','Reactor online!'][mode]
 $('formula').textContent=`${total} ÷ ${count} = ${q}${r?' R '+r:''}`
 $('hint').textContent=`+1 ★    Check: ${count} × ${q}${r?' + '+r:''} = ${total}`
 if(round===4&&mode<2){
  $('actions').textContent=mode===0?'Up next: Vault':'Up next: Reactor'
  advance=setTimeout(()=>start(1,mode+1,0),3600)
 }else if(round===4){
  $('actions').innerHTML=button('Play again','start(1,0,0)','primary')
 }else{
  $('actions').textContent='Next stage…'
  advance=setTimeout(()=>start(1,mode,round+1),3300)
 }
}
}
