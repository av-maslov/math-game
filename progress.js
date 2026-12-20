import {tripProblem} from './exercises.js?v=20'

function today(){
 const d=new Date()
 return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const stats={level:0,review:[],tables:{},days:{},stars:0,solved:0,clean:0}
try{
 stats.stars=Number(localStorage.stars)||0
 Object.assign(stats,JSON.parse(localStorage.orbitProgress))
}catch{}
function save(){
 try{localStorage.orbitProgress=JSON.stringify(stats)}catch{}
}
function begin(mode,table=0){
 if(mode===0&&stats.campaign)return stats.campaign
 if(mode===4&&stats.daily?.date===today())return stats.daily
 const run={mode,table,date:today(),planet:0,armed:mode!==0,hits:0,lives:3,solved:0,clean:0,combo:0,stars:0,misses:[],deadline:mode===2?Date.now()+60000:0}
 if(mode===0)stats.campaign=run
 if(mode===4)stats.daily=run
 nextQuestion(run)
 return run
}
function nextQuestion(run){
 run.misses=[]
 run.problem=run.done?null:tripProblem(run,stats)
 save()
}
function isBoss(run){
 return run.mode===0&&(run.planet+1)%3===0
}
function record(run,n){
 const p=run.problem
 const day=stats.days[today()]??={solved:0,clean:0}
 const table=stats.tables[p.divisor]??={solved:0,errors:0}
 if(n!==p.answer){
  if(!run.misses.length){
   table.errors++
   stats.level=Math.max(0,stats.level-1)
   if(!stats.review.some(x=>x.prompt===p.prompt))stats.review.push(p)
   stats.review=stats.review.slice(-12)
  }
  run.misses.push(n)
  run.combo=0
  if(run.mode===1&&!--run.lives)run.done=true
  save()
  return false
 }
 if(!run.misses.length){
  day.clean++
  run.clean++
  stats.clean++
  if(++run.combo%3===0)stats.level=Math.min(7,stats.level+1)
 }
 const reward=Number(run.armed)+Number(run.combo>0&&run.combo%3===0)
 run.stars+=reward
 stats.stars+=reward
 day.solved++
 table.solved++
 stats.solved++
 run.solved++
 if(run.mode===0){
  if(!run.armed)run.armed=true
  else if(++run.hits===(isBoss(run)?3:1)){
   run.planet++
   run.armed=false
   run.hits=0
   run.done=run.planet===10
  }
 }else if(run.mode===4)run.done=run.solved===10
 nextQuestion(run)
 return true
}
export {stats,begin,record,isBoss}
