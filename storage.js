function today(){
 const d=new Date()
 return new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
const stats={recent:[],skills:{},facts:{},ratings:{},weapons:[],review:[],tables:{},days:{},stars:0,solved:0,clean:0}
try{
 stats.stars=Number(localStorage.stars)||0
 Object.assign(stats,JSON.parse(localStorage.orbitProgress?.replaceAll('÷','/')))
}catch{}
// Preserve access to cleared sectors after a 2.2 upgrade.
if(stats.campaign&&!stats.version){
 for(let i=0;i<stats.campaign.planet;i++){
  stats.ratings[i]=1
  stats.weapons.push(i)
 }
 if(stats.campaign.armed)stats.weapons.push(stats.campaign.planet)
}
stats.version=26
stats.attempts??=stats.solved
for(const day of Object.values(stats.days))day.attempts??=day.solved
for(const p of stats.review){
 p.due??=0
 p.stage??=0
 p.key??=p.prompt
}
function save(){
 try{localStorage.orbitProgress=JSON.stringify(stats)}catch{}
}
export {stats,save,today}
