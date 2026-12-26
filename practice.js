function shuffle(a,random=Math.random){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}
 return a
}
const practiceLength=30
const practiceKinds=12
function makeQuestion(kind,a,b,r){
 if(kind>=10){
  const adding=kind===10
  const answer=adding?a+b:a-b
  const task=a+(adding?' + ':' − ')+b+' = ?'
  return {task,answer,check:'',hint:{a,b,adding}}
 }
 const total=a*b
 const sum=Array(b).fill(a).join(' + ')
 const product=a+' × '+b+' = '+total
 const [task,answer,check,hint]=[
  [sum+' = ?',total,product,[b,a,0]],
  [a+' × '+b+' = ?',total,sum+' = '+total,[b,a,0]],
  [a+' × '+b+' = '+b+' × ?',a,product,[a,b,0]],
  [total+' / '+a+' = ?',b,product,[a,b,0]],
  [a+' × ? = '+total,b,total+' / '+a+' = '+b,[b,a,0]],
  [total+' / '+b+' = ?',a,product,[b,a,0]],
  [(total+r)+' / '+a+' = '+b+' jää ?',r,product,[a,b,r]],
  [(total+r)+' / '+a+' = ? jää '+r,b,product,[a,b,r]],
  [total+' / ? = '+a,b,product,[b,a,0]],
  ['? / '+a+' = '+b,total,product,[a,b,0]]
 ][kind]
 const proof=kind===6||kind===7?a+' × '+b+' + '+r+' = '+(total+r):check
 return {task,answer,check:proof,hint}
}

function generateRound(previous=[],random=Math.random){
 const levels=[
  [0,0,1,1,3,3,5,5,10,11],
  [0,1,2,3,4,5,8,9,10,11],
  [2,4,6,6,7,7,8,9,10,11]
 ]
 const used=new Set(previous)
 return levels.flatMap((kinds,level)=>shuffle(kinds,random).map(kind=>{
  const pool=[]
  const limit=level===0?5:9
  const minFactor=level===2?5:2
  const minOperand=level===0?12:level===1?23:44
  const maxOperand=level===0?55:level===1?74:99
  const maxB=kind>=10?maxOperand:kind===0?5:limit
  for(let a=kind>=10?minOperand:Math.max(3,minFactor);a<=(kind>=10?maxOperand:limit);a++){
   for(let b=kind>=10?(level===2?27:12):minFactor;b<=maxB;b++){
    const base=[kind,a,b,1]
    if(!validParameters(base))continue
    for(let r=1;r<=(kind===6||kind===7?a-1:1);r++){
     if(!used.has(makeQuestion(kind,a,b,r).task))pool.push([kind,a,b,r])
    }
   }
  }
  const parameters=pool[Math.floor(random()*pool.length)]
  used.add(makeQuestion(...parameters).task)
  return parameters
 }))
}
function practiceQuestion(parameters){
 const [kind,a,b,r]=parameters
 const question=makeQuestion(kind,a,b,r)
 const {answer}=question
 const wrong=kind===6?Array.from({length:a},(_,index)=>index).filter(n=>n!==answer):
  [answer-1,answer+1,answer+2,answer>2?answer-2:answer+3]
 return {...question,parameters,options:shuffle([answer,...shuffle(wrong).slice(0,2)]),missed:[],done:false}
}
function relatedQuestion([kind,a,b,r],used){
 const pool=[]
 const radius=kind>=10?9:2
 for(let x=a-radius;x<=a+radius;x++){
  for(let y=b-radius;y<=b+radius;y++){
   const remainder=kind===6||kind===7?Math.min(r,x-1):1
   const parameters=[kind,x,y,remainder]
   if(validParameters(parameters)&&!used.has(makeQuestion(...parameters).task))pool.push(parameters)
  }
 }
 if(pool.length)return practiceQuestion(pool[Math.floor(Math.random()*pool.length)])
}
function validParameters(item){
 if(!Array.isArray(item)||item.length!==4||!item.every(Number.isInteger))return false
 const [kind,a,b,r]=item
 if(kind===10||kind===11){
  if(a<12||b<12||a>99||b>99||r!==1)return false
  return kind===10?a+b<100&&a%10+b%10>=10:a>b&&a%10<b%10
 }
 return kind>=0&&kind<practiceKinds&&a>=3&&a<=9&&b>=2&&b<=(kind===0?5:9)&&r>=1&&r<a
}
if(typeof module!=='undefined')module.exports={generateRound,makeQuestion}
