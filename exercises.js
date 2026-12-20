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
export function tripProblem(run,stats){
 const {mode,solved,planet,armed,table}=run
 const max=Math.min(12,5+stats.level)
 const review=stats.review
 if(mode!==3&&!(mode===0&&armed)&&review.length&&(solved%3===2||mode===4&&solved===0)){
  return review.shift()
 }
 const count=table||2+randomInt(max-1)
 const q=2+randomInt((table?12:max)-1)
 const multiply=!!table||(mode===0?armed&&run.hits%2===0:solved%3===0)
 const remainder=!multiply&&(mode===0?!armed&&planet%2===1:solved%3===2)
 const divisor=remainder?Math.max(3,count):count
 const r=remainder?1+randomInt(divisor-1):0
 const product=divisor*q,total=product+r
 const prompt=multiply?`${divisor} × ${q} = ?`:`${total} ÷ ${divisor} = ?`
 const answer=multiply?product:remainder?r:q
 const explanation=multiply?`${divisor} × ${q-1} + ${divisor} = ${product}`:
  remainder?`${total} − ${divisor} × ${q} = ${r}`:`${divisor} × ${q} = ${total}`
 const hint=multiply?'Add the same group repeatedly.':remainder?'Find what is left after making equal groups.':'Find the number that gives the total when multiplied by the divisor.'
 const step=multiply?divisor:1
 const pool=[answer-step,answer+step,answer+2*step,answer-2*step,answer+1,answer-1]
 const wrong=[...new Set(pool)].filter(n=>n>=0&&(!remainder||n<divisor))
 const options=[answer,wrong.shift(),wrong[randomInt(wrong.length)]]
 for(let i=2;i>0;i--){
  const j=randomInt(i+1)
  ;[options[i],options[j]]=[options[j],options[i]]
 }
 return {prompt,answer,hint,explanation,options,remainder,divisor}
}
