// Game time stops in the menu and while the page is hidden.
const jobs=new Map()
let asleep=false,offset=0,frozen=0,wake
const gameTime=()=>asleep?frozen:performance.now()-offset
function schedule(){
 clearTimeout(wake)
 if(asleep||!jobs.size)return
 const next=Math.min(...jobs.values())
 wake=setTimeout(()=>{
  for(const [job,at] of jobs)if(at<=gameTime()){
   jobs.delete(job)
   job()
  }
  schedule()
 },Math.max(1,next-gameTime()))
}
function later(callback,delay){
 const job=()=>callback()
 jobs.set(job,gameTime()+delay)
 schedule()
 return job
}
function cancelJob(job){jobs.delete(job);schedule()}
const suspended=new Set()
function pauseGame(){
 const stop=document.hidden||document.getElementById('menu').open
 if(stop===asleep)return
 if(stop){
  frozen=gameTime()
  for(const a of document.getAnimations())if(a.playState==='running'){a.pause();suspended.add(a)}
 }else{
  offset=performance.now()-frozen
  for(const a of suspended)if(a.playState==='paused')a.play()
  suspended.clear()
 }
 asleep=stop
 schedule()
}
document.addEventListener('visibilitychange',pauseGame)
document.getElementById('menu').addEventListener('close',pauseGame)
export {gameTime,later,cancelJob,pauseGame}
