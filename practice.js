function shuffle(a,random=Math.random){
 for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[j],a[i]]=[a[i],a[j]]}
 return a
}
const practiceLength=16
const practiceKinds=10
function makeQuestion(kind,a,b,r){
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
 const kinds=Array.from({length:practiceKinds},(_,kind)=>kind)
 const order=shuffle(kinds.concat(shuffle([...kinds],random).slice(0,practiceLength-practiceKinds)),random)
 const used=new Set(previous)
 return order.map(kind=>{
  const pool=[]
  for(let a=3;a<=9;a++){
   for(let b=2;b<=(kind===0?5:9);b++){
    for(let r=1;r<=(kind===6||kind===7?a-1:1);r++){
     if(!used.has(makeQuestion(kind,a,b,r).task))pool.push([kind,a,b,r])
    }
   }
  }
  const parameters=pool[Math.floor(random()*pool.length)]
  used.add(makeQuestion(...parameters).task)
  return parameters
 })
}
function practiceQuestion(parameters){
 const [kind,a,b,r]=parameters
 const question=makeQuestion(kind,a,b,r)
 const {answer}=question
 const wrong=kind===6?Array.from({length:a},(_,index)=>index).filter(n=>n!==answer):
  [answer-1,answer+1,answer+2,answer>2?answer-2:answer+3]
 return {...question,options:shuffle([answer,...shuffle(wrong).slice(0,2)]),missed:[],done:false}
}
function validParameters(item){
 if(!Array.isArray(item)||item.length!==4||!item.every(Number.isInteger))return false
 const [kind,a,b,r]=item
 return kind>=0&&kind<practiceKinds&&a>=3&&a<=9&&b>=2&&b<=(kind===0?5:9)&&r>=1&&r<a
}
if(typeof module!=='undefined')module.exports={generateRound,makeQuestion}
