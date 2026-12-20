const randomInt=n=>Math.floor(Math.random()*n)
export function exercise(mode,round){
 const count=round+2
 const q=2+round+randomInt(4)
 const r=mode===0?0:mode===1?randomInt(count):1+randomInt(count-1)
 return {count,q,r,total:q*count+r}
}
export function choices(q){
  const targets=[q-1,q,q+1,q+2]
  for(let i=3;i>0;i--){
   const j=randomInt(i+1)
   ;[targets[i],targets[j]]=[targets[j],targets[i]]
  }
 return targets
}
