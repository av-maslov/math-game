import {tripProblem} from './exercises.js?v=26'
import {stats,save,today} from './storage.js?v=26'

function begin(mode,table=0,replay=null){
 const old=mode===0&&replay===null?stats.campaign:mode===4&&stats.daily?.date===today()?stats.daily:null
 if(old){
  old.attempts??=old.solved
  old.errors??=0
  if(old.problem&&!old.problem.kind)nextQuestion(old)
  return old
 }
 const run={mode,table,replay,date:today(),planet:replay??0,armed:mode!==0,hits:0,lives:3,attempts:0,errors:0,solved:0,clean:0,combo:0,stars:0,misses:[],remaining:60000}
 if(mode===0&&replay===null)stats.campaign=run
 if(mode===4)stats.daily=run
 nextQuestion(run)
 return run
}
function nextQuestion(run){
 run.misses=[]
 delete run.scanned
 run.problem=run.done?null:tripProblem(run,stats)
 if(run.problem)stats.recent=[...stats.recent.slice(-2),run.problem.prompt]
 save()
}
function isBoss(run){
 return run.mode===0&&(run.planet+1)%3===0
}
function track(p,ok){
 const skill=stats.skills[p.group||'divide']??={level:0,history:[]}
 const key=p.key||p.prompt
 const fact=stats.facts[key]??={streak:0}
 fact.streak=ok?fact.streak+1:0
 skill.history.push(Number(ok))
 if(skill.history.length===5){
  const hits=skill.history.reduce((a,b)=>a+b)
  skill.level=Math.max(0,Math.min(7,skill.level+(hits>=4?1:hits<=2?-1:0)))
  skill.history=[]
 }
 const i=stats.review.findIndex(x=>x.key===key)
 if(!ok){
  const entry={...p,key,stage:0,due:Date.now()+180000}
  if(i<0)stats.review.push(entry)
  else stats.review[i]=entry
 }else if(i>=0&&stats.review[i].due<=Date.now()){
  const entry=stats.review[i]
  if(entry.stage>=2)stats.review.splice(i,1)
  else entry.due=Date.now()+[86400000,345600000][entry.stage++]
 }
}
function record(run,n){
 const p=run.problem
 if(run.done||!p.options.includes(n)||run.misses.includes(n))return false
 const day=stats.days[today()]??={attempts:0,solved:0,clean:0}
 const table=stats.tables[p.divisor]??={solved:0,errors:0}
 const ok=n===p.answer
 if(!run.misses.length){
  for(const scope of [day,stats,run]){
   scope.attempts++
   if(ok)scope.clean++
  }
  track(p,ok)
  if(!ok)table.errors++
 }
 if(!ok){
  run.errors++
  run.misses.push(n)
  run.combo=0
  if(run.mode===1&&!--run.lives)run.done=true
  save()
  return false
 }
 // Fitted equipment changes scoring. Beams reward precision, rockets
 // defeat bosses, and plasma collects energy from remainders.
 const equipped=stats.equipped
 const boost=equipped!=null&&!run.mode&&run.armed&&!run.misses.length&&run.scanned==null&&
  ([0,3,8].includes(equipped)?run.combo>=2:[1,4,7].includes(equipped)?isBoss(run):p.remainder||p.kind==='factor')
 const bonus=!run.mode&&run.armed&&run.combo>0&&run.combo%5===0?3:0
 if(!run.misses.length)run.combo++
 const reward=Number(boost)+bonus+Number(run.armed)+Number(run.combo>0&&run.combo%3===0)
 run.reward=reward
 for(const scope of [stats,run]){scope.stars+=reward;scope.solved++}
 day.solved++
 table.solved++
 if(run.mode===0){
  if(!run.armed){
   run.armed=true
   if(!stats.weapons.includes(run.planet))stats.weapons.push(run.planet)
  }else if(++run.hits===(isBoss(run)?3:1)){
   run.rating=Math.max(1,3-run.errors)
   stats.ratings[run.planet]=Math.max(stats.ratings[run.planet]||0,run.rating)
   run.planet++
   run.armed=false
   run.hits=run.errors=0
   run.done=run.planet===10||run.replay!=null
  }
 }else if(run.mode===4)run.done=run.solved===10
 nextQuestion(run)
 return true
}
export {stats,begin,record,isBoss}
