// One row per drone. Each cell represents one unit, including leftovers.
function guide(p){
 if(!p.kind)return p.explanation
 const {q,divisor:d,total,product,r,kind}=p
 function rows(count,size){
  return '<div class="fleetGrid" style="--units:'+size+'">'+Array.from({length:count},(_,i)=>
   '<div style="--row:'+i+'"><i>▣</i><b></b></div>').join('')+'</div>'
 }
 const compare=kind==='compare'
 const math=compare?`${total} ÷ ${d} = ${q}　 ${p.other*p.b} ÷ ${p.b} = ${p.other}`:`${d} × ${q} = ${product}`
 const result=compare?p.explanation:r?`${total} − ${product} = ${r}`:`${total} ÷ ${d} = ${q}`
 return '<div class="guide"><div>'+rows(d,q)+(compare?rows(p.b,p.other):r?'<span class="spare">'+'◆'.repeat(r)+'</span>':'')+'</div><span>'+math+'</span><strong> → '+result+'</strong></div>'
}
export {guide}
