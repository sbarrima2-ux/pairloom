function analyze(input) {
  let tokens=Array.from(new TextEncoder().encode(input),b=>String.fromCharCode(b))
  if(tokens.length>16000) throw Error('Use at most 16,000 bytes.')
  const start=tokens.length, history=[]
  const display=s=>Array.from(s,c=>c===' '?'␣':c==='\n'?'↵':/[!-~]/.test(c)?c:'\\x'+c.charCodeAt(0).toString(16).padStart(2,'0')).join('')
  for(let step=0;step<12;step++){
    const counts=new Map()
    let best=1, pair
    for(let i=1;i<tokens.length;i++){
      const key=JSON.stringify([tokens[i-1],tokens[i]])
      counts.set(key,(counts.get(key)||0)+1)
    }
    for(const [key,n] of counts) if(n>best){best=n;pair=JSON.parse(key)}
    if(!pair) break
    const [a,b]=pair, next=[]
    for(let i=0;i<tokens.length;i++){
      if(tokens[i]===a && tokens[i+1]===b){next.push(a+b);i++}
      else next.push(tokens[i])
    }
    history.push(display(a)+' + '+display(b)+' → '+display(a+b)+'   ×'+(tokens.length-next.length))
    tokens=next
  }
  return {status:tokens.length+(tokens.length===1?' token':' tokens'),details:[start+(start===1?' byte':' bytes'),history.length+(history.length===1?' merge rule':' merge rules')],
    output:tokens.map(t=>'['+display(t)+']').join(' ')+'\n\n'+(history.join('\n')||'No repeated pairs.')}
}

if (typeof module !== 'undefined') module.exports = analyze
