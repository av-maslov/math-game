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
export function exercise(mode,round){
 const options=[]
 for(let count=2+round;count<=5+round;count++){
  for(let q=2+round;q<=5+round;q++){
   const r=mode===0?0:mode===1?randomInt(count):1+randomInt(count-1)
   options.push({count,q,r,total:q*count+r})
  }
 }
 return pick('mission'+mode,options)
}
export function choices(q){
  const targets=[q-1,q,q+1,q+2]
  for(let i=3;i>0;i--){
   const j=randomInt(i+1)
   ;[targets[i],targets[j]]=[targets[j],targets[i]]
  }
 return targets
}
