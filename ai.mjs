// Same causal decoder as train.py, with dequantized weights.
const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0)
const plus=(a,b)=>a.map((x,i)=>x+b[i])
const linear=(m,x)=>m.map(row=>dot(row,x))
function softmax(xs){
  const max=Math.max(...xs), ex=xs.map(x=>Math.exp(x-max))
  const sum=ex.reduce((a,b)=>a+b)
  return ex.map(x=>x/sum)
}
export function decoder(data){
  const w={}
  for(const [name,[columns,scale,b64]] of Object.entries(data.weights)){
    const bytes=Int8Array.from(atob(b64),c=>c.charCodeAt(0))
    w[name]=Array.from({length:bytes.length/columns},(_,i)=>
      Array.from(bytes.slice(i*columns,(i+1)*columns),x=>x*scale))
  }
  const vocab=Array.from({length:256},(_,i)=>String.fromCharCode(i))
  for(const [a,b] of data.pairs) vocab.push(vocab[a]+vocab[b])
  function encode(text){
    let ids=Array.from(new TextEncoder().encode(text))
    data.pairs.forEach(([a,b],k)=>{
      const next=[]
      for(let i=0;i<ids.length;i++){
        if(ids[i]===a && ids[i+1]===b){next.push(256+k);i++}
        else next.push(ids[i])
      }
      ids=next
    })
    return ids
  }
  function forward(ids){
    ids=ids.slice(-24)
    const x=ids.map((id,i)=>plus(w.token[id],w.pos[i]))
    const qkv=x.map(v=>linear(w.qkv,v))
    const attention=[[],[]]
    const last=x.map((v,t)=>{
      const joined=[]
      for(let h=0;h<2;h++){
        const part=(i,offset)=>qkv[i].slice(offset+h*8,offset+h*8+8)
        const scores=Array.from({length:t+1},(_,i)=>dot(part(t,0),part(i,16))/Math.sqrt(8))
        const prob=softmax(scores)
        attention[h].push(prob)
        for(let d=0;d<8;d++) joined.push(prob.reduce((sum,p,i)=>sum+p*qkv[i][32+h*8+d],0))
      }
      const r=plus(v,linear(w.proj,joined))
      return plus(r,linear(w.down,linear(w.up,r).map(y=>Math.max(0,y))))
    }).at(-1)
    const probs=softmax(linear(w.out,last))
    return {attention,probs,id:probs.indexOf(Math.max(...probs))}
  }
  return {encode,forward,vocab}
}
export async function run(text,api){
  const data=await (await fetch(new URL('./weights.json?v=3',import.meta.url))).json()
  const model=decoder(data), ids=model.encode(text)
  const {attention,probs}=model.forward(ids)
  const context=ids.slice(-24)
  const label=i=>model.vocab[i].replaceAll(' ','␣').replaceAll('\n','↵')
  const top=probs.map((p,i)=>[i,p]).sort((a,b)=>b[1]-a[1]).slice(0,4)
  for(let i=0;i<22;i++) ids.push(model.forward(ids).id)
  const generated=new TextDecoder().decode(Uint8Array.from(ids.map(id=>model.vocab[id]).join(''),c=>c.charCodeAt(0)))
  return {title:'Greedy continuation',body:generated+'\n\nNext token likelihoods\n'+top.map(([i,p])=>label(i)+'  '+(100*p).toFixed(1)+'%').join('  ·  '),
    meta:data.params.toLocaleString()+' parameters · validation loss '+data.loss[0]+' → '+data.loss.at(-1),
    draw(box){
      const pick=document.createElement('select')
      pick.setAttribute('aria-label','Attention head')
      pick.add(new Option('Attention · head 1','0'))
      pick.add(new Option('Attention · head 2','1'))
      const grid=document.createElement('div'),info=document.createElement('p')
      box.append(pick,info,grid)
      function paint(){
        grid.replaceChildren()
        grid.style.cssText='display:grid;gap:3px;grid-template-columns:repeat('+context.length+',1fr);max-width:430px'
        info.textContent='Rows attend to earlier columns. Select a square for its weight.'
        attention[+pick.value].forEach((row,r)=>row.forEach((p,c)=>{
          const cell=document.createElement('button')
          cell.style.cssText='border:0;border-radius:3px;padding:0;aspect-ratio:1;grid-column:'+(c+1)+';grid-row:'+(r+1)+';background:color-mix(in srgb,var(--accent) '+(8+92*Math.sqrt(p))+'%,#171a20)'
          cell.title=(r+1)+' '+label(context[r])+' → '+(c+1)+' '+label(context[c])+' · '+(p*100).toFixed(2)+'%'
          cell.setAttribute('aria-label',cell.title)
          cell.onclick=cell.onfocus=cell.onmouseenter=()=>info.textContent=cell.title
          grid.append(cell)
        }))
      }
      pick.onchange=paint
      paint()
    }}
}
