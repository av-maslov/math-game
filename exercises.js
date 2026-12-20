const randomInt=n=>Math.floor(Math.random()*n)

// Generate from divisors, shares and remainders so every board fits on a tablet.
const lastProblem=new Map()
function pick(key,options){
 const previous=lastProblem.get(key)
 const pool=options.filter(p=>p.count!==previous?.count||p.total!==previous?.total)
 const problem=pool[randomInt(pool.length)]
 lastProblem.set(key,problem)
 return problem
}
export function lessonProblem(mode){
 const options=[]
 const tens=mode>=2?1:0
 const needsRest=mode===1||mode===2||mode===4
 for(let count=mode===2?4:2;count<=(mode===2?7:4);count++){
  for(let ones=mode===2?0:mode<2?2:1;ones<=(mode===2?0:3-tens);ones++){
   for(let r=needsRest?1:0;r<(needsRest?count:1);r++){
    const loose=count*ones+r
    // Each drone can hold three items. No regrouping into extra tens.
    if(loose>=10||count*tens+loose>12)continue
    options.push({count,total:count*tens*10+loose})
   }
  }
 }
 return pick('lesson'+mode,options)
}
const formats=['divide','multiply','rest','divisor','dividend','factor','compare','repair']
const stages=[
 ['divide','divide'],['multiply','factor'],['divide','factor','multiply','divisor'],
 ['rest','rest'],['dividend','divisor'],['factor','compare','repair','divide'],
 ['divide','rest'],['compare','multiply'],['repair','rest','compare','dividend'],['factor','divide']
]
function shuffle(list){
 for(let i=list.length-1;i>0;i--){
  const j=randomInt(i+1)
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 return list
}
function distract(answer,step,limit,rank,extra){
 const candidates=[...new Set([answer-step,answer+step,answer-2*step,answer+2*step,...extra,answer-1,answer+1,answer-2,answer+2])]
 const side=sign=>candidates.filter(n=>n>0&&n<limit&&(n-answer)*sign>0)
 const lower=side(-1),upper=side(1)
 if(lower.length<rank||upper.length<2-rank)return
 return shuffle([answer,...lower.slice(0,rank),...upper.slice(0,2-rank)])
}
function makeTask(kind,d,q,rank){
 const remainder=kind==='rest'
 const r=remainder?1+randomInt(d-1):0
 const product=d*q,total=product+r
 const group=['multiply','factor','dividend'].includes(kind)?'multiply':remainder?'rest':'divide'
 const other=q+1-rank
 const b=2+randomInt(5)
 const wrong=q+(randomInt(2)?1:-1)
 const [prompt,answer]={
  divide:[`${total} / ${d} = ?`,q],
  multiply:[`${d} × ${q} = ?`,product],
  rest:[`${total} / ${d} = ${q} R ?`,r],
  divisor:[`${total} / ? = ${q}`,d],
  dividend:[`? / ${d} = ${q}`,product],
  factor:[`${d} × ? = ${product}`,q],
  compare:[`${total} / ${d} ? ${other*b} / ${b}`,rank],
  repair:[`${total} / ${d} = ${wrong} ✗ → ?`,q]
 }[kind]
 if(kind==='compare'&&d===b&&q===other)return
 const options=kind==='compare'?[0,1,2]:distract(answer,answer===product?d:1,remainder?d:Infinity,rank,[q,d,d+q,wrong])
 if(!options)return
 const explanation=kind==='compare'?`${q} ${['<','=','>'][rank]} ${other}`:remainder?`${total} − ${product} = ${r}`:`${d} × ${q} = ${product}`
 return {kind,group,q,total,product,r,other,b,prompt,answer,options,explanation,remainder,divisor:d,
  key:[kind,d,q,r,kind==='compare'?other:0].join('-'),
  hint:kind==='compare'?'Divide both sides':remainder?'Find what is left after making equal groups.':group==='multiply'?'Add the same group repeatedly.':'Check with multiplication'}
}
export function tripProblem(run,stats){
 const {mode,solved,planet,armed,table}=run
 const recent=stats.recent||[]
 const due=stats.review.filter(p=>p.due<=Date.now()&&!recent.includes(p.prompt)&&(!table||p.kind==='multiply'&&p.divisor===table)).sort((a,b)=>a.due-b.due)[0]
 if(due&&(!mode?armed&&!run.hits:solved%3===0))return {...due,options:due.kind==='compare'?due.options:shuffle([...due.options])}
 const kind=table?'multiply':mode===0?stages[planet][armed?1+run.hits:0]:formats[solved%formats.length]
 const skill=stats.skills?.[kind==='rest'?'rest':['factor','multiply','dividend'].includes(kind)?'multiply':'divide']
 const max=table?12:Math.min(12,5+(skill?.level||0)+(mode===0?Math.floor(planet/2):0))
 const rank=randomInt(3)
 for(let i=0;i<100;i++){
  const d=table||(kind==='rest'?4+randomInt(max-3):2+randomInt(max-1))
  const q=mode===0&&planet===6?10+randomInt(3):2+randomInt(max-1)
  const p=makeTask(kind,d,q,i<60?rank:randomInt(3))
  if(!p||recent.includes(p.prompt))continue
  if(i<10&&stats.facts?.[p.key]?.streak>=2)continue
  return p
 }
 // A small training pool can exhaust a particular rank.
 for(let q=2;q<=12;q++)for(let k=0;k<3;k++){
  const p=makeTask(kind,table||5,q,k)
  if(p&&!recent.includes(p.prompt))return p
 }
}
