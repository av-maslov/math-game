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
export function tripProblem(planet,armed){
 const count=2+randomInt(Math.min(8,3+planet))
 const q=2+randomInt(Math.min(11,4+planet))
 if(armed ? planet%2===0 : planet%3===0){
  return {prompt:`${count} × ${q} = ?`,answer:count*q,hint:'Add the same group repeatedly.'}
 }
 const remainder=!armed&&planet>=2&&planet%2===0
 const r=remainder?1+randomInt(count-1):0
 const total=count*q+r
 return {prompt:`${total} ÷ ${count} = ?`,answer:remainder?r:q,remainder,
  hint:remainder?'Find what is left after making equal groups.':'Find the number that gives the total when multiplied by the divisor.'}
}
export function choices(q){
  const targets=[q-1,q,q+1]
  for(let i=targets.length-1;i>0;i--){
   const j=randomInt(i+1)
   ;[targets[i],targets[j]]=[targets[j],targets[i]]
  }
 return targets
}
